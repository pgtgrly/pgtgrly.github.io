/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The high pass: a ridge at first light, poles with strings of flags between them, one large flag for every link, and the flag the horse lives on.
import { P, mix } from '../paint/pigments.js';
import { rng, smooth } from '../kit/shape.js';
import { swell } from '../paint/brush.js';
import { bank } from '../draw/cloud.js';
import { BLUE, EARTH, SNOW, crag, hill, mountain } from '../draw/land.js';
import { sun } from '../draw/fire.js';
import { along, flag, rope } from '../draw/flags.js';
import { ORDER } from '../world.js';
import { mount, roller } from '../draw/mount.js';
import { stones } from '../draw/water.js';
import { EDGE, seam } from './seams.js';

const SIDE = 0.13; // how far a pole is from its string's last flag

function pole(B, x, y0, y1) {
  const l = [
    [x, y1],
    [x + 0.03, (y0 + y1) / 2],
    [x, y0],
  ];
  B.dots(l, 0.24, P.indigo, 0.5);
  B.ink(l, 0.085, P.soot);
  B.ink(l, 0.072, mix(P.clay, P.earth, 0.4));
  B.dots(l, 0.072, P.earth, 0.9);
  for (let i = 0; i < 5; i++)
    B.ink(
      [
        [x - 0.09, y0 + 0.18 + i * 0.04],
        [x + 0.09, y0 + 0.16 + i * 0.04],
      ],
      0.018,
      P.cinnabar,
    );
  B.disc(x, y0 - 0.06, 0.12, P.orpiment, { n: 14 });
}

