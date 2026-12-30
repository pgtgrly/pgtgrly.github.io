/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the colours of hot iron, and the light it throws.
//
// The iron is the only lamp. light.js draws what glows, small, and blurs it: `tight`, `mid` and `wide` are that picture in
// three strengths of blur, and `way` says in which direction it gets brighter. So any place in the hall knows from where and
// how much light it gets, and it costs four looks at small pictures.
export const VERT = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec4 rows[4];
vec4 seen(vec3 p) {
  vec4 q = vec4(p, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}
`;
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const HOT = `
// what iron of this heat shines: 1 is as it comes out of the furnace, 0.3 the last red, below that it is dark
vec3 hot(float t) {
  return vec3(9.0, 6.0, 2.9) * exp(-vec3(1.5, 3.1, 5.9) * (1.0 / max(t, 0.06) - 1.0));
}
// and what of it falls on other things: the eye gets used to the brightest thing, so its light looks orange
const vec3 WARM = vec3(1.0, 0.5, 0.17);
`;
export const LIGHT = `
uniform sampler2D tight, mid, wide, way, room;
uniform vec4 area;  // the part of the page the light is known for: left, low, 1 / width, 1 / height
uniform vec3 cold;  // the little that is there without any iron: night, through the windows in the roof
uniform vec2 scale; // for a card that can't keep light brighter than white: how much 1 stands for, and where 0 is
uniform vec3 eye;
vec2 spot(vec2 p) { return (p - area.xy) * area.zw; }
// what shines through the smoke between here and the eye
vec3 air(vec2 at) {
  vec2 s = spot(at);
  return (texture(tight, s).rgb * 0.085 + texture(mid, s).rgb * 0.08 + texture(wide, s).rgb * 0.05) * scale.x;
}
// light on something at p that looks towards n. deep: how far it is from the iron, in front or behind
vec3 lit(vec3 p, vec3 n, float deep, float size) {
  vec2 s = spot(p.xy);
  vec4 d = texture(way, s) * (1.0 + scale.y) - scale.y;
  float off = abs(deep) / size, k = exp(-off * (deep < -20.0 * size ? 0.011 : 0.045)), back = deep < 0.0 ? 1.0 : -1.0;
  vec3 one = normalize(vec3(d.xy * 2.2, back * min(0.35 + off * 0.02, 1.6))), two = normalize(vec3(d.zw * 2.2, back * min(0.3 + off * 0.012, 2.2)));
  vec3 near = texture(mid, s).rgb * scale.x * k, far = texture(wide, s).rgb * scale.x * (0.75 + 0.25 * k);
  return near * (max(dot(n, one), 0.0) + 0.05) * 1.1 + far * (max(dot(n, two), 0.0) + 0.1) * 1.5;
}
// what the walls of the hall give back of all the light in the window. It comes from everywhere, a little more from where the iron is
vec3 back1(vec3 p, vec3 n) {
  vec2 s = spot(p.xy), e = vec2(0.09, 0.0);
  vec3 a = texture(room, s + e.xy).rgb, b = texture(room, s - e.xy).rgb, c = texture(room, s + e.yx).rgb, d = texture(room, s - e.yx).rgb;
  vec2 g = vec2(a.r - b.r, c.r - d.r);
  return (a + b + c + d) * 0.25 * scale.x * (0.62 + 0.55 * dot(n.xy, g / (length(g) + 0.02)) + 0.12 * n.y);
}
`;
// What a shader gives out: with a film (film.js) nearly the light itself, without one the finished picture.
export const DONE = `
vec3 film(vec3 c) {
  c = 1.0 - exp(-max(c, 0.0));
  return pow(c, vec3(0.4545));
}
`;
export const out = (fine) =>
  `${DONE}
uniform float bright;
vec4 give(vec3 c, float a) { return ${fine ? 'vec4((1.0 - exp(-max(c, 0.0) * bright)) * a, a)' : 'vec4(film(c * bright) * a, a)'}; }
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
`;
