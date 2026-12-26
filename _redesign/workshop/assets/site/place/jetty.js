/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last island: boards that stick out over the clouds, a post with signs, and the moon close by.
import { P } from '../art/paints.js';
import { lantern } from '../art/parts.js';
import { bush, tree } from './ground.js';

export function jetty(sheet, lamps, x, y, long) {
  for (let i = 0; i < long; i++) {
    const board = Math.floor(i / 6);
    for (let j = 0; j < 4; j++)
      sheet.put(
        x + i,
        y + j,
        P.wood,
        5.6 - j * 1.3 + ((board * 7) % 5) * 0.22 - (i % 6 === 0 ? 1.4 : 0),
        0,
        j ? 0 : -0.9,
      );
  }
  for (let i = 10; i < long; i += 26) {
    sheet.box(x + i, y + 4, 3, 22 + ((i * 3) % 9), P.wood, 3);
    sheet.box(x + i + 2, y + 4, 1, 22 + ((i * 3) % 9), P.wood, 1.6);
    if (i + 26 < long) sheet.line(x + i + 2, y + 22, x + i + 26, y + 6, P.wood, 2.2);
  }
  const post = lantern(sheet, lamps, x + long - 6, y - 26, { post: 18 });
  return { post };
}

export function shore(sheet, x, y) {
  tree(sheet, x + 26, y + 2, 92, 58, { lean: -0.16 });
  bush(sheet, x + 60, y + 5, 11, 51, P.rose);
  // the signpost: it points at the other worlds
  const s = x + 92;
  sheet.box(s, y - 40, 3, 42, P.wood, 4);
  sheet.box(s + 2, y - 40, 1, 42, P.wood, 2.4);
  for (const [i, [j, w, way, paint]] of [
    [-38, 21, 1, P.tile],
    [-29, 17, -1, P.teal],
    [-20, 19, 1, P.cream],
  ].entries())
    for (let v = 0; v < 6; v++) {
      const tip = 3 - Math.abs(v - 2.5);
      for (let u = -4; u < w + tip; u++)
        sheet.put(
          s + 1 + u * way,
          y + j + v,
          paint,
          4.6 - v * 0.4 + (v === 0 ? 0.8 : 0) + ((u * 3 + i) % 11 === 0 ? -1 : 0),
        );
    }
}
