/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things are made of, and how light lands on them. One shader for the whole film, with a "kind" for each stuff.
// Light goes a few millimetres into the clay: shadows have a warm soft edge, and thin pieces glow.
import * as T from '../kit/three.min.js';
import { SPAN } from './skin.js';

export const KIND = { clay: 0, painted: 1, wood: 2, metal: 3, glow: 4, wool: 5, paper: 6, film: 7, card: 8 };
export const DENTS = 6; // thumb marks one piece can keep
export const FACES = 5, // the flame looks five ways: never straight up
  DOMES = 5, // directions the light of the room comes from, at any one moment
  BOUNCE = 8; // points that pass light on
export const LAYER = { still: 0, ghost: 1, live: 2 }; // what stands still, what throws no shadow, what moves
const many = (n, make) => ({ value: Array.from({ length: n }, make) });
const V4 = () => new T.Vector4(),
  V3 = () => new T.Vector3(),
  M4 = () => new T.Matrix4(),
  C = () => new T.Color(0, 0, 0);

// shared by every piece on the set: the lights of this one picture
export const light = {
  skin: { value: null },
  dust: { value: null },
  maps: { value: null }, // what every lamp sees, side by side on one big map
  keyM: { value: M4() },
  keyR: { value: V4() },
  keyAt: { value: V4() },
  keyTo: { value: V4() },
  keyC: { value: C() },
  rimM: { value: M4() },
  rimR: { value: V4() },
  rimAt: { value: V4() },
  rimTo: { value: V4() },
  rimC: { value: C() },
  starM: many(FACES, M4),
  starR: many(FACES, V4),
  starAt: { value: V4() },
  starC: { value: C() },
  domeM: many(DOMES, M4),
  domeR: many(DOMES, V4),
  domeTo: many(DOMES, V4),
  domeC: many(DOMES, C),
  passP: many(BOUNCE, V4),
  passN: many(BOUNCE, V3),
  passC: many(BOUNCE, C),
  fill: { value: C() },
  blur: { value: new T.Vector2(0.1, 0.02) }, // how big the lamp and the flame look from the set
  tick: { value: 0 },
};

