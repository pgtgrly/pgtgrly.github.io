/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How enamel, wood, glass and rope look by the light of paper lanterns. The nearest flame counts most.
import { SKY, out, FRAG } from './glsl.js';

export const vertex = `#version 300 es
precision highp float;
in vec3 position;
in vec3 normal;
in float cut;
in vec4 right;
in vec4 up;
in vec4 front;
in vec4 dye;
in float power;
uniform vec4 rows[4];
uniform float over;
out vec3 N, site, local;
flat out vec3 enamel;
flat out vec3 is;
void main() {
  mat3 B = mat3(right.xyz, up.xyz, front.xyz);
  vec3 scale = vec3(dot(B[0], B[0]), dot(B[1], B[1]), dot(B[2], B[2]));
  N = normalize(B * (normal / scale));
  site = B * position + vec3(right.w, up.w, front.w);
  vec4 w = vec4(site, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w) * over, dot(rows[2], w), dot(rows[3], w));
  local = position;
  enamel = dye.rgb * dye.rgb;
  is = vec3(dye.w, cut, power);
}`;
export const fragment = (fine) => `${FRAG}
in vec3 N, site, local;
flat in vec3 enamel;
flat in vec3 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform vec4 lamp; // the flame that they have with them, and how strong it is
uniform float lake1, cut; // the light of all that lie on the water behind them
${SKY}
${out(fine)}
void main() {
  ${fine ? 'if (site.y < cut) discard;' : ''}
  if (is.x > 1.5 && is.x < 2.5) { o = give(enamel * is.z, 1.0); return; }
  vec3 n = normalize(N), v = normalize(eye - site);
  if (dot(n, v) < 0.0 && is.x > 6.5) n = -n;
  vec3 c = enamel;
  float gloss = 0.5, wet = 40.0;
  if (is.x > 6.5) {
    // wood: long grain, boards, and darker at the waterline
    vec4 a = texture(tile, vec2(local.x * 1.3, local.y * 5.0 + local.z * 7.0)), b = texture(tile, vec2(local.x * 5.0, local.y * 31.0 + local.z * 27.0));
    c *= 0.55 + 0.75 * a.x + 0.5 * (b.y - 0.5);
    float board = abs(fract((is.y > 0.5 ? local.z : local.y) * 34.0) - 0.5);
    c *= 0.5 + 0.5 * smoothstep(0.0, 0.10, board);
    gloss = 0.18; wet = 14.0;
  } else if (is.x > 5.5) { gloss = 0.05; wet = 6.0; }
  else if (is.x > 2.5 && is.x < 3.5) { gloss = 0.9; wet = 22.0; c *= 0.7; }
  else if (is.x < 0.5) {
    vec4 a = texture(tile, local.xy * 0.7 + local.z * 0.3);
    c *= 0.86 + 0.28 * a.x;
  }
  vec3 r = reflect(-v, n);
  vec3 light = mix(horizon * 0.75 + glowCol * 0.14, zenith * 1.2 + horizon * 0.2, 0.5 + 0.5 * n.y);
  // by day the lake and the clouds throw the sun back at them
  light = mix(light, vec3(dot(light, vec3(0.3, 0.6, 0.1))) * vec3(1.1, 1.0, 0.92), 0.55 * smoothstep(0.0, 0.06, sunDir.y)) + sunCol * 0.05;
  light += sunCol * max(0.0, dot(n, sunDir)) * 0.42 + moonCol * max(0.0, dot(n, moonDir)) * 0.6;
  vec3 warm = vec3(1.0, 0.46, 0.13), to = lamp.xyz - site;
  float l2 = dot(to, to);
  to /= sqrt(l2);
  float near = lamp.w / (0.35 + l2);
  light += warm * near * (0.16 + max(0.0, 0.25 + 0.75 * dot(n, to)));
  light += warm * lake1 * max(0.0, 0.35 - n.z * 0.65) * 0.55;
  vec3 h = normalize(to + v), s = normalize((sunDir.y > -0.03 ? sunDir : moonDir) + v);
  float f = pow(1.0 - max(0.0, dot(n, v)), 4.0);
  vec3 shine = warm * near * 1.6 * pow(max(0.0, dot(n, h)), wet) + (sunCol * 0.4 + moonCol * 0.5) * pow(max(0.0, dot(n, s)), wet);
  shine += sky(normalize(vec3(r.x, abs(r.y), r.z))) * (0.05 + 0.55 * f) + warm * lake1 * f * 0.8 * smoothstep(0.35, -0.15, abs(r.y)) ;
  vec3 all = c * light + shine * gloss;
  if (is.x > 4.5 && is.x < 5.5) all = c * light * 0.3 + shine * 1.25;
  o = give(far(all, eye, site), 1.0);
}`;
