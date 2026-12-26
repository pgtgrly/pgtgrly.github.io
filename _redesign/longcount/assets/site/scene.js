/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The long count, as a stone machine set to today: the clock, and how the page keeps up with it.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { read, dayOf, dateOf } from './count.js';
import { S } from './stone.js';
import { view } from './air.js';
import { root, q, slow, pin } from './page.js';
import { canvas, LAST, look, r, scene, cam, gl, soft, SH, sunT } from './stage.js';
import { C, A, beam, build } from './built.js';
import { HOUR, NOW, hour, shade } from './hour.js';
import { born, said, TODAY, ROUND, machine, longDate } from './machine.js';
import { noise, hold, letGo, wipeAt, drop } from './hands.js';
import { fuse, after, acts4 } from './acts.js';
import { settle, VIEW, lean, hand, aim, reflect, where, fit, words, lit } from './view.js';
import { see, unsee } from './lots.js';
import { strayed } from './sight.js';

sunT.depthTexture = new T.DepthTexture(SH, SH, T.UnsignedIntType);
sunT.depthTexture.compareFunction = 515;
sunT.depthTexture.minFilter = sunT.depthTexture.magFilter = T.LinearFilter;
S.uShT.value = sunT.depthTexture;
S.uShPx.value = 1 / SH;
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
canvas.addEventListener('pointerleave', () => {
  state.touch3 = null;
});
born?.addEventListener('change', () => {
  const [y, m, d] = born.value.split('-').map(Number);
  if (!y || y < 100) return;
  const day = dayOf(y, m, d);
  let back = day + ROUND;
  while (back <= TODAY) back += ROUND;
  hold(day, 1.15);
  said.textContent = `That day was ${read(day).name}. The wheels stand like that again on ${longDate(dateOf(back))}.`;
});
for (const li of document.querySelectorAll('[data-on]')) {
  const [y, m, d] = li.dataset.on.split('-').map(Number),
    day = dayOf(y, m, d),
    a = li.querySelector('a'),
    go = () => hold(day, 1.8);
  li.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'touch') go();
  });
  li.addEventListener('pointerleave', letGo);
  a.addEventListener('focus', go);
  a.addEventListener('blur', letGo);
}
const VP = new T.Matrix4();
function draw() {
  aim();
  scene.updateMatrixWorld();
  if (state.dirty || strayed()) shade();
  reflect();
  S.uEye.value.copy(cam.position);
  view.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
  beam.bake(r, cam);
  look.time = state.time;
  look.U.uSunD.value.copy(S.uSun.value);
  see(
    C.all,
    VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    lit,
    cam.position,
    cam.projectionMatrix.elements[5] * look.H * 0.5,
  );
  look.render(scene, cam);
  unsee();
}
export function tick(dt, shown = true) {
  state.time += dt;
  const go = where();
  if (pin != null || !state.live) state.u = go;
  else {
    if (Math.abs(go - state.u) > 1.6) state.u = go - Math.sign(go - state.u) * 1.1;
    const m = clamp(Math.abs(go - state.u) * 1.1, 0.4, 1.1) * dt;
    state.u += clamp((go - state.u) * (1 - Math.exp(-dt * 6)), -m, m);
    if (Math.abs(go - state.u) < 0.0008) state.u = go;
  }
  lean[0] += ((hand.on ? hand.x - 0.5 : 0) - lean[0]) * (1 - Math.exp(-dt * 2));
  lean[1] += ((hand.on ? 0.5 - hand.y : 0) - lean[1]) * (1 - Math.exp(-dt * 2));
  hour();
  acts4(dt);
  machine(dt);
  A.step(state.time, dt, state.live, {
    night: NOW.stars || 0,
    rain: NOW.rain || 0,
    sun: S.uSun.value,
    hand: state.touch3,
    wild: state.wild ? 1 : 0,
  });
  noise.step(state.speed, state.n, { rain: NOW.rain || 0, night: NOW.stars || 0, pour: view.uPour.value });
  if (state.live && state.time > state.stale) {
    state.stale = state.time + 0.12;
    state.dirty = true;
  }
  words(go);
  if (shown) draw();
}
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    hand.x = e.clientX / state.W;
    hand.y = e.clientY / state.H;
    hand.on = true;
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  hand.on = false;
});
let last = 0,
  lag = 0,
  good = 0;
function frame(t) {
  if (!state.live) return;
  const raw = Math.max(0, t - last) / 1000;
  last = t;
  if (document.hidden) {
    requestAnimationFrame(frame);
    return;
  }
  tick(clamp(raw, 0.001, soft ? 0.25 : 0.1));
  if (raw < 1.5) {
    if (raw > 0.03) {
      lag++;
      good = 0;
    } else {
      good++;
      lag = Math.max(0, lag - 0.5);
    }
    if (lag > 14 && state.quality > (soft ? 0.28 : 0.5)) {
      state.quality = Math.max(soft ? 0.28 : 0.5, state.quality * 0.84);
      lag = 0;
      fit();
      tick(0.001); // a new size empties the canvas
    } else if (good > 600 && state.quality < 1 && !soft) {
      state.quality = Math.min(1, state.quality * 1.12);
      good = 0;
      fit();
      tick(0.001);
    }
  }
  requestAnimationFrame(frame);
}
build();
fit();
hour();
aim();
if (gl.getExtension('KHR_parallel_shader_compile'))
  await Promise.race([r.compileAsync(scene, cam), new Promise((go) => setTimeout(go, 15000))]);
fit();
state.u = where();
if (state.live && pin == null && state.u < 0.5) state.n = TODAY - 17;
addEventListener('resize', () => {
  fit();
  if (!state.live) tick(0.001);
});
addEventListener(
  'scroll',
  () => {
    if (!state.live && pin == null) requestAnimationFrame(() => tick(0.001));
  },
  { passive: true },
);
root.classList.add('lit');
if (slow) root.classList.add('slow');
if (pin == null) {
  tick(0.016);
  if (state.live) {
    last = performance.now();
    requestAnimationFrame(frame);
  }
} else {
  const run = (k) => {
    for (let i = 0; i < k; i++) tick(0.05, i === k - 1);
    return [look.tris, look.calls];
  };
  window.world = {
    run,
    tick,
    S,
    look,
    VIEW,
    HOUR,
    view,
    cam,
    get A() {
      return A;
    },
    after,
    wipeAt,
    peek(v) {
      state.peek = v;
    },
    fuse: () => fuse.click(),
    rich(v) {
      state.live = v;
    },
    get C() {
      return C;
    },
    hold(d) {
      state.held = d;
    },
    day: () => state.n,
    TODAY,
    go(v) {
      state.pinned = v;
    },
  };
  window.photograph = (at, k = 20) => {
    state.pinned = state.u = at;
    settle();
    const i = Math.min(LAST, Math.round(at));
    scrollTo({ top: state.tops[i] + (i ? 2 : 0), behavior: 'instant' });
    return run(k);
  };
  document.fonts?.ready.then(() => {
    fit();
    photograph(state.pinned, +(q.get('warm') || 60));
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  });
}
