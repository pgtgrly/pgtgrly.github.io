/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gallery on the shaded side: arches, columns, a ceiling, places for lamps.
import * as T from './kit/three.min.js';
import { at, box, can, turn, join, mesh, Many, sheet } from './kit/geo.js';
import { N, FLOOR, half } from './well.js';
import { still, twice } from './lighter.js';

const STEPS = 35; // points round an arch: seven to each cusp

export function* gallery({ w, scene, mat }) {
  const arch = (W, H, sp, cusps = 5) => {
    const s = new T.Shape(
        [
          [-W / 2, 0],
          [W / 2, 0],
          [W / 2, H],
          [-W / 2, H],
        ].map((p) => new T.Vector2(...p)),
      ),
      h = [],
      a = W / 2 - 0.28,
      rise = H - sp - 0.45;
    h.push([-a, 0], [-a, sp]);
    for (let i = 1; i < STEPS; i++) {
      const t = i / STEPS,
        x = -a + 2 * a * t,
        d = Math.abs(t * 2 - 1),
        y = sp + rise * Math.pow(1 - Math.pow(d, 2.2), 0.62),
        c = Math.abs(Math.sin(t * Math.PI * cusps)) * 0.16;
      h.push([x * (1 - c * 0.3), y - 0.2 + c]);
    }
    h.push([a, sp], [a, 0]);
    s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p))));
    return new T.ExtrudeGeometry(s, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 1,
    });
  };
  const column = [
      at(box(0.62, 0.5, 0.62, 0.03, 1), 0, 0.25, 0),
      at(
        turn(
          [
            [0.27, 0.5],
            [0.3, 0.6],
            [0.24, 0.68],
            [0.24, 1.1],
            [0.28, 1.16],
            [0.24, 1.22],
            [0.2, 1.3],
            [0.2, 1.95],
            [0.26, 2.02],
            [0.22, 2.1],
            [0.3, 2.26],
            [0.36, 2.36],
          ],
          w.phone ? 8 : 12,
        ),
      ),
      at(box(0.8, 0.22, 0.66, 0.03, 1), 0, 2.46, 0),
    ],
    plain = [
      at(box(0.62, 0.5, 0.62), 0, 0.25, 0),
      at(can(0.27, 0.23, 1.9, 6, true), 0, 1.45, 0),
      at(box(0.8, 0.22, 0.66), 0, 2.46, 0),
    ],
    corners = column.reduce((n, g) => n + g.index.count, 0),
    col = join(column.map((g) => g.clone())),
    hall = [],
    columns = [],
    lampsIn = [];
  for (let s = 0; s < 5; s++) {
    const y = FLOOR + s * 4,
      x = half(N) + 0.2 + s * 2.7,
      w5 = 18;
    hall.push(
      at(box(5.2, 0.4, w5 + 1.2, 0.05, 1), x + 2, y - 0.2, 0),
      at(box(0.3, 4, w5 + 1, 0.05, 1), x + 4.4, y + 2, 0),
    );
    for (const e of [-1, 1]) hall.push(at(box(4.8, 4, 0.5, 0.05, 1), x + 2.3, y + 2, e * (w5 / 2 + 0.2)));
    for (let i = 0; i < 5; i++) {
      const z = (i - 2) * 3.6;
      hall.push(at(arch(3.6, 3.7, 2.35), x + 0.2, y, z, 0, -Math.PI / 2));
      if (s % 2 === 0) hall.push(at(arch(3.6, 3.7, 2.35), x + 2.6, y, z, 0, -Math.PI / 2));
      lampsIn.push([x + 3.9, y + 1.5, z]);
    }
    for (let i = 0; i <= 5; i++)
      for (const q of s % 2 === 0 ? [-0.12, 2.3] : [-0.12]) columns.push([x + q, y, (i - 2.5) * 3.6]);
    hall.push(
      at(
        sheet(24, 3, (u, v) => [-v * 1.1, -v * 0.38 + 0.02 * Math.sin(u * 190), (u - 0.5) * (w5 + 1.6)]),
        x + 0.15,
        y + 3.98,
        0,
      ),
      at(box(1.1, 0.12, w5 + 1.6, 0.03, 1), x - 0.3, y + 3.72, 0),
    );
    for (let i = 0; i <= 10; i++)
      hall.push(at(box(0.7, 0.3, 0.16), x - 0.25, y + 3.5, (i - 5) * 1.8, 0, 0, 0.5));
    for (let i = 0; i < 26; i++) hall.push(at(box(0.09, 0.55, 0.09), x - 0.25, y + 0.28, (i - 12.5) * 0.7));
    hall.push(at(box(0.16, 0.1, w5, 0.02, 1), x - 0.25, y + 0.6, 0));
    yield;
  }
  for (const z of [-5.4, 5.4]) {
    const jh = [
      at(box(2, 0.3, 2.4, 0.05, 1), 0, 0, 0),
      at(
        turn(
          [
            [1.25, 0],
            [1.3, 0.1],
            [1, 0.55],
            [0.55, 0.95],
            [0.2, 1.2],
            [0.1, 1.5],
            [0.02, 1.7],
          ],
          20,
        ),
        0,
        3.05,
        0,
      ),
      at(box(2.5, 0.12, 2.9, 0.03, 1), 0, 3, 0),
    ];
    for (const [a, b] of [
      [-0.85, -1.05],
      [-0.85, 1.05],
      [0.85, -1.05],
      [0.85, 1.05],
    ])
      jh.push(at(col.clone(), a, 0.15, b, 0, 0, 0, [0.5, 1.1, 0.5]));
    hall.push(at(join(jh), half(N) + 0.2 + 3 * 2.7 - 1, FLOOR + 12 + 0.1, z));
  }
  const rooms = mesh(join(hall), mat);
  const cm = new Many(join([...column, ...plain]), mat, columns.length);
  columns.forEach((c) => cm.put(...c));
  scene.add(rooms, cm.done().mesh);
  still(w, rooms);
  still(w, twice(w, cm.mesh, corners));
  w.lampsIn = lampsIn;
  yield 3;
  return { lampsIn };
}
