/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor’s hand. Press and drag anywhere on the floor and flour runs out.
import { eye, flour, taps, lamps } from '../stage.js';
import { live } from '../live.js';
import { Line } from '../floor/flour.js';
import { noises, sound } from '../voice.js';
import { field } from './field.js';
import { root } from '../page.js';
import { poke } from '../tick.js';
import { tipOf } from '../floor/lamps.js';
import { smoke } from '../floor/falling.js';

/* the hand. Press and drag anywhere on the floor and flour runs out */
export const hand = { down: false, on: false, x: 0, z: 0, px: 0, py: 0 };
export const place = (e, o = hand) => {
  eye.under((e.clientX / live.W) * 2 - 1, 1 - (e.clientY / live.H) * 2, o);
  return o;
};
function pourTo(x, z) {
  const l = new Line([hand.lx, hand.lz, x, z], { closed: false, w: live.U * 0.14, seed: (hand.seed += 1.7) });
  if (l.len < 0.002) return;
  flour.to();
  l.pour(flour, 0, l.len);
  noises.pour(l.len);
  hand.lx = x;
  hand.lz = z;
}
addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest?.('a, button')) return;
  place(e);
  hand.down = true;
  hand.moved = 0;
  hand.sx = e.clientX;
  hand.sy = e.clientY;
  hand.ax = hand.x;
  hand.az = hand.z;
  hand.touch = e.pointerType === 'touch';
  hand.words = !!e.target.closest?.('p, h2, li');
  hand.field = field.near(hand.x, hand.z);
  hand.id = e.pointerId;
  if (!hand.words && !hand.touch) root.classList.add('pouring');
});
addEventListener(
  'pointermove',
  (e) => {
    if (hand.down && e.pointerId !== hand.id) return;
    place(e);
    hand.idle = 0;
    if (!hand.down) return;
    hand.moved = Math.max(hand.moved, Math.hypot(e.clientX - hand.sx, e.clientY - hand.sy));
    if (!hand.on) {
      if (hand.moved < 6 || hand.words) return;
      hand.on = true;
      hand.seed = 1;
      hand.lx = hand.ax;
      hand.lz = hand.az;
      if (hand.field) field.begin(hand.ax, hand.az);
    }
    if (hand.field) field.go(hand.x, hand.z);
    else
      for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
        const o = place(q, {});
        pourTo(o.x, o.z);
      }
    poke();
  },
  { passive: true },
);
const lift = (e, tapped) => {
  if (e.pointerId !== hand.id || !hand.down) return;
  root.classList.remove('pouring');
  if (hand.on) {
    if (hand.field) field.end();
  } else if (tapped && hand.moved < 9) {
    const x = hand.x,
      z = hand.z;
    for (const f of taps) if (f(x, z)) break;
    poke();
  }
  hand.down = hand.on = false;
};
addEventListener('pointerup', (e) => lift(e, true));
addEventListener('pointercancel', (e) => lift(e, false));
taps.push((x, z) => {
  let best = null,
    m = Math.max(0.05, 30 / live.ppm);
  for (const l of lamps) {
    const t = tipOf(l),
      d =
        Math.min(Math.hypot(l.x - x, l.z - z), Math.hypot(t[0] - x, l.z - t[1] * 0.72 - z)) -
        (l.kind === 'clay' ? 0 : 0.05);
    if (d < m) {
      m = d;
      best = l;
    }
  }
  if (!best) return false;
  best.want = best.want > 0.5 ? 0 : 1;
  best.told = 2;
  if (best.want) sound.play('light');
  else smoke(best);
  return true;
});
