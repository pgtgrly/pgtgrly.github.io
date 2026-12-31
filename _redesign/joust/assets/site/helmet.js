/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The helmet, from inside and from outside. It has a space of its own: your eye is near its middle, the front is one step away
// towards -z, y is up. A place on the steel has two numbers: s, along it from the nose to the right, and y.
//
// Where the holes are stands on a sheet, once: how near the next hole is, which one it is, and where there is a hole at all.
// The steel, the rays, the dust and the tent in the last picture all ask that sheet, so light falls where the sun would put it.
import { FRAG, VERT, SKY, ONLY, out } from './glsl.js';
import { sin, cos, PI, TAU, mix, max, min, abs, clip, ease } from './paintbox.js';

export const SLIT = { y: 0.62, half: 0.2, end: 1.04, round: 0.14 }; // its middle, half its height, where it ends (in turns of the head)
const RIM = -1.2,
  THICK = 0.045,
  REACH = 2.5; // so many times its own size a hole is felt on the sheet
export const MOST = 250;

export const PLATE = `
uniform float wide; // how far it is from the nose to the ear
const vec3 SLIT = vec3(${SLIT.y.toFixed(3)}, ${SLIT.half.toFixed(3)}, ${SLIT.end.toFixed(3)});
// a place on the sheet, out of a place on the steel
uniform vec2 sheet; // half of what it holds, s and y
vec2 onSheet(vec2 q) { return q / sheet * 0.5 + 0.5; }
// from a place inside back along the light: where did it come through the front?
vec2 cameBy(vec3 p, vec3 sun) {
  float k = (-0.93 - p.z) / min(sun.z, -0.05);
  vec3 q = p + sun * k;
  return vec2(asin(clamp(q.x / wide, -0.99, 0.99)) * wide, q.y);
}
// how much of the slit is seen from there, soft at its edges
float throughSlit(vec2 q, float soft) {
  float y = SLIT.y - abs(q.y - SLIT.x), s = SLIT.z * wide - abs(q.x);
  return smoothstep(-soft, soft, y) * smoothstep(-soft, soft, s);
}
`;

// where words stand on the steel the light is lower
const HUSH = `
uniform vec4 hush; // the window they stand in, in dots
uniform vec3 quiet; // how much lower, how softly it begins, and how much lower over the brow, where the menu is
float shade1() {
  vec2 a = smoothstep(hush.xy - quiet.y, hush.xy, gl_FragCoord.xy) * smoothstep(hush.zw + quiet.y, hush.zw, gl_FragCoord.xy);
  return 1.0 - quiet.x * a.x * a.y;
}
`;

const VERTEX = `${VERT}
in vec3 at, way;
in vec4 more; // s, y, what it is, how much further out
uniform vec4 dent; // where it is bent in (s, y), how far, how wide
out vec3 p;
out vec3 n;
out vec2 q;
out float deep;
flat out float is;
void main() {
  p = at;
  n = way;
  vec2 r = more.xy - dent.xy;
  float d = dent.z * exp(-dot(r, r) / (dent.w * dent.w));
  if (more.z < 3.5) {
    vec3 in1 = more.z > 2.5 ? -way : way;
    p += vec3(-at.x * 0.6, 0.0, 1.0) * d;
    // it leans the way the bump goes
    n = normalize(n + vec3(2.0 * r.x, 2.0 * r.y, 0.0) * d / (dent.w * dent.w) * sign(dot(way, vec3(0.0, 0.0, 1.0)) + 1e-3));
  }
  q = more.xy;
  is = more.z;
  deep = more.w;
  gl_Position = seen(p);
}`;

