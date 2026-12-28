/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six cloths under one soft light: satin, foil, rubber, velvet, linen, net. Every shader is written here.
import { FOLDS, WAVES } from './turn.js';
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
#define PI 3.14159265
float sat(float x) { return clamp(x, 0., 1.); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fb(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= .5; } return s; }
`;
// where the cloth is. Shared by every pass that draws it.
export const SHAPE = `
uniform sampler2D uTab; uniform mat3 uTurn, uSpin; uniform vec3 uShape, uDent; uniform vec4 uWob; uniform float uTime, uSize;
vec3 stir(vec3 p) { // things that bend the whole of space a little can not crease the cloth
  float r2 = dot(p.xy, p.xy); p.xy *= uShape.x * (1. + uShape.z * p.z * p.z); p.z *= uShape.y; p = uSpin * (uTurn * p) * uSize;
  p += uWob.x * vec3(sin(p.y * 3.1 + uTime * 2.1), sin(p.z * 2.7 + uTime * 1.7), sin(p.x * 3.3 - uTime * 1.9)) + uWob.y * vec3(sin(p.y * 7.3 - uTime * 3.), sin(p.x * 6.1 + uTime * 2.6), sin(p.y * 5.7 + p.x * 4. + uTime * 3.3));
  vec2 d = p.xy - uDent.xy; float g = exp(-dot(d, d) * 9.); p.z -= uDent.z * g * smoothstep(-.6, .9, p.z); p.xy += d * uDent.z * .5 * g; return p; }
void place(float col, float a, float k, out vec3 P, out vec3 N, out vec3 dir, out float phi, out mat3 M) {
  int c = int(col + .5); vec3 V = texelFetch(uTab, ivec2(c, 0), 0).xyz, Y = texelFetch(uTab, ivec2(c, ${1 + 2 * WAVES}), 0).xyz, F = vec3(0); float w = 2. * PI * a;
  for (int m = 1; m <= ${WAVES}; m++) { float cs = cos(float(m) * w), sn = sin(float(m) * w); vec3 A = texelFetch(uTab, ivec2(c, 2 * m - 1), 0).xyz, B = texelFetch(uTab, ivec2(c, 2 * m), 0).xyz; V += A * cs + B * sn; F += float(m) * (B * cs - A * sn);
    Y += texelFetch(uTab, ivec2(c, ${2 * WAVES} + 2 * m), 0).xyz * cs + texelFetch(uTab, ivec2(c, ${1 + 2 * WAVES} + 2 * m), 0).xyz * sn; }
  vec3 X = ${FOLDS}. * F + vec3(-V.y, V.x, 0); phi = (k + a) * 2. * PI / ${FOLDS}.; float s = sin(phi), q = cos(phi); mat3 R = mat3(q, s, 0, -s, q, 0, 0, 0, 1); float tau = (col / COLS * 2. - 1.) * ${(Math.PI / 2 - 4e-4).toFixed(7)}, lx = length(X) / cos(tau), ly = length(Y); V = R * V; X = R * normalize(X); Y = R * normalize(Y);
  P = stir(V); vec3 dx = stir(V + X * .003) - P, dy = stir(V + Y * .003) - P; N = normalize(cross(dx, dy)); dir = vec3(cos(tau) * q, cos(tau) * s, -sin(tau));
  dx *= lx / .003; dy *= ly / .003; vec3 g1 = cross(dy, N), g2 = cross(N, dx); g1 /= dot(dx, g1); g2 /= dot(dy, g2); M = outerProduct(g1, vec3(-s, q, 0)) + outerProduct(g2, vec3(-sin(tau) * q, -sin(tau) * s, -cos(tau))); } // M carries a slope on the round ball to the same slope on the cloth as it now lies
`;
export const VERT = (COLS) =>
  HEAD.replace('#define PI', `#define COLS ${COLS}.\n#define PI`) +
  SHAPE +
  `
layout(location = 0) in vec2 aAt; uniform mat4 uVP; uniform mat3 uRestA, uRestB; centroid out vec3 vP, vN, vA, vB; centroid out vec2 vC; out vec3 wP, wA, wB; centroid out mat3 vM;
void main() { vec3 d; float phi; place(aAt.x, aAt.y, float(gl_InstanceID), vP, vN, d, phi, vM); vA = uRestA * d; vB = uRestB * -d; vC = vec2(phi, (aAt.x / COLS - .5) * PI); wP = vP; wA = vA; wB = vB; gl_Position = uVP * vec4(vP, 1); }`;
export const DEPTH = HEAD + `centroid in vec3 vP; out vec4 o; void main() { o = vec4(1); }`;
// a thin first pass for the shade in the folds: distance and facing
export const THIN =
  HEAD +
  `centroid in vec3 vP, vN, vA, vB; uniform mat4 uView; layout(location = 0) out vec4 o; void main() { vec3 n = mat3(uView) * normalize(gl_FrontFacing ? vN : -vN); o = vec4(n, -(uView * vec4(vP, 1)).z); }`;
