/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tapping a piece works its hinge. Tapping a corner turns the page.
import { ndc, ray } from './view.js';
import { state } from './state.js';
import { cam, phone, PW, PH } from './lamp.js';
import { pops, N, step, build } from './place.js';
import { V } from './kit/geo.js';
import { clamp } from './kit/shape.js';
import { reduced, still, canvas, band, beside, signal } from './page.js';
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
      if (g.m.visible && (g.size || g.kind === 'pull')) {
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
  const y = step(i);
  scrollTo({ top: y, behavior: reduced ? 'instant' : 'smooth' });
};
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
    if (k === 'wait' && p.home && !p.home()) p.hop('mark');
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
canvas.addEventListener(
  'click',
  (e) => {
    if (band || !state.ready) return;
    const h = pick(e.clientX, e.clientY);
    if (h) act(h);
    else {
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
    busy();
  },
  { signal },
);
document.addEventListener(
  'focusin',
  (e) => {
    if (!state.ready || beside() || !e.target.matches(':focus-visible')) return;
    const i = sheets.findIndex((s) => s.contains(e.target));
    if (i < 0 || (i === state.current && Math.abs(state.pos - i) < 0.015)) return;
    // Put the real controls over the new page before the next Tab,
    // including when the book had only just started to open.
    scrollTo({ top: step(i), behavior: 'instant' });
    state.open = 1;
    state.pos = i;
    run(1);
  },
  { signal },
);
document.addEventListener(
  'click',
  (e) => {
    if (!state.ready) return;
    const b = e.target.closest?.('[data-do]'),
      a = e.target.closest?.('a[href="#top"]');
    if (a) {
      e.preventDefault();
      go(0);
    }
    if (!b) return;
    // Keyboard activation or a tap while turning can arrive before the camera.
    // Address the button's own spread even in a book with a single app.
    const index = sheets.indexOf(b.closest('.sheet-in'));
    if (index < 0) return;
    const p = build(index);
    p.used = true;
    if (b.dataset.do === 'pull' || b.dataset.do === 'wait')
      animate(p, p[b.dataset.do] > 0.5 ? 0 : 1, b.dataset.do);
    if (b.dataset.do === 'crest') p.hop('mark');
    if (b.dataset.do === 'wheel') spin(p);
    if (b.dataset.do === 'next') go(state.current + 1);
    busy();
  },
  { signal },
);
export const hands = (dt) => {
  for (const b of document.querySelectorAll('.here [data-do][data-on]')) {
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
};
export const run = (n) => {
  for (let i = 0; i < n; i++) {
    hands(0.05);
    tick(0.05, i < n - 1);
  }
};
const settle = () =>
  later(pops[state.current]?.name === 'studio' && pops[state.current].pull > 0.5 ? 150 : 30);
