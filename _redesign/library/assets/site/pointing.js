/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pointing at a book, clicking one, and the keyboard.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { WALLS } from './pics.js';
import { pick } from './stack.js';
import { WIDE } from './light.js';
import { $, cv, still } from './main.js';
import { bot, cam, dog, stack } from './room.js';
import { landed } from './crossing.js';

/* ---------- walking ---------- */
export const ptr = { x: 0, y: 0, sx: 0, sy: 0, in: false };

/* ---------- pointing at books ---------- */
export const ray = new T.Raycaster(),
  slip = $('.slip'),
  ndc = new T.Vector2(),
  inv = new T.Ray();
export let hot = null;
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
export function hover() {
  if (!state.lib || still) return;
  const e = document.elementFromPoint(ptr.x, ptr.y),
    free = e && (e === cv || e.matches('.stop, main, body')),
    h = free && ptr.fine && landed ? under(ptr.x, ptr.y) : null,
    id = h?.id ?? null;
  document.body.style.cursor = h ? 'pointer' : '';
  if (id === hot) return;
  const p = pick.uPick.value;
  p.z = p.x;
  p.w = p.y;
  p.x = id ?? -1;
  p.y = 0;
  hot = id;
  if (id == null) slip.classList.remove('on');
  else {
    slip.textContent = stack.word(id).w;
    slip.classList.add('on');
  }
}
