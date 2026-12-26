/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The coffee stand, by the ground where they play cricket.
import { K, place, V, pipe, TAU, T } from './make.js';
import { say } from './boards.js';

export function* stand(town, site) {
  const { L, H, plant, board, pole, sp, cyl, dome, wood, frame, glow } = site;
  /* 1. The coffee stand, by the ground where they play cricket */
  {
    const [x, z] = sp.coffee,
      h = H(x, z);
    for (const [a, b] of [
      [-3, -1.5],
      [3, -1.5],
      [-3, 1.5],
      [3, 1.5],
    ])
      h.put(pole, x + a, 1.6, z + b, 0, [1.1, 2.9, 1.1], '#2d6a80', K.shine);
    h.add(new T.BoxGeometry(7.2, 0.06, 4.6), place(x, 3.05, z + 0.3, 0, 1, 0.14), '#c23a2a', K.tin);
    h.box(x, 0.17, z + 1.1, 5.6, 1.05, 0.8, '#2a86a0', K.plaster, { top: K.shine, topc: '#c9ced0' });
    h.box(x, 0.17, z - 1.4, 6, 2.6, 0.1, '#e8d7b0', K.plaster);
    board(h, say('Filter Coffee'), x, 3.2, z + 2.6, 4.6, 1.15, 0);
    for (let i = 0; i < 3; i++) {
      h.put(cyl, x - 2 + i * 0.75, 1.62, z + 1.1, 0, [0.26, 0.8, 0.26], '#d9b25a', K.shine);
      h.put(dome, x - 2 + i * 0.75, 2.02, z + 1.1, 0, [0.26, 0.12, 0.26], '#d9b25a', K.shine);
      h.box(x - 2 + i * 0.75, 1.4, z + 1.42, 0.05, 0.05, 0.14, '#888', K.shine);
    }
    for (let i = 0; i < 14; i++)
      h.put(
        cyl,
        x + 0.3 + (i % 7) * 0.24,
        1.3,
        z + 0.95 + (i > 6) * 0.26,
        0,
        [0.075, 0.16, 0.075],
        '#dfe3e6',
        K.shine,
      );
    for (let i = 0; i < 5; i++)
      h.put(
        cyl,
        x + 2.3,
        1.36 + i * 0.2,
        z + 1.05,
        0,
        [0.22, 0.16, 0.22],
        ['#c23a2a', '#e8b52a', '#3a8a5a', '#d9d9d2', '#8a5a34'][i],
        K.shine,
      );
    h.box(x - 1.6, 1.3, z - 1.2, 2.2, 1.2, 0.3, wood, K.matt);
    for (let i = 0; i < 18; i++)
      h.box(
        x - 2.5 + (i % 9) * 0.22,
        i > 8 ? 2.0 : 1.5,
        z - 1,
        0.15,
        0.34,
        0.15,
        ['#c23a2a', '#e8b52a', '#3a8a5a', '#d56a8c'][i % 4],
        K.shine,
      );
    town.stools = [
      [-1.7, 3.6],
      [-0.2, 4.1],
      [1.6, 3.7],
      [3.4, 3.9],
    ].map(([a, b]) => [x + a, z + b]);
    for (const [a, b] of town.stools) {
      h.put(cyl, a, 0.42, b, 0, [0.24, 0.06, 0.24], '#b5402a', K.shine);
      h.put(cyl, a, 0.3, b, 0, [0.04, 0.3, 0.04], '#666', K.shine);
    }
    h.put(cyl, x + 3.6, 0.62, z - 0.6, 0, [0.24, 0.9, 0.24], '#c23a2a', K.shine);
    for (let i = 0; i < 3; i++) plant(h, x - 4.2 - i * 0.7, 0.17, z + 2.2, 1.1);
    glow(x, z + 1, 11, '#ffc27a', 1);
    town.coffee = [x, z];
    const g = sp.ground,
      gx = (g[0] + g[2]) / 2 - 2,
      gz = (g[1] + g[3]) / 2 - 1.5,
      l = L.narrow ? 6 : 8.2;
    H(gx, gz).flat(gx - l, gz - 1.4, gx + l, gz + 1.4, 0.19, '#b98d5e', K.soil);
    for (const s of [-1, 1])
      for (const o of [-0.16, 0, 0.16])
        H(gx, gz).box(gx + s * (l - 0.9), 0.19, gz + o, 0.06, 0.85, 0.06, '#f2e3bd', K.matt);
    const rx = (g[2] - g[0]) / 2 - 0.8,
      rz = (g[3] - g[1]) / 2 - 0.7,
      rope = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      rope.push(V((g[0] + g[2]) / 2 + Math.cos(a) * rx, 0.24, (g[1] + g[3]) / 2 + Math.sin(a) * rz));
    }
    H(gx, gz).add(pipe(rope, 0.07, 5, 90, true), place(0, 0, 0), '#f3efe4', K.matt);
    town.pitch2 = { x: gx, z: gz, l: l - 0.9, rx, rz, cx: (g[0] + g[2]) / 2, cz: (g[1] + g[3]) / 2 };
    frame('about', {
      at: [x + (L.narrow ? 0 : 1.5), 5.3, z - 3],
      yaw: 9,
      pitch: 35,
      shift: 0.19,
      rise: -0.09,
    });
  }
  yield;
}
