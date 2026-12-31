/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitors: turned out of wood like everything here, in coats and hats, some with a balloon. One shape for all who walk or
// stand, drawn many times, and one for those who sit in the chairs of the ride.
import { solids } from './solids.js';
import { OF } from './stuff.js';
import { CHAIN } from './lines.js';
import { sin, cos, max, hypot, TAU, mix } from './paintbox.js';

const LANES = [
  [15, 20],
  [26, 27.8],
]; // the road round the chair ride, and one behind the stalls // prettier-ignore

function top(s, y, fine, { hat = true, arms = true } = {}) {
  if (fine === true) fine = 2;
  const f = [3, 5, 8][+fine],
    n = [5, 8, 12][+fine];
  // coat, collar, head, hair, hat
  s.lathe([[0.2, y - 0.1], [0.19, y + 0.12], [0.16, y + 0.3], [0.2, y + 0.5], [0.17, y + 0.6], [0.06, y + 0.66]], OF.tint, { round: n, hard: false }); // prettier-ignore
  if (fine > 1) s.egg([0, y + 0.66, 0.0], [0.09, 0.06, 0.09], OF.cream, { fine: 5 });
  s.egg([0, y + 0.8, 0.01], [0.092, 0.118, 0.1], OF.skin, { fine: f });
  s.egg([0, y + 0.84, -0.02], [0.103, 0.105, 0.103], OF.hoof, { fine: f });
  if (hat) {
    s.lathe([[0.19, y + 0.87], [0.19, y + 0.885], [0.11, y + 0.9], [0.1, y + 1.01], [0.02, y + 1.03]], OF.tint2, { round: n, hard: false }); // prettier-ignore
  }
  if (!arms) return;
  for (const x of [-1, 1])
    s.marked(
      ([, h]) => [x * 0.17 * max(0, y + 0.52 - h), 0],
      () => {
        s.pipe([[x * 0.2, y + 0.53, 0], [x * 0.27, y + 0.24, -0.01], [x * 0.25, y, 0.06]], 0.05, OF.tint, { round: [3, 5, 6][+fine] }); // prettier-ignore
        if (fine)
          s.egg([x * 0.25, y - 0.04, 0.07], [0.045, 0.06, 0.045], OF.skin, { fine: fine > 1 ? 5 : 3 });
      },
    );
}
// they look along z
// fine: 0 from afar, 1 close by for a weak card, 2 with hands and shoes
export function walker(fine) {
  const s = solids();
  // only arms and legs swing
  s.marked(
    () => [0, 0],
    () => s.at([0, 0.08, 0], 0, 1, () => top(s, 0.86, fine)),
  );
  for (const x of [-1, 1])
    s.marked(
      ([, h]) => [-x * 0.34 * max(0, 0.86 - h), 0],
      () => {
        s.pipe([[x * 0.09, 0.9, 0], [x * 0.1, 0.45, 0.01], [x * 0.1, 0.05, 0]], (t) => 0.085 - 0.025 * t, OF.tint2, { round: [3, 5, 7][fine] }); // prettier-ignore
        if (fine) s.egg([x * 0.1, 0.045, 0.05], [0.055, 0.045, 0.12], OF.hoof, { fine: 3 + fine });
      },
    );
  return s;
}

