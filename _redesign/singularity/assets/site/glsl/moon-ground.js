/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground of the moon: its hills, the word that is cut into it, and who has walked there.
import { SPAN } from './moon-bake.js';

export const GROUND = `
vec4 cell(int i, int k) {
  return texelFetch(uBits, ivec2(k, i), 0);
}
void at(float t, out vec3 x, out vec3 v) {
  float f = clamp(t / DS, 0., float(NS) - .001);
  int i = int(f);
  f -= float(i);
  x = mix(X_[i], X_[i + 1], f);
  v = normalize(mix(V_[i], V_[i + 1], f));
}
vec2 sheet(vec3 d) {
  return vec2(d.x, -d.z) * 2. / (1.02 + d.y);
}
float cutd(vec2 q) {
  vec2 t = (q - uCut.xy) / uCut.zw * .5 + .5;
  if (min(t.x, t.y) < 0. || max(t.x, t.y) > 1.) return -1.;
  return textureLod(uWords, vec3(t, 2.), 0.).r * 2. - 1.;
}
// two rows of boot prints from the lander to where you stand
float boots(vec2 q) {
  vec2 a = vec2(uPath.x * .70, .020), v = uPath - a;
  float L = length(v);
  v /= L;
  vec2 p = vec2(dot(q - a, v), dot(q - a, vec2(-v.y, v.x)));
  if (p.x < 0. || p.x > L || abs(p.y) > .006) return 0.;
  p.y += .0016 * sin(p.x * 60.);
  float S = .0062, k = floor(p.x / S), sd = mod(k, 2.) * 2. - 1.;
  vec2 c = vec2((k + .5) * S, sd * .0019), e = (p - c) / vec2(.0021, .00092);
  return smoothstep(1.15, .8, length(e));
}
// and beside them somebody with four paws, who had to look at everything
float paws(vec2 q) {
  vec2 a = vec2(uPath.x * .70, .020), v = uPath - a;
  float L = length(v);
  v /= L;
  vec2 p = vec2(dot(q - a, v), dot(q - a, vec2(-v.y, v.x)));
  p.y += .0075 * sin(p.x * 34.) + .0045 * sin(p.x * 81. + 1.) - .004;
  if (p.x < 0. || p.x > L || abs(p.y) > .004) return 0.;
  float S = .0034, k = floor(p.x / S);
  vec2 e = (p - vec2((k + .5) * S, (mod(k, 2.) * 2. - 1.) * .0011)) / .00072;
  return .7 * smoothstep(1.2, .7, length(e));
}
float prints(vec2 q) {
  return max(boots(q), paws(q));
}
float land(vec2 q, float w) {
  return textureLod(uRel, q / ${SPAN * 2} + .5, max(0., log2(w * uGrid))).r;
}
float cuts(vec2 q) {
  float c = cutd(q);
  return uDeep * (.0021 * smoothstep(-.55, -.10, c) * smoothstep(.02, -.08, c) - .0085 * smoothstep(-.03, .20, c));
}
float relief(vec2 q, float w) {
  float h = land(q, w) + cuts(q);
  if (w < .002) h -= .0010 * prints(q);
  return h;
}
float fine(vec2 q, float w) {
  return textureLod(uN, q * 5., max(0., log2(w * 5. * 512.))).y * .0042 + textureLod(uN, q * 23., max(0., log2(w * 23. * 512.))).x * .0011 + textureLod(uN, q * 71. + .3, max(0., log2(w * 71. * 512.))).y * .00042;
}
float up(vec3 x, float w) {
  float r = length(x);
  return r - 1. - relief(sheet(x / r), w);
}
`;
