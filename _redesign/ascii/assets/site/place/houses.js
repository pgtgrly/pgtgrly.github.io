/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town: five big walls with a post on each, and the houses behind them. Words on the wall that faces you, a red roof,
// windows that light up at night.
import { INK } from '../inks.js';
import { KIND as K } from '../letters/kinds.js';
import { ground } from './ground.js';
import { M, V, box, can, cone } from './mould.js';

const STREET = [
  [10.8, -60, 11, 9, 9.2],
  [-10.6, -74, 11, 8, 8.6],
  [11, -90, 11.5, 8, 9.6],
  [-10.6, -104, 11, 8, 8.4],
  [12, -117, 11, 7, 8.8],
];
const BEHIND = [
  [-24, -56],
  [-26, -70],
  [-23, -88],
  [-27, -103],
  [-25, -120],
  [24, -76],
  [23, -104],
  [-38, -64],
  [-40, -82],
  [-38, -98],
  [-41, -116],
  [-16, -132],
  [-24, -142],
  [-52, -74],
  [-54, -92],
  [-52, -110],
  [-36, -134],
  [-48, -130],
  [25, -62],
  [-14, -154],
  [-27, -160],
  [-66, -86],
  [-65, -104],
  [-42, -150],
];
const LEAN = 0.55; // how steep a roof is
const OVER = 0.5; // how far it comes out over the wall

function windows(put, [W, D, h, ridge], big, r) {
  const what = () => ({
    ink: INK.gold,
    kind: K.rune,
    rune: 3,
    flat: 2,
    id: 20 + Math.floor(r() * 170),
  });
  const s = 0.62;
  const front = (a, b) =>
    put(
      [
        [a - s, b - 0.8, D + 0.06],
        [a + s, b - 0.8, D + 0.06],
        [a + s, b + 0.8, D + 0.06],
        [a - s, b + 0.8, D + 0.06],
      ],
      what(),
    );
  const side = (a, b) => {
    for (const x of [W + 0.06, -W - 0.06])
      put(
        [
          [x, b - 0.8, a + s],
          [x, b - 0.8, a - s],
          [x, b + 0.8, a - s],
          [x, b + 0.8, a + s],
        ],
        what(),
      );
  };
  if (big) front(0, h + (ridge - h) * 0.42);
  else
    for (let a = -W + 1.6; a < W - 1; a += 2.7)
      for (let b = 2; b < h - 0.8; b += 3) if (!(Math.abs(a) < 1 && b < 3)) front(a, b);
  for (let a = -D + 1.7; a < D - 1; a += 3) for (let b = 2; b < h - 0.8; b += 3) side(a, b);
}

function house({ mould, pages, walls, r }, [x, z, w, d, h], turn, text, { big = false, tone = 0.97, base }) {
  const y = (base ?? ground(x, z)) - 0.3;
  const m = M(x, y, z, turn);
  const at = (p) => V(...p).applyMatrix4(m);
  const W = w / 2;
  const D = d / 2;
  const ridge = h + W * LEAN;
  const corners = [
    [-W, h, D],
    [W, h, D],
    [W, 0, D],
    [-W, 0, D],
  ];
  const page = pages.add(text, corners.map(at));
  const id = ((pages.list.length * 21 + 7) % 199) + 1;
  const put = (points, what) => mould.quad(...points.map((p) => at(p).toArray()), what);
  const wall = { ink: INK.main, tone, page, id };
  const shaded = { ...wall, tone: tone * 0.86 };
  const roof = { ink: INK.red, tone: 0.62, page };
  put([corners[3], corners[2], corners[1], corners[0]], wall);
  put(
    [
      [W, 0, D],
      [W, 0, -D],
      [W, h, -D],
      [W, h, D],
    ],
    shaded,
  );
  put(
    [
      [-W, 0, -D],
      [-W, 0, D],
      [-W, h, D],
      [-W, h, -D],
    ],
    shaded,
  );
  put(
    [
      [W, 0, -D],
      [-W, 0, -D],
      [-W, h, -D],
      [W, h, -D],
    ],
    wall,
  );
  const eaves = h - OVER * LEAN;
  for (const s of [-1, 1]) {
    put(
      [
        [s * (W + OVER), eaves, D + OVER],
        [0, ridge, D + OVER],
        [0, ridge, -D - OVER],
        [s * (W + OVER), eaves, -D - OVER],
      ],
      { ...roof, id: id + 4 + s },
    );
    put(
      [
        [-W, h, D * s],
        [W, h, D * s],
        [0, ridge, D * s],
        [0, ridge, D * s],
      ],
      wall,
    );
  }
  mould.put(box(1, 2, 1), m.clone().multiply(M(W * 0.45, ridge - 0.2, -D * 0.4)), {
    tone: 0.7,
    page,
    id: id + 9,
  });
  windows(put, [W, D, h, ridge], big, r);
  put(
    [
      [-0.75, 0, D + 0.08],
      [0.75, 0, D + 0.08],
      [0.75, 2.3, D + 0.08],
      [-0.75, 2.3, D + 0.08],
    ],
    { ink: INK.red, tone: 0.25, kind: K.solid, id: id + 11 },
  );
  walls.push({ x, z, r: Math.max(W, D) + 1.1, m: m.clone().invert(), W: W + 0.9, D: D + 0.9 });
  return page;
}

