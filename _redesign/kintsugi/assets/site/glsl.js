/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the room and its two lights, the shape of the plate, turning, and noise from one small tile.
//
// The room: 1 is 1.3 mm. The floor is y = 0, the bench stands towards -z, the window takes up the wall at +z.
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float over; // -1: what the floor mirrors, drawn upside down in the same picture
vec4 seen(vec3 p) {
  vec4 q = vec4(p, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q) * over, dot(rows[2], q), dot(rows[3], q));
}
`;
export const TURN = `
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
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
// The plate, thrown on a wheel: a flat well, a step up, and a wide rim. x: how high the glaze is, y: how steep, z: how thick
export const DISH = `
vec3 dish(float r) {
  float t = clamp((r - 58.0) / 16.0, 0.0, 1.0), m = max(r - 64.0, 0.0);
  return vec3(2e-4 * r * r + 8.0 * t * t * (3.0 - 2.0 * t) + 0.0055 * m * m, 4e-4 * r + 3.0 * t * (1.0 - t) + 0.011 * m, 5.4 - 0.022 * r);
}
`;
export const dish = (r) => {
  const t = Math.min(1, Math.max(0, (r - 58) / 16)),
    m = Math.max(0, r - 64);
  return [
    2e-4 * r * r + 8 * t * t * (3 - 2 * t) + 0.0055 * m * m,
    4e-4 * r + 3 * t * (1 - t) + 0.011 * m,
    5.4 - 0.022 * r,
  ];
};

// The room as it is seen from its middle, kept on one square: what the lamp lights in it (rgb) and how much window (a)
export const ROOM = `
const vec3 LOW = vec3(-1500.0, 0.0, -1300.0), TOP = vec3(1500.0, 1900.0, 1500.0), MID = vec3(0.0, 150.0, 0.0);
vec2 fold(vec3 d) {
  vec3 p = d / (abs(d.x) + abs(d.y) + abs(d.z));
  vec2 s = vec2(p.x < 0.0 ? -1.0 : 1.0, p.z < 0.0 ? -1.0 : 1.0);
  return (p.y >= 0.0 ? p.xz : (1.0 - abs(p.zx)) * s) * 0.5 + 0.5;
}
vec3 unfold(vec2 v) {
  vec2 q = v * 2.0 - 1.0;
  vec3 d = vec3(q.x, 1.0 - abs(q.x) - abs(q.y), q.y);
  if (d.y < 0.0) d.xz = (1.0 - abs(d.zx)) * vec2(d.x < 0.0 ? -1.0 : 1.0, d.z < 0.0 ? -1.0 : 1.0);
  return normalize(d);
}
`;
export const AROUND = `${ROOM}
uniform sampler2D around;
uniform vec3 lamp, lampCol, skyLow, skyHigh, bounce;
uniform float lampSize, glare;
float pow5(float x) { float y = x * x; return y * y * x; }
vec3 sky(float up) { return mix(skyLow, skyHigh, smoothstep(0.0, 0.72, up)); }
// what is seen from o in the direction d. soft: 0 sharp, 7 only its mean light
vec3 room(vec3 o, vec3 d, float soft) {
  vec3 far = max((LOW - o) / d, (TOP - o) / d);
  vec3 to = o + d * min(far.x, min(far.y, far.z)) - MID;
  vec4 c = textureLod(around, fold(normalize(to)), soft);
  return c.rgb * c.rgb * (lampCol + bounce) + c.a * sky(normalize(to).y);
}
// the same in a glaze. Next to a white one a window is far brighter than a picture can show
vec3 mirror(vec3 o, vec3 d, float soft) {
  vec3 far = max((LOW - o) / d, (TOP - o) / d);
  vec3 to = o + d * min(far.x, min(far.y, far.z)) - MID;
  vec4 c = textureLod(around, fold(normalize(to)), soft);
  return c.rgb * c.rgb * (lampCol + bounce) + c.a * c.a * 12.0 * sky(normalize(to).y);
}
// the lamp itself, a globe, mirrored in something. rough: how blurred its edge is
vec3 lampSeen(vec3 p, vec3 d, float rough) {
  vec3 l = lamp - p;
  float far = length(l), size = lampSize / far, off = length(cross(d, l / far)) * step(0.0, dot(d, l));
  float w = size * 0.12 + rough;
  return lampCol * glare * (1.0 - smoothstep(size - w * 0.5, size + w, off)) * step(0.001, dot(d, l)) * size * size / ((size + rough) * (size + rough));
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
