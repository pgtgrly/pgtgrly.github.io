/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room at work: what is in it, what gives way, who is looking at what.
import { whileVisible } from './visible.js';
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { U } from './skin.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { apps } from './apps.js';
import { bookmark, readingApp } from './reader.js';
import { root, q, slow, pin, KEEP } from './page.js';
import {
  canvas,
  acts,
  leaves,
  LAST,
  look,
  tr,
  scene,
  cam,
  soft,
  phone,
  tall,
  B,
  meshes,
  behind,
  build,
  shade,
} from './stage.js';
import { STATE, NOW, mood } from './moods.js';
import { VIEW, lean, aim } from './camera.js';
import { eye, seen, gaze } from './gaze.js';
import { curtains } from './curtains.js';
import { resetTune, bang, bangB, swap, boom } from './bang.js';
import { things } from './things.js';
import { letters } from './letters.js';
import { channel, company } from './crew/company.js';
import { point, poke, calmB, calmed } from './hands.js';

behind.frustumCulled = false;
behind.renderOrder = -10;

/* sound, and the colour it makes on the wall: some of the notes leave a ring on the wallpaper, round the radio */
export const sound = new Sound(plan);
plan.heard = () => {
  const P = B.plan,
    i = state.ring++ % 6;
  U.uRing.value[i].set(P.radio, P.shelf + 0.1, state.time, i);
};
export function tune(app = apps.app, d = 1) {
  resetTune();
  channel(app, d);
  tr.clear();
  state.tunedAt = state.time;
  if (!state.live && root.classList.contains('lit')) tick(0);
}
apps.onFrame(({ app, d }) => tune(app, d));

/* where the reader is */
let pinned = pin || 0;
// On a small screen, give each card enough extra scroll to read its last line.
let cards = [];
function measure() {
  if (!root.classList.contains('lit')) return;
  const top = document.querySelector('.top').getBoundingClientRect().bottom + (state.side ? 18 : 28);
  const knobs = document.querySelector('.knobs').getBoundingClientRect();
  const bottom = (knobs.top > innerHeight / 2 ? knobs.top : innerHeight) - 18;
  for (const leaf of leaves) leaf.style.removeProperty('transform');
  cards = leaves.map((leaf) => {
    const b = leaf.getBoundingClientRect();
    // The shelf and Botch's screen stay in view when a short phone
    // reaches the studio. Longer cards can still scroll to the last link.
    const lip = leaf.classList.contains('four') && tall ? Math.max(top, 0.344 * innerHeight) : top;
    const extra = Math.max(0, Math.ceil(b.height - (bottom - lip)));
    const start = extra ? lip - b.top : clamp(0, lip - b.top, bottom - b.bottom);
    return { start, extra, lip, bottom };
  });
  acts.forEach((a, i) => a.style.setProperty('--extra', cards[i].extra + 'px'));
  state.tops = acts.map((a) => a.offsetTop);
}
const where = () => {
  if (pin != null) return pinned;
  const y = scrollY;
  let i = 0;
  while (i < LAST && y >= state.tops[i + 1] - 1) i++;
  if (i >= LAST) return LAST;
  const from = state.tops[i] + (cards[i]?.extra || 0);
  return i + smooth(0.42, 1, (y - from) / (state.tops[i + 1] - from));
};
function fit() {
  state.W = canvas.clientWidth;
  state.H = canvas.clientHeight;
  if (!state.W || !state.H) return;
  if (innerWidth / innerHeight < 0.9 !== tall) build();
  state.side = !tall && innerWidth >= 500 && (innerHeight < 724 || innerWidth < 1080);
  root.classList.toggle('side', state.side);
  look.scale = state.quality;
  look.size(
    state.W,
    state.H,
    Math.min(devicePixelRatio, phone ? 1.75 : 1.6, Math.sqrt(2.7e6 / (state.W * state.H))),
  );
  tr.size();
  behind.material.uniforms.uAsp.value = state.W / state.H;
  measure();
}
function words(at) {
  const i = Math.round(at),
    d = Math.abs(at - i);
  leaves.forEach((l, k) => {
    const o = k === i ? 1 - smooth(0.29, 0.46, d) : 0;
    const card = cards[k];
    if (card && (card.start || card.extra)) {
      const lift = card.start - clamp(scrollY - state.tops[k], 0, card.extra);
      l.style.transform = 'translateY(' + lift + 'px)';
    }
    l.classList.toggle('on', o > 0.02);
    l.style.opacity = o.toFixed(3);
  });
}
// The view itself persists for under a tenth of a second. The coloured
// outlines in trail.js can drift longer without obscuring the furniture.
const AFTERIMAGE = 0.085;
let since = 0,
  wasU = null,
  rush = 0;
