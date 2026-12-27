/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything stands: one valley, laid out for a wide sheet or for a tall one.
import { nameRows } from './words.js';
import { Strokes } from './brush.js';
import { dice, mix } from './chance.js';
import { bridge, mill } from './farm.js';
import { Land } from './land.js';
import { Lump, Outlines, folds, halves, pile, solids } from './rocks.js';
import { pavilion } from './pavilion.js';
import { blossomTree, orchid, pine } from './trees.js';
import { Yard } from './yard.js';

const WIDE = {
  eye: { at: [0, 22, 78], to: [0, 13.6, 0], fov: 28 },
  rows: [
    { text: nameRows[0], x: -10.6, near: -12.2, far: -34, wide: 49.5, gap: 0.46 },
    { text: nameRows[1], x: -12.2, near: 11.5, far: -3.6, wide: 26.5, gap: 0.46 },
  ],
  bank: 1.12,
  squash: 2.4,
  box: [-72, -78, 144, 200],
  rise: { from: 10, over: 60, high: 12.5, side: 44 },
  // x, z, half its width. First the stream, which opens into a wide river in front of the name, then the ditch that feeds the mill
  waters: [
    [
      [6, -84, 0.9],
      [14, -70, 1.3],
      [9, -58, 1.6],
      [22, -46, 1.9],
      [34, -36, 2.1],
      [33, -22, 2.2],
      [23, -11, 2.2],
      [16.8, -1, 2.2],
      [17.8, 7, 2.3],
      [13.4, 16, 2.6],
      [3, 25, 3.2],
      [-7.5, 36, 6.4],
      [-10, 49, 10.5],
      [-5, 65, 13],
      [1, 84, 14],
      [3, 104, 14.5],
      [3, 125, 16],
    ],
    [
      [20.6, -7, 0.5],
      [15.6, -4.6, 0.45],
      [12.9, 0.4, 0.5],
      [13.2, 5, 0.5],
      [17, 8.6, 0.5],
    ],
  ],
  gate: [17.4, -5.6], // where the ditch is shut
  paths: [
    [
      [-47, -4, 3.4],
      [-35, 13, 1],
      [-12, 20, 1],
      [4, 18, 0.9],
      [8, 7, 1],
    ],
    [
      [38, 71, 8],
      [47, 72, 8],
    ],
    [
      [36, 64, 1.4],
      [31, 42, 1.1],
      [27, 16, 1],
      [28.6, -9, 1],
    ],
  ],
  // mountains: x, distance, half the width, height, blue or green, how many stones lean on it. The great one stands right of the middle, and there is a good deal of nothing on the left
  peaks: [
    [14, -134, 19, 40, 0.8, 9],
    [42, -140, 16, 29, 0.4, 6],
    [68, -150, 20, 38, 0.65, 7],
    [-12, -146, 11, 20, 0.35, 5],
    [-74, -150, 18, 17, 0.6, 6],
  ],
  ghosts: [
    [-44, 17, 17],
    [-28, 13, 12],
    [28, 18, 41],
    [55, 19, 50],
    [-104, 23, 15],
    [92, 21, 35],
  ],
  hills: [
    [-62, -52, 27, 9],
    [58, -50, 22, 10],
    [36, -84, 24, 6],
    [-26, -88, 30, 5],
  ],
  stones: [
    [17.8, 17.5, 2.3, 1.9],
    [20.4, 16.5, 1.6, 1.3],
    [15.9, 18.8, 0.9, 0.7],
    [-23.5, 17, 3.2, 2.4],
    [-20.8, 18.3, 1.5, 1.1],
    [12.4, 5, 0.8, 0.7],
    [28.5, -13, 1.5, 1.4],
    [40, -30, 2.4, 2.3],
    [42.6, -29, 1.4, 1.2],
  ],
  tree: {
    at: [18.4, 3, 40],
    high: 22,
    dir: [-0.1, 1, 0],
    seed: 4,
    girth: 0.05,
    limbs: [
      [4, [0.8, 0.7, 0], 0.35],
      [4, [-0.9, 0.75, 0], 0.5],
      [6, [-0.6, 0.8, 0], 0.4],
      [7, [-0.9, 0.4, 0], 0.3],
    ],
  },
  pines: [
    [46, -30, 12, -0.25, 3],
    [51, -27, 9, 0.2, 8],
    [-50, -26, 11, 0.25, 5],
    [-56, -23, 9, -0.15, 6],
  ],
  mill: { at: [9.7, 1.6], w: 5.2, d: 3.8, h: 2.35, turn: -0.35 },
  bridge: { from: [19.3, -15.2], to: [27.6, -10.4] },
  orchids: [
    [6.4, 20.5, 3.4, 6],
    [-26, 20, 4.2, 2],
  ],
  crew: { botch: [17.9, 17.9, 5], fetch: [21.4, 17.2, 4.4, -1] }, // x, z, size, which way: at the first stop
  pavilion: { at: [-46, -4], turn: 0.56 },
  yard: { at: [33, 68], turn: 0 },
  ledge: [-29.5, 123, 9, 45], // the rock from which the last picture is seen
  stops: [
    { u: 0.5, at: [-10, 15, 50], to: [-26, 6, 0], fov: 29 },
    { u: 1, at: [-27.5, 7.8, 27], to: [-45.4, 7.2, -3.6], fov: 32 },
    { u: 1.5, at: [2, 7.5, 33], to: [0, 4, -4], fov: 31 },
    { u: 2, at: [25, 7.2, 21], to: [13.2, 4.6, 1.4], fov: 30 },
    { u: 2.4, at: [20, 11, 52], to: [6, 4, 8], fov: 32 },
    { u: 3, at: [3, 21, 118], to: [2, 1.5, 78], fov: 34 },
    { u: 3.5, at: [12, 10, 114], to: [18, 4, 64], fov: 33 },
    { u: 4, at: [28, 8, 111], to: [25.6, 6.8, 68], fov: 31 },
    { u: 4.5, at: [6, 30, 130], to: [8, 6, 40], fov: 32 },
    { u: 5, at: [-24, 60, 152], to: [0, 17, 2], fov: 37 },
  ],
  sun: [-10.5, 63, 8.4], // x, height, size, far away behind the mountains
  hand: 1,
};