const FRAGMENT = (fine) =>
  `${FRAG}
in vec3 p;
in vec3 n;
in vec2 q;
in float deep; // how far through the steel
flat in float is; // 0 steel, 1 leather, 2 the edge of the slit, 3 a rivet, 4 the outside
out vec4 o;
uniform vec3 eye, warm, cold;
uniform vec3 sunIn; // the way to the sun, for whoever is in here
uniform sampler2D punch, steel, air;
${HUSH}
uniform float struck, day, shock, time, calm; // how many holes there are, how much light comes by the slit, how it rings
uniform float burn;
uniform vec4 spark; // where the hammer hit last, and how bright that still is
${SKY}
${out(fine)}
${PLATE}
// what a mirror in here would show: the sun on the padding behind you, and the blue of the slit
vec3 within(vec3 r, float sharp) {
  float low = max(0.0, dot(r, normalize(vec3(-sunIn.x * 1.4, -sunIn.y * 0.55, 1.0)))), l2 = low * low, l8 = l2 * l2 * l2 * l2;
  float high = max(0.0, dot(r, normalize(vec3(sunIn.x * 1.5, 0.55, 0.8)))), h4 = high * high * high * high;
  float w2 = l8 * l8 * l8 * l8, c2 = h4 * h4 * h4 * h4 * h4;
  return warm * (0.004 + 0.012 * l2 + 0.05 * l8 + sharp * (0.42 * l8 * l8 + 3.4 * w2 + 5.0 * w2 * w2 * w2)) + cold * (0.01 + h4 * 0.05 + sharp * (0.12 * h4 * h4 + 1.3 * c2 + 2.4 * c2 * c2 * c2));
}
void main() {
  vec3 d = normalize(p - eye), N = normalize(n), T = normalize(vec3(N.z + 1e-4, 0.0, -N.x)), U = vec3(0.0, 1.0, 0.0);
  float how = floor(is + 0.5);
  vec2 k = q * 0.95 + vec2(0.13, 0.4);
  vec4 h = texture(steel, k);
  vec2 lean = 1.0 - h.rg * 2.0; // every blow left a hollow
  float open = min(1.0, struck / 60.0) * 0.72 + day * 0.28;
  vec3 c, own = vec3(0.0);
  vec4 hole = vec4(0.0);
  float through = 0.0;
  if (how == 0.0) hole = texture(punch, onSheet(q));
  if (how == 0.0 || how == 3.0) {
    if (how == 3.0) lean *= 0.25;
    // bands of a second plate, laid over the first and riveted
    float band = 0.0, b1 = 0.0;
    vec2 e = vec2(abs(q.y - 0.945) - 0.058, abs(q.y + 0.735) - 0.05);
    float near1 = min(e.x, e.y), side = e.x < e.y ? sign(q.y - 0.945) : sign(q.y + 0.735);
    band = smoothstep(0.004, -0.004, near1);
    b1 = smoothstep(0.02, 0.0, abs(near1)) * step(how, 0.5);
    lean.y += b1 * side * 0.9;
    float shade = 1.0 - 0.6 * smoothstep(0.05, 0.0, near1) * (1.0 - band);
    // the holes: the steel is torn inwards and stands up round each of them
    float order = floor(hole.g * 255.0 + 0.5), done = clamp(struck - order + 1.0, 0.0, 1.0) * step(0.5, order);
    float away = (1.0 - hole.r) * ${REACH.toFixed(1)};
    through = done * smoothstep(1.02, 0.86, away / max(done, 0.05));
    float lip = done * smoothstep(1.95, 1.25, away) * smoothstep(0.8, 1.05, away);
    if (hole.r > 0.02) {
      vec2 px = vec2(1.0 / float(textureSize(punch, 0).x)) * 1.5;
      vec2 g = vec2(texture(punch, onSheet(q) + vec2(px.x, 0.0)).r - hole.r, texture(punch, onSheet(q) + vec2(0.0, px.y)).r - hole.r);
      g /= length(g) + 1e-4;
      lean = mix(lean, -g * (away < 1.3 ? -1.5 : 1.3), max(lip, 0.35 * done * smoothstep(2.4, 1.6, away)));
      // before it is made there is a mark from the punch where it will be
      float mark = (1.0 - done) * smoothstep(0.42, 0.2, away);
      shade *= 1.0 - 0.7 * mark;
      own += warm * 0.05 * (1.0 - done) * smoothstep(0.16, 0.0, abs(away - 0.45)) * max(0.0, dot(g, normalize(vec2(-0.5, -0.8))));
    }
    N = normalize(N + (T * lean.x + U * lean.y) * 0.36);
    vec3 r = reflect(d, N);
    vec3 body = mix(vec3(0.36, 0.37, 0.41), vec3(0.3, 0.21, 0.16), smoothstep(0.62, 0.85, texture(air, q * 0.8).x + 0.2 * h.b)) * (0.72 + 0.5 * h.b);
    c = within(r, 1.0) * (0.75 + 0.9 * h.a);
    c += within(N, 0.0) * 0.5;
    c *= body * open * 1.35 * shade * (1.0 - calm * 0.72 * smoothstep(0.5, 0.2, q.y));
    // light that comes round the edges of the slit, and from the rays beside it
    float s = length(max(abs(vec2(q.x, q.y - SLIT.x)) - vec2(SLIT.z * wide - 0.1, SLIT.y), 0.0));
    float graze = 0.35 + 0.65 * max(0.0, 0.5 + 0.9 * lean.y * sign(SLIT.x - q.y));
    c += body * mix(sky(vec3(0.0, 0.2, -1.0)), sunCol, 0.35) * (0.5 * exp(-s * 9.0) + 0.09 * exp(-s * 2.6)) * graze * day * shade;
    vec4 around = textureLod(punch, onSheet(q), ${fine ? '4.6' : '3.6'});
    float lit = around.b * smoothstep(0.0, 24.0, struck - around.g / max(around.b, 0.02) * 0.0) * clamp(struck / 40.0, 0.0, 1.0);
    vec4 below = textureLod(punch, onSheet(q + vec2(sunIn.x, sunIn.y) * 0.12), ${fine ? '5.6' : '4.6'});
    c += body * sunCol * (lit * 0.5 + below.b * clamp(struck / 40.0, 0.0, 1.0) * 0.35) * graze * 0.5;
    c += lip * sunCol * vec3(1.0, 0.72, 0.4) * (0.1 + 0.7 * max(0.0, dot(N, normalize(vec3(sunIn.xy * 0.6, 0.7)))) + 0.6 * max(0.0, dot(N.xy, -sunIn.xy))) * 0.5;
    // the sun itself, where the slit and the holes let it through onto the side of the helmet
    float face = max(0.0, dot(N, sunIn));
    if (face > 0.0) {
      vec2 by = cameBy(p, sunIn);
      float beam = throughSlit(by, 0.03) * day * 0.6 * (1.0 - calm * 0.75) + textureLod(punch, onSheet(by), 1.5).b * clamp(struck / 30.0, 0.0, 1.0);
      vec3 m = reflect(d, N);
      float gl1 = max(0.0, dot(m, sunIn)); gl1 *= gl1; gl1 *= gl1;
      c += body * sunCol * beam * (face * 1.3 + gl1 * gl1 * 1.6);
    }
    c *= shade1();
    // the hammer: the steel glows where it was hit
    float hit = length(q - spark.xy);
    c += sunCol * spark.w * (exp(-hit * 22.0) * 1.6 + 0.12 * exp(-hit * 4.0)) * (0.5 + 0.5 * graze);
    vec3 fire = sunCol * vec3(1.0, 0.9, 0.72) * (0.9 + 2.6 * smoothstep(0.95, 0.2, away));
    c = mix(c, fire, through);
  } else if (how == 1.0) {
    // leather, stuffed with wool and sewn in rows
    float a = q.x * 5.2 + q.y * 5.2, b = q.x * 5.2 - q.y * 5.2;
    vec2 f = fract(vec2(a, b)) - 0.5;
    lean = f * 1.1;
    float seam = min(0.5 - abs(f.x), 0.5 - abs(f.y)), g = texture(air, q * 3.0).g;
    N = normalize(N + (T * (lean.x + lean.y) + U * (lean.x - lean.y)) * 0.7);
    vec3 body = mix(vec3(0.2, 0.085, 0.04), vec3(0.34, 0.16, 0.075), g) * smoothstep(0.0, 0.13, seam);
    body = mix(body, vec3(0.5, 0.36, 0.2), smoothstep(0.03, 0.015, seam) * step(0.4, fract((a + b) * 3.0)));
    c = body * (within(N, 0.0) * 5.5 + within(reflect(d, N), 0.4) * 0.6) * open;
    float face = max(0.0, dot(N, sunIn));
    if (face > 0.0) {
      vec2 by = cameBy(p, sunIn);
      c += body * sunCol * face * (throughSlit(by, 0.04) * day + textureLod(punch, onSheet(by), 1.5).b * clamp(struck / 30.0, 0.0, 1.0)) * 1.8;
    }
  } else if (how == 2.0) {
    // the cut edge of the steel: the sun lies on it
    float g = texture(steel, q * 2.0).b;
    float lies = max(0.0, dot(N, sunIn));
    vec4 k1 = texture(steel, vec2(q.x * 1.3, deep * 0.11 + 0.3)), k2 = texture(air, vec2(q.x * 2.6, deep * 0.35));
    float bright1 = smoothstep(0.16, 0.0, deep) + 0.8 * smoothstep(0.84, 1.0, deep);
    c = mix(vec3(0.3, 0.28, 0.28), vec3(0.26, 0.15, 0.09), smoothstep(0.5, 0.7, k2.x)) * (0.45 + 0.7 * k1.b + 0.5 * (k2.g - 0.5));
    c *= sunCol * lies * (0.9 + 1.2 * k1.a) + mix(warm, sky(vec3(0.0, 0.3, -1.0)), 0.6) * 0.3;
    c += (sunCol * (0.12 + 0.55 * lies) + skyLow * 0.12) * bright1 * (0.4 + 0.9 * smoothstep(0.3, 0.6, k2.y));
    c = c * day + warm * 0.01;
  } else {
    N = normalize(N + (T * lean.x + U * lean.y) * 0.3);
    vec3 r = reflect(d, N);
    vec3 low = earth * 2.0 + sunCol * 0.12;
    vec3 body = vec3(0.62, 0.6, 0.6) * (0.7 + 0.4 * h.b);
    hole = texture(punch, onSheet(q));
    float s = max(0.0, dot(r, sun)), s8 = s * s * s * s; s8 *= s8; float s64 = s8 * s8; s64 *= s64 * s64 * s64;
    // two bands of brass, with rivets in them
    float back = 3.14159 * wide - abs(q.x), up1 = max(abs(back) - 0.085, q.y - 0.945);
    float in1 = min(min(abs(q.y - 0.945) - 0.06, abs(q.y + 0.99) - 0.09), up1), brass = smoothstep(0.004, -0.004, in1);
    vec2 nail = vec2((fract(q.x / 0.24) - 0.5) * 0.24, q.y > 0.0 ? q.y - 0.945 : q.y + 0.99);
    if (up1 < 0.0 && abs(q.y - 0.945) > 0.09 && abs(q.y + 0.99) > 0.12) nail = vec2(back * sign(q.x), (fract(q.y / 0.24) - 0.5) * 0.24);
    float dome = smoothstep(0.03, 0.022, length(nail)) * brass;
    N = normalize(N + (T * nail.x + U * nail.y) * 38.0 * dome);
    r = reflect(d, N);
    body = mix(body * 0.5 * (0.6 + 0.8 * h.b), vec3(0.75, 0.47, 0.17), brass) * (1.0 - 0.6 * smoothstep(0.03, 0.0, abs(in1) - 0.002) * (1.0 - brass));
    c = body * mix(low, sky(r), smoothstep(-0.15, 0.25, r.y)) * 0.9 + body * sunCol * (max(0.0, dot(N, sun)) * 0.35 + s8 * 0.3 + s64 * 2.5);
    c = mix(c, vec3(0.02), smoothstep(1.05, 0.9, (1.0 - hole.r) * ${REACH.toFixed(1)}) * step(0.5, hole.g * 255.0));
    // the evening behind you lies down the side of it, broken by every blow
    float side = max(0.0, dot(normalize(r.xz + 1e-4), vec2(-0.72, 0.69))), s4 = side * side * side * side;
    s4 *= s4 * s4;
    c += body * (vec3(0.34, 0.4, 0.62) * (s4 * s4 * 2.4 + 0.16 * side) + vec3(0.09, 0.07, 0.1) * smoothstep(-0.2, 0.7, r.y)) * (0.75 + 0.7 * h.a) * smoothstep(0.0, 0.3, burn);
    // what comes back from the cloth in front of it
    float edge = 1.0 - max(0.0, dot(N, -d));
    c += body * vec3(1.0, 0.55, 0.18) * burn * (2.2 * edge * edge * edge * smoothstep(-0.4, 0.6, -r.z + 0.35) + 0.5 * max(0.0, -N.z));
  }
  if (how != 4.0) c *= 1.0 - quiet.z * smoothstep(0.8, 0.94, q.y);
  o = give(c + own, length(p - eye) * ${fine ? 'far1' : '1.0'});
}`.replace('uniform float struck', 'uniform float far1, struck');

