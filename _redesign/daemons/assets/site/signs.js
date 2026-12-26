/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The pictures that belong to one place only: card drawers, tape reels, theatre seats, coloured doors, boards to write on, the clock. */
import { R, LT } from './pal.js';
import { Relief, wall, floor, seeded } from './tex.js';
const { sin, cos, PI, hypot, min } = Math,
  kept = {},
  once = (n, f) => (kept[n] ||= f());
// an index: hundreds of small drawers, brass on every one, a few left open
export const drawers = () =>
  once('drawers', () => {
    const t = new Relief(128, 128, 'wood', 0.3),
      r = seeded(41);
    t.box(0, 0, 128, 128, { z: 2, bev: 2, tone: 0.2 });
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 4; i++) {
        const x = i * 32 + 2,
          y = j * 16 + 1,
          o = r() < 0.12;
        t.box(x, y, 28, 14, {
          z: o ? 4 : 2,
          bev: 2,
          ramp: r() < 0.16 ? 'rust' : 'wood',
          tone: (o ? 0.5 : 0.36) + r() * 0.08,
        })
          .box(x + 8, y + 3, 12, 4, { z: 1, bev: 1, ramp: 'bone', tone: 0.72 })
          .box(x + 10, y + 9, 8, 3, { z: 2, bev: 1, ramp: 'gold', tone: 0.6 });
        if (o) t.box(x + 4, y, 20, 2, { z: 1, bev: 0, ramp: 'bone', tone: 0.8 });
      }
    t.noise(0.2, 12, 3).dirt(0.5).grain(0.08);
    return t.cut();
  });
// reels of tape behind glass
export const tapes = () =>
  once('tapes', () => {
    const t = new Relief(128, 128, 'steel', 0.3),
      C = ['cobalt', 'brick', 'gold', 'teal', 'violet', 'fire'],
      r = seeded(8);
    t.box(0, 0, 128, 128, { z: 3, bev: 2, tone: 0.34 });
    for (let j = 0; j < 4; j++) {
      t.hole(3, j * 32 + 3, 122, 26, { z: 3, bev: 1, tone: 0.08 });
      for (let i = 0; i < 4; i++) {
        const x = i * 30 + 18,
          y = j * 32 + 16,
          c = C[(r() * 6) | 0];
        if (r() < 0.1) continue;
        t.ball(x, y, 11, { z: 2.4, ramp: c, tone: 0.46, flat: 1 })
          .ball(x, y, 7, { z: 0.8, ramp: 'wood', tone: 0.26, flat: 1 })
          .ball(x, y, 3, { z: 1.6, ramp: 'bone', tone: 0.7, flat: 1 });
      }
    }
    t.noise(0.14, 12, 3).dirt(0.5).grain(0.06);
    return t.cut();
  });
// the back of a row of red seats
export const seats = () =>
  once('seats', () => {
    const t = new Relief(96, 34, 'brick', 0.3);
    for (let i = 0; i < 3; i++)
      t.box(i * 32 + 1, 0, 30, 30, { z: 4, bev: 5, r: 6, ramp: 'brick', tone: 0.44 }).box(
        i * 32 + 5,
        5,
        22,
        18,
        { z: 1.4, bev: 3, r: 4, ramp: 'rose', tone: 0.38 },
      );
    t.box(0, 29, 96, 5, { z: 2, bev: 1, ramp: 'gold', tone: 0.4 });
    t.noise(0.16, 8, 2).grain(0.08);
    return t.cut();
  });
export const drape = () =>
  once('drape', () => {
    const t = new Relief(128, 128, 'brick', 0.3);
    for (let i = 0; i < 9; i++)
      t.pipe((i * 14.3) | 0, 14, { z: 6, ramp: 'brick', tone: 0.34 + (i % 3) * 0.03 });
    t.box(0, 0, 128, 8, { z: 2, bev: 2, ramp: 'gold', tone: 0.5 }).box(0, 118, 128, 5, {
      z: 2,
      bev: 2,
      ramp: 'gold',
      tone: 0.46,
    });
    t.noise(0.14, 20, 2).grain(0.06);
    return t.cut();
  });
// a door that wants a card of its own colour
export const lock = (ramp, lit) =>
  once('lock' + ramp, () => {
    const t = new Relief(64, 96, ramp, 0.34);
    t.box(0, 0, 64, 96, { z: 3, bev: 3, tone: 0.4 })
      .box(6, 6, 52, 26, { z: 2, bev: 3, tone: 0.46 })
      .box(6, 64, 52, 26, { z: 2, bev: 3, tone: 0.46 })
      .hole(6, 37, 52, 22, { z: 2, bev: 2, ramp: 'steel', tone: 0.14 })
      .box(20, 42, 24, 12, { z: 2, bev: 2, ramp: 'steel', tone: 0.5 })
      .lit(23, 47, 18, 2, () => LT.black)
      .lit(50, 45, 4, 6, () => lit);
    t.rivets(
      [
        [4, 34],
        [59, 34],
        [4, 62],
        [59, 62],
      ],
      2,
      { tone: 0.6 },
    )
      .noise(0.2, 12, 5)
      .scratch(10, 9, 'steel', 0.6)
      .dirt(0.4)
      .grain(0.08);
    return t.cut();
  });
