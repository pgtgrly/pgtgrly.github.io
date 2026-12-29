/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An illustrated journey follows ordinary sections of text. A stop may be taller than the screen.
// The artwork stays beside it while it scrolls. The scene can reserve space with [data-view] at any stop.
import { apps } from './apps.js';
import { afterTurn, bookmark } from './reader.js';

const DENSITY = 2,
  MAX_PIXELS = 3400000,
  DT = 1 / 30;
const smooth = (x) => x * x * (3 - 2 * x);
const clamp = (x, m = 1) => Math.min(m, Math.max(0, x));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);

export function journey(plan) {
  const canvas = document.querySelector('canvas.world');
  const stops = [...document.querySelectorAll('[data-stop]')];
  if (!canvas || !stops.length) return;
  // A 3D journey brings the context it already prepared. No second canvas
  // or scene clock is needed for the stop and interaction bookkeeping.
  const c = plan.gl ?? canvas.getContext('2d', { alpha: false });
  if (!c) return;
  const steps = plan.settle ?? 20;
  const held = query.has('u');
  const root = document.documentElement;
  const low = root.hasAttribute('data-low-power');
  const restore = bookmark('[data-stop]');
  const s = {
    c,
    held,
    low,
    t: 0,
    u: 0,
    i: 0,
    get scroll() {
      return scrollY;
    },
    get calm() {
      return motion.matches || query.has('still');
    },
    get app() {
      return apps.app;
    },
    // x and y are the centre of the composition at a given stop.
    frame(k) {
      return s.frames[k] || s.frames[0];
    },
    at(k) {
      return Math.max(0, 1 - Math.abs(k - s.u));
    },
    act(fn) {
      fn?.(s);
      if (low) last = 0;
      if (held) settle(steps);
      else if (s.calm) {
        pending = steps;
        wake();
      }
    },
  };
  let last,
    animation = 0,
    pending = null,
    needsLayout = false,
    lost = false;

  // Opt in only for artwork whose next plate is also in the normal cache.
  // Give the visitor the first frame and wait for scrolling to settle.
  // Never queue a line of idle jobs, even when several stops fly past.
  let idle,
    delay,
    prepared = -1;
  const anticipate =
    plan.prepare && !held && !low && !navigator.connection?.saveData && !(navigator.deviceMemory <= 2);
  function cancel() {
    clearTimeout(delay);
    if (idle !== undefined) {
      cancelIdleCallback(idle);
      idle = undefined;
    }
  }
  function ahead() {
    if (!anticipate) return;
    cancel();
    if (lost || document.hidden) return;
    delay = setTimeout(() => {
      const i = s.i;
      if (s.u !== i || prepared === i || i + 1 >= stops.length || document.hidden || lost) return;
      const prepare = () => {
        idle = undefined;
        if (document.hidden || lost || s.u !== i || where() !== i) return;
        prepared = i;
        plan.prepare(s, i + 1);
      };
      if (window.requestIdleCallback) idle = requestIdleCallback(prepare);
      else prepare();
    }, 420);
  }
  function layout() {
    const bottom = Math.max(0, root.scrollHeight - innerHeight);
    const tops = stops.map((el) => Math.max(0, el.getBoundingClientRect().top + scrollY));
    s.frames = stops.map((el, i) => {
      const view = el.querySelector('[data-view]') || el;
      const r = view.getBoundingClientRect();
      const top = clamp(tops[i], bottom);
      // Some illustrations go right to the edge of the paper. Leave the
      // site links a strip of sky without moving the text or the stops.
      const offset = r.top + scrollY - top;
      const inset = i && plan.topInset ? clamp(plan.topInset - offset, r.height / 4) : 0;
      const end = clamp((tops[i + 1] ?? bottom + innerHeight) - innerHeight, bottom);
      return {
        top,
        end: Math.max(top, end),
        name: el.dataset.stop,
        x: r.left + r.width / 2,
        y: offset + (r.height + inset) / 2,
        w: r.width,
        h: r.height - inset,
      };
    });
  }
  function where() {
    const y = scrollY;
    for (let i = 0; i < s.frames.length - 1; i++) {
      const start = s.frames[i].end;
      const span = s.frames[i + 1].top - start;
      if (y <= start) return i;
      if (y < start + span) {
        const k = (y - start) / span;
        return i + (s.calm ? Math.round(k) : smooth(clamp((k - 0.16) / 0.68)));
      }
    }
    return s.frames.length - 1;
  }
  // Remember the last painted position. A resize can clamp scrollY to
  // the new document height before its resize event reaches us.
  let reading;
  function position(u) {
    reading = scrollY;
    s.u = clamp(u, stops.length - 1);
    s.i = Math.round(s.u);
    s.name = s.frame(s.i).name;
  }
  function paint() {
    if (lost) return;
    if (plan.gl) return plan.draw(s, held || s.calm);
    c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
    c.save();
    plan.draw(s);
    c.restore();
  }
  function step(dt) {
    s.t += dt;
    plan.tick?.(s, dt);
  }
  function settle(n) {
    for (let i = 0; i < n; i++) step(DT);
    plan.still?.(s);
    paint();
  }
  function turn(previous) {
    // A long caption moves while its picture stands still. Preserve
    // progress through that caption separately from travel to the next one.
    const i = Math.max(
      0,
      previous.findLastIndex((f) => f.top <= reading),
    );
    const old = previous[i],
      here = s.frames[i];
    const travelling = reading > old.end && previous[i + 1];
    const from = travelling ? old.end : old.top;
    const to = travelling ? previous[i + 1].top : old.end;
    const start = travelling ? here.end : here.top;
    const end = travelling ? s.frames[i + 1].top : here.end;
    const fraction = to > from ? clamp((reading - from) / (to - from)) : 0;
    const top = afterTurn(start + fraction * (end - start), stops[s.i], s.frames[s.i]);
    scrollTo({ top, behavior: 'instant' });
  }
  function measure(first = false) {
    if (lost) return false;
    if (!first && document.hidden) {
      needsLayout = true;
      return;
    }
    needsLayout = false;
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return false;
    s.narrow = W < 760 || H > W * 1.22;
    const previous = s.frames;
    layout();
    if (first) restore();
    else if (!held && previous && W !== s.W) turn(previous);
    if (!held) position(where());
    const sharp = Math.min(
      plan.density ?? DENSITY,
      low ? 1.35 : Infinity,
      devicePixelRatio || 1,
      Math.sqrt(Math.min(plan.pixels ?? MAX_PIXELS, low ? (plan.gl ? 560000 : 840000) : Infinity) / (W * H)),
    );
    if (W !== s.W || H !== s.H || s.sharp !== sharp) {
      Object.assign(s, { W, H, sharp });
      canvas.width = Math.ceil(W * sharp);
      canvas.height = Math.ceil(H * sharp);
      plan.size?.(s);
    } else if (
      s.frames.every((r, i) => {
        const q = previous[i];
        return r.top === q.top && r.end === q.end && r.w === q.w && r.h === q.h && r.x === q.x && r.y === q.y;
      })
    )
      return true;
    prepared = -1;
    if (!first) {
      paint();
      ahead();
    }
    return true;
  }
  function photo(u, warm = 4) {
    if (!(u >= 0 && u <= s.frames.length - 1)) return;
    const i = Math.floor(u);
    const here = s.frames[i].top;
    const top = here + (u - i) * ((s.frames[i + 1]?.top ?? here) - here);
    scrollTo({ top, behavior: 'instant' });
    position(u);
    settle(warm);
  }
  function animate(now) {
    animation = 0;
    if (lost || document.hidden || held) return;
    const before = s.u;
    position(where());
    // A fixed illustration depends on the stop, never the raw scroll offset.
    // Its taps, size changes and arrival at another stop still get a frame.
    if (s.calm && plan.fixed && pending == null && before === s.u) return;
    // Keep responding to the finger on the very next frame. Only the
    // idle animation can wait for the following refresh.
    if (low && !s.calm && last && now - last < 30 && pending == null && before === s.u) {
      animation = requestAnimationFrame(animate);
      return;
    }
    if (pending != null) {
      const count = pending;
      pending = null;
      if (s.calm) return settle(count);
    }
    if (!s.calm) {
      step(last ? Math.min(0.05, (now - last) / 1000) : 1 / 60);
      last = now;
      animation = requestAnimationFrame(animate);
    }
    paint();
  }
  function wake() {
    last = 0;
    if (!lost && !held && !animation && !document.hidden) animation = requestAnimationFrame(animate);
  }
  // Fit the artwork before hiding its plain title. Body links remain in the same order throughout.
  // Reveal the live controls for measurement without changing what the reader sees mid-frame.
  root.classList.add('developing');
  try {
    if (!measure(true)) return;
    if (held) photo(clamp(+query.get('u') || 0, stops.length - 1), +(query.get('warm') ?? 4));
    else if (s.calm) settle(steps);
    else paint();
    root.classList.add('lit', 'drawn');
  } finally {
    root.classList.remove('developing');
  }
  if (held) {
    window.photograph = photo;
    document.title += ' ready';
  } else {
    if (!s.calm) wake();
    ahead();
    addEventListener(
      'scroll',
      () => {
        if (s.calm) wake();
        ahead();
      },
      { passive: true },
    );
    motion.addEventListener('change', () => {
      if (s.calm) pending = steps;
      wake();
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancel();
      plan.draw.cancel?.();
      cancelAnimationFrame(animation);
      animation = 0;
    } else {
      if (needsLayout) measure();
      wake();
      ahead();
    }
  });
  const observer = new ResizeObserver(() => measure());
  for (const el of [canvas, ...stops]) observer.observe(el);
  addEventListener('resize', () => measure());
  if (plan.gl) {
    // A discarded context leaves the same ordinary page as unavailable
    // graphics. Don't keep asking for frames the browser cannot present.
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        lost = true;
        cancel();
        plan.draw.cancel?.();
        cancelAnimationFrame(animation);
        observer.disconnect();
        root.classList.remove('lit', 'drawn');
      },
      { once: true },
    );
  }
  if (plan.tap) {
    // Native keyboard focus can centre a caption with its picture already
    // above the viewport. Keep both in sight, giving the control priority.
    addEventListener('focusin', (e) => {
      if (held || lost || !e.target.matches('button[data-tap]:focus-visible')) return;
      const i = stops.indexOf(e.target.closest('[data-stop]'));
      if (i < 0) return;
      const f = s.frame(i);
      const r = e.target.getBoundingClientRect();
      const from = r.bottom + 6 - innerHeight,
        to = r.top - 6;
      const y = f.top - s.scroll;
      if (from <= 0 && to >= 0 && y + f.y - f.h / 2 >= 0 && y + f.y + f.h / 2 <= innerHeight) return;
      const move = Math.max(from, Math.min(to, y));
      if (Math.abs(move) > 1) scrollBy({ top: move, behavior: 'instant' });
    });
    addEventListener('click', (e) => {
      if (lost || e.defaultPrevented) return;
      const index = stops.indexOf(e.target.closest('[data-stop]'));
      const at = index < 0 ? s.i : index;
      // A native button on a caption reaches the same action with Tab and Enter.
      if (e.target.closest('button[data-tap]')) {
        const f = s.frame(at);
        s.act(() => plan.tap(s, f.x, f.top + f.y - s.scroll, at));
        return;
      }
      if (e.target.closest('a,button,summary,input,select,textarea,label') || getSelection()?.toString())
        return;
      s.act(() => plan.tap(s, e.clientX, e.clientY, at));
    });
  }
  apps.on(({ was, d }) => {
    if (!was || lost) return;
    s.act(() => plan.change?.(s, d));
  });
  return s;
}