// one hole on the sheet. Nearer holes win, so each place belongs to one
const HOLE = `#version 300 es
in vec2 at;
in vec4 here; // s, y, how large, which one
uniform vec2 sheet;
out vec2 v;
flat out float order;
void main() {
  v = at;
  order = here.w;
  gl_Position = vec4((here.xy + at * here.z * ${REACH.toFixed(1)}) / sheet, 0.0, 1.0);
}`;
const PUNCH = `#version 300 es
precision highp float;
in vec2 v;
flat in float order;
out vec4 o;
void main() {
  // the punch tears the steel in five or six tongues
  float a = atan(v.y, v.x), l = length(v), n = 5.0 + mod(order, 2.0);
  float torn = 1.0 + 0.09 * cos(a * n + order * 2.4) + 0.05 * cos(a * 3.0 + order);
  float d = l * torn;
  if (l > 1.0) discard;
  gl_FragDepth = l;
  o = vec4(max(0.0, 1.0 - d), order / 255.0, smoothstep(0.42, 0.36, d), 1.0);
}`;

/* ---- the rays, and the dust in them ---- */
const RAY = (fine) => `${VERT}
in vec2 at; // across, and along
in vec4 here;
${PLATE}
uniform vec3 sunIn;
uniform float struck, reach;
out vec2 v;
out float lit;
out vec3 p;
void main() {
  float t = here.x / wide;
  vec3 from = vec3(wide * sin(t), here.y, -cos(t)), way = -sunIn;
  float l = reach * (0.75 + 0.5 * fract(here.w * 0.618));
  p = from + way * at.y * l;
  vec3 to = eye - p, side = normalize(cross(way, to));
  // it grows a little wider on its way, as the sun is not a point
  p += side * at.x * here.z * (${fine ? '1.25' : '1.35'} + 0.6 * at.y);
  v = at;
  lit = clamp(struck - here.w + 1.0, 0.0, 1.0) * step(0.5, here.w) * (0.75 + 0.5 * fract(here.w * 0.37)) * smoothstep(0.0, 0.25, dot(normalize(to), normalize(to)) * length(to));
  gl_Position = seen(p);
}`;
const SHAFT = (fine) => `${FRAG}
in vec2 v;
in float lit;
in vec3 p;
out vec4 o;
uniform sampler2D air;
uniform float time, shafts, breath;
${HUSH}
uniform vec3 sunCol;
${out(fine)}
void main() {
  float a = 1.0 - v.x * v.x;
  a *= a;
  vec2 g = texture(air, p.xy * 0.33 + vec2(time * 0.012, -time * 0.021)).rg;
  float mist = 0.42 + 0.95 * (g.r - 0.35) + 0.4 * (g.g - 0.5);
  // your breath, once every few seconds, goes up through them
  float b = texture(air, vec2(p.x * 0.4 + 0.2, p.y * 0.3 - breath * 0.55)).r, up = p.y + 1.35 - breath * 1.5;
  mist += 2.2 * smoothstep(0.42, 0.75, b) * exp(-up * up * 5.0) * smoothstep(1.0, 0.55, breath);
  float fall = exp(-v.y * 2.6) * smoothstep(1.0, 0.6, v.y);
  o = shine(shade1() * sunCol * vec3(1.0, 0.76, 0.42) * lit * shafts * a * max(0.05, mist) * fall);
}`;
const MOTE = `${VERT}
in vec4 at;
${PLATE}
uniform sampler2D punch;
uniform vec3 sunIn, drift;
uniform float time, dots, struck, day, size;
out vec2 glow;
void main() {
  vec3 box = vec3(wide * 1.5, 2.4, 1.15);
  vec3 q = fract(at.xyz + drift + 0.03 * vec3(sin(time * 0.31 + at.w * 40.0), sin(time * 0.23 + at.x * 50.0) - time * 0.12, cos(time * 0.27 + at.y * 30.0)));
  vec3 p = vec3(0.0, 0.0, -0.36) + (q - 0.5) * box;
  gl_Position = seen(p);
  vec2 by = cameBy(p, sunIn);
  float in1 = textureLod(punch, onSheet(by), 1.0).b * clamp(struck / 30.0, 0.0, 1.0) + throughSlit(by, 0.04) * 0.55 * day;
  float edge = smoothstep(0.5, 0.42, max(abs(q.x - 0.5), max(abs(q.y - 0.5), abs(q.z - 0.5))));
  float r = size * (0.5 + 1.4 * at.w * at.w * at.w) * dots / gl_Position.w;
  gl_PointSize = clamp(r, 1.5, 34.0);
  float far1 = clamp(1.6 / r, 0.0, 1.0);
  glow = vec2((in1 * 1.5 + 0.02) * edge * (0.6 + 0.4 * sin(time * (0.7 + 2.0 * at.x) + at.y * 60.0)) * smoothstep(0.03, 0.14, gl_Position.w) * min(1.0, 7.0 / r), far1);
}`;
const SPECK = (fine) => `${FRAG}
in vec2 glow;
out vec4 o;
uniform vec3 sunCol;
${out(fine)}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0, a = exp(-r * r * 3.0) * max(0.0, 1.0 - r);
  o = shine(sunCol * a * glow.x);
}`;