export function draw() {
  const dt = Math.max(since, 0.001);
  tr.u.uDt.value = dt;
  since = 0;
  {
    const v = wasU == null ? 0 : Math.abs(state.u - wasU) / dt,
      to = Math.max(
        AFTERIMAGE * smooth(0.08, 0.6, v),
        bang ? 0.16 * smooth(1.0, 1.3, bang.t) * (1 - smooth(5.6, 6.5, bang.t)) : 0,
      );
    rush = state.live
      ? to > rush
        ? mix(rush, to, 1 - Math.exp(-dt * 12))
        : Math.max(to, rush - dt * 0.5)
      : 0;
    wasU = state.u;
    tr.k.uStick.value = rush * (1 - smooth(LAST - 0.5, LAST - 0.2, state.u));
  }
  if (!state.live) tr.clear();
  mood();
  aim();
  if (state.dirty) shade();
  U.uT.value = state.time;
  look.time = state.time;
  look.render(scene, cam);
}
function tick(dt, shown = true) {
  state.time += dt;
  state.stay += dt;
  const go = where();
  if (pin != null || !state.live) state.u = go;
  else {
    if (Math.abs(go - state.u) > 1.35) {
      state.u = go - Math.sign(go - state.u) * 0.6;
      tr.g.uEase.value = 1;
    }
    state.u += (go - state.u) * (1 - Math.exp(-dt * 12));
    if (Math.abs(go - state.u) < 0.0008) state.u = go;
  }
  state.calmK += ((state.calm ? 1 : 0) - state.calmK) * (state.live ? 1 - Math.exp(-dt * 1.5) : 1);
  if (Math.abs(state.calmK - (state.calm ? 1 : 0)) < 0.002) state.calmK = state.calm ? 1 : 0;
  U.uFlow.value += dt * mix(0.02, 0.2, smooth(0, 1, NOW.s));
  U.uRun.value += dt * 0.3 * smooth(0.08, 0.9, NOW.s);
  since += dt;
  tr.g.uEase.value = Math.max(0, tr.g.uEase.value - dt * 0.8);
  tr.u.uBeat.value += dt * 0.42;
  if (state.time - eye.t > 1.6) eye.on = false;
  lean[0] += ((eye.x - 0.5) * (eye.on ? 1 : 0) - lean[0]) * (1 - Math.exp(-dt * 2));
  lean[1] += ((0.5 - eye.y) * (eye.on ? 1 : 0) - lean[1]) * (1 - Math.exp(-dt * 2));
  mood();
  aim();
  gaze(dt);
  curtains(dt);
  boom(dt);
  things(dt);
  company(dt);
  letters();
  words(go);
  if (sound.at !== Math.round(state.u)) sound.mood(Math.round(state.u));
  if (shown) draw();
}
calmed();
calmB.addEventListener('click', () => {
  state.calm = !state.calm;
  calmed();
  try {
    localStorage.setItem(KEEP, state.calm ? '1' : '0');
  } catch {}
  if (slow) {
    state.live = !state.calm;
    if (state.live) {
      runScene();
    } else {
      stopScene?.();
      state.calmK = 1;
      draw();
    }
  }
});
function reach(i, control) {
  const card = cards[i],
    leaf = leaves[i];
  let offset = 0;
  if (card?.extra && control && leaf.contains(control)) {
    const row = control.closest('.apps-nav'),
      app = row?.parentElement.getBoundingClientRect(),
      room = card.bottom - card.lip,
      b = app && app.height < room - 18 ? app : (row ?? control).getBoundingClientRect();
    offset = clamp(b.bottom - leaf.getBoundingClientRect().top + 10 - room, 0, card.extra);
  }
  scrollTo({ top: state.tops[i] + offset, behavior: 'instant' });
}
addEventListener('focusin', (e) => {
  const l = e.target.closest?.('.leaf');
  if (!l || pin != null || !cards.length) return;
  const i = leaves.indexOf(l);
  if (i < 0) return;
  const target = e.target.getBoundingClientRect();
  const card = cards[i];
  if (Math.abs(state.u - i) < 0.15 && target.top >= card.lip - 2 && target.bottom <= card.bottom + 2) return;
  reach(i, e.target);
});
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || !cards.length) return;
  const i = acts.findIndex((s) => '#' + s.id === a.getAttribute('href'));
  if (i < 0) return;
  e.preventDefault();
  scrollTo({ top: state.tops[i] + (i ? 2 : 0), behavior: 'instant' });
  if (a.classList.contains('skip')) {
    const f = leaves[i];
    f.tabIndex = -1;
    f.focus({ preventScroll: true });
  }
});

