/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: where the visitor is, where the wind is, and what is drawn.
import { whenIdle, whileVisible } from './visible.js';
import { World } from './world.js';
import { Steed } from './steed.js';
import { Plain } from './paint/plain.js';
import { clamp, mix } from './kit/shape.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { name } from './places/name.js';
import { talks } from './places/talks.js';
import { writing } from './places/writing.js';
import { studio } from './places/studio.js';
import { end } from './places/end.js';

const PLACES = { name, talks, writing, studio, end };
const PHONE = 0.85; // narrower than this for its height, the page is laid out for a phone
const TALL = 10; // how many units of the painting fit the window from top to bottom, and how many must fit across
const WIDE = 15.8;
const SLIM = 7.4;
const PAD = [16, 7]; // how much bare cloth there is at least round a line of words, in pixels
const CALM_AFTER = 4.5; // seconds without a move until the wind drops
const STEP = 1 / 60;
const [SLOW, PATIENCE, COARSE] = [23, 50, 0.5]; // milliseconds a frame that are too many, frames until something is done, and the fewest pixels
const q = new URLSearchParams(location.search);
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still');
const pinned = q.has('u') ? +q.get('u') : null;
const root = document.documentElement;
const canvas = document.querySelector('canvas.panel');
const stops = [...document.querySelectorAll('[data-stop]')];

const sound = new Sound(plan);
const say = (what, { x = 0, ...o } = {}) =>
  !calm || o.press ? sound.play(what, { pan: clamp(x / 8, -0.7, 0.7), ...o }) : null;

