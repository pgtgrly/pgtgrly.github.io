/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What nobody is meant to see: the big frame with the sheet of glass, two studio lamps on their stands, the feet of the table and the floor.
import { Bench, KIND } from './cut.js';

const FLOOR = -3.1;

export function rig() {
  const b = new Bench(),
    wood = { kind: KIND.wood },
    iron = { kind: KIND.metal, sides: 10 };
  b.foot = [0, 0, 0, 0];
  b.beat = 3; // it doesn't turn with the table
  // the frame hangs over the street; its lower edge is only glass
  const z = 9.42,
    half = 3.62,
    top = 3.15;
  for (const s of [-1, 1]) {
    b.box(s * half, -0.02, z, 0.2, top + 0.24, 0.16, '#6e4029', wood);
    b.box(s * half, 0.02, z + 0.02, 0.32, 0.16, 0.24, '#d99a3c', { kind: KIND.metal });
    b.rod(
      [
        [s * (half - 0.5), top + 0.2, z],
        [s * (half - 0.46), 9, z],
      ],
      0.035,
      '#cdb98a',
      { sides: 6 },
    );
    for (let i = 0; i < 4; i++)
      b.lump(s * half, 0.5 + i * 0.8, z + 0.1, 0.05, '#d99a3c', { kind: KIND.metal, rough: 0, sides: 8 });
  }
  b.box(0, top, z, half * 2 + 0.2, 0.2, 0.16, '#6e4029', wood);
  b.box(0, top - 0.06, z + 0.04, 1.3, 0.05, 0.06, '#d99a3c', { kind: KIND.metal });
  // the lamps: a round shade on a stand, looking at the street
  for (const s of [-1, 1]) {
    const x = s * 5.6,
      y = s < 0 ? 3.5 : 2.7,
      zz = 11.4;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      b.rod(
        [
          [x, FLOOR + 1.1, zz],
          [x + Math.cos(a) * 0.9, FLOOR, zz + Math.sin(a) * 0.9],
        ],
        0.05,
        '#2d2a28',
        iron,
      );
    }
    b.rod(
      [
        [x, FLOOR + 0.9, zz],
        [x, y - 0.3, zz],
      ],
      0.06,
      '#3a3532',
      iron,
    );
    const dir = [-s * 0.74, -0.2, -0.64],
      side = [dir[2], 0, -dir[0]],
      up = [
        side[1] * dir[2] - side[2] * dir[1],
        side[2] * dir[0] - side[0] * dir[2],
        side[0] * dir[1] - side[1] * dir[0],
      ],
      ring = (t, r) => (u) => {
        const a = u * Math.PI * 2;
        return [0, 1, 2].map(
          (k) => [x, y, zz][k] + dir[k] * t + (side[k] * Math.cos(a) + up[k] * Math.sin(a)) * r,
        );
      },
      line = [
        [-0.5, 0.16],
        [-0.3, 0.34],
        [0, 0.52],
        [0.3, 0.6],
        [0.36, 0.64],
      ];
    b.sheet(
      (u, v) => {
        const i = Math.min(line.length - 2, Math.floor(v * (line.length - 1))),
          f = v * (line.length - 1) - i;
        return ring(
          line[i][0] + (line[i + 1][0] - line[i][0]) * f,
          line[i][1] + (line[i + 1][1] - line[i][1]) * f,
        )(u);
      },
      3,
      1,
      '#2f6f69',
      { nu: 20, nv: 8, kind: KIND.metal },
    );
    b.sheet((u, v) => ring(0.24, 0.57 * v)(u), 3, 0.5, '#fff0c8', {
      nu: 20,
      nv: 2,
      kind: KIND.glass,
      lit: 2.6,
      tint: 0,
    });
  }
  // the legs of the table, and the floor
  for (const s of [-1, 1]) b.box(s * 5.2, FLOOR, 12.6, 0.5, -FLOOR - 0.5, 0.5, '#5d3823', wood);
  b.quad([-30, FLOOR, 20], [30, FLOOR, 20], [30, FLOOR, -14], [-30, FLOOR, -14], '#4a3022', {
    kind: KIND.wood,
  });
  return b.done();
}
