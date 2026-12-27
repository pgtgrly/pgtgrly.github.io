/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: two rows of cut letters in front of a sun that opens like a fan.
import { Pop, D, wavy, put } from './pop.js';
import { arc, card, fan, word, both, star, circle, strip, smoothed } from './paper.js';
import { Many, join } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import words from './words.js';
import { cleave } from './cut.js';
import { flock } from './birds.js';

const [first1 = '', ...others] = (words.name ?? '').toUpperCase().split(' ');
const rest = others.join(' ');

// one row: white letters on a wider, darker set of the same, in two halves with the crease between them
function letters(text, high, foot, thin, wide) {
  if (!text) return null;
  const n = text.replace(/ /g, '').length,
    crease = n % 2 ? null : n / 2,
    row = (o) => {
      const g = word(text, { height: high, y: high / 2 + foot, gap: 0.2, crease, ...o });
      return crease == null ? cleave(g) : g;
    },
    front = row({ weight: thin, t: 0.07, c: '#fffdf6' }),
    back = row({ weight: wide, t: 0.05, z: -0.16, c: '#12363f' });
  return [0, 1].map((i) => join([front[i], back[i]]));
}

export function name(w) {
  const p = new Pop(w, 'name'),
    sun = (at, n, R, wedge, cols) => {
      const g = (c) => {
          const a = wedge * D,
            pts = [
              [0, 0],
              [R, 0],
              ...arc(
                R * Math.cos(a / 2),
                R * Math.sin(a / 2),
                R * Math.sin(a / 2) * 1.02,
                -90 + wedge / 2,
                90 + wedge / 2,
                10,
              ),
              [R * Math.cos(a), R * Math.sin(a)],
            ];
          return card(pts, c, { t: 0.04 });
        },
        m = cols.map((c) => new Many(g(c), w.paper, n));
      m.forEach((q) => p.group.add(q.mesh));
      p.each((f) => {
        m.forEach((q) => q.clear());
        fan(f, at, n, wedge * D, (i, k) => {
          const q = m[i % m.length];
          q.set(q.mesh.count, k);
        });
        m.forEach((q) => q.done());
      });
    };
  sun(-5.75, 26, w.tight ? 7.2 : 7.3, 13, ['#f2a21f', '#fbc64f']);
  sun(-5.35, 18, w.tight ? 4.9 : 4.5, 18, ['#e2481f', '#f0672f']);
  const tall = w.tight ? 1.2 : 1,
    up = (L) => L.map((g) => g.scale(1, tall, 1)),
    first = letters(first1, 3.25, 0.62, 0.125, 0.185);
  const hill = (x, h, a, s) => wavy(-x, x, h, a, 14, s),
    back = p.v(
      w.tight ? -4.72 : -3.75,
      81,
      both([[hill(9.3, 0.86, 0.12, 3), '#12363f', { z: -0.16 }]]).map((g, i) =>
        join([g, ...up([first[i].translate(0, w.tight ? 1.3 : 0, 0)])]),
      ),
    );
  p.v(-2.75, 81, [
    [hill(9.5, 0.82, 0.3, 5), '#1f7a5c'],
    [hill(9.0, 0.42, 0.2, 8), '#56a868', { z: 0.14 }],
  ]);
  const second = letters(rest, 3.85, 0.55, 0.12, 0.175);
  p.v(
    0.55,
    81,
    both([[hill(8.6, 0.74, 0.12, 9), '#12363f', { z: -0.16 }]]).map((g, i) =>
      join([g, ...(second ? up([second[i]]) : [])]),
    ),
  );
  p.v(1.0, 81, [[wavy(-8.9, 8.9, 0.34, 0.16, 26, 4), '#e2481f']]);
  const flower = (x, y, s, c) => [
    [star(x, y, 0.42 * s, 0.2 * s, 7), c, { z: 0.1 }],
    [circle(x, y, 0.15 * s, 14), '#fbc64f', { z: 0.16 }],
  ];
  p.v(1.0, 81, [
    ...[-8.3, -7.4, 7.5, 8.4].flatMap((x, i) => [
      [
        strip(
          [
            [x, 0],
            [x + 0.1, 0.5],
            [x, 1.0 + (i % 2) * 0.4],
          ],
          0.09,
        ),
        '#1f7a5c',
        { z: 0.06 },
      ],
      ...flower(x, 1.05 + (i % 2) * 0.4, 1.15, i % 2 ? '#fffdf6' : '#f59a8b'),
    ]),
  ]);
  // clouds on slides, and a flock on wires that the tab sends round the sun
  const cloud = (s) =>
    card(
      smoothed(
        [
          [-1.5, 0],
          [-1.7, 0.45],
          [-1.1, 0.75],
          [-0.7, 1.2],
          [0, 1.15],
          [0.45, 1.45],
          [1.1, 1.1],
          [1.25, 0.7],
          [1.8, 0.5],
          [1.6, 0],
        ].map(([x, y]) => [x * s, y * s]),
        4,
      ),
      '#fffdf6',
    );
  p.on(back, cloud(1.05), -1, () => put(-6.6 + Math.sin(p.t * 0.23) * 0.5, 5.0, -0.75));
  p.on(back, cloud(0.8), 1, () => put(6.9 + Math.sin(p.t * 0.19 + 2) * 0.5, 5.9, -0.9));
  p.on(back, cloud(0.6), 1, () => put(4.6 + Math.sin(p.t * 0.27 + 1) * 0.4, 7.3, -1.1));
  flock(p, back);
  p.print = (x, W, Hh) => {
    x.fillStyle = '#17606a';
    x.fillRect(-W, -Hh, 2 * W, 2 * Hh);
    x.save();
    x.translate(0, -3.4 * p.S + p.Z0);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * TAU;
      x.fillStyle = i % 2 ? '#1c6d76' : '#145661';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      x.lineTo(Math.cos(a + TAU / 46) * 30, Math.sin(a + TAU / 46) * 30);
      x.fill();
    }
    x.restore();
  };
  p.tab(w.tight ? 8.6 : 8.55, 1.75, '#e2481f', 'Send the birds round the sun');
  return p;
}