/* the page and the cloth are one: `unit` pixels of the page are one unit of the painting */
let world;
let steed;
let unit = 90;
let narrow = false;
let bares = [];
let here = 0;
let dirty = true;
let restoring = false;
// A still painting only needs a new frame after a change to the paper,
// the visitor's position or the app. Painting once can satisfy all three.
let waiting = null;
function invalidate() {
  dirty = true;
  if (!calm || pinned !== null || restoring || waiting !== null || document.hidden) return;
  waiting = requestAnimationFrame(() => {
    waiting = null;
    if (!restoring && !document.hidden && dirty) draw();
  });
}
let flat = false; // no graphics card: the whole length of the painting is made once, and nothing moves
const middle = () => world.panel.cam.y;
const page = (el) => {
  const r = el.getBoundingClientRect();
  return {
    x: (r.left + r.width / 2 - innerWidth / 2) / unit,
    y: (r.top + scrollY) / unit,
    w: r.width / unit,
    h: r.height / unit,
  };
};
let fold = 1; // pixels of the canvas in a pixel of the page, when it is flat
let fine = 1; // less than 1 when the machine cannot keep up
function size() {
  const { panel } = world;
  const [w, h] = [innerWidth, canvas.clientHeight || innerHeight];
  const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h))) * fine;
  narrow = w / innerHeight < PHONE;
  unit = narrow ? w / SLIM : Math.min(innerHeight / TALL, w / WIDE);
  root.style.setProperty('--unit', `${unit}px`);
  if (flat) {
    // The software painter holds the whole cloth in memory. Cap the
    // long dimension and the total area, including on a high-density tablet.
    fold = Math.min(
      devicePixelRatio || 1,
      narrow ? 1.5 : 1,
      14700 / root.scrollHeight,
      Math.sqrt(7600000 / (w * root.scrollHeight)),
    );
    panel.cam.w = w / unit / 2;
    return panel.size(Math.round(w * fold), Math.round(root.scrollHeight * fold));
  }
  panel.size(Math.round(w * dpr), Math.round(h * dpr));
  panel.cam.w = w / unit / 2;
  panel.cam.h = h / unit / 2;
}
const spots = () => stops.map((el) => page(el));
let laid = [];
function make(i) {
  const el = stops[i];
  const p = laid[i];
  return world.place(PLACES[el.dataset.stop], {
    top: p.y,
    h: p.h,
    w: innerWidth / unit / 2,
    narrow,
    el,
    page,
    index: i,
    calm,
    unit: () => unit,
    says: say,
  });
}
// everything again: at the start, and when the page has changed its shape
function build() {
  const done = new Map(
    world.places.map((p) => [
      p.index,
      Math.max(0, ...world.pieces.filter((v) => v.place === p).map((v) => v.done)),
    ]),
  );
  const horse = steed && { ...steed };
  world.empty();
  size();
  laid = spots();
  steed = new Steed(world, say);
  steed.it.piece.done = 1;
  const now = seen();
  // what is in view first, the rest while nothing else is going on
  const queue = stops.map((_, i) => i).sort((a, b) => Math.abs(a - now) - Math.abs(b - now));
  const all = [];
  const one = () => {
    // A fast scroll can overtake the idle queue. Paint that view next.
    const nearest = seen();
    queue.sort((a, b) => Math.abs(a - nearest) - Math.abs(b - nearest));
    const i = queue.shift();
    all[i] = make(i);
    if (i === now || i === nearest || done.get(i) > 0.5)
      for (const v of world.pieces) if (v.place === all[i]) v.done = 1;
    if (calm) all[i].still?.();
    invalidate();
  };
  one();
  if (calm || pinned !== null || done.size) while (queue.length) one();
  else {
    const next = () => {
      if (!queue.length || at !== all) return;
      one();
      whenIdle(next, { timeout: 700 });
    };
    whenIdle(next, { timeout: 700 });
  }
  at = all;
  measure();
  here = now;
  if (horse) for (const k of ['x', 'y', 'size', 'way', 'face', 'gait']) steed[k] = horse[k];
  else steed.put(home());
  steed.show();
}
let at = [];
const seen = () => {
  const y = (scrollY + innerHeight * 0.55) / unit;
  let i = laid.findIndex((p) => y < p.y + p.h);
  if (scrollY + innerHeight > root.scrollHeight - 30) i = stops.length - 1;
  return i < 0 ? stops.length - 1 : i;
};
const home = () => {
  const quiet = at[here]?.home ?? [0, 4, 0.7];
  const [x, y, s, r] = typeof quiet === 'function' ? quiet(middle() - laid[here].y) : quiet;
  // a place that is taller than the window: he stays where the visitor is
  const top = laid[here].y;
  const low = world.panel.cam.y - world.panel.cam.h + 1.6;
  const high = world.panel.cam.y + world.panel.cam.h - 1.6;
  return [x, here ? clamp(top + y, low, Math.max(low, high)) : top + y, s, r];
};
// where the words are, line by line: the cloth is left bare round them
function measure() {
  bares = [];
  const range = document.createRange();
  const lines = (el) => {
    range.selectNodeContents(el);
    return [...range.getClientRects()];
  };
  for (const el of document.querySelectorAll('[data-bare]')) {
    const box = el.getBoundingClientRect();
    if (!box.width) continue;
    const mark = el.classList.contains('aside') ? 26 : 0; // a small sign stands before those
    // of several apps only the one that is shown
    const shown = el.querySelector('.one-by-one')
      ? [...el.querySelectorAll('.app[data-on] > *, .apps-nav')]
      : [el];
    for (const r of shown.flatMap(lines))
      if (r.width > 2 && r.height > 2 && r.left < innerWidth && r.right > 0)
        bares.push([
          r.left - PAD[0] - mark,
          r.top + scrollY - PAD[1],
          r.right + PAD[0],
          r.bottom + scrollY + PAD[1],
        ]);
  }
  kept = null;
  blocks = [...document.querySelectorAll('[data-bare], .leaves')]
    .map(page)
    .filter((b) => b.w)
    .map((b) => [b.x - b.w / 2, b.y, b.x + b.w / 2, b.y + b.h]);
  invalidate();
}
let kept = null; // where the page stood when the words were last looked at
function look() {
  if (flat) return;
  const { panel } = world;
  panel.cam.x = 0;
  panel.cam.y = scrollY / unit + panel.cam.h;
  const [h, soft, y] = [canvas.clientHeight || innerHeight, narrow ? 30 : 44, scrollY];
  if (y === kept) return;
  kept = y;
  panel.keep(
    bares.filter((b) => b[3] - y > -soft && b[1] - y < h + soft).map((b) => [b[0], b[1] - y, b[2], b[3] - y]),
    innerWidth,
    h,
    soft,
  );
}

