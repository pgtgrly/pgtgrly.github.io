/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the wood is made of. Each kind of thing says where its points are and what light does on it; the light itself is in light.js.
import { tiles, list } from './speller.js';
export const COLS = Math.max(1, tiles.length); // the letters on the stones, side by side in one picture
export const WIDE = Math.min(12, COLS + list.length);
export const ROWS = Math.ceil((COLS + list.length) / WIDE);
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
#define TAU 6.28318531
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
`;
export const QUAD = `#version 300 es
out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
// noise that repeats: r soft, g ridges, b fine, a very soft
export const NOISE =
  HEAD +
  `in vec2 uv; out vec4 o; vec2 gr(vec2 i, float n, float s) { float a = h21(mod(i, n) + s) * TAU; return vec2(cos(a), sin(a)); }
float gn(vec2 p, float n, float s) { vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(dot(gr(i, n, s), f), dot(gr(i + vec2(1, 0), n, s), f - vec2(1, 0)), u.x), mix(dot(gr(i + vec2(0, 1), n, s), f - vec2(0, 1)), dot(gr(i + 1., n, s), f - 1.), u.x), u.y); }
void main() { float a = 0., w = .5, n = 8.; for (int i = 0; i < 5; i++) { a += w * gn(uv * n, n, float(i) * 7.); w *= .5; n *= 2.; } float r = 0.; w = .5; n = 6.; float q = 1.; for (int i = 0; i < 5; i++) { float g = 1. - abs(gn(uv * n, n, 40. + float(i) * 7.)) * 2.4; g *= g; r += g * w * q; q = clamp(g * 1.4, 0., 1.); w *= .5; n *= 2.; } float b = 0.; w = .5; n = 48.; for (int i = 0; i < 3; i++) { b += w * gn(uv * n, n, 80. + float(i) * 7.); w *= .5; n *= 2.; } float c = 0.; w = .5; n = 3.; for (int i = 0; i < 3; i++) { c += w * gn(uv * n, n, 120. + float(i) * 7.); w *= .5; n *= 2.; } o = vec4(a * 1.05 + .5, r * .95, b * 1.1 + .5, c * 1.1 + .5); }`;
const VERT =
    HEAD +
    `layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2;
uniform mat4 uVP; uniform sampler2D uN; out vec3 vP, vN; out vec4 vS; flat out vec4 vI; vec3 qr(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
`,
  END = `void main() { vS = vec4(0.); vI = i2; place(vP, vN); gl_Position = uVP * vec4(vP, 1.); }`;
