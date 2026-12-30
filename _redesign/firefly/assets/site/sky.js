/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is behind everything: the sky without a moon, and below its edge the dark that the mist hangs in. One pass, and it
// takes the glow of the air along, so a flash is seen far into the distance.
import { HEAD } from './stage/card.js';
import { random } from './paintbox.js';

export const STARS = `// one star at most in each square, its place and its size by lot
float stars(vec2 w, float wide, float t) {
  vec2 g = w / wide, i = floor(g), f = g - i;
  vec4 r = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i, vec2(39.3, 11.1)), dot(i, vec2(73.1, 52.7)), dot(i, vec2(9.7, 61.3)))) * 43758.5);
  float big = r.z * r.z * r.z * r.z, d = length(f - 0.15 - r.xy * 0.7) * wide;
  return smoothstep(0.7 + big, 0.0, d) * (0.16 + big) * step(0.42, r.w) * (0.82 + 0.18 * sin(t * (1.0 + r.x * 2.0) + r.y * 40.0));
}`;

const SKY = `${HEAD}
uniform sampler2D mist, noise;
uniform vec3 top, mid, low, under, spill, warm;
uniform vec4 band; // where the sky ends, how soft that is, the time, and how the window is shaped
uniform vec2 drift; // how far we have come, so that the clouds stay behind
uniform vec2 size;
uniform float milk;
${STARS}
void main() {
  vec2 q = vec2(v.x, 1.0 - v.y);
  float up = clamp((band.x - q.y) / max(0.05, band.x), 0.0, 1.0);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.42, up));
  c = mix(c, top, smoothstep(0.32, 1.0, up));
  vec2 w = vec2(q.x * band.w, q.y) + drift;
  float n = texture(noise, w * 0.31).r * 0.62 + texture(noise, w * 0.83 + 0.4).g * 0.38;
  // the Milky Way: two bands of dust beside each other
  float a = (w.x - drift.x) * 0.55 + (q.y - 0.05) * 1.25 - 0.32 * band.w - 0.06;
  float way = exp(-a * a * 38.0) * (0.35 + 1.1 * n) - 0.5 * exp(-(a - 0.03) * (a - 0.03) * 240.0) * n;
  c += vec3(0.17, 0.17, 0.33) * max(0.0, way) * smoothstep(0.02, 0.5, up) * milk;
  vec2 at = vec2(v.x * size.x, q.y * size.y) + drift * 400.0;
  float some = stars(at, 21.0, band.z) + stars(at + 7.0, 9.0, band.z) * (0.25 + 1.6 * max(0.0, way));
  c += vec3(0.86, 0.92, 1.0) * some * smoothstep(0.0, 0.45, up) * (0.4 + 0.6 * milk);
  vec3 b = under * (0.7 + 0.6 * n);
  c = mix(c, b, smoothstep(0.0, band.y, q.y - band.x));
  vec4 M = texture(mist, q);
  M.xy /= 1.0 + 0.8 * M.xy;
  c += (spill * M.x * 0.34 + warm * M.y * 0.3) * (0.35 + 1.0 * n);
  float grain = texture(noise, gl_FragCoord.xy / 128.0).b - 0.5;
  o = vec4(c + grain / 90.0, 1.0);
}`;

// soft clouds of two sizes in red and green, a fine grain in blue. 128 by 128, and it goes on for ever
export function dust(kit) {
  const { gl } = kit,
    N = 128,
    r = random(99),
    data = new Uint8Array(N * N * 4);
  const layer = (n) => {
    const v = Float32Array.from({ length: n * n }, () => r());
    return (x, y) => {
      const a = (x / N) * n,
        b = (y / N) * n,
        i = Math.floor(a),
        j = Math.floor(b),
        s = (a - i) ** 2 * (3 - 2 * (a - i)),
        t = (b - j) ** 2 * (3 - 2 * (b - j)),
        at = (p, q) => v[(q % n) * n + (p % n)];
      return (
        (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) +
        (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t
      );
    };
  };
  const one = [4, 8, 16, 32].map(layer),
    two = [8, 16, 32, 64].map(layer);
  for (let y = 0, k = 0; y < N; y++)
    for (let x = 0; x < N; x++, k += 4) {
      const sum = (l) => l[0](x, y) * 0.5 + l[1](x, y) * 0.27 + l[2](x, y) * 0.15 + l[3](x, y) * 0.08;
      data[k] = 255 * Math.min(1, Math.max(0, (sum(one) - 0.5) * 1.7 + 0.5));
      data[k + 1] = 255 * Math.min(1, Math.max(0, (sum(two) - 0.5) * 1.7 + 0.5));
      data[k + 2] = 255 * r();
      data[k + 3] = 255;
    }
  const t = kit.texture(true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return t;
}

export function sky(kit) {
  const program = kit.program(SKY);
  return (values) => {
    kit.use(program, values);
    kit.fill();
  };
}
