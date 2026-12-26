/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, in parts: head, body, two arms on wires, two feet. A pose says where the parts are.
import { P } from '../art/paints.js';

const KEY = {
  a: [P.lamp, 7],
  b: [P.tile, 7],
  c: [P.tile, 3],
  d: [P.metal, 2],
  e: [P.metal, 5],
  f: [P.tile, 1],
  g: [P.tile, 5],
  h: [P.cream, 6],
  i: [P.metal, 1],
  j: [P.metal, 3],
  k: [P.ink, 1],
  m: [P.tile, 6],
  n: [P.tile, 4],
  o: [P.metal, 4],
  p: [P.tile, 2],
  q: [P.glow, 4],
  w: [P.cream, 7],
  W: [P.cream, 5],
};
const HEAD = [
  '....ffggggggggggggf...',
  '...ffcgghhhhhhhhhgff..',
  '..ffccghggggggggghggf.',
  '.fcccccijkkkkkkkkihgf.',
  '.fffcccikkkkkkkkkimgf.',
  '.fnnfccikkkkkkkkkimgf.',
  'fnbbnfcikkkkkkkkkimgf.',
  'fnbdnfcikkkkkkkkkimgff',
  'fnbbnfcikkkkkkkkkimgff',
  '.fnnfcciiiiijjiiiicgff',
  '..ffcccggggggggggcggff',
  '...fcccccccccccccggff.',
  '.....ccccgggggggggff..',
  '......fffffffffffff...',
];
const BODY = [
  '...iooooi..',
  '..pggggggp.',
  '.fpggbbbbgp',
  '.pphgbbbbgp',
  '.pghbbqbbgp',
  '.pogbbqbbgp',
  '.ppggbbbbgc',
  '..pgbbbbggc',
  '..pgnnnnggp',
  '...pggggpp.',
  '....pppp...',
];
const FOOT = ['.pggccf', 'fcccccf', 'iiiiiif'];
const HAND = ['.ff.', 'fmmf', 'fmnf', '.ff.'];
export const MUG = ['wwwww..', 'wWWWWww', 'wWWWW.w', 'wWWWWww', '.WWWW..'];

// what the face shows: two eyes on a dark screen, as rows of three pixels
const EYES = {
  open: ['.ee..ee', '.ee..ee', '.ee..ee', '.ee..ee'],
  blink: ['.......', '.......', 'eee.eee', '.......'],
  happy: ['.......', '.e...e.', 'e.e.e.e', '.......'],
  wide: ['eee.eee', 'e.e.e.e', 'e.e.e.e', 'eee.eee'],
  sad: ['.......', '.e...e.', '.ee.ee.', '.......'],
  tight: ['.......', 'e.....e', '.e...e.', 'e.....e'],
  sleep: ['.......', '.......', '.......', 'eee.eee'],
};
const GLOW = { e: [P.glow, 5] };

const arm = (sheet, x, y, [hx, hy], by) => {
  const [ex, ey] = [x + hx * 0.55, y + hy * 0.5 + 2];
  sheet.line(x, y, ex, ey, P.metal, 4.4 + by, 2);
  sheet.line(ex, ey, x + hx, y + hy, P.metal, 3.4 + by, 2);
  sheet.stamp(x + hx - 2, y + hy - 2, HAND, KEY, { by });
};

export const REST = {
  left: [-5, 9],
  right: [6, 9],
  eyes: 'open',
  look: [0, 0],
  bob: 0,
  step: null,
  sit: 0,
  sway: 0,
  by: 0,
};

// x, y: the ground between his feet. Everything is drawn facing right and turned over for left.
export function botch(sheet, x, y, pose) {
  const p = { ...REST, ...pose };
  const flip = p.way < 0;
  const s = flip ? -1 : 1;
  const { by } = p;
  const at = (u, w) => x + (flip ? -u - w + 1 : u);
  const part = (rows, u, v, key = KEY) =>
    sheet.stamp(at(u, rows[0].length), v, rows, key, { flip, by: key === GLOW ? 0 : by });
  const walk = p.step === null ? null : p.step * Math.PI * 2;
  const lift = (k) =>
    walk === null
      ? [0, 0]
      : [Math.round(Math.cos(walk + k) * 4), Math.max(0, Math.round(Math.sin(walk + k) * 3))];
  const up = Math.round(p.bob + (walk === null ? 0 : Math.abs(Math.sin(walk)) * 1.4)) - Math.round(p.sit * 3);
  const top = Math.round(y) - 6 - up;
  const [farX, farY] = lift(Math.PI);
  const [nearX, nearY] = lift(0);

  if (p.sit > 0.5) {
    // sitting on an edge: the feet hang and swing
    const swing = Math.round(p.sway * 2);
    sheet.line(x + s * 1, y - 2, x + s * (3 + swing), y + 4, P.metal, 3.4 + by, 2);
    sheet.line(x + s * 5, y - 2, x + s * (7 - swing), y + 4, P.metal, 4.4 + by, 2);
    part(FOOT, 0 + swing, y + 4);
    part(FOOT, 5 - swing, y + 4);
  } else part(FOOT, 0 + farX, y - 3 - farY);
  arm(sheet, x + s * 5, top - 6, [p.right[0] * s, p.right[1]], by - 0.6);
  part(BODY, -6, top - 9);
  if (p.sit <= 0.5) part(FOOT, -7 + nearX, y - 3 - nearY);

  const [hx, hy] = [Math.round(-11 + p.sway), top - 22 - Math.round(p.nod || 0)];
  part(HEAD, hx, hy);
  const [lx, ly] = p.look.map(Math.round);
  part(EYES[p.eyes] || EYES.open, hx + 8 + lx, hy + 4 + ly, GLOW);
  // the bent aerial, a little late in every move
  const tip = Math.round((p.sway || 0) * 1.6 + (walk === null ? 0 : -Math.cos(walk) * 1.5));
  const ax = at(hx + 5, 1);
  sheet.line(ax, hy, ax - s * tip * 0.4, hy - 4, P.metal, 4.6 + by);
  sheet.line(ax - s * tip * 0.4, hy - 4, ax - s * (tip + 1), hy - 7, P.metal, 5 + by);
  sheet.stamp(Math.round(ax - s * (tip + 1)) - 1, hy - 10, ['cbb', 'cba', 'ccc'], KEY, {});
  arm(sheet, x - s * 4, top - 6, [p.left[0] * s, p.left[1]], by);
  if (p.mug) {
    const [mx, my] =
      p.mug === 'right'
        ? [x + s * 5 + p.right[0] * s, top - 6 + p.right[1]]
        : [x - s * 4 + p.left[0] * s, top - 6 + p.left[1]];
    sheet.stamp(mx - (flip ? 5 : 1), my - 4, MUG, KEY, { flip, by });
  }
  return {
    hand: {
      left: [x - s * 4 + p.left[0] * s, top - 6 + p.left[1]],
      right: [x + s * 5 + p.right[0] * s, top - 6 + p.right[1]],
    },
    head: [at(hx + 11, 1), hy + 7],
  };
}
