/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the sky, the haze over the town, the shadows of its roofs, and noise from one small tile.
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
uniform vec3 sunDir, sunCol, moonDir, moonCol, zenith, middle, horizon, glowCol;
uniform float thick, dayl;
vec3 sky(vec3 d) {
  float h = max(d.y, 0.0), s = max(0.0, dot(d, sunDir));
  float side = max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)));
  vec3 c = mix(mix(zenith, middle, exp(-h * 2.7)), horizon, exp(-h * 8.5));
  c += glowCol * exp(-h * 6.0) * pow(side, 7.0);
  c += sunCol * (pow(s, 10.0) * 0.035 + pow(s, 90.0) * 0.09 + pow(s, 900.0) * 0.3) * smoothstep(-0.05, 0.02, sunDir.y);
  c += moonCol * pow(max(0.0, dot(d, moonDir)), 60.0) * 0.08;
  return c;
}
// how much of a thing the dust and the smoke of the kitchens hide, and what colour they have. Less of them higher up
float veil(vec3 eye, vec3 p) {
  float high = max(0.0, 0.5 * (eye.y + p.y) - 8.0);
  return 1.0 - exp(-max(0.0, length(p - eye) - 6.0) * thick * exp(-high / 70.0));
}
vec3 air(vec3 eye, vec3 p) {
  vec3 q = p - eye;
  return sky(normalize(vec3(q.x, max(q.y, 0.03 * length(q.xz)), q.z)));
}
vec3 far(vec3 c, vec3 eye, vec3 p) { return mix(c, air(eye, p), veil(eye, p)); }
`;
// The town seen from above as a field of heights: whether the sun gets to a place past all the roofs, and how much sky it sees
export const SHADE = (steps) => `
uniform sampler2D ground;
uniform vec4 field; // where it begins, and one over how wide it is
const float HIGH = 48.0;
float roofs(vec2 p) { return texture(ground, (p - field.xy) * field.zw).r * HIGH; }
float shade(vec3 p, vec3 n, float start) {
  if (sunDir.y < -0.03) return 0.0;
  vec3 d = vec3(sunDir.x, max(sunDir.y, 0.035), sunDir.z), q = p + n * 0.42;
  float lit = 1.0, t = ${steps > 8 ? 'start * 0.6 + 0.3' : 'start * 0.05 + 0.46'};
  for (int i = 0; i < ${steps}; i++) {
    vec3 at = q + d * t;
    lit = min(lit, 0.62 + (at.y - roofs(at.xz)) / (0.06 * t + 0.34));
    t *= ${steps > 8 ? '1.5' : '2.2'};
  }
  return smoothstep(0.0, 1.0, lit);
}
float open(vec3 p, vec3 n) {
  float round1 = texture(ground, (p.xz + n.xz * 1.2 - field.xy) * field.zw).g * HIGH;
  return clamp(1.0 - (round1 - p.y - 1.2) / 9.0, 0.16, 1.0);
}
`;
// the light of the sky from above, the warm light from sunny walls and floors from below
export const LIGHT = `
vec3 around(vec3 n) {
  vec3 up = zenith * 0.55 + middle * 0.6, low = (horizon * 0.42 + sunCol * 0.045) * vec3(1.0, 0.8, 0.62);
  vec3 west = horizon * 0.8 + glowCol * 0.32;
  return mix(low, up, 0.5 + 0.5 * n.y) * 0.85 + west * max(0.0, 0.25 + 0.75 * dot(n, normalize(vec3(sunDir.x, 0.12, sunDir.z)))) * 0.5 + moonCol * max(0.0, dot(n, moonDir)) * 0.8;
}
`;
// What a shader gives out. With several passes: the light itself. With only one: the finished picture.
export const DONE = `
vec3 film(vec3 c) {
  c = max(c, 0.0);
  // a strong colour that is very bright pales, as on film
  float strong = max(c.r, max(c.g, c.b));
  c = mix(c, vec3(dot(c, vec3(0.34, 0.45, 0.21))), 0.03 + 0.11 * strong / (strong + 1.5));
  c = c * (2.35 * c + 0.05) / (c * (2.2 * c + 0.62) + 0.13);
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  c = max(vec3(0.0), mix(vec3(l), c, 1.18));
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;
export const out = (fine) => `${DONE}
uniform float bright;
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(c * bright * a, a)' : 'vec4(film(c * bright) * a, a)'}; }
`;
