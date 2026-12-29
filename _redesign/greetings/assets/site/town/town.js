/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town, put together once. Everything that stands on the ground is told where, and stands on it.
import * as T from '../kit/three.min.js';
import { rng, TAU } from '../kit/shape.js';
import { at, join, mesh, Many, V } from '../kit/geo.js';
import { PostcardDetail } from './compact.js';
import { whole } from '../kit/detail.js';
import { INK, gouache } from '../paint.js';
import { height, land, PADS, road, shore, woods } from './land.js';
import { bandstand, church, house, lamp, parasol, shop, towel } from './build.js';
import { canoe, lighthouse, pier, sailboat } from './shore.js';
import {
  basket,
  bench,
  block,
  car,
  carShade,
  diner,
  drivein,
  motel,
  motelSign,
  telescope,
  wall,
} from './things.js';
import { FLEET, HOMES, ISLE, LANES, PARKED, SCOPE, SHOPS } from './plan.js';
import { person } from './folk.js';

const HALF = Math.PI / 2,
  WALLS = [INK.mint, INK.cream, INK.rose, INK.butter, INK.sky, INK.brick, INK.sand],
  CLOTHS = [INK.coral, INK.teal, INK.butter, INK.leaf];

export function town() {
  const { group, pool, floor } = land(),
    paintbox = gouache(),
    both = gouache({ side: T.DoubleSide }),
    clear = [
      [...PADS.lookout.slice(0, 2), 24],
      [...PADS.bandstand.slice(0, 2), 24],
      [...PADS.drivein.slice(0, 2), 44],
      [...PADS.motel.slice(0, 2), 26],
      [...PADS.church.slice(0, 2), 15],
      [-14, -101, 11],
      [-12, -90, 10],
    ],
    r = rng(3),
    out = {
      group,
      pool,
      floor,
      detail: new PostcardDetail(),
      people: [],
      tick: [],
      places: {},
      clear,
      paintbox,
      both,
      r,
    };
  // a crowd of pieces at one place on the ground becomes one mesh
  const put = (name, pieces, x, z, turn = 0, up = 0, mat = paintbox) => {
    const m = out.detail.add(mesh(whole(pieces), mat));
    m.position.set(x, height(x, z) + up, z);
    m.rotation.y = turn;
    m.name = name;
    group.add(m);
    return m;
  };
  const stand = (spec, x, z, turn = 0, up = 0) => {
    const p = person(spec, x, height(x, z) + up, z, turn);
    group.add(p);
    p.children.forEach((m) => out.detail.add(m));
    out.people.push(p);
    return p;
  };
  out.put = put;
  out.stand = stand;
  const onRoad = streets(out);
  mainStreet(out);
  homes(out);
  landmarks(out);
  lookout(out);
  cars(out);
  boats(out);
  beach(out);

  const [lx, lz, , ly] = PADS.lookout;
  const trees = woods(clear, onRoad, [
    [lx - 3.2, lz - 20, 1.05, ly + 1.9],
    [lx - 9.5, lz - 15, 1.5, ly + 5.5],
    [lx + 14, lz - 17, 1.5, ly + 4.6],
  ]);
  group.add(trees.group);
  out.see = trees.see;
  return out;
}

// gives back whether a place is on one of them
function streets({ group, both }) {
  const streets = mesh(join(LANES.map((l, i) => road(l, i ? 6.4 : 11, { line: i < 2 }))), both, {
    cast: false,
  });
  group.add(streets);
  const path = mesh(
    join([
      road(
        [
          [30, 170],
          [20, 158],
          [8, 151],
        ],
        4,
        { ink: INK.sand },
      ),
      road(
        [
          [-150, 60],
          [-136, 70],
          [-122, 76],
        ],
        2.6,
        { ink: INK.sand },
      ),
    ]),
    both,
    { cast: false },
  );
  group.add(path);
  const lines = LANES.flatMap((l) =>
      new T.CatmullRomCurve3(
        l.map(([a, b]) => V(a, 0, b)),
        false,
        'centripetal',
      ).getSpacedPoints(150),
    ),
    cells = new Set(
      lines.flatMap((p) =>
        [-1, 0, 1].flatMap((i) =>
          [-1, 0, 1].map((j) => `${Math.round(p.x / 5) + i},${Math.round(p.z / 5) + j}`),
        ),
      ),
    );
  return (x, z) => cells.has(`${Math.round(x / 5)},${Math.round(z / 5)}`);
}