export const FULL = `#version 300 es
out vec2 uv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; uv = p * .5 + .5; gl_Position = vec4(p, 0, 1); }`;
export const SHADE =
  HEAD +
  `in vec2 uv; uniform sampler2D uThin; uniform vec4 uLens; uniform vec2 uShift; out vec4 o; // uLens: tan x, tan y, 1 / width, 1 / height
vec3 at(vec2 u, out vec3 n) { vec4 t = textureLod(uThin, u, 0.); n = t.xyz; float z = t.w > 0. ? t.w : 60.; return vec3((u * 2. - 1. - uShift) * uLens.xy * z, -z); }
void main() { vec3 n, m, p = at(uv, n); if (p.z < -50.) { o = vec4(1); return; } float a = h1(gl_FragCoord.xy) * 6.2832, j = h1(gl_FragCoord.yx + 9.7), near = 0., far = 0., wn = 0., wf = 0.;
  for (int i = 0; i < 22; i++) { float f = (float(i) + j) / 22., g = a + float(i) * 2.39996; float R = i % 2 == 0 ? .16 : .62; vec2 u = uv + vec2(cos(g), sin(g)) * sqrt(f) * R / (-p.z * uLens.xy * 2.); vec3 q = at(u, m), d = q - p; float l = length(d) + 1e-4, c = max(0., dot(n, d) / l - .04), v = c * smoothstep(1., .2, l / (R * 1.5)); if (i % 2 == 0) { near += v; wn += 1.; } else { far += v; wf += 1.; } }
  o = vec4(pow(sat(1. - 1.5 * near / wn), 1.2), pow(sat(1. - 1.75 * far / wf), 1.3), 0, 1); }`;
export const SMOOTH =
  HEAD +
  `in vec2 uv; uniform sampler2D uSrc, uThin; uniform vec2 uStep; out vec4 o; void main() { vec4 c = textureLod(uThin, uv, 0.); vec2 s = vec2(0); float w = 0.; for (int i = -4; i <= 4; i++) { vec2 u = uv + uStep * float(i); vec4 t = textureLod(uThin, u, 0.); float k = exp(-float(i * i) * .09) * exp(-abs(t.w - c.w) * 30.) * pow(max(.02, dot(t.xyz, c.xyz)), 4.); s += textureLod(uSrc, u, 0.).xy * k; w += k; } o = vec4(s / max(w, 1e-4), 0, 1); }`;
