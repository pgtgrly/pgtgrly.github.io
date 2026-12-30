/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whale: a humpback, lying along x with her head to the right, 24 long. One net for the body, two for the long arms and
// one for the flukes. She bends along a chain of bones, from the head to the tail.
import { forms } from './forms.js';
import { carry, place } from './rig.js';
import { CHAIN } from './hide.js';

const { sin, cos, PI, max, min, abs } = Math;
const smooth = (a, b, x) => {
  const t = min(1, max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
export const HALF = 12;
const NOSE = HALF; // she lies from x = 12 to x = -12
// [part from the nose, how high above the middle line, how deep below it, how wide]
const SHAPE = [
  [0, 0.1, 0.1, 0.16],
  [0.02, 0.42, 0.55, 0.75],
  [0.07, 0.72, 1.35, 1.3],
  [0.14, 1.0, 2.1, 1.85],
  [0.22, 1.5, 2.6, 2.3],
  [0.32, 1.9, 2.75, 2.5],
  [0.45, 2.0, 2.45, 2.35],
  [0.58, 1.75, 1.85, 1.9],
  [0.7, 1.3, 1.2, 1.3],
  [0.82, 0.85, 0.72, 0.72],
  [0.93, 0.5, 0.42, 0.34],
  [1, 0.26, 0.24, 0.2],
];
function girth(t) {
  let i = 0;
  while (i < SHAPE.length - 2 && t > SHAPE[i + 1][0]) i++;
  const a = SHAPE[i],
    b = SHAPE[i + 1],
    k = smooth(a[0], b[0], t) * 0.4 + 0.6 * min(1, max(0, (t - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((j) => mix(a[j], b[j], k));
}
const bones = (x) => ((NOSE - x) / (HALF * 2)) * (CHAIN - 1.001);

export function nets(fine) {
  const body = {
    flip: -1,
    nu: 40 * fine,
    nv: 56 * fine,
    f(u, v) {
      const t = v ** 1.12,
        a = u * 2 * PI, // 0 at the back, half way at the belly
        [up, low, wide] = girth(t);
      const c = cos(a),
        s = sin(a);
      let y = c > 0 ? c ** 0.85 * up : -(abs(c) ** 0.8) * low,
        z = s * wide;
      // the mouth is a step that rises towards the eye, and the upper jaw is narrower than the throat
      const jaw = smooth(0.27, 0.0, t),
        line = mix(-0.35, 0.18, smooth(0, 0.2, t));
      const upper = smooth(line - 0.1, line + 0.12, y);
      z *= 1 - 0.3 * jaw * upper;
      const lip = Math.exp(-(((y - line) / 0.16) ** 2)) * jaw;
      z *= 1 - 0.16 * lip;
      // knobs on the snout, a small fin far behind
      if (t < 0.2 && y > 0.1)
        y += 0.07 * max(0, sin(t * 150)) * max(0, sin(a * 7 + 1)) * smooth(0.0, 0.04, t);
      y += 0.62 * Math.exp(-(((t - 0.66) / 0.035) ** 2)) * max(0, c) ** 14;
      const x = NOSE - t * HALF * 2;
      const pale = smooth(0.1, -0.75, c + 0.18 * sin(t * 31)) * (1 - 0.7 * smooth(0.55, 0.9, t));
      return [[x, y, z], [t, u], bones(x), pale];
    },
  };
  const flat = (at, bend, tone, flip) => ({
    flip,
    nu: 14 * fine,
    nv: 10 * fine,
    f(u, v) {
      // round the thin rim: u goes round it, v from the root to the tip
      const [c, w, d, dir] = at(v),
        a = u * 2 * PI,
        p = cos(a) * w,
        q = sin(a) * d;
      const x = c[0] + p;
      return [[x, c[1] + q * dir[1], c[2] + q * dir[2]], [u, v * 0.6], bend, sin(a) * tone > 0 ? 0.1 : 0.95];
    },
  });
  const arm = (side) =>
    flat(
      (v) => {
        const w = mix(0.85, 0.5, v) * Math.sqrt(1 - min(0.999, v) ** 6) * (1 + 0.09 * sin(v * 26));
        const c = [5.0 - 2.6 * v ** 1.3 - 0.6 * v, -1.35 - 3.2 * v ** 1.15, side * (1.75 + 2.6 * v ** 0.8)];
        return [c, w, 0.2 * (1 - 0.7 * v), [0, 0.62, side * 0.78]];
      },
      bones(4.5),
      1,
      side,
    );
  const fluke = (side) =>
    flat(
      (v) => {
        const w = mix(0.62, 0.05, v ** 1.4) * 1.35 * (0.55 + 0.45 * sin(min(1, v * 1.4 + 0.25) * PI * 0.5));
        const c = [-HALF - 0.1 - 1.9 * v ** 1.6 + 0.35 * v, 0.05 + 0.12 * sin(v * 3), side * 4.1 * v];
        return [c, w + 0.02, 0.14 * (1 - 0.85 * v), [0, 1, 0]];
      },
      CHAIN - 1.01,
      -1,
      side,
    );
  return [body, arm(1), arm(-1), fluke(1), fluke(-1)];
}

const at = (i) => NOSE - (HALF * 2 * i) / (CHAIN - 1);
const REST = Array.from({ length: CHAIN }, (_, i) => [
  [at(i), 0, 0],
  [at(i) - 1, 0, 0],
  [0, 0, 1],
]);

// how she lies: `beat` is where the tail is in its stroke, `bend` curls her (nose up), `side` turns her along herself
export function posed(out, { at: to, turn = 0, lean = 0, size = 1, beat = 0, bend = 0, power = 1 }) {
  let x = 0,
    y = 0,
    a = 0;
  const dots = [],
    long = (HALF * 2) / (CHAIN - 1);
  for (let i = 0; i < CHAIN; i++) {
    const t = i / (CHAIN - 1);
    a = bend * (0.5 - t) + power * 0.42 * t * t * sin(beat - t * 2.6);
    dots.push([x, y, a]);
    x -= cos(a) * long;
    y -= sin(a) * long;
  }
  const mid = dots[5];
  dots.forEach(([px, py, angle], i) => {
    const p = [px - mid[0] + at(5), py - mid[1], 0];
    carry(out, i, REST[i], [p, [p[0] - cos(angle), p[1] - sin(angle), 0], [0, 0, 1]]);
  });
  place(out, CHAIN, { at: to, turn, lean, size });
  return out;
}

// her eye, and the barnacles on her chin
export function eye() {
  const f = forms(),
    bone = bones(6.05);
  for (const s of [1, -1]) {
    const c = [6.05, 0.02, s * 2.06];
    f.ball(c, [0.44, 0.3, 0.16], { hue: [0.05, 0.075, 0.11], gloss: 0.5, bone, fine: 14 });
    f.ball([c[0], c[1] - 0.01, c[2] + 0.055 * s], [0.27, 0.2, 0.15], {
      hue: [0.012, 0.016, 0.03],
      gloss: 1.8,
      bone,
      fine: 14,
    });
    f.ball([c[0] + 0.02, c[1] - 0.02, c[2] + 0.135 * s], [0.13, 0.13, 0.09], {
      hue: [0.16, 0.1, 0.05],
      gloss: 1.4,
      bone,
      fine: 12,
    });
    f.ball([c[0] + 0.02, c[1] - 0.02, c[2] + 0.19 * s], [0.085, 0.07, 0.05], {
      hue: [0.004, 0.005, 0.01],
      gloss: 2,
      bone,
      fine: 10,
    });
    f.ball([c[0] + 0.09, c[1] + 0.075, c[2] + 0.225 * s], 0.032, {
      hue: [0.75, 1, 0.95],
      gloss: -1.3,
      bone,
      fine: 6,
    });
  }
  return f.done();
}
