/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sign of the show-card alphabet as a drawing, for numbers and tiles that fly about.
import { apps } from '../apps.js';
import { loops } from '../marks.js';
import { ABC } from './alphabet.js';
import { PAINT } from './ink.js';

// char: standing in the middle of x, y; h: how high it is
export function glyph(pen, char, x, y, h, { fill = PAINT.ink, line = 0, turn = 0, ink } = {}) {
  let wide = 0;
  const all = [...char].map((c) => {
    const [w, loops] = ABC[c] ?? [40, []],
      at = wide;
    wide += w + 5;
    return loops.map((l) => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2] + at, l[i * 2 + 1]]));
  });
  pen.push(x, y, turn, h / 100);
  for (const [out, ...holes] of all)
    if (out)
      pen.shape(
        out.map(([a, b]) => [a - (wide - 5) / 2, 50 - b]),
        {
          fill,
          line,
          ink,
          soft: false,
          holes: holes.map((q) => q.map(([a, b]) => [a - (wide - 5) / 2, 50 - b])),
        },
      );
  pen.pop();
}
// Fetch heads one little board at a time back onto the clock.
// Changing the programme changes the print even in mid-flight.
export function tile(pen, char, x, y, s, turn = 0, paint = PAINT.cream) {
  const e = s / 2;
  pen.push(x, y, turn);
  pen.shape(
    [
      [-e + 3, -e + 4],
      [e + 3, -e + 4],
      [e + 3, e + 4],
      [-e + 3, e + 4],
    ],
    { fill: PAINT.brick, line: 0.9, soft: false },
  );
  pen.shape(
    [
      [-e, -e],
      [e, -e],
      [e, e],
      [-e, e],
    ],
    { fill: paint, line: 0.9, soft: false },
  );
  const { app } = apps;
  if (app && !app.spell?.[0]) {
    const [out, ...holes] = loops(app, 3);
    pen.push(0, 0, 0, s * 0.78, -s * 0.78);
    if (out)
      pen.shape(out, { fill: app.motion === 'pour' ? PAINT.deep : PAINT.ink, line: 0, holes, soft: false });
    pen.pop();
  } else glyph(pen, char, 0, 0, s * 0.66, { fill: PAINT.ink });
  pen.pop();
}
