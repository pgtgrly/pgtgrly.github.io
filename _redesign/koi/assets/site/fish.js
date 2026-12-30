/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything here that has scales. One program draws them all: the koi, those that come the other way, and what the koi
// becomes. A body is a line of joints and a skin around it. The joints of the two that matter come from scripts, through a
// small picture of numbers. A shoal needs no such line: each of those knows only where it is, and bends by itself.
//
//   const f = fishes(kit, full);
//   f.spine(which, joints, n)     which: KOI or DRAGON. eight numbers a joint: place, how thick, which way is up, how far along
//   f.draw(values, which, { … })  see `HOW`
//   f.shoal(places, n)            eight numbers each: x, y, z, where it heads, how far its tail is, how long, dye, how fast
import { HEAD, RIVER, WATER, LIT, FINISH, PLACE, cut } from './glsl.js';

export const KOI = 0,
  DRAGON = 1,
  SHOAL = 2,
  JOINTS = 512;

const FORM = `
uniform vec4 body;    // which row of the picture, how many joints, 0 a koi / 1 a dragon, 1: a shoal
uniform vec4 fin;     // how far the side fins stand out (of a dragon: how many scales there are round it), how they beat, how much everything ripples, how long the veils are
uniform float ember;  // how much it shines by itself
uniform float whole;  // how long a dragon is, in its own thickness
uniform vec4 clock;   // seconds, 1: this is the sun's picture, how much of the head is a koi's, how gold it is
`;
const VERTEX = `${HEAD}
in vec3 at;          // along, round, which part: 0 skin, 1 tail, 2 3 side fins, 4 5 the small ones, 6 back, 7 8 mane
in vec4 own0, own1;
${RIVER}
${FORM}
uniform sampler2D spine;
out vec3 p, n, tail;
out vec4 skin;       // how far along in units of its own thickness, round, how far along 0 to 1, how thick it is there
flat out float part;
flat out vec4 mine;
${PLACE}
void line(float s, out vec3 P, out vec3 T, out vec3 U, out vec2 R) {
  if (body.w > 0.5) {
    float len = own1.y, w = own1.x;
    float x = s * len, bend = sin(w - s * 4.6) * (0.02 + 0.11 * s * s) * len, slope = (-4.6 * cos(w - s * 4.6) * (0.02 + 0.11 * s * s) + 0.22 * s * sin(w - s * 4.6));
    vec2 h = vec2(sin(own0.w), -cos(own0.w)), side = vec2(-h.y, h.x);
    P = own0.xyz + vec3(-h.x * x + side.x * bend, 0.0, -h.y * x + side.y * bend);
    T = normalize(vec3(-h.x + side.x * slope, 0.0, -h.y + side.y * slope));
    U = vec3(0, 1, 0);
    R = vec2(len, x / len);
    return;
  }
  float last = body.y - 1.0, x = clamp(s, 0.0, 1.0) * last;
  int i = int(min(floor(x), last - 1.0)), row = int(body.x), m = int(last);
  float f = x - float(i);
  vec4 a = texelFetch(spine, ivec2(max(0, i - 1), row), 0), b = texelFetch(spine, ivec2(i, row), 0), c = texelFetch(spine, ivec2(i + 1, row), 0), d = texelFetch(spine, ivec2(min(m, i + 2), row), 0);
  vec4 ub = texelFetch(spine, ivec2(i, row + 1), 0), uc = texelFetch(spine, ivec2(i + 1, row + 1), 0);
  vec3 q0 = 2.0 * b.xyz, q1 = c.xyz - a.xyz, q2 = 2.0 * a.xyz - 5.0 * b.xyz + 4.0 * c.xyz - d.xyz, q3 = 3.0 * b.xyz - a.xyz - 3.0 * c.xyz + d.xyz;
  P = 0.5 * (q0 + f * (q1 + f * (q2 + f * q3)));
  T = normalize(q1 + f * (2.0 * q2 + 3.0 * f * q3) + vec3(1e-5, 0, 0));
  U = mix(ub.xyz, uc.xyz, f);
  U = normalize(U - T * dot(U, T));
  R = vec2(mix(b.w, c.w, f), mix(ub.w, uc.w, f));
}
// half as wide, half as high as at s. x wide, y how high above the line, z how low below it
vec3 girth(float s) {
  if (body.z < 0.5) {
    float t = clamp(s / 0.74, 0.0, 1.0);          // the last quarter is the tail's
    float nose = 1.0 - pow(1.0 - min(1.0, t / 0.36), 2.5);
    float rest = 1.0 - 0.86 * pow(clamp((t - 0.30) / 0.72, 0.0, 1.0), 1.3);
    float w = pow(nose, 0.62) * rest;
    return vec3(0.098 * w + 0.006, 0.098 * w * (0.86 + 0.3 * smoothstep(0.05, 0.4, t)) + 0.006, 0.088 * w + 0.004);
  }
  return vec3(1);
}
// a dragon is as thick as its line says. Its end is thin, and as long as its head is still a koi's, that is round
float stout(float b) {
  return mix(1.0, pow(clamp(b / 3.4, 0.0, 1.0), 0.55), clock.z) * pow(clamp((whole - b) / 9.0, 0.0, 1.0), 0.7);
}
void main() {
  part = at.z;
  mine = own1;
  int k = int(at.z + 0.5);
  vec3 P, T, U;
  vec2 R;
  float t = clock.x;
  if (k == 0) {
    float s = body.z < 0.5 ? at.x * 0.76 : at.x;
    line(s, P, T, U, R);
    vec3 S = cross(U, T), g = girth(s), e = girth(min(1.0, s + 0.004));
    if (body.z > 0.5) R.x *= stout(R.y);
    float a = at.y * 6.2831853, c = cos(a), d = sin(a), high = c > 0.0 ? g.y : g.z;
    // a little squarer than an egg
    p = P + (S * d * g.x + U * c * high) * R.x;
    n = normalize(S * d / g.x + U * c / high) + T * (body.z < 0.5 ? clamp((g.x - e.x) / 0.004, -1.0, 6.0) : 0.0) * (s < 0.2 ? 1.0 : 0.6);
    n = normalize(n);
    skin = vec4(body.z < 0.5 ? s : R.y, a, s, g.x * R.x);
  } else if (k == 1) {
    // the tail's veil hangs on the line itself, and lies half flat
    float s = 0.70 + at.x * 0.30, v = at.y * 2.0 - 1.0;
    line(s, P, T, U, R);
    vec3 S = cross(U, T);
    float open = mix(0.022, 0.20, pow(at.x, 0.8)) * (0.85 + 0.15 * fin.x);
    float ripple = sin(t * 5.0 - at.x * 5.0 + v * 2.0 + own1.x) * 0.035 * at.x * fin.z;
    p = P + (S * v * open * 0.92 + U * (v * open * 0.34 + ripple) + T * abs(v) * at.x * 0.10) * R.x;
    n = normalize(U - S * 0.34 * v + T * 0.2 * sin(at.x * 7.0 + t * 5.0));
    skin = vec4(at.x, at.y, s, 0.0);
  } else if (k < 6) {
    bool small = k > 3;
    float side = (k == 2 || k == 4) ? 1.0 : -1.0, s = small ? 0.40 : 0.185;
    line(s, P, T, U, R);
    vec3 S = cross(U, T) * side, g = girth(s);
    // a fan of rays. It folds back when there is work to do
    float wide = small ? 0.75 : 1.15, first = mix(0.16, small ? 0.5 : 0.72, fin.x), th = first + (at.y - 0.5) * wide * mix(0.45, 1.0, fin.x) + (small ? 0.0 : fin.y * 0.30);
    float len = (small ? 0.12 : 0.225) * (1.0 - 0.36 * at.y) * fin.w, r = at.x * len;
    float bend = at.x * at.x;
    vec3 way = T * cos(th) + S * sin(th);
    p = P + (S * g.x * 0.80 - U * g.z * 0.35 + way * r + T * bend * len * 0.35 * (1.0 - fin.x * 0.5)) * R.x;
    p += U * (sin(t * 4.2 - at.x * 3.4 + at.y * 4.0 + side + own1.x) * 0.030 * at.x * fin.z - bend * 0.05 + fin.y * 0.07 * at.x) * R.x;
    n = normalize(U + S * 0.25 + T * 0.25 * cos(t * 4.2 - at.x * 3.4 + at.y * 4.0));
    skin = vec4(at.x, at.y, s, 0.0);
  } else if (k == 6) {
    // along the back. From above it is a line, so it leans over
    float s = 0.27 + at.y * 0.26;
    line(s, P, T, U, R);
    vec3 S = cross(U, T), g = girth(s);
    float lean = 0.55 * sin(t * 2.1 + at.y * 3.0 + own1.x) + 0.35, high = 0.085 * (1.0 - 0.55 * at.y) * at.x * smoothstep(0.0, 0.10, at.y + 0.02);
    p = P + (U * (g.y * 0.96 + high * cos(lean)) + S * high * sin(lean) + T * at.x * 0.07) * R.x;
    n = normalize(S + U * 0.6);
    skin = vec4(at.x, at.y, s, 0.0);
  } else {
    float side = k == 7 ? 1.0 : -1.0, s = at.x;
    line(s, P, T, U, R);
    vec3 S = cross(U, T) * side, g = girth(s);
    R.x *= stout(R.y);
    float len = R.x * g.x * 1.05 * at.y, w = sin(t * 3.0 - R.y * 2.1 + side) * 0.35;
    p = P + U * g.y * R.x * 0.9 + (S * (0.42 + 0.2 * w) + U * 0.62) * len + T * len * (0.7 + 0.3 * w);
    n = normalize(U - S * 0.5);
    skin = vec4(R.y, at.y, s, R.x);
  }
  tail = T;
  if (clock.y > 0.5) {
    gl_Position = vec4((vec3(dot(dim[0], p), dot(dim[1], p), dot(dim[2], p)) + dimAt) * 2.0 - 1.0, 1.0);
    return;
  }
  p = swims(p);
  gl_Position = seen(p);
}`;

