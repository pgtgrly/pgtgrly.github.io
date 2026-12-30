/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The long count, as a stone machine set to today: the clock, and how the page keeps up with it.
import { compileScene, early } from './linking.js';
import { whileVisible } from './visible.js';
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';

import { S } from './stone.js';
import { view } from './air.js';
import { bookmark, readingApp } from './reader.js';
import { root, q, slow, pin, low, signal } from './page.js';
import { LAST, look, r, scene, cam, gl, soft, SH, sunT } from './stage.js';
import { C, A, beam, build } from './built.js';
import { HOUR, NOW, hour, shade } from './hour.js';
import { TODAY, machine } from './machine.js';
import { noise, wipeAt } from './hands.js';
import { fuse, after, acts4 } from './acts.js';
import { arrive, settle, VIEW, aim, reflect, where, fit, words, lit } from './view.js';
import { see, unsee } from './lots.js';
import { strayed } from './sight.js';

// The sun projects linearly. Even its smallest depth bias spans more
// than sixty steps in a 16-bit map.
sunT.depthTexture = new T.DepthTexture(SH, SH, T.UnsignedShortType);
sunT.depthTexture.compareFunction = 515;
sunT.depthTexture.minFilter = sunT.depthTexture.magFilter = T.LinearFilter;
S.uShT.value = sunT.depthTexture;
S.uShPx.value = 1 / SH;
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
export function tick(dt, shown = true, elapsed = dt) {
  state.time += dt;
  const go = (state.reading = where());
  if (pin != null || !state.live) state.u = go;
  else {
    state.u += (go - state.u) * (1 - Math.exp(-8 * elapsed));
    if (Math.abs(go - state.u) < 0.0008) state.u = go;
  }
  if (state.time - state.touched > 1.8) state.touch3 = null;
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
  if (shown && !(state.live && window.loading?.busy)) draw(); // behind the loader nobody sees it
}
let last = 0,
  lag = 0,
  good = 0;
function frame(t) {
  if (!state.live) return false;
  const raw = Math.max(0, t - last) / 1000;
  last = t;
  tick(clamp(raw, 0.001, soft ? 0.25 : 0.1), true, raw);
  if (raw < 1.5 && !window.loading?.busy) {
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
    } else if (!low && good > 600 && state.quality < 1 && !soft) {
      state.quality = Math.min(1, state.quality * 1.12);
      good = 0;
      fit();
      tick(0.001);
    }
  }
}
build();
fit();
hour();
aim();
if (early(gl)) await compileScene(r, scene, cam);
window.loading?.wait(look.fetch(scene, cam));
if (signal.aborted) throw signal.reason;
const restore = bookmark('.act');
root.classList.add('js', 'lit');
if (slow) root.classList.add('slow');
fit();
restore(arrive);
state.u = where();
// The days count up to today, once somebody can see them.
const lately = () => {
  if (state.live && pin == null && state.u < 0.5) state.n = TODAY - 17;
};
lately();
if (window.loading?.on) window.loading.opened.then(lately);
let waiting = 0;
const redraw = () => {
  if (state.live || pin != null || document.hidden || waiting) return;
  waiting = requestAnimationFrame(() => {
    waiting = 0;
    tick(0.001);
  });
};
addEventListener(
  'resize',
  () => {
    const turned = state.W !== document.querySelector('.stage').clientWidth;
    const i = Math.round(state.reading ?? state.u);
    fit();
    if (turned && pin == null) arrive(i, null, i === 3 && readingApp(false));
    redraw();
  },
  { signal },
);
addEventListener('scroll', redraw, { passive: true, signal });
document.addEventListener('visibilitychange', redraw, { signal });
signal.addEventListener('abort', () => {
  cancelAnimationFrame(waiting);
  state.mirror?.dispose();
  sunT.dispose();
  r.dispose();
});
if (pin == null) {
  tick(0.016);
  if (state.live)
    whileVisible(frame, {
      signal,
      resume(time) {
        last = time;
      },
    });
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
