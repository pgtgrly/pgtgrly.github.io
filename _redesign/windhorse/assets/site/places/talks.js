/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gorge: a waterfall between two walls of rock, cloud on every ledge, and one dragon with a pearl for each talk.
import { P, mix } from '../paint/pigments.js';
import { rng, smooth } from '../kit/shape.js';
import { arc, spline, swell } from '../paint/brush.js';
import { bank } from '../draw/cloud.js';
import { BLUE, EARTH, GREEN, crag, stream, tree } from '../draw/land.js';
import { dragon, POSES } from '../draw/dragon.js';
import { flames } from '../draw/fire.js';
import { petal } from '../draw/water.js';
import { foam, landing } from '../draw/foam.js';
import { Flock } from '../draw/birds.js';
import { EDGE, mist, seam } from './seams.js';

const TAU = Math.PI * 2;
const PEARL = [
  [1.75, 0.75],
  [2.75, 1.15],
  [2.05, -1.75],
]; // where each pose holds it, in units of the dragon
const FALL = 0.9; // where the water comes down, on a wide window and on a narrow one
const FALL_NARROW = 0.65;

// open: 0 a pearl in its flames, 1 a flower with light in it
function pearl(B, r, open, t) {
  if (open < 0.98) flames(B, 0, r * 0.1, r * 1.5 * (1 - open * 0.6), { n: 9, t, seed: 3, rise: 1 });
  for (let i = 0; open > 0.03 && i < 24; i++) {
    const a = (i / 24) * TAU + t * 0.12;
    const [a0, a1] = [r * 2.1, r * (2.4 + (i % 2 ? 1.5 : 0.8) * open)];
    B.gold(
      [0, 0.5, 1].map((k) => [Math.cos(a) * (a0 + (a1 - a0) * k), Math.sin(a) * (a0 + (a1 - a0) * k)]),
      (k) => 0.03 * open * (1 - k),
    );
  }
  for (const [n, long, fat, off] of [
    [9, 2.1, 0.8, 0],
    [9, 1.55, 0.7, 0.35],
  ])
    for (let i = 0; open > 0.03 && i < n; i++)
      petal(B, 0, 0, (i / n) * TAU + off, r * long * open, r * fat * open, P.chalk, {
        tip: off ? P.orpiment : P.rose,
      });
  B.disc(0, 0, r, (x, y) => mix(P.chalk, P.lilac, Math.max(0, Math.min(1, ((x + y) / r) * 0.5 + 0.35))), {
    n: 28,
  });
  B.dots(arc(0, 0, r, 0, TAU, 28), r * 0.45, P.sky, 0.5);
  B.gold(
    spline(
      [
        [-0.5, 0.1],
        [-0.1, -0.45],
        [0.42, -0.1],
        [0.2, 0.36],
        [-0.12, 0.16],
        [0.04, -0.04],
      ].map(([x, y]) => [x * r, y * r]),
      { n: 5 },
    ),
    swell(0.018, 0.2),
  );
  B.disc(-r * 0.36, -r * 0.4, r * 0.14, P.chalk, { n: 10 });
  B.ink(arc(0, 0, r, 0, TAU, 28), 0.016, P.lac);
}