const FRAGMENT = `${HEAD}
in vec3 p, n, tail;
in vec4 skin;
flat in float part;
flat in vec4 mine;
out vec4 o;
${RIVER}
${WATER}
${LIT}
${FINISH}
${FORM}
// Scales lie on each other like tiles, and the front one covers the next. x: how far along its own scale, y: how near the edge,
// z: dark, where the scale before ends. lean: which way it is tilted
vec3 scales(vec2 q, float round, out vec2 lean, out vec2 id) {
  float i = floor(q.x);
  vec3 r = vec3(0.5, 0, 1);
  lean = vec2(0);
  id = vec2(i, 0);
  float over = 9.0;
  bool found = false;
  for (int k = -1; k < 2; k++) {
    float row = i + float(k), odd = mod(row, 2.0) * 0.5;
    for (int m = 0; m < 2; m++) {
      float c = floor(q.y - odd) + float(m) + odd;
      vec2 d = q - vec2(row, c);
      d.y *= 1.12;
      float l = length(d) / 1.12;
      if (d.x < -0.55) continue;
      if (!found) {
        if (l < 1.0) { found = true; r.x = l; r.y = smoothstep(0.80, 0.97, l); lean = d; id = vec2(row, mod(c, round)); }
        else over = min(over, l);
      }
    }
  }
  r.z = smoothstep(1.0, 1.20, over);
  return r;
}
// the second colour of one in a shoal
vec3 patches(float h) { return h < 0.34 ? vec3(0.95, 0.88, 0.78) : h < 0.6 ? vec3(0.92, 0.86, 0.75) : h < 0.82 ? vec3(0.95, 0.90, 0.84) : h < 0.93 ? vec3(0.80, 0.07, 0.01) : vec3(0.80, 0.20, 0.03); }
float hash(vec2 q) { vec3 a = fract(vec3(q.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
void main() {
  if (clock.y > 0.5) { o = vec4(1); return; }
  vec3 v = normalize(eye - p), N = normalize(n), T = normalize(tail);
  vec3 c, red = vec3(0.80, 0.035, 0.012);
  float a = 1.0, gloss = 0.7, thin = 0.0, open = 1.0, shine = 0.0;
  int k = int(part + 0.5);
  float dragon = body.z;
  // of a shoal each has its own coat: gold, orange, red and white, one in a while nearly black
  vec3 pearl = vec3(0.93, 0.90, 0.86), dye = pearl;
  if (body.w > 0.5) {
    float h = mine.z;
    dye = h < 0.34 ? vec3(0.95, 0.30, 0.02) : h < 0.6 ? vec3(0.98, 0.52, 0.05) : h < 0.82 ? vec3(0.85, 0.09, 0.015) : h < 0.93 ? vec3(0.90, 0.75, 0.55) : vec3(0.06, 0.05, 0.06);
  }
  if (k == 0) {
    float s = skin.z, up = cos(skin.y), side = sin(skin.y);
    vec3 S = normalize(cross(N, T));
    if (dragon < 0.5) {
      c = dye;
      float cloud = texture(stuff, vec2(s * 0.9 + mine.z * 7.0, skin.y * 0.11 + mine.z * 3.0)).b;
      if (body.w > 0.5) c = mix(c, patches(mine.z), smoothstep(0.54, 0.60, cloud) * step(0.35, fract(mine.z * 17.0)));
      // the crown
      vec2 d = vec2((s - 0.112) / 0.047, side / 0.60 * (0.6 + s * 3.6));
      float spot = length(d) * (1.0 + 0.05 * sin(atan(d.y, d.x) * 5.0) + 0.03 * sin(atan(d.y, d.x) * 9.0 + 1.0));
      float head = smoothstep(0.205, 0.178, s + 0.018 * abs(side));
      if (body.w < 0.5) c = mix(c, red, smoothstep(1.03, 0.95, spot) * step(0.0, up));
      vec2 lean, id;
      vec2 q = vec2(s * 43.0, skin.y / 6.2831853 * 26.0);
      vec3 r = scales(q, 26.0, lean, id);
      float on = (1.0 - head) * smoothstep(-0.75, -0.2, up);
      N = normalize(N + on * ((T * (0.10 + 0.30 * r.y) + (T * lean.x + S * lean.y * -1.0) * 0.22) - T * (1.0 - r.z) * 0.3));
      c *= mix(1.0, (0.80 + 0.22 * r.z) * (1.0 + 0.10 * r.y) * (0.93 + 0.14 * hash(id)), on);
      // a net of blue shows between the scales of the back
      c = mix(c, c * vec3(0.62, 0.72, 0.86), on * (1.0 - r.z) * 0.7 * smoothstep(0.2, 0.9, up));
      shine = on * r.y * 0.35;
      // the lid of the gills, nostrils, the mouth, and an eye on each side
      float gill = abs(s - 0.198 - 0.02 * cos(skin.y * 1.0));
      c *= 1.0 - 0.35 * smoothstep(0.008, 0.0, gill) * smoothstep(0.35, 0.8, abs(side));
      vec2 nose = vec2((s - 0.036) / 0.007, (abs(side) - 0.42) / 0.10);
      c *= 1.0 - 0.75 * smoothstep(1.0, 0.5, length(nose)) * step(0.0, up);
      vec2 e = vec2((s - 0.078) / 0.0175, (abs(skin.y > 3.14159 ? 6.2831853 - skin.y : skin.y) - 1.18) / 0.30);
      float l = length(e);
      if (l < 1.25) {
        c = mix(c, vec3(0.75, 0.62, 0.38), smoothstep(1.2, 1.05, l));
        c = mix(c, vec3(0.012, 0.012, 0.018), smoothstep(0.92, 0.80, l));
        N = normalize(N + (T * e.x + S * -e.y * sign(side)) * 0.5);
        gloss = 0.95;
      }
      thin = 0.25;
    } else {
      float round = fin.x; // how many of them there are round the body
      // so that no scale is cut in two all scales are counted along the line, in its own thickness
      vec2 lean, id;
      vec2 q = vec2(skin.x * 2.95 * round / 18.0, skin.y / 6.2831853 * round);
      vec3 r = scales(q, round, lean, id);
      // too small to be told from each other: then they are one shimmer
      float tiny = smoothstep(0.10, 0.42, fwidth(q.x));
      r = mix(r, vec3(0.55, 0.12, 0.85), tiny);
      lean *= 1.0 - tiny;
      float belly = smoothstep(-0.52, -0.62, up), gold = clock.w * (clock.z > 0.5 ? smoothstep(4.0, 30.0, skin.x) : 1.0);
      gold = clamp(gold + (hash(id) - 0.5) * 0.4 * gold, 0.0, 1.0);
      // a scale grows in rings, is thin at its edge, and holds more colour where it comes out from under the next
      float ages = 0.5 + 0.5 * sin(r.x * 52.0 + 3.0 * texture(stuff, id * 0.37 + lean * 0.12).b), fan = 0.5 + 0.5 * sin(atan(lean.y, lean.x + 0.9) * 34.0);
      float fall = smoothstep(0.95, -0.35, up);
      vec3 deep = mix(pearl * vec3(0.80, 0.86, 0.94), mix(vec3(0.84, 0.30, 0.045), vec3(0.62, 0.06, 0.02), fall * 0.8 + 0.25 * hash(id + 3.0)), gold), edge = mix(pearl, vec3(1.0, 0.66, 0.18), gold);
      c = mix(deep, edge, 0.10 + 0.55 * smoothstep(0.35, 0.9, r.x) + 0.35 * r.y);
      c *= (0.16 + 0.84 * r.z) * (0.80 + 0.36 * hash(id) * (1.0 - tiny)) * (0.90 + 0.12 * ages) * (0.95 + 0.07 * fan);
      N = normalize(N + T * (0.10 + 0.40 * r.y) + (T * lean.x - S * lean.y) * 0.34 - T * (1.0 - r.z) * 0.4 + (T * cos(r.x * 52.0) * 0.05 + S * sin(atan(lean.y, lean.x + 0.9) * 34.0) * 0.05));
      // what is under it are plates, right across
      float plate = fract(skin.x * 1.1), pe = smoothstep(0.80, 0.98, plate);
      vec3 pc = vec3(0.93, 0.78, 0.52) * (0.60 + 0.4 * smoothstep(0.0, 0.22, plate)) + vec3(0.2, 0.1, 0.02) * pe;
      c = mix(c, pc, belly);
      N = normalize(mix(N, normalize(n) + T * (0.5 * pe - 0.2), belly));
      shine = r.y * 0.6 * (1.0 - belly);
      gloss = 0.82;
      thin = 0.3;
      // while its head is still a koi's, it still has its spot
      if (clock.z > 0.5) {
        vec2 d = vec2((skin.x - 1.35) / 0.62, side / 0.6);
        c = mix(c, red, smoothstep(1.04, 0.94, length(d)) * step(0.0, up));
      }
    }
  } else if (k < 7) {
    // a fin: rays, and skin between them that is nearly not there
    float r = skin.x, w = skin.y, rays = k == 1 ? 26.0 : 13.0;
    float ray = abs(fract(w * rays) - 0.5) * 2.0, thread = smoothstep(0.55, 0.95, ray);
    float edge = k == 1 ? 1.0 - 0.42 * exp(-pow((w - 0.5) / 0.17, 2.0)) - 0.10 * abs(w * 2.0 - 1.0) : 1.0 - 0.16 * pow(abs(w * 2.0 - 1.0), 2.0);
    edge -= 0.035 * (1.0 - ray) + 0.02 * sin(w * 31.0);
    a = smoothstep(edge, edge - 0.05, r) * smoothstep(0.0, 0.04, w) * smoothstep(1.0, 0.96, w);
    if (a < 0.01) discard;
    vec3 base = body.w > 0.5 ? mix(dye, vec3(1.0, 0.75, 0.5), 0.35) : pearl;
    c = mix(base * 1.0, base * 0.86, thread);
    a *= mix(0.92, 0.42, smoothstep(0.0, 0.75, r)) + 0.30 * thread * (1.0 - 0.4 * r);
    a = min(a, 0.95);
    gloss = 0.5;
    thin = 1.0;
    N *= sign(dot(N, v));
  } else {
    // tongues of a mane, one over the other, red with a tip of fire
    float w = skin.y;
    a = 0.0;
    c = vec3(0.7, 0.03, 0.01);
    for (int i = 0; i < 2; i++) {
      float x = skin.x * 0.95 + float(i) * 0.5 - w * 0.55 + 0.10 * sin(w * 5.0 + skin.x), f = abs(fract(x) - 0.5) * 2.0, id = floor(x) + float(i) * 50.0;
      float h = (0.62 + 0.42 * hash(vec2(id, 3.0))) * (1.0 - 0.25 * float(i)), e = 1.0 - w / h;
      float m = smoothstep(-0.02, 0.05, e - f * f * 0.9);
      c = mix(c, mix(vec3(0.72, 0.02, 0.01), vec3(1.0, 0.44, 0.07), smoothstep(0.35, 1.0, w / h)) * (0.75 + 0.35 * (1.0 - f)) * (0.85 + 0.3 * hash(vec2(id, 7.0))), m);
      a = max(a, m);
    }
    // right before the glass there are only scales
    a *= smoothstep(1.5, 4.0, skin.x) * smoothstep(whole - 0.5, whole - 3.0, skin.x) * smoothstep(3.0, 7.0, distance(p, eye));
    if (a < 0.02) discard;
    thin = 1.0;
    gloss = 0.4;
    N *= sign(dot(N, v));
  }
  // from one letter to the next it goes through the dark under the surface, where nobody can follow it
  float sunk = dragon > 0.5 && clock.z < 0.5 ? clamp(-p.y / 0.42, 0.0, 1.0) : 0.0;
  if (sunk > 0.98) discard;
  float sun = shade(p + N * 0.04);
  vec3 r = lit(c, p, N, v, sun, gloss, thin, open);
  // the edges of scales catch the light, and what has turned to gold also holds some of its own
  vec3 h = normalize(v + sunDir);
  r += (sunCol * sun + horizon * 0.7) * shine * pow(max(0.0, dot(N, h)), 18.0) * mix(vec3(1), vec3(1.0, 0.72, 0.3), dragon * clock.w) * 0.6;
  if (dragon > 0.5) r += c * ember;
  r = wet(r, p, v, sun);
  r = mix(r, vec3(0.004, 0.014, 0.040), smoothstep(0.05, 0.8, sunk));
  o = give(haze(r, p), a * smoothstep(1.0, 0.7, sunk));
}`;

