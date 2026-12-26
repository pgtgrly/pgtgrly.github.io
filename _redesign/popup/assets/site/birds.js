/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Seven paper birds on wires. The red tab sends them round the sun.
import * as T from './kit/three.min.js';
import { D, put, sp, spring } from './pop.js';
import { card, rect, smoothed } from './paper.js';

// back: the fold they are fixed to
export function flock(p, back) {
  const wing = [
      [0, 0.05],
      [0.35, 0.32],
      [0.85, 0.28],
      [1.25, 0.02],
      [0.75, 0.02],
      [0.3, -0.16],
      [0, -0.12],
    ],
    cols = ['#fffdf6', '#fffdf6', '#fbc64f', '#fffdf6', '#f59a8b', '#fffdf6', '#fffdf6'],
    fly = sp();
  cols.forEach((c, i) => {
    const g = card(wing, c, { t: 0.035 }),
      body = card(
        smoothed(
          [
            [-0.12, -0.55],
            [0, 0.75],
            [0.12, -0.55],
            [0, -0.35],
          ],
          5,
        ),
        c,
        { t: 0.05 },
      ),
      L = p.mesh(g),
      R = p.mesh(g),
      Bd = p.mesh(body),
      wire = p.mesh(card(rect(-0.012, 0, 0.024, 1), '#2a2a2a', { t: 0.02, edge: '#2a2a2a' })),
      k = i / (cols.length - 1),
      phase = i * 1.7;
    p.each((f, dt) => {
      if (!i) spring(fly, p.pull, dt, 26, 7);
      const a = (170 - k * 74 - fly.x * 88 - Math.sin(p.t * 0.5 + phase) * 3) * D,
        r = 1.02 + (i % 2) * 0.12 + Math.sin(p.t * 0.9 + phase) * 0.02,
        x = Math.cos(a) * r * 8.0,
        y = 2.9 + Math.sin(a) * r * 5.0,
        flap = Math.sin(p.t * (3 + fly.v * 2) + phase) * (0.35 + Math.min(0.5, Math.abs(fly.v) * 0.3)) + 0.35,
        s = 0.8,
        base = back.R4(x).clone(),
        dir = -0.6 + k * 0.2 - fly.x * 0.5;
      for (const [m, sx] of [
        [L, -1],
        [R, 1],
      ]) {
        m.matrix
          .copy(base)
          .multiply(put(x, y, 0.35, -0.5, 0, dir))
          .multiply(new T.Matrix4().makeRotationY(-sx * flap))
          .multiply(new T.Matrix4().makeScale(sx * s, s, s));
      }
      Bd.matrix.copy(base).multiply(put(x, y, 0.35, -0.5, 0, dir, s));
      const X = x * 0.5,
        Y = 2.9 + (y - 2.9) * 0.5;
      wire.matrix
        .copy(base)
        .multiply(put(X, Y, -0.4, 0, 0, Math.atan2(-(x - X), y - Y), [1, Math.hypot(x - X, y - Y), 1]));
    });
  });
}