/* One tap sends the wind to that place on the cloth. */
const wind = { px: 0, py: 0, left: 0 };
const spot = () => [(wind.px - innerWidth / 2) / unit, wind.py / unit];
const place = () => {
  const y = spot()[1];
  return at.find((p, i) => p && y >= laid[i].y && y < laid[i].y + laid[i].h);
};
addEventListener('click', (e) => {
  if (!steed || flat || e.target.closest('a, button, .apps')) return;
  Object.assign(wind, { px: e.clientX, py: e.clientY + scrollY, left: CALM_AFTER });
  const [x, y] = spot();
  if (!place()?.press?.(x, y) && !calm) {
    if (Math.hypot(x - steed.x, y - steed.y) < 1.6 * steed.size + 0.4) {
      say('neigh', { x });
      steed.vy = -5;
    } else say('gust', { x });
  }
  if (calm) place()?.still?.();
  invalidate();
});
for (const b of document.querySelectorAll('[data-do="bang"]'))
  b.addEventListener('click', () => {
    at.find((p) => p?.light)?.light();
    invalidate();
  });
let refresh;
apps.onFrame(({ app }) => {
  clearTimeout(refresh);
  if (!flat) invalidate();
  if (flat) {
    at.find((p) => p?.turn)?.turn(app, apps.at);
    refresh = setTimeout(() => (measure(), (dirty = false), strips([at.findIndex((p) => p?.turn)])), 50);
    return null;
  }
  requestAnimationFrame(measure);
  refresh = setTimeout(measure, 460);
  return at.find((p) => p?.turn)?.turn(app, apps.at);
});

// he does not stand on words: the nearest place beside them is as close as he comes
let blocks = [];
function aside(p) {
  const [mx, my] = [1.75 * steed.size, 1.35 * steed.size];
  const { w } = world.panel.cam;
  for (const [x0, y0, x1, y1] of blocks) {
    if (p[0] < x0 - mx || p[0] > x1 + mx || p[1] < y0 - my || p[1] > y1 + my) continue;
    const ways = [
      [x0 - mx - p[0], 0],
      [x1 + mx - p[0], 0],
      [0, y0 - my - p[1]],
      [0, y1 + my - p[1]],
    ].filter(([u]) => Math.abs(p[0] + u) < w - mx * 0.5 || !u);
    const [u, v] = ways.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
    p[0] += u;
    p[1] += v;
  }
}

/* ---- one moment ---- */
const { cos, sin } = Math;
function tick(dt) {
  look();
  const was = here;
  here = seen();
  if (was !== here) {
    sound.mood(here);
    wind.left = 0;
  }
  wind.left = Math.max(0, wind.left - dt);
  const want = wind.left > 0 ? spot() : null;
  const last = here === stops.length - 1 ? at[here]?.stable : null;
  if (want) aside(want);
  const t = world.time;
  steed.tick(dt, t, { want, home: home(), stable: last, view: world.panel.cam.h * 2 });
  const w = { x: steed.x, y: steed.y, blow: steed.blow, home: !!last && !want };
  world.tick(dt, w);
  for (const [i, p] of at.entries()) if (p && Math.abs(i - here) < 2) p.tick?.(dt, t, w);
  // the light goes slowly round the gold, and the near things lean a little away from the wind
  world.panel.light = [cos(t * 0.21) * 1.6, 2.2 + sin(t * 0.33) * 1.2, 1];
  const k = 1 - Math.exp(-dt * 2);
  world.lean[0] += (clamp(steed.x / world.panel.cam.w, -1, 1) - world.lean[0]) * k;
  world.lean[1] += (clamp((steed.y - middle()) / world.panel.cam.h, -1, 1) - world.lean[1]) * k;
}
// one part of the painting after another, as time allows; the horse is in every one of them
function strips(all = stops.map((_, i) => i), then = null) {
  const layout = laid;
  const now = seen();
  const queue = [...all].sort((a, b) => Math.abs(a - now) - Math.abs(b - now));
  const { panel } = world;
  const one = () => {
    if (layout !== laid) return;
    const i = queue.shift();
    if (i === undefined || !at[i]) return then?.();
    const { y, h } = laid[i];
    here = i;
    Object.assign(panel.cam, { x: 0, y: y + h / 2, h: h / 2 });
    panel.at = Math.round(y * unit * fold);
    const soft = narrow ? 30 : 44;
    panel.keep(
      bares.map((b) => [b[0], b[1] - y * unit, b[2], b[3] - y * unit]),
      innerWidth,
      h * unit,
      soft,
    );
    steed.put(at[i].stable ?? home());
    world.draw();
    pinned === null ? setTimeout(one, 30) : one();
  };
  one();
}
function draw() {
  if (flat) {
    dirty = false;
    return strips();
  }
  look();
  if (calm) {
    here = seen();
    steed.put(at[here]?.stable && here === stops.length - 1 ? at[here].stable : home());
  }
  world.draw();
  dirty = false;
}
let then = 0;
let [slow, count] = [0, 0];
// too slow for a second or two: fewer pixels
function pace(ms) {
  if (ms > 400) return;
  slow += ms;
  if (++count < PATIENCE) return;
  if (slow / count > SLOW && fine > COARSE) {
    fine = Math.max(COARSE, fine * 0.8);
    size();
  }
  slow = count = 0;
}
function frame(now) {
  if (restoring) return;
  const took = now - then;
  const dt = Math.min(0.05, took / 1000 || STEP);
  then = now;
  pace(took);
  tick(dt);
  draw();
}