// A chair of the ride with its chains. 0, 0 is the hook that they hang on. Returns the ropes of it as well
export function seat(s, lines, joint, h, { fine, empty }) {
  const n = fine ? 10 : 6,
    y = -h.long;
  s.on(joint, () => {
    s.box([-0.29, y - 0.05, -0.2], [0.29, y, 0.24], OF.wood, 3);
    s.sheet([-0.29, y, -0.2], [0.29, y, -0.2], [-0.29, y + 0.5, -0.25], [0.29, y + 0.5, -0.25], OF.crimson, [0, 0, 1, 1], { both: true }); // prettier-ignore
    s.pipe(
      [
        [-0.3, y + 0.5, -0.25],
        [0, y + 0.6, -0.26],
        [0.3, y + 0.5, -0.25],
      ],
      0.028,
      OF.gold,
      { round: 6 },
    );
    for (const x of [-0.3, 0.3]) {
      s.pipe(
        [
          [x, y - 0.02, -0.21],
          [x, y + 0.5, -0.25],
        ],
        0.024,
        OF.gold,
        { round: 5 },
      );
      s.pipe(
        [
          [x, y - 0.02, 0.24],
          [x, y + 0.28, 0.24],
        ],
        0.02,
        OF.gold,
        { round: 5 },
      );
      s.pipe(
        [
          [x, y + 0.28, 0.24],
          [x, y + 0.3, -0.23],
        ],
        0.022,
        OF.gold,
        { round: 5 },
      );
    }
    s.pipe(
      [
        [-0.3, y + 0.27, 0.24],
        [0.3, y + 0.27, 0.24],
      ],
      0.018,
      empty ? OF.brass : OF.steel,
      { round: 5 },
    );
    if (!empty)
      s.at([0, 0, 0], 0, 1, () => {
        s.at([0, y + 0.08, -0.06], 0, 0.92, () =>
          top(s, 0.06, fine, { arms: false, hat: h.chair % 3 === 0 }),
        );
        for (const x of [-1, 1]) {
          s.pipe([[x * 0.08, y + 0.08, -0.05], [x * 0.1, y + 0.09, 0.34], [x * 0.1, y - 0.12, 0.5], [x * 0.11, y - 0.32, 0.6]], (t) => 0.08 - 0.03 * t, OF.tint2, { round: n > 6 ? 7 : 4 }); // prettier-ignore
          s.egg([x * 0.11, y - 0.36, 0.67], [0.05, 0.045, 0.11], OF.hoof, { fine: fine ? 6 : 3 });
          const up = h.chair % 2 ? 0.95 : 0.36; // some hold on, some throw their arms up
          s.pipe([[x * 0.18, y + 0.6, -0.05], [x * 0.33, y + 0.5 + up * 0.2, 0.06], [x * 0.3, y + 0.28 + up, 0.04]], 0.045, OF.tint, { round: n > 6 ? 6 : 4 }); // prettier-ignore
        }
      });
  });
  for (const x of [-0.3, 0.3])
    for (const z of [-0.25, 0.24]) {
      const low = z < 0 ? y + 0.5 : y + 0.28;
      lines.push([x * 0.12, 0, z * 0.12, 0.014, x, low, z, CHAIN, joint]);
    }
}
export function letterChains(lines, joint, { long, size }, wide) {
  const top1 = -long + size * 0.58;
  for (const x of [-1, 1])
    for (const z of [-0.05, 0.05])
      lines.push([x * 0.05, 0, z, 0.02, x * wide * 0.3, top1, z * 1.2, CHAIN, joint]);
}

const COATS = [
  [0.42, 0.035, 0.05],
  [0.05, 0.12, 0.32],
  [0.6, 0.44, 0.24],
  [0.03, 0.22, 0.2],
  [0.7, 0.32, 0.05],
  [0.16, 0.05, 0.2],
  [0.55, 0.52, 0.46],
  [0.09, 0.09, 0.12],
];
export const coat = (dice) => COATS[Math.floor(dice() * COATS.length)].map((v) => v * mix(0.7, 1.25, dice()));

// Where everybody is. Some go round the ride, others stand and look: at the ride, at a stall, at the organ
// `looks`: who watches something there [x, z, facing, how wide they stand]. `ways`: who strolls from one end to the other
export function crowd(many, dice, looks, ways) {
  const all = [];
  for (let i = 0; i < many; i++) {
    const size = dice() < 0.2 ? 0.66 : mix(0.92, 1.08, dice()),
      kind = i % 10;
    const base = { size, coat: coat(dice), t0: dice() * 9 },
      way = dice() < 0.5 ? -1 : 1,
      pace = mix(0.75, 1.15, dice());
    if (kind < 3) all.push({ ...base, r: mix(...LANES[i % 2], dice()), a: dice() * TAU, way, pace });
    else if (kind < 5) {
      // at the fence, in twos and threes
      const a = (Math.floor(dice() * 26) / 26) * TAU + dice() * 0.12,
        r = mix(12.4, 13.6, dice());
      all.push({ ...base, x: r * sin(a), z: r * cos(a), face: a + Math.PI + (dice() - 0.5) * 0.9 });
    } else if (kind < 7) {
      const [x, z, face, wide] = looks[Math.floor(dice() * looks.length)],
        side = (dice() - 0.5) * wide,
        back = dice() * 1.6;
      all.push({ ...base, x: x + side * cos(face) - back * sin(face), z: z - side * sin(face) - back * cos(face), face: face + (dice() - 0.5) * 0.7 }); // prettier-ignore
    } else {
      const [x0, z0, x1, z1] = ways[i % ways.length],
        long = hypot(x1 - x0, z1 - z0),
        side = (dice() - 0.5) * 2.6;
      const line = [x0 + (side * (z1 - z0)) / long, z0 - (side * (x1 - x0)) / long, (x1 - x0) / long, (z1 - z0) / long, long]; // prettier-ignore
      all.push({ ...base, line, from: dice() * 2 * long, way, pace });
    }
  }
  return all;
}
