/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walls, floors, and the pipe's own fittings. The house is cut open, as a doll's house is.
import { ROOMS } from './rooms.js';
import { bell, clip, collar, on } from './fittings.js';
import { stand, times } from './clay.js';
import { hypot } from './paintbox.js';

export const DEEP = 250; // how far the floors come out, for a phone

export function walls(k) {
  const { W, e, floors, R, pipe, bone, set, post } = k,
    full = W * 2.4,
    out = DEEP * e;
  // a lump for each floor
  const parts = floors.map(({ top, low }) => ({ c: k.lump(), from: top, to: low }));
  for (const [i, { room, top, low }] of floors.entries()) {
    const { c } = parts[i];
    // the last one is out of doors
    if (room === k.last) break;
    c.in(room).paint(ROOMS[room].wall, { rough: 0.72, gloss: 0.2 });
    c.at([W / 2, -(top + low) / 2, -10], () => c.box(full, low - top, 20));
    c.at([W / 2, -low, 0], () => {
      c.paint('#fff1d6', { rough: 0.35, gloss: 0.8 });
      c.at([0, 0, out / 2], () => c.box(full, 44 * e, out, 5 * e));
      c.paint('#e2553a', { rough: 0.4, gloss: 0.7 }).at([0, 0, out + 1], () => c.box(full, 17 * e, 4, 1));
      // a skirting under the ceiling and above the floor
      c.paint('#fff1d6', { rough: 0.4, gloss: 0.6 });
      for (const s of [-1, 1]) c.at([0, s * 30 * e, 4 * e], () => c.box(full, 16 * e, 8 * e, 3 * e));
    });
  }

  /* ---- on the pipe ---- */
  const moving = [];
  const fit = (d, work, more = {}) => {
    const b = bone(),
      page = -pipe.at(d).p[1],
      { c } = parts.find((q) => q.to > page) ?? parts.at(-1);
    c.in(Math.round(pipe.at(d).room)).on(b);
    work(c);
    c.on(0);
    moving.push({ b, d, m: on(pipe.at(d)), ...more });
  };
  fit(R * 0.4, (c) => bell(c, R, k.bell.r, k.bell.r * 1.25), { flip: true });
  // a ring where a straight piece begins or ends
  let was = 0;
  pipe.slices.forEach((s, i) => {
    const straight = s.turns < 1e-4;
    if (
      i > 14 &&
      i < pipe.slices.length - 4 &&
      straight !== was &&
      (i - (moving.at(-1).i ?? 0)) * pipe.step > 60 * e
    )
      fit(i * pipe.step, (c) => collar(c, s.wide), { i });
    was = straight;
  });
  const n = moving.length;
  for (let i = 1; i + 1 < n; i++) {
    const [a, b] = [moving[i], moving[i + 1]],
      mid = (a.d + b.d) / 2,
      here = pipe.at(mid);
    if (b.d - a.d > 190 * e && here.p[2] < 60 * e && hypot(here.t[0], here.t[2]) < 0.1)
      fit(mid, (c) => clip(c, here.wide, here.p[2]));
  }
  return {
    parts,
    step() {
      for (const q of moving) {
        const w = post.width(q.d);
        const m = stand([0, 0, 0], { turn: [q.flip ? Math.PI : 0, 0, 0], big: q.flip ? [1 + (w - 1) * 0.13, 1 - (w - 1) * 0.1, 1 + (w - 1) * 0.13] : [w, 1, w] }); // prettier-ignore
        set(q.b, times(q.m, m));
      }
    },
  };
}
