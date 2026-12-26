/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a finger does: turns a wheel, wipes the stone, drops water on it.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { XT, XH, Y0, ZW } from './court.js';
import { noises } from './sound.js';
import { root, V } from './page.js';
import { canvas, $, cam, cx, wipe } from './stage.js';
import { tall } from './built.js';
import { T2 } from './machine.js';
import { tick } from './scene.js';

/* what a hand can do: turn a wheel, wipe the stone, let the water in, ask for a birthday, point at a post */
export const noise = noises($('[data-sound]')),
  ray = new T.Raycaster(),
  P2 = new T.Vector2(),
  flat = new T.Plane(),
  hitP = V();
export let grip = null,
  heldY = 0;
const point = (x, y, z) => {
  P2.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2);
  ray.setFromCamera(P2, cam);
  flat.setComponents(0, 0, 1, -z);
  return ray.ray.intersectPlane(flat, hitP);
};
const wheelAt = (x, y) => {
  const p = point(x, y, ZW + 0.1);
  if (!p) return null;
  for (const [w, cxx, r, per] of [
    [0, XT, 1.86, -260],
    [1, XH, 2.62, 365],
  ]) {
    const d = Math.hypot(p.x - cxx, p.y - Y0);
    if (d < r && d > 0.12) return { w, a: Math.atan2(p.y - Y0, p.x - cxx), per, x: cxx };
  }
  return null;
};
export const hold = (d, r = 2.6) => {
    state.held = d;
    state.rate = r;
    heldY = scrollY;
    if (!state.live) tick(0.001);
  },
  letGo = () => {
    state.held = null;
    state.rate = 2.6;
    if (!state.live) tick(0.001);
  };
export function wipeAt(x, y) {
  const p = point(x, y, 1.05);
  if (!p) return;
  const px = ((p.x + 6) / 12) * 384,
    py = 208 - (p.y / 6.5) * 208,
    r = tall ? 15 : 13,
    g = cx.createRadialGradient(px, py, 1, px, py, r);
  g.addColorStop(0, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = g;
  cx.beginPath();
  cx.arc(px, py, r, 0, 7);
  cx.fill();
  wipe.needsUpdate = true;
}

canvas.addEventListener('pointerdown', (e) => {
  const g = wheelAt(e.clientX, e.clientY);
  if (e.pointerType === 'touch') wipeAt(e.clientX, e.clientY);
  if (!g || state.wild) return;
  grip = {
    ...g,
    id: e.pointerId,
    day: state.held ?? state.n,
    v: 0,
    t: performance.now(),
    x0: e.clientX,
    y0: e.clientY,
    sure: e.pointerType !== 'touch',
  };
  if (grip.sure) {
    canvas.setPointerCapture(e.pointerId);
    root.classList.add('grab');
  }
});
canvas.addEventListener(
  'pointermove',
  (e) => {
    if (!state.W) return;
    const p = point(e.clientX, e.clientY, 1.05);
    state.touch3 = p ? p.clone() : null;
    if (grip && e.pointerId === grip.id) {
      if (!grip.sure) {
        if (Math.hypot(e.clientX - grip.x0, e.clientY - grip.y0) < 9) return;
        grip.sure = true;
      }
      const q2 = point(e.clientX, e.clientY, ZW + 0.1);
      let da = Math.atan2(q2.y - Y0, q2.x - grip.x) - grip.a;
      da -= Math.round(da / T2) * T2;
      grip.a += da;
      const days = (da / T2) * grip.per,
        t = performance.now();
      grip.day += days;
      grip.v = mix(grip.v, days / Math.max(0.008, (t - grip.t) / 1000), 0.35);
      grip.t = t;
      hold(grip.day, 16);
      return;
    }
    if (e.buttons || e.pointerType !== 'touch') wipeAt(e.clientX, e.clientY);
    if (e.pointerType !== 'touch') canvas.style.cursor = wheelAt(e.clientX, e.clientY) ? 'grab' : '';
  },
  { passive: true },
);
export const drop = (e) => {
  if (!grip || e.pointerId !== grip.id) return;
  if (grip.sure) {
    state.spinOff = performance.now() - grip.t < 90 ? clamp(grip.v, -900, 900) : 0;
    if (Math.abs(state.spinOff) < 3 || !state.live) {
      state.spinOff = 0;
      hold(Math.round(state.held ?? state.n), 7);
    }
  }
  grip = null;
  root.classList.remove('grab');
};