export function helmet(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'way', 'more']),
    only = kit.program(ONLY, VERTEX.replace(/out (vec3 [pn]|vec2 q|float deep);/g, '$1;').replace('flat out float is;', 'float is;'), ['at', 'way', 'more']), // prettier-ignore
    stamp = kit.program(PUNCH, HOLE, ['at', 'here']),
    ray = kit.program(SHAFT(fine), RAY(fine), ['at', 'here']),
    mote = kit.program(SPECK(fine), MOTE, ['at']);
  const SIDE = fine ? 2048 : 1024,
    punch = kit.target(SIDE, SIDE),
    deep = gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, punch.f);
  gl.bindRenderbuffer(gl.RENDERBUFFER, deep);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SIDE, SIDE);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deep);
  gl.bindTexture(gl.TEXTURE_2D, punch.t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const list = (places) => {
    const all = gl.createVertexArray();
    gl.bindVertexArray(all);
    return { all, places };
  };
  const attributes = (from, sizes, each, wide1) => {
    let at = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(from + i);
      gl.vertexAttribPointer(from + i, n, gl.FLOAT, false, wide1 * 4, at);
      if (each) gl.vertexAttribDivisor(from + i, 1);
      at += n * 4;
    });
  };
  // the steel
  const body = list(),
    corners = gl.createBuffer(),
    order = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  attributes(0, [3, 3, 4], false, 10);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  // the holes: once as squares on the sheet, once as rays
  const holes = gl.createBuffer(),
    numbers = new Float32Array(MOST * 4);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, holes);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  const strip = (flat) => {
    const l = list();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(flat), gl.STATIC_DRAW);
    attributes(0, [2], false, 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, holes);
    attributes(1, [4], true, 4);
    gl.bindVertexArray(null);
    return l.all;
  };
  const squares = strip([-1, -1, 1, -1, -1, 1, 1, 1]),
    rays = strip([-1, 0, 1, 0, -1, 0.34, 1, 0.34, -1, 0.67, 1, 0.67, -1, 1, 1, 1]);
  const grains = fine ? 1500 : 260,
    motes = list();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  let seed = 3;
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: grains * 4 }, () => (seed = (seed * 16807) % 2147483647) / 2147483647), gl.STATIC_DRAW); // prettier-ignore
  attributes(0, [4], false, 4);
  gl.bindVertexArray(null);

  let parts = {},
    named = 0;
  const h = {
    punch: punch.t,
    wide: 1.15,
    sheet: [1.2, 1.4],
    holes: [],
    get named() {
      return named;
    },
    // where a place on the steel is
    place: (s, y) => [h.wide * sin(s / h.wide), y, -cos(s / h.wide)],
    // where a way of sight meets it, or null
    meet(eye, way) {
      const a = (way[0] / h.wide) ** 2 + way[2] ** 2,
        b = (eye[0] * way[0]) / h.wide ** 2 + eye[2] * way[2],
        c = (eye[0] / h.wide) ** 2 + eye[2] ** 2 - 1,
        k = (-b + Math.sqrt(max(0, b * b - a * c))) / a;
      const p = eye.map((v, i) => v + way[i] * k);
      return { s: Math.atan2(p[0] / h.wide, -p[2]) * h.wide, y: p[1], p };
    },
    inSlit: (s, y) => abs(y - SLIT.y) < SLIT.half && abs(s) < SLIT.end * h.wide,
    // the steel for a window of this shape, and the name in it
    make(wide, sheet, places) {
      h.wide = wide;
      h.sheet = sheet;
      const { data, index, groups } = shell(wide, fine);
      parts = groups;
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.bindVertexArray(body.all);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      const taps = h.holes.slice(named);
      named = places.length;
      h.holes = [...places, ...taps].slice(0, MOST);
      h.stamp();
    },
    add(s, y, r) {
      if (h.holes.length >= MOST) h.holes.splice(named, 1);
      h.holes.push({ s, y, r });
      h.stamp();
      return h.holes.length;
    },
    stamp() {
      h.holes.forEach((q, i) => numbers.set([q.s, q.y, q.r, i + 1], i * 4));
      gl.bindBuffer(gl.ARRAY_BUFFER, holes);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers.subarray(0, h.holes.length * 4));
      kit.onto(punch);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);
      gl.depthRange(0, 1);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      kit.use(stamp, { sheet: h.sheet });
      gl.bindVertexArray(squares);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, h.holes.length);
      gl.bindVertexArray(null);
      gl.bindTexture(gl.TEXTURE_2D, punch.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw(v, ...names) {
      kit.use(look, { ...v, punch: punch.t, wide: h.wide, sheet: h.sheet });
      gl.bindVertexArray(body.all);
      for (const n of names) gl.drawElements(gl.TRIANGLES, parts[n][1], gl.UNSIGNED_INT, parts[n][0] * 4);
      gl.bindVertexArray(null);
    },
    shadow(v, ...names) {
      kit.use(only, v);
      gl.bindVertexArray(body.all);
      for (const n of names) gl.drawElements(gl.TRIANGLES, parts[n][1], gl.UNSIGNED_INT, parts[n][0] * 4);
      gl.bindVertexArray(null);
    },
    // the strips of the rays, for whoever else draws light through the holes
    each(n) {
      gl.bindVertexArray(rays);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, n);
      gl.bindVertexArray(null);
    },
    // light in the air: added to what is there
    air(v, { rays: r = true, dust = true } = {}) {
      const all = { ...v, punch: punch.t, wide: h.wide, sheet: h.sheet };
      if (r && v.struck > 0) {
        kit.use(ray, all);
        gl.bindVertexArray(rays);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, min(h.holes.length, Math.ceil(v.struck)));
      }
      if (dust) {
        kit.use(mote, all);
        gl.bindVertexArray(motes.all);
        gl.drawArrays(gl.POINTS, 0, grains);
      }
      gl.bindVertexArray(null);
    },
  };
  return h;
}

