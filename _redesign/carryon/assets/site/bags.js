/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is in every bag on the belt. Each function gives a list of { what, how it lies, how it is made }, round the middle of the bag, and says how much room it needs.
import words, { spelling, tilesFor } from './words.js';
import { mix } from './forge.js';
import { PAINT, name } from './pack.js';
import { cabin, strip, suitcase, tray } from './things/cases.js';
import { glasses, shirt, socks, trousers, umbrella, button } from './things/dress.js';
import { pencil } from './things/desk.js';
import { arm, dog, dogeyes, doghead, eyes, MEALS, NECK, robot, RUMP, SHOULDER, tail } from './things/duo.js';
import { clip, coin, duck, keys, musicbox } from './things/play.js';
import { book, notebook, pen, sharpener, tote } from './things/read.js';
import { trinkets } from './things/trinkets.js';
import {
  bomb,
  carton,
  clockwork,
  penguin,
  spark,
  streamer,
  tile,
  WICK,
  windkey,
  windup,
} from './things/studio.js';
import {
  clicker,
  disc,
  jar,
  microphone,
  mitten,
  sandal,
  scarf,
  sunglasses,
  sunhat,
  trainer,
  woolhat,
} from './things/trip.js';
import { apple, badge, laptop, loupe, magnifier, moth, satchel, stick } from './things/work.js';

const { PI, max, min } = Math;
const it = (what, how, build, more = {}) => ({ what, how, build, ...more });

// ---- the name
const [FIRST = '', LAST = ''] = (words.name || '').toUpperCase().split(' ');
const rows = (wide) =>
  wide
    ? [
        { letters: FIRST, y: 2.5, w: 2.62, h: 4.5, gap: 0.4 },
        { letters: LAST, y: -2.5, w: 3.7, h: 4.5, gap: 0.5, k: 1.12 },
      ]
    : [
        { letters: FIRST.slice(0, 3), y: 4.34, w: 2.38, h: 3.8, gap: 0.27, k: 0.93 },
        { letters: FIRST.slice(3), y: 0.3, w: 2.38, h: 3.8, gap: 0.27, k: 0.93 },
        { letters: LAST, y: -4.36, w: [2.2, 1.36, 1.62, 2.25], h: 3.8, gap: 0.17, k: 0.72 },
      ];
export const spelled = (wide) => name(rows(wide)).map((t) => ({ ...t, paint: PAINT[t.what] }));

