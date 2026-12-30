/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the sky, the haze, and noise that is read from one small tile.
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float over; // -1: what is seen in the water, painted upside down in the same picture
vec4 seen(vec3 p) {
  vec4 q = vec4(p, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q) * over, dot(rows[2], q), dot(rows[3], q));
}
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
// the light of the hour. sunDir may stand below the horizon, then only its glow is left
export const SKY = `
uniform vec3 sunDir, sunCol, moonDir, moonCol, zenith, horizon, glowCol;
uniform float thick;
vec3 sky(vec3 d, float level1) {
  float h = max(d.y, 0.0), s = max(0.0, dot(d, sunDir)),
    low = exp(-h * 4.6), side = level1 * max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)));
  vec3 c = mix(zenith, horizon, low);
  // by day it stays close to the sun
  float day = smoothstep(0.0, 0.08, sunDir.y);
  c += glowCol * exp(-h * 7.5) * mix(0.16 + 0.84 * pow(side, 5.0), 0.05 + 0.95 * pow(side, 70.0), day);
  c += sunCol * (pow(s, 9.0) * 0.07 + pow(s, 90.0) * 0.16);
  float m = max(0.0, dot(d, moonDir));
  c += moonCol * (pow(m, 40.0) * 0.05 + pow(m, 700.0) * 0.22);
  return c;
}
vec3 sky(vec3 d) { return sky(d, 1.0); }
// how much of a thing the air between hides, and what colour that air has. Less air higher up
float veil(vec3 eye, vec3 p) {
  return 1.0 - exp(-length(p - eye) * thick * exp(-max(0.0, min(eye.y, p.y)) / 90.0));
}
vec3 air(vec3 eye, vec3 p) {
  vec3 q = normalize(p - eye);
  return sky(normalize(vec3(q.x, max(q.y, 0.02), q.z)), length(q.xz));
}
vec3 far(vec3 c, vec3 eye, vec3 p) {
  return mix(c, air(eye, p), veil(eye, p));
}
`;
// What a shader gives out. With several passes: the light itself. With only one: the finished picture.
export const DONE = `
vec3 film(vec3 c) {
  c = max(c, 0.0);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;
export const out = (fine) => `${DONE}
uniform float bright;
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(c * bright * a, a)' : 'vec4(film(c * bright) * a, a)'}; }
`;
