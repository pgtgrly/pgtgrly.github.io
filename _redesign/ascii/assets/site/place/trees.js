/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Trees, wherever there is room for one.
import { KIND as K } from '../letters/kinds.js';
import { ROW, ground, offPath } from './ground.js';
import { M, can, lump } from './mould.js';

const CHOSEN = [
  [-37, 26],
  [-41, 8],
  [31, -40],
  [27, -36],
  [19, -50],
  [-19, -48],
  [20, -86],
  [-19, -96],
  [21, -128],
  [-20, -66],
];

function tree({ mould, walls, r }, x, z, s, slim) {
  const y = ground(x, z);
  if (y < 1.4 || offPath(x, z) < 3.4) return;
  if (walls.some((w) => Math.hypot(w.x - x, w.z - z) < w.r + 2 * s)) return;
  const id = 60 + Math.floor(r() * 90);
  if (Math.hypot(x - ROW.x, z - ROW.z) < 16) return;
  const bark = { tone: 0.4, kind: K.solid, id };
  if (slim) {
    mould.put(can(0.16 * s, 0.22 * s, 1.4 * s, 6), M(x, y + 0.7 * s, z), bark);
    mould.ball([1.05 * s, 3.9 * s, 1.05 * s], x, y + 4.6 * s, z, {
      tone: 0.62,
      kind: K.leaf,
      sway: 0.12,
      id,
    });
    return;
  }
  mould.put(can(0.22 * s, 0.34 * s, 2.6 * s, 6), M(x, y + 1.3 * s, z), bark);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.9 + x;
    mould.put(
      lump(1, 1),
      M(x + Math.cos(a) * 1.1 * s, y + (3.2 + i * 0.45) * s, z + Math.sin(a) * 1.1 * s, a, 0, 0, [
        1.7 * s,
        1.35 * s,
        1.7 * s,
      ]),
      { tone: 0.85, kind: K.leaf, flat: 0, sway: 0.1, id },
    );
  }
}

export function trees(site) {
  const { r } = site;
  for (let i = 0; i < 150; i++) {
    const x = -20 - r() * 95;
    const z = 40 - r() * 300;
    if (Math.abs(x) < 34 && z > -34) continue;
    tree(site, x, z, 1 + r() * 0.8, r() > 0.55);
  }
  for (const [x, z] of CHOSEN) tree(site, x, z, 1.25, r() > 0.5);
}
