/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the fair: the chair ride in the middle, a road round it, stalls and tents along the road, ropes of lamps from
// mast to mast, a hedge of trees, and behind them the town and the hills. North is -z.
import { OF } from './stuff.js';
import { yard } from './yard.js';
import { chairRide, carousel, bigWheel } from './rides.js';
import { organ, stall, engine, office, helter, bigTop, lantern, balloon } from './booths.js';
import { CHASE, STAR } from './lamps.js';
import { sin, cos, PI, TAU, mix } from './paintbox.js';

// stalls: which way from the ride (0 is south, a quarter turn is east), how far, and which canvas
const STALLS = [
  [0.45, 33, 0],
  [0.62, 35, 3],
  [-0.42, 34, 1],
  [-0.6, 33, 2],
  [-0.79, 35, 4],
  [-1.62, 36, 0],
  [2.42, 37, 1],
  [2.6, 38, 0],
  [2.24, 39, 2],
  [3.06, 41, 3],
  [3.32, 52, 1],
  [1.28, 34, 4],
  [0.98, 46, 1],
  [-1.35, 48, 2],
  [-0.2, 40, 3],
  [0.2, 41, 2],
];
export const MASTS = 9,
  RING = 21.5;

// in steps, so that a weak phone can answer between them
export function* fairground(joints, fine) {
  const y = yard(fine),
    { s, dice } = y;
  chairRide(y, joints.ride);
  yield;
  carousel(y, joints.carousel);
  yield;
  bigWheel(y, joints.wheel);
  yield;
  const steam = organ(y, joints.band);
  yield;
  engine(y, joints.gears);
  yield;
  office(y);
  yield;
  for (const [a, r, k] of STALLS) {
    stall(y, [r * sin(a), 0, r * cos(a)], a + PI, k, { wide: 4.2 + (k % 3) * 0.5 });
    yield;
  }
  // a second row looks the other way, at the lane between the organ and the engine
  for (const [x, z, k] of [[4.6, -23.4, 4], [10.2, -22.6, 0], [22.4, -24.6, 1], [22.6, -48.4, 2], [34, -51.5, 3]]) { stall(y, [x, 0, z], z < -40 ? -0.4 : PI + x * 0.012, k, { wide: 4.4 }); yield; } // prettier-ignore
  helter(y, [-34, 0, 12]);
  for (const [x, z, r, k] of [[-26, 40, 9.5, 0], [34, 40, 7, 1], [-46, -34, 8.5, 3], [27, -36, 4.2, 3], [34.6, -31, 4, 1], [42.5, -35.5, 5, 0], [35, -43, 4.6, 2], [52, -44, 6, 1], [28, -52, 5.4, 0], [40, -56, 6.4, 2]]) { bigTop(y, [x, 0, z], r, k); yield; } // prettier-ignore
  balloon(y, [55, 10, -27], 5);

  // masts in a ring round the ride, a rope of lamps from one to the next, and more ropes out over the road
  const mast = (a, r, h) => [r * sin(a), h, r * cos(a)];
  for (let i = 0; i < MASTS; i++) {
    const a = ((i + 0.7) / MASTS) * TAU, // none of them in the way of the eye
      b = ((i + 1.7) / MASTS) * TAU,
      p = mast(a, RING, 0);
    y.post(p, 6.4, 0.08, i % 2 ? OF.crimson : OF.cream);
    s.egg([p[0], 6.5, p[2]], [0.16, 0.16, 0.16], OF.gold, { fine: fine ? 8 : 5 });
    y.shade(p[0], p[2], 0.15, 0.15, 0, 0.5);
    y.bulb([p[0], 6.75, p[2]], { size: 0.12 });
    y.rope(mast(a, RING, 6.2), mast(b, RING, 6.2), { sag: 1.3, every: 0.62, how: { hue: 0 }, flags: fine ? 0.9 : 0 }); // prettier-ignore
    for (const e of [-0.16, 0.16]) {
      const far1 = mast(a + e, 37, 4.4);
      y.rope(mast(a, RING, 6.2), far1, { sag: 1.1, every: 0.75, how: { hue: [0, 1, 0, 2, 0, 3, 0, 4][(i * 3 + (e > 0 ? 1 : 0)) % 8], as: i % 3 === 1 ? CHASE : undefined } }); // prettier-ignore
      y.post([far1[0], 0, far1[2]], 4.4, 0.06, OF.iron);
    }
  }
  yield;
  // over the lane they hang closer
  for (let i = 0; i < 7; i++) {
    const x = -5 + i * 3.3;
    y.rope([x, 5.3, -23.2], [x + 1.6, 5.9, -39.5], { sag: 0.9, every: 0.7, how: { hue: [0, 0, 1, 0, 2, 0, 4][i], as: i % 2 ? CHASE : undefined }, flags: fine && i % 2 ? 0.8 : 0 }); // prettier-ignore
  }
  for (const [a, r] of [[2.86, 26], [2.5, 27], [2.1, 28], [1.7, 27], [1.1, 27], [0.75, 27], [0.3, 28], [-0.2, 27], [-0.6, 27], [-1.1, 27], [-1.55, 27], [-2.05, 27], [2.2, 37], [1.95, 33], [2.62, 49]]) lantern(y, [r * sin(a), 0, r * cos(a)], a); // prettier-ignore
  yield;
  gate(y, [6, 0, 50]);
  trees(y);
  yield;
  town(y);
  return { ...y, steam };

  function gate({ bulb, string, shade }, [x, , z]) {
    const w = 5;
    for (const e of [-1, 1]) {
      s.at([x + e * w, 0, z], 0, 1, () => {
        s.box([-0.7, 0, -0.7], [0.7, 5.2, 0.7], OF.crimson);
        s.box([-0.82, 5.2, -0.82], [0.82, 5.5, 0.82], OF.gold);
        s.lathe([[0.8, 5.5], [0.95, 6.1], [0.5, 6.9], [0.06, 7.9]], (i, j) => (j % 2 ? OF.cream : OF.sea), { round: 16, hard: false }); // prettier-ignore
        string([-0.75, 0.4, 0.75], [-0.75, 5.1, 0.75], 18, { as: CHASE });
        string([0.75, 0.4, 0.75], [0.75, 5.1, 0.75], 18, { as: CHASE });
        bulb([0, 8.05, 0], { size: 0.14, as: STAR });
        shade(x + e * w, z, 0.7, 0.7, 0, 0.7);
      });
    }
    const arch = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return [x + mix(-w, w, t), 4.6 + 2 * sin(t * PI), z];
    });
    s.pipe(arch, 0.32, OF.crimson, { round: 6, flat: 1.8 });
    for (const e of [-0.4, 0.4]) arch.forEach((p, i) => (fine || i % 2) && bulb([p[0], p[1] + 0.6, z + e], { as: CHASE, turn: i / 8 })); // prettier-ignore
  }
  function trees() {
    const many = fine ? 90 : 44;
    for (let i = 0; i < many; i++) {
      const a = (i / many) * TAU + (dice() - 0.5) * 0.1,
        r = 66 + 16 * dice(),
        x = r * sin(a),
        z = r * cos(a),
        tall = 5 + 6 * dice();
      if (z > 40 && Math.abs(x - 6) < 9) continue;
      const poplar = dice() < 0.22;
      if (poplar) s.egg([x, tall * 0.85, z], [1.3, tall * 0.9, 1.3], OF.leaf, { fine: fine ? 7 : 4 });
      else for (let k = 0; k < 3; k++) s.egg([x + (dice() - 0.5) * 3.4, tall * (0.55 + 0.16 * k), z + (dice() - 0.5) * 3.4], [2.6 + dice(), 2.3 + dice(), 2.6 + dice()], OF.leaf, { fine: fine ? 6 : 4 }); // prettier-ignore
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU,
        b = ((i + 1) / 40) * TAU,
        r = 420 + 60 * sin(i * 1.7),
        q = 420 + 60 * sin(((i + 1) % 40) * 1.7),
        h = (n) => 34 + 16 * sin(n * 0.9 + 1) + 12 * sin(n * 2.3);
      s.sheet([r * sin(a), 0, r * cos(a)], [q * sin(b), 0, q * cos(b)], [r * 1.12 * sin(a), h(i % 40), r * 1.12 * cos(a)], [q * 1.12 * sin(b), h((i + 1) % 40), q * 1.12 * cos(b)], OF.hill); // prettier-ignore
    }
  }
  function town() {
    const house = (x, z, w, d, h, turn) => {
      s.at([x, 0, z], turn, 1, () => {
        const steep = w * (0.42 + 0.2 * dice()),
          u = Math.floor(dice() * 40);
        const wall = (a, b, long) => s.sheet([...a], [...b], [a[0], h, a[2]], [b[0], h, b[2]], OF.house, [u, 0.4, u + long, h + 0.4]); // prettier-ignore
        wall([-w / 2, 0, d / 2], [w / 2, 0, d / 2], w);
        wall([w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], w);
        wall([w / 2, 0, d / 2], [w / 2, 0, -d / 2], d);
        wall([-w / 2, 0, -d / 2], [-w / 2, 0, d / 2], d);
        for (const e of [-1, 1]) {
          s.sheet([-w / 2, h, (e * d) / 2], [w / 2, h, (e * d) / 2], [0, h + steep, (e * d) / 2], [0, h + steep, (e * d) / 2], OF.house, [u, 40.95, u + 0.1, 40.95]); // prettier-ignore
          s.sheet([(e * w) / 2 + e * 0.3, h - 0.3, -d / 2 - 0.3], [(e * w) / 2 + e * 0.3, h - 0.3, d / 2 + 0.3], [0, h + steep, -d / 2 - 0.3], [0, h + steep, d / 2 + 0.3], OF.roof); // prettier-ignore
        }
        if (dice() < 0.7)
          s.box([w * 0.2, h + steep * 0.3, -0.5], [w * 0.2 + 0.7, h + steep + 0.9, 0.5], OF.roof);
      });
    };
    // three rows of houses round two thirds of the fair, higher towards the church
    const church = PI * 0.93;
    for (let row = 0; row < 3; row++) {
      const many = (fine ? 74 : 44) - row * 6;
      for (let i = 0; i < many; i++) {
        const a = (i / many) * TAU + dice() * 0.05,
          near = Math.max(0, cos(a - church)),
          r = 100 + row * 26 + 14 * dice();
        if (cos(a) > 0.82 || dice() < 0.12 + 0.3 * (1 - near) * row) continue;
        house(r * sin(a), r * cos(a), 7 + 5 * dice(), 8 + 6 * dice(), 5 + 4 * dice() + 7 * near * (row + 0.4) * 0.8, a + (dice() - 0.5) * 0.7 + (dice() < 0.5 ? PI / 2 : 0)); // prettier-ignore
      }
    }
    const [cx, cz] = [150 * sin(church), 150 * cos(church)];
    s.at([cx, 0, cz], 0.3, 1, () => {
      s.sheet([-5, 0, 5], [5, 0, 5], [-5, 38, 5], [5, 38, 5], OF.house, [7, 0.4, 17, 38.4]);
      s.sheet([5, 0, 5], [5, 0, -5], [5, 38, 5], [5, 38, -5], OF.house, [3, 0.4, 13, 38.4]);
      s.sheet([-5, 0, -5], [-5, 0, 5], [-5, 38, -5], [-5, 38, 5], OF.house, [9, 0.4, 19, 38.4]);
      s.lathe([[7.4, 38], [4.4, 46], [1.4, 58], [0.1, 72]], OF.roof, { round: 8, hard: false });
      s.egg([0, 34, 5.1], [1.9, 1.9, 0.3], OF.eye, { fine: 8 });
    }); // prettier-ignore
  }
}
