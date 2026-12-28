/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The loom. The page is one length of cloth: scrolling winds it up, and whatever has not been woven yet gets woven as it comes into sight.
import { clamp } from './kit/shape.js';
import { loaded } from './faces.js';
import { prepared } from './linking.js';
import { painted } from './surface.js';
import { afterTurn, bookmark, leaveScene } from './reader.js';
import { frameBudget } from './visible.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { open, Card } from './gl.js';
import { Spinner } from './spinner.js';
import { Hanging } from './hanging.js';
import { Weaving } from './weaving.js';
import { Air } from './air.js';
import { Holes } from './holes.js';
import { Mend } from './mend.js';
import { Figures } from './figures.js';
import { Crew } from './crew.js';
import { Fuse } from './fuse.js';
import { Hands } from './hands.js';
import { read } from './page.js';

const root = document.documentElement,
  canvas = document.querySelector('.loom'),
  asked = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
await painted();
const light = root.hasAttribute('data-low-power');
const gl = open(canvas, light);
const controller = new AbortController();
const { signal } = controller;
let budget;

/* what every part of the loom may ask for */
const w = {
  gl,
  signal,
  canvas,
  apps,
  reduced,
  band: canvas.dataset.loom === 'band', // only the end of a cloth, over an inner page
  calm: reduced || asked.has('still'),
  pinned: asked.has('u'), // held at one place, for a picture
  W: 0,
  H: 0,
  Y: 0, // how far the page has scrolled
  dpr: 1,
  phone: false,
  pitch: 3, // from one thread to the next
  side: 16, // of the floor, beside the cloth
  beam: 0, // the wood at the top, with the menu on it
  bar: 0, // the wood at the bottom, with the buttons on it
  END: 0, // where the cloth ends
  t: 0,
  D: null,
  parts: [],
  redraw() {},
};
const plainPage = (why) => {
  if (signal.aborted) return;
  const restore = !w.band && root.classList.contains('lit') && leaveScene('.cloth');
  controller.abort();
  if (pending) cancelAnimationFrame(pending);
  pending = 0;
  budget?.release();
  w.sound?.set(false, { save: false });
  w.redraw = () => {};
  root.classList.remove('js', 'lit');
  if (restore) restore();
  console.info('The loom is not running, so the page shows its words on plain cloth.', why);
};

/* ---- size ---- */
const pace = { scale: 1, slow: 0, last: 0 };
function fit() {
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!W || !H) return false;
  const phone = W < 640,
    cap = w.card.soft || light ? 640000 : phone || navigator.deviceMemory <= 4 ? 1600000 : 2400000,
    dpr = Math.min(devicePixelRatio, 2, Math.sqrt(cap / (W * H)), 4096 / Math.max(W, H + 80)) * pace.scale,
    width = Math.max(1, Math.floor(W * dpr)),
    height = Math.max(1, Math.floor(H * dpr));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  Object.assign(w, {
    ...{ W, H, phone, dpr: canvas.width / W },
    pitch: w.band ? (phone ? 2.2 : 3) : phone ? 2.1 : W > 1700 ? 3.6 : 3,
    side: phone ? 7 : 16,
    beam: high('.top'),
    bar: high('.keys'),
  });
  w.spinner.size(canvas.width, Math.ceil((H + 80) * w.dpr));
  return true;
}
let built = '';
const high = (s) => document.querySelector(s)?.offsetHeight ?? 0;
const measure = () => [w.W, high('main')].join('x');
function rebuild() {
  if (!fit()) return false;
  w.Y = w.band ? 0 : scrollY;
  w.fuse.stop();
  w.holes.clear();
  w.figures.clear();
  read(w);
  w.spinner.load(w.D);
  w.crew.place();
  w.weaving.jump();
  built = measure();
  return true;
}

/* ---- time ---- */
function advance(dt) {
  w.t += dt;
  w.Y = w.band ? 0 : scrollY;
  if (w.band) w.weaving.fell = w.END;
  else {
    w.weaving.step(dt);
    w.holes.step(dt);
    w.fuse.step(dt);
    w.crew.step(dt);
    w.figures.step(dt);
  }
  w.hands.step(dt);
  w.air.drift(dt);
}
function draw() {
  if (!w.W || signal.aborted) return;
  w.spinner.cover();
  w.hanging.draw();
  w.weaving.clip();
  mood();
}
let heard = -1;
function mood() {
  const at = (w.Y + w.H * 0.5) / w.pitch,
    k = w.parts.findIndex((p) => at < p.y0 + p.n);
  if (k !== heard) w.sound.mood((heard = k));
}
let pending = 0;
function ask() {
  if (!signal.aborted && !pending && !document.hidden && !(w.band && scrollY > w.H + 40))
    pending = requestAnimationFrame(frame);
}
function frame(now) {
  pending = 0;
  if (signal.aborted) return;
  ask();
  if (budget && !budget.due(now, pace.last)) return;
  const raw = Math.max(0, now - pace.last) / 1000;
  pace.last = now;
  if (document.hidden || (w.band && scrollY > w.H + 40)) return;
  advance(Math.min(0.05, raw));
  draw();
  // a gap of more than a second and a half is a tab that slept
  if (raw > 1.5) return;
  pace.slow =
    raw > 1 / (light ? 24 : 36) ? pace.slow + Math.min(raw, 0.5) : Math.max(0, pace.slow - raw * 0.5);
  if (pace.slow < 1.4 || pace.scale <= 0.5) return;
  pace.slow = -1;
  pace.scale = Math.max(0.5, pace.scale * 0.82);
  fit();
  draw();
}