const TALL = {
  ...WIDE,
  eye: { at: [0, 25, 86], to: [0, 15.6, 0], fov: 40 },
  rows: [
    { text: nameRows[0], x: -0.3, near: -12, far: -33, wide: 31.2, gap: 0.5 },
    { text: nameRows[1], x: -2.4, near: 8.5, far: -7.5, wide: 21.8, gap: 0.5 },
  ],
  bank: 0.68,
  squash: 2.5,
  box: [-64, -78, 128, 200],
  rise: { from: 10, over: 60, high: 12.5, side: 24 },
  waters: [
    [
      [4, -84, 0.8],
      [11, -70, 1.1],
      [8, -58, 1.3],
      [18, -46, 1.6],
      [24, -30, 1.8],
      [22, -10, 1.8],
      [18, 8, 1.8],
      [10, 19, 1.8],
      [2, 25, 2],
      [-4, 34, 2.4],
      [-13, 43, 5],
      [-11, 55, 8],
      [-4, 72, 9],
      [0, 92, 10.5],
      [0, 125, 12],
    ],
    [
      [8.6, 19.6, 0.4],
      [2.4, 18.8, 0.4],
      [-2.4, 21, 0.4],
      [-2.8, 25, 0.4],
      [-2.2, 30, 0.4],
    ],
  ],
  gate: [5.4, 19.1],
  paths: [
    [
      [-47, -4, 3.4],
      [-35, 13, 1],
      [-14, 27, 1],
      [-7, 26, 0.9],
    ],
    [
      [38, 71, 8],
      [47, 72, 8],
    ],
    [
      [36, 64, 1.4],
      [30, 42, 1.1],
      [15, 24, 1],
    ],
  ],
  peaks: [
    [-3, -134, 13, 27, 0.8, 8],
    [18, -142, 10, 19, 0.4, 5],
    [-26, -148, 11, 13, 0.55, 5],
  ],
  ghosts: [
    [-24, 13, 17],
    [12, 13, 31],
    [-46, 14, 22],
    [36, 15, 24],
  ],
  hills: [
    [-34, -52, 17, 7],
    [34, -56, 16, 7],
    [18, -84, 16, 5],
    [-14, -88, 20, 4.5],
  ],
  stones: [
    [6.4, 27.6, 2.6, 1.5],
    [1.4, 28.6, 2.2, 1.1],
    [-9.6, 34, 1.4, 1],
    [2.6, 29.4, 0.7, 0.5],
    [11.6, 15, 1, 0.8],
  ],
  tree: {
    at: [12.6, 0.6, 40],
    high: 25,
    dir: [0.02, 1, 0],
    seed: 4,
    girth: 0.04,
    bloom: 0.55,
    limbs: [
      [6, [-1, 0.3, 0], 0.26],
      [7, [-1, 0.25, 0], 0.17],
    ],
  },
  pines: [
    [-19, -30, 9, 0.25, 5],
    [-23, -27, 7, -0.15, 6],
  ],
  mill: { at: [-6.2, 21.6], w: 4.2, d: 3.2, h: 2, turn: -0.35 },
  bridge: { from: [7.4, 15], to: [12.2, 21.4] },
  orchids: [
    [-9.4, 35, 2.4, 2],
    [-1, 32, 1.8, 6],
  ],
  crew: { botch: [6.2, 28.4, 6.3], fetch: [1.2, 29, 5.8, 1] },
  pavilion: { at: [-46, -4], turn: 0.56 },
  yard: { at: [33, 68], turn: 0 },
  ledge: [-19.4, 126, 6, 46],
  stops: [
    { u: 0.5, at: [-12, 16, 60], to: [-30, 7, 0], fov: 42 },
    { u: 1, at: [-19.5, 9, 38.5], to: [-46, 16, -4], fov: 46 },
    { u: 1.5, at: [2, 9, 46], to: [-2, 5, 4], fov: 40 },
    { u: 2, at: [6, 15, 60], to: [-1.6, 9.5, 20], fov: 44 },
    { u: 2.4, at: [6, 14, 70], to: [0, 6, 24], fov: 42 },
    { u: 3, at: [0, 30, 118], to: [-1, 1.5, 77], fov: 42 },
    { u: 3.5, at: [14, 14, 122], to: [20, 6, 66], fov: 40 },
    { u: 4, at: [33.4, 10.5, 113], to: [33.4, 13.8, 68], fov: 38 },
    { u: 4.5, at: [6, 34, 140], to: [8, 10, 40], fov: 42 },
    { u: 5, at: [-20, 62, 158], to: [0, 24, 2], fov: 46 },
  ],
  sun: [-26, 58, 7.4],
  hand: 0.6,
};

