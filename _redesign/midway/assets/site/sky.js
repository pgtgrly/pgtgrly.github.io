/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The evening sky, painted behind everything: afterglow in the west, long clouds that burn from below and go out one after the
// other, stars, and a moon that comes up over the ticket office.
import { FRAG, SKY, out } from './glsl.js';

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec3 right, up, front;
uniform float over;
out vec3 d;
void main() {
  d = front + right * at.x + up * at.y;
  d.y *= over;
  gl_Position = vec4(at, 1.0, 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 d;
out vec4 o;
uniform sampler2D tile;
uniform float time, stars, clouds, fairLight;
uniform vec3 moon;
${SKY}
${out(fine)}
void main() {
  vec3 v = normalize(d);
  v.y = max(v.y, -0.02);
  float w = max(0.0, dot(v, westDir));
  vec3 c = sky(v);
  // long clouds, seen from below: two layers that drift
  vec2 q = v.xz / (v.y + 0.09);
  float drift = time * 0.0016;
  float a = texture(tile, q * vec2(0.05, 0.075) + vec2(drift, 0.1)).r, b = texture(tile, q * vec2(0.13, 0.21) + vec2(drift * 1.7, 0.6)).${fine ? 'g' : 'r'};
  float cover = smoothstep(0.5, 0.72, a * 0.72 + b * 0.36) * smoothstep(0.015, 0.16, v.y);
  float thin = smoothstep(0.62, 0.5, a * 0.72 + b * 0.36);
  vec3 lit = mix(horizon * 0.5 + zenith * 0.5, west * 1.9 + horizon * 0.4, (0.16 + 0.84 * w * w) * (0.35 + 0.65 * thin) * exp(-v.y * 1.6));
  c = mix(c, lit, cover * clouds);
  // the fair lights the haze over the roofs
  c += vec3(1.0, 0.5, 0.2) * fairLight * exp(-v.y * 9.0);
  if (stars > 0.01) {
    vec2 g = v.xz / (1.0 + v.y) * ${fine ? '70.0' : '48.0'}, i = floor(g), f = fract(g) - 0.5;
    vec4 h = texture(tile, i * 0.0117 + 0.002);
    float s = smoothstep(0.84, 1.0, h.a) * smoothstep(0.14, 0.0, length(f + (h.rg - 0.5) * 0.9));
    c += vec3(0.8, 0.88, 1.0) * s * stars * (0.6 + 0.4 * sin(time * (1.0 + 3.0 * h.r) + h.g * 40.0)) * 1.8 * (1.0 - cover * clouds) * smoothstep(0.03, 0.25, v.y);
    // the moon, a few days old
    float m = dot(v, moon);
    if (m > 0.98) {
      vec3 e = normalize(cross(moon, vec3(0.0, 1.0, 0.0))), u = cross(e, moon);
      vec2 r = vec2(dot(v, e), dot(v, u)) / 0.034;
      float l = length(r), disc = smoothstep(1.0, 0.94, l), dark = smoothstep(0.96, 1.02, length(r - vec2(0.42, 0.2)));
      float sea = texture(tile, r * 0.11 + 0.3).r;
      c += stars * (vec3(1.0, 0.93, 0.8) * disc * (0.05 + dark * (1.3 + 0.9 * sea)) + vec3(0.3, 0.36, 0.55) * exp(-l * 0.6) * 0.3);
    }
  }
  o = give(c, 1.0);
}`;
export const heaven = (kit, fine) => kit.program(FRAGMENT(fine), VERTEX, ['at']);
