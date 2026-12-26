/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The masks on their wall, each hanging by its own cord from a wooden peg.
import * as T from '../kit/three.min.js';
import { at, ball, can, join, V } from '../kit/geo.js';
import { mask } from './mask.js';
import { beam, clothed, cord, matter, TONE } from './matter.js';

export const WALL = -120; // how far behind a mask the boards are
const PEG = 152; // how far above its eyes a mask hangs from

// how each temper is finished
export const FINISH = {
  fury: { coat: 'rust', hair: { lip: {}, chin: {} } },
  laugh: { coat: 'red', hair: { chin: { reach: 88 }, brow: {} }, gaps: [2, 3, 6, 8, 9, 13, 16, 17, 20, 22] },
  calm: { coat: 'black', gaps: true },
  crow: { coat: 'black' },
};

// the peg, the cord over it, and the loose ends with their tassels
function hanger(tone, side = 1) {
  const z = WALL + 26,
    peg = [
      beam(at(can(8.5, 10.5, 62, 18), 0, PEG, WALL + 28, Math.PI / 2 - 0.16), TONE.pale),
      beam(at(ball(10.5, 18, 10), 0, PEG + 5, WALL + 58, 0, 0, 0, [1, 1, 0.45]), TONE.pale),
    ];
  const strands = [-1, 1].map((s) =>
    cord(
      [
        V(74 * s, -8, -70),
        V(66 * s, 40, -78),
        V(40 * s, 104, z - 4),
        V(12 * s, PEG + 7, z),
        V(0, PEG + 13, z),
      ],
      2.6,
      tone,
    ),
  );
  const ends = [0, 1].map((i) => {
    const x = side * (15 + i * 9),
      long = 96 + i * 26;
    return [
      cord(
        [
          V(side * 6, PEG + 9, z + 9),
          V(x, PEG - 6, z + 13),
          V(x + side * 3, PEG - long * 0.5, z + 8),
          V(x + side, PEG - long, z + 6),
        ],
        2.2,
        tone,
      ),
      clothed(at(can(3.4, 5.4, 30, 12), x + side, PEG - long - 14, z + 6), tone),
      clothed(at(ball(4.6, 12, 8), x + side, PEG - long + 1, z + 6), tone),
    ];
  });
  const knot = [0, 1, 2].map((i) =>
    clothed(
      at(ball(5.4, 12, 8), side * (3 + i * 4), PEG + 9 - i * 5, z + 10, 0, 0, i, [1.3, 0.8, 0.8]),
      tone,
    ),
  );
  return join([...peg, ...strands, ...ends.flat(), ...knot]);
}

// hang(flame, 'fury', { x, y, turn, tone }) -> what mask() gives, on its wall
export async function hang(
  flame,
  temper,
  { x = 0, y = 0, turn = 0, tone = '#7a1f3a', side = 1, ...finish } = {},
) {
  const m = await mask(flame, temper, { ...FINISH[temper], ...finish }),
    group = new T.Group();
  m.group.rotation.y = turn;
  group.add(m.group, new T.Mesh(hanger(tone, side), matter(flame)));
  group.position.set(x, y, 0);
  return { ...m, group, head: m.group };
}