export function fishes(kit, full) {
  const { gl } = kit,
    program = kit.program(cut(FRAGMENT, kit.hdr), VERTEX, ['at', 'own0', 'own1']);
  const spine = kit.texture(false, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, JOINTS, 4, 0, gl.RGBA, gl.FLOAT, null);

  // a net over u and v for one part, both ways round
  const net = (out, along, round, part) => {
    const base = out.at.length / 3;
    for (let i = 0; i <= along; i++) for (let k = 0; k <= round; k++) out.at.push(i / along, k / round, part);
    for (let i = 0; i < along; i++)
      for (let k = 0; k < round; k++) {
        const a = base + i * (round + 1) + k,
          b = a + round + 1;
        out.f.push(a, a + 1, b, a + 1, b + 1, b);
      }
    return out;
  };
  const many = gl.createBuffer(),
    held = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, held);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(8), gl.STATIC_DRAW);
  function mesh(skin, fins, each) {
    const out = { at: [], f: [] };
    skin(out);
    const first = out.f.length;
    fins(out);
    const all = gl.createVertexArray();
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out.at), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    if (each) {
      gl.bindBuffer(gl.ARRAY_BUFFER, many);
      for (const i of [1, 2]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
        gl.vertexAttribDivisor(i, 1);
      }
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(out.f), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { all, first, n: out.f.length };
  }
  const fins = (a, b) => (o) => {
      for (const k of [4, 5, 2, 3, 1, 6]) net(o, a, k === 1 ? b * 2 : b, k);
    },
    meshes = [
      mesh((o) => net(o, full ? 56 : 34, full ? 28 : 18, 0), full ? fins(10, 10) : fins(6, 6)),
      mesh(
        (o) => net(o, full ? 1100 : 560, full ? 20 : 12, 0),
        (o) => {
          for (const k of [7, 8]) net(o, full ? 900 : 460, 3, k);
        },
      ),
      mesh((o) => net(o, full ? 18 : 11, full ? 12 : 8, 0), full ? fins(4, 4) : fins(3, 3), true),
    ];
  let shoal = 0;
  return {
    program,
    spine(which, data, n) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, spine);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, which * 2, n, 2, gl.RGBA, gl.FLOAT, data);
    },
    shoal(data, n) {
      shoal = n;
      if (!n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, many);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 8), gl.DYNAMIC_DRAW);
    },
    // sun: 1 for the sun's own picture. fin: how far out, beat, ripple, how long. koi: how much of the head is a koi's. gold, ember
    draw(
      values,
      which,
      { n = 2, t = 0, sun = 0, fin = [1, 0, 1, 1], koi = 0, gold = 0, ember = 0, seed = 0, whole = 1e4 } = {},
    ) {
      if (which === SHOAL && !shoal) return;
      const m = meshes[which];
      kit.use(program, { ...values, spine, body: [which === DRAGON ? 2 : 0, n, which === DRAGON ? 1 : 0, which === SHOAL ? 1 : 0], fin, clock: [t, sun, koi, gold], ember, whole }); // prettier-ignore
      values.shadow?.(program);
      gl.bindVertexArray(m.all);
      gl.enable(gl.DEPTH_TEST);
      if (which !== SHOAL) {
        gl.vertexAttrib4f(1, 0, 0, 0, 0);
        gl.vertexAttrib4f(2, seed, 1, 0, 0);
      }
      const go = (from, count) =>
        which === SHOAL
          ? gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2, shoal)
          : gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      go(0, m.first);
      if (sun && which === SHOAL) return void gl.bindVertexArray(null);
      if (!sun) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (which !== DRAGON) gl.depthMask(false);
      }
      go(m.first, m.n - m.first);
      gl.depthMask(true);
      gl.bindVertexArray(null);
    },
  };
}
