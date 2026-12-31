/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page is, and when a picture is due. The cut face of the sand is the page: it moves with it, dot for dot. `s.y` is
// how far the page has gone, `s.u` counts the stops: 1.5 is half way from the second to the third.
import { apps } from './apps.js';
import { level, watch } from './stage/levels.js';
import { afterTurn, bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clip } from './paintbox.js';

const DT = 1 / 30,
  DOTS = { full: 2600000, light: 310000, still: 500000 },
  APART = 30, // ms between two pictures at the light level
  LATE = 1000, // ms: a card that says nothing for so long is asked again
  STEPS = 420, // about as many pieces of work until everything is made
  REST = 1.2; // seconds without a change, after which a light picture stands still
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);

// lets the page answer before the next piece of work, when the last pieces took a while
export const breath = () => new Promise((go) => setTimeout(go));
let since = 0;
export async function piecemeal(steps, each) {
  for (const step of steps) {
    each?.(step);
    if (performance.now() - since < 12) continue;
    await breath();
    since = performance.now();
  }
}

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
    i: 0,
    y: 0,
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
    quiet = 0,
    stop = null;
  let drawn = watch(gl);

  function layout() {
    const bottom = Math.max(0, root.scrollHeight - innerHeight);
    const at = stops.map((e) => e.getBoundingClientRect());
    const tops = at.map((r) => Math.min(bottom, Math.max(0, r.top + scrollY)));
    s.frames = stops.map((e, i) => {
      const next = tops[i + 1] ?? bottom;
      const top = tops[i],
        end = Math.min(next, Math.max(top, top + at[i].height - innerHeight));
      const box = (q) => {
        const r = q.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
      };
      const one = (q) => (e.querySelector(q) ? box(e.querySelector(q)) : null),
        all = (q) => [...e.querySelectorAll(q)].map(box);
      return {
        e,
        top,
        end,
        h: at[i].height,
        bed: one('.bed'),
        words: all('.words'),
        moulds: all('.mould'),
        rows: all('.ledger li'),
        chamber: one('.chamber'),
        wheel: one('.wheel'),
        view: one('.view'),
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
    const i = Math.min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    return u === i || !next ? f.top : f.end + (u - i) * (next.top - f.end);
  }
  function position(y = scrollY) {
    reading = y;
    s.y = y;
    s.u = where(y);
    s.i = Math.round(s.u);
  }
  function size() {
    const sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
    const w = Math.max(1, Math.round(s.W * sharp)),
      h = Math.max(1, Math.round(s.H * sharp));
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    s.sharp = sharp;
  }
  function measure(first) {
    if (lost || document.hidden) return (dirty = true);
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
      before.every((f, i) => ['top', 'end', 'h'].every((k) => Math.abs(f[k] - s.frames[i][k]) < 0.5))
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
    const steps = plan.size(s);
    if (first) return steps;
    for (const _ of steps);
    paint();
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
  function photo(u, warm = 4, age) {
    if (!(u >= 0 && u <= s.frames.length - 1)) return;
    if (dirty) measure();
    scrollTo({ top: placeOf(u), behavior: 'instant' });
    position(placeOf(u));
    s.age = age; // seconds since the iron came, for a picture of a certain moment
    plan.jump(s);
    run(warm);
    paint();
  }
  // Nothing moves by itself: one picture for each place on the page
  function rest() {
    if (dirty) measure();
    position();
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
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    position();
    s.speed += ((scrollY - was) / s.H / Math.max(dt, 1e-3) - s.speed) * Math.min(1, dt * 12);
    was = scrollY;
    s.t += dt;
    quiet = plan.step(s, dt) || Math.abs(s.speed) > 0.01 ? 0 : quiet + dt;
    // a weak phone draws nothing while nothing moves
    if (quiet > REST && level.now !== 'full') return drawn.rest();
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
    stop = whileVisible(frame, {
      resume: () => (last = 0),
      pause: () => drawn.rest(),
    });
  }

  // What the page can only show with a scene is laid out before it is measured
  root.classList.add('developing');
  await breath();
  let done = 0;
  const steps = measure(true);
  if (steps)
    await piecemeal(
      steps,
      () => ++done % 12 || window.loading?.to(Math.min(0.9, 0.3 + (done / STEPS) * 0.6)),
    );
  // The card makes the last of its programs when it paints with them for the first time. So it paints every place once, tiny
  if (!s.calm) await piecemeal(plan.warm(s));
  if (held) photo(Math.min(stops.length - 1, Math.max(0, +query.get('u') || 0)), +(query.get('warm') ?? 4));
  else if (s.calm) rest();
  else {
    plan.begin(s);
    paint();
    // the card needs a while for its first picture. The page can be read and scrolled in the meantime
    const first = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      from = performance.now();
    gl.flush();
    while (performance.now() - from < 2500 && gl.clientWaitSync(first, 0, 0) === gl.TIMEOUT_EXPIRED)
      await new Promise((go) => setTimeout(go, 16));
    gl.deleteSync(first);
  }
  root.classList.add('lit');
  root.classList.remove('developing');
  if (held) {
    window.photograph = photo;
    // goes on from there, for a row of pictures
    photo.on = (n) => (position(), run(n), paint());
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
    const k = stops.indexOf(e.target.closest('[data-stop]')),
      at = k < 0 ? s.i : k;
    const button = e.target.closest('button[data-tap]');
    if (button) return act(() => plan.press(s, at));
    if (e.target.closest('a, button, summary, input, select, textarea, label') || getSelection()?.toString())
      return;
    act(() => plan.tap(s, e.clientX, e.clientY, at));
  });
  // A button that gets the keyboard shows its scene as well, when both fit into the window
  addEventListener('focusin', (e) => {
    if (held || lost || !e.target.matches('button[data-tap]:focus-visible')) return;
    const f = s.frames[stops.indexOf(e.target.closest('[data-stop]'))];
    if (!f) return;
    const r = e.target.getBoundingClientRect(),
      low = r.bottom + 6 - innerHeight,
      high = r.top - 6;
    const by = Math.max(low, Math.min(high, f.top - scrollY));
    if (Math.abs(by) > 1) scrollBy({ top: by, behavior: 'instant' });
  });
  apps.on(({ was: before, d }) => {
    if (before) act(() => plan.change(s, d));
  });
  return s;
}
