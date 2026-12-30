/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page is a row of doors, one behind the other. Scrolling moves the words on a door, and at their end opens it. `u` counts
// the stops: 1.5 is half way from the second door to the third. The words are held in their place by the page itself while a door
// opens (site.css), so they never tremble behind the picture, and the plan says how they move with it.
import { apps } from './apps.js';
import { level, watch } from './stage/levels.js';
import { afterTurn, bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clip, max, min, abs } from './paintbox.js';

const DT = 1 / 30,
  DOTS = { full: 2600000, light: 296000, still: 450000 },
  APART = 30, // ms between two pictures at the light level
  SLOW = 45, // ms: so long a picture has kept everything waiting
  SPARE = 20, // ms: then nothing is drawn for a moment
  BEHIND = 240, // and while the loader is in front of them
  PLAYS = 200, // ms: the first pictures have the card to themselves
  LATE = 1000; // ms: a card that says nothing for so long is asked again
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
export const breath = () => new Promise((go) => setTimeout(go));

export async function drive(gl, canvas, plan) {
  const root = document.documentElement,
    stops = [...document.querySelectorAll('[data-stop]')],
    faces = stops.map((e) => e.querySelector('.face')),
    held = query.has('u'),
    restore = bookmark('[data-stop]');
  const s = {
    gl,
    held,
    t: 0,
    u: 0,
    i: 0,
    inside: 0, // how far the page has moved on a side that is taller than the window, in px
    kick: 0, // how far everything still trembles after a door has fallen into its place
    hit: (hard) => (swing += hard),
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
    busy = false,
    free = 0,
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
        tall: tall[i],
        top: min(bottom, top),
        end: min(bottom, top + tall[i] - s.H),
        ...view,
        e: face,
        all: (q) => [...face.querySelectorAll(q)].map((it) => ({ e: it, ...on(face, it) })),
      };
    });
    plan.parts(s.frames);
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
    // without movement there are only doors that are shut, and doors that stand half open
    s.u = s.calm && !held ? Math.round(u * 2) / 2 : u;
    s.i = Math.round(s.u);
    const f = s.frames[Math.floor(s.u)];
    s.inside = min(f.end - f.top, max(0, scrollY - f.top));
  }
  function size() {
    const sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
    const w = max(1, Math.round(s.W * sharp)),
      h = max(1, Math.round(s.H * sharp));
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    s.sharp = sharp;
    s.eye = max(1.15 * s.H, 0.95 * s.W);
  }
  // `show` moves an element with the thing that it lies on. `x`, `y` say how far, `k` how much bigger, `turn` how it is tipped,
  // round the point `about` in the window
  const seen = new WeakMap();
  function show(e, it) {
    const there = it ? (it.faint === undefined || it.faint > 0.995 ? '' : it.faint.toFixed(2)) : '0',
      n = (v) => v.toFixed(2);
    let how = '';
    if (it && (it.x || it.y || it.turn || (it.k ?? 1) !== 1)) {
      const { x = 0, y = 0, k = 1, turn = 0, about = [0, 0], box } = it,
        ox = s.W / 2 + about[0] - box.x,
        oy = s.H / 2 + about[1] + (it.past ?? 0) - box.y;
      how = `translate(${n(ox + x)}px,${n(oy + y)}px) rotate(${turn.toFixed(4)}rad) scale(${k.toFixed(4)}) translate(${n(-ox)}px,${n(-oy)}px)`;
    }
    const key = there + how;
    if (seen.get(e) === key) return;
    seen.set(e, key);
    e.style.opacity = there;
    e.style.transform = how;
    e.style.transformOrigin = '0 0';
  }
  function words() {
    faces.forEach((e, i) => {
      const on = plan.words(s, i, show);
      if (e.classList.contains('away') === !on) return;
      e.classList.toggle('away', !on);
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
    // the trembling dies away in a quarter of a second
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
    if (level.now !== 'full') {
      // a weak phone gets time for the finger after each picture, and more of it after one that took long
      if (busy) {
        busy = false;
        free = now - last > SLOW ? now + SPARE : 0;
        return;
      }
      if (now < free || now - last < APART) return;
    }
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
    busy = true;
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

  // until the card has done all it was asked for, without standing in its way
  async function settled() {
    const all = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      from = performance.now();
    gl.flush();
    do await new Promise((go) => setTimeout(go, 12));
    while (performance.now() - from < 1500 && gl.clientWaitSync(all, 0, 0) === gl.TIMEOUT_EXPIRED);
    gl.deleteSync(all);
  }

  // Behind the loader a weak card gets a picture now and then, enough to stay warm. The clock starts when the page opens
  async function warm() {
    while (window.loading?.on && level.now !== 'full' && !lost) {
      await Promise.race([window.loading.opened, new Promise((go) => setTimeout(go, BEHIND))]);
      if (dirty) measure();
      else paint();
    }
  }

  // What the page can only show with a scene is laid out before it is measured
  root.classList.add('developing');
  await breath();
  measure(true);
  for (const _ of plan.first()) await breath();
  await settled();
  if (held) photo(min(stops.length - 1, max(0, +query.get('u') || 0)), +(query.get('warm') ?? 4));
  else {
    // While the loader holds the page the other doors are painted too: whoever runs down finds them all
    if (window.loading?.on) await plan.begin();
    if (s.calm) rest();
    else paint();
    await settled();
  }
  root.classList.add('lit');
  root.classList.remove('developing');
  if (held) {
    window.photograph = photo;
    document.title += ' ready';
  } else {
    if (s.calm) go();
    else warm().then(go);
    const early = setTimeout(plan.begin, PLAYS);
    addEventListener('scroll', () => (clearTimeout(early), plan.begin()), { once: true, passive: true });
  }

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
    for (const f of faces) {
      f.classList.remove('away');
      for (const e of [f, ...f.querySelectorAll('[style]')])
        for (const what of ['transform', 'transformOrigin', 'opacity']) e.style[what] = '';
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
  // Whatever gets the keyboard is brought to the front with its door. The browser can't know where that is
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