/* something to write on: a dark screen in a heavy frame. The words themselves are real text laid over it */
export const board = (w, h, ramp = 'steel', glow = 'toxic', edge = 7) =>
  once(`board${w},${h},${ramp},${glow},${edge}`, () => {
    const t = new Relief(w, h, ramp, 0.34);
    t.box(0, 0, w, h, { z: 4, bev: 3, tone: 0.42 })
      .noise(0.2, 14, 3)
      .scratch((w / 14) | 0, 10, 'steel', 0.7);
    t.hole(edge, edge, w - edge * 2, h - edge * 2, { z: 4, bev: 2, ramp: 'steel', tone: 0.08 });
    t.rivets(
      [
        [4, 4],
        [w - 4, 4],
        [4, h - 4],
        [w - 4, h - 4],
      ],
      1.8,
      { tone: 0.7 },
    ).dirt(0.4);
    const o = t.cut({ wrap: false }),
      e = edge + 2;
    for (let x = e; x < w - e; x++)
      for (let y = e; y < h - e; y++)
        o.d[x * h + y] = R[glow] + (y & 1 ? 1 : 0) + (min(x - e, w - e - x, y - e, h - e - y) < 3 ? 1 : 0);
    return o;
  });
// the clock that runs everything. It is always right: redraw it when the minute changes
export function clock(size = 192, time = new Date()) {
  const t = new Relief(size, size, 'gold', 0.4),
    c = size / 2,
    r = c - 8;
  t.box(0, 0, size, size, { z: 1, bev: 2, ramp: 'steel', tone: 0.3 }).noise(0.2, 20, 3);
  t.ball(c, c, r + 5, { z: 5, ramp: 'gold', tone: 0.5, flat: 1 }).ball(c, c, r - 3, {
    z: -3,
    ramp: 'bone',
    tone: 0.74,
    flat: 1,
  });
  const o = t.cut({ wrap: false }),
    hand = (a, l, w, k) => {
      for (let q = -10; q < l; q += 0.5)
        for (let s = -w; s <= w; s += 0.5) {
          const x = (c + sin(a) * q + cos(a) * s) | 0,
            y = (c - cos(a) * q + sin(a) * s) | 0;
          o.d[x * size + y] = k;
        }
    };
  for (let i = 0; i < 60; i++) {
    const a = (i / 30) * PI,
      big = i % 5 === 0;
    for (let q = r - (big ? 22 : 13); q < r - 7; q += 0.5)
      for (let s = big ? -2 : 0; s <= (big ? 2 : 0); s++)
        o.d[((c + sin(a) * q + cos(a) * s) | 0) * size + ((c - cos(a) * q + sin(a) * s) | 0)] = big
          ? LT.black
          : R.steel + 4;
  }
  const m = (time.getMinutes() / 30) * PI;
  hand(((time.getHours() % 12) / 6) * PI + m / 12, r * 0.5, 4, LT.black);
  hand(m, r * 0.78, 2.6, LT.black);
  for (let x = -5; x <= 5; x++)
    for (let y = -5; y <= 5; y++) if (hypot(x, y) < 5) o.d[(c + x) * size + c + y] = LT.red;
  return o;
}
// floors of their own
export const plush = () =>
  once('plush', () => {
    const t = new Relief(64, 64, 'rose', 0.22);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const k = t.i(x, y),
          q = Math.abs((x % 32) - 16) + Math.abs((y % 32) - 16);
        if (q > 11 && q < 15) {
          t.R[k] = R.gold;
          t.T[k] = 0.32;
        }
      }
    t.noise(0.14, 9, 2).grain(0.16);
    return t.cut({ flat: true });
  });
export const parquet = () =>
  once('parquet', () => {
    const t = new Relief(64, 64, 'wood', 0.3),
      r = seeded(6);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++)
        for (let b = 0; b < 4; b++)
          (i + j) % 2
            ? t.box(i * 32 + b * 8, j * 32, 8, 32, { z: 1, bev: 1, tone: 0.28 + r() * 0.14 })
            : t.box(i * 32, j * 32 + b * 8, 32, 8, { z: 1, bev: 1, tone: 0.28 + r() * 0.14 });
    t.noise(0.14, 12, 4).dirt(0.5).grain(0.08);
    return t.cut({ flat: true });
  });
export { wall, floor };
