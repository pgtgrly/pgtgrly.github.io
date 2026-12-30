/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Grass wherever feet have left some. It is kept in squares of six metres; near ones show all they have, far ones a few
// tufts that are wider. Nothing of it moves on the processor.
import { FIELD, STANDS } from './cards.js';
import { WATER } from './land.js';
import { random, max, min, hypot } from './paintbox.js';

const { floor } = Math;

const SIDE = 6,
  X0 = -54,
  Z0 = -126,
  NX = 27,
  NZ = 28,
  EACH = 58;

export function meadow(land, letters) {
  const squares = [],
    dice = random(303);
  return {
    *grow() {
      for (let j = 0; j < NZ; j++) {
        for (let i = 0; i < NX; i++) {
          const list = [];
          for (let k = 0; k < EACH; k++) {
            const x = X0 + (i + dice()) * SIDE,
              z = Z0 + (j + dice()) * SIDE,
              y = land.height(x, z),
              r = dice(),
              q = dice();
            if (y < WATER + 0.12) continue;
            const wet = y < WATER + 0.5,
              bare = land.bare(x, z);
            if (wet ? r > 0.3 : r < bare * 1.15) continue;
            // nobody grows in the walls of the letters
            if (letters.some((l) => Math.abs(l.z - z) < 0.5 && Math.abs(l.x - x) < l.w / 2 + 0.3)) continue;
            const field = wet ? FIELD.reed : q < 0.45 ? FIELD.grass : q < 0.8 ? FIELD.seeds : FIELD.tuft;
            const h = (wet ? 1.1 : field === FIELD.tuft ? 0.5 : 0.8) * (0.7 + 0.6 * dice()),
              c = dice();
            list.push({
              x,
              y: y - 0.05,
              z,
              w: h * (1.1 + 0.5 * dice()),
              h,
              field,
              ink: wet ? [0.3, 0.3, 0.1, 1] : [0.72 + 0.24 * c, 0.47 + 0.14 * c, 0.15 + 0.08 * c, 1],
              more: { sway: 0.05 + 0.05 * dice(), seed: dice() * 2 - 1, blur: 0 },
            });
          }
          const x = X0 + (i + 0.5) * SIDE,
            z = Z0 + (j + 0.5) * SIDE;
          squares.push({ x, y: land.height(x, z) + 0.5, z, list });
        }
        if (j % 4 === 3) yield;
      }
    },
    // `many`: how much of it, 1 is all there is. `bend(x, z)` gives what else pushes it about
    draw(cards, eye, many, far = 70) {
      const [ax, ay, az, aw] = eye.rows[3],
        [bx, by, bz, bw] = eye.rows[0];
      for (const s of squares) {
        if (!s.list.length) continue;
        const d = ax * s.x + ay * s.y + az * s.z + aw;
        if (d < -4.5 || d > far) continue;
        const side = Math.abs(bx * s.x + by * s.y + bz * s.z + bw);
        if (side > max(d, 0.1) + 5 / eye.across) continue;
        const near = hypot(s.x - eye.at[0], s.z - eye.at[2]),
          part = min(1, (many * 13) / max(6, near)),
          n = floor(s.list.length * part),
          grow = 1 + 0.8 * (1 - part);
        for (let i = 0; i < n; i++) {
          const g = s.list[i],
            deep = ax * g.x + ay * g.y + az * g.z + aw;
          if (deep < 0.9) continue;
          // the nearest are out of focus, and thin away before they are in your face
          const soft = max(0, 1 - (deep - 0.9) / 2.6);
          g.more.blur = soft > 0 ? 0.6 + soft * 2.6 : 0;
          g.ink[3] = deep < 2 ? (deep - 0.9) / 1.1 : 1;
          cards.put(g.field, STANDS, g.x, g.y, g.z, g.w * grow, g.h, g.ink, g.more);
        }
      }
    },
  };
}