const PLACE = `
#ifdef USE_INSTANCING
  mat4 M = modelMatrix * instanceMatrix;
#else
  mat4 M = modelMatrix;
#endif
`;
const VERT = `
in float fold;
uniform vec4 dent[${DENTS}], push[${DENTS}]; uniform int dented; out float vThumb;
out vec3 vO, vN, vW, vNW, vHue; out float vFold; out vec2 vU; out mat3 vTurn;
void main() {${PLACE}
  vFold = fold; vU = uv; vHue = vec3(1.);
#ifdef USE_INSTANCING_COLOR
  vHue = instanceColor;
#endif
  vec3 p = position, n = normal; vThumb = 0.;
  for (int i = 0; i < dented; i++) { // where a visitor pressed: a hollow with a lip, and the way it now faces
    vec3 d = position - dent[i].xyz; float r = dent[i].w, q = dot(d, d) / (r * r); if (q > 5.) continue; float side = smoothstep(-.35, .25, dot(normal, push[i].xyz)), k = exp(-q * 1.7) * side, a = push[i].w;
    p -= push[i].xyz * a * (k - .5 * exp(-(q - 1.6) * (q - 1.6) * 2.4) * side); vec3 g = d * k * 3.4 * a / (r * r); n -= g - normal * dot(g, normal); vThumb = max(vThumb, k); }
  vN = n = normalize(n); vO = position; vec4 w = M * vec4(p, 1.); vW = w.xyz; vTurn = mat3(M); vNW = vTurn * n;
#ifdef USE_INSTANCING
  vO += vec3(float(gl_InstanceID % 17), float(gl_InstanceID % 13), float(gl_InstanceID % 11)) * 1.37;
#endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const NOISE3 = `
uniform highp sampler3D dust; // a block of random numbers
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(dust, (i + f + .5) / 32., 0.).r; }
float f3(vec3 p) { return .5 * n3(p) + .25 * n3(p * 2.03 + 3.1) + .125 * n3(p * 4.1 + 7.7) + .0625 * n3(p * 8.3 + 1.3); }`;

const FRAG = `
precision highp float; precision highp sampler2D; precision highp sampler3D;
layout(location = 0) out vec4 o0;
#ifdef LOOK
layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2;
#endif
in vec3 vO, vN, vW, vNW, vHue; in mat3 vTurn; in float vFold, vThumb; in vec2 vU;
uniform sampler2D skin, maps;
uniform mat4 keyM, rimM, starM[${FACES}], domeM[${DOMES}]; uniform vec4 keyR, rimR, starR[${FACES}], domeR[${DOMES}]; // how each lamp sees the set, and where that is on the big map
uniform vec4 keyAt, keyTo, rimAt, rimTo, starAt, domeTo[${DOMES}], passP[${BOUNCE}]; uniform vec3 keyC, rimC, starC, domeC[${DOMES}], passN[${BOUNCE}], passC[${BOUNCE}], fill; uniform vec2 blur;
uniform float tick, reach, press, rough, metal, print, scale, soft, marble, gloss, shine; uniform vec3 tone, tone2, seed, glow; uniform sampler2D card;
${NOISE3}
// how much of a lamp gets past what is in front of it. "gap" is how much stuff the light went through
float deep(float d, float near, float far) { return 2. * near * far / (far + near - (2. * d - 1.) * (far - near)); }
float four(vec4 R, vec2 uv, float z, inout float gap, float near, float far, bool lens) {
  vec2 s = vec2(textureSize(maps, 0)), lo = R.xy * s, hi = (R.xy + R.zw) * s - 1.; vec2 p = (R.xy + uv * R.zw) * s - .5, f = fract(p); ivec2 i = ivec2(floor(p)); float a = 0., g = 0.;
  for (int k = 0; k < 4; k++) { ivec2 q = ivec2(k & 1, k >> 1); float d = texelFetch(maps, clamp(i + q, ivec2(lo), ivec2(hi)), 0).r; d = lens ? deep(d, near, far) : near + d * (far - near);
    float w = (q.x == 1 ? f.x : 1. - f.x) * (q.y == 1 ? f.y : 1. - f.y); a += w * step(z, d); g += w * max(z - d, 0.); }
  gap += g; return a;
}
// every pixel looks at its shadows from another side, which evens out as samples are added up. A quick picture is only one, so there they all look alike
float turnOf() { return tick == 0. ? 1.1 : 6.2832 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy) + 5.588238 * floor(tick * 61.), vec2(.06711056, .00583715))) + tick); }
vec2 disc(int i, int n, float t) { float r = sqrt((float(i) + .5) / float(n)), a = float(i) * 2.39996 + t; return r * vec2(cos(a), sin(a)); }
// a lamp with a size: look how far off the thing in the way is, then blur by that much
float soft_(vec4 R, vec2 uv, float z, out float gap, float near, float far, float size, float t) {
  float n = 0., d = 0.; gap = 0.; vec2 s = vec2(textureSize(maps, 0));
  for (int i = 0; i < TAPS; i++) { vec2 q = clamp(uv + disc(i, TAPS, t) * size * .35, .002, .998); float e = deep(texelFetch(maps, ivec2((R.xy + q * R.zw) * s), 0).r, near, far); if (e < z) { n += 1.; d += e; } }
  float w = tick == 0. ? clamp(size * .06, .001, .004) : n > 0. ? clamp((z - d / n) / (d / n) * size, .0006, .03) : .0006, a = 0.;
  for (int i = 0; i < TAPS; i++) a += four(R, clamp(uv + disc(i, TAPS, t + 1.) * w, .002, .998), z, gap, near, far, true);
  gap /= float(TAPS); return a / float(TAPS);
}
vec3 through(float gap) { return soft * vec3(.55, .3, .18) * exp(-gap / vec3(.055, .024, .012)); }
struct Skin { vec3 n, g, base; float rough, metal, f0, clear; };
vec3 V;
vec3 lit(Skin s, vec3 l, vec3 e, float vis, float gap) {
  vec3 nd = vec3(dot(mix(s.g, s.n, .4), l), dot(mix(s.g, s.n, .7), l), dot(s.n, l)), wrap = soft * vec3(.2, .085, .04);
  vec3 dif = max(nd + wrap, 0.) / (1. + wrap) * mix(through(gap), vec3(1.), vis) * s.base * (1. - s.metal);
  vec3 h = normalize(l + V); float nl = max(dot(s.n, l), 0.), nv = max(dot(s.n, V), .05), nh = max(dot(s.n, h), 0.), vh = max(dot(V, h), 0.);
  float a = s.rough * s.rough, a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; vec3 f0 = mix(vec3(s.f0), s.base, s.metal), F = f0 + (1. - f0) * pow(1. - vh, 5.);
  float k = a * .5, G = 1. / ((nl * (1. - k) + k) * (nv * (1. - k) + k)); vec3 sp = F * min(a2 / (d * d) * G * .25, 60.);
  // a second, sharper skin where it is wet or oiled
  float b = .16, b2 = b * b * b * b, e2 = nh * nh * (b2 - 1.) + 1.; sp += s.clear * (.04 + .96 * pow(1. - vh, 5.)) * min(b2 / (e2 * e2) * .25 / max(vh * vh, .1), 40.);
  return e * (dif + sp * nl * vis);
}
// the room the lamps stand in, as a blurred reflection
vec3 room(vec3 r, float b) {
  float w = .04 + b * .55; vec3 c = mix(vec3(.05, .035, .025), vec3(.07, .06, .055), smoothstep(-.4, .6, r.y));
  vec3 k = normalize(vec3(-.55, .62, .56)); vec3 u = normalize(cross(k, vec3(0, 1, 0))), v = cross(u, k); float f = dot(r, k); vec2 q = vec2(dot(r, u), dot(r, v)) / max(f, .05);
  float box = smoothstep(.42 + w, .42 - w, abs(q.x)) * smoothstep(.34 + w, .34 - w, abs(q.y)) * step(0., f); c += vec3(1., .82, .6) * 3.4 * box / (1. + b * 2.);
  k = normalize(vec3(.85, .3, .42)); f = dot(r, k); c += vec3(.36, .5, .7) * .5 * smoothstep(.86 - w, .98, f);
  return c;
}
void bump(vec3 p, vec3 n, float amount, out vec3 nb, out vec4 t) {
  vec3 w = pow(abs(n), vec3(7.)); w /= w.x + w.y + w.z; p = p * scale + press * vec3(.37, .61, .23); p /= ${SPAN.toFixed(3)};
  vec4 x = texture(skin, p.zy + seed.xy), y = texture(skin, p.xz + seed.yz), z = texture(skin, p.xy + seed.zx);
  vec2 a = (x.xy - .5) / .7, b = (y.xy - .5) / .7, c = (z.xy - .5) / .7; vec3 d = w.x * vec3(0., a.y, a.x) + w.y * vec3(b.x, 0., b.y) + w.z * vec3(c, 0.);
  d -= n * dot(d, n); nb = normalize(n - amount * d); t = x * w.x + y * w.y + z * w.z;
}
void main() {
#if defined(LOOK) && (KIND == 4 || KIND == 7)
  discard; // these pass no light on
#elif KIND == 4
  { vec3 v = normalize(cameraPosition - vW); float r = abs(dot(normalize(vNW), v)); vec3 q = glow * vHue * mix(.35, 1.15, r * r) * (.75 + .5 * f3(vO * 14.)); if (marble > .5) q = mix(glow, glow * vec3(.5, .2, .06), smoothstep(-.06, .17, vO.y + .05 * (1. - r))) * mix(.4, 1.1, r); o0 = vec4(q, 1.); return; }
#elif KIND == 7
  { // glass and coloured film. Some samples stop at it, the rest go straight through
    vec3 v = normalize(cameraPosition - vW), n = normalize(vNW); n *= sign(dot(n, v) + 1e-5); n = normalize(n + (vec3(n3(vO * 7.), n3(vO * 7. + 5.), n3(vO * 7. + 9.)) - .5) * .12 * print);
    float f = .05 + .95 * pow(1. - max(dot(n, v), 0.), 4.), skinny = clamp(f + gloss * (.6 + .6 * n3(vO * 11.)), 0., 1.); if ((tick > 0. ? h31(vec3(gl_FragCoord.xy, tick * 91.7)) : fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) > skinny) discard;
    vec3 r = reflect(-v, n), c = room(r, .06) * f, l = starAt.xyz - vW; c += glow * (.7 + .6 * n3(vO * 9.)) * (.35 + f); vec3 h = normalize(normalize(l) + v); c += starC / (dot(l, l) + .05) * pow(max(dot(n, h), 0.), 90.) * .5;
    l = keyAt.xyz - vW; h = normalize(normalize(l) + v); c += keyC / dot(l, l) * pow(max(dot(n, h), 0.), 500.) * 6.; l = rimAt.xyz - vW; h = normalize(normalize(l) + v); c += rimC / dot(l, l) * pow(max(dot(n, h), 0.), 500.) * 6.; o0 = vec4(min(c / skinny, vec3(20.)), 1.); return; }
#else
  vec3 N = normalize(vN), nb = N, base = tone * vHue; vec4 t = vec4(.5, .5, .62, 0.); float ro = rough, cl = gloss; 
#if KIND == 0 // clay
  {
    float hands = max(.3 + 1.05 * smoothstep(.3, .66, n3(vO * 1.9 + seed * 7.)), vThumb * 2.); bump(vO, N, print * hands, nb, t);
    float m = f3(vO * 2.3 + seed * 9.), st = n3(vec3(vO.x * 3. + m * 2., vO.y * 17. + m * 5., vO.z * 3.) + seed * 31.);
    base *= 1. + (m - .47) * .34; base = mix(base, tone2, marble * smoothstep(.66, .92, st) * smoothstep(.42, .62, n3(vO * 2.1 + seed * 3.)));
    base = mix(base * base * .55, base, smoothstep(.02, .46, vFold)); base = mix(base, sqrt(base) * .9, .22 * smoothstep(.62, .95, vFold));
    base *= mix(.72, 1.1, t.z); float bit = h31(floor(vO * 95.) + seed); vec3 fr = fract(vO * 95.) - .5; if (bit > .9965) base = mix(base, bit > .9985 ? vec3(.8, .74, .62) : vec3(.06, .04, .03), smoothstep(.42, .2, length(fr)));
    ro = clamp(rough + .16 * (n3(vO * 3.7 + seed * 5.) - .5) - .12 * t.w, .2, 1.); cl = gloss * (.55 + .7 * n3(vO * 4.1 + seed));
  }
#elif KIND == 1 // card or wood with a coat of poster paint: you can see the brush
  {
    vec3 q = abs(N.y) > .7 ? vO.xzy : abs(N.x) > .7 ? vO.zyx : vO; float a = n3(vec3(q.xy * vec2(1.3, 1.7), seed.x * 9.)) * 2.6 + seed.y * 6.; vec2 p = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy * vec2(1., 1.);
    p = q.xy + vec2(n3(q * 2.) * .25, 0.); float s = n3(vec3(p.x * 5., p.y * 120., 1.) + seed) * .6 + n3(vec3(p.x * 9., p.y * 260., 3.) + seed) * .4, s2 = n3(vec3(p.x * 5., p.y * 120. + 1.2, 1.) + seed) * .6 + n3(vec3(p.x * 9., p.y * 260. + 1.2, 3.) + seed) * .4;
    base = mix(tone, tone2, clamp(marble * (f3(vO * vec3(1.2, 3., 1.2) + seed) * 1.6 - .35 + (s - .5) * .7), 0., 1.)); vec3 up = abs(N.y) > .7 ? vec3(0, 0, 1) : vec3(0, 1, 0); nb = normalize(N + up * (s - s2) * .35 * print); bump(vO, nb, print * .25, nb, t);
    base = mix(base * .55, base, smoothstep(.1, .45, vFold)); base = mix(base, vec3(.62, .5, .36), .7 * smoothstep(.72, .95, vFold) * smoothstep(.4, .6, n3(vO * 9.))); ro = rough + .12 * (s - .5);
  }
#elif KIND == 2 // bare wood
  {
    vec3 q = (marble > .5 ? vO.zyx : vO) + seed * 3.; q.xz += .05 * n3(q * vec3(.8, 1., 6.)); float ring = .6 * n3(vec3(q.x * .34, q.y * 11., q.z * 17.)) + .4 * n3(vec3(q.x * .7, q.y * 23., q.z * 37.)), g = n3(vec3(q.x * 3., q.y * 60., q.z * 95.)), pore = smoothstep(.72, .8, n3(vec3(q.x * 7., q.y * 130., q.z * 190.)));
    float g2 = n3(vec3(q.x * 3., q.y * 60., q.z * 95. + 1.)); base = mix(tone, tone2, smoothstep(.28, .78, ring) * .62 + g * .28); base *= 1. - .45 * pore; base *= .8 + .4 * f3(vO * 1.4 + seed); { vec3 side = marble > .5 ? vec3(1, 0, 0) : vec3(0, 0, 1); nb = normalize(N + side * ((g - g2) * .22 * print + .1 * pore)); }
    base = mix(base * .4, base, smoothstep(.05, .45, vFold)); ro = rough + .15 * (g - .5) + .12 * pore;
  }
#elif KIND == 3 // wire, tin
  {
    float s = n3(vO * vec3(40.) + seed), sc = n3(vec3(vO.x * 9., vO.y * 160., vO.z * 9.)); nb = normalize(N + (vec3(s, n3(vO * 40. + 9.), n3(vO * 40. + 19.)) - .5) * .12 * print + vec3(0, 1, 0) * (sc - .5) * .1 * print); base *= .75 + .5 * f3(vO * 5. + seed); ro = clamp(rough + .22 * (f3(vO * 7.) - .45), .12, 1.);
  }
#elif KIND == 6 // paper and card, torn or cut
  {
    float s = n3(vO * 130.), a = f3(vO * 11.); base *= .9 + .16 * a + .06 * s; nb = normalize(N + (vec3(s, n3(vO * 130. + 5.), n3(vO * 130. + 11.)) - .5) * .16);
  }
#elif KIND == 8 // paper with something drawn or printed on it
  {
    vec4 k = texture(card, vU); float s = n3(vO * 130.); base = mix(base * (.94 + .1 * f3(vO * 11.)), k.rgb, k.a); nb = normalize(N + (vec3(s, n3(vO * 130. + 5.), n3(vO * 130. + 11.)) - .5) * .12);
  }
#elif KIND == 5 // cotton wool
  {
    vec3 q = vO * 9. + 2.2 * vec3(n3(vO * 5.), n3(vO * 5. + 3.), n3(vO * 5. + 6.)); nb = normalize(N + (vec3(f3(q * 2.), f3(q * 2. + 4.), f3(q * 2. + 8.)) - .47) * 1.5); base *= .8 + .4 * f3(q * 3.); ro = 1.;
  }
#endif
  vec3 g = normalize(vNW), n = normalize(vTurn * nb); V = normalize(cameraPosition - vW);
#ifdef LOOK
  o0 = vec4(base * (1. - .6 * metal), 1.); o1 = vec4(g, 1.); o2 = vec4(vW, 1.);
#else
  if (dot(n, V) < .02) n = normalize(n + V * (.04 - dot(n, V)));
  Skin s = Skin(n, g, base, clamp(ro, .12, 1.), metal, shine, cl); vec3 c = vec3(0.); float gap;
  float turn = turnOf(), v;
  { vec3 d = keyAt.xyz - vW; float r = length(d); vec3 l = d / r; vec4 q = keyM * vec4(vW + g * .012 + l * .008, 1.); vec2 uv = q.xy / q.w * .5 + .5;
    if (q.w > 0. && all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)))) { float cone = smoothstep(keyTo.w, mix(1., keyTo.w, .45), dot(-l, keyTo.xyz)); v = soft_(keyR, uv, q.w, gap, 1., keyAt.w, blur.x, turn); c += lit(s, l, keyC * cone / (r * r), v, gap); } }
  { vec3 d = rimAt.xyz - vW; float r = length(d); vec3 l = d / r; vec4 q = rimM * vec4(vW + g * (.006 + .0022 * r) + l * .01, 1.); vec2 uv = q.xy / q.w * .5 + .5; gap = 0.;
    if (q.w > 0. && all(greaterThan(uv, vec2(.002))) && all(lessThan(uv, vec2(.998)))) { float cone = smoothstep(rimTo.w, mix(1., rimTo.w, .45), dot(-l, rimTo.xyz)); v = four(rimR, clamp(uv + disc(1, 2, turn) * .004, .002, .998), q.w, gap, 1., rimAt.w, true); c += lit(s, l, rimC * cone / (r * r), v, gap); } }
  if (starC.r > 0.) { vec3 d = starAt.xyz - vW; float r = length(d); vec3 l = d / r, e = -l, a = abs(e); int f = a.y > a.x && a.y > a.z ? (e.y < 0. ? 4 : -1) : a.x > a.z ? (e.x > 0. ? 0 : 1) : (e.z > 0. ? 2 : 3); v = 1.; gap = 0.;
    if (f >= 0) { vec4 q = starM[f] * vec4(vW + g * .014 + l * .01, 1.); vec2 uv = q.xy / q.w * .5 + .5; v = 0.; for (int i = 0; i < 3; i++) v += four(starR[f], clamp(uv + disc(i, 3, turn) * blur.y, .004, .996), q.w, gap, .05, starAt.w, true); v /= 3.; gap /= 3.; }
    c += lit(s, l, starC / (r * r + .02), v, gap); }
  float r0 = s.rough, k0 = s.clear; s.rough = 1.; s.f0 = 0.; s.clear = 0.;
  for (int i = 0; i < ${DOMES}; i++) { vec4 q = domeM[i] * vec4(vW + g * .02, 1.); vec3 uv = q.xyz * .5 + .5; v = 1.; gap = 0.; if (all(greaterThan(uv.xy, vec2(.002))) && all(lessThan(uv.xy, vec2(.998)))) v = four(domeR[i], uv.xy, uv.z * domeTo[i].w - .015, gap, 0., domeTo[i].w, false); c += lit(s, domeTo[i].xyz, domeC[i], v, gap); }
  s.rough = r0; s.f0 = shine; s.clear = k0;
  // light passed on by whatever the lamps hit
  for (int i = 0; i < ${BOUNCE}; i++) { vec3 d = passP[i].xyz - vW; float r2 = dot(d, d); vec3 l = d / sqrt(max(r2, 1e-6)); c += s.base * (1. - s.metal) * passC[i] * max(dot(mix(s.g, s.n, .6), l), 0.) * max(dot(passN[i], -l), 0.) / max(r2, passP[i].w); }
  float ao = smoothstep(-.1, .5, vFold); vec3 R = reflect(-V, s.n), f0 = mix(vec3(shine), s.base, s.metal); float nv = max(dot(s.n, V), 0.); vec3 F = f0 + (max(vec3(1. - s.rough), f0) - f0) * pow(1. - nv, 5.);
  c += room(R, s.rough) * F * ao * mix(.55, 1., s.metal); c += room(R, .1) * s.clear * (.04 + .8 * pow(1. - nv, 5.)) * ao;
  c += fill * s.base * ao * (.65 + .35 * s.n.y) + glow * base;
  o0 = vec4(min(c, vec3(24.)), 1.); if (any(isnan(o0))) o0 = vec4(0., 0., 0., 1.);
