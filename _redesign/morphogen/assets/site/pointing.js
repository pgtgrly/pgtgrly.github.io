/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Look around the room and answer a tap on the coat.
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { V3 } from './coat.js';
import { touch } from './animals/touch.js';
import { S, px, cam, pin, still, OVER } from './set.js';
import { acts, present, wash } from './cast.js';
import { taps } from './studio.js';
import { sound } from './noises.js';

const hand = { x: 0, y: 0, until: 0 },
  ray = new T.Raycaster(),
  at = V3();
/* ---------- what is under it ---------- */
function feel(c, x, y) {
  ray.setFromCamera(at.set((x / S.W) * 2 - 1, -((y - S.H / 2) / (S.H * (1 + OVER * 2))) * 2, 0), cam);
  const from = ray.ray.origin.clone().sub(c.a.group.position).divideScalar(c.at.s);
  return touch(c.a, from, ray.ray.direction);
}
// the animal at a place on the screen, and where on its skin
export function over(x, y) {
  for (const c of [...acts].reverse()) {
    const p = present(c) && c.seen && feel(c, x, y);
    if (p) return [c, p];
  }
  return null;
}

/* ---------- where everybody looks ---------- */
export function look(c, dt) {
  c.hot = S.t < hand.until && hand.who === c;
  c.a.H.hand.value.w *= Math.exp(-dt * 4.2);
  if (still && pin == null) c.look.set(0, 0, 0);
  else if (S.t < hand.until) {
    const g = c.a.group.position,
      [dx, dy] = c.a.gaze ?? [0, 0]; // where its head is, when that is not in the middle
    c.look.set(
      clamp((px(hand.x - S.W / 2) - g.x - dx * c.at.s) / (px(S.W) * 0.5), -1, 1),
      clamp((-px(hand.y - S.H / 2) - g.y - dy * c.at.s) / 3.4, -1, 1),
      0,
    );
  } else {
    // nobody there: look about
    const a = S.t * 0.23 + c.top;
    c.look.lerp(at.set(Math.sin(a) * 0.5, Math.sin(a * 1.7) * 0.25, 0), Math.min(1, dt * 2));
  }
}

/* ---------- tapping ---------- */
export function tap(c) {
  if (taps[c.k]) return taps[c.k](c);
  wash(c);
  c.a.tap?.();
  if (c.a.flick !== undefined) c.a.flick = 1.2;
  sound.play('dab');
}

addEventListener('click', (e) => {
  if (e.target.closest('a,button,label')) return;
  const found = over(e.clientX, e.clientY);
  if (!found) return;
  const [c, p] = found;
  Object.assign(hand, { x: e.clientX, y: e.clientY, who: c, until: S.t + 1.6 });
  if (!still) {
    c.a.H.hand.value.set(p.x, p.y, p.z, 1);
    c.a.H.push.value.set(0.55, -0.8, 0);
  }
  tap(c);
  S.dirty = true;
});
