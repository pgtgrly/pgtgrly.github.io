/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes on round the rims. A golden grain rolls along them, Fetch runs after it, and Botch keeps the upper half up with a
// jack. Everything is counted in radii of the shell, so it goes with her while she opens.
import { sin, cos, ease, min, mix } from './paintbox.js';
import { at, turn, on, wide, rod, point } from './place.js';

const WIDE = 1.25; // radians to both sides of the far end of a rim: from here to there they run
export const GRAIN = [1, 0.74, 0.22];

export function ledge(crew, b) {
  const { parts } = crew;
  // a spot on the lower rim. a = 0 is straight behind her, and it grows to the right
  const spot = (o, d, a, up = 0, size = 1) => {
    const r = o.cup.r * 0.958;
    return turn(r * sin(a), -o.cup.y + 0.072 * d.R * o.cup.tall + up, o.cup.z - r * cos(a), size, -a);
  };
  return {
    spot,
    grain(m, size, roll, look) {
      b.put(
        parts.ball,
        on(m, wide(turn(0, size * 0.42, 0, 1, 0, -roll, 0), size * 1.25, size * 0.84, size * 0.84)),
        { layer: 7, cell: look.cell, dye: GRAIN, shine: 1.5, ...look },
      );
    },
    // o: the shell, d: its doll, q: how far it is open, run: seconds, side: the angle at which Botch stands
    draw(o, d, { q, run, side, look, eyes }) {
      const r = o.cup.r,
        gap = o.cup.y - o.lid.y,
        there = ease((q - 0.1) / 0.12);
      if (there <= 0 || gap <= 0) return;
      const size = 0.115 * r * there;
      // the grain, and who wants it
      const way = (run * 0.36) % (2 * WIDE + 0.7),
        a = way - WIDE - 0.1;
      if (Math.abs(a) < WIDE) this.grain(spot(o, d, a), size * 0.3, (a * r) / (size * 0.2), look);
      const f = a - 0.13;
      if (Math.abs(f) < WIDE)
        crew.fetch(spot(o, d, f, 0, size * 0.95), look, {
          run: (f * r) / (size * 1.5),
          fast: 1,
          tail: run * 16,
          ears: 0.2,
        });
      // the jack: tubes that come out of one another
      const foot = spot(o, d, side),
        top = -o.lid.y - 0.002 * r;
      const p = point(foot, 0, 0, 0),
        e = [p[0], top, p[2]];
      const along = (t) => [0, 1, 2].map((k) => mix(p[k], e[k], t));
      const brass = { layer: 7, cell: look.cell, dye: [0.95, 0.68, 0.24], shine: 1.4, ...look };
      for (const [t, w] of [[1, 0.1], [0.72, 0.15], [0.4, 0.21]]) b.put(parts.peg, rod(p, along(t), w * size), brass); // prettier-ignore
      b.put(parts.peg, wide(at(...p, size), 0.6, 0.09, 0.42), { ...brass, dye: [0.62, 0.16, 0.12] });
      b.put(parts.peg, wide(at(e[0], e[1] - size * 0.09, e[2], size), 0.5, 0.09, 0.36), {
        ...brass,
        dye: [0.62, 0.16, 0.12],
      });
      const pump = sin(run * 5 + q * 30),
        me = spot(o, d, side - 0.052 * (r > 0 ? 1 : 0), 0, size);
      const hand = [0.42, 0.42 + 0.14 * pump, 0.12];
      crew.botch(me, look, {
        right: hand,
        left: [0.3, 0.36 + 0.14 * pump, 0.2],
        dx: 0.35,
        dy: 0.3 * pump,
        nod: 0.05 * pump,
        eyes,
      });
      b.put(parts.peg, on(me, rod([0.62, 0.3, 0], [0.38, 0.44 + 0.14 * pump, 0.13], 0.05)), brass);
    },
    side: (v, o) => Math.asin(min(0.62, (v.W * 0.36 * (v.D - o.cup.z + o.cup.r)) / v.D / o.cup.r)),
  };
}
