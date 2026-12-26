/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flower that keeps opening, and a ring of small ones that open, drop their petals and start again.
import * as T from '../kit/three.min.js';
import { V, at, ball, join, paint, pipe } from '../kit/geo.js';
import { TAU, clamp, mix, smooth } from '../kit/shape.js';
import { drum, petal, put } from '../parts.js';
import { HIGH } from '../turntable.js';

const S = Math.sin,
  C = Math.cos;

export default {
  k: 34,
  m: 13,
  F: 13,
  voice: 'petals',
  back: '#ffb98a',
  top: ['#0d5b46', '#0f6a51'],
  n: 68,
  side: '#0a4434',
  rim: ['#ffd9b0', '#7d1149'],
  text: 'Writing',
  table: '#f0357a',
  edge: '#7d1149',
  both: true,
  base: () => [...drum(2.75, HIGH, 0.72, ['#0d5b46'], 34, '#0a4434')],
  lean: [3.6, HIGH],
  *slots(use) {
    // small flowers opening, one of thirty-four stages at each place
    for (let f = 0; f < 34; f++) {
      yield;
      const p = f / 34,
        up = smooth(0, 0.22, p),
        open = smooth(0.2, 0.58, p),
        gone = smooth(0.74, 0.93, p),
        h = 0.15 + 0.62 * up - 0.25 * smooth(0.9, 1, p),
        G = [
          paint(pipe([V(0, 0, 0), V(0.03 * S(f), h * 0.5, 0.02), V(0, h, 0)], 0.022, 6, 6), '#2e9a54', 0.6),
        ],
        n = 6;
      for (let i = 0; i < n; i++) {
        const fall = clamp(gone * 1.6 - i * 0.1),
          g = petal(
            0.34 * (0.35 + 0.65 * up),
            0.13 * (0.4 + 0.6 * up),
            mix(0.02, 1.05, open),
            mix(-0.35, 0.75, open),
            0.9,
            '#ffd23c',
            i % 2 ? '#ff4d86' : '#ff7aa5',
            5,
            3,
          );
        g.translate(0, 0, 0.02);
        g.rotateY((i / n) * TAU);
        g.translate(0, mix(h, 0.03, fall * fall), 0);
        if (fall < 0.98) {
          if (fall) {
            const a = (i / n) * TAU;
            g.translate(S(a) * fall * 0.16, 0, C(a) * fall * 0.16);
          }
          G.push(g);
        }
      }
      G.push(paint(at(ball(0.05 + 0.02 * open, 10, 8), 0, h + 0.02, 0), '#ffd23c', 0.7));
      for (const s of [1, -1]) {
        const g = petal(0.3 * up + 0.05, 0.06, 0.5, 0.7, 0.6, '#1c7a40', '#4ac06a', 4, 2);
        g.rotateY(s * 1.4);
        G.push(g);
      }
      use(
        f,
        G.map((g) => put(g, 0, HIGH, 3.6)),
      );
    }
  },
  *odd(add, _, fine) {
    // and a bloom laid out like a sunflower's: every petal stands thirteen thirty-fourths of a turn from the last, so each flash moves each petal into the place of the next one out
    const N = fine > 1 ? 150 : 230,
      G = [];
    for (let n = 1; n < N; n++) {
      const a = n / N,
        r = 2.35 * Math.pow(a, 0.62),
        y = 0.72 + 1.25 * (1 - Math.pow(a, 1.35)),
        L = (0.16 + 0.8 * Math.pow(a, 0.75)) * smooth(0, 0.05, a) * (1 - smooth(0.95, 1, a) * 0.8),
        c = new T.Color('#ffd23c')
          .lerp(new T.Color('#ff6a3c'), smooth(0.02, 0.3, a))
          .lerp(new T.Color('#e01f72'), smooth(0.25, 0.75, a))
          .lerp(new T.Color('#8a1a78'), smooth(0.8, 1, a)),
        g = petal(
          L,
          L * 0.36,
          mix(0.05, 1.35, Math.pow(a, 0.8)),
          mix(-0.5, 0.55, a),
          0.75,
          c.clone().multiplyScalar(0.62),
          c.clone().lerp(new T.Color('#ffe3c2'), 0.28),
          6,
          4,
        );
      g.translate(0, y - 0.1, r * 0.78);
      g.rotateY((-n * TAU * 13) / 34);
      G.push(g);
      if (n % 40 === 0) yield;
    }
    G.push(paint(at(ball(1, 40, 20), 0, 0.72, 0, 0, 0, 0, [2.2, 1.05, 2.2]), '#7d1149', 0.8));
    add(join(G));
  },
};