async function start() {
  try {
    world = new World(canvas, { calm });
    await world.panel.ready();
  } catch {
    calm = flat = true;
    root.classList.add('flat');
    world = new World(canvas, { calm, Panel: Plain });
  }
  build();
  let shape = [innerWidth, innerHeight, root.scrollHeight];
  const again = () => {
    const now = [innerWidth, innerHeight, root.scrollHeight];
    const same =
      now[0] === shape[0] &&
      Math.abs(now[2] - shape[2]) < 3 &&
      (now[1] === shape[1] || (narrow && matchMedia('(hover: none)').matches));
    if (same) return measure();
    shape = now;
    build();
  };
  let soon;
  const wait = () => {
    clearTimeout(soon);
    soon = setTimeout(again, 140);
  };
  addEventListener('resize', wait);
  new ResizeObserver(wait).observe(document.body);
  document.fonts?.ready.then(again);
  if (calm && !flat) addEventListener('scroll', invalidate, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    restoring = true;
  });
  canvas.addEventListener('webglcontextrestored', async (e) => {
    e.preventDefault(); // no need to start the page over
    world.renew(canvas);
    await world.panel.ready();
    build();
    restoring = false;
    invalidate();
  });
  if (calm && pinned === null)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && dirty) invalidate();
    });
  root.classList.toggle('calm', calm);
  if (pinned === null) draw();
  root.classList.add('lit');
  const run = (n) => {
    if (!calm) for (let i = 0; i < n * 3; i++) tick(STEP);
    draw();
  };
  window.world = { run, world, steed: () => steed, place: (i) => at[i], wind, finish: () => world.finish() };
  // a picture of stop u, or of what lies between two of them
  window.photograph = (u, warm = 20) => {
    const mark = (i) =>
      i ? Math.min(root.scrollHeight - innerHeight, (laid[i].y + laid[i].h / 2) * unit - innerHeight / 2) : 0;
    if (flat) return scrollTo({ top: mark(u), behavior: 'instant' });
    scrollTo({
      top: mix(mark(Math.floor(u)), mark(Math.min(stops.length - 1, Math.ceil(u))), u % 1),
      behavior: 'instant',
    });
    world.finish();
    look();
    here = seen();
    steed.put(here === stops.length - 1 && at[here].stable ? at[here].stable : home());
    run(warm);
  };
  if (pinned !== null)
    document.fonts.ready.then(() => {
      again();
      window.photograph(pinned, +(q.get('warm') || 30));
      requestAnimationFrame(() => (document.title += ' ready'));
    });
  else if (!calm)
    whileVisible(frame, {
      resume(time) {
        then = time;
      },
    });
}
try {
  await start();
} catch (e) {
  // no WebGL: the page has a plain dress of its own
  root.classList.add('flat');
  root.classList.remove('lit');
  if (pinned !== null) document.title += ' ready';
  console.info(String(e));
}
