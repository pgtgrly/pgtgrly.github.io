/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: thirteen brass tubes under the slope. Every marble rings one of them on its way over, so a tune comes out by itself.
import { ball, can, Many } from '../kit/geo.js';
import { STEP } from '../run/track.js';

// F major without its fourth and seventh: any two of them go together, and with the tune
const NOTES = [349.2, 392, 440, 523.3, 587.3, 698.5, 784, 880, 1046.5, 1174.7, 1396.9, 1568, 1760];

export function bells(w, { rod, brass }) {
  const { M, scene, acts, hear } = w,
    tr = M.track,
    n = NOTES.length,
    long = M.narrow ? 1.7 : 2.1;
  const slope = tr.wires[3].q
      .map((p, i) => [p, i])
      .filter(([p]) => p[1] > M.tiles.yb - 1 && Math.abs(p[0] - M.C[2][0]) < 5.1),
    first = tr.marks.bells / STEP;
  const row = NOTES.map((hz, i) => {
    const [p] = slope[Math.round(((i + 0.5) / n) * (slope.length - 1))],
      bell = { x: p[0], y: p[1] - 0.62, L: long - i * 0.075, a: 0 };
    const t =
      tr.P.findIndex((a, k) => k > first && Math.abs(a[0] - p[0]) < 0.12 && Math.abs(a[1] - p[1]) < 0.1) *
      STEP;
    hear.push({
      t,
      f(marble) {
        if ((marble * 5 + i * 3) % n) return; // one bell for each marble
        bell.a = 1;
        w.noise('bell', { hz, pan: p[0] / 14, gain: 0.8 });
      },
    });
    return bell;
  });
  const tubes = new Many(can(0.24, 0.24, 1, 18, false), brass, n),
    caps = new Many(ball(0.245, 16, 10), brass, n * 2);
  scene.add(tubes.mesh, caps.mesh);
  const [a, b] = [row[0], row[n - 1]];
  rod([a.x, a.y + 0.15, -1.1], [b.x, b.y + 0.15, -1.1], 0.08);
  rod([a.x, a.y + 0.15, -0.1], [b.x, b.y + 0.15, -0.1], 0.05);
  acts.push((dt) => {
    row.forEach((e, i) => {
      e.a *= Math.exp(-dt * 2.2);
      const q = Math.sin(w.t * 23 + i) * 0.05 * e.a;
      tubes.put(e.x + q * e.L, e.y - e.L / 2, -0.6, 0, 0, q, 1, e.L, 1, i);
      caps.put(e.x, e.y, -0.6, 0, 0, 0, 1, 0.4, 1, i * 2);
      caps.put(e.x + q * e.L * 2, e.y - e.L, -0.6, 0, 0, 0, 1, 0.3, 1, i * 2 + 1);
    });
    tubes.done();
    caps.done();
  });
  acts.at(-1)(0);
}
