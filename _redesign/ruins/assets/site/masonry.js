/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every stone in the city, lot by lot. Carving them all takes a phone several seconds, so it is done once, by _src/quarry.mjs,
// and kept in baked/. This runs in a visitor's browser only when that file is missing or was cut for another name.
import { rng, TAU } from './kit/shape.js';
import { V, at, ball, pipe } from './kit/geo.js';
import { Bag, pack } from './bag.js';
import { rubble, column } from './shapes.js';
import { edges } from './font.js';
import { gate, said } from './gate.js';
import { KINDS } from './city.js';
import { road, wires, bridge, hall, court, works, terrace } from './places.js';
import { cage, ring } from './cage.js';
import { RINGS } from './star.js';
import { GATE, land } from './place.js';
import { tiles } from './speller.js';

const PI = Math.PI;
export const FAR = ['frame', 'gothic', 'deco', 'haus', 'mud', 'stave', 'cool'];

/* fallen things in the square */
function square(bag) {
  bag.in(-19, land(-19, 222) - 0.1, 222, 0.4).put('pale', column('lotus', 9, 0.95));
  bag.in(-13, 0.35, 231, 2.5, 1, 0, PI / 2 - 0.05).put('pale', column('stack', 9, 0.9));
  bag.in(17, 0.3, 226, 0.5, 1, 0, PI / 2 - 0.08).put('pale', column('twist', 9, 0.95));
  bag.in(24, 0, 214, 0.5, 0.8).put('pale', column('doric', 7, 1.1));
  bag
    .in(0, 0, 0)
    .put(
      'sand',
      rubble(60, [26, 9], [0.5, 2.2], 3, [30, 205]),
      rubble(26, [10, 5], [0.4, 1.3], 5, [-28, 206]),
    );
  bag.put('gold', at(ball(1.3, 20, 14), 11, 0.4, 222));
}
// what grew over the edge of the pool in the library
const claws = (bag) =>
  bag.in(38, 1.5, 92).put(
    'bark',
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * TAU + 0.3,
        p = [
          V(Math.cos(a) * 0.3, 1.4, Math.sin(a) * 0.3),
          V(Math.cos(a) * 1.5, 0.5, Math.sin(a) * 1.5),
          V(Math.cos(a + 0.2) * 3.1, 0.15, Math.sin(a + 0.2) * 3.1),
          V(Math.cos(a + 0.3) * 3.75, -0.5, Math.sin(a + 0.3) * 3.75),
          V(Math.cos(a + 0.35) * 4, -1.8, Math.sin(a + 0.35) * 4),
        ];
      return pipe(p, (t) => 0.42 * (1 - t * 0.6), 7, 14);
    }),
  );

/* two loads. The first picture needs only the first one: the gate, the star's cage and the houses on the plain */
const LOADS = {
  gate() {
    const r = rng(5);
    return [
      ...['front', 'storeys', 'tower', 'fallen'].map((name, i) => [
        name,
        (bag) => gate[i](bag.in(0, 0, GATE), r),
      ]),
      ['square', square],
      ['cage', cage],
      ...RINGS.map((o, i) => ['ring' + i, (bag) => ring(bag, o)]),
      ...FAR.map((kind) => [
        'far ' + kind,
        (bag) => {
          KINDS[kind](bag, { r: rng(kind.length * 7) });
        },
      ]),
    ];
  },
  street() {
    const r = rng(8),
      house =
        (kind, ...where) =>
        (bag) => {
          KINDS[kind](bag.in(...where), { r, lod: 1 });
        };
    return [
      [
        'road',
        (bag, extra) => {
          road(bag, r);
          extra.lamps = wires(bag, r, [
            [156, 15],
            [142, 16],
            [104, 14.5],
            [88, 14],
            [74, 14.5],
          ]);
          bridge(bag.in(0, 0, 138), r);
        },
      ],
      ['frame', house('frame', -27, 0, 160, PI / 2)],
      ['gothic', house('gothic', 28, 0, 161, -PI / 2)],
      ['hall', (bag) => hall(bag.in(-19, 0, 117.5, PI / 2), r)],
      ['deco', house('deco', 29, 0, 131, -PI / 2)],
      ['haus', house('haus', -26, 0, 87, PI / 2)],
      ['court', (bag) => court(bag.in(38, 0, 92, PI), r)],
      ['mud', house('mud', 27, 0, 60, -PI / 2)],
      ['claws', claws],
      ['works', (bag) => works(bag.in(-30, 0, 55, PI / 2), r)],
      ['terrace', (bag) => terrace(bag.in(-44, 45, -64, 0.46), r)],
    ];
  },
};
// one load, cut one lot after the other: { name: [{ m: which stone, g: the shape, close, plain }] } and what else the city has to know
export function* carve(load) {
  const lots = {},
    extra = {};
  for (const [name, cut] of LOADS[load]()) {
    const bag = new Bag();
    cut(bag, extra);
    lots[name] = Object.entries(bag.lists).map(([m, list]) => {
      const [g, close, plain] = pack(list);
      return { m, g, close, plain };
    });
    yield name;
  }
  if (load === 'gate') extra.said = said.join(' ');
  else
    extra.edges = [...new Set(tiles.map(({ letter }) => letter))].flatMap((c) => [
      [c, {}, edges(c)],
      [c, { grow: 0.8 }, edges(c, { grow: 0.8 })],
    ]);
  return { lots, extra };
}
