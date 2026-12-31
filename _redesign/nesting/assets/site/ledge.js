/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes on round the rims. A golden grain rolls along them, Fetch runs after it, and Botch keeps the upper half up with a
// jack. Everything is counted in radii of the shell, so it goes with her while she opens.
import { sin, cos, ease, min, mix } from './paintbox.js';
import { at, turn, on, wide, rod, point } from './place.js';

const WIDE = 1.25; // radians to both sides of the far end of a rim: from here to there they run
export const GRAIN = [0.98, 0.68, 0.2];

export function ledge(crew, b) {
  const { parts } = crew;
  // a spot on the lower rim. a = 0 is straight behind her, and it grows to the right
  const spot = (o, d, a, up = 0, size = 1, out = 0) => {
    const r = o.cup.r * (0.958 + out);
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
    // still: from 0 to 1 the grain is gone, and Fetch only looks where it went
    // gone: from 0 to 1 they climb down behind the rim. They are wanted at the next one
    draw(o, d, v, { q, run, side, look, eyes, still = 0, gone = 0 }) {
      const r = o.cup.r,
        gap = o.cup.y - o.lid.y,
        there = ease((q - 0.1) / 0.12);
      if (there <= 0 || gap <= 0) return;
      // big enough to be seen from here, however far the rim is
      const size = min(0.24 * r, (0.105 * v.H * (v.D - o.cup.z + r)) / v.D) * there;
      const away = (a, k = size) => spot(o, d, a, -1.5 * size * gone, k, 0.05 * ease(gone * 4));
      // the grain, and who wants it
      const way = (run * 0.36) % (2 * WIDE + 0.7),
        a = way - WIDE - 0.1;
      if (Math.abs(a) < WIDE && !still && gone < 1)
        this.grain(away(a, 1), size * 0.3, (a * r) / (size * 0.2), look);
      const f = still ? mix(-0.5, -side * 0.75, still) : a - (1.15 * size) / r;
      if (Math.abs(f) < WIDE && gone < 1)
        crew.fetch(away(f), look, {
          run: (f * r) / (size * 1.5),
          fast: 1 - still,
          tail: run * 16,
          ears: 0.2 * (1 - still),
          nod: -0.25 * still,
        });
      // the jack: tubes that come out of one another
      const foot = spot(o, d, side),
        top = -o.lid.y - 0.002 * r;
      const p = point(foot, 0, 0, 0),
        e = [p[0], top, p[2]];
      const along = (t) => [0, 1, 2].map((k) => mix(p[k], e[k], t));
      const brass = { layer: 7, cell: look.cell, dye: [0.94, 0.64, 0.2], shine: 1.4, ...look };
      for (const [t, w] of [[1, 0.1], [0.72, 0.15], [0.4, 0.21]]) b.put(parts.peg, rod(p, along(t), w * size), brass); // prettier-ignore
      b.put(parts.peg, wide(at(...p, size), 0.6, 0.09, 0.42), { ...brass, dye: [0.62, 0.16, 0.12] });
      b.put(parts.peg, wide(at(e[0], e[1] - size * 0.09, e[2], size), 0.5, 0.09, 0.36), {
        ...brass,
        dye: [0.62, 0.16, 0.12],
      });
      if (gone === 1) return;
      const pump = sin(run * 5 + q * 30),
        me = away(side - (0.5 * size) / r);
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
    side: (v, o) =>
      Math.asin(min(0.62, (v.W * (v.W > v.H ? 0.3 : 0.36) * (v.D - o.cup.z + o.cup.r)) / v.D / o.cup.r)),
  };
}
