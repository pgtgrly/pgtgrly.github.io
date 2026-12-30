/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: which place the visitor is at, what is drawn, and what their hands do.
import { bookmark, readingApp, afterTurn } from './reader.js';
import { whenIdle, whileVisible } from './visible.js';
import { Px, hex, clamp, smooth, mix } from './px/px.js';
import * as name from './levels/name.js';
import * as library from './levels/library.js';
import * as workshop from './levels/workshop.js';
import * as ship from './levels/ship.js';
import * as reef from './levels/reef.js';
import * as last from './levels/last.js';
import * as walk from './walk.js';
import { Dog } from './play.js';
import { Sound } from './sound/sound.js';
import { plan, hero } from './tune.js';
import { apps } from './apps.js';
import { speller } from './words.js';

const LEVELS = [name, library, workshop, ship, reef, last],
  WORKSHOP = 2;
// how far into the way from one stop to the next each thing happens
const SHUT = [0.36, 0.42],
  OPEN = [0.42, 0.46],
  WALK = [0.44, 0.56],
  AWAY = [0.54, 0.58],
  INTO = [0.58, 0.64];
const INK = hex('#0a0e2c'),
  STEP = 1 / 60,
  WIDE = [470, 285],
  NARROW = 195,
  PHONE = 700; // how many pixels the picture has, and below what width the page counts as a phone
const ALONE = 0.3; // how loud Fetch is when nobody plays

const low = document.documentElement.hasAttribute('data-low-power');
const q = new URLSearchParams(location.search),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  pinned = q.has('u') ? +q.get('u') : null;
const canvas = document.querySelector('canvas.screen'),
  ctx = canvas.getContext('2d', { alpha: false }),
  stops = [...document.querySelectorAll('[data-stop]')],
  root = document.documentElement;
let grid = null,
  img,
  k = 1,
  t = 0,
  seen = -1,
  then = 0,
  speed = 0,
  dirty = true,
  pane = false,
  width = 0,
  previous = 0;
const made = [],
  dog = new Dog(),
  sound = new Sound(plan);
const say = (what, o = {}) =>
  sound.play(what, { pan: grid ? clamp((dog.x / grid.w) * 2 - 1, -1, 1) * 0.5 : 0, ...o });
dog.says = (what) => say(what, { gain: what === 'bark' ? 1 : ALONE });
walk.speak(say);

/* one pixel of the picture is a whole number of the screen's own */
function size() {
  // Read the current phone's long viewport after a turn, before
  // snapping its canvas back to whole multiples of the pixel grid.
  canvas.style.height = '100lvh';
  // A wider, previous pane can still enlarge innerWidth for the first
  // rotation frame. Read the viewport, not its overflowing content.
  width = root.clientWidth;
  pane = root.clientHeight <= 600 && width > root.clientHeight;
  root.classList.toggle('twin', pane);
  const dpr = devicePixelRatio || 1,
    h = canvas.clientHeight || innerHeight,
    w = pane ? Math.min(Math.round(width * 0.443), h) : width,
    narrow = w <= PHONE,
    want = narrow ? w / NARROW : Math.min(w / WIDE[0], h / WIDE[1]),
    n = Math.max(
      1,
      pane ? Math.min(Math.round(want * dpr), Math.floor((h * dpr) / 212)) : Math.round(want * dpr),
    ),
    gw = Math.ceil((w * dpr) / n),
    gh = Math.ceil((h * dpr) / n);
  root.style.setProperty('--island', w + 'px');
  root.style.setProperty('--px', Math.max(1.5, pane ? Math.min(n / dpr, 2) : n / dpr) + 'px');
  if (grid && grid.w === gw && k === n && grid.h === gh) {
    canvas.style.width = (gw * n) / dpr + 'px';
    canvas.style.height = (gh * n) / dpr + 'px';
    return;
  }
  k = n;
  grid = new Px(gw, gh);
  canvas.width = gw;
  canvas.height = gh;
  canvas.style.width = (gw * n) / dpr + 'px';
  canvas.style.height = (gh * n) / dpr + 'px';
  // The little screen and the painter can share the very same bytes.
  img = new ImageData(new Uint8ClampedArray(grid.d.buffer), gw, gh);
  made.length = 0;
  seen = -1;
  wake();
}
// A tool from the workshop drawer if there's no app for the board.
const spanner = {
  mark: 'M61 8C43 12 42 28 46 39L10 75A11 11 0 0 0 26 91L62 55C84 60 99 41 91 22L76 37L63 35L60 22L75 7Q68 5 61 8ZM14 83A4 4 0 1 0 22 83A4 4 0 1 0 14 83Z',
};
const level = (n) => {
  if (made[n]) return made[n];
  const code = LEVELS[n],
    S = Object.assign(code.make(grid.w, grid.h, pane), {
      says: say,
      next: () => apps.list.length > 1 && apps.next(),
    });
  made[n] = { S, code };
  if (n === WORKSHOP && (!apps.app || apps.app !== speller))
    code.show(S, { app: apps.app ?? spanner, i: apps.at, now: true });
  return made[n];
};

