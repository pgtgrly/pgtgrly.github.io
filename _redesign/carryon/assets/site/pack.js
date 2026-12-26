/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Packs the name: every letter is things from a suitcase, lying just so. Each function fills a space w by h round (0, 0).
import { arc, curve, mix } from './forge.js';
import {
  between,
  brick,
  cable,
  compasses,
  headphones,
  pencil,
  plug,
  rule,
  torch,
  tripod,
} from './things/desk.js';
import { belt, shoe, umbrella } from './things/dress.js';
import { BALANCE, COGS, balance, clock, cog, engine, track, wagon } from './things/play.js';
import { flask, fork, spoon } from './things/table.js';
import { comb, hairbrush, toothbrush, toothpaste } from './things/wash.js';

const { PI, min } = Math;

// each letter gives a list of [what it is, how it lies, how it is made]. `w` is wide, `h` high, `k` how thick its parts are
const LETTERS = {
  // an umbrella and headphones
  P: (w, h, k) => [
    ['umbrella', { x: -w / 2 + 0.36 * k, z: 0.3 }, (f) => umbrella(f, h * 0.97, 0.72 * k)],
    [
      'headphones',
      { x: -w / 2 + 0.55 * k, y: h * 0.235, z: -0.4 },
      (f) => headphones(f, w - 0.55 * k, h * 0.53),
    ],
  ],
  // a flask, a belt, a comb
  R: (w, h, k) => [
    ['flask', { x: -w / 2 + 0.42 * k, z: -0.3 }, (f) => flask(f, h, 0.84 * k)],
    // the belt leans on the flask, and the comb starts where they touch
    ['belt', { x: w * 0.13, y: h * 0.235, z: 0.6 }, (f) => belt(f, w * 0.74, h * 0.53, 0.6)],
    [
      'comb',
      { z: -0.6 },
      (f) =>
        between(f, [w / 2 - 0.24 * k, -h / 2 + 0.04], [-w * 0.1, 0.045 * h], (g, l) => comb(g, l, 0.7 * k)),
    ],
  ],
  // a tripod
  A: (w, h) => [['tripod', { z: 0.1 }, (f) => tripod(f, w, h)]],
  // toothpaste, a toothbrush, a hairbrush
  N: (w, h, k) => [
    ['toothpaste', { x: -w / 2 + 0.38 * k, z: -0.5 }, (f) => toothpaste(f, h, 0.76 * k)],
    [
      'toothbrush',
      { z: 0.5 },
      (f) =>
        between(f, [w / 2 - 0.5 * k, -h / 2 + 0.1], [-w / 2 + 0.5 * k, h / 2 - 0.02], (g, l) =>
          toothbrush(g, l, 0.62 * k),
        ),
    ],
    ['hairbrush', { x: w / 2 - 0.38 * k, z: -0.4 }, (f) => hairbrush(f, h, 0.78 * k)],
  ],
  // a folding rule and a pencil
  A2: (w, h, k) => [
    ['rule', { z: 0.2 }, (f) => rule(f, w, h)],
    ['pencil', { y: -h * 0.17, z: 0.65, rz: -PI / 2 }, (f) => pencil(f, w * 0.78, 0.17 * k)],
  ],
  // a fork and a spoon
  V: (w, h, k) => [
    [
      'fork',
      { z: 0.2 },
      (f) => between(f, [-0.03 * k, -h / 2], [-w / 2 + 0.4 * k, h / 2], (g, l) => fork(g, l, 0.72 * k)),
    ],
    [
      'spoon',
      { z: -0.3 },
      (f) => between(f, [0.03 * k, -h / 2], [w / 2 - 0.4 * k, h / 2], (g, l) => spoon(g, l, 0.78 * k)),
    ],
  ],
  // the charger of a laptop
  G: (w, h) => [
    [
      'charger',
      { z: 0 },
      (f) => {
        const slim = w < 2.6,
          from = slim ? 0.8 : 0.62,
          to = PI * 2 - 0.42,
          lane = (q) =>
            arc(
              0,
              0,
              w / 2 - 0.12 - q * (slim ? 0.17 : 0.2),
              h / 2 - 0.14 - q * 0.2,
              from,
              to,
              60,
              q * 0.05 - 0.05,
            );
        const line = [
            ...lane(0),
            ...turn(lane(0).at(-1), lane(1).at(-1)),
            ...lane(1).reverse(),
            ...turn(lane(1)[0], lane(2)[0]),
            ...lane(2),
          ],
          end = line.at(-1);
        cable(f, curve([...line.filter((_, i) => i % 3 === 0), end, [w * 0.3, -h * 0.24, 0]], 3), 0.085, 70);
        f.put({ x: w * (slim ? 0.28 : 0.245), y: -h * 0.1 }, () =>
          brick(f, w * (slim ? 0.44 : 0.5), h * (slim ? 0.18 : 0.21), 0.62),
        );
        const [a, b] = lane(0);
        f.put({ x: a[0] + 0.1, y: a[1] - 0.02, rz: Math.atan2(a[1] - b[1], a[0] - b[0]) - PI / 2 }, () =>
          plug(f),
        );
        for (const q of [0.46, 0.7]) {
          const m = lane(1)[Math.round(q * 60)];
          f.put({ x: m[0], y: m[1], rz: from + q * (to - from) }, () =>
            f.box('cloth', 0, 0, 0, 0.74, 0.3, 0.34, 0.08).box('nylon', 0, 0, 0.18, 0.74, 0.26, 0.03, 0.06),
          );
        }
      },
    ],
  ],
  // a pair of compasses
  A3: (w, h) => [['compasses', { z: 0.2 }, (f) => compasses(f, w, h)]],
  // a torch, a clock and one shoe
  R2: (w, h, k) => {
    const slim = w < 2,
      r = min(w * 0.36, h * 0.26),
      at = { x: w * (slim ? 0.2 : 0.17), y: h * 0.24, z: 0.2 },
      wheel = (x, y, z) => ({ x: at.x + (x * r) / 1.2, y: at.y + (y * r) / 1.2, z: at.z + (z * r) / 1.2 });
    return [
      ['torch', { x: -w / 2 + 0.44 * k, z: -0.2 }, (f) => torch(f, h, 0.86 * k)],
      ['clock', at, (f) => clock(f, r, false)],
      ...COGS.map(([x, y, , , z, , pace], i) => ['cog', wheel(x, y, z), (f) => cog(f, i, r), { pace }]),
      ['balance', wheel(...BALANCE, 0), (f) => balance(f, r), { swing: 1.1 }],
      [
        'shoe',
        { x: w * 0.2 + (slim ? 0.1 : 0), y: -h * 0.27, z: 0.1, rz: slim ? -1.05 : -0.86 },
        (f) => shoe(f, h * (slim ? 0.52 : 0.56)),
      ],
    ];
  },
  // a wooden railway
  G2: (w, h) => {
    const slim = w < 2.6,
      X = w / 2 - 0.33,
      Y = h / 2 - 0.33,
      rail = [X, Y],
      on = (a) => ({
        x: X * Math.cos(a),
        y: Y * Math.sin(a),
        rz: Math.atan2(Y * Math.cos(a), -X * Math.sin(a)),
      });
    return [
      [
        'track',
        { z: -0.3 },
        (f) =>
          [
            [0.66, 2.2],
            [2.32, 3.9],
            [4.02, 5.86],
          ].forEach(([a, b]) => track(f, arc(0, 0, X, Y, a, b, 26), 0.62)),
      ],
      [
        'engine',
        { x: w * (slim ? 0.2 : 0.235), y: -h * 0.09, z: 0.2 },
        (f) => engine(f, w * (slim ? 0.6 : 0.56)),
      ],
      ...(slim ? [1.72] : [1.1, 1.86]).map((a) => [
        'wagon',
        { ...on(a), z: -0.3 },
        (f) => wagon(f, 0.98),
        { rail, on: a },
      ]),
    ];
  },
};
// a cable that turns back on itself
const turn = (a, b) => {
  const m = [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5), mix(a[2], b[2], 0.5)];
  return [m];
};

