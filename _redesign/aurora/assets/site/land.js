/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shape of the place: a long snowy crest that runs from left to right down to the water, and on the other shore a hollow
// and the last ridge. Feet and drifts ask the same function, so nobody stands in the air.
import { random } from './paintbox.js';

const { sin, abs, min, max, hypot } = Math;
const smooth = (a, b, x) => {
  const t = min(1, max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// the line that is run along: [x, height]. The water stands at 0
const CREST = [
  [-90, 21],
  [-30, 17.4],
  [-8, 16.2],
  [6, 16],
  [14, 15.6],
  [30, 13.4],
  [46, 10.6],
  [62, 8.2],
  [78, 4.6],
  [90, 1.6],
  [98, -1.5],
  [112, -9],
  [262, -9],
  [280, 0.8],
  [300, 7],
  [318, 9],
  [330, 9.4],
  [350, 13.5],
  [372, 20],
  [392, 25],
  [404, 26],
  [440, 26.4],
  [520, 31],
];
// where it is broken: from, to. He has to jump
export const GAPS = [
  [35.4, 38.4],
  [55.6, 59.2],
];

export function crest(x) {
  let i = 0;
  while (i < CREST.length - 2 && x > CREST[i + 1][0]) i++;
  const [a, b] = [CREST[i], CREST[i + 1]],
    before = CREST[max(0, i - 1)],
    after = CREST[min(CREST.length - 1, i + 2)],
    long = b[0] - a[0],
    t = min(1, max(0, (x - a[0]) / long)),
    ma = ((b[1] - before[1]) / (b[0] - before[0])) * long,
    mb = ((after[1] - a[1]) / (after[0] - a[0])) * long,
    t2 = t * t,
    t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * a[1] +
    (t3 - 2 * t2 + t) * ma +
    (3 * t2 - 2 * t3) * b[1] +
    (t3 - t2) * mb +
    0.12 * sin(x * 0.9) +
    0.07 * sin(x * 2.1 + 1)
  );
}

// big soft drifts, as wind leaves them
const drift = (x, z) =>
  0.34 * sin(x * 0.31 + z * 0.22 + 1.2 * sin(z * 0.17)) +
  0.16 * sin(x * 0.83 - z * 0.55 + 2 + 1.4 * sin(x * 0.21)) +
  0.07 * sin(x * 1.9 + z * 1.3 + 1.5 * sin(z * 0.7));

export function ground(x, z = 0) {
  let y = crest(x);
  // the hollow that he sleeps in
  const den = 1 - smooth(1.2, 5.2, hypot((x - 320) * 0.8, z - 0.2));
  y -= 0.5 * den;
  const flat = smooth(0.6, 3.4, abs(z)) * (1 - 0.7 * den);
  y += drift(x, z) * flat * (0.6 + 0.4 * smooth(0, 6, z));
  if (z > 0) y += -0.3 * smooth(0.4, 3, z) - 0.02 * max(0, z - 3) ** 1.25;
  else y -= 0.42 * max(0, -z - 0.7) ** 1.35;
  for (const [a, b] of GAPS) {
    if (x < a - 3 || x > b + 3) continue;
    const bend = 0.3 * sin(z * 1.1) + 0.12 * sin(z * 2.7);
    y -= 2.3 * smooth(a - 1, a + 1.4, x + bend) * (1 - smooth(b - 1.4, b + 1, x + bend));
  }
  return y;
}

// a piece of it as points: place 3, normal 3, how open it lies to the sky, how much bare rock
export const POINT = 8;
export function* patch(x0, x1, z0, z1, step, height = ground) {
  const nx = Math.round((x1 - x0) / step) + 1,
    dx = (x1 - x0) / (nx - 1), // so that two pieces meet
    rows = [];
  // the rows lie close near the crest and wider apart to both sides
  for (let z = z1; z > z0; z -= step * (0.75 + 0.075 * abs(z - 0.5) ** 1.15)) rows.push(z);
  rows.push(z0);
  const nz = rows.length,
    data = new Float32Array(nx * nz * POINT),
    index = new Uint32Array((nx - 1) * (nz - 1) * 6),
    e = 0.12;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * dx,
        z = rows[j],
        y = height(x, z),
        a = (height(x + e, z) - height(x - e, z)) / (2 * e),
        b = (height(x, z + e) - height(x, z - e)) / (2 * e),
        n = hypot(a, 1, b);
      const hollow =
        (height(x + 0.8, z) + height(x - 0.8, z) + height(x, z + 0.8) + height(x, z - 0.8)) / 4 - y;
      data.set(
        [
          x,
          y,
          z,
          -a / n,
          1 / n,
          -b / n,
          1 - min(0.6, max(-0.12, hollow * 1.6)),
          smooth(1.5, 3.2, hypot(a, b)),
        ],
        (j * nx + i) * POINT,
      );
    }
    if (j % 6 === 5) yield;
  }
  let o = 0;
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      index.set([a, a + 1, a + nx, a + 1, a + nx + 1, a + nx], o);
      o += 6;
    }
  return { data, index };
}

// the mountains on the other side of the fjord, one row behind the other
export function* range({
  wide = 900,
  from = -190,
  deep = 230,
  tall = 46,
  seed = 7,
  across = 120,
  rows = 16,
}) {
  const dice = random(seed),
    peaks = Array.from({ length: 26 }, (_, i) => [
      (i / 25 - 0.5) * wide * 1.05 + (dice() - 0.5) * 30,
      from - deep * (0.25 + 0.75 * dice()),
      0.45 + 0.75 * dice() ** 1.3,
      26 + dice() * 40,
    ]);
  const wave = Array.from({ length: 5 }, () => dice() * 6);
  const height = (x, z) => {
    let y = -3;
    for (const [px, pz, h, w] of peaks) {
      const d = hypot((x - px) / w, (z - pz) / (w * 1.15));
      if (d < 1.7)
        y = max(
          y,
          tall * h * (1 - d ** 0.85 * 0.8) +
            3 * sin(x * 0.11 + wave[0] + z * 0.07) +
            2.2 * abs(sin(x * 0.23 + z * 0.19 + wave[1])) +
            1.1 * sin(x * 0.53 - z * 0.4 + wave[2]),
        );
    }
    // in front it comes down to the water
    return -3 + (y + 3) * smooth(0, deep * 0.2, from - z);
  };
  const data = new Float32Array(across * rows * POINT),
    index = new Uint32Array((across - 1) * (rows - 1) * 6);
  for (let j = 0; j < rows; j++) {
    const z = from - (deep * j) / (rows - 1);
    for (let i = 0; i < across; i++) {
      const x = (i / (across - 1) - 0.5) * wide + (j % 2) * 3,
        y = height(x, z),
        a = (height(x + 2, z) - height(x - 2, z)) / 4,
        b = (height(x, z + 2) - height(x, z - 2)) / 4,
        n = hypot(a, 1, b);
      data.set(
        [x, y, z, -a / n, 1 / n, -b / n, 0.9, smooth(0.75, 1.25, hypot(a, b) + 0.25 * sin(x * 0.7 + z))],
        (j * across + i) * POINT,
      );
    }
    if (j % 3 === 2) yield;
  }
  let o = 0;
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < across - 1; i++) {
      const a = j * across + i;
      index.set([a, a + 1, a + across, a + 1, a + across + 1, a + across], o);
      o += 6;
    }
  return { data, index };
}
export { smooth };
