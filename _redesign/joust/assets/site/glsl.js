/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share: the sky and the sun over the field, the shadows it throws, the haze, and noise from one tile.
//
// The field: 1 is a metre, y is up. The lists run along z, and whoever is inside the helmet rides towards -z with the
// barrier on his left.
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
// smooth hills from -1 to 1, that repeat after so many steps
float hills(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(normalize(hash2(mod(i + o, round)) * 2.0 - 1.0 + 1e-4), f - o)
  float r = mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
  #undef G
  return r * 1.42;
}
`;
// The day outside. sun: the way to it. haze: how thick the air is, for each metre
export const SKY = `
uniform vec3 sun, sunCol, skyLow, skyHigh, earth;
uniform float haze;
vec3 sky(vec3 d) {
  float s = max(dot(d, sun), 0.0), s4 = s * s * s * s;
  return mix(skyLow, skyHigh, 1.0 - exp(-max(d.y, 0.0) * 3.4)) + sunCol * (0.035 * s4 + 0.1 * s4 * s4 * s4 * s4);
}
vec3 far(vec3 c, vec3 d, float away) {
  return mix(sky(normalize(vec3(d.x, 0.03, d.z))), c, exp(-away * haze));
}
`;
// how much sun gets to a place: 0 behind something, 1 in the open. The card compares and smooths, see shade.js
export const SHADE = (fine) => `
uniform mediump sampler2DShadow dark;
uniform vec4 sunRows[3];
float shaded(vec3 p) {
  vec4 a = vec4(p, 1.0);
  vec3 c = vec3(dot(sunRows[0], a), dot(sunRows[1], a), dot(sunRows[2], a)) * 0.5 + 0.5;
  vec2 e = smoothstep(0.5, 0.46, abs(c.xy - 0.5));
  ${
    fine
      ? `float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283, sum = 0.0;
  for (int i = 0; i < 6; i++) {
    float a1 = turn + float(i) * 2.4, r = sqrt((float(i) + 0.5) / 6.0) * 0.0011;
    sum += texture(dark, vec3(c.xy + vec2(cos(a1), sin(a1)) * r, c.z - 0.0012));
  }
  return mix(1.0, sum / 6.0, e.x * e.y);`
      : 'return mix(1.0, texture(dark, vec3(c.xy, c.z - 0.003)), e.x * e.y);'
  }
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
// `away` is how far the thing is: at the full level the picture keeps with its light how blurred the lens sees it
export const out = (fine) => `${DONE}
uniform float bright;
${
  fine
    ? `uniform vec2 lens; // what is sharp, and how large a point becomes that is endlessly far away
float blur(float z) { return clamp((z - lens.x) / z, -1.6, 1.0) * lens.y; }
vec4 give(vec3 c, float away) { return vec4(c * bright, blur(away)); }
vec4 shine(vec3 c) { return vec4(c * bright, 0.0); }`
    : `vec4 give(vec3 c, float away) { return vec4(film(c * bright), 1.0); }
vec4 shine(vec3 c) { return vec4(film(c * bright), 0.0); }`
}
`;
export const ONLY = `${FRAG}
out vec4 o;
void main() { o = vec4(1.0); }`;