export function first(wide) {
  const loose = wide
    ? [
        it('shirt', { x: -4.9, y: 0.6, z: -1.2, rz: 0.08 }, (f) => shirt(f, 7.4, 8.6)),
        it('trousers', { x: 4.7, y: -0.3, z: -1.2, rz: 0.06 }, (f) => trousers(f, 7.8, 8.8)),
        it('socks', { x: -8.55, y: -3.45, z: 0.6, rz: 1.9 }, (f) => socks(f, 0.6)),
        it('duck', { x: 8.62, y: -3.9, z: 0.3 }, (f) => duck(f, 0.62)),
        it('keys', { x: -8.6, y: -1.6, z: 0.5, rz: 0.5 }, (f) => keys(f, 0.7)),
        it('musicbox', { x: 8.7, y: -1.7, z: 0.5, rz: 1.35 }, (f) => musicbox(f, 0.55)),
        it('coin', { x: -3.5, y: -0.02, z: 1, rz: 0.2 }, (f) => coin(f, 0.2)),
        it('clip', { x: 3.1, y: 0, z: 1.2, rz: 1.2 }, (f) => clip(f, 0.7)),
        it('clip', { x: 0.2, y: -0.02, z: 1.2, rz: 1.8 }, (f) => clip(f, 0.7)),
        it('button', { x: 5.9, y: 0.02, z: 1 }, (f) => button(f, 0, 0, 0, 0.16)),
        it('crayon', { x: -6.6, y: -0.02, z: 1, rz: 1.7 }, (f) => pencil(f, 2.2, 0.1)),
        it('coin', { x: 7.6, y: 0, z: 1 }, (f) => coin(f, 0.24, 'brass')),
        it('coin', { x: 8.05, y: 0.12, z: 1.2 }, (f) => coin(f, 0.19)),
        it('glasses', { x: -8.55, y: -4.75, z: 0.9, rz: 0.12 }, (f) => glasses(f, 1.3)),
      ]
    : [
        it('shirt', { x: 0, y: 3.1, z: -1.2, rz: 0.05 }, (f) => shirt(f, 7.2, 7.6)),
        it('trousers', { x: 0.1, y: -3.4, z: -1.2 }, (f) => trousers(f, 7.2, 6.8)),
        it('crayon', { x: 0.3, y: -2.0, z: 1, rz: 1.6 }, (f) => pencil(f, 2.4, 0.09)),
        it('coin', { x: 2.5, y: -1.98, z: 1 }, (f) => coin(f, 0.17, 'brass')),
        it('clip', { x: -2.9, y: -1.98, z: 1.2, rz: 1.8 }, (f) => clip(f, 0.55)),
        it('coin', { x: -1.75, y: -2.02, z: 1 }, (f) => coin(f, 0.17)),
        it('button', { x: 3.1, y: -2.04, z: 1 }, (f) => button(f, 0, 0, 0, 0.13)),
      ];
  const box = wide
    ? it('case', {}, (f) => suitcase(f, 19.2, 11.4, 3.8))
    : it('case', { rz: PI / 2 }, (f) => suitcase(f, 14.3, 8.9, 3.8, { out: 1, tucked: true }));
  return { things: [box, ...name(rows(wide)), ...loose], room: wide ? [22.7, 13] : [9.7, 16.9] };
}

// ---- the bag for work
export const work = () => ({
  room: [14, 13],
  things: [
    it('laptop', { x: 0.9, y: 0.95, z: -0.2 }, laptop),
    it('satchel', { y: -0.4 }, satchel),
    it('badge', { x: -5.2, y: 1.5, z: 0.7, rz: 0.1 }, (f) => badge(f, 0.82)),
    it('stick', { x: -5.2, y: -1.3, z: 0.7, rz: -0.3 }, (f) => stick(f, 0.8)),
    it('loupe', { x: -4.4, y: -3.9, z: 1, rz: 1.1 }, (f) => loupe(f, 0.6)),
    it('glasses', { x: -1.7, y: -3.75, z: 1, rz: 0.16 }, (f) => glasses(f, 2.3)),
    it('pen', { x: 2.0, y: -3.5, z: 1, rz: 1.45 }, (f) => pen(f, 3.2)),
    it('apple', { x: 5.2, y: -3.3, z: 0.7, rz: 0.2 }, (f) => apple(f, 0.86)),
    it('moth', { x: 1.7, y: -0.2, z: 0.4, rz: 0.4 }, (f) => moth(f, 0.52)),
    it('glass', { x: 4.4, y: 2.6, z: 1.6 }, (f) => magnifier(f, 1.55)),
  ],
});

