/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky: combed winter clouds that take the colour of the hour, the sun in the smoke, and the stars.
import { HEAD } from './stage/card.js';
import { NOISE, SKY, out } from './glsl.js';

const LOOK = (fine) => `${HEAD}
uniform vec3 front, right, up, eye;
uniform sampler2D tile;
uniform float time, stars, flying, lamps;
${NOISE}
${SKY}
${out(fine)}
// how much cloud there is at a place of the sky
float cloud(vec2 q, out float body) {
  float low = texture(tile, q * 0.043 + vec2(time * 0.0006, 0.0)).r, mid = texture(tile, q * vec2(0.12, 0.17) + 0.3).r;
  float comb = texture(tile, vec2(q.x * 0.075 + q.y * 0.03, q.y * 0.42) + vec2(time * 0.0011, 0.1)).g;
  float puff = texture(tile, q * vec2(0.31, 0.44) + low * 0.12).b;
  body = low * 0.52 + mid * 0.24 + comb * 0.16 + puff * 0.17;
  return smoothstep(0.50, 0.80, body);
}
// so far away that a kite is only a speck of colour. Hundreds, and every one is pulled about by somebody
vec4 specks(vec3 d, float n, float seed) {
  vec2 a = vec2(atan(d.x, -d.z), d.y) * n, i = floor(a);
  float h = hash1(i + seed);
  if (h > 0.30 * smoothstep(0.62, 0.05, d.y)) return vec4(0.0);
  vec2 r = hash2(i + seed + 5.0) * 6.28, m = 0.24 * vec2(sin(time * 0.41 + r.x) + 0.4 * sin(time * 1.3 + r.y), sin(time * 0.53 + r.y));
  vec2 q = fract(a) - 0.5 - m;
  float lean = 0.5 * sin(time * 0.7 + r.x), c = cos(lean), k = sin(lean), big = 0.055 + 0.075 * fract(h * 91.0), px = length(up) * n * 0.0022;
  q = mat2(c, k, -k, c) * q;
  float in1 = smoothstep(px, -px, abs(q.x) + abs(q.y) - big);
  float w = fract(h * 53.0) * 5.0, half1 = step(0.5, fract(h * 17.0)) * step(0.0, q.x);
  vec3 dye = w < 1.0 ? vec3(0.80, 0.05, 0.20) : w < 2.0 ? vec3(0.90, 0.45, 0.03) : w < 3.0 ? vec3(0.04, 0.42, 0.33) : w < 4.0 ? vec3(0.32, 0.10, 0.60) : vec3(0.88, 0.70, 0.12);
  return vec4(mix(dye, vec3(0.86, 0.78, 0.58), half1 * 0.8), in1);
}
void main() {
  vec2 s = v * 2.0 - 1.0;
  vec3 d = normalize(front + right * s.x + up * s.y);
  vec3 c = sky(d);
  float su = dot(d, sunDir), high = max(d.y, 0.0);
  if (d.y > 0.004) {
    vec2 q = d.xz / (d.y + 0.10) * 3.1;
    float body, body2, much = cloud(q, body);
    // towards the sun a cloud is thinner or thicker: that is its bright and its dark side
    cloud(q + normalize(sunDir.xz) * 0.55, body2);
    float side = clamp((body - body2) * 5.0 + 0.5, 0.0, 1.0);
    float edge = much * (1.0 - much) * 4.0;
    float near = pow(max(0.0, su), 5.0);
    vec3 shaded = mix(middle, horizon, 0.45) * 0.8 + zenith * 0.35;
    vec3 lit = horizon * 0.62 + sunCol * (0.052 + 0.13 * near) + glowCol * (0.10 + 0.4 * near);
    vec3 k = mix(shaded, lit, side * 0.8 + edge * 0.25);
    k += sunCol * edge * pow(max(0.0, su), 24.0) * 0.55;
    much *= smoothstep(0.0, 0.10, d.y) * (0.82 - 0.35 * smoothstep(0.35, 0.9, d.y));
    c = mix(c, k, much);
    // stars
    if (stars > 0.01) {
      vec2 g = d.xz / (1.0 + d.y) * 62.0, i = floor(g), f = fract(g) - 0.5;
      float h = hash1(i), r = length(f - (hash2(i + 3.0) - 0.5) * 0.7);
      float tw = 0.7 + 0.3 * sin(time * (1.5 + 3.0 * h) + h * 40.0);
      c += stars * tw * (0.3 + 2.2 * h * h * h) * smoothstep(0.045 + 0.03 * h, 0.0, r) * step(0.7, h) * mix(vec3(1.0, 0.8, 0.6), vec3(0.7, 0.85, 1.0), fract(h * 9.0)) * (1.0 - much) * smoothstep(0.02, 0.25, d.y);
    }
  }
  if (flying > 0.01 && d.y > 0.02 && d.y < 0.62) {
    // the sun shines through the paper, and the nearer it stands the more
    float through = 0.05 + 0.10 * pow(max(0.0, su), 6.0);
    vec4 a = specks(d, 21.0, 0.0), b = specks(d, 36.0, 40.0);
    c = mix(c, b.rgb * (sunCol * through + middle * 0.45) + c * 0.42, b.a * flying * 0.75);
    c = mix(c, a.rgb * (sunCol * through * 1.25 + middle * 0.5) + c * 0.16, a.a * flying);
  }
  // At night lanterns go up on the strings, one above the other: small ones, all over the town
  if (lamps > 0.6 && d.y > 0.0 && d.y < 0.5) {
    vec2 a = vec2(atan(d.x, -d.z), d.y) * vec2(26.0, 5.2), i = floor(a), f = fract(a);
    float h = hash1(i + 11.0), way1 = 0.5 + (h - 0.5) * 0.5 + 0.10 * sin(time * 0.5 + h * 40.0) * f.y + (f.y - 0.5) * 0.35;
    float n = 3.0 + floor(h * 57.0) - 4.0 * floor(h * 57.0 / 4.0), k = f.y * n * 1.8, own = abs(f.x - way1) * 0.2, y = (fract(k) - 0.5) / (n * 1.8);
    float on = step(h, 0.34 * smoothstep(0.55, 0.0, d.y)) * step(k, n) * (lamps - 0.6) * 2.5, r = length(vec2(own, y));
    vec3 warm = mix(vec3(1.0, 0.30, 0.05), vec3(1.0, 0.62, 0.20), fract(h * 31.0));
    c += warm * on * (1.5 * smoothstep(0.021, 0.013, r) + 0.20 * exp(-r * 34.0));
  }
  // the sun, larger than it is and a little flat in the smoke
  vec3 r = d - sunDir;
  r.y *= 1.0 + 0.10 * smoothstep(0.12, 0.0, sunDir.y);
  float disc = smoothstep(0.0245, 0.0215, length(r)) * step(0.0, su);
  c = mix(c, sunCol * mix(1.35, 3.2, smoothstep(0.02, 0.3, sunDir.y)), disc);
  // under the horizon there is only smoke
  o = give(c, 1.0);
}`;

export function heaven(kit, { fine }) {
  const look = kit.program(LOOK(fine));
  return (values) => {
    kit.use(look, values);
    kit.fill();
  };
}
