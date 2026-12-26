/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your fingers: they write, they push drops together, they knock where somebody is behind the glass, and where one rests the mist closes again under a breath.
import { clamp } from './kit/shape.js';
import { now, still, root, HELLO } from './page.js';

const REST = 0.55; // seconds without moving, and it is a breath

export function fingers(w, acts, idle) {
  const { water, dice, say, breath, written } = w,
    down = new Map(), // the fingers that are on the glass
    window_ = acts[HELLO],
    at = (e) => [e.clientX / now.H, e.clientY / now.H],
    wide = (e) =>
      (e.pointerType === 'mouse' ? 0.017 : 0.021) *
      (e.pointerType === 'pen' && e.pressure ? 0.6 + e.pressure : 1),
    again = () => still && requestAnimationFrame(() => w.run(1));

  addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('a,button')) return;
    const [x, y] = at(e);
    idle.touched();
    w.hand = [x, y];
    const act = acts[written.stop],
      answer = act?.press?.(x, y);
    if (answer === 'hold') down.set(e.pointerId, { act });
    if (answer) return again();
    const up = window_.slid(x, y) ?? 0,
      f = { x, y: y + up, water: 0, since: performance.now(), moved: 0 };
    down.set(e.pointerId, f);
    const R = wide(e);
    water.rub(f.x, f.y, f.x, f.y, R, 1, 1);
    water.near(f.x, f.y, R * 1.3, (d) => (d.gone = 1));
    f.rest = setTimeout(() => {
      if (!down.has(e.pointerId) || f.moved > 0.012) return;
      breath.puff(f.x, f.y, 0.17, { stay: 1.4, strength: 1.2 });
      act.breathe?.(f.x, f.y);
      say('breath', { gain: 0.6 });
      again();
    }, REST * 1000);
    again();
  });

  addEventListener('pointermove', (e) => {
    const f = down.get(e.pointerId),
      [x, y0] = at(e),
      up = window_.slid(x, y0),
      y = y0 + (up ?? 0);
    w.hand = [x, y0];
    if (!f) {
      // a mouse that only passes by sets the big drops running
      if (e.pointerType === 'mouse')
        water.near(x, y, 0.03, (d) => {
          if (d.run || d.R <= 0.0048) return;
          d.run = true;
          d.tick = 0;
        });
      return;
    }
    idle.touched();
    if (f.act) {
      f.act.move(x, y0);
      return again();
    }
    if (up === null) return Object.assign(f, { x, y });
    const l = Math.hypot(x - f.x, y - f.y);
    if (l < 0.001) return;
    f.moved += l;
    const R = wide(e);
    water.rub(f.x, f.y, x, y, R, 1, 1);
    // what it takes along gathers under the fingertip, until it runs
    water.near(x, y, R * 1.2, (d) => {
      f.water += d.R ** 3;
      d.gone = 1;
    });
    f.water += l * 2.2e-6;
    if (f.water > 3.4e-7 && dice() < 0.3) {
      water.drop(x + (dice() - 0.5) * R, y + R * 0.9, Math.min(0.012, Math.cbrt(f.water)), {
        wait: 0.3 + dice() * 2,
        slow: 0.05 + dice() * 0.14,
        odd: 0.4,
      });
      f.water = 0;
    }
    say('squeak', { gain: clamp(l * 12, 0.1, 1), pan: (x / now.A) * 1.2 - 0.6, gap: 0.16 });
    f.x = x;
    f.y = y;
    again();
  });

  for (const over of ['pointerup', 'pointercancel'])
    addEventListener(over, (e) => {
      const f = down.get(e.pointerId);
      clearTimeout(f?.rest);
      f?.act?.leave();
      down.delete(e.pointerId);
      if (e.pointerType !== 'mouse') setTimeout(() => (w.hand = null), 2500);
    });
  root.addEventListener('pointerleave', () => (w.hand = null));
  addEventListener('deviceorientation', (e) => {
    if (e.gamma != null) w.tilt = clamp(e.gamma / 45, -1, 1);
  });
}