// Two shells with an edge between them round the slit, padding on top, a rolled rim below, and rivets
function shell(wide, fine) {
  const data = [],
    index = [],
    groups = {};
  let many = 0,
    name = '';
  const group = (n) => {
    if (name) groups[name][1] = index.length - groups[name][0];
    name = n;
    if (n) groups[n] = [index.length, 0];
  };
  const put = (p, n, s, y, is, out1 = 0) => {
    const l = Math.hypot(...n) || 1;
    data.push(...p, n[0] / l, n[1] / l, n[2] / l, s, y, is, out1);
    return many++;
  };
  const net = (rows, columns, at) => {
    const first = many;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) put(...at(i / rows, j / columns));
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const a = first + i * (columns + 1) + j,
          b = a + columns + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
  };
  // a place at an angle from the nose, so much further out; and the way inwards there
  const at = (t, y, off = 0, k = 1) => [(wide * k + off) * sin(t), y, -(k + off) * cos(t)],
    inwards = (t) => [-sin(t), 0, wide * cos(t)];
  const slit = (t) => {
    const over = abs(t) - SLIT.end;
    if (over >= SLIT.round) return 0;
    return SLIT.half * (over <= 0 ? 1 : Math.sqrt(1 - (over / SLIT.round) ** 2));
  };
  // more columns where the slit gets round
  const n = fine ? 128 : 60,
    turns = [];
  for (let i = 0; i <= n; i++) turns.push(-PI + (i / n) * TAU);
  for (const side of [-1, 1]) for (let i = 0; i <= 8; i++) turns.push(side * (SLIT.end + SLIT.round * sin((i / 8) * (PI / 2)))); // prettier-ignore
  turns.sort((a, b) => a - b);
  const col = (j) => turns[Math.round(j * (turns.length - 1))],
    cols = turns.length - 1,
    rows = fine ? 22 : 12;
  group('inside');
  const low = (is, off, flip) => (i, j) => {
      const t = col(j),
        y = mix(RIM, SLIT.y - slit(t), i),
        w = inwards(t);
      return [at(t, y, off), w.map((v) => v * flip), t * wide, y, is, flip < 0 ? 1 : 0];
    },
    high = (is, off, flip) => (i, j) => {
      const t = col(j),
        y = mix(SLIT.y + slit(t), off ? 1.04 : 1.3, i),
        w = inwards(t);
      return [at(t, y, off), w.map((v) => v * flip), t * wide, y, is, flip < 0 ? 1 : 0];
    };
  net(rows, cols, low(0, 0, 1));
  net(fine ? 8 : 5, cols, high(0, 0, 1));
  // the cut through the steel
  for (const e of [-1, 1])
    net(2, cols, (i, j) => {
      const t = col(j),
        h = slit(t),
        y = SLIT.y + e * h,
        w = inwards(t),
        r = i * 0.5;
      return [
        at(t, y + e * (i ? 0 : 0.012), THICK * i),
        [w[0] * (0.55 - r), -e, w[2] * (0.55 - r)],
        t * wide,
        y,
        2,
        i,
      ];
    });
  // padding over the brow
  net(fine ? 7 : 4, cols, (i, j) => {
    const t = col(j),
      a = i * PI * 0.5,
      w = inwards(t),
      y = 1.02 + 0.32 * sin(a),
      k = 0.94 - 0.16 * sin(i * PI) - 0.2 * i;
    return [at(t, y, 0, k), [w[0] * 0.8, -0.5 + 0.4 * i, w[2] * 0.8], t * wide, y, 1];
  });
  net(2, cols, (i, j) => [at(col(j), 1.34, 0, 0.74 * (1 - i)), [0, -1, 0], col(j) * wide, 1.34 + i, 1]);
  // the rim, rolled round a wire
  const rim = (t, a) => [at(t, RIM + 0.02 + 0.045 * sin(a), 0.02 - 0.05 * cos(a)), [-sin(t) * cos(a), sin(a), wide * cos(t) * cos(a)], t * wide, RIM, 3]; // prettier-ignore
  net(fine ? 12 : 7, cols, (i, j) => rim(col(j), i * TAU));
  // and rivets, flat domes in rows
  const dome = (s, y, r = 0.02) => {
    const t = s / wide,
      w = inwards(t),
      l = Math.hypot(...w),
      f = w.map((v) => v / l),
      x = [f[2], 0, -f[0]];
    const c = at(t, y);
    net(fine ? 5 : 3, fine ? 14 : 8, (i, j) => {
      const a = j * TAU,
        b = i * PI * 0.5,
        u = cos(b) * cos(a),
        v = cos(b) * sin(a),
        z = sin(b);
      return [[c[0] + (x[0] * u + f[0] * z * 0.62) * r, c[1] + v * r, c[2] + (x[2] * u + f[2] * z * 0.62) * r], [x[0] * u + f[0] * z, v, x[2] * u + f[2] * z], s, y, 3]; // prettier-ignore
    });
  };
  for (let s = 0.12; s < 1.5 * wide; s += 0.24)
    for (const e of [-1, 1]) for (const y of [0.945, -0.735]) dome(e * s, y);
  for (const e of [-1, 1]) for (let y = -1.05; y < 0.3; y += 0.22) dome(e * 1.5 * wide, y);

  group('outside');
  // narrower towards the top, as a great helm is, and a little wider where it ends
  // nobody sees from there that it was made wider for a wide window
  const lean = 0.2,
    slender = min(wide, 1.22) / wide,
    slim = (y) => 1 - lean * ease((y + 0.2) / 1.5) + 0.05 * clip((-0.9 - y) / 0.3);
  const shaped = (f) => (i, j) => {
    const [p, w, ...r] = f(i, j),
      k = slim(p[1]);
    return [[p[0] * k * slender, p[1], p[2] * k], [w[0], 0.16, w[2]], ...r];
  };
  net(rows, cols, shaped(low(4, THICK, -1)));
  net(fine ? 8 : 5, cols, shaped(high(4, THICK, -1)));
  // a flat crown
  net(fine ? 10 : 6, cols, (i, j) => {
    const t = col(j),
      a = i * PI * 0.5,
      k = slim(1.3) * (1 - 0.1 * i - 0.9 * max(0, (i - 0.35) / 0.65) ** 2);
    return [[(wide + THICK) * slender * k * sin(t), 1.28 + 0.2 * sin(a), -(1 + THICK) * k * cos(t)], [sin(t) * cos(a), 0.15 + sin(a), -cos(t) * cos(a)], t * wide, 1.04 + 0.3 * i, 4, 1]; // prettier-ignore
  });
  group('');
  return { data: new Float32Array(data), index: new Uint32Array(index), groups };
}
