/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page is, and when a picture is due. Scrolling is the only thing that moves the camera: at a stop it stays with
// the words, between two stops it goes down the mountain. `u` counts the stops: 1.5 is half way from the second to the third.
import { apps } from './apps.js';
import { level, watch } from './stage/levels.js';
import { afterTurn, bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clip, ease } from './paintbox.js';

const DT = 1 / 30,
  EDGE = 0.05, // of a way: the camera starts a little after the words and is there a little before them
  DOTS = { full: 2300000, light: 430000, still: 430000 },
  APART = 30, // ms between two pictures at the light level
  LATE = 1000, // ms: a card that says nothing for so long is asked again
  HELD = [0, 0.56, 1, 1.56, 2, 2.4, 3, 3.6, 4]; // without movement the camera stands at these, and between two it is dark
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);

// lets the page answer before the next piece of work
const breath = (ms = 0) => new Promise((go) => setTimeout(go, ms));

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
    // how far the page has moved inside a stop that is taller than the window, in px
    inside: 0,
    speed: 0,
    frames: [],
    W: 0,
    H: 0,
    // where the words of a stop are in the window now, in px
    said(f) {
      return { top: f.words.y - scrollY, bottom: f.words.y + f.words.h - scrollY, x: f.words.x, w: f.words.w };
    },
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
    took = 0, // ms that the card had for the last picture
    last = 0,
    was = 0,
    reading = 0,
    stop = null;
  let drawn = watch(gl);
  // a card that is slow even at the light level gets fewer dots first, and only then does the world stand still
  let thin = 1,
    slow = 0;
  function thinner(gap) {
    if (level.now !== 'light' || held || thin < 0.5) return;
    slow = clip(slow + (gap > 90 ? 0.3 : gap > 58 ? 0.12 : -0.08));
    if (slow < 1) return;
    slow = 0;
    thin *= 0.7;
    size();
  }

  function layout() {
    const bottom = Math.max(0, root.scrollHeight - innerHeight);
    const at = stops.map((e) => e.getBoundingClientRect());
    const tops = at.map((r) => Math.min(bottom, Math.max(0, r.top + scrollY)));
    s.frames = stops.map((e, i) => {
      const view = (e.querySelector('[data-view]') ?? e).getBoundingClientRect();
      const say = e.querySelector('.caption').getBoundingClientRect();
      const next = tops[i + 1] ?? bottom;
      const top = tops[i],
        end = Math.min(next, Math.max(top, top + at[i].height - innerHeight));
      return {
        e,
        top,
        end,
        x: view.left,
        y: view.top + scrollY - top,
        w: view.width,
        h: view.height,
        words: { x: say.left, y: say.top + scrollY, w: say.width, h: say.height },
      };
    });
  }
  // the page's place as a number of stops, and the other way round
  function where(y = scrollY) {
    const f = s.frames;
    for (let i = 0; i < f.length - 1; i++) {
      if (y <= f[i].end) return i;
      if (y < f[i + 1].top)
        return i + ease((y - f[i].end) / (f[i + 1].top - f[i].end) / (1 - 2 * EDGE) - EDGE);
    }
    return f.length - 1;
  }
  function placeOf(u) {
    const i = Math.min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    if (u === i || !next) return f.top;
    let a = f.end,
      b = next.top;
    for (let k = 0; k < 24; k++) {
      const m = (a + b) / 2;
      if (where(m) < u) a = m;
      else b = m;
    }
    return b;
  }
  function position(u) {
    reading = scrollY;
    s.u = u;
    s.i = Math.round(u);
    let light = 1;
    if (s.calm) {
      s.u = HELD.reduce((a, b) => (Math.abs(b - u) < Math.abs(a - u) ? b : a));
      for (let k = 1; k < HELD.length; k++)
        light = Math.min(light, Math.abs(u - (HELD[k - 1] + HELD[k]) / 2) / 0.09);
    }
    canvas.style.opacity = light < 1 ? ease(light).toFixed(3) : '';
    const f = s.frames[Math.floor(u)];
    s.inside = Math.min(f.end - f.top, Math.max(0, scrollY - f.top));
  }
  function size() {
    const sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now] * thin, 4096);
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
      before.every((f, i) =>
        ['top', 'end', 'x', 'y', 'w', 'h'].every((k) => Math.abs(f[k] - s.frames[i][k]) < 0.5),
      )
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
    // the first pictures are only for the card, on a canvas of a few dots (tryAll)
    if (!first || held || s.calm) size();
    if (!held) position(where());
    plan.size(s);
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
    if (!(u >= 0 && u <= s.frames.length - 1)) return;
    if (dirty) measure();
    scrollTo({ top: placeOf(u), behavior: 'instant' });
    position(u);
    plan.jump(s);
    run(warm);
    paint();
  }
  // A card makes its own version of every program when it first draws with it, and that takes a while. So each has its turn
  // on a canvas of a few dots, and the page goes on meanwhile
  async function tryAll() {
    const at = s.u;
    canvas.width = canvas.height = 24;
    plan.first(s);
    for (const u of plan.tries) {
      await breath();
      s.u = u;
      plan.jump(s);
      plan.step(s, DT);
      await breath();
      paint();
      const over = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
        from = performance.now();
      gl.flush();
      do await new Promise((go) => setTimeout(go, 8));
      while (
        !lost &&
        gl.clientWaitSync(over, 0, 0) === gl.TIMEOUT_EXPIRED &&
        performance.now() - from < LATE
      );
      gl.deleteSync(over);
    }
    s.u = at;
    s.t = 0;
    size();
    plan.jump(s);
  }
  // Nothing moves by itself: one picture for each place on the page
  let shown = -1;
  function rest() {
    const again = dirty;
    if (dirty) measure();
    position(where());
    // whoever arrives finds everybody in their places: the time that takes is over before the picture is
    if (again || s.u !== shown) {
      plan.jump(s);
      run(s.u === shown ? 1 : 45);
      shown = s.u;
    }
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
    // behind the loader a few pictures a second keep the scene warm, and the rest of the time goes into making things
    const making = window.loading?.on;
    if (fence && (now - sent >= LATE || gl.clientWaitSync(fence, 0, 0) !== gl.TIMEOUT_EXPIRED)) {
      took = now - sent;
      gl.deleteSync(fence);
      fence = null;
    }
    if (now - last < (making ? 250 : level.now === 'full' ? 0 : APART)) return;
    if (fence) return making ? undefined : drawn(now, true);
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60);
    // behind the loader the pictures come slowly on purpose, so there the card's own time counts
    thinner(making ? took : last ? now - last : 0);
    last = now;
    // the page can't move yet, and to ask it where it is would mean a layout for each step of the loader
    if (!making) {
      position(where());
      s.speed += ((scrollY - was) / s.H / Math.max(dt, 1e-3) - s.speed) * Math.min(1, dt * 12);
      was = scrollY;
    }
    s.t += dt;
    plan.step(s, dt);
    paint();
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    sent = now;
    if (making) drawn.rest();
    else drawn(now);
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
  measure(true);
  await breath();
  if (!held && !s.calm) await tryAll();
  if (held) photo(Math.min(stops.length - 1, Math.max(0, +query.get('u') || 0)), +(query.get('warm') ?? 4));
  else if (s.calm) rest();
  else {
    // the first large picture, then the page around it, and then it moves: three short waits instead of a long one
    paint();
    await breath(60);
  }
  root.classList.add('lit');
  root.classList.remove('developing');
  if (!held && !s.calm) await breath(60);
  if (held) {
    window.photograph = photo;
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
