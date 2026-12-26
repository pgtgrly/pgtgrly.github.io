/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture of an app, laid with stones from the cap. A kaleidoscope never brings anything new: it is the same stones every time.
import { dots } from '../marks.js';

const kept = new Map();
// n places spread evenly over the picture, from top to bottom: [x, y] around 0, 0, y down, 1 high
function places(app, n) {
  const key = `${app.slug} ${n}`;
  if (kept.has(key)) return kept.get(key);
  const sand = dots(app, 1500).map(([x, y]) => [x, -y]),
    seats = Array.from({ length: n }, (_, i) => [...sand[Math.floor((i / n) * sand.length)]]);
  // every grain goes to the nearest seat, every seat to the middle of its grains
  for (let round = 0; round < 16; round++) {
    const sums = seats.map(() => [0, 0, 0]);
    for (const [x, y] of sand) {
      let [best, near] = [0, Infinity];
      seats.forEach(([a, b], i) => {
        const d = (a - x) ** 2 + (b - y) ** 2;
        if (d < near) [best, near] = [i, d];
      });
      const s = sums[best];
      s[0] += x;
      s[1] += y;
      s[2]++;
    }
    sums.forEach(([x, y, k], i) => k && (seats[i] = [x / k, y / k]));
  }
  seats.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  kept.set(key, seats);
  return seats;
}
const hue = ([r, g, b]) => Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b);

// send the stones to their places: at { x, y, size }. The ones already on their way keep the place they have
export function lay(stones, app, at) {
  const seats = places(app, stones.length),
    sorted = [...stones].sort((a, b) => hue(a.col) - hue(b.col) || a.seed - b.seed),
    apart = Math.sqrt(0.42 / stones.length) * at.size;
  sorted.forEach((t, i) => {
    t.home = { x: at.x + seats[i][0] * at.size, y: at.y + seats[i][1] * at.size };
    t.size = apart * 0.62;
  });
}