// ---- a cabin bag for every talk, packed for the weather there
const KITS = {
  sun: [
    it('sunhat', { x: 0.62, y: 1.2, z: 0.3 }, (f) => sunhat(f, 1.18)),
    it('sunglasses', { x: 0.7, y: -0.32, z: 0.4, rz: 0.12 }, (f) => sunglasses(f, 1.7)),
    it('sandal', { x: -1.42, y: -1.7, z: 0.2, rz: 0.1 }, (f) => sandal(f, 1.7)),
  ],
  rain: [
    it('umbrella', { x: 1.45, y: 0.55, z: 0.3, rz: -0.06 }, (f) => umbrella(f, 4.1, 0.62)),
    it('socks', { x: 0.45, y: 1.9, z: 0.3 }, (f) => socks(f, 0.46)),
    it('trainer', { x: 0.42, y: 0.42, z: 0.1, rz: 0.1 }, (f) => trainer(f, 2)),
  ],
  cold: [
    it('woolhat', { x: 0.66, y: 1.42, z: 0.3, rz: -0.1 }, (f) => woolhat(f, 0.98)),
    it('mitten', { x: 0.24, y: -0.2, z: 0.4, rz: 0.2 }, (f) => mitten(f, 0.56)),
    it('mitten', { x: 1.3, y: -0.16, z: 0.2, rz: -0.24, ry: PI }, (f) => mitten(f, 0.56)),
    it('scarf', { x: -1.2, y: -1.9, z: 0.2, rz: 1.5 }, (f) => scarf(f, 1.5, 1.2)),
  ],
  mild: [
    it('disc', { x: 0.7, y: 1.45, z: 0.3, rz: 0.4 }, (f) => disc(f, 1.0)),
    it('trainer', { x: 0.3, y: -0.3, z: 0.2, rz: 0.06 }, (f) => trainer(f, 1.9)),
    it('trainer', { x: 1.25, y: -0.36, z: 0.2, rz: -0.1, ry: PI }, (f) => trainer(f, 1.9)),
  ],
};
const WEATHER = { Amsterdam: 'rain', 'Los Angeles': 'sun', 'San Jose': 'mild' };
export const travel = (talk, i) => {
  const kit = WEATHER[talk.place] || ['mild', 'rain', 'sun', 'cold'][(i + (talk.place || '').length) % 4];
  return [
    it('cabin', { rz: PI / 2 }, cabin),
    it('microphone', { x: -1.18, y: 0.75, z: 0.5, rz: 0.1 }, (f) => microphone(f, 3.2)),
    it('clicker', { x: 0.12, y: -2.2, z: 0.5, rz: 1.4 }, (f) => clicker(f, 1.3)),
    it('jar', { x: 1.25, y: -1.95, z: 0.1, rz: -0.08 }, (f) =>
      jar(f, ['cold', 'rain', 'sun', 'mild'].indexOf(kit), 1.55),
    ),
    ...KITS[kit],
  ];
};

// ---- the studio: him, the two of them, and a box with the app being shown
export const TILE = 1.36;
export const crew = [
  {
    at: { x: -3.7, y: -4.35, s: 0.62 },
    things: [
      it('dog', {}, dog),
      it('head', { x: NECK[0], y: NECK[1] }, doghead),
      it('look', { x: NECK[0], y: NECK[1] }, dogeyes),
      it('glad', { x: NECK[0], y: NECK[1] }, (f) => dogeyes(f, 'glad')),
      it('tail', { x: RUMP[0], y: RUMP[1] }, tail),
      ...MEALS.map(([what, how, build]) => it(what, how, build, { eaten: true })),
    ],
    who: 'dog',
  },
  {
    at: { x: 3.9, y: -4.75, s: 0.62 },
    things: [
      it('robot', {}, robot),
      it('arm', { x: SHOULDER[0], y: SHOULDER[1] }, arm),
      it('look', {}, eyes),
      it('glad', {}, (f) => eyes(f, 'glad')),
    ],
    who: 'robot',
  },
  {
    at: { x: 0.35, y: -4.85, s: 0.78 },
    things: [it('bomb', {}, bomb), it('spark', { x: WICK.at(-1)[0], y: WICK.at(-1)[1], z: 0.1 }, spark)],
    who: 'bomb',
  },
];
// Identical workings share a single set of buffers, including the wheels, coil and teeth.
const share = (piece) => () => ({ ...piece, of: piece });
const trayBox = share(it('carton', { y: 2.6 }, (f) => carton(f, 12.4, 6.6, 3.2))),
  gears = share(it('clockwork', { y: 2.9 }, (f) => clockwork(f, 4.6), { drives: true })),
  key = share(
    it('windkey', { x: 3.7, y: 3.3, z: -0.4, rz: -PI / 2 }, (f) => windkey(f, 1.15), { drives: true }),
  ),
  lead = share(it('pencil', { x: -4.9, y: 2.6, z: 0.4, rz: 0.1 }, (f) => pencil(f, 3.6, 0.13)));
