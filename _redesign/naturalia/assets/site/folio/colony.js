/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An animal made of a great many small ones: a float, two rows of swimming bells, and then the long stem with everybody else on it,
// the ones that eat, the ones that shelter them, the ones that fish. No single one of them could live alone.
import { blend, dye } from './dyes.js';
import { curve, Form } from './form.js';
import { clamp, dice, mix, smooth, TAU } from './sums.js';

const STEM = 30; // joints down the stem
const BELLS = [0.055, 0.3]; // where the bells sit
const CREW = [0.315, 0.985]; // and where the rest live

// tall: how long it is for its width of about one. It hangs from 0 down to -tall
// It is a lot of work, so it stops for breath now and then: call next() until it is done
export function* colony({ tall = 4.2, bells = 9, groups = 34, seed = 3 }) {
  const f = new Form();
  const r = dice(seed);
  f.joint('root', [0, 0, 0]);
  const sway = (t) =>
    0.17 * Math.sin(t * 7.4 - 0.4) * smooth(0.16, 0.5, t) + 0.05 * Math.sin(t * 17) * smooth(0.3, 0.6, t);
  const stem = curve(
    Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      return [
        sway(t),
        -0.05 - t * (tall - 0.12),
        0.03 * Math.sin(t * 11),
        mix(0.024, 0.011, t) * (t > 0.97 ? 0.6 : 1),
      ];
    }),
  );
  f.chain('s', stem, STEM, 'root');
  const span = [f.names.s0, STEM];
  const joint = (t) => f.names.s0 + clamp(t) * (STEM - 1);
  const along = (t) => () => t;
  f.tube({
    path: stem,
    span,
    rings: 420,
    sides: 14,
    dye: (u, v) => blend('rose', 'madder', 0.3 + 0.4 * Math.sin(v * 260)),
    kind: 4,
    along: (u, v) => v,
  });
  // the float: a drop of gas with a red cap
  f.tube({
    path: [
      [0, 0.105, 0, 0.004],
      [0, 0.095, 0, 0.03],
      [0, 0.05, 0, 0.056],
      [0, -0.01, 0, 0.062],
      [0, -0.065, 0, 0.046],
      [0, -0.11, 0, 0.02],
    ],
    rings: 50,
    sides: 34,
    kind: 10,
    dye: (u, v) => blend('madder', 'cream', smooth(0.16, 0.42, v + 0.05 * Math.sin(u * TAU * 8))),
    gloss: 1,
    tone: 1.05,
  });
  // the swimming bells, left and right by turns, the youngest at the top
  const many = bells * 2;
  for (let i = 0; i < many; i++) {
    if (i % 6 === 0) yield;
    const k = i / (many - 1);
    const t = mix(...BELLS, k);
    const p = stem(t);
    const s = i % 2 ? 1 : -1;
    const big = mix(0.115, 0.235, Math.pow(k, 0.7)) * (i > many - 3 ? 0.94 : 1);
    const a = s * mix(0.5, 0.92, k); // how far it leans out from straight down
    const way = [Math.sin(a), -Math.cos(a) * 0.62 + 0.1];
    const z = 0.05 * Math.sin(i * 2.4);
    const hip = f.joint(`bell${i}`, [p[0], p[1], z], span[0] + Math.round(t * (STEM - 1)));
    const at = (d) => [p[0] + way[0] * big * d, p[1] + way[1] * big * d, z];
    const glass = (u, v) =>
      blend(
        'bone',
        'sky',
        0.18 + 0.75 * smooth(0.5, 1, v) + 0.25 * Math.pow(Math.abs(Math.sin(u * TAU * 2)), 3),
      );
    f.tube({
      path: [
        [...at(0.06), big * 0.1],
        [...at(0.2), big * 0.3],
        [...at(0.5), big * 0.43],
        [...at(0.86), big * 0.45],
        [...at(1.14), big * 0.37],
        [...at(1.25), big * 0.24],
      ],
      joint: hip,
      rings: 34,
      sides: 40,
      section: (b, v) => 1 + 0.1 * Math.cos(b * 4 + 0.6) * (1 - v * 0.6),
      flat: 0.85,
      kind: 10,
      dye: glass,
      gloss: 1,
      along: along(t),
    });
    // the rim, and the dark of the opening
    f.tube({
      path: [
        [...at(1.22), big * 0.25],
        [...at(1.27), big * 0.262],
        [...at(1.31), big * 0.245],
      ],
      joint: hip,
      rings: 6,
      sides: 34,
      dye: dye.sea,
      tone: 1.2,
      along: along(t),
    });
    f.tube({
      path: [
        [...at(1.3), big * 0.24],
        [...at(1.24), big * 0.16],
        [...at(1.18), 0.002],
      ],
      joint: hip,
      rings: 8,
      sides: 26,
      dye: dye.indigo,
      deep: 0.7,
      along: along(t),
    });
    // four canals from its crown to its rim, laid on the glass
    for (let c = 0; c < 4; c++) {
      const b = (c / 4) * TAU + 0.5;
      const side = [-way[1], way[0]];
      const on = (d, w) => {
        const o = at(d);
        const h = big * w * 1.015;
        return [
          o[0] + side[0] * Math.sin(b) * h,
          o[1] + side[1] * Math.sin(b) * h,
          z + Math.cos(b) * h * 0.86,
          big * 0.013,
        ];
      };
      f.tube({
        path: [
          on(0.14, 0.2),
          on(0.3, 0.375),
          on(0.52, 0.45),
          on(0.86, 0.462),
          on(1.1, 0.395),
          on(1.24, 0.26),
        ],
        joint: hip,
        rings: 30,
        sides: 6,
        dye: dye.madder,
        along: along(t),
      });
    }
  }
  // and the crew: one of each kind to a place, again and again, smaller and closer towards the end
  for (let i = 0; i < groups; i++) {
    if (i % 7 === 0) yield;
    const k = i / (groups - 1);
    const t = mix(...CREW, Math.pow(k, 0.92));
    const p = stem(t);
    const j = joint(t);
    const s = i % 2 ? 1 : -1;
    const big = mix(1.18, 0.5, k) * (0.86 + 0.28 * r());
    const own = along(t);
    // a leaf that shelters them
    for (const [turn, much] of [
      [0.35, 1],
      [-0.5, 0.72],
    ]) {
      const a = s * (1.15 + turn) + (r() - 0.5) * 0.3;
      const [wx, wy] = [Math.sin(a), -Math.cos(a) * 0.55 - 0.2];
      const long = 0.165 * big * much;
      f.skin({
        us: 14,
        vs: 18,
        joint: j,
        at: (u, v) => {
          const w = (u - 0.5) * 2;
          const wide = 0.42 * long * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94)), 0.62);
          const l = v * long;
          return [
            p[0] + wx * l - wy * w * wide,
            p[1] + wy * l + wx * w * wide,
            p[2] + 0.055 * big * (1 - w * w * 0.8) * Math.sin(v * 2.6) - 0.02,
          ];
        },
        flip: true,
        skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * 26 + Math.abs(u - 0.5) * 6],
        run: [0.4, 1, 1, 0],
        kind: 8,
        dye: (u, v) => blend('bone', 'verdigris', 0.15 + 0.6 * v),
        tone: 1.32,
        gloss: 0.8,
        along: own,
      });
    }
    // one that eats: a trumpet with a yellow mouth
    {
      const a = -s * (0.7 + 0.35 * r());
      const [wx, wy] = [Math.sin(a), -Math.cos(a)];
      const long = 0.15 * big;
      const l = (d, w, bend = 0) => [
        p[0] + wx * long * d + bend * wy * long,
        p[1] + wy * long * d - bend * wx * long,
        p[2] + 0.05 * d * big,
        w * big,
      ];
      f.tube({
        path: [
          l(0, 0.008),
          l(0.3, 0.018, 0.08),
          l(0.62, 0.024, 0.12),
          l(0.86, 0.015, 0.06),
          l(1, 0.03, 0),
          l(1.03, 0.033, 0),
        ],
        joint: j,
        rings: 34,
        sides: 18,
        dye: (u, v) =>
          blend(blend('madder', 'orange', smooth(0.2, 0.7, v)), 'gamboge', smooth(0.84, 0.94, v)),
        kind: 4,
        tone: 1.12,
        along: own,
      });
      f.tube({
        path: [l(1.03, 0.031), l(0.97, 0.018), l(0.9, 0.001)],
        joint: j,
        rings: 6,
        sides: 16,
        dye: dye.madder,
        deep: 0.75,
        along: own,
      });
    }
    // a bunch of the ones that will be new colonies one day
    if (i % 3 === 1)
      for (let c = 0; c < 11; c++) {
        const b = c * 2.4;
        const w = 0.03 * big * Math.sqrt(c / 11);
        f.ball({
          at: [
            p[0] + s * 0.03 * big + Math.cos(b) * w,
            p[1] - 0.035 * big - c * 0.006 * big,
            p[2] + 0.045 * big + Math.sin(b) * w,
          ],
          r: 0.0125 * big * (0.8 + 0.3 * r()),
          joint: j,
          sides: 12,
          rings: 8,
          dye: c % 3 ? dye.gamboge : dye.orange,
          gloss: 1,
          along: own,
        });
      }
    // and one that fishes: a line hung with small red hooks, all on one side
    if (i % 2 === 0 || k > 0.8) {
      const long = (0.36 + 0.5 * r()) * big;
      const out = s * (0.1 + 0.26 * r());
      const line = curve([
        [p[0], p[1], p[2], 0.0068 * big],
        [p[0] + out * 0.55, p[1] - long * 0.12, p[2] - 0.03, 0.0066 * big],
        [p[0] + out * 0.95, p[1] - long * 0.4, p[2] - 0.05, 0.0058 * big],
        [p[0] + out * 0.9, p[1] - long * 0.75, p[2] - 0.05, 0.0046 * big],
        [p[0] + out * 1.12, p[1] - long, p[2] - 0.05, 0.002 * big],
      ]);
      const n = `f${i}_`;
      f.chain(n, line, 5, Math.round(j));
      const own2 = [f.names[`${n}0`], 5];
      f.tube({ path: line, span: own2, rings: 60, sides: 7, dye: dye.rose, along: own });
      const hooks = Math.round(7 + long * 13);
      for (let h = 1; h < hooks; h++) {
        const d = h / hooks;
        const q = line(d);
        const w = s * (0.03 + 0.02 * Math.sin(h * 2)) * big * (1.1 - d * 0.5);
        f.tube({
          path: [
            [q[0], q[1], q[2], 0.0022],
            [q[0] + w * 0.6, q[1] - 0.008, q[2] + 0.004, 0.0022],
            [q[0] + w, q[1] - 0.03 * big, q[2] + 0.006, 0.0068 * big],
            [q[0] + w * 0.92, q[1] - 0.045 * big, q[2] + 0.006, 0.0064 * big],
            [q[0] + w * 0.8, q[1] - 0.058 * big, q[2] + 0.006, 0.001],
          ],
          joint: own2[0] + d * 4,
          rings: 14,
          sides: 7,
          dye: (u, v) => blend('cream', h % 4 ? 'madder' : 'orange', smooth(0.25, 0.5, v)),
          along: own,
        });
      }
    }
  }
  const chains = Object.keys(f.names).filter((n) => /^f\d+_[1-4]$/.test(n));
  return {
    form: f,
    tall,
    bells: many,
    // act: how hard the bells beat. more: which bell answers by itself, and how much
    pose: (t, m, act = 0, more) => {
      for (let j = 2; j < STEM; j++) m(`s${j}`, 0, 0, 0.011 * Math.sin(t * 0.7 - j * 0.42));
      for (let i = 0; i < many; i++) {
        const beat =
          act * Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 - i * 0.9), 2) + (more?.bell === i ? more.much : 0);
        m(`bell${i}`, 0, 0, (i % 2 ? -1 : 1) * 0.12 * beat, [
          1 - 0.22 * beat,
          1 - 0.12 * beat,
          1 - 0.22 * beat,
        ]);
      }
      chains.forEach((n, i) => m(n, 0, 0, 0.05 * Math.sin(t * 0.9 - (i % 4) * 0.8 + i * 0.4)));
    },
  };
}
