/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dial: enamel, with a window at six where a moon would be.
import { printed } from '../kit/press.js';
import { TAU } from '../kit/shape.js';

import { plate, round, spin } from '../metal.js';
import { M, finish } from '../finish.js';
import { P2, MOON, sector, shift } from './where.js';
export function dial(add, S) {
  /* the dial: enamel, a printed track, and a window at six */
  const print = printed(S, S, (c, w) => {
    const k = w / 40,
      X = (v) => (v + 20) * k,
      Y = (v) => (20 - v) * k,
      g = c.createRadialGradient(X(-3), Y(5), 0, X(0), Y(0), 18 * k);
    g.addColorStop(0, '#1a45b4');
    g.addColorStop(0.4, '#0f2b84');
    g.addColorStop(0.8, '#081850');
    g.addColorStop(1, '#050b28');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    c.fillStyle = '#07143f';
    c.beginPath();
    c.arc(X(0), Y(0), 17.6 * k, 0, TAU);
    c.arc(X(0), Y(0), 14.0 * k, 0, TAU, true);
    c.fill();
    c.strokeStyle = '#f4efe2';
    c.lineWidth = 0.05 * k;
    for (const r of [16.45, 17.0]) {
      c.beginPath();
      c.arc(X(0), Y(0), r * k, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < 300; i++) {
      const a = (i / 300) * TAU,
        big = i % 5 === 0;
      c.lineWidth = (big ? 0.085 : 0.035) * k;
      c.beginPath();
      c.moveTo(X(Math.cos(a) * 16.45), Y(Math.sin(a) * 16.45));
      c.lineTo(X(Math.cos(a) * (big ? 17 : 16.75)), Y(Math.sin(a) * (big ? 17 : 16.75)));
      c.stroke();
    }
    c.strokeStyle = '#e2b26f';
    c.lineWidth = 0.06 * k;
    for (const r of [2.55, 14.02]) {
      c.beginPath();
      c.arc(X(0), Y(0), r * k, 0, TAU);
      c.stroke();
    }
    c.lineWidth = 0.1 * k;
    c.beginPath();
    c.arc(X(MOON[0]), Y(MOON[1]), 4.62 * k, -Math.PI * 0.955, -Math.PI * 0.045);
    c.stroke();
  });
  add(
    'dial',
    plate(
      round(17.5, 180),
      [round(0.55, 30), shift(sector(1.95, 4.35, 0.16, Math.PI - 0.16, 40), MOON)],
      3.02,
      3.42,
      0.1,
    ),
    finish('dial', {
      color: [1, 1, 1],
      rough: 0.3,
      metal: 0,
      coat: 1,
      fin: 6,
      f: [13.95, 2.6, 0, 0],
      map: print,
      edge: 0.2,
      shade: 0.25,
    }),
    [0, 0, 0],
    40,
  );
  for (const a of [40, 220])
    add(
      'foot',
      spin(
        [
          [0, -1.9],
          [0.32, -1.9],
          [0.32, 0],
          [0, 0],
        ],
        16,
      ),
      M.gilt(),
      [...P2(13.6, a), 3.02],
      36,
    );
}