/* where the visitor is: 0 at the first stop, 1 at the second, and everything in between */
let marks = [],
  pin = pinned ?? 0;
const measure = () => {
  marks = stops.map((s) => {
    const r = s.getBoundingClientRect();
    return r.top + scrollY + r.height / 2;
  });
};
const where = () => {
  if (pinned !== null) return pin;
  const y = scrollY + innerHeight / 2,
    end = marks.length - 1;
  for (let i = 0; i < end; i++)
    if (y < marks[i + 1]) return i + clamp((y - marks[i]) / (marks[i + 1] - marks[i]));
  return end;
};

// round the place where Fetch stands, everything else is dark
function iris(p, x, y, open) {
  if (open >= 1) return;
  const far = Math.hypot(Math.max(x, p.w - x), Math.max(y, p.h - y)) + 2,
    r = (0.48 + 0.52 * open * open) * far;
  for (let j = 0; j < p.h; j++) {
    const d = r * r - (j + 0.5 - y) ** 2,
      o = j * p.w;
    if (d <= 0) {
      p.d.fill(INK, o, o + p.w);
      continue;
    }
    const s = Math.sqrt(d),
      a = clamp(Math.round(x - s), 0, p.w),
      b = clamp(Math.round(x + s), 0, p.w);
    p.d.fill(INK, o, o + a);
    p.d.fill(INK, o + b, o + p.w);
  }
}
function enter(i) {
  const { S, code } = level(i);
  if (seen !== i) {
    seen = i;
    walk.leave();
    dog.enter(S);
    code.start?.(S, dog);
    if (still) {
      code.finish?.(S, dog);
      if (i === WORKSHOP) nameAction();
    }
    sound.mood(i);
  }
  return { S, code };
}

function draw(u) {
  previous = u;
  const end = stops.length - 1,
    n = Math.min(end, Math.floor(u)),
    f = u - n;
  if (still) {
    if (f > SHUT[1] && f < INTO[0]) {
      seen = -1;
      walk.draw(grid, t, n, 0.5, { all: true });
      return;
    }
    const { S, code } = enter(f >= INTO[0] ? n + 1 : n);
    code.draw(grid, S, t, dog);
    return;
  }
  if (f < SHUT[1] || f > INTO[0] || n === end) {
    const { S, code } = enter(f > INTO[0] ? n + 1 : n);
    code.draw(grid, S, t, dog);
    iris(grid, dog.x, dog.y - 16, f > INTO[0] ? smooth(...INTO, f) : n < end ? 1 - smooth(...SHUT, f) : 1);
    return;
  }
  seen = -1;
  if (made[WORKSHOP]?.S.gone) walk.ruin();
  const [x, y] = walk.draw(grid, t, n, smooth(...WALK, f));
  iris(grid, x, y, Math.min(smooth(...OPEN, f), 1 - smooth(...AWAY, f)));
}
const show = () => {
  ctx.putImageData(img, 0, 0);
};
function tick(dt) {
  t += dt;
  if (seen < 0) {
    walk.tick(dt);
    return;
  }
  const { S, code } = level(seen);
  code.step?.(S, dt, t, dog);
  if (walk.found.kite) dog.kite ??= { x: dog.x, y: dog.y - 40 };
  dog.tick(dt, 1 + Math.min(2.5, Math.abs(speed) * 2));
  hero.sliding = dog.sliding;
}

