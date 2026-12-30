/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the light of the hour, the glass roof over the tray, and how a picture is finished.
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float over; // -1: what is seen in the ink
vec4 seen(vec3 p) {
  vec4 q = vec4(p.x, p.y * over, p.z, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}
`;
export const NOISE = `
float hash1(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash1(i), hash1(i + vec2(1, 0)), f.x), mix(hash1(i + vec2(0, 1)), hash1(i + 1.0), f.x), f.y);
}
`;
// The roof is a flat field of panes ROOF high, without an end. Behind it is the sky of the hour
export const ROOF = 3.4;
export const SKY = `
uniform vec3 sunDir, sunCol, zenith, horizon, bars;
uniform float night, time;
${NOISE}
vec3 sky(vec3 d) {
  float h = max(d.y, 0.0), s = max(0.0, dot(d, sunDir));
  vec3 c = mix(horizon, zenith, pow(h, 0.55));
  // slow clouds
  vec2 q = d.xz / (h + 0.25);
  float cloud = soft(q * 1.7 + time * 0.02) * 0.6 + soft(q * 4.1 - time * 0.03) * 0.4;
  c = mix(c, horizon * 1.15 + sunCol * 0.05, smoothstep(0.45, 0.85, cloud) * 0.6 * (1.0 - night));
  // stars, by night
  vec2 g = d.xz / (h + 0.12) * 26.0;
  float star = hash1(floor(g)), near1 = length(fract(g) - 0.5 - 0.3 * (vec2(star, fract(star * 57.0)) - 0.5));
  c += night * vec3(0.8, 0.9, 1.0) * step(0.86, star) * smoothstep(0.16, 0.02, near1) * (0.4 + 2.2 * fract(star * 91.0)) * smoothstep(0.05, 0.3, h);
  c += sunCol * (pow(s, 5.0) * 0.1 * (1.0 - 0.6 * night) + pow(s, 60.0) * 0.6 + pow(s, 1200.0) * 9.0 + night * smoothstep(0.9986, 0.9992, s) * 3.5);
  return c;
}
float hazed(float far) { return 1.0 - exp(-pow(far * 0.045, 1.7)); }
vec3 mist(vec3 d) {
  return horizon * 1.1 + sunCol * 0.12 * (1.0 - 0.9 * night) * pow(max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-4))), 6.0);
}
// the long walls: high windows with round tops
const float WALL = 6.4;
vec3 wall(vec3 p, vec3 d, float t, float wide) {
  vec2 q = vec2(p.z + d.z * t, p.y + d.y * t);
  float blur = 0.015 + t * wide * 1.5, x = (fract(q.x / 2.2) - 0.5) * 2.2;
  float top = 2.0, r = q.y > top ? length(vec2(x, q.y - top)) : abs(x);
  float hole = smoothstep(0.82 + blur, 0.82 - blur, r) * smoothstep(0.25 - blur, 0.25 + blur, q.y);
  float bar = max(smoothstep(0.03 + blur, 0.03 - blur, abs(abs(x) - 0.27)), smoothstep(0.03 + blur, 0.03 - blur, abs(fract(q.y / 0.62) - 0.5) * 0.62));
  vec3 plaster = (mix(horizon, zenith, 0.4) * 0.34 + sunCol * 0.05) * vec3(0.95, 0.86, 0.74) * (0.6 + 0.4 * smoothstep(-1.0, 3.0, q.y));
  vec3 light = horizon * 1.15 + sunCol * 0.10 * (1.0 - night) * (0.7 + 0.6 * soft(q * vec2(0.8, 1.4)));
  return mix(plaster, mix(light, bars * 1.6, bar * 0.8 / (1.0 + blur * 4.0)), hole);
}
// what is seen from p in the direction d, when d goes up: panes, bars, and haze far away. wide: how far one dot reaches
vec3 roof(vec3 p, vec3 d, float wide) {
  float up = max(d.y, 0.001), far = (${ROOF.toFixed(1)} - p.y) / up;
  float side = (WALL * sign(d.x + 1e-6) - p.x) / (abs(d.x) < 1e-5 ? 1e-5 : d.x);
  if (side < far) return mix(wall(p, d, side, wide), mist(d), hazed(side));
  vec2 q = p.xz + d.xz * far;
  vec3 c = sky(d);
  float blur = 0.012 + far * wide / max(up, 0.08);
  vec2 g = abs(fract(vec2(q.x / 1.3 + 0.5, q.y / 0.9)) - 0.5) * vec2(1.3, 0.9);
  vec2 e = smoothstep(vec2(0.05, 0.03) + blur, vec2(0.05, 0.03) - blur, 0.5 * vec2(1.3, 0.9) - g);
  // every fifth bar is a beam
  float beam = abs(fract(q.y / 4.5) - 0.5) * 4.5;
  float solid = max(max(e.x, e.y), smoothstep(0.13 + blur, 0.13 - blur, 2.25 - beam));
  solid *= 1.0 / (1.0 + blur * 3.0);
  return mix(mix(c, bars, solid * 0.9), mist(d), hazed(far));
}
// the shadows of the bars on the ink: how much of the sun arrives there
float sunny(vec3 p) {
  vec2 q = p.xz + sunDir.xz / max(sunDir.y, 0.12) * (${ROOF.toFixed(1)} - p.y);
  vec2 g = abs(fract(vec2(q.x / 1.3 + 0.5, q.y / 0.9)) - 0.5) * vec2(1.3, 0.9);
  float s = 0.045;
  vec2 e = smoothstep(vec2(0.05 + s, 0.03 + s), vec2(0.05 - s, 0.03 - s), 0.5 * vec2(1.3, 0.9) - g);
  float beam = abs(fract(q.y / 4.5) - 0.5) * 4.5;
  float cloud = 0.8 + 0.4 * soft(q * 0.35 + time * 0.07);
  return (1.0 - 0.75 * max(e.x, e.y)) * (1.0 - 0.9 * smoothstep(0.2, 0.08, 2.25 - beam)) * cloud;
}
`;
// What a shader gives out. With several passes: the light itself. With only one: the finished picture.
export const DONE = `
vec3 film(vec3 c) {
  c = max(c, 0.0);
  // keeps the inks pure: only what is brighter than paper is held back
  float m = max(c.r, max(c.g, c.b));
  c *= m > 0.72 ? (0.72 + 0.34 * (1.0 - exp(-(m - 0.72) / 0.34))) / m : 1.0;
  c = mix(c, vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), smoothstep(1.4, 6.0, m) * 0.7);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;
export const out = (fine) => `${DONE}
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(c * a, a)' : 'vec4(film(c) * a, a)'}; }
`;
