/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything a visitor can do: stir, blow, burst, pull the rings, and the buttons.
import { it } from './state.js';
import { foam, cam, any, $$, still, say } from './stage.js';
import { A, mouse, right, over, ray, reach, fwd, begin, end } from './blow.js';
import { clamp } from '../kit/shape.js';
import { setOff, later } from './studio.js';
import { wake } from '../scene.js';
import { frames, popFrame } from './hung.js';
import { popLetter } from './letters.js';
import { parts, toY } from './shots.js';

/* ---- hands ---- */
it.hold = 0;
it.held = null;
it.ring = null;
const free = (e) => !e.target.closest?.('a, button, input, label, .copy *');
const hits = (d) => {
  let best = null,
    bz = 1e9;
  for (const b of foam.list) {
    if (b.held || b.hide) continue;
    A.copy(b.p).sub(cam.position);
    const z = A.dot(d);
    if (z > 0 && z < bz && A.addScaledVector(d, -z).length() < b.r) {
      best = b;
      bz = z;
    }
  }
  return best;
};
addEventListener(
  'pointermove',
  (e) => {
    if (!it.W) return;
    const d = Math.max(0.008, (e.timeStamp - mouse.s) / 1000 || 0.016),
      k = (2 * Math.tan((cam.fov * Math.PI) / 360) * it.focus) / it.H;
    mouse.s = e.timeStamp;
    if (mouse.on && d < 0.3)
      mouse.v.lerp(
        A.copy(right)
          .multiplyScalar(((e.clientX - mouse.x) / d) * k)
          .addScaledVector(over, (-(e.clientY - mouse.y) / d) * k),
        0.5,
      );
    mouse.on = 1;
    it.eye = reach(e.clientX, e.clientY, 1000);
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.d.copy(ray(e.clientX, e.clientY));
    if (
      it.held &&
      Math.hypot(e.clientX - it.held.x, e.clientY - it.held.y) > 14 &&
      e.pointerType !== 'mouse'
    ) {
      clearTimeout(it.hold);
      if (!it.blow) it.held = null;
    }
    if (it.ring && it.ring.id === e.pointerId)
      it.ring.f.stretch = clamp(it.ring.s - ((e.clientY - it.ring.y) * k) / (it.ring.f.R * 1.1), 0, 1);
  },
  { passive: true },
);
addEventListener('pointerdown', (e) => {
  if (e.button || !free(e)) return;
  const d = ray(e.clientX, e.clientY);
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.d.copy(d);
  mouse.v.set(0, 0, 0);
  const b = hits(d);
  if (b) {
    if (b === it.bom.b) setOff();
    else if (b.tile != null) {
      foam.kick(b, 0.2, any() - 0.5, 1);
      finish();
    } else if (!b.pin) foam.pop(b);
    else foam.kick(b, 0.2);
    wake();
    return;
  }
  if (it.crew.poke(cam.position, d)) return wake();
  const f = frames.find((f) => f.id === 'rings');
  if (f && f.g.visible) {
    const p = reach(e.clientX, e.clientY, A.copy(f.g.position).sub(cam.position).dot(fwd)).sub(f.g.position);
    if (Math.abs(p.dot(right)) < f.R * 1.2 && Math.abs(p.y - f.gap / 2) < f.R * 0.6) {
      it.ring = { f, y: e.clientY, s: f.stretch || 0, id: e.pointerId };
      return;
    }
  }
  it.held = { x: e.clientX, y: e.clientY };
  clearTimeout(it.hold);
  it.hold = setTimeout(
    () => {
      if (it.held && begin(it.held.x, it.held.y)) wake();
    },
    e.pointerType === 'mouse' ? 40 : 190,
  );
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(k, (e) => {
    if (it.ring?.id === e.pointerId) it.ring = null;
    clearTimeout(it.hold);
    it.held = null;
    if (it.blow && !it.blow.auto) end();
  });
addEventListener('contextmenu', (e) => {
  if (e.pointerType === 'touch' && !e.target.closest?.('a')) e.preventDefault();
});
const press = (k, on) => $$(`[data-do="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
export function finish() {
  if (!it.word.full && it.bom.t < 0) {
    it.word.full = true;
    it.word.t = still ? 1 : 14;
    it.word.wait = 0;
    it.word.hop = 2;
    say.win();
  }
}
export const DO = {
  bomb: setOff,
  blow: () => {
    end();
    for (let k = 0; k < 60; k++)
      if (begin((0.1 + any() * 0.8) * it.W, (0.12 + any() * 0.72) * it.H, 1)) break;
  },
  dip: () => {
    if (it.N.g.visible)
      it.N.L.forEach((l, i) => {
        if (l.on && l.hole[2] < 0) later(i * 0.07, () => popLetter(i));
      });
    for (const f of frames) if (f.g.visible) popFrame(f);
  },
  pull: () => {
    const f = frames.find((f) => f.id === 'rings');
    f.stretch = f.stretch > 0.5 ? 0 : 1;
    press('pull', f.stretch > 0.5);
  },
};
for (const b of $$('[data-do]'))
  b.addEventListener('click', () => {
    DO[b.dataset.do]?.();
    wake();
  });
for (const a of $$('.raft a'))
  for (const k of ['pointerenter', 'focus'])
    a.addEventListener(k, () => {
      const b = it.raft.list[it.raft.els.indexOf(a)];
      if (b) foam.kick(b, 0.16, any() - 0.5, 1);
      wake();
    });
document.addEventListener('focusin', (e) => {
  const i = parts.findIndex((p) => p.copy.contains(e.target));
  if (i >= 0 && !it.flowing && Math.abs(it.shown - i) > 0.25) scrollTo({ top: toY(i), behavior: 'instant' });
});
