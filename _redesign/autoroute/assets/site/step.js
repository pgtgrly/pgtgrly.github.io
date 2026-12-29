/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time.
import { state } from './state.js';
import { STOPS } from './board.js';
import { U } from './shade.js';
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { pin, LAST, dots, K } from './main.js';
import { H, small, layout, B, S, E, ptr, sway, lv, cam, spots, wantU } from './stage.js';
import { overload } from './modules.js';
import { bang, strange } from './bang.js';
import { move, tiles, drawCrew } from './moves.js';
import { glow, follow } from './glow.js';
import { heat } from './scene.js';

/* ---------- the clock ---------- */
export function step(dt, elapsed = dt) {
  state.time += dt;
  if (pin == null) {
    const w = state.still ? Math.round(wantU()) : wantU();
    state.u = state.still ? w : state.u + (w - state.u) * (1 - Math.exp(-elapsed * 14));
    if (Math.abs(w - state.u) < 0.0004) state.u = w;
  }
  const A = Math.min(LAST, Math.floor(state.u)),
    Z = Math.min(LAST, A + 1),
    fr = state.u - A,
    t = smooth(0.14, 0.86, fr),
    hump = Math.sin(Math.PI * t),
    a = STOPS[layout][A],
    b = STOPS[layout][Z],
    g = 1 - Math.exp(-dt * 5);
  sway.x += (sway.X - sway.x) * g;
  sway.y += (sway.Y - sway.y) * g;
  cam.x = mix(a.x, b.x, t);
  cam.z = mix(a.z, b.z, t);
  // On a short portrait board, put the camera over the display rather
  // than the top of the coil. Keep both screens reachable below the menu.
  if (layout === 'tall' && H < 738)
    cam.z += clamp((738 - H) / 16, 0, 14) * (A === 2 ? 1 - t : Z === 2 ? t : 0);
  cam.w = mix(a.w, b.w, t);
  cam.h = mix(a.h, b.h, t);
  const wide = layout === 'wide',
    dx = b.x - a.x,
    dr = state.still ? 0 : 1;
  cam.tilt = mix(a.tilt, b.tilt, t) + hump * (wide ? 23 : 20) - sway.y * 3.5 * dr;
  cam.yaw =
    mix(a.yaw, b.yaw, t) +
    (wide ? -Math.sign(dx) * hump * 16 : hump * 9) +
    (sway.x * 6 + Math.sin(state.time * 0.23) * 1.1) * dr;
  S.look.lens.blur = mix(a.blur || 5.5, b.blur || 5.5, t) * (small ? 0.8 : 1) + hump * 5;
  cam.zoom = 1 - hump * (wide ? 0.46 : 0.34);
  if (state.shake > 0.01) {
    cam.x += Math.sin(state.time * 71) * state.shake * 1.5;
    cam.z += Math.sin(state.time * 59) * state.shake * 1.5;
    state.shake *= Math.exp(-dt * 4);
  }
  if (state.over != null) {
    state.over += dt / 1.9;
    E.kick[2] = state.over * 1.4;
    const c = S.can,
      q = state.over * 0.035;
    c.scale.set(1 + q + Math.sin(state.time * 90) * q * 0.4, 1 + q * 2.4, 1 + q);
    S.crack.scale.copy(c.scale);
    S.star.rotation.y -= dt * state.over * 22;
    if (Math.random() < state.over * 0.7) {
      const s = S.star.position;
      S.spark(s.x, s.y + 1, s.z, 2, 46);
    }
    if (state.over >= 1) bang();
  } else {
    S.can.scale.lerp(ONE, 1 - Math.exp(-dt * 8));
    S.crack.scale.copy(S.can.scale);
    if (!state.still) S.star.rotation.y -= dt * 0.25;
    if (!state.still && !S.radio && Math.random() < dt * 1.6 && Math.abs(state.u - 2) < 0.4) {
      const s = S.star.position;
      S.spark(s.x, s.y + 1, s.z, 2, 26);
    }
  }
  U.uFlash.value.w = U.uFlash.value.w > 1 ? U.uFlash.value.w * Math.exp(-elapsed * 14) : 0;
  for (let i = 0; i < 2; i++) E.step(clamp(dt / 2, 0.001, 0.03));
  for (let i = 0; i < 6; i++) {
    const q = smooth(1.2, 7.4, E.v[i]);
    lv[i] += (q - lv[i]) * (1 - Math.exp(-dt * 14));
  }
  strange(dt);
  move(dt);
  for (const o of S.crew) drawCrew(o, dt);
  if (S.radio) S.signal.tick(dt, state);
  else tiles(dt);
  if (state.list.length) {
    for (const n of state.list) B.route(n);
    state.wires = true;
    state.list = [];
  }
  if (state.front < 1e4) {
    const L = B.nameLen || 1e3;
    state.front += (dt * L) / 2.1;
    if (state.front > L + 30) state.front = 1e4;
  }
  U.uName.value.y = state.front;
  U.uName.value.w = 0.25 + 0.95 * lv[0];
  U.uTime.value = S.look.time = state.time;
  const sw = state.still ? -0.3 : Math.sin(state.time * 0.31) * 1.5 + sway.x * 0.8;
  const lit = 0.24 + 0.76 * mix(lv[A], lv[Z], t);
  S.key.intensity = 1.7 * lit;
  if (lit < 0.6 !== state.dim) document.documentElement.classList.toggle('dim', (state.dim = lit < 0.6));
  S.scene.environmentIntensity = 0.8 * lit;
  U.uSweep.value.set(sw, 0, 1.15 * lit);
  const lk = smooth(0.75, 0.2, Math.abs(state.u - 4)),
    m = B.big.memory;
  S.lid.position.set(
    m[0],
    4.6 + Math.sin(Math.min(1, lk * 1.05) * Math.PI) * 26 + lk * 16,
    m[1] - lk * (S.lidD * 0.7 + 52),
  );
  S.lid.rotation.x = -lk * 0.9;
  S.lid.visible = lk < 0.995;
  S.aim(cam);
  if (ptr.in) ptr.g = S.ground(ptr.x, ptr.y);
  follow();
  glow(dt);
  S.fly(dt);
  heat();
  if (state.wires) {
    S.rewire(state.probe);
    state.wires = false;
  }
  if (state.prints) {
    S.reprint();
    state.prints = false;
  }
  words(lk);
  const near = Math.round(state.u);
  dots.forEach((q, i) => {
    if ((q.getAttribute('aria-current') === 'true') !== (i === near))
      i === near ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current');
  });
  if (
    near === 2 &&
    state.over == null &&
    !state.still &&
    pin == null &&
    !state.whole &&
    Math.abs(state.u - 2) < 0.02
  ) {
    overload.t = (overload.t || 0) + dt;
    if (overload.t > 13 && !overload.once) {
      overload.once = true;
      overload();
    }
  }
  state.dirty = true;
}
const ONE = new T.Vector3(1, 1, 1);
function words(lk) {
  for (const [e, s] of spots) {
    const d = Math.abs(state.u - s.stop),
      near = d < 0.24;
    let m = near ? S.lay(s.x, s.y, s.z, K) : null;
    // The talk list is printed on the display. Dim the lamps with the
    // circuit and leave the letters readable, even on a cut wire.
    const o = !m ? 0 : s.k === 'blog' ? smooth(0.8, 1, lk) : 1;
    if (m !== s.m) {
      s.m = m;
      if (m) e.style.transform = m;
    }
    const q = (o * smooth(0.24, 0.13, d)).toFixed(2);
    if (q !== s.o) {
      s.o = q;
      e.style.opacity = q;
      e.style.visibility = '';
    }
    const act = d < 0.3;
    if (act !== s.act) {
      s.act = act;
      e.classList.toggle('on', act);
    }
  }
}
