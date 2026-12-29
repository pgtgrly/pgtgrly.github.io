/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six sides on one sheet, each with its own inks and its own picture. A side is laid out when the window is measured, and
// built when somebody first looks at it.
import * as cut from './cut.js';
import * as burin from './burin.js';
import * as sheet from './sheet.js';
import * as P from './plates.js';
import { Front } from './front.js';
import { Studio } from './studio.js';
import { Light } from './light.js';
import { Dark } from './dark.js';
import { Tiny } from './tiny.js';
import { Last } from './last.js';
import { wheelsFor } from './machine.js';
import { note } from './note.js';
import { say } from './sound.js';

export const SIDES = [
  {
    make: Front,
    plan: P.front,
    k: ['#0d2a24', '#b8391d', '#0d5a4a'],
    iris: ['#14806a', '#c48a18', '#c4381f'],
    dir: [0.8, 0.12],
    field: 0.66,
  },
  {
    make: Studio,
    plan: P.studio,
    k: ['#10172c', '#ff5a1f', '#1c7cc4'],
    k1b: '#eda90e',
    k2b: '#0f7f78',
    iris: ['#2f94c9', '#e0a41c', '#e8531d'],
    dir: [0.1, 0.95],
    field: 0.62,
  },
  {
    make: Light,
    plan: P.light,
    k: ['#2a1c16', '#b4570f', '#6b5a2c'],
    iris: ['#5e7f8c', '#a68a3c', '#8c5a3c'],
    dir: [0.5, 0.6],
    field: 0.5,
  },
  {
    make: Dark,
    plan: P.dark,
    k: ['#d8dcc4', '#ecd2c2', '#cfdce2'],
    iris: ['#3d5f80', '#5d7f8a', '#7a6f58'],
    dir: [0.6, 0.4],
    field: 0.6,
  },
  {
    make: Tiny,
    plan: P.tiny,
    k: ['#1c2415', '#8a5a12', '#3b6b2a'],
    iris: ['#2c7a3c', '#7d8a1c', '#a8641c'],
    dir: [0.7, 0.5],
    field: 0.6,
  },
  {
    make: Last,
    plan: P.last,
    k: ['#2a1118', '#c0651a', '#7a1f3a'],
    iris: ['#9c2438', '#c4701c', '#2f7f78'],
    dir: [0.7, -0.4],
    field: 0.6,
  },
];
export const cx = {
  cut: burin.make(),
  ...sheet.make(),
  nz: cut.cotton(),
  hair: cut.hairs(),
  tiles: null, // the letters on the wheels, once the typeface is here
  cols: 1,
  name: null,
  far: 2000,
};

export const lay = (s, n) => {
  const a = note.ledger
      ? Math.min(note.NW, note.NH * 0.864)
      : note.tiny
        ? Math.min(note.NW, note.NH * (note.NW < 560 ? 0.47 : 0.53))
        : note.NW,
    p = s.plan(a, note.NH, note.tiny, n, wheelsFor(), note.ledger, note.pressRoom);
  if (note.ledger) p.quiet = [];
  if (a < note.NW) {
    p.quiet.forEach((q) => (q[2] *= note.NW / a));
    if (p.thread) p.thread -= (note.NW - a) / 2;
  }
  return p;
}; // on a tablet the picture keeps a phone's proportions
export function plans() {
  for (const s of SIDES) {
    s.live?.free();
    s.live = null;
    s.p = null;
  }
  note.stale = -1;
}
// Only the face being read needs its metal plates. A stopped reader
// owns no more GL buffers than the sides actually turned so far.
function prepare(s, i) {
  const p = (s.p = lay(s, note.seed + i * 31));
  p.sets ||= [p.lace, ...[1, 2, 3].map((n) => lay(s, note.seed + i * 31 + n * 101).lace)];
  if (i === 3) p.words = note.copyTop;
  if (i === 0) cx.name = cut.title(p.lines, p.width, p.cap, p.lead, 40, note.tiny ? 2.4 : 1.6, cx.name?.tex);
}
export const live = (i) => {
  const s = SIDES[i];
  if (!s.live) {
    if (!s.p) prepare(s, i);
    s.live = new s.make(cx, s.p, say, note.NW, note.NH, note.tiny);
    s.live.set ??= 0;
    s.live.step(note.t, 0, {});
  }
  return s.live;
};
