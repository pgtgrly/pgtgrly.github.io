/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game's letters. The first word stands on the shelf; the rest wait on the footstool until somebody wants them.
import { state } from './state.js';
import { mix, smooth, TAU } from './kit/shape.js';
import { V } from './page.js';
import { B } from './stage.js';
import { before, tiles } from './words.js';
import { place } from './things.js';
import { fetch } from './crew/company.js';

const SMALL = 0.6, // how big they are while he carries them
  late = tiles.length - before.length,
  at = V();

export function letters() {
  const P = B.plan;
  for (const { i } of tiles) {
    const [x, y, z, r] = P.tileAt(i),
      j = i - before.length;
    if (j < 0) {
      place('tile' + i, x, y, z, r);
      continue;
    }
    // one after another they jump off his back, up over the edge of the shelf, once round, and stand
    const from = (0.4 * j) / Math.max(1, late - 1),
      k = smooth(from, from + 0.6, state.wk),
      up = late - 1 - j,
      size = P.tile * SMALL,
      sway = Math.sin(state.time * 1.6 + 0.4) * 0.012 * up;
    at.set(sway + (up % 2 ? 0.008 : -0.006), 0.1 + ((up + 0.5) * size) / fetch.group.scale.x, -0.075);
    fetch.joints.body.localToWorld(at);
    place(
      'tile' + i,
      mix(at.x, x, k),
      mix(at.y, y, smooth(0, 0.6, k)) + 0.32 * Math.sin(Math.PI * k),
      mix(at.z, z, smooth(0.35, 1, k)),
      mix(up % 2 ? 0.12 : -0.14, r, k),
      mix(SMALL, 1, k),
      TAU * k + sway * 3 * (1 - k),
    );
  }
}
