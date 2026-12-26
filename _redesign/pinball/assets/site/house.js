/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The house the table stands in: wooden sides, the back box with its painted glass, the bar at the front and the apron with two cards on it.
import { arc } from './mesh.js';
import { ARCH, FAR, MIDDLE, NEAR, SHOOTER, WIDE } from './table.js';

const { PI } = Math;
// the glass of the back box: x from the middle, y from the bottom to the top, z of its face
export const GLASS = { x: 10.2, y: [6.6, 21.2], z: FAR - 0.98 };
const order = (a, b) => (a < b ? [a, b] : [b, a]);

export function house(m, S, screw) {
  const box = (mat, x0, x1, ...rest) => {
    m.as(mat).at();
    m.block(...order(x0, x1), ...rest);
  };
  const [back, front] = [FAR - 3, NEAR + 3];
  for (const s of [-1, 1]) {
    box(S.walnut, s * WIDE + s * 0.04, s * (WIDE + 0.75), -1, 1.6, FAR - 1.4, NEAR + 1, 0.05);
    box(S.walnut, s * (WIDE + 0.75), s * (WIDE + 1.75), -4, 3.2, back, front, 0.12);
    box(S.steel, s * (WIDE + 0.68), s * (WIDE + 1.82), 3.2, 3.29, back, front, 0.03);
    // the back box: a frame of dark wood round the glass
    box(S.walnut, s * (GLASS.x - 0.1), s * (WIDE + 2.3), 3.2, 23.2, FAR - 5.6, GLASS.z + 0.55, 0.14);
  }
  const high = GLASS.y;
  box(S.walnut, -WIDE - 2.3, WIDE + 2.3, high[1] - 0.1, 23.2, FAR - 5.6, GLASS.z + 0.55, 0.14);
  box(S.paint, -GLASS.x, GLASS.x, 4.9, high[0] + 0.1, FAR - 3, GLASS.z + 0.42, 0.06);
  m.as(S.glass).at(0, high[0], GLASS.z, 0, 1, PI / 2);
  m.sheet(
    [
      [-GLASS.x, 0],
      [GLASS.x, 0],
      [GLASS.x, high[0] - high[1]],
      [-GLASS.x, high[0] - high[1]],
    ].reverse(),
    -0.06,
    0,
    0,
  );
  // a chrome line round it
  m.as(S.chrome).at();
  const [x, z] = [GLASS.x - 0.1, GLASS.z + 0.12];
  const corners = [
    [-x, high[0] + 0.1, z],
    [x, high[0] + 0.1, z],
    [x, high[1] - 0.1, z],
    [-x, high[1] - 0.1, z],
  ];
  corners.forEach((c, i) => m.wire([c, corners[(i + 1) % 4]], 0.11, { sides: 10 }));

  // the bar across the front, and the rod with its knob that starts a ball
  box(S.walnut, -WIDE - 1.75, WIDE + 1.75, -4, 3.1, NEAR + 1.2, front + 0.2, 0.12);
  box(S.steel, -WIDE - 1.9, WIDE + 1.9, 3.1, 3.42, NEAR + 1.1, front + 0.5, 0.14);

  // the board at the far end
  m.as(S.board).at();
  m.block(-WIDE, WIDE, 0, 4.6, FAR - 0.7, FAR - 0.42, 0.03);
  m.as(S.paint);
  m.block(-WIDE - 0.7, WIDE + 0.7, 4.6, 5.0, FAR - 1.6, FAR - 0.3, 0.05);

  // corner sheets behind the arch, lit from below
  for (const s of [-1, 1]) {
    const edge = arc(ARCH.x, ARCH.z, ARCH.r + 0.12, -PI / 2 + s * 0.16, -PI / 2 + s * 1.42, 22);
    m.as(S.print).at();
    m.sheet(
      [...edge, [s * (WIDE + 0.02), -12.4], [s * (WIDE + 0.02), FAR - 0.3], [s * 1.7, FAR - 0.3]],
      1.22,
      1.31,
      0.018,
    );
    for (const [a, b] of [
      [9.55, -15.2],
      [9.5, -20.5],
      [5.2, -20.85],
    ])
      screw(m, s * a, 1.31, b, 0.16);
  }

  // the apron, where a ball ends, and what you should know, on two cards
  const side = SHOOTER - 0.25;
  m.as(S.paint).at();
  m.sheet(
    [
      [-WIDE, 22.1],
      [-WIDE, 17.4],
      [-6.4, 18.6],
      [MIDDLE - 1.7, 20.6],
      [MIDDLE + 1.7, 20.6],
      [5.0, 18.6],
      [side, 17.4],
      [side, 22.1],
    ],
    1.0,
    1.1,
    0.03,
  );
  for (const [i, at] of [
    [0, -6.85],
    [1, 5.35],
  ]) {
    m.as(S.card, { extra: 16 + i }).at(at, 1.1, 21.75);
    m.sheet(
      [
        [-2.3, 0],
        [2.3, 0],
        [2.3, -1.73],
        [-2.3, -1.73],
      ].reverse(),
      0,
      0.03,
      0.008,
    );
  }
}
