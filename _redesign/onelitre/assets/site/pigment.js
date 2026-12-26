/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three pigments, mixed the way paint mixes: each one soaks up some of the light and throws some back, wavelength by wavelength.
import { smooth } from './kit/shape.js';
const N = 41,
  nm = Array.from({ length: N }, (_, i) => 380 + i * 8);
// how much of each wavelength a thick coat throws back
const RED = nm.map((l) => 0.026 + 0.88 * smooth(578, 622, l)),
  YELLOW = nm.map((l) => 0.032 + 0.9 * smooth(486, 540, l)),
  BLUE = nm.map(
    (l) =>
      0.022 +
      0.8 * smooth(395, 440, l) * (1 - smooth(478, 556, l)) +
      0.1 * smooth(500, 460, l) +
      0.03 * smooth(660, 720, l),
  );
const lobe = (l, m, a, b) => Math.exp(-0.5 * ((l - m) / (l < m ? a : b)) ** 2),
  eye = nm.map((l) => [
    1.056 * lobe(l, 599.8, 37.9, 31) + 0.362 * lobe(l, 442, 16, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
    0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
    1.217 * lobe(l, 437, 11.8, 36) + 0.681 * lobe(l, 459, 26, 13.8),
  ]);
const ks = (R) => R.map((r) => (1 - r) ** 2 / (2 * r)),
  K = [ks(RED), ks(YELLOW), ks(BLUE)],
  POWER = [1, 3.4, 1.05],
  white = eye.reduce((s, e) => [s[0] + e[0], s[1] + e[1], s[2] + e[2]], [0, 0, 0]);
// parts of red, yellow and blue -> the colour you see, as light
export function mixed(r, y, b) {
  const w = [r * POWER[0], y * POWER[1], b * POWER[2]],
    s = w[0] + w[1] + w[2] || 1;
  let X = 0,
    Y = 0,
    Z = 0;
  const n = r + y + b || 1,
    black = 1 - 0.9 * Math.min(1, (27 * r * y * b) / n / n / n) ** 1.6,
    violet = ((4 * r * b) / n / n) * (1 - Math.min(1, (y / n) * 2.2)) ** 2;
  /* red and blue pigments come out brown; a little help. All three together leave hardly any light at all */ for (
    let i = 0;
    i < N;
    i++
  ) {
    const k = (K[0][i] * w[0] + K[1][i] * w[1] + K[2][i] * w[2]) / s,
      R = 1 + k - Math.sqrt(k * k + 2 * k);
    X += eye[i][0] * R;
    Y += eye[i][1] * R;
    Z += eye[i][2] * R;
  }
  X /= white[0];
  Y /= white[1];
  Z /= white[2];
  const c = [
      3.0803 * X - 1.5374 * Y - 0.5429 * Z,
      -0.9209 * X + 1.876 * Y + 0.0452 * Z,
      0.0529 * X - 0.204 * Y + 1.1511 * Z,
    ].map((v, i) => Math.max(0.0015, v + [0.13, 0.004, 0.26][i] * violet) * black),
    grey = 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2],
    u = (1 - black) / 0.9;
  return c.map((v, i) => v + (grey * [1, 0.98, 1.12][i] - v) * u);
}
export function chart(n = 48) {
  const a = new Float32Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let r = i / (n - 1),
        y = j / (n - 1);
      const s = r + y;
      if (s > 1) {
        r /= s;
        y /= s;
      }
      const c = mixed(r, y, Math.max(0, 1 - r - y));
      a.set([...c, 1], (j * n + i) * 4);
    }
  return { n, a };
}
