/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything over the horizon: the light of the hour, thin clouds high up, the stars, the milky way and the moon.
import { FRAG, SKY, out, NOISE } from './glsl.js';

const FACE = (fine) => `${FRAG}
in vec2 v;
out vec4 o;
uniform vec3 front, right, up;
uniform sampler2D tile;
uniform float stars, time, over;
${SKY}
${NOISE}
${out(fine)}
float point(vec2 q, float many, float rare) {
  vec2 i = floor(q * many), f = fract(q * many) - 0.5;
  vec2 h = hash2(i);
  float b = hash1(i + 17.0);
  if (b < rare) return 0.0;
  vec2 d = f - (h - 0.5) * 0.7;
  float big = pow((b - rare) / (1.0 - rare), 5.0);
  return (0.25 + 2.6 * big) * (1.0 - smoothstep(0.0, 0.075 + 0.11 * big, length(d))) * (0.75 + 0.25 * sin(time * (1.0 + 3.0 * h.x) + 40.0 * h.y));
}
void main() {
  vec2 q = v * 2.0 - 1.0;
  q.y *= over;
  vec3 d = normalize(front + right * q.x + up * q.y);
  vec3 c = sky(d);
  if (d.y > -0.02) {
    // thin clouds, lit from below by what is left of the day
    vec2 s = d.xz / (d.y + 0.16);
    float a = texture(tile, s * 0.045 + vec2(time * 0.0004, 0.0)).x, b = texture(tile, s * vec2(0.16, 0.10) + a * 0.12).z;
    float thin = smoothstep(0.50, 0.78, a * 0.62 + b * 0.42) * smoothstep(0.0, 0.10, d.y);
    float side = max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunDir.xz)));
    vec3 lit = horizon * 0.55 + glowCol * (0.25 + 1.3 * side * side) * exp(-d.y * 2.4) + sunCol * 0.10 * pow(max(0.0, dot(d, sunDir)), 6.0);
    c = mix(c, c * 0.5 + lit * 0.9, thin * 0.6);
    if (stars > 0.01) {
      vec2 w = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0)));
      vec2 k = mat2(0.82, 0.57, -0.57, 0.82) * w;
      float band = exp(-pow((k.y - 0.36) * 3.1, 2.0));
      vec4 m = texture(tile, k * vec2(0.55, 0.8));
      float dust = smoothstep(0.35, 0.72, m.x) * smoothstep(0.2, 0.7, texture(tile, k * 1.7).x);
      vec2 g = w * vec2(1.0, 1.0);
      float p = point(g, 26.0, 0.72) + point(g + 3.1, 61.0, 0.70 - 0.25 * band) * 0.6;
      ${fine ? 'p += point(g + 7.7, 130.0, 0.80 - 0.5 * band) * 0.38;' : ''}
      float seen1 = stars * smoothstep(0.02, 0.35, d.y) * (1.0 - 0.8 * thin);
      c += seen1 * (vec3(0.75, 0.86, 1.1) * p + band * (0.02 + 0.10 * dust) * vec3(0.55, 0.6, 0.95));
    }
    float r = acos(clamp(dot(d, moonDir), -1.0, 1.0)) / 0.021;
    if (r < 1.3) {
      vec2 e = vec2(dot(d, normalize(cross(moonDir, vec3(0, 1, 0)))), d.y - moonDir.y) / 0.021;
      float sea = texture(tile, e * 0.11 + 0.37).x;
      c = mix(c, moonCol * 5.0 * (0.62 + 0.5 * (1.0 - smoothstep(0.38, 0.62, sea))), (1.0 - smoothstep(0.97, 1.03, r)) * min(1.0, stars * 2.0));
    }
    float s1 = acos(clamp(dot(d, sunDir), -1.0, 1.0)) / 0.0165;
    c += sunCol * 7.0 * (1.0 - smoothstep(0.85, 1.1, s1));
  }
  o = give(c, 1.0);
}`;
export function heaven(kit, { fine }) {
  const face = kit.program(FACE(fine));
  return (values) => {
    kit.use(face, values);
    kit.fill();
  };
}
