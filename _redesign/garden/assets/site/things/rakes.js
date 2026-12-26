/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three rakes: the wide one that comes down the garden first, yours, and the gardener's.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { V, Many, at, box, can, join, mesh, paint, pipe, ring } from '../kit/geo.js';

export function wideRake(S, width) {
  const g = new T.Group(),
    gap = 0.26,
    n = Math.floor(width / gap),
    teeth = new Many(at(can(0.03, 0.016, 0.3, 8), 0, -0.12, 0), S.bar, n);
  for (let i = 0; i < n; i++) teeth.put((i - n / 2) * gap, 0.04, 0, -0.18, 0, 0);
  g.add(teeth.done().mesh);
  g.add(mesh(at(box(width, 0.17, 0.24, 0.03), 0, 0.24, 0), S.bar));
  g.add(mesh(at(box(1.7, 0.07, 0.8, 0.02), 0, 0.36, -0.12), S.bar)); // somewhere to stand
  for (const x of [-1, 1])
    g.add(mesh(at(ring(0.105, 0.03, 14, 8), x * REINS, 0.28, 0.12, 0, Math.PI / 2, 0), S.bar));
  return g;
}
export const REINS = 1.9; // how far from the middle the ropes are tied

/* The gardener's: its foot at 0, the handle straight up, the teeth pointing along z. */
export const LONG = 3.3;
export function gardenRake(S) {
  const wide = 1.16,
    k = 9,
    parts = [
      at(box(wide, 0.1, 0.1, 0.025), 0, 0.1, 0),
      pipe([V(0, 0.08, 0), V(0.01, LONG * 0.5, 0.02), V(0, LONG, 0)], (t) => mix(0.05, 0.043, t), 10, 14),
      pipe([V(-0.42, 0.1, 0), V(-0.16, 0.3, 0), V(0, 0.62, 0)], 0.02, 6, 8),
      pipe([V(0.42, 0.1, 0), V(0.16, 0.3, 0), V(0, 0.62, 0)], 0.02, 6, 8),
    ];
  for (let i = 0; i < k; i++)
    parts.push(at(can(0.012, 0.026, 0.24, 7), ((i - 4) * (wide - 0.1)) / 8, 0.1, 0.13, Math.PI / 2, 0, 0));
  return mesh(join(parts), S.bar);
}

export const HALF = 0.455; // half the width of the hand rake: seven tines
export function handRake(S) {
  const g = new T.Group(),
    k = 7;
  const parts = [at(box(HALF * 2 + 0.14, 0.085, 0.12, 0.025), 0, 0.2, 0)];
  for (let i = 0; i < k; i++)
    parts.push(at(can(0.022, 0.01, 0.25, 8), (i - 3) * 0.13, 0.07, 0.0, 0.12, 0, 0));
  parts.push(
    pipe(
      [V(0, 0.22, 0.02), V(0, 0.47, 0.7), V(0.02, 1.15, 3.0), V(0.03, 2.0, 5.8)],
      (t) => mix(0.045, 0.055, t),
      12,
      24,
    ),
  );
  parts.push(
    pipe([V(-0.3, 0.24, 0), V(-0.12, 0.33, 0.28), V(0, 0.42, 0.55)], 0.018, 8, 8),
    pipe([V(0.3, 0.24, 0), V(0.12, 0.33, 0.28), V(0, 0.42, 0.55)], 0.018, 8, 8),
  );
  const m = mesh(join(parts), S.bar);
  g.add(m);
  for (const [y, z] of [
    [0.4, 0.5],
    [0.425, 0.58],
  ])
    g.add(mesh(at(ring(0.052, 0.014, 16, 6), 0, y, z, 0.35, 0, 0), S.dull));
  return g;
}

// a broom of twigs: the same way up as the rake, foot at 0
export function broom(S) {
  const twigs = Array.from({ length: 26 }, (_, i) => {
    const a = i * 2.4,
      r = 0.2 * Math.sqrt((i + 0.5) / 26);
    return paint(
      pipe(
        [
          V(Math.cos(a) * r * 1.5, 0, Math.sin(a) * r),
          V(Math.cos(a) * r * 0.5, 0.42, Math.sin(a) * r * 0.4),
          V(0, 0.66, 0),
        ],
        0.013,
        4,
        5,
      ),
      i % 3 ? '#7a5a34' : '#94733f',
      0.95,
    );
  });
  return mesh(
    join([
      ...twigs,
      paint(at(ring(0.075, 0.02, 14, 6), 0, 0.5, 0, Math.PI / 2), '#3a2a18', 0.9),
      paint(at(can(0.034, 0.038, LONG - 0.45, 10), 0, (LONG + 0.45) / 2, 0), '#a59652', 0.55),
    ]),
    S.plain,
  );
}
