/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the birds can make. Each shape fills in where every bird belongs right now: shape.place(time, flock).
import { rng } from '../kit/shape.js';
import { LENS } from './birds.js';

const TAU = Math.PI * 2;

// A flock is a cloth: birds lie on a few thin sheets that fold over themselves, so it goes dark along the folds and pale between them.
// box: { x, y, w, h } on the page, which may move. back: how far off it is, deep: how much of that differs from fold to fold
export function cloth(box, { seed = 1, sheets = 3, tone = 0.3, deep = 260, back = 320, drift = 1 } = {}) {
  const r = rng(seed);
  const S = Array.from({ length: sheets }, () => ({
    a: r() * TAU,
    b: r() * TAU,
    c: 0.75 + r() * 0.6,
    d: r() * TAU,
    lift: (r() - 0.5) * 0.4,
  }));
  return {
    place(time, { goal, look, own }, from, to) {
      const T = time * drift;
      for (let i = from; i < to; i++) {
        const k = i * 4;
        const s = S[i % sheets];
        const u = own[k] * 2 - 1;
        const v = own[k + 1] * 2 - 1;
        const w = own[k + 2] - 0.5;
        // the outline: broad in the middle, drawn out to a point at one end
        const wide = Math.sqrt(Math.max(0, 1 - u * u)) * (0.72 + 0.28 * Math.sin(u * 2.6 + s.a + T * 0.21));
        const f1 = Math.sin(u * 4.3 * s.c + v * 2.1 + s.b + T * 0.43);
        const f2 = Math.sin(v * 3.6 + u * 2.7 + s.d - T * 0.37);
        const f3 = Math.sin(u * 7.1 - v * 3.3 + s.a + T * 0.61);
        const x = u + 0.2 * f1 + 0.05 * f3;
        const y =
          v * wide * 0.8 +
          0.2 * f2 * (0.35 + wide) +
          0.06 * f3 +
          s.lift * wide +
          0.18 * Math.sin(u * 2.2 + T * 0.17 + 1);
        goal[k] = box.x + box.w * (0.5 + 0.46 * x) + w * 10;
        goal[k + 1] = box.y + box.h * (0.5 + 0.5 * y) + w * 8;
        goal[k + 2] = deep * (f1 * 0.6 + f2 * 0.4) - back + w * 60;
        // a band of turning wings runs along it every few seconds
        const band = Math.sin(u * 3.1 + v * 1.4 - T * 1.3 + s.a);
        goal[k + 3] = tone + 0.5 * Math.max(0, band) ** 6;
        const turn = 0.5 * f2 + 0.35 * f1;
        look[i * 2] = Math.cos(turn);
        look[i * 2 + 1] = Math.sin(turn);
      }
    },
  };
}

// Whoever isn't needed: another flock, a long way off over the trees
export const far = ({ w, h, wide, short }) =>
  cloth(
    {
      x: w * (wide ? 0.3 : -0.05),
      y: h * (wide ? 0.42 : short ? 0.735 : 0.68),
      w: w * (wide ? 0.9 : 1.1),
      h: h * (wide ? 0.3 : 0.1),
    },
    { seed: 8, tone: 0.2, back: 1000, deep: 160 },
  );

// Birds that hold a drawing: `points` on the page. The whole of it hangs on moving air, and a ripple of turning wings goes through it now and then
export function drawing(points, { z = 0, sway = 1, tone = 0.96, every = 9 } = {}) {
  let n = 0;
  let P = null;
  const shape = {
    shift: null, // the whole of it moved by [x, y]
    loose: 1, // how far they stray from their places
    // other points for the same birds
    set(list) {
      n = Math.max(1, list.length);
      P = new Float32Array(n * 2);
      list.forEach((p, i) => P.set(p, i * 2));
      return shape;
    },
    place(time, { goal, look, own }, from, to) {
      const sweep = ((time % every) / every) * 3200 - 600;
      const [mx, my] = shape.shift ?? [0, 0];
      for (let i = from, j = 0; i < to; i++, j++) {
        const k = i * 4;
        const x = P[(j % n) * 2];
        const y = P[(j % n) * 2 + 1];
        const swing = Math.sin(x * 0.0052 + y * 0.0031 - time * 0.55);
        const flap = Math.sin(x * 0.011 - y * 0.006 - time * 0.9);
        const round = own[k] * TAU + time * (1.1 + own[k + 1]);
        const loose = shape.loose * (1.1 + 6.4 * own[k + 2] ** 6) * Math.min(1, 0.4 + 0.6 * sway);
        goal[k] = x + mx + sway * 3 * flap + Math.cos(round) * loose;
        goal[k + 1] = y + my + sway * 6 * swing + Math.sin(round) * loose;
        goal[k + 2] = z + sway * 60 * swing + (own[k + 3] - 0.5) * 30;
        const near = 1 - Math.abs(x + y * 0.5 - sweep) / 90;
        goal[k + 3] = near > 0 && tone <= 1 ? tone - 0.75 * near : tone;
        const turn = 0.24 * swing - 0.1 + 0.1 * flap;
        look[i * 2] = Math.cos(turn);
        look[i * 2 + 1] = Math.sin(turn);
      }
    },
  };
  return shape.set(points);
}

// The whole flock wheeling round you: the far side drifts one way, the near side goes past close by the other way
export function wheel({ x, y, wide, tall, near = 760 }) {
  return {
    place(time, { goal, look, own }, from, to) {
      for (let i = from; i < to; i++) {
        const k = i * 4;
        const a = own[k] * TAU + time * 0.16;
        const thick = own[k + 1] - 0.5;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const swell = 0.62 + 0.38 * Math.sin(a * 2 + 0.6 + time * 0.1);
        const out = 1 + 0.34 * (own[k + 2] - 0.5) + 0.08 * Math.sin(a * 5 + time * 0.5);
        const z = -s * out * (near + 420) + (near - 420) - 120 * thick;
        const pull = (LENS - z) / LENS; // so that the near ones stay on the page
        goal[k] = x + c * out * wide * (0.62 + 0.38 * pull);
        goal[k + 1] =
          y +
          (thick * tall * swell +
            tall * 0.34 * Math.sin(a * 2 - time * 0.23) +
            tall * 0.1 * Math.sin(a * 7 + thick * 4 - time)) *
            (0.5 + 0.5 * pull);
        goal[k + 2] = z;
        const band = Math.sin(a * 6 - time * 1.7 + thick * 3);
        goal[k + 3] = 0.3 + 0.65 * Math.max(0, band) ** 4;
        look[i * 2] = s;
        look[i * 2 + 1] = 0.3 * Math.cos(a * 2);
      }
    },
  };
}

// a place for some of the birds whose shape can change while the others stay as they are
export const slot = (shape) => ({
  now: shape,
  place(...all) {
    this.now.place(...all);
  },
});

// several shapes at once, each with its own share of the birds: [[shape, how many], …]. Whoever is left goes to the last one
export const together = (...list) => ({
  place(time, flock) {
    let from = 0;
    list.forEach(([shape, many], i) => {
      const to = i === list.length - 1 ? flock.most : Math.min(flock.most, from + many);
      shape.place(time, flock, from, to);
      from = to;
    });
  },
});
