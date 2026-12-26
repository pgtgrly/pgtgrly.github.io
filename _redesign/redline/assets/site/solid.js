/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bodies made of flat faces, and how they get into the picture: hollow letters, boxes, and anything that is pushed out of an outline.
import { glyph, inside, FIELD } from './glyphs.js';
import { plane } from './tube.js';
import { seenBy } from './eye.js';

const FROM = [-0.42, 0.78, -0.47]; // where the little light there is comes from

/** A letter, hollow like a tin: { faces, wide }. high: how tall. tall: how much it is stretched upwards. deep: from its rim to its back. rim: how thick its walls are. */
export function tin(letter, { high = 2, deep = 1, rim = 0.45, tall = 1 } = {}) {
  const { loops, wide } = glyph(letter);
  const k = high / FIELD[1] / tall;
  const flat = (l) => l.map(([x, y]) => [(x - wide / 2) * k, y * k * tall]);
  const outer = loops.map(flat);
  const inner = loops.map((l) => flat(inside(l, rim)));
  const faces = [{ loops: [...outer, ...inner].map((l) => at(l, 0)), kind: 'rim' }];
  faces.push(...outer.flatMap((l) => walls(l, 0, deep).map((q) => ({ loops: [q], kind: 'wall' }))));
  // its inside: the same walls seen from the other side, and the back
  faces.push(
    ...inner.flatMap((l) => walls(l, 0, deep).map((q) => ({ loops: [q.reverse()], kind: 'lining' }))),
  );
  faces.push({ loops: inner.map((l) => at(l, deep * 0.96)), kind: 'back' });
  return { faces, wide: wide * k, high, deep };
}
const at = (loop, z) => loop.map(([x, y]) => [x, y, z]);
/** What stands on an outline, from z = a to z = b. */
export const walls = (loop, a, b) =>
  loop.map((p, i) => {
    const q = loop[(i + 1) % loop.length];
    return [
      [...p, a],
      [...p, b],
      [...q, b],
      [...q, a],
    ];
  });

/** An outline with a front, a back and what is between them. */
export function block(loops, deep, kind = 'body') {
  return {
    faces: [
      { loops: loops.map((l) => at(l, 0)), kind },
      { loops: loops.map((l) => at(l, deep).reverse()), kind },
      ...loops.flatMap((l) => walls(l, 0, deep).map((q) => ({ loops: [q], kind }))),
    ],
  };
}
export const box = (w, h, d) =>
  block(
    [
      [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, h],
        [-w / 2, h],
      ],
    ],
    d,
  );

/** Puts a body into the picture. frame: where it stands, see eye.js. paint: for each kind of face its brightness, a number or (light, place on the body) => number. */
export function show(tube, body, frame, paint) {
  const see = seenBy(tube.eye, frame);
  const light = seenBy({ at: [0, 0, 0], way: tube.eye.way }, {})(FROM);
  for (const f of body.faces) {
    const loops = f.loops.map((l) => l.map(see));
    const [x, y, z, d] = plane(loops[0]);
    if (d < 0 && !f.both) continue; // we are behind it
    const lit = Math.max(0, -(x * light[0] + y * light[1] + z * light[2]));
    const p = paint[f.kind] ?? paint.body;
    tube.face(loops, typeof p === 'function' ? p(lit, f) : p);
  }
}
