/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The valley: a lotus lake with a crane, and over it a book of long loose leaves between two boards, a leaf for each post.
import { P, mix } from '../paint/pigments.js';
import { rng } from '../kit/shape.js';
import { arc, spline, swell } from '../paint/brush.js';
import { bank } from '../draw/cloud.js';
import { BLUE, GREEN, cones, lake, tree } from '../draw/land.js';
import { board, leaf, strap } from '../draw/book.js';
import { crane, fish, lotus, pad, stones } from '../draw/water.js';
import { EDGE, seam } from './seams.js';
import { ORDER } from '../world.js';

const TAU = Math.PI * 2;
const LEAP = 1.5; // how long a fish is in the air
const OUT = 0.32; // how far a leaf slides out when it is pointed at, in units

export function writing({ B, F, narrow, w, h, top, el, page, unit, live, says }) {
  const W = w + 2;
  const r = rng(31);
  const shore = narrow ? h - 5.6 : Math.max(3.4, h * 0.36);
  B.next(0, 0, { late: 0 });
  B.flat(
    [
      [-W, 0],
      [W, 0],
      [W, shore + 1],
      [-W, shore + 1],
    ],
    (_, y) => mix(EDGE[1], mix(P.straw, P.chalk, 0.3), y > 0 ? 1 : 0),
  );
  B.next(0, shore, { late: 0.1, depth: -0.4 });
  const range = [];
  for (let i = 0; i < (narrow ? 5 : 9); i++) {
    const x = -w - 0.5 + ((2 * w + 1) * i) / (narrow ? 4 : 8);
    range.push({
      x: x + (r() - 0.5) * 0.8,
      y: shore + 0.5,
      w: 2.6 + r() * 1.5,
      h: 1.3 + r() * 1.5,
      look: i % 3 === 1 ? BLUE : GREEN,
      lean: (r() - 0.5) * 0.12,
    });
  }
  range.sort((a, b) => b.h - a.h);
  cones(B, range, { seed: 21, trees: 6 });
  bank(
    B,
    [
      { x: -w * 0.98, y: shore - 0.1, r: 0.9, tone: 1, tails: [[0.4, 0.3, 2.6, 0.4]] },
      { x: w * 0.42, y: shore - 0.15, r: 0.8, tone: 3, tails: [[0.4, 0.3, 2.8, 0.42]] },
      { x: w * 0.98, y: shore - 0.2, r: 0.95, tone: 4 },
    ],
    { next: (c, i) => B.next(c.x, c.y, { depth: -0.1 + i * 0.08, late: 0.35, sway: 0.03 }) },
  );
  // the lake
  B.next(0, h * 0.75, { late: 0.2, floor: 0.45, reach: 5 });
  const edge = [];
  for (let i = 0; i <= 14; i++)
    edge.push([-W + (2 * W * i) / 14, shore + 0.42 + Math.sin(i * 1.9) * 0.14 + (r() - 0.5) * 0.1]);
  const line = spline(edge, { n: 6 });
  lake(B, [...line, [W, h], [-W, h]], { seed: 5, gap: narrow ? 0.46 : 0.42, colour: P.pale, foot: P.sky });
  B.ink(line, swell(0.05, 0.6), P.chalk);
  B.ink(
    line.map(([x, y]) => [x, y - 0.05]),
    0.014,
    P.indigo,
  );
  for (const [x, n] of [
    [-w * 0.9, 4],
    [w * 0.75, 5],
    [w * 0.1, 3],
  ]) {
    B.next(x, shore + 0.4, { late: 0.5 });
    stones(
      B,
      Array.from({ length: n }, (_, i) => [
        x + i * 0.34 - 0.5 + r() * 0.1,
        shore + 0.42 + r() * 0.16,
        0.14 + r() * 0.14,
      ]),
      3 + n,
    );
  }
  B.next(-w * 0.95, shore, { depth: 0.2, late: 0.6, sway: 0.04 });
  tree(B, -w * 0.95, shore + 0.5, 1.5, { seed: 4 });
  B.next(w * 0.93, shore, { depth: 0.2, late: 0.6, sway: 0.04 });
  tree(B, w * 0.93, shore + 0.5, 1.8, { seed: 9, dark: P.deep, mid: P.azurite, blossom: P.chalk });

  // lotus
  const bed = narrow
    ? [
        [-2.5, h - 1.6, 0.62],
        [-1.2, h - 0.75, 0.85],
        [2.3, h - 0.7, 0.95],
        [0.6, h - 1.9, 0.5],
        [3, h - 2.5, 0.5],
      ]
    : [
        [4.6, h - 1.2, 1.0],
        [6.7, h - 0.6, 1.2],
        [3.3, h - 0.55, 0.8],
        [6.9, h - 2.9, 0.72],
        [3.6, h - 3.1, 0.6],
        [-6.9, h - 0.6, 0.9],
        [-4.4, h - 0.45, 0.65],
      ];
  bed
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y, s], i) => {
      B.next(x, y, { depth: 0.3 + i * 0.06, late: 0.45 + (i % 3) * 0.12, sway: 0.03, reach: 0.8 });
      for (let k = 0; k < 4; k++)
        pad(
          B,
          x + (k - 1.5) * s * 0.75 + r() * 0.1,
          y + (k % 2) * s * 0.3 + 0.08,
          s * (0.42 + r() * 0.14),
          i * 5 + k,
        );
      lotus(B, x, y, s, {
        open: i % 4 === 1 ? 0.45 : 1,
        colour: i % 3 === 1 ? P.blush : P.chalk,
        tip: i % 3 === 2 ? P.sky : P.rose,
      });
      if (s > 0.7) lotus(B, x + s * 0.95, y + 0.16, s * 0.42, { open: 0.25, tip: P.rose });
    });
  const bird = live({
    x: narrow ? 2.5 : 5.5,
    y: narrow ? h - 3.75 : h - 3.6,
    size: narrow ? 1.15 : 1.35,
    late: 0.7,
    depth: 0.4,
    tall: 2,
    draw: (b, t) => crane(b, { t, bend: bird.bend ?? 0, flap: bird.flap ?? 0 }),
  });
  bird.flip = -1;
  const jump = { t: 9, from: 0, y: 0, way: 1, wait: 2.5 };
  const leaper = live({
    x: 0,
    y: 0,
    size: narrow ? 0.8 : 0.95,
    late: 0.2,
    depth: 0.5,
    draw: (b, t) => fish(b, { swim: Math.sin(t * 16) }),
  });
  const rings = live({
    x: 0,
    y: 0,
    late: 0.2,
    floor: 0,
    draw(b) {
      for (const [x, y, t0] of rings.list ?? []) {
        const k = t0 / 1.6;
        for (const d of [0, 0.35])
          if (k > d && k < 1)
            b.ink(arc(x, y - rings.y0, 0.15 + (k - d) * 1.1, 0, TAU, 26, 0.36), 0.03 * (1 - k), P.chalk);
      }
    },
    tall: 99,
  });
  rings.list = [];
  rings.y0 = top;
  const spot = narrow ? [-1.6, h - 2.6] : [4.9, h - 2.0];

  // the book
  const rows = [...el.querySelectorAll('[data-post]')];
  const boxes = rows.map((li) => page(li));
  const [a, z] = [boxes[0], boxes.at(-1)];
  const leaves = [];
  if (a) {
    B.next(a.x, a.y - top, { depth: 0.3, late: 0.35 });
    strap(B, a.x - a.w * 0.3, z.y + z.h - top + 0.5, 0.9);
    strap(B, a.x + a.w * 0.3, z.y + z.h - top + 0.5, 0.75, 2);
    board(B, a.x, a.y - top - 0.36, a.w + 0.5, 0.5);
    board(B, a.x, z.y + z.h - top + 0.38, a.w + 0.5, 0.5);
    boxes.forEach((b, i) => {
      const it = live({
        x: b.x,
        y: b.y - top + b.h / 2,
        order: ORDER.over,
        late: 0.3 + 0.07 * i,
        rest: true,
        tall: 1,
        draw: (brush) => leaf(brush, b.w, b.h, i + 1),
      });
      const me = { li: rows[i], it, home: [it.x, it.y], k: 0, want: 0 };
      const on = () => {
        if (!me.want) says('leaf', { i });
        me.want = 1;
      };
      me.li.onpointerenter = on;
      me.li.onfocusin = on;
      me.li.onpointerleave = me.li.onfocusout = () => (me.want = 0);
      leaves.push(me);
    });
  }
  seam(F, 1, 0, w);

  const splash = (x, y) => rings.list.push([x, y, 0]);
  return {
    home: narrow ? [-1.5, h - 4.1, 0.62] : [5.2, 2.1, 0.68],
    tick(dt, t, wind) {
      for (const me of leaves) {
        const near =
          Math.hypot(me.home[0] - wind.x, me.home[1] - wind.y) < 1.2 ? 0.35 * Math.min(1, wind.blow) : 0;
        me.k += (Math.max(me.want, near) - me.k) * (1 - Math.exp(-dt * 9));
        const flutter = near * Math.sin(t * 11 + me.home[1] * 4) * 0.03;
        me.it.x = me.home[0] + OUT * me.k;
        me.it.y = me.home[1] - 0.03 * me.k + flutter;
        const slide = (me.k * OUT * unit()).toFixed(1);
        if (slide !== me.slide) me.li.style.setProperty('--slide', `${(me.slide = slide)}px`);
      }
      // now and then the crane fishes; if the horse is near it opens its wings
      const close = Math.hypot(bird.x - wind.x, bird.y - wind.y) < 2.4 ? 1 : 0;
      bird.flap = (bird.flap ?? 0) + (close - (bird.flap ?? 0)) * (1 - Math.exp(-dt * 4));
      const fishing = Math.sin(t * 0.45) > 0.72 && !close ? 1 : 0;
      bird.bend = (bird.bend ?? 0) + (fishing - (bird.bend ?? 0)) * (1 - Math.exp(-dt * 3));
      // fish
      jump.wait -= dt;
      if (jump.wait < 0 && jump.t > LEAP)
        this.leap(spot[0] + Math.sin(t * 7) * 0.9, spot[1] + Math.cos(t * 5) * 0.35);
      jump.t += dt;
      const k = jump.t / LEAP;
      leaper.show = k < 1;
      if (k < 1) {
        leaper.x = jump.from + jump.way * (k - 0.5) * 2.1;
        leaper.y = jump.y - 1.7 * 4 * k * (1 - k) + 0.15;
        leaper.flip = jump.way;
        leaper.turn = jump.way * Math.atan2(-(1 - 2 * k) * 6.8, 2.1);
      } else if (!jump.done) {
        jump.done = true;
        splash(jump.from + jump.way * 1.05, jump.y);
        says('splash', { quiet: jump.alone });
      }
      for (const s of rings.list) s[2] += dt;
      rings.list = rings.list.filter((s) => s[2] < 1.6);
    },
    leap(x, y, asked = false) {
      Object.assign(jump, {
        t: 0,
        from: x,
        y,
        way: Math.sin(x * 9 + y * 5) > 0 ? 1 : -1,
        wait: 5 + ((x * 37) % 3) + 2,
        done: false,
        alone: !asked,
      });
      jump.y = y + top;
      splash(x - jump.way * 1.05, jump.y);
      if (asked) says('splash');
    },
    hot: () => false,
    press(x, y) {
      if (Math.hypot(x - bird.x, y - bird.y) < 1.3) {
        bird.flap = 1.4;
        says('crane');
        return true;
      }
      if (y - top > shore + 0.8) {
        this.leap(x, y - top, true);
        return true;
      }
      return false;
    },
    still() {
      leaper.show = false;
    },
  };
}
