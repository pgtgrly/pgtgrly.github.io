/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night: a sky with a band of far stars in it, and a layer of clouds and very distant islands that drifts by itself.
import { P } from '../art/paints.js';
import { Sheet, clamp, dice, hash, wave } from '../art/sheet.js';

// one long ribbon across the night, in flat cut-out steps
function ribbon(sheet, seed, from, fall, thick, paint, light) {
  const { w, h } = sheet;
  for (let x = 0; x < w; x++) {
    const u = Math.floor(x / 3) * 3;
    const mid = h * (from + (u / w) * fall + (wave(u / 90, seed) - 0.5) * 0.16);
    const half = h * thick * (0.55 + wave(u / 120, seed + 4) * 0.9);
    for (let y = Math.round((mid - half) / 2) * 2; y < mid + half; y++) sheet.put(x, y, paint, light);
  }
}

export function sky(w, h, seed = 3) {
  const sheet = new Sheet(w, h);
  const roll = dice(seed);
  sheet.box(0, 0, w, h, P.sky, 0);
  // the glow low down comes up in three flat steps, along a slant
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const low =
        y / h + (Math.floor(x / 4) * 4 * 0.14) / w + (wave(Math.floor(x / 4) / 14, seed) - 0.5) * 0.05;
      if (low > 0.62) sheet.put(x, y, P.sky, low > 0.98 ? 3 : low > 0.82 ? 2 : 1);
    }
  ribbon(sheet, seed, 0.1, 0.34, 0.036, P.dusk, 1);
  ribbon(sheet, seed + 2, 0.17, 0.36, 0.026, P.sky, 4);
  ribbon(sheet, seed + 6, 0.33, 0.12, 0.012, P.dusk, 2);
  const stars = (w * h) / 900;
  for (let i = 0; i < stars; i++) {
    const [x, y, big] = [Math.floor(roll(w)), Math.floor(roll(h * 0.86)), roll()];
    sheet.put(x, y, P.moon, 1.2 + roll(2.6));
    if (big > 0.94) {
      sheet.put(x, y, P.moon, 7);
      for (const [u, v] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        sheet.put(x + u, y + v, P.moon, 5);
    }
  }
  return sheet;
}

// One cloud: shelves two or three pixels high, stacked to a peak that leans, flat underneath, with a loose strip below.
export function cloud(sheet, x, y, w, seed, { light = 0, flat = false } = {}) {
  const roll = dice(seed + 100);
  const put = (a, b, v, high, step) => {
    for (let j = 0; j < high; j++)
      for (let i = Math.round(a); i <= b; i++)
        sheet.put(((i % sheet.w) + sheet.w) % sheet.w, v - j, P.cloud, clamp(step + light, 0, 6), 0, -0.5);
  };
  const peak = roll(0.68, 0.32);
  const rows = Math.max(3, Math.min(6, Math.round(w / 12)));
  let [a, b] = [x - w / 2, x + w / 2];
  let v = y;
  const shelves = [];
  for (let k = 0; k < rows; k++) {
    const high = k === 0 ? 2 : 2 + Math.floor(roll(2));
    shelves.push([a, b, v, high]);
    v -= high;
    const left = b - a;
    const cut = k === 0 ? 0.16 : roll(0.3, 0.16);
    a += left * cut * peak * 1.1 + roll(2);
    b -= left * cut * (1 - peak) * 1.1 + roll(2);
    if (b - a < w * 0.2) break;
  }
  const n = shelves.length;
  for (const [k, [p, q, at, high]] of shelves.entries()) put(p, q, at, high, k ? 2 : 1);
  // the lit part: the same shelves again, narrower, from the second one up
  for (const [k, [p, q, at, high]] of shelves.entries()) {
    const t = k / n;
    if (k > 0 && k < n) put(p + (q - p) * (0.42 - t * 0.3), q - (q - p) * (0.2 - t * 0.1), at, high, 3);
    if (t > 0.45) put(p + (q - p) * 0.12, q - (q - p) * 0.42, at, high, 4);
  }
  if (!flat) put(x - w * 0.3, x - w * 0.02, y + 3, 1, 1);
}

// an island so far off that it is only a shape, some of them with somebody at home
function far(sheet, x, y, size, seed) {
  for (let i = -size; i <= size; i++) {
    const h = Math.round(size * 1.3 * (1 - Math.abs(i / size) ** 0.9) * (0.8 + hash(i >> 1, seed) * 0.4)) + 2;
    const face = i < -size * 0.25 ? 3 : i < size * 0.35 ? 2 : 1;
    for (let j = 0; j < h; j++) sheet.put(x + i, y + j, P.rock, face);
    if (Math.abs(i) < size * 0.86) sheet.put(x + i, y, P.leaf, 3);
    sheet.put(x + i, y + 1, P.leaf, 2);
    if ((i * 7 + seed) % 5 === 0) sheet.put(x + i, y + 2, P.leaf, 2);
  }
  const t = hash(seed, 9);
  if (t > 0.5) {
    sheet.box(x - 2, y - 6, 5, 6, P.rock, 2.4);
    for (let j = 0; j < 3; j++) sheet.box(x - 3 + j, y - 7 - j, 7 - j * 2, 1, P.dusk, 2.6);
    sheet.put(x, y - 3, P.lamp, 4.4);
  } else sheet.ball(x + 1, y - 4, 3, P.leaf, 1.9);
}

export function drift(w, h, { tall }) {
  const sheet = new Sheet(w, h);
  const roll = dice(17);
  const low = tall ? 0.62 : 0.86;
  for (let i = 0; i < 8; i++)
    cloud(sheet, (i + roll(0.8)) * (w / 8), h * (0.14 + roll(low - 0.18)), 34 + roll(62), 20 + i);
  for (let i = 0; i < 7; i++)
    far(
      sheet,
      20 + Math.round((i + roll(0.7)) * ((w - 60) / 7)),
      Math.round(h * (0.2 + roll(low - 0.25))),
      7 + Math.round(roll(8)),
      31 + i,
    );
  // the sea of cloud at the bottom: a few wide banks, the nearer ones darker
  const top = Math.round(h * (tall ? 0.72 : 0.93));
  for (let row = 0; row < (tall ? 7 : 2); row++) {
    const y = top + row * (tall ? 26 : 13);
    for (let i = 0; i < 6; i++)
      cloud(sheet, (i + roll(0.8)) * (w / 6), y + roll(6), 120 + roll(90), 60 + row * 40 + i, {
        light: -Math.min(row, 2) * 0.5,
        flat: true,
      });
  }
  return sheet;
}
