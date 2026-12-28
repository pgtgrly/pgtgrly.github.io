/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole strip, place after place, painted once. Everything that moves asks here where things are.
import { lantern } from '../art/parts.js';
import { P } from '../art/paints.js';
import { Lamps } from '../art/lamps.js';
import { Sheet, clamp } from '../art/sheet.js';
import { boulder } from '../art/stone.js';
import { bridge, bush, island } from './ground.js';
import { around, home, ORB, pillar } from './home.js';
import { house } from './houses.js';
import { jetty, shore } from './jetty.js';
import { hooks, lanternTree } from './lanterns.js';
import { stage, wings } from './stage.js';
import { steps } from './steps.js';
import { HEAD, tower } from './tower.js';
import { stream } from './water.js';

const GAP = 76; // sky between two places
// a long phone has room for more sky: everything stands this much lower in it
const lower = (H) => Math.round(clamp((H - 510) * 0.19, 8, 36));
const PITCH = 54; // from one house to the next

// the name in two rows, the second one lower and further on
function village(w, X, say, scale) {
  const { sheet, lamps, W, H, tall } = w;
  const rows = say.name.map((word) => [...word.toUpperCase()]);
  const longest = Math.max(...rows.map((r) => r.length));
  const pitch = Math.min(PITCH, (W - 14) / longest);
  // Leave a strip of clear sky above the chimneys for the two rows of links.
  const first = tall
    ? Math.max(150 + lower(H), 98 + Math.ceil(104 / scale))
    : Math.max(130 + Math.round(Math.max(0, H - 300) * 0.35), 94 + Math.ceil(44 / scale));
  const down = tall ? 136 : 119;
  const ground = rows.map((_, i) => first + i * down);
  const starts = rows.map((r, i) => (i === 0 ? (tall ? 4 : 12) : W - r.length * pitch - (tall ? 8 : 18)));
  const houses = [];
  const lands = [];
  let n = 0;
  rows.forEach((row, i) => {
    const [x0, y] = [X + starts[i], ground[i]];
    const x1 = x0 + row.length * pitch + 4;
    lands.push(
      island(sheet, {
        x0: x0 - 9,
        x1: i === rows.length - 1 ? X + W + 4 : x1 + 10,
        y: y - 1,
        front: i ? 19 : 14,
        deep: i ? 64 : 30,
        seed: 3 + i,
        wild: 0.8,
        shelves: i ? 1 : 0,
      }),
    );
    row.forEach((letter, k) => houses.push(house(sheet, lamps, letter, n++, Math.round(x0 + k * pitch), y)));
  });
  const last = rows.length - 1;
  lantern(sheet, lamps, X + starts[last] - 4, ground[last] - 14, { post: 10 });
  // a spring in front of the upper houses, over the edge and down past the lower ones
  const u = Math.round(X + starts[last] - (tall ? 46 : 34));
  const edge = lands[0].lip(u) + 1;
  stream(sheet, u - 16, ground[0] + 4, u + 5, edge, 10);
  w.falls.push({ x: u, y: edge, w: 10, h: (tall ? ground[last] + 96 : H - 7) - edge });
  return {
    houses,
    ground,
    walk: ground[last] + 9,
    left: X + starts[last] - 4,
    right: X + W,
    upper: { x0: X + starts[0], x1: X + starts[0] + rows[0].length * pitch, y: ground[0] + 7 },
  };
}

