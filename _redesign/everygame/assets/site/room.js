/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the room, as boxes: walls, kerbs, the name on its ropes, a television, a bench. Every age with real depth builds its picture from this list.
//   { at: [x, y, z], half: [x, y, z], stuff, skip: sides nobody can see }
import { BAT, KERB, TELLY } from './place.js';
import { HANDLE } from './figure.js';

// numbers for what things are made of, for the shaders. Those of the people start at 40: see STUFF in figure.js
export const STUFFS = [
  'floor',
  'wall',
  'step',
  'trim',
  'kerb',
  'telly',
  'glass',
  'knobs',
  'bench',
  'bat',
  'grip',
];
export const MADE = {
  ...Object.fromEntries(STUFFS.map((name, i) => [name, i])),
  letter: 20,
  rope: 21,
  cloth: 22,
  mug: 23,
  ball: 30,
  people: 40,
  lawn: 60,
  crown: 61,
  blade: 62,
};
export const DEEP = 0.34; // how thick the back wall is
export const BENCH = { back: 0.62, high: 0.36, long: 0.62 };

export function furnish(view) {
  const { X, Z, wall, gaps, name, high: HIGH } = view;
  const list = [];
  const add = (stuff, at, half, skip = '') => (list.push({ stuff, at, half, skip }), list[list.length - 1]);
  const front = Z + 2.6;
  const mid = (wall.back + front) / 2;

  add('floor', [0, -0.1, mid - 0.1], [wall.side + 0.4, 0.1, (front - wall.back) / 2 + 0.3], 'dlrfb');
  // the back wall: what is left between the openings
  let from = -wall.side - 0.3;
  for (const gap of [...gaps, null]) {
    const to = gap ? gap.x - gap.w / 2 : wall.side + 0.3;
    add(
      'wall',
      [(from + to) / 2, HIGH / 2, wall.back - DEEP / 2],
      [(to - from) / 2, HIGH / 2, DEEP / 2],
      'dub',
    );
    if (gap) {
      add(
        'wall',
        [gap.x, (HIGH + gap.h) / 2, wall.back - DEEP / 2],
        [gap.w / 2, (HIGH - gap.h) / 2, DEEP / 2],
        'ulrb',
      );
      add('step', [gap.x, 0.03, wall.back - DEEP / 2], [gap.w / 2, 0.03, DEEP / 2 + 0.05], 'dlrb');
      from = gap.x + gap.w / 2;
    }
  }
  for (const s of [-1, 1])
    add(
      'wall',
      [s * (wall.side + 0.15), HIGH / 2, mid],
      [0.15, HIGH / 2, (front - wall.back) / 2],
      s < 0 ? 'dulfb' : 'durfb',
    );
  for (const s of [-1, 1])
    add(
      'trim',
      [s * (wall.side - 0.02), 0.07, mid],
      [0.02, 0.07, (front - wall.back) / 2],
      s < 0 ? 'dlfb' : 'drfb',
    );
  // the kerbs the ball bounces off
  for (const s of [-1, 1])
    add('kerb', [0, KERB.tall / 2, s * (Z + KERB.wide / 2)], [X + 0.3, KERB.tall / 2, KERB.wide / 2], 'd');
  // the television
  const back = -Z - TELLY.back;
  const [w, h, d] = [TELLY.w / 2, TELLY.h / 2, TELLY.d / 2];
  add('telly', [TELLY.x, h + 0.05, back], [w, h, d], 'b');
  add('glass', [TELLY.x - w * 0.2, h + 0.06, back + d + 0.004], [w * 0.7, h * 0.76, 0.004], 'blrud');
  add('knobs', [TELLY.x + w * 0.76, h + 0.06, back + d + 0.004], [w * 0.17, h * 0.76, 0.006], 'b');
  for (const s of [-1, 1]) add('telly', [TELLY.x + s * w * 0.75, 0.025, back], [0.03, 0.025, d * 0.8], 'ub');
  // a bench, and on it a mug that somebody will want later
  const [bx, bz] = [X * 0.6, -Z - BENCH.back];
  add('bench', [bx, BENCH.high, bz], [BENCH.long, 0.025, 0.15]);
  for (const s of [-1, 1])
    add(
      'bench',
      [bx + s * (BENCH.long - 0.12), BENCH.high / 2 - 0.012, bz],
      [0.03, BENCH.high / 2 - 0.013, 0.12],
      'ud',
    );

  // the name: every stroke that runs across is one block, and so is every piece of an upright
  const letters = name.letters.map(() => []);
  const deep = Math.min(name.w * 0.75, 0.13);
  const put = (i, c0, c1, r0, r1) =>
    letters[i].push({
      stuff: 'letter',
      i,
      at: [name.left + ((c0 + c1) / 2) * name.w, name.y1 - ((r0 + r1) / 2) * name.h, name.z],
      half: [((c1 - c0) / 2) * name.w, ((r1 - r0) / 2) * name.h, deep],
      skip: 'b',
    });
  name.letters.forEach((l, i) => {
    const top = l.line * 7;
    const taken = l.rows.map((r) => [...r].map((c) => c !== '#'));
    l.rows.forEach((row, r) => {
      for (const m of row.matchAll(/#{2,}/g)) {
        put(i, l.col + m.index, l.col + m.index + m[0].length, top + r, top + r + 1);
        for (let k = 0; k < m[0].length; k++) taken[r][m.index + k] = true;
      }
    });
    for (let c = 0; c < 5; c++)
      for (let r = 0; r < 6; r++) {
        if (taken[r][c]) continue;
        const start = r;
        while (r + 1 < 6 && !taken[r + 1][c]) r++;
        put(i, l.col + c, l.col + c + 1, top + start, top + r + 1);
      }
  });
  // two ropes to a letter, out of the picture at the top
  const ropes = name.letters.map((l) => {
    const top = l.rows[0];
    const ends = [top.indexOf('#'), top.lastIndexOf('#')];
    return ends.map((c) => [name.left + (l.col + c + 0.5) * name.w, name.y1 - l.line * 7 * name.h]);
  });
  return { list, letters, ropes, mug: [bx - 0.22, BENCH.high + 0.025, bz + 0.01] };
}

// a bat, around its own place on the floor: a beam on two little wheels, and a handle to push it with
export const bat = (side) => [
  { stuff: 'bat', at: [0, 0.03 + BAT.tall / 2, 0], half: [BAT.thick, BAT.tall / 2 - 0.03, BAT.half] },
  { stuff: 'grip', at: [side * HANDLE.back, HANDLE.high, 0], half: [0.018, 0.018, HANDLE.half] },
  {
    stuff: 'grip',
    at: [side * (HANDLE.back / 2 + 0.05), 0.35, HANDLE.half - 0.02],
    half: [HANDLE.back / 2 - 0.03, 0.014, 0.014],
  },
  {
    stuff: 'grip',
    at: [side * (HANDLE.back / 2 + 0.05), 0.35, -HANDLE.half + 0.02],
    half: [HANDLE.back / 2 - 0.03, 0.014, 0.014],
  },
];

// how far each letter swings on its ropes just now, in metres to the side and as an angle
export const sway = (i, t, wind = 1) =>
  Math.sin(t * 0.9 + i * 1.7) * 0.012 * wind + Math.sin(t * 1.7 + i * 0.9) * 0.006 * wind;
