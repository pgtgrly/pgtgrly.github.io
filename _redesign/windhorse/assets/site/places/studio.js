/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The meadow: Fetch and his ball, Botch and his mug, the cracked pot with its fuse, the letters, and the small canvas on its frame.
import { P, mix } from '../paint/pigments.js';
import { clamp, rng, smooth } from '../kit/shape.js';
import { bank } from '../draw/cloud.js';
import { BLUE, EARTH, GREEN, SNOW, cones, crag, hill, mountain, stream, tree } from '../draw/land.js';
import { fetch, ball } from '../draw/fetch.js';
import { botch } from '../draw/botch.js';
import { block, burst, frame, penguin, pot, sign } from '../draw/things.js';
import { arch, bridge, bush, clump, rug, shade, table } from '../draw/camp.js';
import { foam } from '../draw/foam.js';
import { stones } from '../draw/water.js';
import { rainbow } from '../draw/fire.js';
import { apps } from '../apps.js';
import { before, game, guest, mixed, tiles } from '../words.js';
import { EDGE, seam } from './seams.js';

const FUSE = 1.7; // seconds until the pot goes off
const CLOUD = 1.7; // how long the burst lasts
const FLIGHT = 1.35; // how long a letter is in the air
const AWAY = 2.4; // when the pot is back
const [WASH, PAINT] = [0.34, 1.5]; // how long the small canvas takes to lose one picture and to get the next
const DONE = 6.8;
const SKETCH = 1.7; // what rests is only a drawing