// the room: soft walls, one big soft lamp up on the left, a slim reflector on the right
const ROOM = `
uniform vec3 uWall, uFloor, uLamp, uEye; uniform float uKey, uCard;
vec3 walls(vec3 d, float r) { float u = d.y * .5 + .5; vec3 c = mix(uFloor * .5, uWall, smoothstep(.2 - r * .3, .62 + r * .3, u)); c *= .55 + .75 * smoothstep(-.2, 1.1, dot(d, uLamp)); float s = .05 + r * .7; vec3 q = d; float strip = smoothstep(.28 + s, .28 - s * .3, abs(atan(q.z, q.x) + .35) * 1.) * smoothstep(.75 + s, .6 - s, abs(q.y - .05)); vec2 cp = abs(d.xy / max(.05, 1. + d.z)) - vec2(.62, .34); float card = smoothstep(.42 + r * .4, .30 - r * .2, length(max(cp, 0.))) * uCard; c = mix(c, vec3(.93, .94, .96) * (.40 + .62 * smoothstep(-.8, .7, d.y - .35 * d.x)) * (.84 + .22 * smoothstep(-.5 - r, .5 + r, sin(d.x * 7. + d.y * 2.5 + .6))), card); return c + vec3(1., .97, .93) * strip * .85 * (1. - .75 * uCard) / (1. + r * 3.); }
float lamp(vec3 d, float r) { vec3 x = normalize(cross(vec3(0, 1, 0), uLamp)), y = cross(uLamp, x); float z = dot(d, uLamp); if (z < .02) return 0.; vec2 p = vec2(dot(d, x), dot(d, y)) / z; float s = .025 + r * r * 1.5 + r * .12; vec2 e = smoothstep(vec2(.46, .62) + s, vec2(.46, .62) - s, abs(p)); float bars = mix(smoothstep(.0, .012 + s * .5, abs(p.x)) * .25 + .75, 1., sat(r * 6.)); return e.x * e.y * bars / (1. + r * r * 9. + r * 1.2); }
uniform sampler2DShadow uShade; uniform sampler2D uShadeZ; uniform mat4 uLampVP; uniform float uThinness;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float lit(vec3 p, vec3 n, float wide) { vec4 q = uLampVP * vec4(p + n * .012, 1); vec3 s = q.xyz * .5 + .5; if (any(greaterThan(abs(s.xy - .5), vec2(.498)))) return 1.; float a = ign(gl_FragCoord.xy) * 6.2832, ca = cos(a), sa = sin(a); mat2 R = mat2(ca, sa, -sa, ca); float b = 0., k = 0.;
  for (int i = 0; i < 8; i++) { float f = sqrt((float(i) + .5) / 8.), g = float(i) * 2.39996; float z = textureLod(uShadeZ, s.xy + R * vec2(cos(g), sin(g)) * f * .05 * wide, 0.).x; if (z < s.z - .002) { b += z; k += 1.; } } if (k < .5) return 1.; float gap = max(0., s.z - b / k), w = clamp(gap * .42, .0016, .075) * wide, l = 0.;
  for (int i = 0; i < 16; i++) { float f = sqrt((float(i) + .5) / 16.), g = float(i) * 2.39996 + 1.; l += texture(uShade, vec3(s.xy + R * vec2(cos(g), sin(g)) * f * w, s.z - .0012 - w * .06)); } vec2 e = abs(s.xy - .5); return mix(l / 16., 1., smoothstep(.34, .48, max(e.x, e.y))); }
vec3 envB(vec3 f0, float r, float nv) { vec4 q = r * vec4(-1, -.0275, -.572, .022) + vec4(1, .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; vec2 k = vec2(-1.04, 1.04) * a + q.zw; return f0 * k.x + k.y; }
`;
export const BACK =
  HEAD +
  ROOM +
  `in vec2 uv; uniform mat4 uInv; uniform vec4 uDisc; uniform vec3 uDiscCol, uRing; uniform float uDown; out vec4 o;
void main() { vec4 a = uInv * vec4(uv * 2. - 1., 1, 1); vec3 d = normalize(a.xyz / a.w - uEye); vec3 c = uWall; float v = uv.y; vec2 q = vec2(0); { float t = (-2.2 - uEye.z) / d.z; if (t > 0.) q = (uEye + d * t).xy * uDisc.x; }
  float glow = exp(-dot(q - vec2(-1.1, .9), q - vec2(-1.1, .9)) * .09); c *= .74 + .46 * glow; float fl = smoothstep(-1.1, -3.4, q.y); c = mix(c, uFloor * (.8 + .3 * glow), fl);
  if (uDisc.w > .001) { float r = length(q), w = fwidth(r) * 1.2, k = uDisc.w; float ring = uDisc.z * 1.16; vec3 e = mix(c, uRing * (.72 + .5 * glow), smoothstep(ring + w, ring - w, r) * k); c = mix(e, uDiscCol * (.74 + .5 * glow), smoothstep(uDisc.z + w, uDisc.z - w, r) * k); }
  { vec2 e = (q - vec2(.42, -.62)) * vec2(.8, .72); float a = .40 * exp(-dot(e, e) * .85); e = (q - vec2(.12, -1.22)) * vec2(.95, 2.6); a = 1. - (1. - a) * (1. - .42 * exp(-dot(e, e) * 1.5)); c *= mix(vec3(1), mix(uFloor * uFloor, vec3(.12), .35), a * uThinness); } c *= 1. + (ign(gl_FragCoord.xy) - .5) * .012; o = vec4(c * uDown, 1); }`;