#endif
#endif
}`;

export const detail = { taps: 6 }; // how many looks a shadow takes. A slow machine takes fewer
const lin = (c) => (c?.isColor ? c : new T.Color(c));
// A stuff is written down as plain words, { kind, tone, tone2, rough, ... }, so that a set can be built in a worker. This makes it real.
const kept = new Map();
export function stuff(spec, own = false) {
  const key = JSON.stringify(spec);
  if (!own && kept.has(key)) return kept.get(key);
  const { kind, tone = '#fff', tone2 = tone, seed = 1 } = spec,
    clay = kind === 'clay',
    r = (k) => (Math.abs(Math.sin(seed * 12.9898 + k * 78.233)) * 43758.5453) % 1;
  const m = new T.ShaderMaterial({
    glslVersion: '300 es',
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { KIND: KIND[kind], TAPS: detail.taps },
    side: spec.both ? T.DoubleSide : T.FrontSide,
    uniforms: {
      ...light,
      tone: { value: lin(tone) },
      tone2: { value: lin(tone2) },
      rough: { value: spec.rough ?? 0.64 },
      metal: { value: spec.metal ?? 0 },
      print: { value: spec.print ?? (clay ? 1.15 : 1) },
      scale: { value: spec.scale ?? (clay ? 0.66 : 1) },
      soft: { value: spec.soft ?? (clay ? 1 : 0) },
      marble: { value: spec.marble ?? (clay ? 0.3 : 0) },
      gloss: { value: spec.gloss ?? 0 },
      shine: { value: spec.shine ?? 0.042 },
      seed: { value: new T.Vector3(r(1), r(2), r(3)) },
      glow: { value: new T.Color(...(spec.glow ?? [0, 0, 0])) },
      press: { value: 0 }, // moved a little for every pose, so that prints boil as they do in a film
      card: { value: null },
      dented: { value: 0 },
      dent: many(DENTS, V4),
      push: many(DENTS, V4),
    },
  });
  if (!own) kept.set(key, m);
  return m;
}
// the same stuff as a lamp meets it: only its colour, which way it faces and where it is, for the light it passes on
export function met(m) {
  m.userData.met ??= new T.ShaderMaterial({
    glslVersion: '300 es',
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { ...m.defines, LOOK: 1 },
    uniforms: m.uniforms,
    side: m.side,
  });
  return m.userData.met;
}
// what a lamp sees is only how far things are
export const shade = new T.ShaderMaterial({
  glslVersion: '300 es',
  vertexShader: `void main() {${PLACE} gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.); }`,
  fragmentShader: 'void main() {}',
  side: T.DoubleSide,
  colorWrite: false,
});

// a thumb pressed into a piece, at a place and along a direction in the piece's own space. It keeps the last few
export function thumb(mesh, at, way, wide, deep) {
  if (!mesh.userData.own) {
    mesh.material = stuff(mesh.userData.spec, true);
    mesh.userData.own = true;
  }
  const u = mesh.material.uniforms,
    i = mesh.userData.marks ?? 0;
  u.dent.value[i % DENTS].set(at.x, at.y, at.z, wide);
  u.push.value[i % DENTS].set(way.x, way.y, way.z, deep);
  mesh.userData.marks = i + 1;
  u.dented.value = Math.min(i + 1, DENTS);
  return {
    set deep(d) {
      u.push.value[i % DENTS].w = d;
    },
  };
}
// a block of random numbers, for everything that is blotchy, grainy or dusty
export function dust() {
  const n = 32,
    d = new Uint8Array(n * n * n);
  let a = 9;
  for (let i = 0; i < d.length; i++) d[i] = (a = (Math.imul(a, 1103515245) + 12345) >>> 0) >>> 23;
  const t = new T.Data3DTexture(d, n, n, n);
  Object.assign(t, {
    format: T.RedFormat,
    type: T.UnsignedByteType,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
    wrapR: T.RepeatWrapping,
    unpackAlignment: 1,
    needsUpdate: true,
  });
  return t;
}
