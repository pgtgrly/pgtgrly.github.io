/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time.

// a picture that does not move is drawn again when somebody has done something
import { still, quiet, pin, clamp } from './page.js';
import { live } from './live.js';
import { keep } from './mornings.js';
import { layout, build, finish } from './line/layout.js';
import { sowDots, line, pourLine } from './line/line.js';
import { where, wanted, look1 } from './line/journey.js';
import { WAY, uOf, LONG, yOf } from './way.js';
import { time, view, eye, F, look, air, puff, every, flour, scene } from './stage.js';
import { light } from './daylight.js';
import { words } from './frames.js';
import { places } from './line/place.js';
import { pouring, dust } from './floor/falling.js';
import './stops/hand.js';
import { creatures } from './animals/creatures.js';
import { drawLamps } from './floor/lamps.js';
import { sound } from './voice.js';
export const poke = () => {
  if (still)
    requestAnimationFrame(() => {
      tick(0.05);
      draw();
    });
};
export const tomorrow = () => {
  live.mornings++;
  keep();
  scrollTo({ top: 0, behavior: 'instant' });
  live.us = 0;
  layout(true);
  poke();
};
/* every frame */
live.last = 0;
function follow(dt) {
  if (!live.plan.done) {
    if (quiet || live.us > 0.02) build('all');
    else build();
    if (live.plan.done && !live.after) finish();
  }
  if (live.plan.done && !live.after) finish();
  if (live.after) sowDots();
  const [j, t] = (live.leg = where(live.us));
  let to = live.plan.done ? wanted(j, t) : line.len;
  if (quiet) {
    pourLine(to);
    line.pouring = pin != null && t > 0.02 && t < 0.98 && line.drawn < line.len - 0.01;
    return;
  }
  // nobody has to scroll for a pattern to be finished, once it is begun and in sight
  const p = live.plan.parts.find((p) => p.m0 <= line.drawn + 1e-4 && p.m1 > line.drawn + 1e-3);
  if (p && !p.chain && (t > 0.7 || p.id !== WAY[j + 1]?.id) && line.drawn > p.m0 + 0.01)
    to = Math.max(to, p.m1);
  const gap = to - line.drawn;
  line.pouring = gap > 0.004;
  if (gap > 0)
    pourLine(
      line.drawn +
        Math.min(
          gap,
          Math.max(gap * (1 - Math.exp(-dt * 2.6)), dt * (line.drawn < live.plan.parts[0].len ? 7 : 1.1)),
        ),
    );
}
let heard = 0; // the stop the music is playing for
export function tick(dt, elapsed = dt) {
  time.value += dt;
  live.u = uOf(clamp(scrollY / live.H, 0, LONG));
  if (still)
    live.u = WAY.reduce(
      (a, n) => (Math.abs(n.u - live.u) < Math.abs(a - live.u) && n.id !== 'all' ? n.u : a),
      0,
    );
  if (pin != null && live.held != null) live.u = live.held;
  // The camera follows the reader in real time, even when the powder
  // and cloth have to take smaller steps on a slow device.
  live.us =
    quiet || Math.abs(live.u - live.us) < 0.005
      ? live.u
      : live.us + (live.u - live.us) * (1 - Math.exp(-elapsed * 13));
  follow(dt);
  if (Math.round(live.us) !== heard) sound.mood((heard = Math.round(live.us)));
  look1(...live.leg, view);
  if (live.jolt > 0) {
    live.jolt = Math.max(0, live.jolt - dt * 2.2);
    const k = live.jolt * live.jolt * view.w * 0.012;
    view.x += Math.sin(time.value * 71) * k;
    view.z += Math.sin(time.value * 57 + 1) * k;
  }
  view.h = (view.w * live.H) / live.W;
  live.ppm = live.W / view.w;
  eye.see(view.x, view.z, view.w, view.h, view.low, view.turn);
  F.uEye.value.copy(eye.cam.position);
  light();
  F.uTexel.value = view.w / look.W;
  words();
  const k = look.H / live.H,
    px = clamp(live.ppm * 0.0024, 1.2, 5) * k;
  air.u.uPx.value = px;
  puff.u.uPx.value = Math.min(live.ppm, 1400) * 0.1 * k;
  look.lens.ao[0] = 0.05 * Math.max(1, view.w / 2.4);
  look.lens.ao[2] = eye.up * 3.6;
  const c = Math.hypot(view.w, view.h) * (0.5 + view.low * 1.7);
  for (const t of live.tiles) {
    const dx = Math.max(0, Math.abs(t.x - view.x) - t.w / 2),
      dz = Math.max(0, Math.abs(t.z - view.z) - t.h / 2);
    t.mesh.visible = Math.hypot(dx, dz) < c;
  }
  for (const p of places) {
    const n = WAY.findIndex((n) => n.id === p.id);
    if (
      (!p.seen && live.after && (n === live.leg[0] || (n === live.leg[0] + 1 && live.leg[1] > 0.74))) ||
      (!p.seen && n === 0)
    )
      p.seen = true;
    if (p.seen || (quiet && n <= live.leg[0])) p.run(dt, quiet && !p.live);
  }
  pouring(dt);
  dust(dt);
  for (const f of every) f(dt);
  creatures(dt);
  drawLamps(dt);
  air.send();
  puff.send();
  for (const t of live.tiles)
    if (t.mesh.visible) {
      const l = Math.max(0, Math.log2(t.tpm * F.uTexel.value) - 0.1);
      t.mesh.u.uLod.value = l;
      const near = l === 0 && view.low < 0.01;
      flour.sharp(t, near);
      if (t.dirty && !near) flour.shrink(t);
    }
}
export const draw = () => {
  look.time = time.value;
  look.render(scene, eye.cam);
};
function go(n) {
  for (let i = 0; i < n; i++) tick(0.05);
}
window.world = {
  run: (n) => {
    go(n);
    draw();
  },
  live: null,
};
window.photograph = (v, warm = 0) => {
  live.held = v;
  scrollTo(0, yOf(v) * live.H);
  go(1 + Math.min(warm, 4));
  draw();
  return look.tris + ',' + look.calls;
};