export function studio({ B, F, narrow, w, h, top, el, page, live, says, calm }) {
  const W = w + 2;
  const r = rng(8);
  const field = h - (narrow ? 8.1 : 6.1); // where the meadow begins
  B.next(0, 0, { late: 0 });
  B.flat(
    [
      [-W, 0],
      [W, 0],
      [W, field + 1],
      [-W, field + 1],
    ],
    (_, y) => mix(EDGE[2], mix(P.straw, P.chalk, 0.35), y > 0 ? 1 : 0),
  );
  B.next(w * 0.5, field, { depth: -0.5, late: 0.1 });
  mountain(B, narrow ? 2 : 6.2, field + 0.9, narrow ? 4.4 : 6, narrow ? 3.1 : 3.9, SNOW, { seed: 14, n: 9 });
  B.next(-w * 0.6, field, { depth: -0.35, late: 0.15 });
  const near = [];
  for (let i = 0; i < (narrow ? 4 : 8); i++)
    near.push({
      x: -w - 0.4 + ((2 * w + 0.8) * i) / (narrow ? 3 : 7) + (r() - 0.5) * 0.6,
      y: field + 0.7,
      w: 2.6 + r(),
      h: 1 + r() * 1.1,
      look: i % 3 ? GREEN : BLUE,
    });
  cones(
    B,
    near.sort((a, b) => b.h - a.h),
    { seed: 4, trees: 5 },
  );
  bank(
    B,
    [
      { x: -w * 0.97, y: field - 0.1, r: 0.95, tone: 0 },
      { x: -w * 0.5, y: field + 0.15, r: 0.75, tone: 3, tails: [[0.4, 0.3, 3, 0.4]] },
      { x: w * 0.2, y: field + 0.2, r: 0.7, tone: 4 },
      { x: w * 0.98, y: field - 0.05, r: 0.9, tone: 1, tails: [[-0.4, 0.3, -2.6, 0.42]] },
    ],
    { next: (c, i) => B.next(c.x, c.y, { depth: -0.1 + i * 0.06, late: 0.35 + i * 0.05, sway: 0.03 }) },
  );
  /* the meadow in steps, one coming out from behind another, each darker at the back and light along its edge */
  const steps = narrow
    ? [
        [
          [
            [-W, 0.2],
            [-1, 0.05],
            [1.4, 0.35],
            [W, 0.1],
          ],
          mix(P.leaf, P.straw, 0.5),
          P.leaf,
        ],
        [
          [
            [-W, 2.0],
            [-1.6, 1.5],
            [0.6, 1.75],
            [W, 1.0],
          ],
          mix(P.leaf, P.mint, 0.2),
          P.malachite,
        ],
        [
          [
            [-W, 3.3],
            [-1, 3.6],
            [1.4, 3.15],
            [W, 3.5],
          ],
          P.leaf,
          P.malachite,
        ],
        [
          [
            [-W, 4.9],
            [-1.2, 5.2],
            [1.2, 5.0],
            [W, 5.3],
          ],
          mix(P.leaf, P.malachite, 0.35),
          mix(P.malachite, P.moss, 0.5),
        ],
      ]
    : [
        [
          [
            [-W, 0.35],
            [-4.4, 0.05],
            [0, 0.4],
            [4, 0.1],
            [W, 0.4],
          ],
          mix(P.leaf, P.straw, 0.5),
          P.leaf,
        ],
        [
          [
            [-W, 1.7],
            [-5.6, 1.25],
            [-1.6, 1.5],
            [2.4, 0.95],
            [W, 0.75],
          ],
          mix(P.leaf, P.mint, 0.2),
          P.malachite,
        ],
        [
          [
            [-W, 2.4],
            [-6.4, 2.75],
            [-1.4, 2.35],
            [3.4, 2.55],
            [W, 2.1],
          ],
          P.leaf,
          P.malachite,
        ],
        [
          [
            [-W, 4.0],
            [-5, 4.25],
            [0, 3.75],
            [5.4, 3.95],
            [W, 3.6],
          ],
          mix(P.leaf, P.malachite, 0.35),
          mix(P.malachite, P.moss, 0.5),
        ],
      ];
  steps.forEach(([ridge, light, dark], i) => {
    B.next(0, field + 1 + i, { late: 0.2 + i * 0.07, reach: 3, depth: -0.05 + i * 0.05 });
    const low = i < steps.length - 1 ? field + Math.max(...steps[i + 1][0].map((p) => p[1])) + 0.35 : h;
    hill(
      B,
      ridge.map(([x, y]) => [x, field + y]),
      low,
      { seed: 17 + i * 5, top: light, foot: dark, tufts: 26 + i * 6, flowers: 12, folds: narrow ? 3 : 6 },
    );
  });
  /* the brook comes down from the snow, runs behind Fetch and under Botch's bridge */
  const run = narrow
    ? [
        [2.4, field + 0.45],
        [1.2, field + 0.75],
        [-0.4, field + 0.95],
        [-1.7, field + 1.5],
        [-2.35, field + 2.6],
        [-1.6, field + 3.8],
        [-3.0, field + 4.7],
        [-w - 0.8, field + 5.1],
      ]
    : [
        [7.2, 0.42],
        [5.4, 0.62],
        [3.6, 0.55],
        [1.7, 0.78],
        [0.9, 1.12],
        [1.7, 1.5],
        [1.1, 1.92],
        [-1.2, 1.98],
        [-3.0, 2.15],
        [-3.5, 2.62],
        [-3.4, 3.1],
        [-4.7, 3.5],
        [-5.75, 4.1],
        [-5.5, 5.0],
        [-5.7, h - field + 0.2],
      ].map(([x, y]) => [x, field + y]);
  const wide = (k) => (narrow ? 0.07 + 0.3 * k ** 0.8 : 0.05 + 0.33 * k ** 1.25);
  B.next(run[4][0], run[4][1], { late: 0.45, floor: 0.6, reach: 2 });
  B.dots(run, (k) => wide(k) * 1.9, P.moss, 1, { side: 1 });
  B.dots(run, (k) => wide(k) * 1.9, P.moss, 1, { side: -1 });
  stream(B, run, wide);
  foam(B, run.slice(narrow ? 2 : 6), (k) => wide(narrow ? 0.25 + 0.75 * k : 0.43 + 0.57 * k), {
    seed: 9,
    every: narrow ? 0.75 : 0.85,
    piece: (x, y) => B.next(x, y, { late: 0.55, floor: 0.6, sway: 0.02 }),
  });
  run.slice(1, -1).forEach(([x, y], i) => {
    if (!narrow && i % 2) return;
    B.next(x, y, { late: 0.6 });
    const k = wide((i + 1) / run.length);
    stones(
      B,
      [
        [x - k * 1.5, y + 0.2, 0.13 + 0.03 * (i % 3)],
        [x + k * 1.6, y - 0.12, 0.12 + 0.04 * (i % 2)],
        [x + k * 1.6 + 0.24, y - 0.02, 0.1],
      ],
      11 + i,
    );
  });
  for (const [x, y, s, k] of narrow
    ? [
        [-w * 0.95, field + 0.4, 1.25, 0],
        [w * 1.0, field + 0.75, 1.35, 1],
      ]
    : [
        [-w * 0.96, field + 0.55, 1.5, 0],
        [w * 0.97, field + 0.85, 1.7, 1],
      ]) {
    B.next(x, y, { depth: 0.2, late: 0.6, sway: 0.04 });
    shade(B, x, y, s * 1.5, { high: 0.24 });
    tree(B, x, y, s, k ? { seed: 12 } : { seed: 11, dark: P.deep, mid: P.azurite, blossom: P.straw });
  }
  const growing = narrow
    ? [
        ['bush', 3.2, 2.5, 0.42, 1],
        ['clump', -3.2, 1.1, 0.26, P.minium],
        ['clump', 0.8, 1.65, 0.24, P.chalk],
        ['clump', -0.6, 2.7, 0.26, P.rose],
        ['clump', 1.1, 4.7, 0.25, P.straw],
        ['bush', -3.5, 7.0, 0.5, 2],
        ['clump', 3.3, 7.0, 0.3, P.chalk],
        ['rock', 3.5, 4.6, 0.7],
      ]
    : [
        ['bush', -7.6, 2.55, 0.55, 1],
        ['clump', -6.6, 1.25, 0.3, P.minium],
        ['clump', -3.0, 1.45, 0.28, P.chalk],
        ['clump', 0.6, 0.62, 0.22, P.rose],
        ['clump', 3.1, 0.55, 0.22, P.straw],
        ['bush', 7.6, 2.75, 0.62, 2],
        ['clump', 6.0, 1.9, 0.3, P.chalk],
        ['clump', -2.3, 3.2, 0.3, P.blush],
        ['clump', 6.3, 3.3, 0.28, P.minium],
        ['bush', -7.7, 5.1, 0.6, 3],
        ['clump', -3.4, 4.7, 0.34, P.straw],
        ['clump', 7.9, 4.9, 0.36, P.rose],
        ['rock', -8, 3.9, 0.9],
        ['rock', 8.1, 3.9, 1.0],
        ['clump', -0.6, 2.4, 0.24, P.minium],
      ];
  for (const [what, x, y, s, k] of growing.sort((a, b) => a[2] - b[2])) {
    B.next(x, field + y, { depth: 0.2 + y * 0.05, late: 0.5 + (Math.abs(x) % 1) * 0.35, sway: 0.03 });
    if (what === 'bush')
      bush(B, x, field + y, s, {
        seed: k + 2,
        ...(k === 1
          ? { blossom: P.blush, heart: P.rose }
          : k === 2
            ? { blossom: P.chalk, heart: P.straw, dark: P.deep, mid: P.malachite }
            : { blossom: P.minium, heart: P.lac }),
      });
    else if (what === 'rock') {
      shade(B, x, field + y, s * 1.5);
      crag(B, x, field + y, s, s * 1.1, EARTH, { seed: Math.round(y * 9) });
      crag(B, x + s * 0.5, field + y + 0.05, s * 0.7, s * 0.6, BLUE, { seed: Math.round(y * 7) });
    } else clump(B, x, field + y, s, k, Math.round(y * 31 + 7));
  }
  bank(
    B,
    narrow
      ? [{ x: 0.6, y: field + 3.05, r: 0.34, tone: 1, tails: [[0.4, 0.3, 3, 0.4]] }]
      : [
          { x: 2.0, y: field + 2.5, r: 0.36, tone: 0, tails: [[0.4, 0.3, 3.4, 0.4]] },
          { x: -7.5, y: field + 4.15, r: 0.45, tone: 1, tails: [[0.4, 0.3, 3, 0.4]] },
        ],
    { next: (c, i) => B.next(c.x, c.y, { depth: 0.3, late: 0.6 + i * 0.1, sway: 0.05, floor: 0.2 }) },
  );

  /* the small canvas: washed clean and painted again for every app */
  const easel = el.querySelector('.easel');
  let canvas = null;
  const show = { app: apps.app ?? game, which: apps.at ?? 0, t: 9, next: null, rest: apps.at ? 1 : 0 };
  if (easel && show.app) {
    const e = page(easel);
    const s = Math.min(e.w, e.h) * 0.36;
    B.next(e.x, e.y - top + e.h * 0.45, { depth: 0.1, late: 0.4 });
    const at = [e.x, e.y - top + e.h * 0.42];
    const wood = live({
      x: at[0],
      y: at[1],
      late: 0.4,
      rest: true,
      tall: 4,
      draw: (b) => frame(b, s, narrow ? 1.75 : Math.max(1.4, (field + 0.42 - at[1]) / (s * 1.32))),
    });
    canvas = live({
      x: at[0],
      y: at[1],
      late: 0.75,
      rest: true,
      tall: 4,
      draw: (b) => sign(b, show.app, s, show.which),
    });
    canvas.reach = s;
    canvas.wood = wood;
  }

  /* the letters */
  const n = tiles.length;
  const size = Math.min(narrow ? 0.98 : 1.08, (narrow ? 6.5 : 7.2) / Math.max(1, n));
  const row = narrow ? 0 : 3.3;
  const line = h - (narrow ? 1.9 : 2.15);
  const slot = (k) => row + (k - (n - 1) / 2) * size;
  const letters = tiles.map((tile) => {
    const it = live({
      x: slot(tile.i),
      y: line,
      size,
      late: 0.65 + tile.i * 0.03,
      rest: true,
      depth: 0.5,
      tall: 1,
      draw: (b) => block(b, tile.letter, tile.i),
    });
    it.show = !tile.late;
    return { ...tile, it, at: tile.i, from: tile.i, t: 9 };
  });
  /* the camp: a rug for the blocks, and a low table for the pot */
  const desk = narrow ? [-2.35, line - 0.62, 1.7, 0.62] : [-1.85, line + 0.2, 1.9, 0.72];
  let top0 = line;
  if (game) {
    B.next(row, line + 0.4, { late: 0.5, depth: 0.3, reach: 2 });
    const [x0, x1] = narrow ? [-3.45, 3.45] : [-3.35, 7.35];
    rug(B, (x0 + x1) / 2, line + 0.32, x1 - x0, narrow ? 1.25 : 1.5);
    for (let k = 0; k < n; k++)
      if (k < before.length)
        shade(B, slot(k) + 0.05, line + 0.47 * size, size * 1.15, { colour: P.indigo, high: 0.1 });
    B.next(desk[0], desk[1], { late: 0.55, depth: 0.35 });
    top0 = table(B, ...desk);
  }
  const bombSize = narrow ? 0.85 : 0.98;
  const bombAt = [desk[0], top0 - 0.6 * bombSize];
  const state = { lit: -1, bang: -1, times: 0 };
  const iron =
    game &&
    live({
      x: bombAt[0],
      y: bombAt[1],
      size: bombSize,
      late: 0.6,
      depth: 0.35,
      tall: 2,
      draw: (b, t) =>
        pot(b, {
          t,
          lit: state.lit >= 0,
          fuse: state.lit >= 0 ? 1 - 0.92 * clamp(state.lit / FUSE) : 1,
          swellUp: state.lit >= 0 ? 0.14 * clamp(state.lit / FUSE) ** 3 * (1 + 0.3 * Math.sin(t * 50)) : 0,
        }),
    });
  const cloud = live({
    x: bombAt[0],
    y: bombAt[1] - 0.2,
    late: 0,
    floor: 1,
    tall: 6,
    draw: (b, t) =>
      state.bang >= 0 && state.bang < CLOUD && burst(b, narrow ? 1.7 : 2.5, state.bang / CLOUD, t),
  });
  cloud.piece.done = 1;
  const fizz =
    guest === 'fizz'
      ? live({
          x: narrow ? 2.5 : 6.7,
          y: h - (narrow ? 3.45 : 4.05),
          size: narrow ? 0.95 : 1.05,
          late: 0.7,
          depth: 0.6,
          floor: 0.4,
          draw: (b, t) => penguin(b, { t, drop: fizz.drop ?? 0 }),
        })
      : null;
  const fizzHome = fizz && [fizz.x, fizz.y];
  const rests = [iron, fizz, ...letters.map((l) => l.it)].filter(Boolean);

  /* the two of them */
  const lane = narrow ? [-0.7, 1.9, h - 5.6] : [0.6, 4.9, h - 4.35]; // Fetch runs from here to there
  const dog = { x: lane[1] - 1, way: 1, gait: 0, v: 0, bark: 0, leap: 0 };
  const toy = live({
    x: lane[0],
    y: lane[2] + 0.7,
    late: 0.6,
    depth: 0.4,
    draw: (b, t) =>
      ball(shade(b, 0, (narrow ? 0.34 : 0.4) * 0.95 - silk.y, 0.8, { high: 0.1 }) ?? b, narrow ? 0.34 : 0.4, {
        roll: toy.roll ?? 0,
        t,
        drag: 0.5,
      }),
  });
  const silk = { x: lane[1], v: 0, y: 0, vy: 0 };
  const hound = live({
    x: 0,
    y: lane[2],
    size: narrow ? 0.98 : 1.12,
    late: 0.65,
    depth: 0.45,
    draw: (b, t) => (
      shade(b, 0, 1.0 + 0.75 * Math.sin(dog.leap * Math.PI), 2.3),
      fetch(b, {
        gait: dog.gait,
        t,
        spread: 0.35 + 0.5 * clamp(Math.abs(dog.v) / 3),
        open: dog.bark > 0 ? Math.abs(Math.sin(dog.bark * 9)) : 0,
        tip: dog.leap > 0 ? -0.35 * Math.sin((1 - dog.leap) * Math.PI) : 0,
        sit: dog.sit ?? 0,
        eyes: 0.6,
      })
    ),
  });
  const path = narrow ? [-3.1, -1.3, field + 1.35] : [-7.1, -4.1, h - 3.35];
  const span = narrow ? [-2.25, path[2] + 1.06, 0.85, 0.3] : [-5.55, path[2] + 1.36, 1.35, 0.42]; // the bridge: its middle, where it stands, half its width, how high
  B.next(span[0], span[1], { late: 0.6, depth: 0.4 });
  bridge(B, ...span);
  const man = { x: path[0] + 0.8, way: 1, step: 0, hi: 0, tilt: 0, fright: 0, sip: 0 };
  const walker = live({
    x: man.x,
    y: path[2],
    size: narrow ? 0.9 : 1.2,
    late: 0.65,
    depth: 0.45,
    draw: (b, t) => (
      shade(b, 0.05, 1.18, 1.1),
      botch(b, {
        step: man.step,
        t,
        tilt: man.tilt + 0.03 * Math.sin(man.step * Math.PI * 4),
        hi: man.hi,
        wide: man.fright,
        look: man.hi > 0.4 ? 0 : 0.6,
        down: man.hi > 0.4 ? 0 : 0.8,
        shut: t % 4.3 < 0.13 ? 1 : 0,
      })
    ),
  });

  F.next(span[0], span[1], { late: 0.65, depth: 0.45 });
  bridge(F, ...span, true);
  const arc7 = live({
    x: narrow ? 0.4 : 2.4,
    y: line - 0.2,
    late: 0,
    order: 99.5,
    tall: 9,
    draw(b) {
      const k = smooth(0.5, 1.6, state.bang) * (1 - smooth(AWAY + 1.4, AWAY + 2.6, state.bang));
      if (state.bang > 0 && k > 0.02)
        rainbow(b, 0, 0, narrow ? 2.7 : 3.7, narrow ? 0.7 : 0.9, {
          from: -Math.PI,
          to: -Math.PI + Math.PI * k,
        });
    },
  });
  arc7.piece.done = 1;
  seam(F, 2, 0, w);

  const settle = () => {
    letters.forEach((l) => {
      l.it.show = !l.late || state.times > 0;
      l.it.x = slot(l.at);
      l.it.y = top + line;
      l.it.turn = 0;
      l.t = 9;
    });
  };
  const place = {
    home: narrow ? [1.5, field - 0.55, 0.42, 0.9] : [5.6, field - 0.4, 0.56, 0.9],
    light() {
      if (!iron || state.lit >= 0 || (state.bang >= 0 && state.bang < AWAY + 0.4) || show.app !== game)
        return;
      if (calm) {
        this.bang();
        state.bang = -1;
        settle();
        return;
      }
      state.lit = 0;
      says('fuse');
    },
    bang() {
      state.lit = -1;
      state.bang = 0;
      state.times++;
      const order = mixed(state.times - 1); // the first time they spell the second word
      order.forEach((i, k) => {
        const l = letters[i];
        l.from = l.late && state.times === 1 ? null : l.at;
        l.at = k;
        l.t = -0.03 * k;
      });
      man.fright = 1;
      dog.leap = 1;
      silk.vy = -5;
      if (!calm) says('bang');
    },
    tick(dt, t, wind) {
      /* pot, burst, letters */
      if (state.lit >= 0 && (state.lit += dt) > FUSE) this.bang();
      if (state.bang >= 0) state.bang += dt;
      if (iron) {
        const k = state.bang < 0 ? 1 : smooth(AWAY, AWAY + 0.6, state.bang);
        iron.show = k > 0.02;
        iron.size = bombSize * k;
        iron.turn =
          state.lit >= 0 ? 0.05 * Math.sin(t * 45) * clamp(state.lit / FUSE) : 0.03 * Math.sin(t * 1.4);
        if (state.bang > AWAY + 2.7) state.bang = -1;
      }
      cloud.show = state.bang >= 0 && state.bang < CLOUD;
      arc7.show = state.bang > 0;
      letters.forEach((l, i) => {
        if (l.t > FLIGHT + 0.5) return;
        const before = l.t;
        l.t += dt;
        const k = clamp(l.t / FLIGHT);
        l.it.show = l.t > 0 || l.from !== null;
        const [x0, y0] = l.from === null ? [bombAt[0], bombAt[1]] : [slot(l.from), line];
        l.it.x = mix2(x0, slot(l.at), smooth(0, 1, k));
        l.it.y = top + mix2(y0, line, k) - Math.sin(Math.PI * k) * (2.2 + (i % 3) * 0.7);
        l.it.turn = (1 - k) ** 1.5 * Math.PI * 2 * (i % 2 ? 1 : -1) * Math.sign(k);
        if (k >= 1 && before < FLIGHT) says('block', { i: l.at });
      });
      if (fizz) {
        fizz.drop =
          (fizz.drop ?? 0) +
          ((state.bang >= 0 && state.bang < 2 ? 1 : 0) - (fizz.drop ?? 0)) * (1 - Math.exp(-dt * 6));
        fizz.x = fizzHome[0] + 0.14 * Math.sin(t * 0.7);
        fizz.y = fizzHome[1] + 0.1 * Math.sin(t * 1.1) - 0.5 * fizz.drop * Math.abs(Math.sin(t * 7));
      }
      /* another app is shown: what belongs to this one rests, as a drawing */
      const want = show.app === game ? 0 : 1;
      show.rest += (want - show.rest) * (1 - Math.exp(-dt * 3.2));
      for (const it of rests) it.piece.cap = mix2(DONE, SKETCH, show.rest);
      if (canvas) {
        show.t += dt;
        if (show.next && show.t > WASH) {
          Object.assign(show, show.next, { next: null, t: 0 });
          canvas.stale = true;
          show.ready?.();
        }
        canvas.piece.cap = show.next ? DONE * (1 - show.t / WASH) : DONE * clamp(show.t / PAINT);
      }
      /* Fetch and the ball */
      const chase = silk.x - dog.x;
      dog.v += (clamp(chase * 2.4, -3.4, 3.4) - dog.v) * (1 - Math.exp(-dt * 3));
      dog.x += dog.v * dt;
      dog.gait += dt * (0.55 + Math.abs(dog.v) * 0.34);
      dog.way += (Math.sign(chase || 1) - dog.way) * (1 - Math.exp(-dt * 8));
      if (Math.abs(chase) < 0.95 && Math.abs(silk.v) < 0.6 && !dog.sit) {
        // he bats it on, back the other way when he is near the end
        silk.v =
          (silk.x > lane[1] - 0.4 ? -1 : silk.x < lane[0] + 0.4 ? 1 : Math.sign(chase || 1)) *
          (3.6 + Math.sin(t * 3) * 0.8);
        silk.vy = -2.6;
        says('ball', { quiet: true });
      }
      silk.v *= Math.exp(-dt * 0.75);
      silk.x = clamp(silk.x + silk.v * dt, lane[0] - 0.4, lane[1] + 0.7);
      silk.vy += 12 * dt;
      silk.y = Math.min(0, silk.y + silk.vy * dt);
      if (silk.y === 0) silk.vy *= -0.4;
      dog.bark = Math.max(0, dog.bark - dt);
      dog.leap = Math.max(0, dog.leap - dt * 1.6);
      hound.x = dog.x;
      hound.y = top + lane[2] - 0.75 * Math.sin(dog.leap * Math.PI);
      hound.flip = dog.way || 0.01;
      toy.x = silk.x;
      toy.y = top + lane[2] + (narrow ? 0.72 : 0.86) + silk.y;
      toy.roll = (toy.roll ?? 0) + silk.v * dt * 2.4;
      /* Botch */
      man.fright = Math.max(0, man.fright - dt * 0.5);
      man.hi = Math.max(0, man.hi - dt * 0.55);
      const pace = man.hi > 0.02 || man.fright > 0.3 ? 0 : 1;
      man.step += dt * 0.42 * pace;
      man.x += man.way * dt * 0.34 * pace;
      if (man.x > path[1]) man.way = -1;
      if (man.x < path[0]) man.way = 1;
      const gust = Math.hypot(walker.x - wind.x, walker.y - wind.y) < 2 ? wind.blow : 0;
      man.tilt +=
        ((man.fright > 0.4 ? 0.3 * Math.sin(t * 24) : 0.1 * gust * Math.sin(t * 5)) - man.tilt) *
        (1 - Math.exp(-dt * 9));
      walker.x = man.x;
      walker.y = top + path[2] - arch(man.x, span[0], span[2], span[3]);
      walker.flip += (man.way - walker.flip) * (1 - Math.exp(-dt * 7));
    },
    hot: (x, y) =>
      near2(iron, x, y, 0.95) ||
      near2(hound, x, y, 1.2) ||
      near2(walker, x, y, 1.3) ||
      near2(toy, x, y, 0.5) ||
      (canvas &&
        Math.abs(x - canvas.x) < canvas.reach &&
        Math.abs(y - canvas.y) < canvas.reach &&
        apps.list.length > 1),
    press(x, y) {
      if (near2(iron, x, y, 0.95) && show.app === game) this.light();
      else if (near2(toy, x, y, 0.5)) {
        silk.v = (x < silk.x ? 1 : -1) * 6;
        silk.vy = -6;
        says('ball');
      } else if (near2(walker, x, y, 1.3)) {
        man.hi = 1;
        man.tilt = 0.22;
        says('hello');
      } else if (near2(hound, x, y, 1.2)) {
        dog.bark = 0.7;
        dog.leap = 1;
        says('bark');
      } else if (
        canvas &&
        Math.abs(x - canvas.x) < canvas.reach * 1.2 &&
        Math.abs(y - canvas.y) < canvas.reach * 1.2 &&
        apps.list.length > 1
      )
        apps.next();
      else return false;
      return true;
    },
    // the words of the next app are held until its picture has been begun
    turn(app, which) {
      if (calm) {
        Object.assign(show, { app, which, rest: app === game ? 0 : 1, t: 9 });
        if (canvas) canvas.stale = true;
        this.still();
        return null;
      }
      says('brush');
      return new Promise((ready) => {
        show.ready?.();
        Object.assign(show, { next: { app, which }, t: show.next ? show.t : 0, ready });
        setTimeout(ready, WASH * 1000 + 200); // a slow machine does not keep them waiting
      });
    },
    still() {
      for (const it of rests) it.piece.cap = show.rest ? SKETCH : DONE;
      if (canvas) canvas.piece.cap = DONE;
      cloud.show = false;
      dog.x = lane[1] - 2.2;
      silk.x = lane[1];
      this.tick(0, 1.3, { x: 99, y: 0, blow: 0 });
      hound.flip = 1;
      settle();
    },
    // for pictures: s seconds after the fuse has burned down
    after(s) {
      this.bang();
      for (let i = 0; i < s * 60; i++) this.tick(1 / 60, i / 60, { x: 99, y: 0, blow: 0 });
    },
    letters,
    state,
  };
  return place;
}
const mix2 = (a, b, k) => a + (b - a) * k;
const near2 = (it, x, y, d) => !!it && it.show && Math.hypot(it.x - x, it.y - y) < d;