export function world(W, H, tall, say, scale) {
  const pitch = W + GAP;
  const sheet = new Sheet(pitch * 6 + 40, H);
  const w = {
    W,
    H,
    tall,
    sheet,
    lamps: new Lamps(sheet),
    x: [0, 1, 2, 3, 4, 5].map((i) => i * pitch),
    path: new Float32Array(sheet.w).fill(NaN),
    falls: [],
  };
  const { lamps, x } = w;
  const y = tall ? Math.round(clamp(H * 0.36, 196, 262)) + lower(H) : Math.round(H * 0.7);
  const deep = tall ? 56 : 66;
  w.ground = y;
  const path = (x0, x1, f) => {
    for (let u = Math.max(0, Math.floor(x0)); u <= Math.min(sheet.w - 1, x1); u++) w.path[u] = f(u);
  };
  const place = (i, x0, x1, seed, front = 17) => {
    const land = island(sheet, { x0: x[i] + x0, x1: x[i] + x1, y, front, deep, seed, hill: 7 });
    path(x[i] + x0, x[i] + x1, () => y + 9);
    return land;
  };

  w.village = village(w, x[0], say, scale);
  path(w.village.left - 12, x[0] + W + 4, () => w.village.walk);

  // the studio
  const left = tall ? 4 : Math.round(W * 0.42);
  const shop = x[1] + (tall ? 96 : W - 202);
  if (!tall) around(sheet, shop, y);
  const land = place(1, left, W + 4, 21, 22);
  const down = tall ? 6 : 9;
  if (!tall)
    island(sheet, {
      x0: shop - 22,
      x1: x[1] + W + 4,
      y: (u) => y + 53 - 11 * clamp((u - shop - 40) / 150) ** 1.4,
      front: 15,
      deep: 46,
      seed: 27,
      shelves: 0,
      wild: 2,
    });
  w.home = { ...home(sheet, lamps, shop, y + 3), x: shop, y: y + 3 };
  const orb = x[1] + left + (tall ? 28 : 20);
  pillar(sheet, orb, y + 7);
  w.home.lamps.push(...steps(sheet, lamps, shop + 56, y + 8, { n: down, wide: 38, dx: -5, dy: 5, seed: 4 }));
  const spring = shop - (tall ? 30 : 32);
  const edge = land.lip(spring + 6) + 1;
  boulder(sheet, spring - 18, y + 13, 18, 9, 5);
  boulder(sheet, spring - 4, y + 9, 13, 8, 8);
  stream(sheet, spring - 6, y + 10, spring + 7, edge, 13);
  w.falls.push({ x: spring, y: edge, w: 13, h: (tall ? y + 150 : H - 6) - edge });
  w.orb = { x: orb, y: y + 7 - ORB, lamp: lamps.add('orb', [[orb, y + 7 - ORB, 74, 2.6, 1]], true) };

  // the lighthouse
  const light = x[2] + (tall ? 62 : 84);
  place(2, 0, tall ? 214 : 196, 33);
  w.tower = { ...tower(sheet, lamps, light, y + 5), x: light, y: y + 5, head: y + 5 - HEAD };

  // the stage
  const boards = x[3] + (tall ? 104 : W - 188);
  wings(sheet, boards, y);
  place(3, tall ? 0 : Math.round(W * 0.4), W + 4, 41);
  w.stage = { ...stage(sheet, lamps, boards, y + 3), x: boards, y: y + 3 };

  // the lantern tree
  const trunk = x[4] + (tall ? 176 : 152);
  place(4, 0, tall ? W : 300, 52);
  w.tree = { ...lanternTree(sheet, lamps, trunk, y + 3), x: trunk, y };
  w.tree.posts = hooks(say.posts, trunk, y).map(([u, v, long]) => ({
    x: u,
    y: v,
    long,
    lamp: lamps.add('post', [[u, v + long, 36, 1.5, 0]], true),
  }));

  // the end
  const shoreX = x[5] + (tall ? 0 : Math.round(W * 0.36));
  shore(sheet, shoreX, y);
  place(5, shoreX - x[5], shoreX - x[5] + 150, 63);
  const long = tall ? 116 : 112;
  w.jetty = {
    ...jetty(sheet, lamps, shoreX + 136, y + 6, long),
    x: shoreX + 136,
    end: shoreX + 136 + long,
    y: y + 6,
  };
  path(shoreX + 140, shoreX + 136 + long, () => y + 6);

  // bridges from each place to the next
  const ends = [
    [x[0] + W + 2, w.village.walk - 4, x[1] + left + 2, y + 5],
    [x[1] + W + 2, y + 5, x[2] + 4, y + 5],
    [x[2] + (tall ? 210 : 192), y + 5, x[3] + (tall ? 4 : Math.round(W * 0.4) + 4), y + 5],
    [x[3] + W + 2, y + 5, x[4] + 4, y + 5],
    [x[4] + (tall ? W - 4 : 296), y + 5, shoreX + 4, y + 5],
  ];
  for (const [a, b, c, d] of ends) {
    const at = bridge(sheet, a, b, c, d, Math.min(26, (c - a) * 0.09));
    path(a, c, (u) => at(u) + 2);
  }
  if (!tall) bush(sheet, x[2] + 178, y + 5, 9, 14, P.tile);
  lamps.settle();
  return w;
}