let owed = 0,
  high = 0;
let pending = 0;
function wake() {
  dirty = true;
  if (still && pinned == null && !pending && !document.hidden && root.classList.contains('lit')) {
    pending = requestAnimationFrame((now) => {
      pending = 0;
      frame(now);
    });
  }
}
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, now - then) / 1000),
    y = scrollY,
    moved = Math.abs(y - high);
  then = now;
  speed = mix(speed, (y - high) / innerHeight / Math.max(dt, 0.008), 0.2);
  high = y;
  if (still) {
    if (!dirty && !moved) return;
    // Between stations the overview is static in reduced motion. So is
    // each level, until a real tap or focus change alters its contents.
    if (!dirty) {
      const pos = where(),
        a = Math.floor(pos),
        f = pos - a;
      if (
        (f <= SHUT[1] && seen === a) ||
        (f >= INTO[0] && seen === a + 1) ||
        (seen < 0 && Math.floor(previous) === a && f > SHUT[1] && f < INTO[0])
      ) {
        previous = pos;
        return;
      }
    }
    dirty = false;
  } else for (owed += dt; owed >= STEP; owed -= STEP) tick(STEP);
  draw(where());
  show();
}

/* Keyboard focus lights the matching sail or bottle. */
for (const [key, n] of [
  ['talk', 3],
  ['post', 4],
])
  for (const a of document.querySelectorAll(`[data-${key}]`))
    for (const [on, v] of [
      ['focus', 1],
      ['blur', 0],
    ])
      a.addEventListener(on, () => {
        level(n).S.hot = v ? +a.dataset[key] : -1;
        wake();
      });
/* A tap on a character or prop gives a local answer. */
const spot = (e) => {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * grid.w, ((e.clientY - r.top) / r.height) * grid.h];
};
addEventListener('click', (e) => {
  if (e.target.closest('a, button, .box')) return;
  const [x, y] = spot(e);
  if (x < 0 || x >= grid.w || y < 0 || y >= grid.h) return;
  if (seen < 0) {
    walk.press(x, y);
    return;
  }
  const { S, code } = level(seen);
  if (Math.abs(x - dog.x) < 20 && y > dog.y - 34 && y < dog.y + 4) dog.bark();
  else code.press?.(S, x, y, dog, still);
  if (still && seen === WORKSHOP) nameAction();
  if (still) code.settle?.(S);
  wake();
});

document.querySelector('[data-bark]')?.addEventListener('click', () => {
  dog.bark();
  wake();
});
document.querySelector('[data-lantern]')?.addEventListener('click', () => {
  const { S } = level(1);
  // Toggle each lantern in turn, whether approached by keyboard or touch.
  const n = ((S.current ?? -1) + 1) % S.lamps.length;
  const [x, y] = S.lamps[n];
  S.current = n;
  library.press(S, x, y + 5, dog);
  wake();
});
for (const b of document.querySelectorAll('[data-do="bang"]'))
  b.addEventListener('click', () => {
    const { S } = level(WORKSHOP);
    if (S.rest) {
      workshop.tug(S, still);
      wake();
      return;
    }
    workshop.light(S, still, seen === WORKSHOP ? dog : null);
    nameAction();
    say('fuse', { pan: 0 });
    wake();
  });

const button = document.querySelector('[data-do="bang"]');
const nameAction = () => {
  if (button)
    button.textContent =
      !apps.app || apps.app !== speller
        ? 'Tug the chain'
        : still && made[WORKSHOP]?.S.done
          ? 'Rebuild the wall'
          : 'Light the fuse';
};
nameAction();
// the studio's other apps: the words change by themselves (apps.js), and the workshop changes with them
apps.onFrame(({ app }) => {
  nameAction();
  const { S } = level(WORKSHOP),
    here = seen === WORKSHOP;
  workshop.show(S, { app, i: apps.at, now: still, dog: here ? dog : null });
  if (still && here) workshop.finish(S, dog);
  wake();
});

