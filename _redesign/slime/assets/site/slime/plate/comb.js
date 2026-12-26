/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a bomb does to it: the body forgets how to wander, sets into a honeycomb, and lays small bombs in the cells. Then it gets over it.
import { clamp, rng } from '../../kit/shape.js';
import { small } from '../page.js';
import { plate, splash } from './plate.js';

export const WAVE = 420; // how fast it goes through the body, in pixels a second
const OVER = 8.5, // when it starts to get better
  DONE = 14,
  SIDE = small ? 40 : 58;

// seconds since the bomb went off, or -1
export const since = () => {
  const { bomb, net } = plate;
  const k = bomb && bomb.bad >= 0 ? net.t - bomb.bad : -1;
  return k > DONE ? -1 : k;
};
// how much of a comb it is at this distance from the bomb
export const comb = (d) => {
  const k = since();
  return k < 0 ? 0 : clamp((k * WAVE - d) / 110) * (1 - clamp(((k - OVER) * WAVE - d) / 160));
};
// for the light and the crowd: x, y, how far it has come, how far it is gone again
export const ring = () => {
  const k = since();
  return k < 0 ? [0, 0, 0, 0] : [plate.bomb.x, plate.bomb.y, 20 + k * WAVE, Math.max(0, (k - OVER) * WAVE)];
};
export const flash = () => {
  const k = since();
  return k < 0 || k > 3 ? [0, 0, 0, 0] : [plate.bomb.x, plate.bomb.y, k * WAVE + 20, clamp(1.1 - k * 0.4)];
};

const clear = (x, y, m) => {
  const { boxes, shapes, guards } = plate;
  return !(
    boxes.some((b) => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m) ||
    guards().some((o) => Math.hypot(x - o[0], y - o[1]) < o[2] + 8 + m * 0.5) ||
    shapes.some(
      ({ rect: r, on }) => on && x > r.x - 14 && x < r.x + r.w + 14 && y > r.y - 14 && y < r.y + r.h + 14,
    )
  );
};
// the sides of the cells: [x0, y0, x1, y1, how far, how thick], and the cells with a bomb in them
export const cells = () => {
  const { bomb, W, H } = plate;
  if (bomb.comb) return bomb.comb;
  const a = SIDE,
    h = Math.sqrt(3) * a,
    r = rng(77),
    sides = [],
    full = [];
  for (let j = -11; j <= 11; j++)
    for (let i = -16; i <= 16; i++) {
      const x = bomb.x + h * (i + (j & 1) / 2),
        y = bomb.y + a * 1.5 * j,
        d = Math.hypot(x - bomb.x, y - bomb.y),
        v = (k) => {
          const q = ((k * 60 + 30) * Math.PI) / 180;
          return [x + a * Math.cos(q), y + a * Math.sin(q)];
        };
      if (x < -a || x > W + a) continue;
      if (
        d > bomb.r + a * 1.5 &&
        x > a &&
        x < W - a &&
        Math.abs(y - bomb.y) < H * 0.62 &&
        clear(x, y, a * 0.6)
      )
        if (r() < 0.75) full.push({ x, y, d, end: 5.5 + r() * 3.5, s: r() });
      for (let k = 0; k < 3; k++) {
        const p = v(k),
          q = v(k + 1),
          m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
          e = Math.hypot(m[0] - bomb.x, m[1] - bomb.y);
        if (e < bomb.r * 1.16 || r() < 0.07 || ![p, q, m].every((o) => clear(...o, 3))) continue;
        sides.push([...p, ...q, e, 0.8 + r() * 0.7]);
      }
    }
  return (bomb.comb = { sides, full: full.sort((a, b) => a.s - b.s).slice(0, small ? 8 : 14) });
};
// the small ones go off one after another
export const pop = () => {
  const k = since();
  if (k < 0) return;
  for (const c of cells().full) {
    if (k < c.end) c.out = false;
    else if (!c.out) {
      c.out = true;
      if (k - c.end < 0.6)
        splash(c.x, c.y, {
          n: 14,
          fast: 210,
          up: 50,
          last: 0.6,
          inks: [
            [0.96, 0.92, 0.82],
            [1, 0.36, 0.08],
            [1, 0.36, 0.08],
          ],
        });
    }
  }
};