const FRAG =
  HEAD +
  `in vec3 vP, vN; in vec4 vS; flat in vec4 vI; uniform sampler2D uN; struct Mat { vec3 al, tr, n; float ro, sp, id; vec2 s; }; vec3 EM = vec3(0.); float RN = 0., FOUND = 0.;
vec4 ns(vec2 p) { return texture(uN, p); }
`;
export const KINDS = {};
// a beech leaf: dry on the ground, or green on its twig
KINDS.leaf = {
  v:
    VERT +
    `vec3 blade(vec2 p, float s, float dry) { float v = max(p.y, 0.), w = p.y < 0. ? .012 : .33 * pow(max(sin(3.1416 * pow(v, .84)), 0.), .78) * (1. + .05 * sin(v * 50. + s * 9.) * abs(p.x)) + .008 * (1. - v); float r1 = h11(s + 1.), r2 = h11(s + 2.), r3 = h11(s + 3.), c = mix(.35, 2.3, r1 * r1) * dry + .25, cup = mix(-.5, 1.5, r2) * dry + .22, x = p.x * w; float a = c * (p.y - .25), y = (sin(a) + sin(c * .25)) / c, z = (1. - cos(a)) / c * (r3 > .24 ? 1. : -1.); z += cup * x * x * 2.6 + dry * .05 * sin(p.y * 7. + s * 20.) * p.x; x *= 1. - .25 * abs(cup) * dry * p.x * p.x; return vec3(x, y - .45, z); }
void place(out vec3 P, out vec3 N) { float s = i2.x, dry = i2.y < .5 ? 1. - i2.y * 2.4 : .35; vec2 p = a0.xy; vec3 q = blade(p, s, dry), du = blade(p + vec2(.05, 0.), s, dry) - blade(p - vec2(.05, 0.), s, dry), dv = blade(p + vec2(0., .03), s, dry) - blade(p - vec2(0., .03), s, dry); P = i0.xyz + qr(i1, q) * i0.w; N = normalize(qr(i1, cross(du, dv) + vec3(0., 0., 1e-7))); vS.xy = p; }` +
    END,
  f:
    FRAG +
    `Mat look() { Mat m; vec2 p = vS.xy; float s = vI.x, u = abs(p.x), v = p.y; m.n = normalize(vN); float q = v * 8.5 - u * 1.7, tri = abs(fract(q) - .5) * 2., vein = smoothstep(.80, 1., tri) * step(0., v), mid = smoothstep(.075, .02, u * .33); vec3 T = normalize(dFdx(vP) * dFdy(v) - dFdy(vP) * dFdx(v) + 1e-9); m.n = normalize(m.n + T * cos(q * TAU) * .22 * step(0., v)); vec4 a = ns(p * vec2(.10, .3) + s * 7.13), b = ns(p * vec2(.35, .9) + s * 3.7); float r = h11(s * 3.1 + .7), r2 = h11(s * 5.3 + .2);
  if (vI.y < .5) { vec3 c = r < .30 ? vec3(.33, .135, .050) : r < .55 ? vec3(.44, .235, .100) : r < .74 ? vec3(.20, .085, .040) : r < .90 ? vec3(.53, .375, .205) : vec3(.47, .29, .060); c *= .62 + .75 * a.r; c = mix(c, c * vec3(.32, .26, .24), smoothstep(.50, .72, b.r + .22 * r2 - .06)); c = mix(c, vec3(.05, .026, .016), smoothstep(.70, .78, b.b + .1 * r) * .7); c = mix(c, c * 1.55 + .02, max(vein * .45, mid * .8)); c *= mix(.55, 1., vI.z); c *= .8 + .2 * smoothstep(1., .8, u); m.al = c; m.tr = c * vec3(1.5, .82, .34) * (1. - .55 * max(vein, mid)) * .75; m.ro = mix(.62, .36, vI.w); m.sp = .55 + vI.w; }
  else { vec3 c = mix(vec3(.060, .145, .018), vec3(.13, .24, .028), r) * (.75 + .5 * a.r); c = mix(c, c * 1.5 + .012, max(vein * .35, mid * .6)); m.al = c; m.tr = vec3(.30, .52, .045) * (.55 + .9 * r2) * (1. - .45 * max(vein, mid)); m.ro = .42; m.sp = .9; }
  m.id = vI.y < .5 ? 1. : 2.; m.s = p; return m; }`,
};
// one shoot of moss, seen from above it is a small star; in the full sun of the name it is greener and its foot stays dark, or it would look lit from inside
KINDS.moss = {
  v:
    VERT +
    `void place(out vec3 P, out vec3 N) { float s = i2.x, k = a0.x, n = a0.w, t = a0.z, hk = (k + .5) / n, az = k * 2.39996 + s * 40., E = mix(-.05, 1.25, hk * hk) + .25 * (h11(k + s * 91.) - .5), l = mix(.62, .40, hk) * (.8 + .4 * h11(k * 3. + s)); vec3 d = vec3(cos(az) * cos(E), sin(E), sin(az) * cos(E)), side = vec3(-sin(az), 0., cos(az)); float bend = h11(s + 5.) - .5; vec3 q = vec3(bend * hk * hk * .5, hk * .92, (h11(s + 6.) - .5) * hk * hk * .5) + d * l * t + side * a0.y * .085 * (1. - t * .9); q.y -= t * t * .16 * (1. - hk); P = i0.xyz + qr(i1, q) * i0.w; N = normalize(qr(i1, cross(side, d) * -1. + side * a0.y * .5)); vS = vec4(a0.y, t, hk, 0.); }` +
    END,
  f:
    FRAG +
    `Mat look() { Mat m; FOUND = vI.y; float t = vS.y, h = vS.z, s = vI.x; vec3 tip = mix(vec3(.17, .31, .032), vec3(.33, .43, .055), h11(s * 7.) * .8 + .2 * h) * mix(vec3(1.), vec3(.86, 1., 1.05), FOUND), lo = vec3(.030, .060, .010); m.al = mix(lo, tip, smoothstep(.15 * FOUND, 1. + .08 * FOUND, h * .65 + t * .5)) * mix(vec3(1.), vec3(1.15, .92, .6), vI.z) * vI.w; m.tr = m.al * mix(vec3(1.32, 1.44, .52), vec3(1.06, 1.34, .46), FOUND); m.n = normalize(vN); m.ro = .5; m.sp = .35; m.id = 3.; m.s = vP.xz; return m; }`,
};
// a fern's frond, every leaflet cut into leaflets
KINDS.fern = {
  v:
    VERT +
    `vec3 stalk(float s, out vec2 T) { float e = i2.y - i2.z * s, b = max(i2.z, .01); T = vec2(cos(e), sin(e)); return vec3((sin(i2.y) - sin(e)) / b, (cos(e) - cos(i2.y)) / b, 0.); }
void place(out vec3 P, out vec3 N) { float s = a0.y, x = a0.z, y = a0.w, sd = a0.x; vec2 T; vec3 c = stalk(s, T); float bare = smoothstep(.12, .22, s), pl = .235 * bare * pow(max(1. - s, 0.), .72) * (1. + .5 * s) * (.80 + .32 * h11(floor(s * 40.) * 3. + sd + i2.x * 9.)) + .004, pn = pl * .19 * (1. - x * .82) + .002; vec3 tn = vec3(T, 0.), up = vec3(-T.y, T.x, 0.), ot = vec3(0., 0., sd); float wob = h11(floor(s * 40.) + sd * 7. + i2.x * 5.) - .5, le = .34 + .34 * wob; vec3 dir = normalize(ot + tn * le), acr = normalize(tn - ot * le); vec3 q = c + dir * x * pl + acr * y * pn + up * (.10 * pl * x - (.38 + .5 * wob) * pl * x * x - abs(y) * pn * .25 + .03 * sin(s * 30. + i2.x * 50.) * x * pl); if (a1.x > .5) q = c + (up * cos(a0.z * TAU) + vec3(0., 0., 1.) * sin(a0.z * TAU)) * mix(.008, .0015, s); P = i0.xyz + qr(i1, q) * i0.w; N = normalize(qr(i1, a1.x > .5 ? up * cos(a0.z * TAU) + vec3(0., 0., 1.) * sin(a0.z * TAU) : up + dir * .18 * (x - .4) + acr * y * .35)); vS = vec4(x, y, s, a1.x); }` +
    END,
  f:
    FRAG +
    `Mat look() { Mat m; float x = vS.x, y = vS.y, s = vS.z, r = h11(vI.x * 3.); vec3 c = mix(vec3(.060, .125, .022), vec3(.145, .225, .036), r * .6 + .5 * s) * (.8 + .4 * ns(vec2(x, s * 9.) * .7 + r).r); c = mix(c, vec3(.30, .20, .05), step(.86, h11(vI.x * 11.)) * .8 * smoothstep(.2, .9, x + s * .4)); c = mix(c * 1.35, c, smoothstep(.0, .22, abs(y))); m.al = c; m.tr = c * vec3(1.55, 1.55, .5) * 1.15; if (vS.w > .5) { m.al = vec3(.13, .10, .035); m.tr = vec3(0.); } m.n = normalize(vN); m.ro = .5; m.sp = .55; m.id = 4.; m.s = vec2(x, s); return m; }`,
};
// everything solid: trunks, twigs, stones, mushrooms, the ground
const BARK = `uniform vec4 uEyes[6]; float calm(vec2 p, float w) { float k = 0.; for (int i = 0; i < 6; i++) { if (uEyes[i].z <= 0. || abs(uEyes[i].w - w) > .5) continue; vec2 q = (p - uEyes[i].xy) / uEyes[i].z; k = max(k, smoothstep(1.9, .9, length(q * vec2(.75, 1.1)))); } return k; }
float oak(vec2 p) { vec2 q = vec2(p.x * 2.3 + .16 * texture(uN, p * vec2(.6, .5)).a, p.y * .52 + .3 * texture(uN, p * vec2(1.7, .4)).r); float r = texture(uN, q).g, r2 = texture(uN, q * vec2(2.3, 3.1) + .31).g; return smoothstep(.95, .10, r * .8 + .35 * r2) * .85 + .20 * texture(uN, p * vec2(4.1, 2.3)).r + .10 * texture(uN, p * vec2(11., 5.)).r; }
float beech(vec2 p) { return .5 * texture(uN, p * vec2(.7, .45)).a + .22 * texture(uN, p * vec2(1.1, 3.6)).r + .05 * texture(uN, p * vec2(5., 9.)).b; }
`;
const CRACK = `float cr(vec2 p) { vec2 v[14]; v[0] = vec2(.70, .62); v[1] = vec2(.47, .30); v[2] = vec2(.20, .36); v[3] = vec2(-.02, .02); v[4] = vec2(-.30, .06); v[5] = vec2(-.52, -.40); v[6] = vec2(-.36, -.12); v[7] = vec2(-.40, -.16); v[8] = vec2(-.06, -.17); v[9] = vec2(.28, .13); v[10] = vec2(.50, .08); v[11] = vec2(.80, .42); v[12] = vec2(.78, .52); v[13] = vec2(.74, .58); float d = dot(p - v[0], p - v[0]), s = 1.; for (int i = 0, j = 13; i < 14; j = i, i++) { vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.); d = min(d, dot(b, b)); bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x); if (all(c) || all(not(c))) s = -s; } return s * sqrt(d); }
`;
KINDS.solid = {
  v:
    VERT +
    BARK +
    `void place(out vec3 P, out vec3 N) { vec3 p = a0.xyz, n = a1.xyz; float k = a2.x; vec2 uv = vec2(a0.w, a1.w); if (k == 1.) { float e = a2.w > .5 ? calm(uv, a2.w) : 0.; p += n * mix((oak(uv) - .70) * .042 * a2.y, .012, e); } else if (k == 2.) p += n * (beech(uv) - .4) * .018 * a2.y; P = i0.xyz + qr(i1, p) * i0.w; N = normalize(qr(i1, n)); vS = vec4(uv, a2.yz); vI = vec4(i2.x, k, i2.z, k >= 11. ? i2.w : a2.w); }` +
    END,
  f:
    FRAG +
    BARK +
    CRACK +
    `uniform sampler2D uGl;
float glyph(float i,vec2 q){
  vec2 cell=vec2(mod(i,${WIDE}.),floor(i/${WIDE}.));
  return texture(uGl,(cell+clamp(q,.008,.992))/vec2(${WIDE}.,${ROWS}.)).r;
}
vec3 bump(vec3 n, vec3 T, vec3 B, vec2 g) { return normalize(n - T * g.x - B * g.y); }
void knots(vec2 p, inout vec3 c, inout vec2 g) { for (int i = 0; i < 6; i++) { vec2 q = (p - uEyes[i].xy) / uEyes[i].z; if (uEyes[i].z <= 0. || abs(uEyes[i].w - vI.w) > .5 || abs(q.x) > 2.6 || abs(q.y) > 2.) continue; float lid = .74 * cos(clamp(q.x * 1.15, -1.57, 1.57)), in_ = max(q.y - lid, -q.y - lid * .62), r = length(q * vec2(1., 1.25)), ang = atan(q.y, q.x), near = smoothstep(1.25, .5, max(in_, 0.) + .35 * max(abs(q.x) - .9, 0.)); vec4 w = ns(vec2(ang * .22 + .3, r * .16)), z = ns(q * .5 + .2);
    g *= 1. - near; vec2 dir = normalize(vec2(q.x * .5, q.y) + 1e-4); float o = max(in_, 0.); float ridge = cos(o * 21. - 1.35) * exp(-o * 3.2); g += dir * ridge * .85 * near * step(0., in_); vec3 bark = mix(vec3(.085, .062, .044), vec3(.33, .265, .19), .5 + .5 * sin(o * 21. + .2 + w.r * 3.)) * (.7 + .6 * z.r); c = mix(c, bark, near * step(0., in_) * .9);
    float ins = smoothstep(.015, -.02, in_); vec3 ball = mix(vec3(.23, .165, .10), vec3(.10, .065, .038), smoothstep(.35, .95, abs(q.x))) * (.8 + .4 * z.b); float it = smoothstep(.43, .40, r), ring = .5 + .5 * sin(r * 62. + w.r * 5.); ball = mix(ball, mix(vec3(.20, .10, .032), vec3(.62, .36, .11), ring * .55 + .5 * w.g) * mix(1.15, .55, smoothstep(.26, .42, r)), it); ball = mix(ball, vec3(.006), smoothstep(.175, .15, r)); c = mix(c, ball, ins); g *= 1. - ins; g += dir * ins * -.10; } }
Mat look() { Mat m; float k = vI.y; vec2 p = vS.xy; m.n = normalize(vN); m.tr = vec3(0.); m.ro = .7; m.sp = .3; m.s = p; m.id = 10. + k; if (k == 1. || k == 2.) RN = vI.w; vec3 T = normalize(cross(vec3(0., 1., 0.), m.n) + 1e-5), B = cross(m.n, T); float up = m.n.y, px = length(fwidth(p));
  if (k == 0. || k == 10.) { vec2 g = vP.xz; vec4 a = ns(g * .37), b = ns(g * 1.9), c = ns(g * 5.3); float e = .004; vec2 d = vec2(ns((g + vec2(e, 0.)) * 5.3).r - c.r, ns((g + vec2(0., e)) * 5.3).r - c.r) / e * .010 * smoothstep(.02, .004, px); m.n = normalize(m.n - vec3(d.x, 0., d.y)); m.al = mix(vec3(.030, .019, .012), vec3(.095, .058, .033), b.r * .7 + c.b * .4) * (.6 + .8 * a.r); m.al = mix(m.al, vec3(.040, .070, .012), vS.z); if (k == 10.) m.al = mix(vec3(.10, .085, .055), vec3(.22, .20, .15), c.r) * (.5 + b.r); m.s = g; m.ro = .8; }
  else if (k == 1.) { float e = max(.004, px), h = oak(p); vec2 g = vec2(oak(p + vec2(e, 0.)) - h, oak(p + vec2(0., e)) - h) / e * .036; vec4 a = ns(p * .33 + .2), f = ns(p * vec2(2.3, 1.1)); vec3 c = mix(vec3(.024, .018, .014), vec3(.30, .265, .215), smoothstep(.28, 1.05, h)) * (.65 + .7 * f.r); c = mix(c, vec3(.20, .255, .19), smoothstep(.55, .75, f.a + .25 * a.r) * smoothstep(.5, .95, h) * .55); float ms = smoothstep(.62, .20, p.y * .75 + .45 * a.r - vS.w * .22) ; c = mix(c, vec3(.085, .145, .018) * (.4 + 1.2 * f.b), ms * smoothstep(1.2, .3, h + ms * .1)); knots(p, c, g); m.n = bump(m.n, T, B, g); m.al = c; m.ro = .75; m.sp = .35; }
  else if (k == 2.) { float e = max(.004, px), h = beech(p); vec2 g = vec2(beech(p + vec2(e, 0.)) - h, beech(p + vec2(0., e)) - h) / e * .030; vec4 a = ns(p * vec2(.42, .30) + .13), f = ns(p * vec2(1.3, 5.2)), l = ns(p * .9 + .6); vec3 c = mix(vec3(.155, .150, .130), vec3(.36, .355, .315), .25 + .9 * a.r * f.r * 1.6); c = mix(c, vec3(.42, .45, .40), smoothstep(.56, .64, l.r) * .45); c = mix(c, vec3(.10, .115, .070), smoothstep(.45, .75, a.a + .15 * f.b) * .55); c *= .75 + .5 * f.r;
    knots(p, c, g);
    m.n = bump(m.n, T, B, g); float ms = smoothstep(.36, .05, p.y * .8 + .4 * a.r - vS.w * .25); c = mix(c, vec3(.10, .165, .020) * (.5 + f.b), ms); m.al = c; m.ro = .55; m.sp = .45; }
  else if (k == 3.) { vec2 o = p - vec2(.035, -.02); float r = length(o), a = atan(o.y, o.x), w = r * (1. + .10 * (ns(p * .35 + .4).a - .5) + .035 * (ns(p * 1.1).r - .5)); float g = w * 58. + 2.6 * ns(vec2(w * 1.1, .37)).r + 1.4 * ns(vec2(w * 3.7, .71)).r, ring = fract(g), yr = h11(floor(g)), lt = smoothstep(.15 + .5 * yr, .86, ring) * smoothstep(1., .90, ring); vec3 c = mix(vec3(.60, .435, .275), vec3(.36, .215, .115), lt * (.45 + .5 * yr)); c = mix(c, c * vec3(.60, .47, .40), smoothstep(.31, .25, r + .05 * (ns(p * .8).r - .5)) * .62); c = mix(c, vec3(.30, .27, .22), smoothstep(.47, .54, r) * .55); c *= .80 + .40 * smoothstep(.3, .7, ns(vec2(p.x * .25 + p.y * .1, p.y * 9.)).r); c = mix(c, vec3(.16, .19, .12), smoothstep(.60, .74, ns(p * .9 + .2).a + .25 * max(0., -p.y)) * .6); float ck = 0.; for (int i = 0; i < 7; i++) { float f = float(i), aa = f * 2.4 + .7, L = .30 + .75 * h11(f + 3.); float d = abs(mod(a - aa - .05 * (ns(vec2(r * .7, f * .13)).r - .5) * 4. + 3.1416, TAU) - 3.1416) * r; ck = max(ck, smoothstep(.0045 * (1.05 - r / (L * .55)), .0005, d) * step(r, L * .5) * step(.012, r)); } c *= 1. - .85 * ck; c *= .82 + .36 * ns(p * 6.).b; float rim = smoothstep(.925, .94, vS.z + .02 * ns(vec2(a * 1.6, .3)).r), cam = smoothstep(.915, .925, vS.z) * (1. - rim); c = mix(c, vec3(.16, .085, .045), cam * .8); c = mix(c, mix(vec3(.030, .021, .016), vec3(.17, .125, .09), smoothstep(.35, .8, ns(vec2(a * 2.2, vS.z * 3.)).r)), rim); m.al = c; m.n = normalize(m.n + B * (ns(vec2(p.x * .25 + p.y * .1, p.y * 9.)).r - .5) * .30 + T * (ns(p * 3.).b - .5) * .2); m.ro = .6; m.sp = .25; }
  else if (k == 4.) { vec4 a = ns(p * .5), b = ns(vP.xz * .9 + vP.y * .7), c = ns(vP.xz * 4. + vP.y * 3.); m.al = mix(vec3(.23, .235, .23), vec3(.50, .49, .455), b.r * .8 + .3 * c.b) * (.75 + .5 * vI.w); m.al = mix(m.al, vec3(.10, .16, .02), smoothstep(.56, .70, b.a + .3 * up - .22 + vS.z) * vS.w); m.n = normalize(m.n + (vec3(c.r, c.b, c.a) - .5) * .35); m.ro = .5; m.sp = .4; }
  else if (k == 5.) { float r = p.y; vec4 a = ns(vec2(p.x * .5 + vI.x, r * .4)); vec3 c = mix(vec3(.42, .225, .095), vec3(.17, .070, .026), smoothstep(.75, .0, r) * .75 + .25 * a.r); c = mix(c, vec3(.60, .42, .24), smoothstep(.80, 1., r) * .7); m.al = c; m.tr = c * vec3(1., .55, .2) * .35; m.ro = .24; m.sp = 1.1; }
  else if (k == 6.) { vec4 a = ns(vec2(p.x * 2., p.y * .3)); m.al = mix(vec3(.55, .45, .33), vec3(.27, .15, .07), vS.z) * (.75 + .5 * a.r); m.tr = m.al * vec3(.9, .55, .3) * .4; m.sp = .4; }
  else if (k == 7.) { vec4 a = ns(p * vec2(2., 1.2)), b = ns(p * vec2(7., 4.)); m.al = mix(vec3(.010, .010, .011), vec3(.044, .038, .034), smoothstep(.45, .9, a.r) * .35 + .22 * smoothstep(.55, .75, b.b)); m.n = normalize(m.n + (vec3(b.r, a.b, b.a) - .5) * .30); m.ro = .34; m.sp = 1.; if (vS.z > .05) { float cd = cr(p) + .010 * (b.r - .5); m.al = mix(m.al, vec3(.36, .27, .17) * (.6 + .8 * b.r), smoothstep(.040, .012, cd)); m.al = mix(m.al, vec3(.05, .02, .01), smoothstep(.006, -.012, cd)); EM = vec3(1.9, .50, .045) * smoothstep(.0, -.05, cd) * (.10 + 1.1 * smoothstep(.35, .7, a.r) * (.6 + b.b)) * .55; m.n = normalize(m.n + smoothstep(.06, .0, abs(cd - .02)) * vec3(0., .5, 0.)); } }
  else if (k == 11.) { vec2 u = p * .5 + .5; float g = glyph(vI.z,u) * step(.6, m.n.y); m.al = mix(vI.w > .5 ? vec3(.78, .43, .06) : vec3(.62, .61, .57), vec3(.006, .012, .045), g); m.ro = .3; m.sp = .9; }
  else if (k == 12.) {
    // A pore in the dark cap catches light from the mycelium below.
    vec2 u=vec2(p.x,-p.y)*.62+.5;
    float ink=glyph(vI.z,u)*smoothstep(.12,.34,vS.z);
    float shine=sin(6.*p.x-3.*p.y+vI.x*2.3);
    vec3 spores=ns(p*.66+vec2(.4,.25)).rgb;
    vec3 vein=vI.w<.5 ? vec3(1.,.54,.10) : vI.w<1.5 ? vec3(.40,.96,1.) : vI.w<2.5 ? vec3(1.,.30,.18) : vec3(.53,1.,.4);
    float pores=smoothstep(.65,.83,spores.b);
    m.al=mix(vec3(.017,.013,.019)+(.05*spores.y+.14*pores)*vein,vein*.55,ink);
    m.n=normalize(m.n+(spores-.5)*.21);
    m.ro=.36;m.sp=.86;
    EM=vein*(ink*(.77+.15*shine)+.15*pores);
  }
  else if (k == 9.) { vec4 a = ns(p * vec2(3., 1.4)); m.al = mix(vec3(.050, .034, .024), vec3(.20, .15, .11), a.r) * (.7 + .6 * vI.x); }
  else { m.al = vec3(vS.zw, vI.w); EM = max(m.al - 1., 0.); m.ro = .34; m.sp = .9; }
  return m; }`,
};