// down to the water
function mainStreet({ group, put, clear, paintbox }) {
  for (let i = 0; i < 14; i++) {
    const south = i % 2,
      x = -163 - Math.floor(i / 2) * 9.6 - (south ? 1 : 0),
      w = 9.2,
      wallInk = WALLS[(i * 3) % 7];
    const pieces = shop({
      w,
      h: 7 + ((i * 5) % 4) * 0.8,
      wall: wallInk,
      band: CLOTHS[(i + 1) % 4],
      cloth: CLOTHS[i % 4],
      name: SHOPS[i],
      kind: wallInk === INK.brick ? 3 : i % 3 === 0 ? 1 : 0,
    });
    put('shop', pieces, x, south ? 22 : -6, south ? Math.PI : 0);
    clear.push([x, south ? 22 : -6, 9]);
  }
  const kerb = (z) => at(new T.BoxGeometry(74, 0.3, 3.4), -194, 0, z);
  const kerbs = mesh(join([kerb(-0.2 + 0.4), kerb(15.9)].map((g) => paintKerb(g))), paintbox);
  kerbs.position.y = height(-190, 8) + 0.02;
  group.add(kerbs);
  for (let i = 0; i < 8; i++) for (const z of [2.6, 13.5]) put('lamp', lamp(), -160 - i * 10, z);
}

// where people live
function homes({ put, clear }) {
  const roofs = [INK.brick, INK.teal, INK.coral, INK.slate, INK.plum];
  HOMES.forEach(([x, z, turn], i) => {
    put(
      'house',
      house({
        w: 7.4 + (i % 3),
        d: 6.6 + (i % 2),
        floors: 1 + (i % 5 < 2 ? 1 : 0),
        wall: WALLS[(i * 2 + 1) % 5],
        roof: roofs[i % 5],
        trim: CLOTHS[(i + 1) % 4],
      }),
      x,
      z,
      turn,
    );
    clear.push([x, z, 9]);
  });
}

// the big ones
function landmarks({ put, clear }) {
  put('church', church(), PADS.church[0], PADS.church[1]);
  put('pier', pier(), -140, 8, 0.12, -height(-140, 8));
  put('light', lighthouse(), ...ISLE, 0.3, 1.2 - height(...ISLE));
  put('isle', isle(), ...ISLE, 0, -height(...ISLE));

  put('bandstand', bandstand(), PADS.bandstand[0], PADS.bandstand[1], 0.35);
  put('diner', diner(), -208, 50.5, 0.12);
  clear.push([-206, 54, 16]);
  put('drivein', drivein(), PADS.drivein[0], PADS.drivein[1] - 24, 0);
  put('motel', motel(), PADS.motel[0], PADS.motel[1] - 5, 0);
  put('sign', motelSign(), PADS.motel[0] + 9.5, PADS.motel[1] + 9, -0.3);
}

// the hill in the south: a wall, a bench, and the telescope
function lookout({ group, put, paintbox, places, detail }) {
  const [lx, lz, , ly] = PADS.lookout,
    q = rng(8);
  const terrace = detail.add(mesh(whole(wall(lx, lz, 9.6, -1.5, 1.5, 0, q)), paintbox));
  terrace.position.y = ly;
  group.add(terrace);
  const scope = telescope();
  places.scope = new T.Group();
  places.scope.position.set(SCOPE[0], ly + SCOPE[1], SCOPE[2]);
  places.scope.scale.setScalar(SCOPE[3]);
  put('step', block(SCOPE[1], q), SCOPE[0], SCOPE[2]);
  places.eyes = detail.add(mesh(whole(scope.top), paintbox));
  places.eyes.position.y = 1.36;
  places.scope.add(detail.add(mesh(whole(scope.post), paintbox)), places.eyes);
  group.add(places.scope);
  put('bench', bench(), lx - 5.4, lz - 4.6, Math.PI + 0.35);
  put('basket', basket(), lx - 3.6, lz - 3.6, 0.5);
}

