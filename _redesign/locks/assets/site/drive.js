/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page is a barrel with four sides. Scrolling moves the words on a side, and at its end turns the barrel a quarter, words
// and all. `u` counts the stops: 1.5 is half way through the turn from the second to the third. The words are held in their
// place by the page itself while the barrel turns (site.css), so they never tremble behind the picture.
import { apps } from './apps.js';
import { level, watch } from './stage/levels.js';
import { afterTurn, bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clip, ease, max, min, abs, mix } from './paintbox.js';

const DT = 1 / 30,
  DOTS = { full: 2600000, light: 450000, still: 450000 },
  APART = 30, // ms between two pictures at the light level
  LATE = 1000, // ms: a card that says nothing for so long is asked again
  EDGE = 0.17, // of the window's height: how deep the edges of the barrel are cut off
  AGAIN = 4; // the stop at which the lock stands there as at the beginning
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const breath = () => new Promise((go) => setTimeout(go));

// A quarter turn does not run evenly: it gives, sticks half way with an edge to the front, so that the line on it can be read,
// gives again, and falls into its place
const turning = (w) => {
  const k = clip((w - 0.04) / 0.92),
    stuck = k < 0.5 ? ease(k * 2) / 2 : 0.5 + ease(k * 2 - 1) / 2;
  return mix(k, stuck, 0.88);
};