let stopScene;
function runScene() {
  stopScene?.();
  stopScene = whileVisible(frame, {
    resume(time) {
      last = time;
    },
  });
}
let last = 0,
  lag = 0,
  good = 0;
function frame(now) {
  if (!state.live) return false;
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  let left = Math.min(raw, 0.25);
  while (left > 0.05) {
    tick(0.05, false);
    left -= 0.05;
  }
  tick(Math.max(left, 0.001));
  if (raw < 1.5 && !window.loading?.walking) {
    if (raw > 0.03) {
      lag++;
      good = 0;
    } else {
      good++;
      lag = Math.max(0, lag - 0.5);
    }
    if (lag > 14 && state.quality > (soft ? 0.3 : 0.5)) {
      state.quality = Math.max(soft ? 0.3 : 0.5, state.quality * 0.84);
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
}
build();
fit();
await Promise.all([document.fonts.ready, look.warm(scene, cam)]);
const restore = bookmark('.act');
root.classList.add('js', 'lit');
measure();
if (pin == null) restore((i, _leaf, control) => reach(i, control));
state.u = where();
if ('ResizeObserver' in window) {
  const size = new ResizeObserver(() => {
    measure();
    words(where());
  });
  for (const leaf of leaves) size.observe(leaf);
}
addEventListener('resize', () => {
  const stop = Math.round(state.u),
    turn = state.W !== canvas.clientWidth;
  fit();
  if (pin == null && turn) reach(stop, readingApp(false) ?? document.activeElement);
  if (!state.live) tick(0.001);
});
addEventListener(
  'scroll',
  () => {
    if (!state.live && pin == null) requestAnimationFrame(() => tick(0.001));
  },
  { passive: true },
);
if (slow) root.classList.add('slow');
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
  return [look.tris, look.calls];
};
// for photographs: a stop is held still, and time moves only when asked to
function posed() {
  window.world = {
    run,
    tick,
    tr,
    U,
    NOW,
    eye,
    seen,
    poke,
    look,
    meshes,
    VIEW,
    STATE,
    get B() {
      return B;
    },
    go(v) {
      pinned = v;
    },
    resize() {
      look.size(state.W, state.H, 1);
      tr.size();
    },
    look_at(x, y) {
      point({ clientX: x * state.W, clientY: y * state.H });
    },
    set(k, v) {
      ({
        calm: () => {
          state.calm = v;
          state.calmK = v ? 1 : 0;
        },
        word: () => {
          if (state.word !== v) swap();
        },
        says: () => {
          state.says = v;
        },
      })[k]();
    },
    bang() {
      bangB.click();
    },
  };
  window.photograph = (at, n = 20) => {
    pinned = state.u = at;
    const i = Math.min(LAST, Math.round(at));
    scrollTo({ top: state.tops[i] + (i ? 2 : 0), behavior: 'instant' });
    tr.clear();
    return run(n);
  };
  document.fonts?.ready.then(() => {
    fit();
    photograph(pinned, +(q.get('warm') || 40));
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  });
}
if (pin != null) posed();
else {
  tick(0.016);
  if (state.live) runScene();
}