export function end({ B, F, narrow, w, h, top, el, page, live, says }) {
  const W = w + 2;
  const r = rng(77);
  const foot = h - (narrow ? 1.0 : 1.05); // where the silk begins again
  const pass = foot - (narrow ? 3.1 : 2.3);
  B.next(0, 0, { late: 0 });
  B.flat(
    [
      [-W, 0],
      [W, 0],
      [W, foot * 0.5],
      [-W, foot * 0.5],
    ],
    (_, y) => mix(EDGE[3], mix(P.minium, P.straw, 0.42), y > 0 ? 1 : 0),
  );
  B.flat(
    [
      [-W, foot * 0.5],
      [W, foot * 0.5],
      [W, foot + 0.2],
      [-W, foot + 0.2],
    ],
    (_, y) => mix(mix(P.minium, P.straw, 0.42), P.blush, y > foot ? 1 : 0),
  );
  const own = page(el.querySelector('.own'));
  B.next(own.x, own.y - top, { depth: -0.6, late: 0.9 });
  sun(B, narrow ? 1.7 : own.x - 0.2, own.y - top + own.h * 0.45, narrow ? 1.7 : 1.65);
  // ranges, one behind another
  B.next(0, pass, { depth: -0.45, late: 0.1 });
  mountain(B, -w * 0.62, pass + 1.0, narrow ? 4.4 : 6.8, narrow ? 3 : 3.7, SNOW, { seed: 23, n: 11 });
  B.next(w * 0.4, pass, { depth: -0.35, late: 0.15 });
  mountain(B, w * 0.52, pass + 1.1, narrow ? 4 : 6.2, narrow ? 2.4 : 2.9, SNOW, { seed: 29, n: 9 });
  for (let i = 0; i < (narrow ? 4 : 8); i++) {
    const x = -w + (2 * w * i) / (narrow ? 3 : 7);
    B.next(x, pass + 0.6, { depth: -0.2, late: 0.2 });
    crag(B, x + (r() - 0.5) * 0.7, pass + 1.5, 1.9 + r(), 1.5 + r() * 1.1, [BLUE, EARTH, BLUE][i % 3], {
      seed: 90 + i,
      lean: (r() - 0.5) * 0.2,
    });
  }
  bank(
    B,
    [
      { x: -w * 0.9, y: pass + 0.35, r: 0.95, tone: 0, tails: [[0.4, 0.3, 3, 0.4]] },
      { x: -w * 0.28, y: pass + 0.55, r: 0.8, tone: 1 },
      { x: w * 0.24, y: pass + 0.5, r: 0.85, tone: 4, tails: [[-0.4, 0.3, -2.8, 0.4]] },
      { x: w * 0.72, y: pass + 0.4, r: 0.95, tone: 3 },
      { x: w * 1.02, y: pass + 0.3, r: 0.8, tone: 2 },
    ],
    { next: (c, i) => B.next(c.x, c.y, { depth: i * 0.06, late: 0.35 + i * 0.06, sway: 0.03 }) },
  );
  B.next(0, foot - 0.5, { depth: 0.2, late: 0.4, reach: 3 });
  hill(
    B,
    [
      [-W, pass + 0.95],
      [-w * 0.6, pass + 0.8],
      [-w * 0.1, pass + 1.25],
      [w * 0.4, pass + 1.0],
      [w * 0.85, pass + 0.7],
      [W, pass + 0.85],
    ],
    foot + 0.3,
    { seed: 41, top: mix(P.leaf, P.straw, 0.35), foot: P.malachite, tufts: 60, flowers: 30, folds: 4 },
  );

  /* the strings: one for every row of links, and small ones that run down to the ground */
  const links = [...el.querySelectorAll('.flags li')].map((li, i) => ({ li, i, ...page(li) }));
  const rows = [];
  for (const l of links) (rows.find((k) => Math.abs(k[0].y - l.y) < 0.2) ?? rows[rows.push([]) - 1]).push(l);
  const [x0, x1] = [
    Math.min(...links.map((l) => l.x - l.w / 2)) - SIDE - 0.14,
    Math.max(...links.map((l) => l.x + l.w / 2)) + SIDE + 0.14,
  ];
  const high = rows[0][0].y - top;
  B.next(x0, high, { depth: 0.25, late: 0.45 });
  pole(B, x0, high - 0.35, foot - 0.75);
  B.next(x1, high, { depth: 0.25, late: 0.45 });
  pole(B, x1, high - 0.35, foot - 0.75);
  B.next(x0, foot - 0.8, { depth: 0.3, late: 0.55 });
  stones(
    B,
    [
      [x0 - 0.3, foot - 0.72, 0.24],
      [x0 + 0.28, foot - 0.7, 0.27],
      [x0 - 0.05, foot - 0.56, 0.3],
    ],
    2,
  );
  stones(
    B,
    [
      [x1 - 0.3, foot - 0.72, 0.26],
      [x1 + 0.28, foot - 0.7, 0.24],
      [x1, foot - 0.56, 0.31],
    ],
    3,
  );
  const big = [];
  for (const row of rows) {
    const y = row[0].y - top;
    B.next(0, y, { depth: 0.25, late: 0.5 });
    const line = rope([x0, y - 0.08], [x1, y - 0.08], 0.1, 30);
    B.ink(line, 0.022, P.lac);
    B.ink(line, 0.012, P.straw);
    for (const l of row) {
      const mine = l.li.classList.contains('own');
      const me = { l, mine, pull: 0, want: 0, w: l.w * 0.94, h: l.h };
      me.it = live({
        x: l.x,
        y: y + 0.03,
        order: mine ? ORDER.live : ORDER.over,
        late: 0.55 + 0.04 * l.i,
        depth: 0.3,
        tall: 3,
        draw: (b, t) =>
          (me.at = flag(b, me.w, me.h, mine ? 1 : l.i, {
            t,
            phase: l.i * 0.37,
            wind: 0.35 + me.pull,
            emblem: mine ? -1 : l.i,
            empty: mine,
          })),
      });
      const on = () => {
        if (!me.want) says('flag', { i: l.i });
        me.want = 1;
      };
      l.li.onpointerenter = on;
      l.li.onfocusin = on;
      l.li.onpointerleave = l.li.onfocusout = () => (me.want = 0);
      me.it.piece.least = 2.7; // its word is written in white: the flag has its colour from the start
      big.push(me);
    }
  }
  const small = [];
  const strings = narrow
    ? [
        [[x0, high - 0.2], [w + 0.6, high - 1.2], 0.25, 9],
        [[x0, rows.at(-1)[0].y - top + 2.2], [x1, rows.at(-1)[0].y - top + 2.6], 0.5, 9],
      ]
    : [
        [[x0, high - 0.25], [-w - 1, foot - 1.6], 0.5, 5],
        [[x1, high - 0.25], [w + 1, foot - 1.4], 0.5, 5],
        [[x0, high - 0.3], [x1, high - 0.3], -0.42, 20],
      ];
  strings.forEach(([a, b, sag, n], s) => {
    B.next((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { depth: 0.2, late: 0.5 });
    const line = rope(a, b, sag);
    B.ink(line, 0.014, P.lac);
    // a whole string is one thing to draw
    const it = live({
      x: 0,
      y: 0,
      late: 0.6,
      depth: 0.2,
      tall: 99,
      draw(brush, t) {
        for (let i = 0; i < n; i++) {
          const [x, y, tilt] = along(line, (i + 0.5) / n);
          brush.push(x, y);
          flag(brush, narrow ? 0.46 : 0.5, narrow ? 0.4 : 0.44, i + s, {
            t: t * 1.2,
            phase: i * 0.23 + s,
            wind: 0.5 + (it.gust ?? 0),
            across: 4,
            down: 3,
            tilt,
          });
          brush.pop();
        }
      },
    });
    it.mid = [(a[0] + b[0]) / 2, top + (a[1] + b[1]) / 2];
    small.push(it);
  });
  bank(
    F,
    [
      { x: -w * 0.98, y: foot - 0.05, r: 0.8, tone: 1, tails: [[0.4, 0.2, 2.6, 0.42]] },
      { x: w * 0.98, y: foot, r: 0.8, tone: 0, tails: [[-0.4, 0.2, -2.6, 0.42]] },
    ],
    { next: (c, i) => F.next(c.x, c.y, { depth: 0.8, late: 0.6 + i * 0.1, sway: 0.04 }) },
  );
  seam(F, 3, 0, w);
  F.next(0, foot, { late: 0 });
  mount(F, W, foot, h + 3, { above: true });
  roller(F, W, h - 0.32);

  const his = big.find((f) => f.mine);
  return {
    home: narrow ? [-1.6, high - 0.9, 0.5] : [2.2, 1.35, 0.55],
    // where the horse goes when the wind drops: x, y, size
    stable: his && [
      his.l.x + 0.12,
      his.l.y + his.l.h * 0.4,
      Math.min((his.w - 0.4) / 4.6, (his.h - 1.05) / 3.3),
    ],
    tick(dt, t, wind) {
      for (const f of big) {
        const near =
          Math.hypot(f.it.x - wind.x, f.it.y + 0.8 - wind.y) < 1.7 && !wind.home
            ? 0.7 * Math.min(1, wind.blow)
            : 0;
        f.pull += (Math.max(f.want * 0.5, near) - f.pull) * (1 - Math.exp(-dt * 5));
      }
      for (const s of small) {
        const near = 1 - smooth(1, 5, Math.abs(s.mid[1] - wind.y));
        s.gust =
          (s.gust ?? 0) + (near * 0.7 * Math.min(1.2, wind.blow) - (s.gust ?? 0)) * (1 - Math.exp(-dt * 2));
      }
    },
    hot: () => false,
    press: () => false,
    still() {},
  };
}
export { swell };
