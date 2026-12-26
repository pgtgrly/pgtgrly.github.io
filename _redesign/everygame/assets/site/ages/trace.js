/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shader of the last age. It follows light through the room: from the lens to whatever is in the way, on to the sun, on into the reflections, and round the
// corners. Nothing here is a triangle: boxes with round edges, eggs, rods, a ball with felt on it, a cloth. figure.js says what the people are made of.
import { BOARDS, DICE, FACE, TELLY } from '../glsl.js';

export const MOST = 34; // boxes in the room at the most
const n = (v) => (Number.isInteger(v) ? `${v}.` : `${+v.toFixed(4)}`);
const vec = (a) => `vec3(${a.map(n).join(',')})`;

// one line of shader for each solid of a figure
const solids = (parts) =>
  parts
    .map((p, i) => {
      const s = 40 + p.stuff;
      if (p.shape === 'rod') return `rod(b + ${i}, ${n(p.half[1])}, ${n(p.r)}, ${s});`;
      return `${p.shape === 'box' ? 'block' : 'egg'}(b + ${i}, ${vec(p.half)}, ${p.shape === 'box' ? `${n(p.r)}, ` : ''}${s});`;
    })
    .join('\n  ');

export const header = (parts) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform vec4 boxes[${MOST * 2}]; uniform int many, still, glyphs[10]; uniform sampler2D pieces, probes; uniform vec4 lens, court, name_, wall, ball, turnA, turnB, turnC, play, gapsA, gapsB, mood0, mood1, mood2, letters[10];
uniform vec3 speed, reach, mug; uniform vec2 win, size; uniform float time, lift, gapHigh, lamp, night, high; uniform int seed;
${DICE}${FACE}${TELLY}${BOARDS}
#define PI 3.14159265
const vec3 SUN = normalize(vec3(.40, .70, -.74));
const vec3 HOT = vec3(1., .80, .56) * 17.;
// chance: a new number each time it is asked
uint state; float roll(){ state = state * 747796405u + 2891336453u; uint w = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u; w = (w >> 22u) ^ w; return float(w) / 4294967295.; }
vec2 roll2(){ return vec2(roll(), roll()); }

/* what the ray is, and the nearest thing it has met */
vec3 O, D, I; float T; vec3 N, L; int S, Who, Mover; float Near;
void slab(vec3 c, vec3 h, int s){ vec3 k = (c - O) * I, w = abs(I) * h; vec3 a = k - w, b = k + w; float t = max(max(a.x, a.y), a.z); if (t < 1e-4 || t >= T || t > min(min(b.x, b.y), b.z)) return;
  T = t; N = -sign(D) * step(a.yzx, a) * step(a.zxy, a); L = O + D * t - c; S = s; }
