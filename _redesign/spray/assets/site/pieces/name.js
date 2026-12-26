/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name.
import { Art, fit, letters, cloud, gleam, box, flat, at, SWING } from '../spray/art.js';
import { TAU } from '../spray/gl.js';
import { roll, calm, grad, bubbles, drips } from './tools.js';

export function name(W, H, S, B) {
  const A = new Art(W, H, S, 4),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale,
    g = B.name;
  roll(A, [sm ? 7 : W * 0.016, -20, W - (sm ? 6 : W * 0.013), B.ground - (sm ? 10 : 30)], '#d8ccb1', 0, 0.8, {
    w: sm ? 74 : 126,
    dry: 0.5,
  });
  calm(A, B.words[0][0], '#e6dcc4', 0.8, 1, B);
  const N = fit('PRANAV', ...g[0], { tilt: g.tilt, tight: 0.85, turn: sm ? 0.03 : 0.05, tall: sm }),
    G = fit('GARG', ...g[1], { tilt: g.tilt * 0.6, tight: 0.86, seed: 8, turn: sm ? 0.03 : 0.05, tall: sm }),
    all = [...N, ...G];
  const swing = (d, x, y, s, a, sy = s) => ({ ch: '', bars: [flat(d, at(x, y, s, sy, a))] }),
    vb = box(N[5].bars),
    gb = box(G[3].bars),
    pb = box(G[0].bars),
    a = sm ? 0.5 : 1.25 * k;
  const arrows = [
    swing(SWING.right, gb[2] - 40 * k, gb[1] + (gb[3] - gb[1]) * 0.86, a, 0.1),
    swing(SWING.tail, pb[0] + 34 * k, pb[1] + (pb[3] - pb[1]) * 0.56, a * 0.74, 0.3),
    swing(SWING.up, vb[2] - 76 * k, vb[1] + (vb[3] - vb[1]) * 0.84, a * 0.86, 0.42),
  ];
  cloud(
    A,
    all,
    sm ? 21 : 40 * k,
    grad(f, 0, 0, 0, H * 0.9, [
      [0, '#2b55d8'],
      [0.45, '#1c379f'],
      [1, '#101f63'],
    ]),
  );
  f.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < (sm ? 30 : 70); i++) {
    f.fillStyle = `rgba(${o() < 0.5 ? '70,150,255' : '10,16,60'},.35)`;
    f.beginPath();
    f.arc(o() * W, B.top + o() * (g[1][1] + g[1][3] - B.top), (6 + o() * 34) * k, 0, TAU);
    f.fill();
  }
  f.globalCompositeOperation = 'source-over';
  const style = {
    line: 14.5 * k,
    rim: 5.6 * k,
    block: g.block,
    side: (e) => (e < 0.64 ? '#ff4526' : '#b0142a'),
    shine: 5 * k,
    fill(x, b, q) {
      const h = b[3] - b[1];
      x.fillStyle = grad(
        x,
        b[0],
        b[1],
        b[0] + 40 * k,
        b[3],
        q.ch
          ? [
              [0, '#fff06a'],
              [0.24, '#d3ee7c'],
              [0.5, '#35cfc0'],
              [0.78, '#1187cc'],
              [1, '#0b4fae'],
            ]
          : [
              [0, '#ffe95e'],
              [0.6, '#ff9a2e'],
              [1, '#f1482a'],
            ],
      );
      x.fillRect(b[0] - 4, b[1] - 4, b[2] - b[0] + 8, h + 8);
      if (q.ch) bubbles(x, b, o, sm ? 8 : 15, 0.42, sm ? 0.55 : k);
    },
  };
  letters(A, [...arrows, ...all], { ...style, order: [2, 0, 1, 3, 5, 7, 4, 6, 8, 9, 11, 10, 12] });
  gleam(A, N[1].bars[2][0][0] + 62 * k, N[1].bars[2][0][1] - 4, 52 * k, 0.5);
  gleam(A, G[3].bars[0][0][0] - 12 * k, G[3].bars[0][0][1] - 26 * k, 40 * k, 0.6);
  gleam(A, vb[2] - 26 * k, vb[1] + 22 * k, 34 * k, 0.7);
  drips(A, all, sm ? 9 : 15, 2, 4.4 * Math.sqrt(k), '', 0.72, 86 * k);
  drips(A, all, 5, 1, 5 * k, '#0b4fae', 0.8, 60 * k);
  return {
    A,
    ink: ['#101018', '#fffdf2', '#fbf6e6'],
    metal: 0,
    fluo: 0,
    peel: 0.735,
    can: ['#35cfc0', '#101018', '#fffdf2'],
  };
}
