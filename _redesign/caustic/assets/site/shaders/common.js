/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader here starts with: a rectangle, noise, the way the eye looks and the way the lamplight falls, and the room that glass mirrors.
export const VERT = `#version 300 es
in vec2 p;
out vec2 uv;
uniform vec4 uBox;
void main() {
  uv = p * .5 + .5;
  gl_Position = vec4(mix(uBox.xy, uBox.zw, uv) * 2. - 1., 0., 1.);
}`;
export const NOISE = `uniform sampler2D tN;
float ns(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3. - 2. * f);
  ivec2 a = ivec2(i)&63, b = (a + 1)&63;
  return mix(mix(texelFetch(tN, a, 0).r, texelFetch(tN, ivec2(b.x, a.y), 0).r, f.x),
    mix(texelFetch(tN, ivec2(a.x, b.y), 0).r, texelFetch(tN, b, 0).r, f.x), f.y);
}
float fb(vec2 p) {
  float a = .5, s = 0.;
  for (int i = 0; i < 4; i++) {
    s += a * ns(p);
    p = mat2(1.62, 1.18, -1.18, 1.62) * p + 7.3;
    a *= .5;
  }
  return s / .9375;
}
float h1(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float sat(float x) {
  return clamp(x, 0., 1.);
}`;
export const HEAD = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
${NOISE}`;
// SE, CE: how high the eye stands over the table. LL: the way the lamplight travels
export const VIEW = `const float SE = .76, CE = .65;
const vec3 LL = normalize(vec3(.16, 1., -.80));`;
// what the glasses mirror: a dark room, a warm lamp behind them, one tall window
export const ROOM = `vec3 room(vec3 d) {
  vec3 l = -LL;
  float a = dot(d, l);
  vec3 c = mix(vec3(.022, .013, .009), vec3(.060, .034, .020), sat(d.z * .6 + .4));
  c += vec3(1., .60, .26) * (26. * smoothstep(.985, .993, a) + 1.5 * pow(sat(a), 28.) + .22 * pow(sat(a), 5.));
  vec2 w = vec2(d.x / max(.05, -d.y), d.z / max(.05, -d.y));
  float e = step(d.y, -.05);
  c += e * vec3(.62, .74, 1.) * .55 * smoothstep(.03, .0, abs(w.x + 1.05) - .24)
    * smoothstep(.03, .0, abs(w.y - .95) - .62) * step(.02, abs(w.x + 1.05))
    * step(.025, abs(fract(w.y * 1.4) - .5) * .7);
  c += vec3(1., .72, .46) * .30 * smoothstep(.10, .0, abs(d.x - .78)) * smoothstep(-.1, .5, d.z)
    * smoothstep(1., .6, d.z);
  return c;
}`;
