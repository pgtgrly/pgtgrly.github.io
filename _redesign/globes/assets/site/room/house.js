/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room itself: walls, floor, bench, the window with its snow, and the doorway to the store room.
import * as T from '../kit/three.min.js';
import { at, box, join, mesh, paint } from '../kit/geo.js';
import { BENCH, DOOR, ROOM, WINDOW } from './plan.js';

// a wall with an opening in it, as four plain slabs. Its own x runs along the wall, y up; the hole is [x0, x1, y0, y1]
function holed(w0, w1, h0, h1, [a, b, c, d], thick) {
  const slab = (x0, x1, y0, y1) =>
    at(new T.BoxGeometry(x1 - x0, y1 - y0, thick), (x0 + x1) / 2, (y0 + y1) / 2, 0);
  return join(
    [slab(w0, a, h0, h1), slab(b, w1, h0, h1), slab(a, b, h0, c), slab(a, b, d, h1)].filter(
      (g) => g.boundingBox !== 0,
    ),
  );
}

export function house(w, M) {
  const g = new T.Group();
  const add = (geo, mat, opts) => {
    const m = mesh(geo, mat, opts);
    g.add(m);
    return m;
  };
  const { left, right, floor, top, front } = ROOM;
  add(at(new T.BoxGeometry(right - left + 2, top - floor, 1), 0, (top + floor) / 2, -0.5), M.wall);
  add(at(new T.BoxGeometry(right - left + 84, 1, front + 30), -42, floor - 0.5, front / 2), M.floor);
  add(at(new T.BoxGeometry(right - left + 2, 0.6, front + 2), 0, top + 0.3, front / 2), M.trim);
  // the right wall, with the window
  const { z, y, w: hw, h: hh } = WINDOW;
  const side = (geo, x, turn) => at(geo, x, 0, 0, 0, turn, 0);
  add(
    side(
      holed(-front - 8, 0, floor, top, [-(z + hw), -(z - hw), y - hh, y + hh], 1.2),
      right + 0.6,
      Math.PI / 2,
    ),
    M.wall,
  );
  // the left wall, with the way out
  add(
    side(
      holed(0, front + 8, floor, top, [DOOR.z - DOOR.w, DOOR.z + DOOR.w, floor - 1, DOOR.top], 1.2),
      left - 0.6,
      -Math.PI / 2,
    ),
    M.wall,
  );

  // what frames the two openings, and the bars of the window
  const F = [];
  const bar = (wx, hy, dz, x, py, pz) => F.push(at(box(wx, hy, dz, 0.06, 2), x, py, pz));
  for (const s of [-1, 1]) {
    bar(0.9, hh * 2 + 1.4, 0.55, right - 0.1, y, z + s * (hw + 0.2));
    bar(0.9, 0.6, hw * 2 + 1.6, right - 0.1, y + s * (hh + 0.2), z);
    bar(0.9, DOOR.top - floor + 0.5, 0.7, left + 0.1, (DOOR.top + floor) / 2, DOOR.z + s * (DOOR.w + 0.3));
  }
  bar(1, 0.8, DOOR.w * 2 + 2.2, left + 0.1, DOOR.top + 0.4, DOOR.z);
  for (const k of [-1, 0, 1]) bar(0.28, hh * 2, 0.24, right + 0.35, y, z + (k * hw) / 2);
  for (const k of [-1, 0, 1]) bar(0.28, 0.24, hw * 2, right + 0.35, y + (k * hh) / 2, z);
  // the deep sill the talks stand on
  F.push(at(box(3.4, 0.5, hw * 2 + 1.8, 0.1, 2), right - 0.9, y - hh - 0.3, z));
  add(join(F), M.trim);

  // the bench runs the whole length of the wall
  add(
    at(
      box(right - left - 0.1, BENCH.thick, BENCH.deep, 0.09, 3),
      0,
      BENCH.y - BENCH.thick / 2,
      BENCH.deep / 2,
    ),
    M.bench,
  );
  const under = [at(box(right - left - 0.4, 0.9, 0.5, 0.05), 0, BENCH.y - 1.3, BENCH.deep - 0.9)];
  for (const x of [-17.6, -8.8, 0, 8.8, 17.6])
    under.push(
      at(box(0.9, 6.6, 0.9, 0.08), x, BENCH.y - 4, BENCH.deep - 1),
      at(box(0.9, 6.6, 0.9, 0.08), x, BENCH.y - 4, 0.9),
    );
  add(join(under), M.trim);
  // a narrow board behind the bench, and the skirting
  add(
    join([
      at(box(right - left, 0.9, 0.35, 0.05), 0, BENCH.y + 0.45, 0.17),
      at(box(right - left, 1.2, 0.3, 0.05), 0, floor + 0.6, 0.15),
    ]),
    M.trim,
  );
  w.scene.add(g);
  return g;
}

// drawers under the bench, each with a brass cup for a handle
export function drawers(M, rand) {
  const [wood, brass] = [[], []];
  for (let i = 0; i < 12; i++) {
    const x = -16.6 + i * 3;
    if (i % 4 === 3) continue;
    wood.push(at(box(2.7, 1.5, 0.35, 0.07, 2), x, BENCH.y - 1.75, BENCH.deep - 0.55 + rand() * 0.12));
    brass.push(
      paint(
        at(
          new T.SphereGeometry(0.34, 14, 8, 0, 6.3, 0, 1.6),
          x,
          BENCH.y - 1.8,
          BENCH.deep - 0.35,
          0,
          0,
          0,
          [1, 0.55, 0.6],
        ),
        '#c99a3e',
        0.32,
        1,
      ),
    );
  }
  const g = new T.Group();
  g.add(mesh(join(wood), M.trim), mesh(join(brass), M.small));
  return g;
}
