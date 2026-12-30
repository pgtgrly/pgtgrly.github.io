/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The four roofs where the page stops, furnished by hand: our own terrace, Botch's ledge, the wall with the drum, and the
// corner where he writes. Everything else in the town is dealt out by numbers, see town.js.
import { random, PI } from './paintbox.js';
import { PLACES, way } from './path.js';
import { HOUSE, WALL, CABIN, WOOD, LEDGE, BOARD, BRICK, STAGE, LANE, TANK, POT, POLE, TREE } from './town.js';

// what the town leaves free for them
export const KEEP = [
  { x: 0, z: -1, w: 12, d: 22 },
  { x: -27, z: -168, w: 18, d: 12 },
  ...['studio', 'talks', 'writing'].map((n) => ({ x: PLACES[n].x, z: PLACES[n].z - 3.2, w: 8.4, d: 9.4 })),
];

export function furnish({ boxes, rounds, cloths: rest, box, round }) {
  // what stands here is drawn at every level, so it comes first
  const old = [boxes, rounds, rest].map((l) => l.splice(0)),
    cloths = rest;
  const roll = random(77),
    between = (a, b) => a + (b - a) * roll(),
    people = [],
    ropes = [], // [from, to, dice, the stop where it hangs]
    lying = []; // kites that nobody flies just now: x, y, z, size, nose, dice, lean
  const person = (x, y, z, turn, does, tall = 1, dice = roll()) => people.push([x, y, z, turn, dice, does, tall, roll()]);
  const line = (x0, x1, y, z, n, wide = [0.5, 1.1], tall = [0.7, 1.4]) => {
    for (let i = 0, x = x0; i < n && x < x1; i++) {
      const w = between(...wide);
      cloths.push([x + w / 2, y, z, w, between(...tall), roll(), roll() * PI, 0.7]);
      x += w + between(0.04, 0.16);
    }
  };
  const rail = (x0, x1, y, z, n) => {
    box((x0 + x1) / 2, y + 0.62, z, x1 - x0, 0.09, 0.14, WOOD, 0.2);
    box((x0 + x1) / 2, y, z, x1 - x0, 0.1, 0.16, WOOD, 0.2);
    for (let i = 0; i <= n; i++) box(x0 + ((x1 - x0) * i) / n, y + 0.08, z, i % n ? 0.06 : 0.13, 0.56, i % n ? 0.06 : 0.13, WOOD, 0.2);
  }; // prettier-ignore

  // the lanes, far below everything
  box(0, -0.2, -230, 330, 0.2, 620, LANE, 0.5);
  // ---- our own terrace
  const h = PLACES.home.y;
  box(0, 0, -1, 11.8, h - 0.1, 21.6, HOUSE, 0.27, 0, 0);
  box(0, h - 0.1, -1, 11.8, 0.1, 21.6, STAGE, 0.27);
  for (const s of [-1, 1]) {
    box(s * 5.8, h, -1, 0.22, 0.95, 21.6, WALL, 0.63);
    box(s * 5.8, h + 0.95, -1, 0.36, 0.08, 21.6, LEDGE, 0.63);
  }
  box(0, h, -11.7, 11.8, 0.95, 0.22, WALL, 0.63);
  box(0, h + 0.95, -11.7, 11.8, 0.08, 0.36, LEDGE, 0.63);
  const { x: lx, y: ly, z: lz } = PLACES.lamps;
  const hut = boxes.length;
  box(lx - 0.35, h, lz - 0.2, 2.5, ly - h - 0.12, 2.6, CABIN, 0.02);
  box(lx - 0.35, ly - 0.12, lz - 0.2, 2.9, 0.12, 3.0, LEDGE, 0.02);
  // at night Botch stands on this hut, and it has to be as high as the words below him need it
  const raise = (y) => {
    const [a, b] = [boxes[hut], boxes[hut + 1]];
    a[1] = (h + y - 0.12) / 2;
    a[5] = (y - 0.12 - h) / 2;
    b[1] = y - 0.06;
    b[10] = y - 0.12;
  };
  round(-5.05, h, -8.4, 0.62, 1.3, TANK, 0.3);
  for (let i = 0; i < 7; i++) round(5.35 - (i % 2) * 0.12, h, -9.4 + i * 1.25, between(0.16, 0.3), between(0.3, 0.55), i % 3 ? POT : TREE, 0.3);
  round(4.9, h, -11.1, 0.75, 1.8, TREE);
  box(1.9, h + 0.01, -7.2, 2.0, 0.05, 1.5, BOARD, 0.3, 0.12);
  for (const x of [1.1, 5.6]) round(x, h, -10.2, 0.04, 2.3, POLE);
  line(1.3, 5.4, h + 2.15, -10.2, 6, [0.5, 0.9], [0.8, 1.3]);
  person(2.6, h, -5.6, PI - 0.25, 0, 1, 0.02);
  person(3.5, h, -6.5, PI + 0.3, 2, 0.72, 0.31);
  person(1.5, h, -9.0, PI + 0.1, 2, 0.95, 0.61);
  for (let i = 0; i < 4; i++) lying.push([4.7 - i * 0.12, h + 0.55 + i * 0.03, -3.9 - i * 0.25, 0.5, [0.35, 0.9, 0.1 * i], roll()]);

  // ---- a ledge to stand on, and the roof behind it
  const ledge = ({ x, y, z }, tint) => {
    box(x, 0, z - 3.3, 8.2, y - 0.16, 9.2, HOUSE, tint);
    box(x, y - 0.16, z - 3.2, 8.5, 0.16, 9.5, STAGE, tint);
    box(x, y - 0.44, z + 1.36, 8.7, 0.3, 0.3, LEDGE, tint);
    for (let i = 0; i < 12; i++) box(x - 4 + i * 0.73, y - 0.85, z + 1.3, 0.16, 0.42, 0.4, WOOD, 0.2);
    // paper flags under it, left over from a wedding
    const hangs = (i) => [x - 4 + i * 0.364, y - 0.52 - 0.17 * 4 * ((i / 5.5) % 1) * (1 - ((i / 5.5) % 1)), z + 1.62];
    for (let i = 0; i < 23; i++) {
      cloths.push([...hangs(i), 0.21, 0.26, (i * 0.217 + tint) % 1, i, 0.5]);
      if (i) ropes.push([hangs(i - 1), hangs(i), 0.4, z]);
    }
    for (const s of [-1, 1]) box(x + s * 4.05, y, z - 3.3, 0.2, 0.86, 9, WALL, tint);
    box(x, y, z - 7.7, 8.2, 0.9, 0.2, BRICK, tint);
  }; // prettier-ignore
  const { studio: a, talks: b, writing: c } = PLACES;
  // Botch's: kites in heaps, spare reels, and everybody who wants to help
  ledge(a, 0.9);
  box(a.x + 2.7, a.y, a.z - 5.6, 2.3, 2.3, 2.6, CABIN, 0.33);
  box(a.x + 2.7, a.y + 2.3, a.z - 5.6, 2.6, 0.12, 2.9, LEDGE, 0.33);
  round(a.x + 2.6, a.y + 2.42, a.z - 5.6, 0.6, 1.2, TANK, 0.7);
  for (const x of [-3.6, 1.5]) round(a.x + x, a.y, a.z - 4.2, 0.04, 2.35, POLE);
  line(a.x - 3.5, a.x + 1.4, a.y + 2.25, a.z - 4.2, 7, [0.5, 0.8], [0.6, 1.25]);
  for (let i = 0; i < 5; i++) lying.push([a.x - 1.62 - i * 0.09, a.y + 0.42 + 0.03 * i, a.z - 0.35 - i * 0.1, 0.44, [-0.25 + i * 0.07, 0.95, -0.2], roll()]);
  for (let i = 0; i < 4; i++) round(a.x + 1.9 + i * 0.42, a.y, a.z - 0.5 - (i % 2) * 0.3, 0.2 + 0.05 * (i % 3), 0.34 + 0.1 * (i % 2), i === 2 ? TREE : POT, 0.4);
  person(a.x - 2.7, a.y, a.z - 2.6, PI - 0.5, 2, 0.74);
  person(a.x - 1.9, a.y, a.z - 3.4, PI + 0.3, 0, 1);
  person(a.x + 2.2, a.y, a.z - 2.9, PI + 0.5, 1, 0.97);
  // the drum: the whole house has come up
  ledge(b, 0.1);
  box(b.x - 2.9, b.y, b.z - 5.4, 2.1, 2.4, 2.8, CABIN, 0.7);
  box(b.x - 2.9, b.y + 2.4, b.z - 5.4, 2.4, 0.12, 3.1, LEDGE, 0.7);
  rail(b.x - 3.9, b.x - 1.9, b.y, b.z - 1.4, 9);
  rail(b.x + 2.0, b.x + 3.9, b.y, b.z - 1.4, 9);
  for (let i = 0; i < 9; i++) person(b.x - 3.4 + i * 0.86 + between(-0.15, 0.15), b.y, b.z - 2.6 - (i % 3) * 1.1, PI * (i % 2) + between(-0.5, 0.5), 2, i % 4 ? between(0.92, 1.04) : 0.7);
  for (const x of [-1.7, 3.7]) round(b.x + x, b.y, b.z - 5.2, 0.04, 2.5, POLE);
  line(b.x - 1.6, b.x + 3.6, b.y + 2.4, b.z - 5.2, 8, [0.4, 0.8], [0.5, 1.1]);
  round(b.x + 2.9, b.y, b.z - 0.6, 0.26, 0.42, POT, 0.4);
  round(b.x - 2.2, b.y, b.z - 0.5, 0.3, 0.5, TREE, 0.4);
  // where he writes: quieter, more pots, a tree
  ledge(c, 0.75);
  round(c.x + 2.6, c.y - 0.1, c.z - 3.6, 1.25, 2.7, TREE);
  round(c.x + 2.6, c.y, c.z - 3.6, 0.42, 0.7, POT, 0.4);
  box(c.x - 2.8, c.y, c.z - 5.4, 2.2, 2.3, 2.6, CABIN, 0.42);
  box(c.x - 2.8, c.y + 2.3, c.z - 5.4, 2.5, 0.12, 2.9, LEDGE, 0.42);
  round(c.x - 2.8, c.y + 2.42, c.z - 5.4, 0.62, 1.2, TANK, 0.1);
  for (const x of [-1.5, 1.7]) round(c.x + x, c.y, c.z - 4.6, 0.04, 2.3, POLE);
  line(c.x - 1.4, c.x + 1.6, c.y + 2.2, c.z - 4.6, 4, [0.6, 0.9], [0.7, 1.3]);
  for (let i = 0; i < 5; i++) round(c.x + 1.5 + i * 0.4, c.y, c.z - 0.9 + (i % 2) * 0.3, 0.17 + 0.05 * (i % 3), 0.3 + 0.08 * (i % 2), i % 2 ? TREE : POT, 0.4);
  person(c.x + 1.3, c.y, c.z - 2.7, PI + 0.3, 1, 0.98);
  person(c.x + 0.6, c.y, c.z - 3.2, PI - 0.2, 1, 0.7);
  // the roof over which the children run after the kite that was cut
  box(-27, 0, -168, 17.6, 14, 11.6, HOUSE, 0.55, 0, 0);
  box(-27, 14, -162.4, 17.6, 0.5, 0.2, WALL, 0.6);
  box(-27, 14, -173.7, 17.6, 0.9, 0.2, WALL, 0.6);
  box(-34, 14, -171, 2.2, 2.4, 2.8, CABIN, 0.12);
  box(-34, 16.4, -171, 2.5, 0.12, 3.1, LEDGE, 0.12);
  round(-20, 14, -171.6, 0.62, 1.3, TANK, 0.75);
  for (let i = 0; i < 8; i++) person(-28 + between(-2, 2), 14, -164 - i * 1.05, 0, 3, between(0.66, 0.84));
  // the street of washing: rows of saris to the left and to the right of the way, and some that blow over the eye
  for (let i = 0; i < 13; i++) {
    const { at } = way(2.19 + i * 0.026, 0.46),
      z = at[2] - 1.4,
      y = at[1] + between(0.95, 1.35);
    for (const s of [-1, 1]) {
      let x = between(0.3, 0.55);
      for (let k = 0; k < 4; k++) {
        const w = between(1.0, 2.2);
        cloths.push([at[0] + s * (x + w / 2), y, z + 0.05 * k, w, between(1.5, 2.6), roll(), roll() * PI, 0.75]);
        x += w + between(0.05, 0.25);
      }
      round(at[0] + s * (x + 0.1), y - 6, z, 0.035, 6.06, POLE);
    }
  }
  [boxes, rounds, rest].forEach((l, i) => {
    l.own = l.length;
    for (const q of old[i]) l.push(q);
  });
  return { people, lying, ropes, raise };
}; // prettier-ignore
