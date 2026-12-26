/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What people have put beside the road: poles and wires, huts and haystacks, milestones, tea shops, lamps.
import * as T from '../kit/three.min.js';
import { at, box, can, join, paint, rock, turn, V } from '../kit/geo.js';
import { mix, TAU } from '../kit/shape.js';
import { phase as P, rise, roadX, roadY, share } from './shape.js';
import { Row } from './row.js';

// Poles and their wires.
export function poles(k) {
  const { inst, bark, rows, scene } = k;
  const pole = join([
      paint(at(can(0.07, 0.11, 7.4, 8), 0, 3.7, 0), '#9a958a', 0.8),
      paint(at(box(1.7, 0.09, 0.09), 0, 6.9, 0), '#8a857a', 0.8),
      ...[-0.75, -0.25, 0.25, 0.75].map((x) =>
        paint(at(can(0.035, 0.05, 0.16, 7), x, 7.02, 0), '#f0efe8', 0.2),
      ),
    ]),
    set = [[inst(pole, bark, 16)]];
  rows.push(new Row(set, 45, 16, () => [0, -5.4, 1]));
  const wp = new Float32Array(16 * 4 * 12 * 6),
    wg = new T.BufferGeometry();
  wg.setAttribute('position', new T.BufferAttribute(wp, 3));
  const wires = new T.LineSegments(wg, new T.MeshBasicMaterial({ color: '#17171a' }));
  wires.frustumCulled = false;
  scene.add(wires);
  rows.push({
    last: -1,
    run(S) {
      const a = Math.floor((S - 14) / 45);
      if (a === this.last) return;
      this.last = a;
      let n = 0;
      for (let k = 0; k < 15; k++) {
        const s0 = (a + k) * 45,
          s1 = s0 + 45,
          A = V(roadX(s0) - 5.4, roadY(s0) + rise(s0, -5.4) + 7.1, -s0),
          B = V(roadX(s1) - 5.4, roadY(s1) + rise(s1, -5.4) + 7.1, -s1);
        for (const x of [-0.75, -0.25, 0.25, 0.75])
          for (let i = 0; i < 12; i++)
            for (const t of [i / 12, (i + 1) / 12]) {
              wp[n++] = mix(A.x, B.x, t) + x;
              wp[n++] = mix(A.y, B.y, t) - Math.sin(t * Math.PI) * 0.9;
              wp[n++] = mix(A.z, B.z, t);
            }
      }
      wg.setDrawRange(0, n / 3);
      wg.attributes.position.needsUpdate = true;
    },
  });
}

// Haystacks, painted huts, and the red rocks further on.
export function farms(k) {
  const { inst, bark, rows } = k;
  const stack = paint(
      turn(
        [
          [0, 3.1],
          [0.12, 2.9],
          [0.7, 2.2],
          [1.25, 1.35],
          [1.35, 0.6],
          [1.1, 0],
          [0, 0],
        ],
        20,
      ),
      '#c79a45',
      0.95,
    ),
    hut = join([
      paint(at(box(4.2, 2.3, 3.4, 0.06), 0, 1.15, 0), '#e8d9b8', 0.9),
      paint(at(box(4.24, 0.5, 3.44), 0, 0.25, 0), '#a8452a', 0.9),
      paint(at(box(0.9, 1.7, 0.06), 0.6, 0.85, 1.72), '#1f5f8a', 0.6),
      paint(at(box(0.6, 0.6, 0.06), -1, 1.35, 1.72), '#1f5f8a', 0.6),
      paint(
        at(
          turn(
            [
              [0, 1.7],
              [0.3, 1.6],
              [3.4, 0],
              [3.3, -0.12],
              [0, -0.1],
            ],
            26,
          ),
          0,
          2.25,
          0,
          0,
          0,
          0,
          [1, 1, 0.85],
        ),
        '#a8803e',
        0.95,
      ),
      ...[...Array(9)].map((_, i) =>
        paint(
          at(box(0.16, 0.16, 0.02), -1.8 + i * 0.45, 0.62, 1.73, 0, 0, Math.PI / 4),
          i % 2 ? '#ffffff' : '#f0b020',
        ),
      ),
    ]);
  const farm = [[inst(stack, bark, 14)], [inst(hut, bark, 14)]];
  rows.push(
    new Row(farm, 31, 18, (s, r, j) => {
      const p = P(s),
        h = r() < 0.4,
        L = r() < 0.5;
      return r() < share(1, p) * 0.6 + share(2, p) * 0.25 + share(0, p) * 0.12 + share(4, p) * 0.12
        ? [
            r() * 14,
            L ? -14 - r() * 26 : 24 + r() * 30,
            h ? 1.05 : 0.8 + r() * 0.5,
            L ? 1.1 + r() * 0.7 : -1.1 - r() * 0.7,
            0,
            h ? 1 : 0,
          ]
        : null;
    }),
  );
  const rk = rock(3, 3, 0.4, 0.7);
  const rocks = [[inst(paint(rk, '#a5542f', 0.9), bark, 40)]];
  rows.push(
    new Row(rocks, 7, 40, (s, r) => {
      const p = P(s),
        L = r() < 0.5;
      return r() < share(4, p) * 0.6 + share(0, p) * 0.12
        ? [r() * 5, L ? -7 - r() ** 2 * 40 : 16 + r() ** 2 * 40, 0.3 + r() ** 3 * 2.4, r() * TAU, -0.1]
        : null;
    }),
  );
}

// White stones with a yellow cap, which say what is coming.
export function milestones(k) {
  const { bark, rows, scene } = k;
  const ms = join([
      paint(at(box(0.62, 0.9, 0.2, 0.05), 0, 0.45, 0), '#f6f3ea', 0.55),
      paint(
        at(
          new T.CylinderGeometry(0.31, 0.31, 0.2, 28, 1, false, Math.PI / 2, Math.PI),
          0,
          0.88,
          0,
          Math.PI / 2,
          0,
          0,
        ),
        '#ffc21a',
        0.5,
      ),
    ]),
    stones = [];
  for (let i = 0; i < 7; i++) {
    const g = new T.Group(),
      m = new T.Mesh(ms, bark),
      f = new T.Mesh(new T.PlaneGeometry(0.58, 0.84), k.signs.stone(i));
    f.position.set(0, 0.5, 0.104);
    g.add(m, f);
    m.castShadow = true;
    g.scale.setScalar(1.5);
    scene.add(g);
    stones.push(g);
  }
  rows.push({
    last: -1,
    run(S) {
      const a = Math.floor((S - 5) / 75);
      if (a === this.last) return;
      this.last = a;
      for (let k = 0; k < 7; k++) {
        const j = a + k,
          g = stones[((j % 7) + 7) % 7],
          s = j * 75 + 20;
        g.position.set(roadX(s) - 4.1, roadY(s) + rise(s, -4.1) - 0.05, -s);
        g.rotation.y = 0.22;
      }
    },
  });
}
