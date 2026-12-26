/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot dog, in parts: head, body, four legs, a wire for a tail.
import { P } from '../art/paints.js';

const KEY = {
  a: [P.lamp, 7],
  b: [P.tile, 5],
  c: [P.metal, 1],
  d: [P.cream, 6.6],
  e: [P.glow, 4],
  f: [P.teal, 2],
  g: [P.tile, 6],
  h: [P.metal, 6],
  i: [P.teal, 4],
  j: [P.teal, 3],
  k: [P.ink, 1],
  l: [P.glow, 5],
  m: [P.metal, 3],
  n: [P.teal, 1],
  o: [P.cream, 5],
  p: [P.metal, 4],
  q: [P.metal, 2],
  r: [P.rose, 4],
};
const HEAD = [
  '..c.cccccc....',
  'ccfgcddddhc...',
  'cfifchhhhdhc..',
  'cfffcckkkchc..',
  'cffchckkkkhc..',
  'cffchckkkkhc..',
  '.fcchccccchcmk',
  '.ccchhhhodddkk',
  '.bbccchhoooooc',
  '....ccchhhoohc',
  '.....ccccccc..',
];
const BODY = [
  '.cccccccccc..',
  'chddddddddcc.',
  'nhhhhhhhhhcc.',
  'cccchhhhhbbc.',
  '.mccpqnnnnhc.',
  '.hmcqqennnnc.',
  '.mchcnnnnnnc.',
  '..chcccccccc.',
];
const SEAT = [
  '..cccc..........',
  '.cchddhhhcc.....',
  '.cnhhhhhhhcc....',
  'cnhhhhhhhhpc....',
  'cnhhhhhhhhhc....',
  'cqqqnnnncmcchc..',
  'qqpqqnnncmcchc..',
  'qpppqnnnncmchc..',
  'qqpqqnnnnmccdcc.',
  'pqqqcncccppcoooc',
  'cccccccccccccccc',
];
const EYES = {
  open: ['l..l', 'l..l'],
  blink: ['....', 'l..l'],
  happy: ['.ll.', 'l..l'],
  wide: ['ll.ll', 'll.ll'],
  sleep: ['....', 'll.ll'],
  sad: ['l..l', '....'],
};

export const REST = {
  eyes: 'open',
  step: null,
  wag: 0,
  sit: false,
  bow: 0,
  nod: 0,
  tilt: 0,
  bob: 0,
  by: 0,
  tongue: false,
};

const leg = (sheet, x, y, s, swing, lift, by) => {
  const foot = [x + s * swing, y - 2 - lift];
  sheet.line(x, y - 6, ...foot, P.metal, 4.8 + by, 2);
  sheet.box(foot[0] - (s < 0 ? 3 : 0), foot[1] + 1, 4, 1, P.cream, 5.4 + by);
  sheet.box(foot[0] - (s < 0 ? 3 : 0), foot[1] + 2, 4, 1, P.metal, 1 + by);
};

// x, y: the ground under the middle of him
export function fetch(sheet, x, y, pose) {
  const p = { ...REST, ...pose };
  const flip = p.way < 0;
  const s = flip ? -1 : 1;
  const { by } = p;
  const at = (u, w) => Math.round(x + (flip ? -u - w + 1 : u));
  const part = (rows, u, v, light = by) =>
    sheet.stamp(at(u, rows[0].length), Math.round(v), rows, KEY, { flip, by: light });
  const walk = p.step === null ? null : p.step * Math.PI * 2;
  const jump = Math.round(p.bob + (walk === null ? 0 : Math.abs(Math.sin(walk)) * 2));
  const gait = (k) =>
    walk === null ? [0, 0] : [Math.cos(walk + k) * 5, Math.max(0, Math.sin(walk + k) * 3)];
  const low = Math.round(p.bow * 4);

  // the tail wire: three bends, each a little behind the last
  const [tx, ty] = p.sit ? [x - s * 8, y - 6] : [x - s * 7, y - 10 - jump + low * 0.2];
  let [ax, ay] = [tx, ty];
  for (let k = 1; k <= 4; k++) {
    const swing = Math.sin(p.wag * 6.283 - k * 0.5) * (p.wagging ? 1.5 : 0.25);
    const [bx, bay] = [
      ax - s * (2.4 - k * 0.28 + swing * 0.5),
      ay - (p.sit ? 1 + k * 0.3 : 1.2 + k * 0.25) - Math.abs(swing) * 0.2,
    ];
    sheet.line(ax, ay, bx, bay, P.teal, 3.2 + by, k < 3 ? 2 : 1);
    [ax, ay] = [bx, bay];
  }
  sheet.box(ax - (flip ? 0 : 1), ay - 1, 2, 2, P.glow, 4.4);

  let head;
  if (p.sit) {
    part(SEAT, -8, y - 10);
    head = [-2 + p.tilt * 0.6, y - 18 - p.nod];
  } else {
    const [a, b, c, d] = [gait(0), gait(Math.PI), gait(Math.PI * 0.5), gait(Math.PI * 1.5)];
    leg(sheet, x - s * 4, y - jump * 0.3, s, b[0], b[1], by - 1.2);
    leg(sheet, x + s * 5, y - jump * 0.3, s, d[0] + low * 0.8, d[1], by - 1.2);
    part(BODY, -7, y - 12 - jump + low * 0.4);
    leg(sheet, x - s * 6, y - jump * 0.3, s, a[0], a[1], by);
    leg(sheet, x + s * 3, y - jump * 0.3, s, c[0] + low * 0.8, c[1], by);
    head = [low * 0.3 + p.tilt * 0.6, y - 18 - jump + low - p.nod];
  }
  const [hx, hy] = head.map(Math.round);
  part(HEAD, hx, hy);
  const eye = EYES[p.eyes] || EYES.open;
  part(eye, hx + (eye[0].length > 4 ? 5 : 6), hy + 4, 0);
  if (p.tongue) sheet.box(at(hx + 9, 2), hy + 10, 2, 2 + (Math.sin(p.wag * 6.283) > 0 ? 1 : 0), P.rose, 5);
  sheet.stamp(at(hx + 7, 2), hy - 2, ['ab', 'bb'], KEY, { flip });
  if (p.bite) p.bite(at(hx + 11, 1), hy + 9, s);
  return { nose: [at(hx + 13, 1), hy + 7], eye: [at(hx + 8, 1), hy + 5] };
}
