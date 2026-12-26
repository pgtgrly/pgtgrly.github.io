/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every picture of the piano starts with: the camera, some noise, the room as metal sees it, and three layers of light.
// The piano. One camera: the eye is 24 white keys in front of the paper, so the paper stays flat to the page and everything
// nearer or further falls into true perspective. Light is kept in three layers (room and inner lamp, left candle, right candle),
// so the flames can flicker without anything being drawn again.
export const VERT = `#version 300 es
in vec2 p;
uniform vec4 uBox;
out vec2 uv;
void main() {
  vec2 q = mix(uBox.xy, uBox.zw, p * .5 + .5);
  uv = q;
  gl_Position = vec4(q * 2. - 1., 0., 1.);
}`;

export const HEAD = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
uniform vec2 uR;
uniform float uDpr, uU, uEye, uPh, uT, uYl, uHp;
uniform vec3 uC0, uC1;
uniform sampler2D tE, tN;
const float D = 24., PI = 3.14159265;
#define sat(x) clamp(x,0.,1.)
float h11(float p) {
  p = fract(p * .1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float ns(vec2 p) {
  return texture(tN, p / 64.).x;
}
float fb(vec2 p) {
  return ns(p) * .5 + ns(p * 2.03 + 7.1) * .25 + ns(p * 4.1 + 3.7) * .125 + ns(p * 8.3 + 1.3) * .0625 + .03;
}
mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
vec3 envS(vec3 d, float r) {
  return textureLod(tE, vec2(atan(d.x, d.z) * .159155 + .5, asin(clamp(d.y, -1., 1.)) * .31831 + .5),
    r * 7.).rgb;
}
vec3 ray(vec2 px) {
  return normalize(vec3((px.x - uR.x * .5) / uU, (uEye - px.y) / uU, -D));
}`;

export const BRASS_ = `const vec3 BRASS = vec3(.93, .66, .29);`;

export const LIGHT = `layout(location = 0) out vec4 oA;
layout(location = 1) out vec4 oL;
layout(location = 2) out vec4 oR;
struct Mat {
  vec3 a;
  float r;
  float m;
  float k;
}; // colour, roughness, metal, lacquer on top
const float LF = 34., LI = 62.;
float glint(vec3 P, vec3 R, vec3 C, float r) {
  vec3 v = C - P;
  float t = dot(v, R);
  if (t < 0.) return 0.;
  vec3 q = P + R * t - C;
  float s = r * r * r * t * t * .8, a = .012 + s, b = .10 + s;
  return exp(-(q.x * q.x + q.z * q.z * .6) / a * .5 - q.y * q.y / b * .5) * sqrt(.0012 / (a * b));
}
void lit(vec3 P, vec3 N, vec3 rd, Mat m, float ao, float s0, float s1) {
  vec3 R = reflect(rd, N);
  float nv = sat(-dot(N, rd));
  vec3 F0 = mix(vec3(.04), m.a, m.m), F = F0 + (1. - F0) * pow(1. - nv, 5.) * (1. - m.r);
  float so = sat(ao * 1.3 + .1 * ao);
  vec3 df = m.a * (1. - m.m);
  float kF = (.055 + .95 * pow(1. - nv, 5.)) * m.k;
  oA = vec4((df * (envS(N, .86) + vec3(.070, .050, .036)) * ao + envS(R, m.r) * F * so) * (1. - kF)
    + envS(R, .03) * kF * so, 1.);
  for (int i = 0; i < 2; i++) {
    vec3 C = i == 0 ? uC0 : uC1, v = C - P;
    float d2 = dot(v, v);
    vec3 L = v / sqrt(d2);
    float nl = sat(dot(N, L) * .97 + .03), s = i == 0 ? s0 : s1;
    vec3 c = (df * nl * LI / (d2 + 14.) + F * glint(P, R, C, m.r) * LF * step(0., dot(N, L) + .2)) * (1. - kF)
      * s + kF * glint(P, R, C, .05) * LF * s;
    if (i == 0) oL = vec4(c, 1.);
    else oR = vec4(c, 1.);
  }
}
Mat wood(vec2 q, vec3 dark, vec3 light) {
  float g = fb(vec2(q.x * 7. + fb(q * vec2(.6, .16)) * 5., q.y * .30)), f = ns(vec2(q.x * 90., q.y * 1.6));
  vec3 a = mix(dark, light, smoothstep(.25, .75, g)) * (.78 + .4 * f);
  return Mat(a, .42, 0., 1.);
} ${BRASS_}`;
