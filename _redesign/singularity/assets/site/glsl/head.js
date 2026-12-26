/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader here begins with: chance, and the colour of things that glow.
export const VERT = `#version 300 es
in vec2 p;
out vec2 uv;
void main() {
  uv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}`;

export const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp samplerCube;
precision highp sampler2DArray;
const float PI = 3.14159265, TAU = 6.2831853;
float h11(float p) {
  p = fract(p * .1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float h21(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * .1031);
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}
vec3 h33(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
vec3 planck(float T) {
  return vec3(12.0, 20.0, 46.0) / (exp(14.388 / (vec3(.61, .55, .465) * T * .001)) - 1.);
}
vec3 heat(float T) {
  vec3 c = planck(T) / planck(6300.);
  return c / max(dot(c, vec3(.3, .59, .11)), 1e-5);
}
`;
