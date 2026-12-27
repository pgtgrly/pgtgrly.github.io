/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last part: a mug, and the ways out.

import { mug } from './mug.js';
import { count } from './slides.js';

const COLOURS = [
  [0.98, 0.82, 0.28],
  [0.98, 0.48, 0.22],
  [0.55, 0.8, 0.93],
  [0.68, 0.84, 0.5],
];

export function end({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf }) {
  const cx = P(158.8, 81),
    z = zone(cx, 0, P(26.6, 13.4), P(16.6, 27.4), { z: 0.1 });
  z.floor = P(-8, -12);
  z.rest = P([cx + 9, -8.25], [cx + 3.25, 7.75]);
  mug({ scene, P, cx });
  boxed(z, '.b-end', P(cx - 1.6, cx - 6.0), P(8.0, 5.1), P(13, 12), { z: 0.02, fs: P(29, 42) });
  // a sticky note for every way out, two to a row, however many there are; and one to begin again
  const n = count('b-link'),
    rows = Math.ceil(n / 2),
    step = Math.min(P(3.5, 3.2), P(9.7, 12.5) / rows),
    [w, h] = [P(6.6, 5.95), Math.min(P(1.95, 2.04), step - 0.3)],
    note = (sel, x, y, wide, high, colour, fs) => {
      D.sheet(x + wide / 2, y - high / 2, wide, high, 0.06 + (y % 1) * 0.02, D.paper(colour, {}), {
        lift: 0.5,
        corner: [1, -1],
      });
      boxed(z, sel, x + P(0.55, 0.5), y - P(0.38, 0.34) * (high / 1.95), wide - 0.8, {
        z: 0.09,
        fs,
        h: high - 0.35,
      });
      return ledge(z, topOf(x + 0.05, x + wide - 0.05, y), { z: 0.1 });
    },
    notes = Array.from({ length: n }, (_, i) => {
      const [col, row] = [i % 2, Math.floor(i / 2)],
        x = col ? P(cx + 6.0, cx + 0.25) : P(cx - 1.7, cx - 6.2);
      return note(
        `.b-link${i + 1}`,
        x + P(0.6, 0) * (row % 2) * (col ? 0.7 : 1),
        P(4.75, 1.25) - row * step - (col ? P(0.5, 0.3) : 0) * (step / 3.5),
        w,
        h,
        COLOURS[i % COLOURS.length],
        P(36, 44),
      );
    }),
    again = note(
      '.b-again',
      P(cx - 0.6, cx - 3.4),
      P(-5.55, -11.6),
      P(7.4, 7.2),
      1.8,
      [0.95, 0.94, 0.9],
      P(30, 42),
    );
  const ground = P(-5.6, -8.3);
  if (!tall) {
    ledge(z, topOf(cx - 13.5, cx - 1.6, ground), { ground: 1, z: 0.02 });
    const a = art(z, 14, 0.012);
    a.speed = 40;
    for (const y of [0, -0.06]) a.rule(cx - 13.4, ground + y, cx - 1.6, ground + y, { w: 0.08, wob: 0.05 });
  }
  // from the top of the last note to the first, back and forth
  const upstairs = (p) => {
    for (let row = rows - 1; row >= 0; row--) {
      const pair = notes.slice(row * 2, row * 2 + 2),
        order = (rows - row) % 2 ? pair : pair.reverse();
      for (const f of order) {
        const way = order === pair && (rows - row) % 2 ? 1 : -1;
        p.jump(way > 0 ? f.x0 + 0.6 : f.x1 - 0.6, f, 0.7).walk(way > 0 ? f.x1 - 0.5 : f.x0 + 0.9, f);
      }
    }
  };
  z.path = (p) => {
    p.from(...L.K5);
    if (tall) {
      const f = notes[Math.min(1, n - 1)];
      p.jump(f.x1 - 0.6, f, 0.6)
        .mark('go')
        .walk(f.x0 + 0.6, f)
        .jump(again.x1 - 0.6, again, 0.5)
        .walk(again.x0 + 1, again);
      p.do('look', 1, { f: 1 });
      upstairs(p);
      return p.do('wave', 1.8, { f: 1 }).mark('pose').do('sit', 4, { f: 1 }).mark('end').do('idle', 0.5);
    }
    p.jump(cx - 12.4, ground, 0.7)
      .walk(cx - 4.6, ground)
      .mark('go')
      .walk(cx - 1.9, ground)
      .jump(again.x0 + 0.5, again, 0.7)
      .walk(again.x0 + 3, again);
    upstairs(p);
    p.mark('pose')
      .do('wave', 2.2, { f: 1 })
      .do('sit', 5.5, { f: 1 })
      .jump(cx - 4.6, ground, 0.4)
      .mark('end')
      .do('idle', 0.5);
  };
  D.shavings(
    P(
      [
        [cx - 11.8, 6.4, 0, 0.4, 0.9],
        [cx + 12, -6.2, 0, 2, 0.8],
      ],
      [[cx + 5, 12.2, 0, 1, 0.8]],
    ),
  );
}