export async function drive(gl, canvas, plan) {
  const root = document.documentElement,
    stops = [...document.querySelectorAll('[data-stop]')],
    faces = stops.map((e) => e.querySelector('.face')),
    edges = stops.map((e) => e.querySelector('.edge')),
    held = query.has('u'),
    restore = bookmark('[data-stop]');
  const s = {
    gl,
    held,
    t: 0,
    u: 0,
    i: 0,
    inside: 0, // how far the page has moved on a side that is taller than the window, in px
    turned: 0, // quarter turns of the barrel
    kick: 0, // how far it still swings after falling into place
    speed: 0,
    frames: [],
    W: 0,
    H: 0,
    get calm() {
      return level.now === 'still' || motion.matches;
    },
    get app() {
      return apps.app;
    },
  };
  let lost = false,
    dirty = true,
    fence = null,
    sent = 0,
    last = 0,
    was = 0,
    reading = 0,
    swing = 0,
    stop = null;
  let drawn = watch(gl);

  // where something lies on its side of the barrel, however that is turned
  function on(face, e) {
    let x = 0,
      y = 0;
    const w = e.offsetWidth,
      h = e.offsetHeight;
    for (; e && e !== face; e = e.offsetParent) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return { x, y, w, h };
  }
  function layout() {
    root.style.setProperty('--win', `${s.H}px`);
    const tall = faces.map((f) => max(s.H, f.offsetHeight));
    stops.forEach((e, i) => e.style.setProperty('--tall', `${tall[i]}px`));
    const bottom = max(0, root.scrollHeight - innerHeight);
    s.frames = stops.map((e, i) => {
      const way = i ? parseFloat(getComputedStyle(e).getPropertyValue('--ahead')) * s.H : 0;
      const top = i ? e.getBoundingClientRect().top + scrollY + way : 0;
      const face = faces[i],
        view = on(face, face.querySelector('[data-view]') ?? face);
      return {
        e,
        tall: tall[i],
        top: min(bottom, top),
        end: min(bottom, top + tall[i] - s.H),
        ...view,
        at: (q) => {
          const it = face.querySelector(q);
          return it && on(face, it);
        },
      };
    });
  }
  // the page's place as a number of stops, and the other way round
  function where(y = scrollY) {
    const f = s.frames;
    for (let i = 0; i < f.length - 1; i++) {
      if (y <= f[i].end) return i;
      if (y < f[i + 1].top) return i + (y - f[i].end) / (f[i + 1].top - f[i].end);
    }
    return f.length - 1;
  }
  function placeOf(u) {
    const i = min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    return u === i || !next ? f.top : f.end + (next.top - f.end) * (u - i);
  }
  function position(u) {
    reading = scrollY;
    // without movement the barrel only ever stands still: at its sides, and with an edge to the front
    s.u = s.calm && !held ? Math.round(u * 2) / 2 : u;
    s.i = Math.round(s.u);
    const i = Math.floor(s.u),
      f = s.frames[i];
    s.inside = min(f.end - f.top, max(0, scrollY - f.top));
    const before = s.turned;
    s.turned = i >= AGAIN ? AGAIN : i + turning(s.u - i) + (plan.nudge ?? 0);
    if (!s.calm && !held && abs(s.turned - before) < 0.4) {
      // it falls into place with a clunk
      const k = Math.round(s.turned);
      if ((before - k) * (s.turned - k) < 0 || (abs(before - k) > 0.012 && abs(s.turned - k) <= 0.012))
        swing += (s.turned > before ? 1 : -1) * min(0.5, abs(s.turned - before) * 14 + 0.16);
    }
  }
  function size() {
    const sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
    const w = max(1, Math.round(s.W * sharp)),
      h = max(1, Math.round(s.H * sharp));
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    s.sharp = sharp;
    s.eye = max(1.15 * s.H, 0.95 * s.W);
    s.edge = EDGE * s.H;
    s.radius = s.H / 2 + s.edge;
  }
  // the words turn with the barrel
  function words() {
    const { H, eye, radius } = s,
      place = plan.camera(s);
    const show = (e, seen, transform, origin, faint) => {
      if (!e) return;
      const on = seen ? '' : 'none',
        there = !seen ? '0' : faint === undefined || faint > 0.995 ? '' : faint.toFixed(2);
      if (e.style.pointerEvents !== on) {
        e.style.pointerEvents = on;
        e.classList.toggle('away', !seen);
      }
      if (e.style.opacity !== there) e.style.opacity = there;
      if (e.dataset.turn === transform) return;
      e.dataset.turn = transform;
      e.style.transform = transform;
      if (origin) e.style.transformOrigin = origin;
    };
    const n = (v) => v.toFixed(3);
    faces.forEach((e, i) => {
      const own = plan.words?.(s, i);
      if (own && !own.turns) return show(e, own.seen, own.transform, own.origin, own.faint);
      const a = (s.turned + s.kick - i) * 90,
        seen = abs(a) < 78 && s.u < AGAIN;
      const mid = `50% ${n(s.u >= i ? s.frames[i].tall - H / 2 : H / 2)}px`;
      const rest = abs(a) < 0.002 && (own ? own.rest : !place.z);
      show(
        e,
        seen,
        !seen || rest
          ? ''
          : `perspective(${n(eye)}px) translate3d(0,${n(place.y)}px,${n(place.z - radius)}px) rotateX(${n(a)}deg) translateZ(${n(radius)}px) ${own?.after ?? ''}`,
        mid,
      );
    });
    edges.forEach((e, i) => {
      if (!e) return;
      const a = (s.turned + s.kick - i - 0.5) * 90,
        seen = abs(a) < 40 && s.u > i && s.u < i + 1;
      show(
        e,
        seen,
        seen
          ? `translate(-50%,-50%) perspective(${n(eye)}px) translate3d(0,${n(place.y)}px,${n(place.z - radius)}px) rotateX(${n(a)}deg) translateZ(${n(s.flat)}px)`
          : '',
      );
    });
  }
  function measure(first) {
    if (lost || document.hidden) return (dirty = true);
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    dirty = false;
    const before = s.frames,
      turned = !first && s.W !== W,
      same = s.W === W && s.H === H;
    Object.assign(s, { W, H });
    layout();
    // an observer also reports what has not changed
    if (
      same &&
      before.every((f, i) =>
        ['top', 'end', 'x', 'y', 'w', 'h'].every((k) => abs(f[k] - s.frames[i][k]) < 0.5),
      )
    )
      return;
    if (first) restore();
    else if (turned && !held) {
      // the same words stay in sight when the window gets another width
      const i = max(
          0,
          before.findLastIndex((f) => f.top <= reading),
        ),
        old = before[i],
        now = s.frames[i],
        next = before[i + 1];
      const part =
        reading > old.end && next
          ? 1 + (reading - old.end) / max(1, next.top - old.end)
          : (reading - old.top) / max(1, old.end - old.top);
      const top =
        part > 1 && next
          ? now.end + (part - 1) * (s.frames[i + 1].top - now.end)
          : now.top + clip(part) * (now.end - now.top);
      scrollTo({ top: afterTurn(top, stops[s.i], now), behavior: 'instant' });
    }
    size();
    s.flat = (H / 2 + s.radius) * Math.SQRT1_2;
    if (!held) position(where());
    plan.size(s);
    if (!first) paint();
  }
  function paint() {
    if (lost) return;
    words();
    plan.draw(s);
  }
  function step(dt) {
    s.t += dt;
    // the swing after the clunk dies away in a quarter of a second
    swing += (-s.kick * 1500 - swing * 26) * dt;
    s.kick += swing * dt;
    if (abs(s.kick) < 1e-5 && abs(swing) < 1e-4) s.kick = swing = 0;
    plan.step(s, dt);
  }
  function run(n) {
    for (let k = 0; k < n; k++) step(DT);
  }
  function photo(u, warm = 4) {
    if (!(u >= 0 && u <= s.frames.length - 1)) return;
    if (dirty) measure();
    scrollTo({ top: placeOf(u), behavior: 'instant' });
    position(u);
    plan.jump(s);
    run(warm);
    paint();
  }
  // Nothing moves by itself: one picture for each place on the page
  function rest() {
    if (dirty) measure();
    position(where());
    plan.jump(s);
    run(1);
    paint();
  }
  let asked = 0;
  const ask = () => {
    if (!asked && !lost && !held)
      asked = requestAnimationFrame(() => ((asked = 0), !document.hidden && rest()));
  };
  function frame(now) {
    if (lost) return false;
    if (dirty) measure();
    if (level.now !== 'full' && now - last < APART) return;
    if (fence) {
      if (now - sent < LATE && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return drawn(now, true);
      gl.deleteSync(fence);
      fence = null;
    }
    const dt = min(0.1, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    position(where());
    s.speed += ((scrollY - was) / s.H / max(dt, 1e-3) - s.speed) * min(1, dt * 12);
    was = scrollY;
    // short steps, or the springs jump
    for (let left = dt; left > 1e-4; left -= 1 / 60) step(min(left, 1 / 60));
    paint();
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    sent = now;
    drawn(now);
  }
  function go() {
    stop?.();
    stop = null;
    if (held || lost) return;
    if (s.calm) return rest();
    was = scrollY;
    stop = whileVisible(frame, { resume: () => (last = 0), pause: () => drawn.rest() });
  }

  // What the page can only show with a scene is laid out before it is measured
  root.classList.add('developing');
  await breath();
  measure(true);
  for (const _ of plan.first()) await breath();
  if (held) photo(min(stops.length - 1, max(0, +query.get('u') || 0)), +(query.get('warm') ?? 4));
  else if (s.calm) rest();
  else paint();
  root.classList.add('lit');
  root.classList.remove('developing');
  if (held) {
    window.photograph = photo;
    document.title += ' ready';
  } else go();

  const look = new ResizeObserver(() => {
    dirty = true;
    if (held) measure();
    else if (s.calm) ask();
  });
  for (const e of [canvas, ...faces]) look.observe(e);
  addEventListener('scroll', () => s.calm && ask(), { passive: true });
  document.addEventListener('visibilitychange', () => !document.hidden && s.calm && ask());
  motion.addEventListener('change', go);
  level.on((now) => {
    drawn = watch(gl);
    if (lost) return;
    size();
    plan.level?.(now, s);
    go();
  });
  // Without its card the scene leaves an ordinary page behind
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    stop?.();
    look.disconnect();
    root.classList.remove('lit');
    for (const e of [...faces, ...edges]) {
      e?.removeAttribute('style');
      e?.classList.remove('away');
    }
  });

  const act = (how) => {
    if (lost) return;
    how();
    if (held || s.calm) {
      run(held ? 12 : 40);
      paint();
    }
  };
  addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    const home = e.target.closest('a[href="#top"]');
    if (home) {
      e.preventDefault();
      scrollTo({ top: 0, behavior: s.calm ? 'instant' : 'smooth' });
      return document.querySelector('.menu a')?.focus({ preventScroll: true });
    }
    const button = e.target.closest('button[data-tap]');
    if (button) return act(() => plan.press(s, stops.indexOf(e.target.closest('[data-stop]'))));
    if (e.target.closest('a, button, summary, input, select, textarea, label') || getSelection()?.toString())
      return;
    act(() => plan.tap(s, e.clientX, e.clientY));
  });
  // Whatever gets the keyboard is brought to the front with its side of the barrel. The browser can't know where that is
  const bring = (e) => {
    const i = faces.findIndex((f) => f?.contains(e));
    if (i < 0 || held || lost) return;
    const f = s.frames[i],
      r = on(faces[i], e),
      free = s.H - r.h;
    const y = scrollY - f.top;
    const away = s.u !== i || scrollY < f.top || scrollY > f.end;
    let to = clip(y / max(1, f.end - f.top)) * (f.end - f.top);
    if (r.y - to < 12) to = r.y - min(80, free / 2);
    if (r.y + r.h - to > s.H - 12) to = r.y + r.h - s.H + min(80, free / 2);
    to = f.top + min(f.end - f.top, max(0, to));
    if (away || abs(to - scrollY) > 1) scrollTo({ top: to, behavior: 'instant' });
  };
  addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    bring(e.target);
    requestAnimationFrame(() => document.activeElement === e.target && bring(e.target));
  });
  apps.on(({ was: before, d }) => {
    if (before) act(() => plan.change(s, d));
  });
  return s;
}
