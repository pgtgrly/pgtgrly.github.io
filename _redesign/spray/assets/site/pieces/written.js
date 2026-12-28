/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rain. A fat stripe for every post, and an umbrella that works.
import { Art, box } from '../spray/art.js';
import { mix, hex } from '../spray/gl.js';
import { roll, calm, grad } from './tools.js';

export const STRIPES = ['#7d1518', '#0c4f63', '#54306e', '#1b5236', '#77390c'];
export function written(W, H, S, B) {
  const A = new Art(W, H, S, 41),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.013, sm ? 7 : 12, W - (sm ? 5 : W * 0.02), B.ground - (sm ? 9 : 24)],
    '#6d7f8c',
    0,
    0.5,
    { w: sm ? 80 : 130, dry: 0.5 },
  );
  const [h, ...L] = B.words[4];
  calm(A, h, '#1d2630', 0.5, 0.58, B, sm ? 9 : 16);
  const n = L.length - 1,
    x0 = B.margin || (sm ? 4 : W * 0.012);
  L.forEach((r, i) => {
    const last = i === n,
      c = last ? '#1d2630' : STRIPES[i % 5],
      m = sm ? 5 : 9,
      y = (r[1] + r[3]) / 2,
      w = r[3] - r[1] + m * 2,
      p = [
        [last ? r[0] - 16 : x0 - 10, y + (o() - 0.5) * 3],
        [
          last
            ? r[2] + 18
            : Math.max(r[2] + (sm ? 10 : 40), W * (sm ? 0.9 : 0.585)) + (sm ? 0 : (o() - 0.4) * W * 0.035),
          y + (o() - 0.5) * 3,
        ],
      ];
    A.ways.push({
      kind: 0,
      pts: p,
      w: w * 1.16,
      t0: 0.58 + (i * 0.42) / (n + 1),
      t1: 0.58 + ((i + 1) * 0.42) / (n + 1),
      soft: 0.28,
      rgb: hex(c),
    });
    if (!last)
      for (let j = 0; j < (sm ? 2 : 4); j++)
        A.run(
          mix(p[0][0] + 30, p[1][0] - 20, o()),
          y + w * 0.45,
          (14 + o() * 60) * (sm ? 0.5 : 1),
          sm ? 2.4 : 3.6,
          1,
          0.5 + o() * 0.4,
          c,
        );
  });
  // the umbrella: eight ribs, a hooked stick, and a colour for every panel
  const [ux, uy, ur] = B.brolly,
    top = [ux, uy - ur * 0.62],
    P = 8,
    edge = (i) => {
      const a = Math.PI * (1 - i / P);
      return [ux + Math.cos(a) * ur, uy];
    };
  const rib = (i) => {
    const e = edge(i),
      m = (i / P - 0.5) * 2;
    return [[...top], [ux + m * ur * 0.72, uy - ur * 0.56], [e[0], uy]];
  };
  const side = (i) => {
    const [a, c, d] = rib(i),
      out = [];
    for (let j = 0; j <= 14; j++) {
      const t = j / 14,
        u = 1 - t;
      out.push([
        u * u * a[0] + 2 * u * t * c[0] + t * t * d[0],
        u * u * a[1] + 2 * u * t * c[1] + t * t * d[1],
      ]);
    }
    return out;
  };
  const ribs = Array.from({ length: P + 1 }, (_, i) => side(i));
  const stick = [
    [ux, uy - ur * 0.2],
    [ux, uy + ur * 0.74],
    ...Array.from({ length: 11 }, (_, i) => [
      ux + ur * 0.115 * (1 - Math.cos((i / 10) * Math.PI)),
      uy + ur * 0.74 + ur * 0.13 * Math.sin((i / 10) * Math.PI),
    ]),
  ];
  f.strokeStyle = '#a05a1e';
  f.lineCap = 'round';
  f.lineJoin = 'round';
  f.lineWidth = 15 * k;
  A.path(f, stick, false);
  f.stroke();
  A.ink('#f00', (x) => {
    x.lineWidth = 26 * k;
    x.lineJoin = 'round';
    A.path(x, stick, false);
    x.stroke();
  });
  A.wipe((x) => {
    x.lineWidth = 14 * k;
    x.lineJoin = 'round';
    A.path(x, stick, false);
    x.stroke();
  });
  const skirt = (i) => {
    const a = ribs[i].at(-1),
      b = ribs[i + 1].at(-1);
    return [a, [(a[0] + b[0]) / 2, uy - ur * 0.085], b];
  };
  const panel = (i) => {
    const [a, m, b] = skirt(i),
      q = [];
    for (let j = 0; j <= 10; j++) {
      const t = j / 10,
        u = 1 - t;
      q.push([
        u * u * a[0] + 2 * u * t * m[0] + t * t * b[0],
        u * u * a[1] + 2 * u * t * m[1] + t * t * b[1],
      ]);
    }
    return [...ribs[i], ...q, ...[...ribs[i + 1]].reverse()];
  };
  for (let i = 0; i < P; i++) {
    const p = panel(i),
      b = box([p]);
    f.fillStyle = grad(
      f,
      0,
      b[1],
      0,
      uy,
      i % 2
        ? [
            [0, '#ff7a3a'],
            [1, '#d3202a'],
          ]
        : [
            [0, '#fff0a0'],
            [0.5, '#ffd21f'],
            [1, '#ff9d14'],
          ],
    );
    A.path(f, p);
    f.fill();
    A.way(1, p, ur * 0.3, (i / P) * 0.9, ((i + 1) / P) * 0.9 + 0.05);
  }
  const whole = [
    ...ribs[0],
    ...Array.from({ length: P }, (_, i) => panel(i).slice(15, 26)).flat(),
    ...[...ribs[P]].reverse(),
  ];
  A.wipe((x) => {
    A.path(x, whole);
    x.fill();
  });
  A.ink('#f00', (x) => {
    x.lineJoin = 'round';
    x.lineWidth = 11 * k;
    A.path(x, whole);
    x.stroke();
    x.lineWidth = 5 * k;
    for (let i = 1; i < P; i++) {
      A.path(x, ribs[i], false);
      x.stroke();
    }
    x.beginPath();
    x.lineWidth = 12 * k;
    x.moveTo(ux, top[1]);
    x.lineTo(ux, top[1] - ur * 0.13);
    x.stroke();
  });
  A.way(2, whole, 60 * k, 0.05, 0.6);
  for (let i = 1; i < P; i++) A.way(2, ribs[i], 50 * k, 0.5 + i * 0.03, 0.56 + i * 0.03);
  A.way(2, stick, 60 * k, 0.8, 1);
  A.ink('#0f0', (x) => {
    x.lineCap = 'round';
    x.lineWidth = 7 * k;
    for (const i of [1, 2, 4]) {
      const p = ribs[i].slice(3, 9).map((q) => [q[0] + 13 * k, q[1] + 6 * k]);
      A.path(x, p, false);
      x.stroke();
    }
  });
  A.way(3, ribs[2], 60 * k, 0.1, 0.3);
  A.ink('#00f', (x) => {
    x.lineJoin = 'round';
    x.lineWidth = 24 * k;
    A.path(x, whole);
    x.stroke();
  });
  if (!sm)
    for (let i = 0; i < 4; i++) A.run(edge(1 + i * 2)[0], uy + 2, 26 + o() * 70, 3.6 * k, 2, 0.6 + o() * 0.4);
  return {
    A,
    ink: ['#11141a', '#ffffff', '#dfe8ee'],
    metal: 0,
    fluo: 0,
    peel: 0.7,
    can: ['#ffd21f', '#11141a', '#ffffff'],
  };
}