// rows of letters into one list. `rows`: the letters, how high they lie, how wide each is (one number, or one for each), the space between
export function name(rows) {
  const seen = {},
    out = [];
  for (const { letters, y, w, h, gap, k = 1 } of rows) {
    const wide = [...letters].map((_, i) => (Array.isArray(w) ? w[i % w.length] : w));
    let x = -(wide.reduce((s, v) => s + v, 0) + (letters.length - 1) * gap) / 2;
    [...letters].forEach((c, i) => {
      seen[c] = (seen[c] || 0) + 1;
      const make = LETTERS[c + (seen[c] > 1 ? seen[c] : '')] || LETTERS[c],
        mid = x + wide[i] / 2;
      x += wide[i] + gap;
      if (make)
        for (const [what, how, build, more] of make(wide[i], h, k))
          out.push({
            what,
            how: { ...how, x: mid + (how.x || 0), y: y + (how.y || 0) },
            build,
            ...more,
            mid: [mid, y],
          });
    });
  }
  return out;
}

// what they turn out to look like, in daylight
export const PAINT = {
  umbrella: { nylon: '#1f7480', rubber: '#5a3a22' },
  headphones: { plastic: '#d95b3c', leather: '#4a3328', rubber: '#4a3328' },
  flask: { steel: '#3f7a5c', plastic: '#efe2c4' },
  belt: { leather: '#94521f' },
  comb: { horn: '#d98e2b', plastic: '#d98e2b' },
  tripod: { tin: '#4a5058', plastic: '#c94f2f' },
  toothpaste: { plastic: '#3a93c9', shell: '#f2f5f3', tin: '#f2f5f3', paste: '#f2f5f3', nylon: '#f2f5f3' },
  toothbrush: { shell: '#59b0a4', plastic: '#59b0a4' },
  hairbrush: { wood: '#a5642f', beech: '#a5642f' },
  rule: { beech: '#f0c437' },
  pencil: { wood: '#dc6b2f' },
  charger: { rubber: '#33353c', plastic: '#33353c' },
  compasses: { steel: '#d2a24c' },
  torch: { tin: '#c43d2d' },
  clock: { steel: '#dfb65f' },
  shoe: { leather: '#7d3c1d' },
  engine: { beech: '#cf4430', wood: '#2f6ea6' },
  wagon: { beech: '#3f8d5c' },
};