export const CLOTH =
  HEAD +
  ROOM +
  `
centroid in vec3 vP, vN, vA, vB; centroid in vec2 vC; in vec3 wP, wA, wB; centroid in mat3 vM; uniform mat3 uRestA, uRestB; uniform vec2 uPx; uniform sampler2D uAO, uPageA, uPageB, uArtA, uArtB; uniform mat4 uPrintA, uPrintB; uniform vec2 uHush; uniform ivec2 uKind; uniform vec3 uCol[2], uCol2[2]; uniform vec2 uPages, uArts, uRaise, uLoose, uStitch; uniform float uMid, uTime, uSew, uDown, uNear; uniform vec4 uTile; out vec4 o;
float ggx(float nh, float a) { a *= a; float d = nh * nh * (a - 1.) + 1.; return a / (PI * d * d); }
vec3 many(float a, vec3 c) { return max(vec3(a), ((a * (2.0404 * c - .3324) + (-4.7951 * c + .6417)) * a + (2.7552 * c + .6903)) * a); }
vec4 page(sampler2D t, vec3 d, mat4 rest) { vec4 q = rest * vec4(d, 1); vec2 u = q.xy / q.w * .5 + .5; vec3 e = uEye; float f = smoothstep(.02, .1, dot(d, normalize(vec3(0, 0, uTile.w) - d))); vec4 c = texture(t, vec2(u.x, 1. - u.y)); return any(greaterThan(abs(u - .5), vec2(.5))) ? vec4(0) : c * f; }
vec2 wrap(vec3 d) { return vec2(atan(d.x, d.z) / 2.6 + .5, .5 - asin(clamp(d.y, -1., 1.)) / 2.); }
void main() {
  bool out_ = gl_FrontFacing; int s = out_ ? 1 : 0, kind = uKind[s]; if (out_ && uHush.x > .9999 && uKind[0] != 5 && uNear < .01) discard; vec3 dir = normalize(out_ ? vB : vA), n = normalize(out_ ? vN : -vN), V = normalize(uEye - vP), g = n;
  // cloth has a grain: two round pieces sewn together at the rim, each with straight threads
  float side = dir.z >= 0. ? 1. : -1.; vec2 uv = dir.xy * sqrt(2. / (1. + abs(dir.z))) * vec2(side, 1.) + (side < 0. ? 5. : 0.); vec3 wd = normalize(out_ ? wB : wA); vec2 wu = wd.xy * sqrt(2. / (1. + abs(wd.z))) * vec2(wd.z >= 0. ? 1. : -1., 1.); vec2 ux = dFdx(wu), uy = dFdy(wu); if (dot(ux, ux) + dot(uy, uy) > .05) { ux = vec2(1e-4, 0); uy = vec2(0, 1e-4); }
  mat3 M = out_ ? -vM * transpose(uRestB) : vM * transpose(uRestA); float kz = sqrt(2. / (1. + abs(dir.z))), dz = -.5 * kz / (1. + abs(dir.z)) * side; float foot = length(vec2(length(ux), length(uy))); vec3 t = normalize(M * (side * vec3(kz, 0, dir.x * dz)) + 1e-7 * g.yzx), b = normalize(M * vec3(0, kz, dir.y * dz) + 1e-7 * g.zxy);
  vec3 col = uCol[s], tint = uCol2[s], f0 = vec3(.04); float rough = .5, metal = 0., fuzz = 0., satin = 0., through = 0., alpha = 1., weave = 0.; vec2 nudge = vec2(0);
  float w1 = fb(uv * 3.), w2 = fb(uv * vec2(9., 5.) + w1 * 2.);
  vec4 art = vec4(0), pg = vec4(0); float puff = 0.; vec2 au = wrap(dir); bool on = au.x > .003 && au.x < .997 && au.y > .003 && au.y < .997;
  // Work only the thread at the waist of the ball. The actors and
  // the words remain still on the shoulders and on the reverse.
  float pulse = uStitch[s];
  if (pulse > .5 && abs(au.y - .5) < .115) {
    vec2 p = au - .5;
    if (pulse < 1.5) p.x *= 1. - .085*pow(.5 + .5*cos(3.1*uTime),4.);
    else if (pulse < 2.5) {
      float a = .15 * sin(2.45*uTime);
      p = mat2(cos(a),sin(a),-sin(a),cos(a)) * p;
    }
    else if (pulse < 3.5) p.y += .008*sin(uTime*3.6 - p.x*21.);
    else p *= .99 + .03*sin(3.*uTime);
    au = p + .5;
  }
  if (uArts[s] > 0. && on) { vec2 aw = wrap(wd), dx = dFdx(aw), dy = dFdy(aw); if (length(dx) + length(dy) > .2) { dx = vec2(0); dy = vec2(0); } art = out_ ? textureGrad(uArtB, au, dx, dy) : textureGrad(uArtA, au, dx, dy); if (uRaise[s] > 0.) { float e = 3.2 / 1024., l = 2.6; vec4 h; if (out_) h = vec4(textureLod(uArtB, au + vec2(e, 0), l).a, textureLod(uArtB, au - vec2(e, 0), l).a, textureLod(uArtB, au + vec2(0, e), l).a, textureLod(uArtB, au - vec2(0, e), l).a); else h = vec4(textureLod(uArtA, au + vec2(e, 0), l).a, textureLod(uArtA, au - vec2(e, 0), l).a, textureLod(uArtA, au + vec2(0, e), l).a, textureLod(uArtA, au - vec2(0, e), l).a); nudge -= vec2(h.x - h.y, h.w - h.z) * uRaise[s]; puff = h.x + h.y + h.z + h.w; } }
  if (pulse > .5 && abs(au.y - .5) < .115) {
    float f = abs(fract(.36*uTime - au.x * 2. - au.y*.38) - .5);
    art.rgb += vec3(.35,.21,.06) * (1. - smoothstep(0.,.05,f));
  }
  if (uPages[s] > 0.) pg = (out_ ? page(uPageB, dir, uPrintB) : page(uPageA, dir, uPrintA)) * uPages[s];
  float fine = 1.; vec2 ax = vec2(1, 0);
  if (kind == 0) { // satin
    satin = 1.; rough = .3; through = .5; float k = 520.; vec2 q = uv * vec2(k, k * .8); fine = smoothstep(.55, .12, foot * k); float yarn = sin(q.x * 6.2832); nudge += vec2(yarn * .22, sin(q.y * 6.2832 + floor(q.x) * 2.5) * .06) * fine; float slub = vn(vec2(uv.x * 300., uv.y * 5.)) * .6 + vn(vec2(uv.x * 90., uv.y * 2.)) * .4; col *= .9 + .2 * slub; nudge.x += (slub - .5) * .16;
    vec2 g1 = vec2(vn(uv * vec2(4.2, 2.6) + 3.), vn(uv * vec2(3.4, 4.4) + 11.)) - .5, g2 = vec2(vn(uv * vec2(15., 6.) + w1 * 3.), vn(uv * vec2(6., 13.) + w1 * 4. + 5.)) - .5; nudge += g1 * (.26 + .5 * uMid) + g2 * (.10 + .28 * uMid); float rim = smoothstep(.45, 0., abs(dir.z)); nudge += rim * vec2(-dir.y, dir.x) * sin(atan(dir.y, dir.x) * 46. + w1 * 6.) * .28;
    if (uRaise[s] > 0. && puff > .02) { float halo = puff * .25, wv = vn(uv * vec2(38., 30.)) - .5; nudge += vec2(wv, vn(uv * vec2(30., 38.) + 9.) - .5) * .5 * halo * (1. - halo) * 2.; }
    col = mix(col, art.rgb, art.a); f0 = mix(vec3(.14), col, .62); if (art.a > .5) ax = vec2(0, 1);
  } else if (kind == 1) { // foil: a sheet that has been crumpled and smoothed again
    metal = 1.; float rr = length(dir.xy), an = atan(dir.y, dir.x), edge = smoothstep(.62, 1., rr) + .35 * smoothstep(.35, .9, rr) * uMid; vec2 tn = vec2(-dir.y, dir.x) / max(rr, .05); float pl = 0.; for (int i = 0; i < 3; i++) { float k = 5. * pow(2.1, float(i)), e = .035 / float(i + 1); vec2 sh_ = vec2(float(i) * 9.3 + 20. + rr * 1.5, side * 4.); vec2 p0 = vec2(cos(an - e), sin(an - e)) * k + sh_, p1 = vec2(cos(an + e), sin(an + e)) * k + sh_; pl += (abs(vn(p1) - .5) - abs(vn(p0) - .5)) / (2. * e) / k * 2.6 / float(i + 1); }
    nudge += tn * pl * edge * edge * 1.15; vec2 sum = vec2(0); float a_ = 1., sc = 1.6; for (int i = 0; i < 4; i++) { float g_ = float(i) * 1.13 + .4; mat2 m = mat2(cos(g_), sin(g_), -sin(g_), cos(g_)); vec2 z = m * uv * sc + float(i) * 3.7; vec2 h; for (int ax_ = 0; ax_ < 2; ax_++) { vec2 d = ax_ == 0 ? vec2(.04, 0) : vec2(0, .04); h[ax_] = (vn(z + d) - vn(z - d)) / .08; } sum += (h * m) * a_; sc *= 1.9; a_ *= .55; } nudge += sum * (.035 + .20 * uMid); rough = .09 + .05 * w2; f0 = col; col = f0;
  } else if (kind == 2) { // rubber
    rough = .3 + .16 * uHush[s] + .08 * w2; f0 = vec3(.045); nudge += (vec2(vn(uv * 90.), vn(uv * 90. + 40.)) - .5) * .03; col *= .9 + .2 * w1; col = mix(col, art.rgb, art.a); if (art.a > .4) rough = .34;
  } else if (kind == 3) { // velvet
    fuzz = 1.; rough = .8; vec2 nap = vec2(fb(uv * 2.6 + 1.), fb(uv * 2.6 + 9.)) - .47; nudge += nap * (.2 + 1. * uMid); nudge += (vec2(vn(uv * vec2(26., 9.) + w1 * 6.), vn(uv * vec2(9., 26.) + w1 * 6.)) - .5) * (.12 + .5 * uMid); nudge += (vec2(vn(uv * 900.), vn(uv * 900. + 77.)) - .5) * .4 * smoothstep(.8, .2, foot * 450.); col *= .85 + .3 * w2; col = mix(col, art.rgb, art.a);
  } else if (kind == 4 || kind == 6) { // linen, plain weave; 6 is the same thing printed all over
    float k = 150.; vec2 q = uv * k, i = floor(q), f = fract(q) - .5; fine = smoothstep(.5, .16, foot * k * .5); float up = mod(i.x + i.y, 2.); float thick = .78 + .3 * vn(vec2(i.x * 3.1, uv.y * 11.)), thin_ = .78 + .3 * vn(vec2(uv.x * 11., i.y * 3.7)); vec2 th = up > .5 ? vec2(f.x / thick, f.y) : vec2(f.x, f.y / thin_); float h = up > .5 ? cos(f.y * PI) * sqrt(max(0., 1. - 4. * th.x * th.x * .8)) : cos(f.x * PI) * sqrt(max(0., 1. - 4. * th.y * th.y * .8)); weave = h; nudge += (up > .5 ? vec2(-f.x * 1.5, f.y * .8) : vec2(f.x * .8, -f.y * 1.5)) * fine * -.8;
    float slub = up > .5 ? vn(vec2(i.x * 5.3, uv.y * 6.)) : vn(vec2(uv.x * 6., i.y * 4.1)); col *= mix(1., (.62 + .45 * h), fine * .8) * (.9 + .2 * slub); rough = .85; through = .55; nudge += (vec2(fb(uv * 4. + 3.), fb(uv * 4. + 11.)) - .47) * (.3 + .6 * uMid);
    if (kind == 4) { float st = smoothstep(.02, 0., abs(fract(uv.x * 4.) - .5) - .055) + smoothstep(.02, 0., abs(abs(fract(uv.x * 4.) - .5) - .12) - .012); float clear = smoothstep(.52, .8, abs(dir.x)) + step(side, 0.); col = mix(col, tint * (.7 + .4 * h), sat(st) * sat(clear) * .92); } else col = mix(col, art.rgb * (.8 + .25 * h), art.a);
    if (uLoose[s] > 0.) { vec2 e = abs(f) * 2.; float yarn = max(smoothstep(0., .12, 1. - uLoose[s] * .8 - e.x), smoothstep(0., .12, 1. - uLoose[s] * .8 - e.y)); alpha = mix(1. - uLoose[s] * .55, yarn, fine); }
  } else { // net
    float k = 34.; vec2 q = uv * k, r = vec2(1., 1.7320508), h = r * .5; vec2 a = mod(q, r) - h, c = mod(q - h, r) - h; vec2 gv = dot(a, a) < dot(c, c) ? a : c; vec2 e = abs(gv); float hx = max(dot(e, normalize(r)), e.x); float w = foot * k; float line = .5 - hx, tk = .055 + .025 * smoothstep(.45, .58, length(gv)); float cover = 1. - smoothstep(tk - w * .6, tk + w * .6, line); cover = mix(cover, .28, smoothstep(.25, .7, w)); float spot = 0.; { vec2 u = uv * 5.5, i = floor(u); vec2 v = fract(u) - .5; spot = smoothstep(.1 + foot * 6., .1 - foot * 6., length(v)); } alpha = max(cover, spot * .96); col = mix(col, tint, spot); rough = .6; through = .6; fuzz = .25; { float m = smoothstep(.98, .66, length(vP.xy * vec2(1., 1.3))) * max(uHush.x, uHush.y); col *= mix(1., .07, m); f0 *= 1. - .8 * m; fuzz *= 1. - m; alpha *= mix(1., .55, m); } nudge += gv * smoothstep(.1, 0., line) * 1.2 * (1. - spot);
  }
  // the seam, piped with cord
  float sm = abs(dir.z), sw = .0125; if (sm < sw && kind != 5) { float y = dir.z / sw; vec3 up = normalize((out_ ? vB : vA)); nudge = vec2(0); float a = atan(dir.y, dir.x); vec3 gz = normalize(M * vec3(0, 0, 1) + 1e-7); n = normalize(g + gz * y * 1.1); col = mix(uCol[s], tint, .35) * (.85 + .15 * sin(a * 420. + y * 2.5)); art.a = 0.; metal *= .7; } else { col *= 1. - .35 * smoothstep(sw * 3., sw, sm); n = normalize(g + (t * nudge.x + b * nudge.y)); }
  if (pg.a > .01) { vec3 ink = pg.rgb / max(pg.a, .01); col = mix(col, ink, pg.a); f0 = mix(f0, vec3(.05), pg.a); rough = mix(rough, .6, pg.a); metal *= 1. - pg.a; satin *= 1. - pg.a * .7; fuzz *= 1. - pg.a; }
  if (dot(n, V) < .02) n = normalize(n + V * (.03 - dot(n, V))); // Reflections use pow(1 - nv, p). Keep the base non-negative at the
  // centre of the ball even when the eye and the normal coincide.
  float nv = clamp(dot(n, V), 1e-3, 1.), nl = dot(n, uLamp), geo = dot(g, uLamp);
  vec2 ao = uThinness < .5 && uPx.x < 0. ? vec2(1) : textureLod(uAO, gl_FragCoord.xy * uPx, 0.).xy; float occ = mix(1., ao.x * ao.y, smoothstep(.02, .2, abs(dot(g, V)))); float sh = lit(vP, g * sign(geo), 1.); sh = mix(1., sh, mix(.5, 1., uThinness)); if (kind == 5) { occ = mix(1., occ, .6); sh = mix(1., sh, .6); }
  vec3 key = vec3(1., .965, .91) * uKey, amb = mix(uFloor * .55, uWall, sat(n.y * .5 + .6)) * (.62 + .3 * smoothstep(-.4, 1., dot(n, uLamp))), c; vec3 many_ = many(occ, col); if (kind == 4) amb *= 1. + .55 * uHush[s]; float wrapl = kind == 2 ? 0. : .12;
  float dif = sat((nl + wrapl) / (1. + wrapl)) * smoothstep(-.12, .1, geo + wrapl * .5); c = col * (1. - metal) * (key * dif * sh + amb * many_ * .8);
  if (through > 0.) c += col * col * key * through * sat(-geo * .9 + .05) * sh * (.6 + .4 * weave); vec3 R = reflect(-V, n);
  if (satin > .01) { vec3 ta = normalize(t * ax.x + b * ax.y), S = vec3(0); for (int i = -3; i <= 3; i++) { float f = float(i) / 3.; vec3 nn = normalize(n + ta * f * .5), rr = reflect(-V, nn); float w = exp(-f * f * 1.8); S += (key * 4.6 * lamp(rr, .3) * sh + walls(rr, .4) * occ * .8) * w; } S /= 4.;
    // A closer warp under the pale lettering keeps the lamp off it.
    if (abs(pulse) > .5 && uCol[s].r < .25) S *= mix(.18, .62, art.a);
    float fr = pow(1. - nv, 5.); c = mix(c, c * .55, satin); c += S * mix(f0, vec3(1), fr * .6) * satin * .95; }
  float spec = 1. - satin * .8; vec3 F = envB(mix(f0, col, metal), rough, nv); vec3 so = mix(vec3(occ), many(occ, col), metal); c += spec * F * (key * 3.4 * (kind == 2 ? 1. - .68 * uHush[s] : 1.) * lamp(R, rough) * mix(.0, 1., sh) + walls(R, rough) * so);
  if (kind == 2) { float cl = .04 + .96 * pow(1. - nv, 5.); cl *= 1. - .92 * uHush[s]; c += cl * .7 * (key * 5. * lamp(reflect(-V, g), .1) * sh + walls(reflect(-V, g), .12) * occ); }
  if (kind == 1) { vec3 R2 = reflect(R, normalize(g + .3 * n.yzx)); c += F * F * (1. - so) * walls(R2, .4) * .35 + F * uCol[1 - s] * (1. - occ) * .22 * uMid; }
  if (fuzz > 0.) { vec3 H = normalize(uLamp + V); float a = .3, sinh_ = sqrt(max(0., 1. - pow(sat(dot(n, H)), 2.))), D = (2. + 1. / a) * pow(sinh_, 1. / a) / 6.2832, vis = 1. / (4. * (sat(nl) + nv - sat(nl) * nv) + .05); c = mix(c, c * .5, fuzz) + fuzz * tint * (key * D * vis * sat(nl + .1) * sh * 1.25 + (amb * 1.25) * pow(1. - nv, 2.1) * occ); }
  if (kind == 5) c *= mix(1., mix(1.05, .2, smoothstep(-.9, .7, length(vP - uEye) - uTile.w)), (1. - uNear) * uMid); if (uSew > 0.) { float f = vC.y - 1.22 * sin(2. * vC.x + .5) * sin(vC.x * .5); float w = length(vec2(dFdx(f), dFdy(f))), l = smoothstep(3.4, 2.6, abs(f) / max(w, 1e-5) * uTile.z), under = smoothstep(6.5, 2.8, abs(f) / max(w, 1e-5) * uTile.z); float past = step(vC.x, uSew * 6.2832) * step(abs(vC.y), 1.36); float dash = .7 + .3 * sin(vC.x * 170. + f / max(w, 1e-5) * 1.2); vec3 th = uTile.xxy * 0. + vec3(1., .82, .16); l *= past; c *= 1. - .5 * under * past; c = mix(c, th * (.35 + .65 * sat(nl * .6 + .4)) * dash * (key * .55 + .45) * (.5 + .5 * occ), l); alpha = max(alpha, l); }
  if (uNear > 0.) { vec3 l = uEye + vec3(.05, .09, 0) - vP; float z = length(l); l /= z; float a = sat(dot(n, l)) , at = 1. / (1. + z * z * 7.); vec3 h = normalize(l + V); vec3 own = col * (kind == 2 ? 8. : kind == 3 ? 2.6 : 1.) * mix(vec3(1), many_, .5) * (1. - metal * .7) * (a * (kind == 5 || kind == 4 ? 1.1 : 2.6) * at + .05) + (mix(f0, col, metal) * ggx(sat(dot(n, h)), max(rough, .16)) * .5 + fuzz * tint * pow(1. - nv, 2.) * .5) * a * at * 1.6; c = mix(c, c * (kind == 5 ? .3 : .4) + own * vec3(1., .9, .76) * 1.5, uNear); c *= smoothstep(.02, .16, length(vP - uEye)); } c *= uDown; if (alpha < .02) discard; o = vec4(c, alpha); }`;
