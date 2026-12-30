/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop in the morning: a table, a painted wall, and what a painter of dolls needs.
import { mix, ease, clip } from './paintbox.js';
import { sheet, peg, ball } from './lathe.js';
import { at, wide, turn } from './place.js';
import { LAYERS } from './skins.js';

export function room(b, full) {
  const wall = b.shape(sheet(0, false, 1)),
    table = b.shape(sheet(0, true, 1)),
    box = b.shape(sheet(0, false, 1));
  let d, v;
  const wood = { layer: LAYERS.wood, shine: 0.5, hall: 0 };
  return {
    size(doll, eye) {
      d = doll;
      v = eye;
    },
    pane(across, upright, v) {
      const p = [0, -(d.S + 0.1 * d.R), -d.R],
        dot = (a) => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
      return [dot(across), dot(upright), d.R * 2.4, d.R * 2.5];
    },
    // everything here grows with the doll, round the spot she stands on
    draw(s, v, o, p) {
      const { W, H } = s,
        g = o ? o.cup.tall : 1,
        foot = o ? o.cup.y + d.deep * g : d.S + d.deep,
        z0 = o ? o.cup.z : -d.R;
      const far = ease((p - 0.45) / 0.45);
      const put = (shape, x, y, z, sx, sy, sz, look) =>
        b.put(shape, wide(at(x * g, -(foot + y * g), z0 + z * g), sx * g, sy * g, sz * g), { ...wood, far, ...look });
      const R = d.R;
      put(wall, 0, -4 * R, -5.4 * R, 40 * R, 16 * R, 1, { dye: [0.2, 0.5, 0.5], cell: [0, 0, 14, 5], shine: 0.2 });
      put(table, 0, 0, 0, 40 * R, 1, 10 * R, { dye: [0.98, 0.72, 0.46], cell: [0, 0, 9, 3], shine: 0.5 });
    },
  };
}
