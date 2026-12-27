/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: a sprayed disc, and a stencil held over it.
import { Art } from '../spray/art.js';
import { TAU } from '../spray/gl.js';
import { MARK } from '../spray/mark.js';
import { roll, calm, dots } from './tools.js';

export function studio(W, H, S, B) {
  const A = new Art(W, H, S, 11),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale,
    [cx, cy, R] = B.disc;
  roll(
    A,
    [sm ? 5 : W * 0.02, sm ? 8 : 14, W - (sm ? 6 : W * 0.02), B.ground - (sm ? 8 : 24)],
    '#9fd3e8',
    0,
    0.72,
    { w: sm ? 80 : 132, dry: 0.45 },
  );
  B.words[1].forEach((r, i) => calm(A, r, '#e4f1f3', 0.72 + i * 0.14, 0.86 + i * 0.14, B));
  // the disc goes on freehand, round and round
  const g = f.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#ff7f35');
  g.addColorStop(0.6, '#ff5a1f');
  g.addColorStop(1, '#d93f0c');
  f.fillStyle = '#f4f0e6';
  f.beginPath();
  f.arc(cx, cy, R, 0, TAU);
  f.fill();
  f.fillStyle = g;
  f.beginPath();
  f.arc(cx, cy, R * 0.84, 0, TAU);
  f.fill();
  const spin = (r, w, t0, t1) =>
    A.way(
      1,
      Array.from({ length: 41 }, (_, i) => [
        cx + Math.cos((i / 40) * TAU - 2) * r,
        cy + Math.sin((i / 40) * TAU - 2) * r,
      ]),
      w,
      t0,
      t1,
    );
  spin(R * 0.93, R * 0.34, 0, 0.34);
  spin(R * 0.62, R * 0.52, 0.3, 0.66);
  spin(R * 0.25, R * 0.62, 0.62, 0.92);
  for (let i = 0; i < 9; i++) {
    const a = o() * TAU,
      r = R * (1.12 + o() * 0.35);
    dots(
      A,
      cx + Math.cos(a) * r - 40 * k,
      cy + Math.sin(a) * r - 40 * k,
      cx + Math.cos(a) * r + 40 * k,
      cy + Math.sin(a) * r + 40 * k,
      9,
      '#ff5a1f',
      3.4 * k,
    );
  }
  // the stencil: the black comes first, and little bridges hold its loose parts in place
  const s = (R * 2) / 64,
    on = (x) => {
      x.translate(cx - R, cy - R);
      x.scale(s, s);
    },
    path = (i) => new Path2D(MARK[i][1]);
  A.ink('#f00', (x) => {
    on(x);
    x.globalCompositeOperation = 'source-over';
    for (let i = 2; i < 6; i++) x.fill(path(i));
    x.fill(path(8));
  });
  A.wipe((x) => {
    on(x);
    x.fill(path(6));
    x.fill(path(7));
    x.fill(path(9));
    x.fill(path(10));
    x.lineWidth = 0.85;
    for (const [a, b, c, d] of [
      [10, 41, 21, 38.5],
      [26, 55, 27.5, 44],
      [47, 37, 39, 36.5],
      [31, 25.5, 35.5, 18.5],
      [47, 2, 47, 9],
      [38, 23, 42.5, 18],
    ]) {
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, d);
      x.stroke();
    }
  });
  // the edge of the card, where the spray went past it
  A.ink('#f00', (x) => {
    on(x);
    x.lineWidth = 1.5;
    x.save();
    const blur = 1.6 * s * A.S;
    if ('filter' in x) x.filter = 'blur(' + blur + 'px)';
    else {
      x.shadowColor = x.strokeStyle;
      x.shadowBlur = blur * 2;
      x.shadowOffsetX = 4096;
      x.translate(-4096 / (s * A.S), 0);
    }
    x.globalAlpha = 0.62;
    x.strokeRect(5, 0.5, 57, 58);
    x.restore();
  });
  A.ink('#0f0', (x) => {
    on(x);
    x.fill(path(7));
    x.fill(path(9));
  });
  A.wipe((x) => {
    on(x);
    x.fill(path(10));
  });
  A.scan(2, [cx - R, cy - R, cx + R, cy + R], R * 0.36, 0.12, 0.72);
  A.way(
    3,
    [
      [cx + R * 0.1, cy - R * 0.1],
      [cx + R * 0.2, cy + R * 0.05],
    ],
    R * 0.5,
    0.0,
    0.1,
  );
  A.way(
    3,
    [
      [cx + R * 0.3, cy - R * 0.5],
      [cx + R * 0.62, cy - R * 0.5],
    ],
    R * 0.8,
    0.12,
    0.3,
  );
  if (sm) A.run(cx - R * 0.5, cy + R * 0.9, 34, 3, 1, 0.8, '#ff5a1f');
  else
    for (let i = 0; i < 6; i++) {
      const a = 0.5 + i * 0.42;
      A.run(
        cx + Math.cos(a) * R * 0.97,
        cy + Math.sin(a) * R * 0.97,
        30 + o() * 130,
        3.6,
        1,
        0.8,
        i % 2 ? '#f4f0e6' : '#ff5a1f',
      );
    }
  return {
    A,
    ink: ['#121216', '#f4f0e6', '#ffffff'],
    metal: 0,
    fluo: 0,
    peel: 0.735,
    can: ['#ff5a1f', '#121216', '#f4f0e6'],
  };
}
