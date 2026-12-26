/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall the machine hangs on, and the window behind you: only its bars exist, to throw their shadows.
import * as T from '../kit/three.min.js';
import { Many } from '../kit/geo.js';
import { WALL } from '../run/lay.js';

export function wall({ scene, M }, { put, solid, wall }) {
  const top = M.top + 26,
    low = M.low - 26,
    wl = put(new T.PlaneGeometry(130, top - low), wall, { cast: false });
  wl.position.set(0, (top + low) / 2, WALL);
  solid(0, 0, WALL - 1, 400, 900, 2);
  const ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    bars = new Many(new T.BoxGeometry(1, 1, 1), ghost, 120, { receive: false });
  bars.mesh.renderOrder = -5;
  const wx = -34,
    wz = 46;
  for (let y = low; y < top + 60; y += 9) bars.put(wx, y, wz, 0, -0.6, 0, 60, 0.75, 0.6);
  for (let k = -4; k <= 4; k++)
    bars.put(
      wx + k * 7 * Math.cos(0.6),
      (top + low) / 2 + 20,
      wz + k * 7 * Math.sin(0.6),
      0,
      -0.6,
      0,
      0.6,
      top - low + 60,
      0.6,
    );
  scene.add(bars.done().mesh);
}
