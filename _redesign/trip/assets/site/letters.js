/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first word stands on the shelf. The rest wait on Fetch’s cushion.
import { apps } from './apps.js';
import { state } from './state.js';
import { mix, smooth, TAU } from './kit/shape.js';
import { V } from './page.js';
import { B } from './stage.js';
import { before, tiles } from './speller.js';
import { place } from './things.js';
import { fetch } from './crew/company.js';

const SMALL = 0.6, // how big they are while he carries them
  late = tiles.length - before.length,
  at = V();

export function letters() {
  const P = B.plan;
  if (state.toy) {
    const [x, y, z] = P.toy;
    const role = apps.app.motion,
      t = state.live ? state.time : 0;
    const start = state.live ? smooth(0, 0.62, state.time - state.tunedAt) : 1;
    const roll = role === 'attract' ? 0.8 * Math.sin(2.1 * t) : role === 'orbit' ? t * 1.5 : -t;
    const slide =
      role === 'attract' ? 0.186 * Math.sin(roll * 1.68) : role === 'orbit' ? 0.1 * Math.sin(roll) : 0;
    const float =
      role === 'pour'
        ? 0.096 * Math.abs(Math.sin(t * 2.5))
        : role === 'orbit'
          ? 0.068 * (1 - Math.cos(roll))
          : 0;
    const tilt = role === 'attract' ? -0.17 * Math.sin(roll) : 0.128 * Math.sin(roll);
    place(
      'toy',
      x + slide,
      y + float + 0.116 * Math.abs(tilt) + 0.18 * Math.sin(start * Math.PI),
      z,
      -0.06 + Math.sin(roll) * 0.24 + TAU * start,
      1,
      tilt,
    );
    return;
  }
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
    // Seat the bottom tile clear of his ear as he turns to watch the room.
    at.set(
      0.067 + sway + (up % 2 ? 0.008 : -0.006),
      0.092 + ((up + 0.5) * size) / fetch.group.scale.x,
      -0.118,
    );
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
