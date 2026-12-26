/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job: a stage. The tab opens the curtains and puts a hand up, the wheel changes the slide.
import { Pop } from './pop.js';
import { arc, card, rect, round, star, circle } from './paper.js';
import { join } from './kit/geo.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { sp, spring, put } from './pop.js';
import { crowd } from './crowd.js';
import { slides } from './slides.js';
import { speaker } from './speaker.js';

export function stage(w) {
  const p = new Pop(w, 'stage'),
    arch = [
      [-8.4, 0],
      [-6.7, 0],
      ...arc(0, 3.7, 6.7, 180, 0, 40, 2.5),
      [6.7, 0],
      [8.4, 0],
      [8.4, 6.2],
      [6.2, 7.1],
      [2.6, 7.45],
      ...arc(0, 7.4, 1.6, 0, 180, 16, 1.15),
      [-2.6, 7.45],
      [-6.2, 7.1],
      [-8.4, 6.2],
    ],
    gold = '#f0b43c',
    red = '#b3202c';
  const b = p.v(-4.9, 81, [
    [rect(-8, 0, 16, 6.6), '#23304f', { holes: [round(0.75, 0.75, 5.0, 3.1, 0.1)] }],
    [round(0.5, 0.5, 5.5, 3.6, 0.15), '#f7f1e2', { z: 0.06, holes: [round(0.8, 0.8, 4.9, 3.0, 0.1)] }],
  ]);
  slides(p, b);
  // curtains fold up like a concertina
  const folds = 9,
    pleat = (s) =>
      join(
        Array.from({ length: folds }, (_, i) =>
          card(rect(i * 0.78 * s - (s < 0 ? 0.78 : 0), 0, 0.78, 6.4), i % 2 ? '#a81b28' : '#c62a35', {
            z: i % 2 ? 0 : 0.12,
            t: 0.05,
          }),
        ),
      ),
    open = sp(0.2),
    mid = p.v(-3.2, 81, [
      [rect(-7.6, 6.0, 15.2, 0.8), red],
      [rect(-8, 0, 0.7, 6.6), red],
      [rect(7.3, 0, 0.7, 6.6), red],
    ]);
  for (const s of [-1, 1])
    p.on(mid, pleat(-s), s, (dt) => {
      if (s < 0) spring(open, p.pull, dt, 40, 9);
      const k = mix(0.66, 0.2, clamp(open.x));
      return put(s * 7.35, 0.1, 0.1, 0, 0, 0, [k, 1, 1]);
    });
  speaker(p);
  p.v(-1.45, 81, [[arch, gold, { t: 0.08 }]]);
  p.v(-1.45, 81, [
    [
      [
        [-8.1, 0.3],
        [-6.98, 0.3],
        ...arc(0, 3.7, 6.98, 180, 0, 40, 2.78),
        [6.98, 0.3],
        [8.1, 0.3],
        [8.1, 6.0],
        [6.1, 6.85],
        [2.4, 7.1],
        [-2.4, 7.1],
        [-6.1, 6.85],
        [-8.1, 6.0],
      ],
      red,
      { z: 0.1 },
    ],
    [star(0, 7.45, 0.72, 0.3, 6), '#fffaf0', { z: 0.16 }],
    ...[-5.4, -3.6, 3.6, 5.4].map((x) => [
      circle(x, 6.72 - Math.abs(x) * 0.05, 0.17, 14),
      '#fbe6bb',
      { z: 0.16 },
    ]),
  ]);
  crowd(p);
  p.print = (x, W, H) => {
    x.fillStyle = '#f3e7cd';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    x.save();
    x.translate(0, p.Z0 - 1.2 * p.S);
    x.strokeStyle = '#e8d4ab';
    x.lineWidth = 0.32;
    for (let r = 3; r < 26; r += 0.95) {
      x.beginPath();
      x.ellipse(0, -2, r, r * 0.72, 0, 0, TAU);
      x.stroke();
    }
    x.restore();
  };
  p.tab(8.75, 2.1, '#b3202c', 'Open the curtains');
  return p;
}
