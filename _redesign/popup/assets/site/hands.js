/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hands: what lies under the pointer, pulling, pressing, turning a page, and the keyboard.
import { ndc, ray, mouse } from './view.js';
import { state } from './state.js';
import { cam, phone, PW, PH } from './lamp.js';
import { pops, N, step, where } from './place.js';
import { V } from './kit/geo.js';
import { clamp, mix } from './kit/shape.js';
import { reduced, root, still, canvas, PI, band } from './page.js';
import * as T from './kit/three.min.js';
import { sheets } from './leaves.js';
import { later } from './scene.js';
import { tick } from './turning.js';
import { sound } from './noise.js';

/* hands */
const cast = (x, y) => {
  ndc.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2);
  ray.setFromCamera(ndc, cam);
  return ray.ray;
};
const pick = (x, y) => {
  cast(x, y);
  const p = pops[state.current];
  if (!p || (state.pos % 1 > 0.02 && state.pos % 1 < 0.98)) return null;
  let best = null,
    bd = 1e9;
  for (const h of p.grab) {
    if (!h.m.visible) continue;
    const i = ray.intersectObject(h.m, false)[0];
    if (i && i.distance < bd) {
      bd = i.distance;
      best = { ...h, at: i.point, p };
    }
  }
  if (!best)
    for (const g of p.grab)
      if (g.size || g.kind === 'pull') {
        const h = { ...g, p };
        const c = V().setFromMatrixPosition(h.m.matrixWorld);
        if (h.kind === 'pull' && !h.size) c.z += 2.4 * h.p.S;
        const s = c.clone().project(cam),
          dx = (s.x * 0.5 + 0.5) * state.W - x,
          dy = (0.5 - s.y * 0.5) * state.H - y;
        if (Math.hypot(dx, dy) < (phone ? 34 : 26) * (h.size || 1)) return { ...h, at: c, p };
      }
  return best;
};
const go = (i) => {
  i = clamp(i, 0, N - 1);
  const y = i * step();
  if (reduced) return scrollTo(0, y);
  glide(y);
};
state.gl0 = 0;
const glide = (y, dur) => {
  cancelAnimationFrame(state.gl0);
  const a = scrollY,
    t0 = performance.now(),
    T1 = dur || 700 + 200 * Math.min(2, Math.abs(y - a) / step());
  root.classList.add('free');
  const f = (n) => {
    const k = clamp((n - t0) / T1);
    scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
    if (k < 1) state.gl0 = requestAnimationFrame(f);
    else setTimeout(() => root.classList.remove('free'), 60);
  };
  state.gl0 = requestAnimationFrame(f);
};
state.drag = null;
const busy = () => {
  if (still && state.pin == null) settle();
};
const spin = (p) => {
  p.slide++;
  sound.play('turn');
};
const act = (h) => {
  const p = h.p;
  p.used = true;
  if (h.kind === 'pull') {
    const k = h.key || 'pull';
    animate(p, p[k] > 0.5 ? 0 : 1, k);
  }
  if (h.kind === 'wheel') spin(p);
  if (h.kind === 'press') p.hop(h.tile);
  if (h.kind === 'key') p.press(h.ch);
};
const animate = (p, to, key = 'pull') => {
  if (p[key] !== to) sound.play('slide');
  p.goals[key] = to;
  if (still) p[key] = to;
};
canvas.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  const h = pick(e.clientX, e.clientY);
  state.drag = { x: e.clientX, y: e.clientY, h, moved: false, id: e.pointerId, type: e.pointerType };
  if (h) {
    const k = h.key || 'pull';
    state.drag.from = h.p[k];
    h.p.goals[k] = null;
    if (h.kind === 'pull') {
      const c = h.at.clone().project(cam),
        d = h
          .axis()
          .multiplyScalar(h.length * h.p.S)
          .add(h.at)
          .project(cam);
      state.drag.ax = [((d.x - c.x) * state.W) / 2, (-(d.y - c.y) * state.H) / 2];
    }
    canvas.setPointerCapture(e.pointerId);
    if (h.kind === 'key') {
      act(h);
      state.drag.done = true;
    }
  } else state.drag.start = state.pos;
});
addEventListener(
  'pointermove',
  (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.px = (e.clientX / state.W) * 2 - 1;
    mouse.py = (e.clientY / state.H) * 2 - 1;
    if (!state.drag) {
      state.hoverCorner = false;
      if (e.pointerType === 'mouse' && e.target === canvas) {
        const h = pick(e.clientX, e.clientY);
        canvas.style.cursor = h ? (h.kind === 'pull' ? 'grab' : 'pointer') : '';
        const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
        state.hoverCorner =
          !h &&
          g &&
          g.x > PW * 0.72 &&
          g.x < PW * 1.08 &&
          g.z > PH * 0.22 &&
          g.z < PH * 0.56 &&
          state.current < N - 1;
        if (state.hoverCorner) canvas.style.cursor = 'grab';
      }
      return;
    }
    if (e.pointerId !== state.drag.id) return;
    const dx = e.clientX - state.drag.x,
      dy = e.clientY - state.drag.y;
    if (Math.hypot(dx, dy) > 7) state.drag.moved = true;
    if (!state.drag.moved) return;
    const h = state.drag.h;
    if (h) {
      h.p.used = true;
      if (h.kind === 'pull') {
        const [a, b] = state.drag.ax,
          l = a * a + b * b;
        h.p[h.key || 'pull'] = clamp(state.drag.from + (dx * a + dy * b) / l);
        if (still) busy();
      }
      if (h.kind === 'wheel') {
        h.p.slide = Math.round((state.drag.s0 ??= h.p.slide) * 1) + dx / 160;
      }
      return;
    }
    if (Math.abs(dx) < Math.abs(dy) * 0.8 && !state.held) return;
    if (!state.held) {
      cancelAnimationFrame(state.gl0);
      state.held = { dir: dx < 0 ? 1 : -1, from: Math.round(state.pos) };
      root.classList.add('free');
      canvas.setPointerCapture(e.pointerId);
    }
    const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), -2.2), V());
    const x = clamp((g.x / PW) * 0.96, -1, 1),
      ph = Math.acos(x) / PI,
      base = state.held.dir > 0 ? state.held.from : state.held.from - 1;
    if (base < 0 || base >= N - 1) return;
    state.pos = clamp(base + ph, base + 0.001, base + 0.999);
    scrollTo({ top: state.pos * step(), behavior: 'instant' });
  },
  { passive: true },
);
const up = (e) => {
  if (!state.drag || e.pointerId !== state.drag.id) return;
  const d = state.drag;
  state.drag = null;
  if (state.held) {
    const b = Math.floor(state.pos),
      fr = state.pos - b,
      to = state.held.dir > 0 ? (fr > 0.28 ? b + 1 : b) : fr < 0.72 ? b : b + 1;
    state.held = null;
    glide(to * step(), 380);
    return;
  }
  if (!d.moved && e.type === 'pointerup') {
    if (d.h) {
      if (!d.done) act(d.h);
    } else {
      const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
      if (
        g &&
        Math.abs(g.z) < PH * 0.56 &&
        Math.abs(g.x) < PW * 1.1 &&
        Math.abs(g.x) > PW * 0.7 &&
        g.z > PH * 0.15
      )
        go(state.current + Math.sign(g.x));
      else pops[state.current]?.tap?.();
    }
  } else if (d.h) {
    const p = d.h.p;
    if (d.h.kind === 'wheel') p.slide = Math.round(p.slide);
    if (d.h.kind === 'pull') {
      const k = d.h.key || 'pull';
      animate(p, p[k] > (d.from > 0.5 ? 0.7 : 0.3) ? 1 : 0, k);
    }
  }
  busy();
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
state.hoverCorner = false;
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || band) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    go(state.current + (e.key === 'ArrowRight' ? 1 : -1));
    return;
  }
  const p = pops[state.current];
  if (
    p?.press &&
    (/^[a-z0-9.,!'&+/:-]$/i.test(e.key) ||
      e.key === 'Backspace' ||
      (e.key === ' ' && p.typed && !e.target.closest?.('a,button'))) &&
    !e.target.closest?.('input,textarea')
  ) {
    p.used = p.typed = true;
    p.press(e.key);
    if (e.key === ' ' || e.key === "'" || e.key === '/') e.preventDefault();
    busy();
  }
});
document.addEventListener('focusin', (e) => {
  const i = sheets.findIndex((s) => s.contains(e.target));
  if (i >= 0 && i !== Math.round(where())) {
    scrollTo({ top: i * step(), behavior: 'instant' });
    if (still) later();
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]'),
    a = e.target.closest?.('a[href="#top"]');
  if (a) {
    e.preventDefault();
    go(0);
  }
  if (!b) return;
  const p = pops[state.current];
  p.used = true;
  if (b.dataset.do === 'pull' || b.dataset.do === 'wait')
    animate(p, p[b.dataset.do] > 0.5 ? 0 : 1, b.dataset.do);
  if (b.dataset.do === 'wheel') spin(p);
  if (b.dataset.do === 'next') go(state.current + 1);
  busy();
});
export const hands = (dt) => {
  for (const b of document.querySelectorAll('.here [data-on]')) {
    const up = pops[state.current]?.[b.dataset.do] > 0.5,
      t = up ? b.dataset.on : (b.dataset.off ??= b.textContent);
    if (b.textContent !== t) {
      b.firstElementChild.textContent = t;
      state.version++;
    }
  }
  for (const p of pops)
    if (p)
      for (const k in p.goals)
        if (p.goals[k] != null) {
          const d = p.goals[k] - p[k];
          p[k] += clamp(d, -dt * 1.9, dt * 1.9);
          if (Math.abs(d) < 0.002) {
            p[k] = p.goals[k];
            p.goals[k] = null;
          }
          if (k === 'pull' && p.state === 'gone') p.goals.pull = null;
        }
  state.corner +=
    ((state.hoverCorner && !state.held && !still ? 0.09 : 0) - state.corner) * Math.min(1, dt * 7);
  if (state.corner < 0.003) state.corner = 0;
};
export const run = (n) => {
  for (let i = 0; i < n; i++) {
    hands(0.05);
    tick(0.05, i < n - 1);
  }
};
const settle = () => run(pops[state.current]?.name === 'studio' && pops[state.current].pull > 0.5 ? 150 : 30);
