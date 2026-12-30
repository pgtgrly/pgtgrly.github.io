/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two tiles that repeat, made once by the card before the page opens: black sand, and the skin of iron that cools.
import { FRAG, NOISE } from './glsl.js';

const PARTS = `${FRAG}
in vec2 v;
out vec4 o;
uniform float kind;
${NOISE}
// soft hills from -1 to 1 that repeat after \`round\` steps
float hills(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(normalize(hash2(mod(i + o, round) + 3.0) * 2.0 - 1.0 + 1e-4), f - o)
  return 1.42 * mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
}
float folds(vec2 p, float round, int n) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < n; i++) {
    s += a * hills(p, round);
    p = p * 2.0 + 0.5; round *= 2.0; a *= 0.5;
  }
  return s;
}
// x: how far to the nearest crack, y: which plate, z: how far to its middle
vec3 cells(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), at = vec2(0);
  float a = 9.0, b = 9.0;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), q = g + hash2(mod(i + g, round) + 7.0) - f;
    float d = dot(q, q);
    if (d < a) { b = a; a = d; at = mod(i + g, round); } else b = min(b, d);
  }
  return vec3(sqrt(b) - sqrt(a), hash1(at + 5.0), sqrt(a));
}
// how high the sand lies: grains, lumps that stuck together, and here and there a hole
float heap(vec2 p) {
  vec3 g = cells(p * 110.0, 110.0), h = cells(p * 46.0 + 0.3, 46.0), l = cells(p * 13.0, 13.0);
  float s = sqrt(max(0.0, 0.42 - g.z * g.z)) * (0.4 + 0.6 * g.y) * 0.5;
  s += sqrt(max(0.0, 0.3 - h.z * h.z)) * step(0.55, h.y) * 1.0;
  s += sqrt(max(0.0, 0.16 - l.z * l.z)) * step(0.72, l.y) * 2.4;
  return s + folds(p * 6.0, 6.0, 4) * 1.5;
}
void main() {
  if (kind < 0.5) {
    float e = 1.0 / 700.0, h = heap(v);
    vec2 slope = vec2(heap(v + vec2(e, 0)) - h, heap(v + vec2(0, e)) - h);
    vec3 g = cells(v * 110.0, 110.0);
    o = vec4(slope * 0.42 + 0.5, 0.5 + 0.5 * folds(v * 9.0, 9.0, 4) + (g.y - 0.5) * 0.45, g.y);
    return;
  }
  vec2 bent = v + vec2(folds(v * 5.0, 5.0, 3), folds(v * 5.0 + 9.0, 5.0, 3)) * 0.035;
  vec3 big = cells(bent * 7.0, 7.0), small = cells(bent * 17.0, 17.0);
  float crack = min(big.x * 1.5, small.x * 0.9 + 0.16);
  o = vec4(clamp(crack, 0.0, 1.0), fract(big.y + small.y * 0.37), 0.5 + 0.8 * folds(v * 8.0, 8.0, 5), 0.5 + 0.9 * folds(v * 3.0, 3.0, 5));
}`;

export function tiles(kit, { size }) {
  const { gl } = kit,
    make = kit.program(PARTS),
    all = [0, 1].map(() => kit.target(size, size, { round: true }));
  return {
    sand: all[0].t,
    crust: all[1].t,
    *make() {
      for (const [kind, t] of all.entries()) {
        kit.onto(t);
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        kit.use(make, { kind });
        kit.fill();
        gl.bindTexture(gl.TEXTURE_2D, t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        yield;
      }
    },
  };
}