export function talks({ B, F, narrow, w, h, top, el, page, live, says }) {
  const W = w + 2;
  const r = rng(12);
  B.next(0, 0, { late: 0 });
  // dusk blue at the top, green mist at the foot
  const bands = [
    [0, EDGE[0]],
    [Math.min(3, h * 0.2), P.azurite],
    [h * 0.45, P.deep],
    [h * 0.78, P.azurite],
    [h + 0.01, EDGE[1]],
  ];
  const air = (y) => {
    const i = Math.max(
      1,
      bands.findIndex(([v]) => v >= y),
    );
    return bands.at(-1)[0] <= y
      ? bands.at(-1)[1]
      : mix(bands[i - 1][1], bands[i][1], Math.max(0, y - bands[i - 1][0]) / (bands[i][0] - bands[i - 1][0]));
  };
  for (let i = 1; i < bands.length; i++)
    B.flat(
      [
        [-W, bands[i - 1][0]],
        [W, bands[i - 1][0]],
        [W, bands[i][0]],
        [-W, bands[i][0]],
      ],
      (_, y) => air(y),
    );

  // the rock behind the falls, from the top down
  const fall = narrow ? FALL_NARROW : FALL;
  const looks = [BLUE, GREEN, EARTH, BLUE, GREEN];
  for (let y = 1.4, i = 0; y < h + 2; y += 1.25, i++) {
    B.next(fall, y, { depth: -0.4, late: 0.1 });
    const s = i % 2 ? 1 : -1;
    const [x, wide] = [fall + s * (0.95 + r() * 0.35), 2.3 + r() * 0.7];
    crag(B, x, y + 1.2, wide, 3.1 + r() * 0.9, looks[i % 5], { seed: 20 + i, lean: s * -0.08 });
    mist(B, x - wide * 0.78, x + wide * 0.78, y + 1.2, air(y + 1.2), 1.3);
  }
  // and the walls at both sides
  for (const s of [-1, 1])
    for (let y = 1.4, i = 0; y < h + 2; y += 2.1, i++) {
      B.next(s * w, y, { depth: 0.1, late: 0.15 });
      const [x, wide] = [s * (w + 0.35 + r() * 0.4), 2.6 + r()];
      crag(B, x, y + 1.6, wide, 3.8 + r(), looks[(i + (s > 0 ? 2 : 0)) % 5], {
        seed: 60 + i * 2 + s,
        lean: s * -0.05,
      });
      mist(B, x - wide * 0.78, x + wide * 0.78, y + 1.6, air(y + 1.6), 1.4);
    }
  B.next(fall, 1, { late: 0.35, floor: 0.6, reach: 9 });
  const course = [];
  for (let y = -0.2, i = 0; y < h + 1.4; y += 1.5, i++) course.push([fall + Math.sin(i * 1.7) * 0.16, y]);
  const wide = (k) => (narrow ? 0.26 : 0.34) + 0.12 * k;
  stream(B, course, wide);
  const white = (x, y) => B.next(x, y, { depth: 0.1, late: 0.5, floor: 0.6, sway: 0.03, reach: 1.5 });
  foam(B, course, wide, {
    seed: 4,
    every: narrow ? 0.9 : 0.72,
    piece: white,
    ledges: Array.from({ length: Math.floor(h / 5) }, (_, i) => [3.4 + i * 5, i % 2 ? 1 : -1]),
  });

  // a flock crosses under the first words: one of the birds is of another kind, and it can be found
  const job = page(el.querySelector('.job'));
  const y0 = job.y + job.h - top;
  const flock = new Flock(
    narrow
      ? [
          [-w - 1, y0 + 1.7],
          [-1.6, y0 + 1.4],
          [0.6, y0 + 0.85],
          [2.2, y0 + 1.2],
          [w + 1, y0 + 0.6],
        ]
      : [
          [-w - 1.2, y0 + 1.5],
          [-5.4, y0 + 1.0],
          [-3.2, y0 + 0.1],
          [-1.2, y0 - 0.5],
          [1, y0 - 0.1],
          [2.6, y0 + 0.75],
          [4.8, y0 + 1.05],
          [w + 1.2, y0 + 0.5],
        ],
    narrow ? 44 : 92,
    { size: narrow ? 0.24 : 0.27, wide: narrow ? 0.6 : 0.85 },
  );
  flock.one.at = narrow ? 0.44 : 0.3;
  live({ x: 0, y: 0, late: 0.7, depth: 0.5, floor: 0.2, tall: 99, draw: (b, t) => flock.draw(b, t) });
  const asked = { hover: false, tap: 0 };
  const jobs = el.querySelector('.job');
  jobs.onpointerenter = () => {
    asked.hover = true;
    says('pearl', { i: 2 });
  };
  jobs.onpointerleave = () => (asked.hover = false);

  const pearls = [];
  const rows = [...el.querySelectorAll('[data-talk]')];
  const first = page(rows[0] ?? el).y - top;
  const next = (depth) => (c, i) =>
    B.next(c.x, c.y, { depth: depth + (i % 3) * 0.08, late: 0.35 + (i % 4) * 0.1, sway: 0.03 });
  bank(
    B,
    [
      { x: -w * 0.86, y: first - 0.3, r: 0.95, tone: 4, tails: [[0.4, 0.3, 3, 0.4]] },
      { x: w * 0.92, y: first - 0.5, r: 1.05, tone: 0, tails: [[-0.4, 0.3, -2.4, 0.4]] },
      { x: fall - 0.8, y: first - 0.1, r: 0.62, tone: 1 },
    ],
    { next: next(0.1) },
  );
  rows.forEach((li, i) => {
    const p = page(li);
    const words = page(li.firstElementChild);
    const side = narrow ? 0 : i % 2 ? 1 : -1;
    const size = narrow ? 0.98 : Math.min(1.16, 0.76 + (w - 7.9) * 0.1 + 0.36);
    const pose = i % POSES.length;
    const way = narrow ? (i % 2 ? -1 : 1) : -side;
    const x = narrow ? way * 0.1 : side * 3.85;
    const y = narrow ? words.y - top - 2.35 : p.y - top + p.h / 2;
    // cloud behind the dragon, then the dragon, then cloud that hides part of it
    bank(
      B,
      [
        { x: x - way * 2.2, y: y + 0.7, r: 0.95, tone: i, tails: [[-way * 0.4, 0.3, -way * 2.4, 0.4]] },
        { x: x + way * 0.6, y: y + 1.0, r: 0.72, tone: i + 2 },
      ],
      { next: next(-0.1) },
    );
    B.next(x, y, { depth: 0.45, late: 0.45, sway: 0.09, floor: 0.4, reach: 1.5 });
    dragon(B, x, y, size, way, { pose, coat: i });
    bank(
      F,
      [
        { x: x - way * 1.5, y: y + 1.75, r: 0.62, tone: i + 1, tails: [[way * 0.4, 0.25, way * 2.6, 0.42]] },
        { x: x + way * 0.1, y: y + 1.95, r: 0.5, tone: i + 3, tails: [[way * 0.4, 0.2, way * 2, 0.4]] },
        { x: x - way * 2.9, y: y - 0.55, r: 0.55, tone: i + 4, tails: [[-way * 0.4, 0.2, -way * 1.6, 0.4]] },
      ],
      { next: (c, j) => F.next(c.x, c.y, { depth: 0.8, late: 0.6 + j * 0.1, sway: 0.04 }) },
    );
    const [px, py] = PEARL[pose];
    const me = { li, side, open: 0, want: 0, touched: 0 };
    me.it = live({
      x: x + way * px * size,
      y: y + py * size,
      size: 0.32 * (narrow ? 0.95 : 1.1),
      late: 0.8,
      depth: 0.5,
      floor: 0.3,
      tall: 5,
      draw: (b, t) => pearl(b, 1, me.open, t),
    });
    me.home = [me.it.x, me.it.y];
    const on = () => {
      if (!me.want) says('pearl', { i });
      me.want = 1;
    };
    li.onpointerenter = on;
    li.onfocusin = on;
    li.onpointerleave = li.onfocusout = () => (me.want = 0);
    pearls.push(me);
  });
  // trees that lean out over the drop
  for (const [x, y, s] of [
    [-w * 0.95, first + 0.8, 0.9],
    [w * 0.97, first + 3.4, 1.0],
    [-w * 0.97, h - 3.4, 1.05],
  ]) {
    F.next(x, y, { depth: 0.7, late: 0.7, sway: 0.04 });
    tree(F, x, y, s * (narrow ? 0.8 : 1), {
      seed: Math.round(y * 7),
      dark: r() < 0.5 ? P.deep : P.moss,
      mid: r() < 0.5 ? P.azurite : P.malachite,
    });
  }
  B.next(fall, h - 0.6, { depth: 0.3, late: 0.6, floor: 0.6, sway: 0.03 });
  landing(B, course.find((p) => p[1] > h - 1.4)[0], h - 0.55, narrow ? 0.9 : 1.3);
  seam(F, 0, 0.75, w, { hole: [fall, 0.35] });

  return {
    // beside the falls, on the side where no dragon has its head
    home(y) {
      const near = pearls.reduce(
        (a, b) => (Math.abs(b.home[1] - top - y) < Math.abs(a.home[1] - top - y) ? b : a),
        pearls[0],
      );
      if (narrow || !near) return [narrow ? -1.4 : 0.9, 6, 0.55, 0.6];
      if (near.side < 0) return [0.8, y, 0.55, 0.3];
      // under the pearl, never in front of it
      return [-0.75, near.home[1] - top + 1.9, 0.55, 0.3];
    },
    tick(dt, t, wind) {
      // every now and then the flock pales, and the one bird is found
      asked.tap = Math.max(0, asked.tap - dt);
      flock.want = asked.hover || asked.tap || t % 13 > 10 ? 1 : 0;
      flock.tick(dt, t, { ...wind, y: wind.y - top });
      pearls.forEach((me, i) => {
        me.touched = Math.max(0, me.touched - dt);
        const want = me.want || me.touched ? 1 : 0;
        me.open += (want - me.open) * (1 - Math.exp(-dt * 5));
        me.it.x = me.home[0] + Math.sin(t * 0.9 + i) * 0.05;
        me.it.y = me.home[1] + Math.sin(t * 1.3 + i * 2) * 0.08;
        me.it.size = 0.32 * (narrow ? 0.95 : 1.1) * (1 + 0.28 * smooth(0, 1, me.open));
      });
    },
    hot: (x, y) => pearls.some((me) => Math.hypot(me.it.x - x, me.it.y - y) < 0.75),
    press(x, y) {
      const me = pearls.find((p) => Math.hypot(p.it.x - x, p.it.y - y) < 0.75);
      if (!me && Math.abs(y - top - y0 - 0.6) < 1.5) {
        asked.tap = 4;
        says('pearl', { i: 2 });
        return true;
      }
      if (!me) return false;
      if (me.touched <= 0) says('pearl', { i: pearls.indexOf(me) });
      me.touched = me.touched > 0 ? 0 : 6;
      return true;
    },
    still() {
      pearls.forEach((me, i) => (me.open = i === 0 ? 1 : 0));
      flock.found = 1;
    },
  };
}
