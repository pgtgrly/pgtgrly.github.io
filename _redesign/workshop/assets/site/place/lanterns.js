/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tree the writing hangs in: one lantern for every post, however many there are.
import { P } from '../art/paints.js';
import { lantern } from '../art/parts.js';
import { hash, mix } from '../art/sheet.js';
import { foliage } from '../art/leaves.js';
import { bush } from './ground.js';

// where the lanterns hang, spread over the crown so that none covers another
export function hooks(n, x, y, seed = 5) {
  const list = [];
  const most = Math.min(n, 18);
  for (let i = 0; i < most; i++) {
    const t = most > 1 ? i / (most - 1) : 0.5;
    const row = i % 3;
    list.push([
      Math.round(x + mix(-66, 66, t) + ((i * 7 + seed) % 5)),
      Math.round(y - 84 + row * 15 - Math.sin(t * Math.PI) * 14),
      8 + ((i * 5) % 9),
    ]);
  }
  return list;
}

// a trunk that opens early into long level branches, and a flat broad crown on them
const CROWN = [
  [-66, 92, 13],
  [-48, 106, 17],
  [-24, 116, 20],
  [4, 122, 22],
  [30, 116, 20],
  [52, 106, 17],
  [70, 93, 13],
  [-36, 92, 13],
  [-10, 100, 15],
  [18, 99, 15],
  [42, 91, 12],
];
function crown(sheet, x, y) {
  const limb = (x0, y0, x1, y1, w0, w1, bend) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [px, py] = [
        mix(x0, x1, t) + Math.sin(t * 9 + x1) * 1.2,
        mix(y0, y1, t) + Math.sin(t * Math.PI) * bend,
      ];
      const w = mix(w0, w1, t);
      const steep = Math.abs(y1 - y0) / n;
      for (let k = -w / 2; k <= w / 2; k++)
        sheet.put(
          px + k * steep,
          py + k * (1 - steep),
          P.wood,
          3.9 - (k / w) * 3 + (hash(Math.round(k), i >> 2, 7) > 0.75 ? -1 : 0),
          k / w,
          0,
        );
    }
  };
  for (let i = -13; i <= 13; i++)
    sheet.line(x + i, y + 1 + (Math.abs(i) % 3), x + i * 0.4, y - 12, P.wood, 3.4 - i * 0.09);
  limb(x, y, x - 2, y - 46, 14, 11, 0);
  for (const [u, v] of CROWN.slice(0, 7))
    limb(x - 2 + u * 0.05, y - 44 - Math.abs(u) * 0.1, x + u, y - v + 4, 7, 2, 9);
  foliage(
    sheet,
    CROWN.slice(7).map(([u, v, r]) => [x + u, y - v, r, 0.62]),
    300,
    { light: -0.7 },
  );
  foliage(
    sheet,
    CROWN.slice(0, 7).map(([u, v, r]) => [x + u, y - v, r, 0.66]),
    307,
  );
}

// the desk under it, with a typewriter and a pile of paper. It is drawn again over whoever stands behind it.
export function desk(sheet, d, y) {
  sheet.box(d, y - 15, 40, 2, P.wood, 6, 0, -0.9);
  sheet.box(d, y - 13, 40, 2, P.wood, 3.4);
  for (const i of [2, 35]) sheet.box(d + i, y - 11, 3, 13, P.wood, 3.8);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 15 + j; i++)
      sheet.put(
        d + 11 - (j >> 1) + i,
        y - 23 + j,
        P.teal,
        4 - (i > 11 ? 1 : 0) + (j < 1 ? 1.2 : 0) - (j > 4 && i % 2 ? 1.8 : 0),
        0,
        j < 1 ? -0.8 : 0,
      );
  sheet.box(d + 13, y - 31, 11, 9, P.cream, 6.4);
  for (const j of [2, 4, 6]) sheet.box(d + 15, y - 31 + j, 7 - (j % 4), 1, P.cream, 3);
  sheet.box(d + 10, y - 24, 17, 1, P.metal, 5.4);
  for (let j = 0; j < 4; j++) sheet.box(d + 29 + (j % 2), y - 16 - j, 8, 1, P.cream, 6 - (j % 2));
}

export function lanternTree(sheet, lamps, x, y) {
  crown(sheet, x, y);
  bush(sheet, x + 74, y + 6, 10, 71, P.tile);
  const d = x - 78;
  desk(sheet, d, y);
  return { desk: d, light: lantern(sheet, lamps, d + 45, y - 20, { post: 14 }) };
}

// the lanterns themselves, swinging a little. The one being read about swings more and burns brighter.
const LANTERN = { k: [P.ink, 2.4], m: [P.metal, 3], l: [P.lamp, 5.6], L: [P.lamp, 7.4], d: [P.ink, 3.4] };
const LIT = [
  '...mm...',
  '.kkkkkk.',
  'kklLLlkk',
  'klLLLLlk',
  'klLLLLlk',
  'klLLLLlk',
  'kklLLlkk',
  '.kkkkkk.',
  '...mm...',
];
const DARK = LIT.map((r) => r.replace(/l/gi, 'd'));
export function light(sheet, t, posts, on) {
  posts.forEach(({ x, y, long, lamp }, i) => {
    const swing = Math.sin(t * (on === i ? 4 : 0.9) + i * 1.3) * (on === i ? 3 : 1.1);
    const [u, v] = [Math.round(x + swing), y + long];
    sheet.line(x, y, u, v, P.wood, 4);
    sheet.stamp(u - 4, v, lamp.on ? LIT : DARK, LANTERN, { by: on === i ? 1.5 : 0 });
  });
}