/* ---- for pictures ---- */
function show() {
  const top = (e) => e.getBoundingClientRect().top + scrollY,
    stops = [
      ...document.querySelectorAll(
        w.phone ? '.cloth, .studio:has(.game) .picture, .after' : '.cloth, .after',
      ),
    ];
  // stop 1.5 is half way between the second cloth and the third
  const go = (u) => {
    const a = clamp(Math.floor(u), 0, stops.length - 1),
      y = top(stops[a]),
      next = stops[a + 1] ? top(stops[a + 1]) : root.scrollHeight;
    scrollTo({
      top: y - (stops[a].classList.contains('picture') ? 9 : a ? 24 : 0) + (next - y) * (u - a),
      behavior: 'instant',
    });
  };
  window.world = {
    w,
    go,
    run(n) {
      if (signal.aborted) return;
      for (let i = 1; i < n; i++) {
        advance(0.05);
        if (w.spinner.dirty.length > 8) w.spinner.cover();
      }
      advance(0.016);
      draw();
    },
  };
  window.photograph = (u, warm = 20) => {
    go(u);
    w.spinner.again();
    world.run(Math.max(2, warm));
    return [0, 0];
  };
}

/* ---- start ---- */
function listen() {
  // The two faces are woven in the picture. Give the same action to the keys on the beam.
  const picture = document.querySelector('.picture'),
    wave = document.querySelector('.meet');
  if (picture && wave && 'IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(
      ([entry]) => wave.classList.toggle('here', entry.intersectionRatio >= 0.4),
      {
        rootMargin: '0px 0px -15% 0px',
        threshold: 0.4,
      },
    );
    watcher.observe(picture);
    signal.addEventListener('abort', () => watcher.disconnect(), { once: true });
  }
  document.addEventListener(
    'focusin',
    ({ target }) => {
      if (!target.matches('main :focus-visible')) return;
      const rect = target.getBoundingClientRect();
      if (rect.bottom > w.weaving.edge() - 8 || rect.top < 0) target.scrollIntoView({ block: 'center' });
    },
    { signal },
  );
  let timer = 0;
  const again = () => {
    if (signal.aborted || !rebuild()) return;
    advance(0);
    draw();
  };
  addEventListener(
    'resize',
    () => {
      const turning = canvas.clientWidth !== w.W;
      if (!turning && Math.abs(canvas.clientHeight - w.H) <= 130) return;
      const arrow = turning && apps.visibleArrow;
      if (arrow && scrollY) {
        const top = afterTurn(scrollY, arrow.closest('.game'), undefined, bounds, arrow);
        scrollTo({ top, behavior: 'instant' });
      }
      again();
    },
    { signal },
  );
  const resize = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => built !== measure() && again(), 60);
  });
  resize.observe(document.querySelector('main') || document.body);
  document.addEventListener(
    'visibilitychange',
    () => {
      pace.last = performance.now();
      cancelAnimationFrame(pending);
      pending = 0;
      if (!document.hidden) w.redraw();
    },
    { signal },
  );
  const off = apps.on(() => {
    w.fuse.dye = 0;
    w.fuse.caption();
  });
  const unpaint = apps.onFrame(({ d }) => w.fuse.change(d));
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer);
      resize.disconnect();
      off();
      unpaint();
    },
    { once: true },
  );
}
const bounds = (control) => ({
  top: 12,
  bottom: Math.min(canvas.clientHeight * 0.83, canvas.clientHeight - high('.keys')) - 8,
  group: control.closest('.game'),
});
function begin() {
  if (signal.aborted) return;
  try {
    w.card.check();
  } catch (e) {
    plainPage(e.message);
    return;
  }
  // Keep the stitched labels and links on their plain cloth until the
  // loom can paint them. Measure the new folds at the reader's place.
  if (!w.band && !root.classList.contains('js')) {
    const restore = bookmark('.cloth', bounds);
    root.classList.add('js');
    restore();
  }
  if (!rebuild()) {
    addEventListener('resize', begin, { once: true, signal });
    return;
  }
  listen();
  show();
  for (let i = 0; i < (w.pinned ? 4 : 1); i++) advance(0.03);
  draw();
  if (w.pinned || w.calm) canvas.style.transition = 'none';
  root.classList.add('lit');
  if (w.pinned) {
    if (!w.band) photograph(+asked.get('u'), +(asked.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (w.calm) {
    w.redraw = () => {
      if (pending || signal.aborted || document.hidden) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        advance(0);
        draw();
      });
    };
    addEventListener('scroll', w.redraw, { passive: true, signal });
    return;
  }
  pace.last = performance.now();
  budget = frameBudget();
  w.redraw = ask;
  if (w.band) addEventListener('scroll', ask, { passive: true, signal });
  ask();
}
function start() {
  canvas.addEventListener('webglcontextlost', () => plainPage('The graphics card went away.'), {
    signal,
    once: true,
  });
  w.card = new Card(gl);
  if (w.card.soft && !w.calm && !w.pinned) pace.scale = 0.8;
  w.sound = new Sound(plan);
  w.spinner = new Spinner(w);
  w.hanging = new Hanging(w);
  w.weaving = new Weaving(w);
  w.air = new Air(w);
  w.holes = new Holes(w);
  w.mend = new Mend(w);
  w.figures = new Figures(w);
  w.fuse = new Fuse(w);
  w.crew = new Crew(w);
  w.hands = new Hands(w);
  // the card compiles on its own time; the page waits without standing still
  Promise.all([
    prepared(
      gl,
      w.card.programs.map((q) => q.p),
    ),
    loaded,
  ])
    .then(begin)
    .catch((e) => plainPage(e.message));
}
if (gl) start();
else plainPage('There is no 3D here.');
