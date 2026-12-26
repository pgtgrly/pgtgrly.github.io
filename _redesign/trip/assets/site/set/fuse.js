/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb on the table.
import { V, paint } from '../kit/geo.js';
import { bomb } from '../kit/studio.js';

export function fuse({ plan, things, tx, tz, TH }) {
  {
    // the bomb, on the table
    const b = bomb({ fine: 1 }),
      s = 0.105,
      j = (g, c, r, m = 0, gl = 0) => paint(g, c, r, m, gl),
      bx = tx - 0.16,
      bz = tz + 0.02,
      put = (g) =>
        g
          .rotateY(-0.25)
          .scale(s, s, s)
          .translate(bx, TH + s * 0.985, bz);
    things.bomb = {
      gloss: [
        put(j(b.body, '#15161a', 0.16)),
        put(j(b.cap, '#22242a', 0.28, 0.3)),
        put(j(b.fuse, '#c9b48b', 0.9)),
        put(j(b.crack, '#f4f0e6', 0.6, 0, 0.18)),
      ],
      solo: true,
    };
    const e = b.end
      .clone()
      .applyAxisAngle(V(0, 1, 0), -0.25)
      .multiplyScalar(s);
    plan.spark = [bx + e.x, TH + s * 0.985 + e.y, bz + e.z];
    b.star.translate(-b.end.x, -b.end.y, -b.end.z);
    things.star = { gloss: [paint(b.star.scale(s, s, s), '#ff6a24', 0.5, 0, 1.6)], solo: true };
    plan.bomb = [bx, TH + s, bz];
  }
}
