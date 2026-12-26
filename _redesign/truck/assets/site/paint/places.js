/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A picture of somewhere nice, in a cusped arch.
import {
  TAU,
  K,
  W,
  RED,
  ORG,
  YEL,
  GRN,
  LIM,
  MAG,
  rng,
  c,
  tone,
  at,
  clip,
  P,
  fill,
  line,
  rect,
  disc,
  down,
  dab,
  spine,
} from './board.js';
import { lotus } from './flowers.js';
import { rays } from './bands.js';

// a picture of somewhere nice, in a cusped arch
export function view(x, y, w, h, kind = 0) {
  at(x, y, 1, 0, () => {
    const A = P(
      `M0 ${h}V${h * 0.34}Q${w * 0.02} ${h * 0.16} ${w * 0.16} ${h * 0.17}Q${w * 0.2} ${h * 0.04} ${w * 0.34} ${h * 0.07}Q${w * 0.42} ${h * 0.02} ${w * 0.5} ${-h * 0.04}Q${w * 0.58} ${h * 0.02} ${w * 0.66} ${h * 0.07}Q${w * 0.8} ${h * 0.04} ${w * 0.84} ${h * 0.17}Q${w * 0.98} ${h * 0.16} ${w} ${h * 0.34}V${h}Z`,
    );
    line(A, K, w * 0.05);
    line(A, YEL, w * 0.03);
    clip(A, () => {
      const sky = [
        [
          [0, '#1c3fa8'],
          [0.3, '#5a9be0'],
          [0.52, '#ffd27a'],
          [0.6, '#ff8a3a'],
        ],
        [
          [0, '#2a0d5c'],
          [0.3, '#c0256b'],
          [0.5, '#ff7a2c'],
          [0.6, '#ffd84a'],
        ],
        [
          [0, '#0f8fd0'],
          [0.4, '#8fdcf5'],
          [0.6, '#f4fbe0'],
        ],
      ][kind];
      c.fillStyle = down(-h * 0.05, h, ...sky);
      c.fillRect(0, -h * 0.05, w, h * 1.05);
      const sx = w * [0.5, 0.5, 0.3][kind],
        sy = h * [0.42, 0.44, 0.24][kind];
      c.globalAlpha = 0.28;
      rays(sx, sy, w, 14, W, 'rgba(255,255,255,0)', 0.1);
      c.globalAlpha = 1;
      disc(sx, sy, w * 0.1, W);
      disc(sx, sy, w * 0.085, [YEL, '#ff4a1c', YEL][kind]);
      for (let j = 0; j < 3; j++) {
        const yb = h * (0.5 + j * 0.045),
          q = rng(kind * 9 + j + 3);
        let X = -w * 0.1;
        while (X < w * 1.1) {
          const ww = w * (0.22 + q() * 0.18),
            hh = h * (0.24 - j * 0.06) * (0.7 + q() * 0.5),
            col = [
              ['#5d6fb8', '#4860a8', '#2f8a58'],
              ['#6a1f6e', '#4b1558', '#2a0d3c'],
              ['#7fb7d8', '#3f9a72', '#1c7a42'],
            ][kind][j];
          fill(`M${X} ${yb + h * 0.1}L${X + ww * 0.5} ${yb - hh}L${X + ww} ${yb + h * 0.1}Z`, col);
          if (j < 1 && kind !== 1) {
            fill(
              `M${X + ww * 0.5} ${yb - hh}L${X + ww * 0.34} ${yb - hh * 0.62}L${X + ww * 0.46} ${yb - hh * 0.7}L${X + ww * 0.54} ${yb - hh * 0.56}L${X + ww * 0.66} ${yb - hh * 0.66}Z`,
              '#fff',
            );
          }
          for (let i = 0; i < 5; i++)
            dab(X + ww * 0.5, yb - hh * 0.9, X + ww * (0.55 + i * 0.1), yb, w * 0.008, 0, tone(col, 0.3));
          X += ww * 0.62;
        }
      }
      c.fillStyle = down(
        h * 0.62,
        h * 0.4,
        [0, ['#7fc7ea', '#ff9a4a', '#9fe3f2'][kind]],
        [1, ['#1560a8', '#5a1450', '#1a86b8'][kind]],
      );
      c.fillRect(0, h * 0.62, w, h * 0.4);
      const q = rng(kind + 21);
      for (let i = 0; i < 40; i++) {
        const Y = h * (0.64 + 0.34 * q()),
          X = q() * w;
        dab(
          X - w * 0.08,
          Y,
          X + w * 0.08,
          Y,
          h * 0.005,
          0,
          i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(10,30,80,.4)',
        );
      }
      if (kind !== 2) {
        const hx = w * 0.74;
        fill(`M${hx - w * 0.12} ${h * 0.66}v${-h * 0.1}h${w * 0.2}v${h * 0.1}Z`, W);
        fill(`M${hx - w * 0.15} ${h * 0.57}L${hx - w * 0.02} ${h * 0.47}L${hx + w * 0.11} ${h * 0.57}Z`, RED);
        rect(hx - w * 0.04, h * 0.6, w * 0.035, h * 0.06, K);
        line(`M${w * 0.16} ${h * 0.68}Q${w * 0.18} ${h * 0.5} ${w * 0.22} ${h * 0.36}`, K, w * 0.022);
        line(`M${w * 0.16} ${h * 0.68}Q${w * 0.18} ${h * 0.5} ${w * 0.22} ${h * 0.36}`, '#8a4b1c', w * 0.012);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          dab(
            w * 0.22,
            h * 0.36,
            w * 0.22 + Math.cos(a) * w * 0.14,
            h * 0.36 + Math.sin(a) * h * 0.07 + h * 0.025,
            w * 0.018,
            a > 1.5 && a < 4.7 ? 0.02 * w : -0.02 * w,
            i % 2 ? GRN : LIM,
          );
        }
      } else {
        for (const [X, S] of [
          [0.62, 1],
          [0.78, 0.7],
        ])
          at(w * X, h * 0.78, w * 0.16 * S, 0, () => {
            const b = spine([
              [-0.8, -0.1, 0.06],
              [-0.4, -0.02, 0.26],
              [0.2, -0.06, 0.3],
              [0.5, -0.3, 0.14],
              [0.44, -0.7, 0.09],
              [0.62, -0.96, 0.1],
              [0.86, -0.92, 0.04],
            ]);
            line(b, K, 0.08);
            fill(b, '#fff');
            dab(-0.7, -0.2, 0.2, -0.3, 0.1, 0.1, '#cfe4f4');
            fill('M.84 -1L1.12 -.9L.84 -.84Z', ORG);
            disc(0.66, -0.98, 0.03, K);
          });
      }
      for (let i = 0; i < 7; i++) lotus(w * (0.05 + i * 0.15), h * 1.0, w * 0.075, i % 2 ? MAG : ORG);
    });
  });
}