// small solid things: the fuse, the needle
export const SOLID_V =
  HEAD +
  `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; uniform mat4 uVP, uAt; out vec3 vP, vN, vO; void main() { vO = aP; vP = (uAt * vec4(aP, 1)).xyz; vN = mat3(uAt) * aN; gl_Position = uVP * vec4(vP, 1); }`;
export const SOLID =
  HEAD +
  ROOM +
  `in vec3 vP, vN, vO; uniform vec3 uInk; uniform vec2 uStuff; uniform float uDown, uTwist; out vec4 o; void main() { vec3 n = normalize(vN), V = normalize(uEye - vP); if (uStuff.y < 0.) { o = vec4(uInk * uDown, 1); return; } vec3 col = uInk; if (uTwist > 0.) { float a = atan(vN.y, vN.x), w = sin(vO.y * uTwist + a * 2.); col *= .7 + .4 * w; n = normalize(n + vec3(0, .35 * cos(vO.y * uTwist + a * 2.), 0)); } vec3 R = reflect(-V, n); float nl = sat(dot(n, uLamp)); vec3 key = vec3(1., .965, .91) * uKey, F = envB(mix(vec3(.04), col, uStuff.y), uStuff.x, sat(dot(n, V)) + .001); vec3 c = col * (1. - uStuff.y) * (key * nl * lit(vP, n, 1.) + uWall * .6) + F * (key * 3. * lamp(R, uStuff.x) + walls(R, uStuff.x)); o = vec4(c * uDown, 1); }`;