export const box = (app) => {
  const out = [trayBox()],
    tiles = tilesFor(app);
  if (tiles.length) {
    const n0 = spelling(app).before.length;
    tiles.forEach((t) =>
      out.push(
        it('tile', { y: 0.72, z: 0.2 }, (f) => tile(f, t.letter, TILE), { tile: t, n0, n1: tiles.length }),
      ),
    );
    if (app.guest === 'fizz') out.push(it('penguin', { x: 0, y: 3.62, z: 0.2 }, (f) => penguin(f, 1.5)));
    for (const [x, y, a] of [
      [-3.9, 3.5, 0.7],
      [3.9, 3.6, -0.6],
      [-2.4, 4.6, 1.9],
      [2.5, 2.7, 2.4],
    ])
      out.push(it('streamer', { x, y, z: -0.4, rz: a }, (f) => streamer(f, 2.4, 0.42)));
  } else
    out.push(
      it('windup', { y: 2.9 }, (f) => windup(f, app, 4.6), { drives: true }),
      gears(),
      key(),
      lead(),
      ...trinkets(app.motion),
    );
  return out;
};

// ---- the bag of reading
export const reading = (titles) => {
  const n = max(1, titles.length),
    w = min(1.62, max(1.05, 9 / n - 0.14)),
    all = n * (w + 0.16),
    few = n < 4,
    left = few ? -5 : -all / 2 - 0.55;
  const things = [it('tote', { y: -0.9 }, (f) => tote(f, 12.4, 9.6))];
  titles.forEach((title, i) =>
    things.push(
      it(
        'book',
        {
          x: left + w / 2 + i * (w + 0.16),
          y: -1.5 + (i % 2 ? 0.16 : 0),
          z: 0,
          rz: i === n - 1 ? -0.035 : 0,
        },
        (f) => book(f, title, i, { w, h: 7.5 - ((i * 7) % 4) * 0.28, d: 4.4 }),
        { book: i },
      ),
    ),
  );
  const x = left + all + 0.5;
  if (few)
    things.push(
      it('notebook', { x: min(3.1, x + 2.6), y: -1.6, z: -0.6, rz: -0.05 }, (f) => notebook(f, 4.6, 6.6)),
    );
  things.push(
    it('pen', { x: few ? 5.5 : x + 0.05, y: -1.0, z: 0.9, rz: 0.06 }, (f) => pen(f, 4.2)),
    it('pencil', { x: few ? 5.9 : x + 0.62, y: -1.9, z: 0.6, rz: -0.05 }, (f) => pencil(f, 4.4, 0.14)),
    it('sharpener', { x: few ? 5.4 : x + 0.35, y: -4.7, z: 0.6, rz: 0.3 }, (f) => sharpener(f, 0.7)),
  );
  return { room: [13, 13], things };
};

// ---- and out into the light
export const TRAY = { wide: [19.2, 11.4], tall: [9.2, 14.4] };
export const last = (wide) => {
  const [w, h] = wide ? TRAY.wide : TRAY.tall;
  return {
    room: wide ? [19.6, 17.9] : [10, 20.8],
    things: [it('tray', { z: -1.1 }, (f) => tray(f, w, h, 1.25)), ...spelled(wide)],
  };
};
export const strips = (long) => {
  const n = Math.ceil(long / 1.24);
  return Array.from({ length: n }, (_, i) =>
    it(
      'strip',
      { y: mix(-long / 2, long / 2, (i + 0.5) / n), z: 0 },
      (f) => strip(f, 2.3 + 0.35 * Math.sin(i * 1.9), 1.12, i),
      { sway: i },
    ),
  );
};
