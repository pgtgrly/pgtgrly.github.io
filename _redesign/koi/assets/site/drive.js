/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page is, and when a picture is due. Scrolling is the only thing that moves the camera, and on every stop it is also
// the pitch of the sheet. `u` counts the stops: 1.5 is half way from the second to the third.
import { apps } from './apps.js';
import { level, watch } from './stage/levels.js';
import { afterTurn, bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clip } from './paintbox.js';

const DT = 1 / 30,
  DOTS = { full: 2600000, light: 352000, still: 800000 },
  APART = 30, // ms between two pictures at the light level
  LATE = 1000; // ms: a card that says nothing for so long is asked again
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const breath = () => new Promise((go) => setTimeout(go));

export async function drive(gl, canvas, plan) {
  const root = document.documentElement,
    stops = [...document.querySelectorAll('[data-stop]')],
    held = query.has('u'),
    restore = bookmark('[data-stop]');
  const s = {
    gl,
    held,
    t: 0,
    u: 0,
    i: 0, // the stop that was left last
    p: 0, // how much of the way to the next one is done
    past: 0, // px since the end of stop i
    left: 0, // px until the top of the next one
    inside: 0, // px that stop i has gone up, up to its end
    speed: 0, // screens a second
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
    warmed = 0,
    stop = null;
  let drawn = watch(gl);

  function layout() {
    const bottom = Math.max(0, root.scrollHeight - innerHeight);
    const at = stops.map((e) => e.getBoundingClientRect());
    const tops = at.map((r) => Math.min(bottom, Math.max(0, r.top + scrollY)));
    s.frames = stops.map((e, i) => {
      const box = (name) => {
        const q = e.querySelector(name)?.getBoundingClientRect();
        return q && { x: q.left, y: q.top + scrollY - tops[i], w: q.width, h: q.height };
      };
      const next = tops[i + 1] ?? bottom,
        top = tops[i];
      return {
        e,
        top,
        end: Math.min(next, Math.max(top, top + at[i].height - innerHeight)),
        high: at[i].height,
        view: box('[data-view]'),
        words: box('.words'),
        links: box('.menu'),
        board: box('[data-board]') ?? box('.words'),
        slips: [...e.querySelectorAll('[data-slip]')].map((q) => {
          const r = q.getBoundingClientRect();
          return { x: r.left, y: r.top + scrollY - tops[i], w: r.width, h: r.height };
        }),
      };
    });
  }
  function where(y = scrollY) {
    const f = s.frames;
    for (let i = 0; i < f.length - 1; i++) {
      if (y <= f[i].end) return i;
      if (y < f[i + 1].top) return i + (y - f[i].end) / (f[i + 1].top - f[i].end);
    }
    return f.length - 1;
  }
  function placeOf(u) {
    const i = Math.min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    return u === i || !next ? f.top : f.end + (u - i) * (next.top - f.end);
  }
  function position() {
    reading = scrollY;
    s.u = where();
    s.i = Math.min(s.frames.length - 1, Math.floor(s.u));
    s.p = s.u - s.i;
    const f = s.frames[s.i],
      next = s.frames[s.i + 1];
    s.inside = Math.min(f.end, Math.max(f.top, scrollY)) - f.top;
    s.past = Math.max(0, scrollY - f.end);
    s.left = next ? next.top - scrollY : 0;
    s.y = scrollY;
  }
  function size() {
    const sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
    const w = Math.max(1, Math.round(s.W * sharp)),
      h = Math.max(1, Math.round(s.H * sharp));
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    s.sharp = w / s.W;
  }
  function measure(first) {
    if (lost || (document.hidden && !first)) return void (dirty = true);
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    dirty = false;
    const before = s.frames,
      turned = !first && s.W !== W;
    const same = s.W === W && s.H === H;
    Object.assign(s, { W, H });
    layout();
    // an observer also reports what has not changed
    if (
      same &&
      before.every((f, i) => ['top', 'end', 'high'].every((k) => Math.abs(f[k] - s.frames[i][k]) < 0.5))
    )
      return;
    if (first) restore();
    else if (turned && !held) {
      // the same words stay in sight when the window gets another width
      const i = Math.max(
          0,
          before.findLastIndex((f) => f.top <= reading),
        ),
        old = before[i],
        now = s.frames[i],
        next = before[i + 1];
      const part =
        reading > old.end && next
          ? 1 + (reading - old.end) / Math.max(1, next.top - old.end)
          : (reading - old.top) / Math.max(1, old.end - old.top);
      const top =
        part > 1 && next
          ? now.end + (part - 1) * (s.frames[i + 1].top - now.end)
          : now.top + clip(part) * (now.end - now.top);
      scrollTo({ top: afterTurn(top, stops[s.i], now), behavior: 'instant' });
    }
    size();
    position();
    plan.size(s, !!first);
    if (!first) paint();
  }
  function paint() {
    if (!lost) plan.draw(s);
  }
  function run(n) {
    for (let k = 0; k < n; k++) {
      s.t += DT;
      plan.step(s, DT);
    }
  }
  function photo(u, warm = 4) {
    s.speed = 0;
    if (!(u >= 0 && u <= s.frames.length - 1)) return;
    if (dirty) measure();
    scrollTo({ top: placeOf(u), behavior: 'instant' });
    position();
    plan.jump(s);
    run(warm);
    paint();
  }
  // Nothing moves by itself: one picture for each place on the page
  function rest() {
    if (dirty) measure();
    position();
    plan.jump(s);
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
    // behind the loader a few pictures are enough. Then the card is left to the rest of the page
    if (window.loading?.on && ++warmed > 4) return void ((last = 0), drawn.rest());
    if (fence) {
      if (now - sent < LATE && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return drawn(now, true);
      gl.deleteSync(fence);
      fence = null;
    }
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    position();
    s.speed += ((scrollY - was) / s.H / Math.max(dt, 1e-3) - s.speed) * Math.min(1, dt * 12);
    was = scrollY;
    s.t += dt;
    plan.step(s, dt);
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
  position();
  await plan.ready(s);
  if (held) photo(Math.min(stops.length - 1, Math.max(0, +query.get('u') || 0)), +(query.get('warm') ?? 4));
  else if (s.calm) rest();
  else {
    paint();
    // nobody sees it before it is finished
    await plan.idle();
    (window.loading?.opened ?? Promise.resolve()).then(() => plan.begin(s));
  }
  root.classList.add('lit');
  root.classList.remove('developing');
  if (held) {
    window.photograph = photo;
    window.opening = () => plan.begin(s);
    window.later = (n, fast = 0) => ((s.speed = fast), run(n), paint());
    document.title += ' ready';
  } else go();

  const look = new ResizeObserver(() => {
    dirty = true;
    if (held) measure();
    else if (s.calm) ask();
  });
  for (const e of [canvas, ...stops]) look.observe(e);
  addEventListener('scroll', () => s.calm && ask(), { passive: true });
  document.addEventListener('visibilitychange', () => !document.hidden && s.calm && ask());
  motion.addEventListener('change', go);
  level.on((now) => {
    drawn = watch(gl);
    if (lost) return;
    size();
    plan.level(now, s);
    go();
  });
  // Without its card the scene leaves an ordinary page behind
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    stop?.();
    look.disconnect();
    root.classList.remove('lit');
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
    const k = stops.indexOf(e.target.closest('[data-stop]'));
    const button = e.target.closest('button[data-tap]');
    if (button) return act(() => plan.press(s, k < 0 ? s.i : k));
    if (e.target.closest('a, button, summary, input, select, textarea, label') || getSelection()?.toString())
      return;
    act(() => plan.tap(s, e.clientX, e.clientY));
  });
  apps.on(({ was: before, d }) => {
    if (before) act(() => plan.change(s, d));
  });
  return s;
}
