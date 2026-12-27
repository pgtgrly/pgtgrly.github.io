/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: animals look at it, fur bends under it, and the pattern comes off where it strokes.
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { V3 } from './coat.js';
import { touch } from './animals/touch.js';
import { S, px, cam, pin, still, OVER } from './set.js';
import { acts } from './cast.js';
import { taps } from './studio.js';
import { sound } from './noises.js';

const CLICK = 8, // pixels a hand may move and still be tapping
  hand = { x: 0, y: 0, vx: 0, vy: 0, x0: 0, y0: 0, here: false, down: false, moved: false, fine: true },
  ray = new T.Raycaster(),
  at = V3();
let idle = 0, // seconds since it last moved
  brushed = 0;

/* ---------- what is under it ---------- */
function feel(c, x, y) {
  ray.setFromCamera(at.set((x / S.W) * 2 - 1, -((y - S.H / 2) / (S.H * (1 + OVER * 2))) * 2, 0), cam);
  const from = ray.ray.origin.clone().sub(c.a.group.position).divideScalar(c.at.s);
  return touch(c.a, from, ray.ray.direction);
}
// the animal at a place on the screen, and where on its skin
export function over(x, y) {
  for (const c of [...acts].reverse()) {
    const p = c.a && c.seen && feel(c, x, y);
    if (p) return [c, p];
  }
  return null;
}

/* ---------- where everybody looks ---------- */
export function look(c, dt) {
  if (still && pin == null) c.look.set(0, 0, 0);
  else if (hand.here) {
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

/* ---------- stroking ---------- */
const settle = (c, dt) => (c.a.H.hand.value.w *= Math.exp(-dt * 2.2));
export function stroke(dt) {
  idle += dt;
  if (!hand.moved && !hand.down) {
    for (const c of acts) {
      if (c.a) settle(c, dt);
      if (idle > 0.5) c.hot = false;
    }
    return;
  }
  hand.moved = false;
  const found = over(hand.x, hand.y);
  for (const c of acts) {
    c.hot = found?.[0] === c;
    if (c.a && !c.hot) settle(c, dt);
  }
  document.body.classList.toggle('onfur', !!found);
  if (!found) return;
  const [c, p] = found,
    fur = c.a.H,
    speed = Math.hypot(hand.vx, hand.vy);
  fur.hand.value.set(p.x, p.y, p.z, Math.min(1.1, fur.hand.value.w + speed * 0.05));
  fur.push.value.lerp(at.set(clamp(hand.vx * 0.08, -1.2, 1.2), clamp(-hand.vy * 0.08, -1.2, 1.2), 0), 0.4);
  if (speed <= 1 || S.t - brushed < 0.05 || !(hand.down || hand.fine)) return;
  brushed = S.t;
  c.w.postMessage({
    t: 'wipe',
    p: [p.x, p.y, p.z],
    r: (hand.down ? 0.62 : 0.4) / Math.max(0.75, c.at.s),
    soft: !hand.down,
  });
  if (c.a.flick !== undefined) c.a.flick = 1;
  sound.play('fur', { gap: 0.16, gain: Math.min(1, speed / 40), pan: (hand.x / S.W - 0.5) * 1.2 });
}

/* ---------- tapping ---------- */
export function tap(c) {
  if (taps[c.k]) return taps[c.k](c);
  c.a.tap?.();
  if (c.a.flick !== undefined) c.a.flick = 1.2;
  sound.play('dab');
}

/* ---------- the hand itself ---------- */
const quiet = { passive: true };
addEventListener(
  'pointermove',
  (e) => {
    Object.assign(hand, {
      vx: e.clientX - hand.x,
      vy: e.clientY - hand.y,
      x: e.clientX,
      y: e.clientY,
      here: true,
      moved: true,
      fine: e.pointerType !== 'touch',
    });
    idle = 0;
  },
  quiet,
);
addEventListener(
  'pointerdown',
  (e) =>
    Object.assign(hand, {
      x: e.clientX,
      y: e.clientY,
      x0: e.clientX,
      y0: e.clientY,
      vx: 0,
      vy: 0,
      here: true,
      moved: true,
      down: !e.target.closest('a,button,input,label,.knob'),
    }),
  quiet,
);
const up = (e) => {
  const tapped = hand.down && e.type === 'pointerup';
  hand.down = false;
  if (tapped && Math.hypot(e.clientX - hand.x0, e.clientY - hand.y0) < CLICK) {
    const found = over(e.clientX, e.clientY);
    if (found) tap(found[0]);
  }
  if (e.pointerType === 'touch') hand.here = false;
};
addEventListener('pointerup', up, quiet);
addEventListener('pointercancel', up, quiet);
document.addEventListener('mouseleave', () => (hand.here = false));
// with a keyboard, they look at whatever has the focus
document.addEventListener('focusin', (e) => {
  const b = e.target.getBoundingClientRect();
  if (b.width) Object.assign(hand, { x: b.left + b.width / 2, y: b.top + b.height / 2, here: true });
});
