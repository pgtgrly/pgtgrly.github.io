/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share. Metres, y is up, the chair ride stands at 0, 0. North is -z, the sun went down in the west.
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float over; // -1: what the puddles mirror, drawn upside down in the same picture
vec4 seen(vec3 p) {
  vec4 q = vec4(p.x, p.y * over, p.z, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}
`;
// Whatever moves hangs on a joint: three dots in a row of a small picture. A turn, a place and a size, and a colour
export const JOINT = `
uniform sampler2D poses;
uniform float first, parts;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 joint(float at, int k) { int i = int(first + float(gl_InstanceID) * parts + at + 0.5); return texelFetch(poses, ivec2(k + 3 * (i & 63), i >> 6), 0); }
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
// smooth hills from -1 to 1. With round above 0 it repeats after so many steps
float hills(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(normalize(hash2(round > 0.0 ? mod(i + o, round) : i + o) * 2.0 - 1.0 + 1e-4), f - o)
  float r = mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
  #undef G
  return r * 1.42;
}
`;
// The evening: what the sky gives, and the air between here and there
export const SKY = `
uniform vec3 zenith, horizon, west, westDir, air;
uniform float thick;
vec3 sky(vec3 d) {
  float up = max(0.0, d.y), w = max(0.0, dot(d, westDir));
  vec3 c = mix(horizon, zenith, 1.0 - exp(-up * 3.4));
  return c + west * (w * w * w * 0.5 + pow(w, 14.0)) * exp(-up * 5.0);
}
// what lies between: haze that takes the colour of the sky behind it, and the light of the fair low over the ground
vec3 far(vec3 c, vec3 p, vec3 o) {
  vec3 d = p - o;
  float l = length(d), k = 1.0 - exp(-l * thick);
  float w = max(0.0, dot(d / l, westDir));
  return mix(c, air + west * 0.35 * w * w * w, k);
}
`;
// The light of the fair. Some 2000 lamps are added up on one small map of the ground, when the page is made. From its slope
// one knows where the light comes from. Five large lamps are worked out one by one, for what stands near them
export const LAMPS = 5;
export const SHINE = `
uniform sampler2D glow;
uniform float power;
uniform vec4 big[${LAMPS * 2}]; // where, and how far it reaches | colour
uniform vec4 rings[8]; // each pull of the brake paints one ring of lamps
const float WIDE = 150.0;
vec3 ring(vec2 q) {
  float r = length(q) / 5.5;
  vec4 a = rings[int(min(7.0, r))];
  return mix(vec3(1.0), a.rgb, a.a);
}
vec4 pool(vec2 q) { return texture(glow, q / WIDE + 0.5); }
vec3 shine(vec3 p, vec3 n) {
  vec4 c = pool(p.xz);
  float a = pool(p.xz + vec2(1.6, 0.0)).g, b = pool(p.xz + vec2(0.0, 1.6)).g;
  vec3 to = normalize(vec3(a - c.g, (c.g + 0.02) * clamp((4.6 - p.y) * 0.13, -0.5, 0.55), b - c.g) + 1e-5);
  float wrap = max(0.0, dot(n, to) * 0.62 + 0.38);
  vec3 sum = c.rgb * ring(p.xz) * power * exp(-max(0.0, p.y - 4.5) * 0.2) * wrap * 1.5;
  for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = big[i * 2].xyz - p;
    float d = dot(l, l), k = big[i * 2].w;
    sum += big[i * 2 + 1].rgb * max(0.0, dot(n, l) / sqrt(d) * 0.8 + 0.2) * k * k / (k * k + d);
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