function belfry({ mould, walls }, page) {
  const [x, z] = [-13, -122];
  const y = ground(x, z);
  const stone = { tone: 0.9, page };
  mould.put(box(4.4, 17, 4.4), M(x, y + 8.5, z), { ...stone, tone: 0.98, id: 171 });
  mould.put(box(5, 0.8, 5), M(x, y + 17.2, z), { ...stone, tone: 0.7 });
  for (const a of [-1.8, 1.8])
    for (const b of [-1.8, 1.8]) mould.put(box(0.7, 3, 0.7), M(x + a, y + 19, z + b), stone);
  mould.put(cone(3.9, 5, 4), M(x, y + 23, z, Math.PI / 4), { ink: INK.red, tone: 0.6, page });
  mould.put(cone(1, 1.8, 10), M(x, y + 19, z), { ink: INK.gold, tone: 0.5, kind: K.solid });
  walls.push({ x, z, r: 3.6, m: M(x, 0, z).invert(), W: 3, D: 3 });
}
function fountain({ mould }, page) {
  const y = ground(7, -143);
  const at = (up) => M(7, y + up, -143);
  mould.put(can(4.4, 4.7, 1.3, 16), at(0.5), { tone: 0.8, page });
  mould.put(can(3.8, 3.8, 0.3, 16), at(1.15), { ink: INK.sea, tone: 0.6, kind: K.dots });
  mould.put(can(0.5, 0.8, 4, 8), at(2.4), { tone: 0.85, page });
  mould.put(can(2, 0.6, 0.7, 14), at(4.4), { tone: 0.9, page });
  mould.put(can(2.5, 0.3, 3, 9), at(5.8), {
    ink: INK.sea,
    tone: 0.8,
    kind: K.leaf,
    flat: 0,
    sway: 0.12,
    id: 170,
  });
}

// posts: what goes on the five walls, newest first; rest: what the other houses are made of; spare: pages to leave free
export function town(site, posts, rest, spare) {
  const walls = STREET.map((plot, i) => {
    const [x, z, , d] = plot;
    // with fewer posts than walls, the long ones go on round the corner
    const text = posts[i % posts.length].slice(Math.floor(i / posts.length) * 700);
    return house(site, plot, x > 0 ? -0.1 : 0.1, text, { big: true, base: ground(x, z + d / 2) });
  });
  const more = rest.length ? rest : posts;
  BEHIND.forEach(([x, z], i) => {
    const w = 5.5 + site.r() * 3.5;
    const h = 4.2 + Math.floor(site.r() * 3) * 1.5;
    if (site.pages.room <= spare) return;
    const plot = [x + site.r() * 3, z, w, 5.5 + site.r() * 3, h];
    house(site, plot, (site.r() - 0.5) * 0.7, more[i % more.length].slice((i % 5) * 60), {
      tone: 0.9 + site.r() * 0.1,
    });
  });
  belfry(site, walls[0]);
  fountain(site, walls[0]);
  return { newest: walls[0], plot: STREET[0] };
}