float rounded(vec3 p, vec3 h, float r){ vec3 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
bool feel(vec3 ro, vec3 rd, vec3 h, float r, out float t, out vec3 p){ vec3 i = 1. / rd, k = -ro * i, w = abs(i) * h, a = k - w, b = k + w; t = max(max(max(a.x, a.y), a.z), 0.); float far = min(min(b.x, b.y), b.z); if (t > far || t >= T) return false;
  for (int j = 0; j < 9; j++){ p = ro + rd * t; float d = rounded(p, h, r); if (d < .0006) return t > 1e-4; t += d; if (t > far) return false; } return false; }
void take(float t, vec3 n, vec3 l, int s){ T = t; N = n; L = l; S = s; }
void smoothBox(vec3 c, vec3 h, float r, int s){ float t; vec3 p; if (feel(O - c, D, h, r, t, p) && t < T) { vec3 q = max(abs(p) - h + r, 0.) * sign(p); take(t, normalize(q + 1e-6 * p), p, s); } }
int W_; // whose piece it is
void block(int i, vec3 h, float r, int s){ vec4 a = texelFetch(pieces, ivec2(0, i), 0), b = texelFetch(pieces, ivec2(1, i), 0), c = texelFetch(pieces, ivec2(2, i), 0); vec3 v = O - vec3(a.w, b.w, c.w);
  vec3 ro = a.xyz * v.x + b.xyz * v.y + c.xyz * v.z, rd = a.xyz * D.x + b.xyz * D.y + c.xyz * D.z; float t; vec3 p; if (feel(ro, rd, h, r, t, p) && t < T) { vec3 q = normalize(max(abs(p) - h + r, 0.) * sign(p) + 1e-6 * p); take(t, vec3(dot(a.xyz, q), dot(b.xyz, q), dot(c.xyz, q)), p, s); Who = W_; } }
void egg(int i, vec3 h, int s){ vec4 a = texelFetch(pieces, ivec2(0, i), 0), b = texelFetch(pieces, ivec2(1, i), 0), c = texelFetch(pieces, ivec2(2, i), 0); vec3 v = O - vec3(a.w, b.w, c.w);
  vec3 ro = (a.xyz * v.x + b.xyz * v.y + c.xyz * v.z) / h, rd = (a.xyz * D.x + b.xyz * D.y + c.xyz * D.z) / h; float A = dot(rd, rd), B = dot(ro, rd), C = dot(ro, ro) - 1., q = B * B - A * C; if (q < 0.) return; float t = (-B - sqrt(q)) / A; if (t < 1e-4 || t >= T) return;
  vec3 p = ro + rd * t, m = normalize(p / h); take(t, vec3(dot(a.xyz, m), dot(b.xyz, m), dot(c.xyz, m)), p * h, s); Who = W_; }
void rod(int i, float h, float r, int s){ vec4 a = texelFetch(pieces, ivec2(0, i), 0), b = texelFetch(pieces, ivec2(1, i), 0), c = texelFetch(pieces, ivec2(2, i), 0); vec3 m = vec3(a.w, b.w, c.w), v = vec3(a.y, b.y, c.y) * h * 2., oa = O - m + v * .5;
  float vv = dot(v, v), vd = dot(v, D), vo = dot(v, oa), dox = dot(D, oa), oo = dot(oa, oa), A = vv - vd * vd, B = vv * dox - vo * vd, C = vv * oo - vo * vo - r * r * vv, q = B * B - A * C; if (q < 0.) return; float t = (-B - sqrt(q)) / A, y = vo + t * vd;
  if (y < 0. || y > vv) { vec3 e = y <= 0. ? oa : oa - v; B = dot(D, e); C = dot(e, e) - r * r; q = B * B - C; if (q < 0.) return; t = -B - sqrt(q); y = y <= 0. ? 0. : vv; } if (t < 1e-4 || t >= T) return; take(t, normalize(oa + D * t - v * y / vv), vec3(0., y / vv, 0.), s); Who = W_; }
bool near(vec3 c, float r){ vec3 q = O - c; float b = dot(q, D), h = b * b - dot(q, q) + r * r; return h > 0. && -b + sqrt(h) > 0.; }

/* the people */
void robot(int b){
  ${solids(parts.robot)} }
void hound(int b){
  ${solids(parts.dog)} }

/* the name: ten small walls of blocks, each swinging on its own ropes */
void sign_(){
  float z0 = name_.w; if (abs(D.z) > 1e-5) { float a = (z0 - .25 - O.z) * I.z, b = (z0 + .25 - O.z) * I.z; if (max(a, b) < 0. || min(a, b) > T) return; float y0 = O.y + D.y * min(a, b), y1 = O.y + D.y * max(a, b); if (max(y0, y1) < reach.x - .1) return; }
  vec2 cell = name_.xy; float deep = name_.z;
  for (int i = 0; i < 10; i++) { vec4 l = letters[i]; vec3 c = vec3(l.x + cell.x * 2.5, l.y - cell.y * 3. + lift, z0 + l.z), h = vec3(cell * vec2(2.5, 3.), deep);
    vec3 k = (c - O) * I, w = abs(I) * h, a = k - w, b = k + w; float t = max(max(max(a.x, a.y), a.z), 0.), far = min(min(b.x, b.y), min(b.z, T)); if (t > far) continue;
    int bits = glyphs[i]; vec3 n = -sign(D) * step(a.yzx, a) * step(a.zxy, a); vec2 p = (O + D * (t + 1e-5) - c).xy / cell + vec2(2.5, 3.); ivec2 q = ivec2(clamp(floor(p), vec2(0.), vec2(4., 5.)));
    vec2 st = sign(D.xy), dt = abs(cell * I.xy), nx = ((vec2(q) + max(st, 0.) - p) * cell) * I.xy + t;
    for (int j = 0; j < 11; j++) { if (((bits >> ((5 - q.y) * 5 + q.x)) & 1) == 1) { if (t > 1e-4 && t < T) { take(t, n, vec3((O + D * t - c).xy / cell + vec2(2.5, 3.), (O + D * t - c).z / deep), 20); Who = i * 64 + q.y * 5 + q.x; } break; }
      if (nx.x < nx.y) { t = nx.x; nx.x += dt.x; q.x += int(st.x); n = vec3(-st.x, 0., 0.); } else { t = nx.y; nx.y += dt.y; q.y += int(st.y); n = vec3(0., -st.y, 0.); }
      if (t > far || q.x < 0 || q.y < 0 || q.x > 4 || q.y > 5) break; } }
  // the ropes
  float t = (z0 - O.z) * I.z; if (t > 1e-3 && t < T) { vec3 p = O + D * t; for (int i = 0; i < 10; i++) { vec4 l = letters[i]; float top = l.y + lift; if (p.y < top) continue; float x = p.x - l.x + l.z * (p.y - top) / (high - l.y); for (int e = 0; e < 2; e++) { float d = x - cell.x * (e == 0 ? .5 : 4.5); if (abs(d) < .011) { take(t, normalize(vec3(d / .011, 0., .8)), vec3(d, p.y, 0.), 21); } } } } }

/* two long curtains to an opening. They hang in folds and breathe */
float fold(vec2 p, float side){ float w = sin(time * .7 + p.x * 1.3) * .5 + .5; float blow = max(1. - p.y / gapHigh, 0.); return sin(p.x * 41. + side * 2. + sin(p.y * 1.3 + time * .6) * .8) * .030 + sin(p.x * 17. + p.y * .7) * .022 + blow * blow * w * .32; }
void cloth(vec3 g){ // g: middle, half width
  float z = wall.x + .10; float a = (z - .06 - O.z) * I.z, b = (z + .42 - O.z) * I.z; float t0 = max(min(a, b), 0.), t1 = min(max(a, b), T); if (t0 > t1) return; vec3 p = O + D * t0; float last = p.z - z - fold(p.xy, g.x);
  float s0 = O.x + D.x * mix(t0, t1, .5) - g.x; if (abs(abs(s0) - g.y + .28) > .75) return; float st = (t1 - t0) / 14.;
  for (int i = 1; i <= 14; i++) { float t = t0 + st * float(i); p = O + D * t; float q = p.z - z - fold(p.xy, g.x); if (q * last < 0.) { t -= st * abs(q) / (abs(q) + abs(last)); p = O + D * t; float x = abs(p.x - g.x) - g.y; float edge = -.50 - .06 * sin(p.y * 2.1 + time * .5);
      if (x > edge && x < .16 && p.y < gapHigh + .12 && p.y > .05) { vec2 e = vec2(.004, 0.); float f = fold(p.xy, g.x); vec3 m = normalize(vec3(fold(p.xy - e, g.x) - f, fold(p.xy - e.yx, g.x) - f, .004)); take(t, dot(m, D) > 0. ? -m : m, p, 22); return; } } last = q; } }

vec3 spot; // where the ball is for this ray: it moves while the shutter is open
void globe(){ vec3 q = O - spot; float r = ball.w, b = dot(q, D), h = b * b - dot(q, q) + r * r; if (h < 0.) return; float t = -b - sqrt(h); if (t > 1e-4 && t < T) take(t, (q + D * t) / r, (q + D * t) / r, 30); }

/* the whole room. all: with everybody in it */
void mover(int k){ if (T < Near) { Near = T; Mover = k; } }
void look(vec3 ro, vec3 rd, float far, bool all){
  O = ro; D = rd; I = 1. / mix(rd, vec3(1e-7), lessThan(abs(rd), vec3(1e-7))); T = far; S = -1; Who = 0;
  if (D.y < 0.) { float t = -O.y * I.y; vec3 p = O + D * t; if (t > 1e-4 && t < T && p.z > wall.x - .34 && p.z < wall.z) { T = t; N = vec3(0., 1., 0.); L = p; S = 0; } }
  if (D.y > 0.) { float t = (high - O.y) * I.y; if (t > 1e-4 && t < T && (O + D * t).z > wall.x - .34) { T = t; N = vec3(0., -1., 0.); L = O + D * t; S = 1; } }
  { float t = ((D.x > 0. ? wall.y : -wall.y) - O.x) * I.x; vec3 p = O + D * t; if (t > 1e-4 && t < T && p.z > wall.x - .34 && p.z < wall.z) { T = t; N = vec3(-sign(D.x), 0., 0.); L = p; S = 1; } }
  for (int i = 0; i < many; i++) { vec4 a = boxes[i * 2], b = boxes[i * 2 + 1]; if (b.w > 0.) smoothBox(a.xyz, b.xyz, b.w, int(a.w)); else slab(a.xyz, b.xyz, int(a.w)); }
  sign_(); for (int i = 0; i < 3; i++) if (gapsB[i] > 0.) cloth(vec3(gapsA[i], gapsB[i], 0.));
  if (near(mug, .16)) { vec3 q = O - mug; float A = dot(D.xz, D.xz), B = dot(q.xz, D.xz), C = dot(q.xz, q.xz) - .0030, h = B * B - A * C; if (h > 0.) { float t = (-B - sqrt(h)) / A, y = q.y + D.y * t; if (t > 1e-4 && t < T && abs(y) < .06) take(t, vec3((q.xz + D.xz * t) / .055, 0.).xzy, vec3(0., y, 0.), 23); t = (.052 - q.y) * I.y; vec2 p = q.xz + D.xz * t; if (t > 1e-4 && t < T && dot(p, p) < .0030) take(t, vec3(0., 1., 0.), vec3(p.x, 1., p.y), 23); } }
  Mover = 0; if (!all) return;
  Near = T; globe(); mover(1); // everything from here on can move
  for (int i = 0; i < 2; i++) { float s = i == 0 ? -1. : 1.; vec3 c = vec3(s * (court.x - (i == 0 ? turnA.w : turnB.w)), 0., (i == 0 ? play.x : play.y) * court.y);
    if (near(c + vec3(s * .12, .2, 0.), .72)) { smoothBox(c + vec3(0., .18, 0.), vec3(.11, .12, .56), .012, 9); smoothBox(c + vec3(s * .27, .43, 0.), vec3(.018, .018, .2), .017, 10); slab(c + vec3(s * .19, .35, .18), vec3(.10, .012, .012), 10); slab(c + vec3(s * .19, .35, -.18), vec3(.10, .012, .012), 10);
      for (int k = 0; k < 2; k++) { vec3 w = c + vec3(0., .035, k == 0 ? .42 : -.42); smoothBox(w, vec3(.09, .035, .035), .034, 10); } mover(2 + i); } }
  for (int i = 0; i < 3; i++) { vec4 c = texelFetch(pieces, ivec2(3, i), 0); if (near(c.xyz, c.w)) { W_ = i; if (i < 2) robot(i * 18); else hound(36); mover(4 + i); } } }

/* light that has been round a corner: a grid of small cubes in the air of the room, each knowing how bright it is on its six sides */
const vec3 GRID = vec3(16., 6., 16.);
vec3 cube(vec3 g, int side){ float y = clamp(g.y, 0., GRID.y - 1.), y0 = floor(y); vec2 p = clamp(g.xz, vec2(0.), GRID.xz - 1.) + .5, s = GRID.xz * vec2(6., GRID.y); vec2 a = (p + vec2(float(side) * GRID.x, y0 * GRID.z)) / s, b = (p + vec2(float(side) * GRID.x, min(y0 + 1., GRID.y - 1.) * GRID.z)) / s; return mix(texture(probes, a).rgb, texture(probes, b).rgb, y - y0); }
vec3 cell(vec3 p){ return (p - vec3(-wall.y, 0., wall.x)) / vec3(wall.y * 2., high, wall.z - wall.x) * GRID - .5; }
vec3 around(vec3 p, vec3 n){ vec3 g = cell(p + n * .12), w = n * n; return cube(g, n.x > 0. ? 0 : 1) * w.x + cube(g, n.y > 0. ? 2 : 3) * w.y + cube(g, n.z > 0. ? 4 : 5) * w.z; }

/* what there is to see outside: a sunny slope, trees, the sky */
vec3 sky(vec3 d){ float s = max(dot(d, SUN), 0.); vec3 c = mix(vec3(1.35, 1.5, 1.6), vec3(.42, .75, 1.5), clamp(d.y * 1.5, 0., 1.)) * 1.5; return c + HOT * .05 * pow(s, 24.) + HOT * .6 * smoothstep(.9994, .9998, s); }
// behind us: the other long wall, with a row of tall windows that the sun is not in
vec3 behind(vec3 p, vec3 d){ vec3 q = p + d * (wall.z - p.z) / d.z; float w = 2.3; vec2 f = vec2(abs(fract(q.x / w + .5) - .5) * w, q.y); if (f.x < .82 && f.y > .8 && f.y < high + 2.5 && abs(q.x) < wall.y + 2.) { float bar = step(.028, abs(f.x)) * step(.028, abs(fract(q.y / 1.1) - .5) * 1.1); return mix(vec3(3.1, 3.5, 4.0), vec3(4.6, 4.8, 5.1), clamp(q.y / 5., 0., 1.)) * bar; } return vec3(.20, .19, .16); }
vec3 outside(vec3 p, vec3 d){ if (d.z > 0.) return behind(p, d);
  float k = .34, den = d.y + k * d.z, t = -(p.y + k * (p.z - wall.x + 1.6)) / den; vec3 c = sky(d);
  if (den < 0. && t > 0.) { vec3 q = p + d * t; float dist = clamp((wall.x - q.z) / 40., 0., 1.); float g = fbm(q.xz * vec2(1.6, .8)), b = vn(q.xz * vec2(16., 5.) + time * vec2(.7, .2)); vec3 a = mix(vec3(.085, .125, .022), vec3(.24, .25, .055), g * .8 + b * .3); a = mix(a, vec3(.30, .28, .10), smoothstep(.6, .8, vn(q.xz * .5 + 3.)) * .6);
    float shade = smoothstep(.42, .62, fbm(q.xz * .33 + vec2(1.7, time * .01))); a += vec3(.5, .42, .30) * step(.985, h21(floor(q.xz * 9.))) * .6; c = a * (HOT * .30 * mix(.22, 1., shade) + vec3(.35, .5, .75)); c = mix(c, vec3(.9, 1.0, 1.05), dist * .5); if (q.z > wall.x - .34) c *= .5; }
  // trunks and crowns, soft with distance
  for (int i = 0; i < 4; i++) { float z = wall.x - 5. - float(i) * 3.4; float t2 = (z - p.z) / d.z; if (d.z > 0. || t2 < 0. || (den < 0. && t2 > t)) continue; vec3 q = p + d * t2; float foot = -k * (z - wall.x + 1.6), x = q.x + float(i) * 2.3; float n0 = floor(x / 3.1), cx = (n0 + .5 + (h11(n0 + float(i) * 7.) - .5) * .5) * 3.1; float hgt = 3. + h11(n0 * 3. + float(i)) * 2.; vec2 e = vec2(x - cx, (q.y - foot - hgt * .62) * .8); float r = length(e) + (fbm(q.xy * 2.4 + float(i)) - .5) * 1.1;
    if (r < 1.25) { float l = clamp(.5 + dot(normalize(vec3(e, .4)), vec3(.4, .8, -.3)) * .6, 0., 1.); return (mix(vec3(.03, .055, .012), vec3(.15, .19, .035), l * vn(q.xy * 9.)) * (HOT * .13 + .6)); } if (abs(e.x) < .09 && q.y > foot && q.y < foot + hgt * .6) return vec3(.10, .07, .045); }
  return c * .6; }

/* does the sun reach p? through an opening, past the name, past everybody */
float sunny(vec3 p, bool all){ if (night > .99) return 0.; float s = (wall.x - p.z) / SUN.z; vec3 q = p + SUN * s; if (s > 0.) { bool in_ = false; for (int i = 0; i < 3; i++) if (abs(q.x - gapsA[i]) < gapsB[i] && q.y < gapHigh && q.y > .06) in_ = true; if (!in_) return 0.; }
  vec3 d = normalize(SUN + (vec3(roll(), roll(), roll()) - .5) * .020); look(p, d, 14., all); return S < 0 ? 1. : S == 22 ? .30 : 0.; }

/* what a thing is made of */
struct Mat { vec3 a; float rough, gloss; vec3 glow; vec3 n; float thin; };
Mat stuff(vec3 p){ Mat m = Mat(vec3(.5), .6, .04, vec3(0.), N, 0.); int s = S, who = Who; vec3 l = L;
  if (s == 0) { vec2 tilt; vec4 b = boards(p.xz, court.xy, tilt); m.a = b.rgb; m.rough = b.a; m.gloss = .05; m.n = normalize(vec3(tilt.x + (vn(p.xz * 5.) - .5) * .004, 1., tilt.y + (vn(p.xz * 5. + 9.) - .5) * .004)); if (abs(p.x) > court.x + .3) m.a *= .8; }
  else if (s == 1) { vec2 q = abs(N.x) > .5 ? p.zy : p.xy; float f = fbm(q * 1.4) * .6 + fbm(q * 9.) * .4; float low = smoothstep(1.12, 1.10, p.y); m.a = mix(abs(N.z) > .5 ? vec3(.115, .165, .155) : vec3(.60, .56, .48), vec3(.075, .135, .125), low) * (.82 + f * .34); m.a = mix(m.a, vec3(.30, .22, .15), smoothstep(.66, .74, fbm(q * 2.3 + 3.)) * .5); if (abs(p.y - 1.11) < .012) m.a = vec3(.55, .42, .2); m.rough = .7;
    vec2 e = vec2(.012, 0.); float h = fbm(q * 11.); vec2 g = vec2(fbm((q + e) * 11.) - h, fbm((q + e.yx) * 11.) - h) * .6; m.n = normalize(N - (abs(N.x) > .5 ? vec3(0., g.y, g.x) : vec3(g, 0.))); }
  else if (s == 2) { m.a = vec3(.42, .40, .37) * (.7 + .5 * fbm(p.xz * 9.)); }
  else if (s == 3) { m.a = vec3(.06, .10, .095); m.rough = .4; }
  else if (s == 4 || s == 9 || s == 20) { // white paint on wood, knocked about for fifty years, with a row of small lamps on the letters
    vec2 q; float edge; vec2 id = vec2(0.);
    if (s == 20) { q = (abs(N.z) > .5 ? l.xy : abs(N.y) > .5 ? vec2(l.x, l.z * .6 + 7.) : vec2(l.z * .6 + 3., l.y)) * vec2(.17, .27) + float(who / 64) * 3.7; vec2 f = abs(fract(l.xy) - .5); edge = min((.5 - f.x) * .17, (.5 - f.y) * .27); id = vec2(float(who / 64), float(who % 64)); }
    else { q = abs(N.y) > .5 ? p.xz : abs(N.x) > .5 ? p.zy : p.xy; if (s == 9) q = l.zy + vec2(l.x * .6, 0.); vec3 h = s == 9 ? vec3(.11, .12, .56) : vec3(court.x + .3, .08, .08); vec3 e = h - abs(l); edge = min(max(min(e.x, e.y), min(max(e.x, e.y), e.z)), 1.); if (s == 4) edge = min(edge, abs(fract(p.x / 1.21) - .5) * 1.21); }
    float chip = fbm(q * 13.) + .32 * vn(q * 71.) + .55 * smoothstep(s == 20 ? .012 : .030, .0, edge) * (s == 20 ? .55 : 1.); float bare = smoothstep(.93, .97, chip); float f = fbm(q * 4.); m.a = vec3(.80, .785, .74) * (.86 + f * .18) * (.94 + .1 * h21(id)); m.a *= 1. - .16 * smoothstep(.5, .75, fbm(q * vec2(3., 21.)));
    m.a = mix(m.a, vec3(.34, .19, .09) * (.6 + .7 * fbm(q * vec2(40., 6.))), bare); if (s == 20) { m.a *= mix(.72, 1.06, smoothstep(.0005, .0022, edge)); if (N.z > .5) m.glow = m.a * vec3(1., .88, .68) * .85; } m.rough = mix(.38, .75, bare); m.gloss = mix(.045, .02, bare); vec2 e = vec2(.004, 0.); m.n = normalize(N + (vec3(vn(q * 60.), vn(q * 60. + 5.), vn(q * 60. + 11.)) - .5) * .05); }
  else if (s == 5) { m.a = vec3(.23, .105, .045) * (.6 + .8 * fbm(p.xy * vec2(5., 60.) + p.z * 40.)); m.rough = .22; m.gloss = .05; }
  else if (s == 6) { vec2 q = l.xy / reach.yz; float v = telly(q, play, .02); float line = .75 + .25 * sin(q.y * 190.); float edge = smoothstep(1.02, .92, max(abs(q.x), abs(q.y))); m.a = vec3(.012); m.glow = (vec3(.72, .86, 1.) * v * line * 5. + vec3(.05, .075, .11) * (1. + .3 * sin(q.y * 3. - time * 3.))) * edge * lamp; m.rough = .06; m.gloss = .05; m.n = normalize(vec3(q * .10, 1.)); }
  else if (s == 7) { m.a = vec3(.055, .05, .045); vec2 q = vec2(l.x * 9., fract(l.y * 9.) - .5); if (length(q) < .32) { m.a = vec3(.55, .5, .42); m.rough = .3; } }
  else if (s == 8) { m.a = vec3(.36, .20, .09) * (.65 + .7 * fbm(p.xz * vec2(4., 50.) + p.y * 20.)); m.rough = .4; }
  else if (s == 10) { m.a = vec3(.10, .10, .11); m.rough = .3; m.gloss = .3; }
  else if (s == 21) { m.a = vec3(.42, .33, .21) * (.6 + .5 * sin((l.y * 1. + l.x * 1.6) * 420.)); m.rough = .9; m.gloss = 0.; }
  else if (s == 22) { m.a = vec3(.37, .15, .08) * (.93 + .1 * vn(p.xy * vec2(300., 300.))); m.rough = 1.; m.gloss = 0.; m.thin = 1.; }
  else if (s == 23) { m.a = l.y > .9 ? vec3(.025, .012, .006) : vec3(.72, .70, .64); m.rough = l.y > .9 ? .05 : .2; m.gloss = .05; }
  else if (s == 30) { // felt, with a seam, and the marks of every age it has been through
    vec3 q = vec3(dot(turnA.xyz, l), dot(turnB.xyz, l), dot(turnC.xyz, l)); vec2 e = vec2(atan(q.z, q.x), q.y); float f = fbm(e * vec2(3., 6.)) ; m.a = vec3(.80, .775, .69) * (.80 + .28 * f); float seam = abs(q.y - .42 * sin(e.x * 2.)); m.a = mix(m.a, vec3(.90, .33, .06), smoothstep(.15, .13, abs(q.y)) * .92); m.a *= mix(.45, 1., smoothstep(.0, .03, abs(abs(q.y) - .14)));
    float scuff = 0.; for (int i = 0; i < 7; i++) { vec3 c = normalize(vec3(h11(float(i) * 3.1) - .5, h11(float(i) * 5.7) - .5, h11(float(i) * 9.3) - .5)); vec3 r = q - c * .96; float along = dot(r, normalize(cross(c, vec3(.3, 1., .2)))); float across = length(r - along * normalize(cross(c, vec3(.3, 1., .2)))); scuff = max(scuff, smoothstep(.10, .02, across) * smoothstep(.34, .1, abs(along)) * (.4 + .6 * vn(q.xy * 40. + float(i)))); } m.a = mix(m.a, vec3(.11, .095, .085), scuff * .72 * min(turnC.w, 1.));
    m.a = mix(m.a, vec3(.30, .26, .21), smoothstep(.55, .8, fbm(e * 5. + 2.)) * .3); m.n = normalize(N + (vec3(vn(e * vec2(60., 130.)), vn(e * vec2(60., 130.) + 7.), vn(e * vec2(60., 130.) + 13.)) - .5) * .7); m.rough = 1.; m.gloss = 0.; m.thin = -1.; }
  else if (s >= 40) { int k = s - 40; vec3 shell = who == 0 ? vec3(.74, .205, .035) : who == 1 ? vec3(.030, .27, .22) : vec3(.70, .655, .52), pale = who == 0 ? vec3(.86, .62, .36) : who == 1 ? vec3(.62, .78, .66) : vec3(.80, .76, .64), dark = vec3(.045, .047, .052), accent = who == 2 ? vec3(.025, .17, .17) : shell; vec4 md = who == 0 ? mood0 : who == 1 ? mood1 : mood2;
    m.a = k == 1 || k == 4 ? shell : k == 2 ? pale : k == 3 ? dark : k == 6 ? accent : vec3(.8, .32, .05); m.rough = k == 3 ? .5 : .24; m.gloss = .05; if (k == 5) m.glow = vec3(1., .42, .08) * 1.6 * (.75 + .25 * sin(time * 2. + float(who)));
    if (k != 3) { vec2 q = l.xy * 1. + l.z * 1.7; float w = fbm(q * 9.) + .35 * vn(q * 80.); float bare = smoothstep(.90, .95, w); m.a *= .9 + .2 * fbm(q * 5.); m.a = mix(m.a, vec3(.20, .19, .18), bare); m.rough = mix(m.rough + .14 * fbm(q * 14.), .42, bare); }
    if (k == 4) { vec3 h = who == 2 ? vec3(.135, .112, .12) : vec3(.36, .265, .255); if (l.z > h.z * .93) { vec3 f = face(l.xy / h.xy, md); m.a = mix(mix(m.a, pale, f.z), vec3(.008, .010, .014), f.y); m.rough = mix(m.rough, .07, f.y); m.glow += vec3(.50, 1., .56) * f.x * 3.2; } } }
  return m; }

/* what somebody sees who looks at the thing the ray has just met. Only once round: used for reflections and for the light in the cubes */
vec3 plain(vec3 ro, vec3 rd, bool all){ if (S < 0) return outside(ro, rd) * (1. - night * .985); vec3 p = ro + rd * T; Mat m = stuff(p); vec3 n = m.n; vec3 c = m.glow + m.a * around(p, n); float d = dot(N, SUN); vec3 q = p + N * .004;
  if (m.thin > .5) { float k = sunny(p + SUN * .05, false); return c + m.a * HOT * k * .16; } if (d > 0.) c += m.a / PI * HOT * d * (1. - night) * sunny(q, all); return c; }
`;

// The picture itself: one ray through the lens for every dot, and a few more from where it lands. Grain goes away as pictures are laid over each other.
export const LENS = `
uniform vec3 eye, right, up, ahead; uniform float open;
vec3 round_(vec3 n){ vec2 r = roll2(); float a = r.x * 2. * PI, z = r.y * 2. - 1.; return normalize(n * 1.0001 + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z)); }
void main(){
  state = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(seed) * 26699u; roll(); roll();
  vec2 p2 = (gl_FragCoord.xy - .5 + roll2()) / size; vec2 at = vec2(p2.x, 1. - p2.y) * win;
  vec3 dir = right * (at.x - lens.x) / lens.z - up * (at.y - lens.y) / lens.z + ahead; vec3 aim = eye + dir * lens.w; float a = roll() * 6.2832, r = sqrt(roll()) * open; vec3 ro = eye + (right * cos(a) + up * sin(a)) * r, rd = normalize(aim - ro);
  spot = ball.xyz - speed * roll() * .012;
  look(ro, rd, 80., true); float mine = float(Mover); vec3 c; float t = min(T, 80.); vec3 p = ro + rd * T;
  if (S < 0) c = outside(ro, rd) * (1. - night * .985);
  else {
    Mat m = stuff(p); vec3 g = N, n = m.n; if (dot(n, rd) > 0.) n = normalize(n - 2. * dot(n, rd) * rd); vec3 q = p + g * .003; float d = dot(n, SUN), day = 1. - night; c = m.glow;
    if (m.thin > .5) { float k = sunny(p + SUN * .06, true); c += m.a * (around(p, n) * .5 + around(p, -n) * .6) + m.a * HOT * k * .17 * day; }
    else {
      // the sun, straight
      if (dot(g, SUN) > -.05 || m.thin < -.5) { float k = sunny(q, true); if (m.thin < -.5) { float e = 1. - max(dot(n, -rd), 0.); c += m.a / PI * HOT * k * day * (max(d * .8 + .2, 0.) + e * e * e * .8); } else c += m.a / PI * HOT * max(d, 0.) * k * day; }
      // light from everywhere else, unless something is in the way
      vec3 w = around(p, n); vec3 dd = round_(n); look(q, dd, 1.3, true); if (S >= 0) { vec3 e = q + dd * T; float k = T / 1.3; w = mix(w * .10 + (S == 0 ? vec3(.36, .2, .09) : vec3(.18)) * around(e, N) * .8, w, k * k * .55); } c += m.a * w;
      // and what it mirrors
      float f = m.gloss + (1. - m.gloss) * pow(1. - max(dot(n, -rd), 0.), 5.) * (1. - m.rough); if (f > .012 && m.rough < .6) { vec2 u = roll2(); float al = m.rough * m.rough; float ct = sqrt((1. - u.y) / (1. + (al * al - 1.) * u.y)), st = sqrt(1. - ct * ct); vec3 tx = normalize(cross(abs(n.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), n)), ty = cross(n, tx); vec3 h = normalize(tx * cos(u.x * 6.2832) * st + ty * sin(u.x * 6.2832) * st + n * ct);
        vec3 rr = reflect(rd, h); if (dot(rr, g) > 0.) { look(q, rr, 60., true); c += min(plain(q, rr, true), vec3(14.)) * f; } }
    } }
  // the air: dust in the light
  float t0 = max((wall.z - 1. - ro.z) / rd.z, 0.), t1 = min(t, (wall.x - ro.z) / rd.z); if (t1 > t0) { float s = mix(t0, t1, roll()); vec3 q = ro + rd * s; float k = sunny(q, false); float dust = .55 + .9 * fbm(q.xy * 1.3 + vec2(time * .05, q.z)); float ph = .35 + 1.6 * pow(max(dot(rd, SUN), 0.) , 4.); c += HOT * .0052 * dust * ph * k * (t1 - t0) * (1. - night); }
  o = vec4(max(c, 0.), mine); }`;

// The cubes: each looks out of one side, sees what the last round has lit, and so light goes round one corner more every time.
export const CUBES = `
uniform sampler2D before; uniform float count;
void main(){ ivec2 c = ivec2(gl_FragCoord.xy); ivec3 g = ivec3(c.x % 16, c.y / 16, c.y % 16); int side = c.x / 16; state = uint(c.x) * 1973u + uint(c.y) * 9277u + uint(seed) * 26699u; roll(); roll(); spot = ball.xyz;
  vec3 p = (vec3(g) + .5) / GRID * vec3(wall.y * 2., high, wall.z - wall.x) + vec3(-wall.y, 0., wall.x); vec3 n = vec3(side == 0 ? 1. : side == 1 ? -1. : 0., side == 2 ? 1. : side == 3 ? -1. : 0., side == 4 ? 1. : side == 5 ? -1. : 0.); vec3 sum = vec3(0.);
  for (int i = 0; i < 6; i++) { vec2 r = roll2(); float a = r.x * 2. * PI, z = r.y * 2. - 1.; vec3 d = normalize(n * 1.0001 + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z)); look(p, d, 80., false); sum += min(S < 0 ? outside(p, d) * (1. - night * .985) : plain(p, d, false), vec3(9.)); }
  o = vec4(mix(texelFetch(before, c, 0).rgb, sum / 6., 1. / (count + 1.)), 1.); }`;

// Lay the new picture over the ones before it. Alpha: which moving thing a dot belongs to (times 16), and how many pictures it is made of. What a thing looked like
// before is fetched from where the thing was then, and a dot that somebody has just come to, or left, starts again.
export const LAY = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D now, before; uniform vec2 size, shift[7]; uniform float keep, still;
vec3 in_(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); } vec3 out_(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 me = texelFetch(now, p, 0); vec3 c = in_(me.rgb);
  vec3 a = vec3(0.), b = vec3(0.), lo = vec3(1.), hi = vec3(0.); float near = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 q = texelFetch(now, clamp(p + ivec2(x, y), ivec2(0), ivec2(size) - 1), 0); vec3 s = in_(q.rgb); a += s; b += s * s; near = max(near, q.a);
    if (x != 0 || y != 0) { lo = min(lo, s); hi = max(hi, s); } }
  a /= 9.; vec3 d = sqrt(max(b / 9. - a * a, 0.)); c = clamp(c, lo, hi); // a dot unlike all its neighbours is grain
  if (still > .5) { o = vec4(out_(mix(c, in_(texelFetch(before, p, 0).rgb), keep)), 12.); return; }
  int id = int((me.a > .5 ? me.a : near) + .5); vec2 from = uv - shift[id], in01 = clamp(from, 0., .9999);
  float mark = texelFetch(before, ivec2(in01 * size), 0).a, was = floor(mark / 16.), n = mark - was * 16.; if (int(was) != id || distance(from, in01) > .001) n = min(n, .5);
  n = keep > 0. ? min(n + 1., id > 0 ? 6. : 12.) : 1.;
  vec3 h = clamp(in_(textureLod(before, in01, 0.).rgb), a - d * 1.35 - .004, a + d * 1.35 + .004); o = vec4(out_(mix(c, h, 1. - 1. / n)), n + 16. * float(id)); }`;