// a few shapes, many times
function cars({ group, paintbox, r, detail }) {
  const inks = [INK.coral, INK.mint, INK.butter, INK.teal, INK.rose, INK.sky, INK.navy],
    cars = inks.map((c, i) => whole(car(c, i % 3 === 2 ? INK.coral : INK.cream))),
    dark = whole(carShade()),
    park = (x, z, turn, k) => {
      const m = detail.add(mesh(cars[k % 7], paintbox), { dark });
      m.position.set(x, height(x, z) + 0.1, z);
      m.rotation.y = turn;
      group.add(m);
    };
  for (let i = 0; i < 9; i++) {
    if (i !== 4) park(-162 - i * 8, 4.4, HALF + 0.62, i);
    if (i !== 2 && i !== 6) park(-159 - i * 8, 11.8, -HALF - 0.62, i + 3);
  }
  park(-206, 7.1, 0, 0);
  park(-184, 9.4, Math.PI, 2);
  for (const [x, z, t, k] of PARKED) park(x, z, t, k);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 7; i++)
      if ((i * 7 + j * 3) % 5)
        park(
          PADS.drivein[0] - 19 + i * 6.3 + (j % 2) * 2,
          PADS.drivein[1] - 8 + j * 9,
          HALF + (r() - 0.5) * 0.1,
          i * 3 + j,
        );
  for (const [i, k] of [
    [0, 3],
    [1, 0],
    [3, 5],
    [4, 1],
  ])
    park(PADS.motel[0] - 12 + i * 5.6, PADS.motel[1] + 6, HALF, k);
}

// and the wind in their sails
function boats({ group, both, tick, detail }) {
  const kinds = [
      sailboat(INK.coral),
      sailboat(INK.teal, INK.rose),
      sailboat(INK.cream, INK.mint),
      canoe(),
    ].map(whole),
    fleet = FLEET.map(([x, z, a, k]) => {
      const m = detail.add(mesh(kinds[k], both));
      m.scale.setScalar(k === 3 ? 1 : 1.35);
      group.add(m);
      return { m, x, z, a };
    });
  const sail = (t) => {
    for (const { m, x, z, a } of fleet) {
      m.position.set(
        x + Math.cos(a) * Math.sin(t * 0.05 + x) * 3,
        Math.sin(t * 1.1 + z) * 0.05 - 0.1,
        z - Math.sin(a) * Math.sin(t * 0.05 + x) * 3,
      );
      m.rotation.set(Math.sin(t * 0.9 + x) * 0.05, a, 0);
    }
  };
  sail(0);
  tick.push(sail);
}

// parasols and towels, wherever there is sand
function beach({ group, both, paintbox, clear, r }) {
  const shades = [
      new Many(join(parasol()), both, 14),
      new Many(join(parasol(INK.teal)), both, 14),
      new Many(join(parasol(INK.butter, INK.coral)), both, 14),
    ],
    towels = new Many(join(towel(INK.coral, INK.cream)), paintbox, 20);
  let n = 0;
  for (let i = 0; i < 400 && n < 24; i++) {
    const a = -0.05 + r() * 0.5,
      d = 118 + r() * 34,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d * 0.75,
      s = shore(x, z);
    if (s < 0.012 || s > 0.06) continue;
    n++;
    shades[n % 3].put(x, height(x, z) - 0.1, z, 0.12, r() * 6, 0.1, 1.15);
    towels.put(x + 1.2, height(x + 1.2, z + 0.5) + 0.03, z + 0.5, 0, r() * 6);
  }
  [...shades, towels].forEach((s) => group.add(s.done().mesh));
  clear.push([140, 20, 14]);
}

const paintKerb = (g) => {
  const n = g.attributes.position.count;
  g.setAttribute(
    'color',
    new T.BufferAttribute(
      new Float32Array(n * 3).map((_, i) => [0.95, 0.89, 0.81][i % 3]),
      3,
    ),
  );
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(n * 3), 3));
  return g;
};
function isle() {
  const r = rng(4),
    out = [];
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 9;
    const g = new T.IcosahedronGeometry(1.4 + r() * 1.5, 1);
    at(g, Math.cos(a) * d * 1.3, -0.3 + (9 - d) * 0.09, Math.sin(a) * d, r() * 3, r() * 3, 0, [1.3, 0.62, 1]);
    const n = g.attributes.position.count,
      c = new T.Color(['#d9cbbd', '#c9b3a6', '#a9b9ad', '#b9a5a5'][(r() * 4) | 0]);
    g.setAttribute(
      'color',
      new T.BufferAttribute(
        new Float32Array(n * 3).map((_, k) => [c.r, c.g, c.b][k % 3]),
        3,
      ),
    );
    g.setAttribute(
      'aM',
      new T.BufferAttribute(
        new Float32Array(n * 3).map((_, k) => (k % 3 ? 0 : 0.4)),
        3,
      ),
    );
    out.push(g);
  }
  return out;
}
