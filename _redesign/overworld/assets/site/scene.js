/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: which place the visitor is at, what is drawn, and what their hands do.
import { Px, hex, clamp, smooth, mix } from './px/px.js';
import * as name from './levels/name.js';
import * as library from './levels/library.js';
import * as workshop from './levels/workshop.js';
import * as ship from './levels/ship.js';
import * as reef from './levels/reef.js';
import * as last from './levels/last.js';
import * as walk from './walk.js';
import { Dog, controls } from './play.js';
import { Sound } from './sound/sound.js';
import { plan, hero } from './tune.js';
import { apps } from './apps.js';

const LEVELS = [name, library, workshop, ship, reef, last],
  WORKSHOP = 2;
// how far into the way from one stop to the next each thing happens
const SHUT = [0.2, 0.3],
  OPEN = [0.3, 0.38],
  WALK = [0.36, 0.64],
  AWAY = [0.62, 0.7],
  INTO = [0.7, 0.8];
const INK = hex('#0a0e2c'),
  STEP = 1 / 60,
  WIDE = [470, 285],
  NARROW = 195,
  PHONE = 700; // how many pixels the picture has, and below what width the page counts as a phone
const ALONE = 0.3; // how loud Fetch is when nobody plays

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
  dirty = true;
const made = [],
  dog = new Dog(),
  sound = new Sound(plan);
const say = (what, o = {}) =>
  sound.play(what, { pan: grid ? clamp((dog.x / grid.w) * 2 - 1, -1, 1) * 0.5 : 0, ...o });
dog.says = (what) => say(what, { gain: dog.play > 0 || what === 'bark' ? 1 : ALONE });
walk.speak(say);

/* one pixel of the picture is a whole number of the screen's own */
function size() {
  const dpr = devicePixelRatio || 1,
    w = innerWidth,
    h = canvas.clientHeight || innerHeight,
    narrow = w <= PHONE,
    want = narrow ? w / NARROW : Math.min(w / WIDE[0], h / WIDE[1]),
    n = Math.max(1, Math.round(want * dpr)),
    gw = Math.ceil((w * dpr) / n),
    gh = Math.ceil((h * dpr) / n);
  if (grid && grid.w === gw && k === n && (Math.abs(grid.h - gh) < 24 || (narrow && gh < grid.h))) return; // the address bar of a phone comes and goes
  k = n;
  grid = new Px(gw, gh);
  canvas.width = gw;
  canvas.height = gh;
  canvas.style.width = (gw * n) / dpr + 'px';
  canvas.style.height = (gh * n) / dpr + 'px';
  root.style.setProperty('--px', Math.max(1.5, n / dpr) + 'px'); // the letters are ten of these high, and never under 15 pixels
  img = ctx.createImageData(gw, gh);
  img.words = new Uint32Array(img.data.buffer);
  made.length = 0;
  seen = -1;
  dirty = true;
}
const level = (n) => {
  if (made[n]) return made[n];
  const code = LEVELS[n],
    S = Object.assign(code.make(grid.w, grid.h), { says: say, next: () => apps.next() });
  made[n] = { S, code };
  if (n === WORKSHOP && apps.at) code.show(S, { app: apps.app, i: apps.at, now: true });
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
    r = open <= 0 ? -1 : open * open * far;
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
    if (still) code.finish?.(S, dog);
    sound.mood(i);
  }
  return { S, code };
}

function draw(u) {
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
  img.words.set(grid.d);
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
  high = 0,
  played = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) {
    then = now;
    return;
  }
  const dt = Math.min(0.1, Math.max(0, now - then) / 1000),
    y = scrollY,
    moved = Math.abs(y - high);
  then = now;
  speed = mix(speed, (y - high) / innerHeight / Math.max(dt, 0.008), 0.2);
  high = y;
  if (still) {
    if (!dirty && !moved) return;
    dirty = false;
  } else for (owed += dt; owed >= STEP; owed -= STEP) tick(STEP);
  if (moved > 2 && dog.play > 0 && !dog.keys.left && !dog.keys.right) dog.rest();
  if (played !== dog.play > 0) {
    played = dog.play > 0;
    root.classList.toggle('playing', played);
  }
  draw(where());
  show();
}

/* a link that is pointed at moves its own sail or bottle */
for (const [key, n] of [
  ['talk', 3],
  ['post', 4],
])
  for (const a of document.querySelectorAll(`[data-${key}]`))
    for (const [on, v] of [
      ['pointerenter', 1],
      ['focus', 1],
      ['pointerleave', 0],
      ['blur', 0],
    ])
      a.addEventListener(on, () => {
        level(n).S.hot = v ? +a.dataset[key] : -1;
        dirty = true;
      });
/* the visitor's hand: things answer first; if there is nothing there, Fetch goes to look */
const spot = (e) => {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * grid.w, ((e.clientY - r.top) / r.height) * grid.h];
};
addEventListener('click', (e) => {
  if (e.target.closest('a, button, .box')) return;
  const [x, y] = spot(e);
  if (seen < 0) {
    walk.press(x, y);
    return;
  }
  const { S, code } = level(seen);
  if (Math.abs(x - dog.x) < 20 && y > dog.y - 34 && y < dog.y + 4) dog.bark();
  else if (!code.press?.(S, x, y, dog) && !still) dog.go(x, y);
  if (e.pointerType === 'touch' && !still) dog.stay();
  if (still) code.settle?.(S);
  dirty = true;
});
controls(dog, () => seen >= 0 && !still);
for (const b of document.querySelectorAll('[data-do="bang"]'))
  b.addEventListener('click', () => {
    const { S } = level(WORKSHOP);
    workshop.light(S, still);
    if (!still) say('fuse', { pan: 0 });
    dirty = true;
  });

// the studio's other apps: the words change by themselves (apps.js), and the workshop changes with them
apps.on(({ app }) => {
  const { S } = level(WORKSHOP),
    here = seen === WORKSHOP;
  workshop.show(S, { app, i: apps.at, now: still, dog: here ? dog : null });
  if (still && here) workshop.finish(S, dog);
  dirty = true;
});

// what comes later is made while nothing else is going on: first the map, then every level in turn
function prepare() {
  const later = window.requestIdleCallback ?? ((f) => setTimeout(f, 60)),
    next = () => {
      if (!walk.warm()) {
        later(next);
        return;
      }
      const n = LEVELS.findIndex((_, i) => !made[i]);
      if (n >= 0) {
        level(n);
        later(next);
      }
    };
  later(next);
}
function start() {
  size();
  measure();
  addEventListener('resize', () => {
    size();
    measure();
    dirty = true;
  });
  new ResizeObserver(() => {
    measure();
    dirty = true;
  }).observe(document.body);
  document.fonts?.ready.then(() => {
    measure();
    dirty = true;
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
    scrollTo({
      top: mix(marks[Math.floor(u)], marks[Math.ceil(u)], u % 1) - innerHeight / 2,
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
    requestAnimationFrame(frame);
    if (!still) prepare();
  }
}
start();