// Film: brightness, a little glow round the brightest places, and grain
export const FILM = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform float time, bright; uniform vec2 size;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 curve(vec3 x){ x *= bright; vec3 a = x * (x * 2.43 + .03), b = x * (x * 2.43 + .59) + .14; return clamp(a / b, 0., 1.); }
vec3 in_(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); } vec3 out_(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
// what grain is left: every dot takes the mean of those around it that have its colour, more of them where it is made of few pictures
vec3 calm(){ vec3 m = sqrt(in_(textureLod(pic, uv, 1.).rgb)), a = vec3(0.); float n = 0., fine = mix(30., 230., clamp(mod(textureLod(pic, uv, 0.).a, 16.) / 12., 0., 1.));
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 q = uv + vec2(x, y) / size; vec3 d = sqrt(in_(textureLod(pic, q, 1.).rgb)) - m; float w = exp(-dot(d, d) * fine - float(x * x + y * y) * .22); a += in_(textureLod(pic, q, 0.).rgb) * w; n += w; }
  return out_(a / n); }
void main(){ vec3 c = calm(); vec3 g = textureLod(pic, uv, 3.).rgb * .3 + textureLod(pic, uv, 5.).rgb * .4 + textureLod(pic, uv, 6.5).rgb * .3; c = mix(c, g, .07) + max(g - 1.6, 0.) * .05; vec2 q = uv - .5; c *= 1. - dot(q, q) * .55;
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, .96); c = curve(c); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .18); c += vec3(.012, .004, -.012) * (1. - l) * .6; c += (h(gl_FragCoord.xy + fract(time) * 77.) - .5) * .022; o = vec4(c, 1.); }`;