export const SPARK = `#version 300 es
precision highp float; layout(location = 0) in vec4 aP; uniform mat4 uVP; uniform float uPt; out float a; void main() { gl_Position = uVP * vec4(aP.xyz, 1); gl_PointSize = uPt * (.4 + aP.w) / gl_Position.w; a = aP.w; }`;
export const SPARK_F = `#version 300 es
precision highp float; in float a; uniform vec3 uInk; out vec4 o; void main() { vec2 p = gl_PointCoord * 2. - 1.; float d = max(0., 1. - dot(p, p)); o = vec4(uInk * d * d * a * 6., 0); }`;
export const BRIGHT =
  HEAD +
  `in vec2 uv; uniform sampler2D uSrc; uniform vec2 uStep; uniform float uCut; out vec4 o; void main() { vec3 s = vec3(0); for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1) * 2. - 1.; s += min(textureLod(uSrc, uv + d * uStep, 0.).rgb, vec3(12)); } s *= .25; float l = max(s.r, max(s.g, s.b)); o = vec4(uCut > 0. ? s * smoothstep(uCut, uCut * 2.4, l) : s, 1); }`;
export const BLUR =
  HEAD +
  `in vec2 uv; uniform sampler2D uSrc, uMore; uniform vec2 uStep; uniform float uMix; out vec4 o; void main() { vec3 s = vec3(0); float w = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { float k = (2. - abs(float(x))) * (2. - abs(float(y))); s += k * textureLod(uSrc, uv + vec2(x, y) * uStep, 0.).rgb; w += k; } o = vec4(s / w * uMix + textureLod(uMore, uv, 0.).rgb, 1); }`;
export const LAST =
  HEAD +
  `in vec2 uv; uniform sampler2D uSrc, uGlow; uniform vec2 uPx; uniform float uGrain, uVig; out vec4 o;
vec3 tone(vec3 x) { x *= .92; vec3 a = x * (x * 2.51 + .03) / (x * (x * 2.43 + .59) + .14); float l = dot(x, vec3(.2126, .7152, .0722)); return mix(a, vec3(dot(a, vec3(.2126, .7152, .0722))), smoothstep(1.5, 9., l) * .35); }
void main() { vec3 c = textureLod(uSrc, uv, 0.).rgb + textureLod(uGlow, uv, 0.).rgb * .055; vec2 q = uv - .5; c *= 1. - uVig * dot(q, q) * 1.1; c = sat(1.) * clamp(tone(c), 0., 1.); c = mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h1(gl_FragCoord.xy + uGrain) - .5) * .018; o = vec4(c, 1); }`;
