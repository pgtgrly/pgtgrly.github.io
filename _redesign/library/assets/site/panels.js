/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words on the shelves: how big they are, which corners they hang from, and where the page is.
import { state } from './state.js';
import { clamp, smooth } from './kit/shape.js';
import { place } from './pics.js';
import { lay } from './life.js';
import { root, held, look } from './main.js';
import { cam, P, motes, stops, ans } from './room.js';
import { poses, plot, pose } from './stand.js';

/* ---------- sizes ---------- */
export function size() {
  const w = root.clientWidth,
    h = window.innerHeight;
  if (!w || !h) return false;
  state.W = w;
  state.H = h;
  state.tall = w / h < 0.82;
  const max = Math.min(devicePixelRatio || 1, state.tall ? 2 : 1.75);
  look.samples = 4;
  look.size(w, h, held ? Math.min(devicePixelRatio || 1, 2) : max * state.dpr);
  motes.u.uPx.value = look.H;
  cam.aspect = w / h;
  plot();
  for (const s of [...stops, ans]) if (s.box) measure(s);
  places();
  state.dirty = true;
  return true;
}
function corners(i) {
  const [f, x, y, w, h] = P.words[i];
  return [
    [x, y],
    [x + w, y],
    [x + w, y - h],
    [x, y - h],
  ].map((q) => {
    const v = place(f, ...q, 0.012).project(cam);
    return { x: ((v.x + 1) / 2) * state.W, y: ((1 - v.y) / 2) * state.H };
  });
}
// the words stand on the shelf at the size they'll be seen at, and shrink until they fit
export function measure(s) {
  const el = s.box,
    o = poses[s.i];
  if (!o) return;
  s.flat = false;
  s.was = null;
  el.classList.remove('flat', 'side');
  if (!P.words[s.i]) {
    flat(s);
    return;
  }
  pose(o);
  const c = corners(s.i),
    l = (a, b) => Math.hypot(c[a].x - c[b].x, c[a].y - c[b].y),
    w = (l(0, 1) + l(2, 3)) / 2,
    h = (l(1, 2) + l(3, 0)) / 2;
  s.w = Math.round(w);
  s.h = Math.round(h);
  el.style.width = s.w + 'px';
  el.style.height = s.h + 'px';
  let f = Math.min(state.tall ? 19 : 34, s.w / (state.tall ? 15 : s.i === 6 ? 30 : 15));
  el.style.fontSize = f + 'px';
  for (let i = 0; i < 30 && (el.scrollHeight > s.h + 1 || el.scrollWidth > s.w + 1); i++)
    el.style.fontSize = (f *= 0.96) + 'px';
  s.f = f;
  if (f < (s.i === 1 && !state.tall ? 17 : 15)) flat(s);
}
// words that would get too small to read on their shelf come forward and stand flat
function flat(s) {
  const el = s.box,
    side = !state.tall && (state.H < 480 || !!P.words[s.i]);
  s.flat = true;
  s.was = null;
  el.classList.add('flat');
  el.classList.toggle('side', side);
  el.style.width = el.style.height = el.style.transform = '';
  let f = state.tall ? 17.5 : side ? (s.i === 1 ? 21 : 17) : Math.max(15, Math.min(22, state.H / 38));
  el.style.fontSize = f + 'px';
  for (
    let i = 0;
    i < 20 &&
    f > 15 &&
    (side ? el.scrollHeight > el.clientHeight + 1 : el.offsetHeight > state.H * (state.tall ? 0.56 : 0.5));
    i++
  )
    el.style.fontSize = (f = Math.max(15, f * 0.96)) + 'px';
}
let tops = [];
export function places() {
  tops = stops.map((s) => {
    const r = s.el.getBoundingClientRect(),
      a = r.top + scrollY,
      k = (r.height - state.H) / 2;
    return s.i === 0
      ? [0, Math.max(0, r.height - state.H) * 0.35]
      : s.i === stops.length - 1
        ? [a + r.height - state.H - state.H * 0.35, 1e9]
        : [a + k - r.height * 0.3, a + k + r.height * 0.3];
  });
}
export const along = (y) => {
    for (let i = 0; i < tops.length; i++) {
      if (y <= tops[i][1]) {
        if (!i || y >= tops[i][0]) return i;
        const a = tops[i - 1][1],
          b = tops[i][0];
        return i - 1 + clamp((y - a) / (b - a));
      }
    }
    return tops.length - 1;
  },
  spot = (i) =>
    i === 0
      ? 0
      : i === stops.length - 1
        ? document.documentElement.scrollHeight
        : (tops[i][0] + tops[i][1]) / 2;

/* ---------- the words on the shelves ---------- */
function put(s, a) {
  const el = s.box,
    on = a > 0.003;
  if (on && !s.flat) {
    const c = corners(s.i);
    if (
      !s.was ||
      s.was.w !== s.w ||
      s.was.h !== s.h ||
      c.some((q, i) => Math.hypot(q.x - s.was[i].x, q.y - s.was[i].y) > 0.3)
    ) {
      const m = lay(s.w, s.h, c);
      if (m) {
        el.style.transform = m;
        s.was = c;
        c.w = s.w;
        c.h = s.h;
      }
    }
  }
  el.style.opacity = a.toFixed(3);
  el.style.pointerEvents = a > 0.6 ? 'auto' : 'none';
}
export function type() {
  for (const s of stops)
    if (s.box)
      put(
        s,
        smooth(0.075, 0.03, Math.abs(state.u - s.i)) *
          smooth(0.12, 0, ans.k) *
          (state.bangAt >= 0 && s.i === 2
            ? 1 -
              0.9 * smooth(0, 0.15, state.time - state.bangAt) * smooth(4.4, 3.6, state.time - state.bangAt)
            : 1),
      );
  if (!ans.box.hidden) put(ans, ans.a || 0);
}
