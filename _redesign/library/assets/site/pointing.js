/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which book, robot or dog was tapped.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { WALLS } from './pics.js';
import { WIDE } from './light.js';
import { bot, cam, dog, stack } from './room.js';

/* ---------- walking ---------- */
export const ptr = { x: 0, y: 0, sx: 0, sy: 0, in: false };

/* ---------- pointing at books ---------- */
export const ray = new T.Raycaster(),
  ndc = new T.Vector2(),
  inv = new T.Ray();
export const under = (x, y) => {
  ray.setFromCamera(ndc.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2), cam);
  for (const [who, name] of [
    [dog, 'bark'],
    [bot, 'hello'],
  ])
    if (
      who.group.visible &&
      Math.hypot(x - who.x, y - who.y) <
        (state.H * 0.55 * who.group.scale.x) / Math.max(1.5, cam.position.distanceTo(who.group.position))
    )
      return { who: name };
  let best = null;
  for (const k of cam.position.z > WIDE ? ['T0', 'T1', 'T2', 'T3'] : ['N', 'S', 'E']) {
    inv.copy(ray.ray).applyMatrix4(WALLS[k].inv);
    const t = -inv.origin.z / inv.direction.z;
    if (!(t > 0) || inv.direction.z > 0 || (best && best.d < t)) continue;
    const id = stack.at(k, inv.origin.x + inv.direction.x * t, inv.origin.y + inv.direction.y * t);
    if (id != null) best = { id, d: t };
  }
  return best;
};