// talks: how many there are. A tall sheet is for a phone
export function valley(wide, talks) {
  const plan = wide ? WIDE : TALL;
  const land = new Land({ ...plan, eye: plan.eye.at[2] });
  const roll = dice(11);
  const far = plan.peaks.flatMap(([x, z, w, h, tint, kids]) =>
    pile({ x, y: 6, z, w, h, tint, shape: 'peak', fade: 0.8, deep: 0.7, ribs: 7, seed: roll() * 99 }, roll, {
      kids,
    }),
  );
  const lump = (o) => new Lump({ seed: roll() * 99, ...o });
  const ghosts = plan.ghosts.map(([x, w, h]) =>
    lump({ x, y: 6, z: -205, w, h, shape: 'peak', fade: 0.7, deep: 0.5, ribs: 5, tint: 0.9 }),
  );
  const hills = plan.hills.map(([x, z, w, h]) =>
    lump({
      x,
      y: land.base(0, z) - 4,
      z,
      w,
      h: h + 3,
      shape: 'hill',
      fade: 0.95,
      deep: 0.6,
      rough: 0.35,
      line: 0.009,
    }),
  );
  const stones = plan.stones.map(([x, z, w, h]) =>
    lump({
      x,
      y: land.base(x, z) - 0.4,
      z,
      w,
      h: h + 0.4,
      shape: 'stone',
      fade: 1.15,
      rough: 1.2,
      line: 0.034,
    }),
  );
  const ground = (x, z) => [x, land.y(x, z) + 0.05, z];

  // everything that keeps its place, drawn once, in heaps that can be left out when they are out of sight
  const sets = [];
  const heap = (paint, ...bodies) => {
    const pad = new Strokes(1024);
    const it = { pad, solids: bodies, ...paint(pad) };
    sets.push(it);
    return it;
  };
  heap((pad) => folds(far, pad, { pines: 1 }), solids(ghosts, 3), solids(far, 0));
  heap((pad) => folds(hills, pad, { axe: 0, fibre: 0, moss: 0.4, pines: 1.4 }), solids(hills, 1));
  const boulders = heap((pad) => folds(stones, pad, { moss: 1.4 }), solids(stones, 2));
  const [name, up, down] = [0, 1, 2].map(() => heap(() => {}).pad);
  land.draw({ name, up, down });
  const tree = heap((pad) => blossomTree(pad, plan.tree));
  heap((pad) => {
    for (const [x, z, high, lean, seed] of plan.pines) pine(pad, { at: ground(x, z), high, lean, seed });
    for (const [x, z, size, seed] of plan.orchids) orchid(pad, ground(x, z), size, seed);
  });
  const [built, inside] = [0, 1].map(() => ({ out: [], index: [] }));
  heap((pad) => {
    mill(pad, built, { ...plan.mill, at: ground(...plan.mill.at), seed: 4 });
    bridge(pad, built, {
      from: ground(...plan.bridge.from),
      to: ground(...plan.bridge.to),
      wide: 1.2,
      arch: 1,
    });
  }, built);
  const inn = heap(
    (pad) =>
      pavilion(pad, inside, {
        ...plan.pavilion,
        at: ground(...plan.pavilion.at),
        count: Math.min(6, Math.max(1, talks)),
        words: wide && talks < 5,
      }),
    inside,
  );
  // with so many talks that they stand in a list on the left, Botch comes over to Fetch's side
  if (wide && talks > 4) inn.sides[0] = inn.sides[0].map((v, i) => mix(v, inn.sides[1][i], 0.62));
  // on a phone the list is above them: they come nearer, and stand below it
  if (!wide && talks > 4) {
    const eye = plan.stops.find((s) => s.u === 1).at;
    inn.sides = inn.sides.map((p, k) => p.map((v, i) => (i < 3 ? mix(v, eye[i], k ? 0.25 : 0.3) : v)));
    inn.small = 0.7;
  }
  const yard = new Yard({ ...plan.yard, at: ground(...plan.yard.at), small: !wide });
  const shed = { out: [], index: [] };
  heap((pad) => void yard.build(pad, shed), shed);
  // a rock that is only there when the valley is seen from it
  const [lx, lz, lw, lh] = plan.ledge;
  const rock = lump({
    x: lx,
    y: land.base(lx, lz),
    z: lz,
    w: lw,
    h: lh,
    shape: 'loaf',
    fade: 0.8,
    ribs: 6,
    tint: 0.3,
    line: 0.02,
  });
  const ledge = heap((pad) => folds([rock], pad, { moss: 2 }), solids([rock], 0));
  const outlines = new Outlines([...far, ...hills, ...stones, rock]);
  // a boulder falls in two
  const cleave = (stone) => {
    for (const list of [stones, outlines.lumps]) list.splice(list.indexOf(stone), 1, ...halves(stone));
    boulders.solids[0] = solids(stones, 2);
    boulders.pad.clear();
    folds(stones, boulders.pad, { moss: 1.4 });
    return boulders;
  };
  const showLedge = (on) => (ledge.hidden = rock.hidden = !on);
  return { wide, plan, land, sets, tree, stones, ground, inn, yard, far, outlines, cleave, ledge, showLedge };
}