// what comes later is made while nothing else is going on: first the map, then every level in turn
function prepare() {
  const next = () => {
    if (!walk.warm()) {
      whenIdle(next);
      return;
    }
    if (low) return;
    const n = LEVELS.findIndex((_, i) => !made[i]);
    if (n >= 0) {
      level(n);
      whenIdle(next);
    }
  };
  whenIdle(next);
  // Behind the loader nobody is walking yet, so the map and all levels are made there.
  const whole = async () => {
    while (window.loading.on) {
      if (walk.warm()) {
        const n = low ? -1 : LEVELS.findIndex((_, i) => !made[i]);
        if (n < 0) return;
        level(n);
        window.loading.to((n + 1) / LEVELS.length);
      }
      await new Promise((go) => setTimeout(go));
    }
  };
  window.loading?.wait(whole());
}
// Map the plain page or previous turn to the corresponding island.
// Where possible leave the selected app, its link and selector together.
const shortWorkshop = matchMedia(
  '(max-height: 42rem) and (orientation: portrait), (max-height: 22rem) and (max-width:45rem)',
);
function land(n, control, part = 0.5) {
  if (pinned !== null) return;
  const stop = stops[n],
    start = marks[n] - stop.offsetHeight * 0.5;
  let top = start + Math.max(0, stop.offsetHeight - innerHeight) * part;
  if (n === WORKSHOP) {
    if (shortWorkshop.matches) top = start + Math.max(0, stop.offsetHeight - innerHeight);
    top = afterTurn(top, stop, null, () => ({ top: 8, bottom: innerHeight - 10 }), control);
  }
  scrollTo({ top, behavior: 'instant' });
}
function start() {
  const restore = bookmark('[data-stop]');
  root.classList.add('js');
  size();
  measure();
  restore((n, el, control) => land(n, control));
  addEventListener('resize', () => {
    const turning = width !== root.clientWidth;
    const n = Math.round(previous);
    size();
    measure();
    if (turning) land(n, readingApp(false, stops[n]), n === WORKSHOP ? 1 : 0);
    wake();
  });
  new ResizeObserver(() => {
    measure();
    wake();
  }).observe(document.body);
  document.fonts?.ready.then(() => {
    measure();
    wake();
  });
  if (still) t = 4.2;
  else {
    draw(where());
    for (let i = 0; i < 30; i++) tick(STEP);
  }
  draw(where());
  show();
  root.classList.add('lit');
  window.world = {
    run: (n) => {
      for (let i = 0; i < n * 3; i++) tick(STEP);
      draw(where());
      show();
    },
    dog,
    walk,
    level: () => level(Math.max(0, seen)),
  };
  window.photograph = (u, warm = 20) => {
    pin = u;
    seen = -1;
    measure();
    const studio = u === WORKSHOP && shortWorkshop.matches;
    scrollTo({
      top: studio
        ? marks[u] + stops[u].offsetHeight / 2 - innerHeight
        : mix(marks[Math.floor(u)], marks[Math.ceil(u)], u % 1) - innerHeight / 2,
      behavior: 'instant',
    });
    draw(pin);
    if (!still) for (let i = 0; i < warm * 3; i++) tick(STEP);
    draw(pin);
    show();
    return [grid.w, grid.h];
  };
  if (pinned !== null) {
    window.photograph(pinned, +(q.get('warm') || 30));
    requestAnimationFrame(() => {
      document.title += ' ready';
    });
  } else {
    then = performance.now();
    high = scrollY;
    if (still) {
      addEventListener(
        'scroll',
        () => {
          if (!pending && !document.hidden)
            pending = requestAnimationFrame((now) => {
              pending = 0;
              frame(now);
            });
        },
        { passive: true },
      );
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          cancelAnimationFrame(pending);
          pending = 0;
        } else wake();
      });
    } else
      whileVisible(frame, {
        resume(time) {
          then = time;
        },
      });
    if (!still) prepare();
  }
}
start();
