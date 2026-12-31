/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share. One unit is about a metre, y is up, the crater is over 0, 0 and the sea is at height 0. North is
// -z. Four things give light: the lava on the ground (one small map holds how strong it is, and where it comes from), the
// fountain at the top, the lightning, and later the sun.
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
uniform vec3 eye;
vec4 seen(vec3 p) {
  vec4 q = vec4(p, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}
`;
// Whatever moves by itself hangs on a joint: three dots in a row of a small picture. A turn, a place and a size, a colour
export const JOINT = `
uniform sampler2D poses;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 joint(float at, int k) { int i = int(at + 0.5); return texelFetch(poses, ivec2(k + 3 * (i & 63), i >> 6), 0); }
`;
export const NOISE = `
vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float hash1(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
// smooth hills from -1 to 1 that repeat after so many steps
float hills(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(normalize(hash2(mod(i + o, round)) * 2.0 - 1.0 + 1e-4), f - o)
  float r = mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
  #undef G
  return r * 1.42;
}
`;
// the sky, and the air between here and there
export const SKY = `
uniform vec3 zenith, horizon, sunDir, sunCol, air;
uniform float thick, white; // how much air in a metre, and how much steam is in it
uniform vec4 blaze; // the fountain at the top: where, and how strong
uniform vec4 bolt; // lightning
vec3 sky(vec3 d) {
  vec3 c = mix(horizon, zenith, 1.0 - exp(-max(0.0, d.y) * 3.2));
  float s = max(0.0, dot(d, sunDir));
  return c + sunCol * (0.10 * s * s * s * s + 0.24 * pow(s, 40.0)) * exp(-max(0.0, d.y) * 3.0);
}
vec3 far(vec3 c, vec3 p, vec3 o) {
  vec3 d = p - o;
  float l = length(d), k = 1.0 - exp(-l * thick);
  float s = max(0.0, dot(d / l, sunDir));
  c = mix(c, air + sunCol * 0.10 * s * s * s, k);
  return mix(c, vec3(0.93, 0.95, 0.97) * (0.62 + 0.38 * smoothstep(-0.7, 0.6, d.y / l)), 1.0 - exp(-white * (0.35 + l * 0.03)));
}
`;
// Hot stone gives light by itself: from a dark red to nearly white
export const HOT = `
vec3 hotness(float t) {
  t = max(t, 0.0);
  float t2 = t * t;
  return vec3(2.9 * t * (0.25 + 0.75 * t), 1.75 * t2 * t, 0.62 * t2 * t2 * t2);
}
const vec3 FIRE = vec3(1.0, 0.27, 0.035);
`;
export const LAMPS = 3;
export const WIDE = 340,
  MIDDLE = [20, 130]; // the map of the light covers this square of the ground
export const SHINE = `
uniform sampler2D glow;
uniform float fire, fine1;
uniform vec4 lamp[${LAMPS * 2}]; // where, and how far it reaches | colour
// what the stone at p gets from the lava around it. n may be bent, so that rough stone catches it on one side
vec3 shine(vec3 p, vec3 n) {
  vec4 g = texture(glow, (p.xz - vec2(${MIDDLE.map((v) => v.toFixed(1)).join(', ')})) / ${WIDE.toFixed(1)} + 0.5);
  vec2 way = g.gb * 2.0 - 1.0;
  float up = p.y - g.a * 128.0, much = g.r * g.r * 3.2;
  vec3 to = normalize(vec3(way.x, clamp(-up * 0.07, -0.8, 0.25), way.y) + 1e-4);
  float s = much * exp(-max(0.0, up) * 0.042) * (0.30 + 0.70 * max(0.0, dot(n, to)) + 0.25 * max(0.0, -n.y));
  vec3 sum = FIRE * s * fire;
  vec3 l = blaze.xyz - p;
  float d = dot(l, l);
  sum += vec3(1.0, 0.33, 0.055) * blaze.w * max(0.0, dot(n, l) / sqrt(d) * 0.75 + 0.25) * 2600.0 / (700.0 + d);
  l = bolt.xyz - p;
  d = dot(l, l);
  sum += vec3(0.62, 0.72, 1.0) * bolt.w * max(0.0, dot(n, l) / sqrt(d) * 0.8 + 0.2) * 16000.0 / (9000.0 + d);
  for (int i = 0; i < ${LAMPS}; i++) {
    l = lamp[i * 2].xyz - p;
    d = dot(l, l);
    float k = lamp[i * 2].w;
    sum += lamp[i * 2 + 1].rgb * max(0.0, dot(n, l) / sqrt(d) * 0.8 + 0.2) * k * k / (k * k + d);
  }
  return sum;
}
`;
// What a shader gives out. With several passes: the light itself. With only one: the finished picture.
export const DONE = `
vec3 film(vec3 c) {
  c = max(c, 0.0);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  // to the power of 1 / 2.2, never more than half a step beside it, and far cheaper
  c = sqrt(min(c, 1.0));
  return c * (0.303 + 0.9175 * c) / (0.2205 + c);
}
`;
export const out = (fine) => `${DONE}
uniform float bright;
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(c * bright * a, a)' : 'vec4(film(c * bright) * a, a)'}; }
`;
