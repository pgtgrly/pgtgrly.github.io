/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
// The page: scrolling is the push. How far down somebody is says how many stones have gone, and going back stands them up again.
import { gl, open } from './gpu.js';
import { lowPower, sampleLimit, sceneRatio, paced } from './surface.js';
import { bookmark, readingApp } from './reader.js';
import { Stage } from './stage.js';
import { RATE } from './live.js';
import { clamp } from './kit/shape.js';
import { font, body, head, loaded } from './faces.js';
import { list } from './words.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const Q = new URLSearchParams(location.search);
const root = document.documentElement;
const canvas = document.querySelector('.world');
const stops = [...document.querySelectorAll('[data-stop]')];
let pinned = Q.has('u') ? +Q.get('u') : null; // a picture of one place
const calm = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const NARROW = 0.85; // narrower than this for its height, the hall is laid out for a phone
const STUDIO = 4;
const END = stops.length - 1;
const [SLOW, PATIENCE, COARSE] = [24, 40, 0.5]; // milliseconds a frame that are too many, frames until something is done, and the fewest pixels

const card = open(canvas).getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
const touch = matchMedia('(pointer: coarse)').matches;
const good = (!soft || pinned !== null) && !lowPower;
const samples = sampleLimit(gl);
const quality = good
  ? {
      shadow: pinned === null ? 2048 : 4096,
      samples: samples(pinned === null ? 2 : 4),
      beams: 3,
      cube: 256,
      floor: touch ? 1024 : 1536,
      fine: !touch || calm,
    }
  : { shadow: 1024, samples: 0, beams: 4, cube: 128, floor: 768, fine: false };

const sound = new Sound(plan);
let u = 0; // where on the page, in stops, followed softly
let wave = -6;
let shot = null;
let time = 0;
const say = (what, { x, press, ...o } = {}) => {
  if (calm && !press) return;
  const near =
    shot && x !== undefined ? clamp((stage.cam.on([x, 0.2, shot.focus[2]])[0] || 0) * 0.7, -0.8, 0.8) : 0;
  sound.play(what, { pan: near, ...o });
};

await loaded;
const words = {
  name: document.querySelector('h1').textContent.trim(),
  talks: [...document.querySelectorAll('.s-talks li a')].map((a) => a.textContent),
  posts: [...document.querySelectorAll('.posts li')].map((li) => ({
    title: li.querySelector('a').textContent.trim(),
    date: li.dataset.date,
  })),
  apps: list,
};
const fonts = {
  body: (size, weight) => font(size, weight, body),
  head: (size, weight) => font(size, weight, head),
};
const slim = () => innerWidth < innerHeight * NARROW;
const stage = new Stage(canvas, { words, fonts, narrow: slim(), quality, say });
await stage.prepare();

/* ---- the page ---- */
let marks = [];
let fine = 1; // less when the machine cannot keep up
// the part of the window that is not under words, from -1 to 1: [left, bottom, right, top]
function free(el, i) {
  const [W, H] = [innerWidth, innerHeight];
  const narrow = slim(),
    pad = narrow ? 12 : Math.min(28, W * 0.032);
  const to = (l, t, r, b) => [
    (l / W) * 2 - 1,
    1 - (b / canvas.clientHeight) * 2,
    (r / W) * 2 - 1,
    1 - (t / canvas.clientHeight) * 2,
  ];
  if (i === 0) {
    const floor = el.querySelector('.floor').getBoundingClientRect();
    const side = narrow ? 10 : W * 0.03;
    const low = Math.max(H * 0.44, Math.min(H, floor.top + scrollY) - 18);
    // on a phone as far down as it goes, so that the menu has the wall behind it, and the board that counts hangs below the menu
    return to(side, narrow ? clamp(low - W * 0.8, H * 0.2, H * 0.48) : H * 0.2, W - side, low);
  }
  if (i === END) {
    const s = el.querySelector('.slab');
    return to((W - s.offsetWidth) / 2, s.offsetTop, (W + s.offsetWidth) / 2, s.offsetTop + s.offsetHeight);
  }
  const s = el.querySelector('.sheet');
  const [l, t, r] = [s.offsetLeft, s.offsetTop, s.offsetLeft + s.offsetWidth];
  if (s.offsetWidth > W * 0.6) {
    // Keep the painted titles between the menu and the paper. At Talks
    // tilt past the last distant row so the rings get the whole floor.
    if (el.dataset.stop === 'writing')
      return to(pad, Math.max(58, H * 0.07), W - pad, Math.max(t - 16, H * 0.25));
    return to(pad, i === 1 ? 0 : H * 0.07, W - pad, Math.max(t - 16, H * 0.3));
  }
  if (el.dataset.stop === 'writing') return to(pad, H * 0.24, l - pad, H * 0.97); // under the board that counts
  return l > W - r ? to(pad, H * 0.1, l - pad, H * 0.94) : to(r + pad, H * 0.1, W - pad, H * 0.94);
}
// When a sheet is taller than the screen, read to its foot before it
// sticks. The wave waits for all the words, including the selector and
// the selected app's link. Measure all sheets before moving any of them.
const holds = stops.map((stop) => stop.querySelector('.hold'));
function measure() {
  const spill = holds.map((hold) => (hold ? Math.max(0, hold.offsetHeight - innerHeight) : 0));
  for (let i = 1; i < stops.length; i++) {
    const value = spill[i] + 'px';
    if (stops[i].style.getPropertyValue('--spill') !== value) stops[i].style.setProperty('--spill', value);
  }
  const most = root.scrollHeight - innerHeight;
  marks = stops.map((el, i) => {
    const start = i ? Math.min(most, el.offsetTop) : 0;
    const end = i ? Math.max(start, Math.min(most, el.offsetTop + el.offsetHeight - innerHeight)) : 0;
    return { start, end, extra: spill[i] };
  });
  stage.tour.size(innerWidth / canvas.clientHeight, stops.map(free));
}
const where = (y) => {
  if (y <= 0) return 0;
  for (let i = 0; i < END; i++) {
    const { end } = marks[i],
      next = marks[i + 1].start;
    if (y <= end) return i;
    if (y < next) return i + (y - end) / (next - end);
  }
  return END;
};
const down = (v) => {
  const i = clamp(Math.floor(v), 0, END);
  const { start, end } = marks[i];
  return i === v || i === END ? (start + end) / 2 : end + (marks[i + 1].start - end) * (v - i);
};

// If a phone turns while its reader is choosing an app, preserve the
// selection even if a two-line paragraph has expanded to six.
function reach(i, control, target) {
  if (!control || i !== STUDIO) return target;
  const { start, extra } = marks[i];
  const card = holds[i].getBoundingClientRect();
  const button = control.getBoundingClientRect();
  let top = button.top - card.top,
    bottom = button.bottom - card.top;
  const link = control.closest('.apps')?.querySelector('.app[data-on] a')?.getBoundingClientRect();
  if (
    link?.height &&
    Math.max(button.bottom, link.bottom) - Math.min(button.top, link.top) <= innerHeight - 20
  ) {
    top = Math.min(top, link.top - card.top);
    bottom = Math.max(bottom, link.bottom - card.top);
  }
  const offset = Math.min(extra, target - start);
  if (top - offset >= 10 && bottom - offset <= innerHeight - 10) return target;
  return start + clamp(offset, bottom - innerHeight + 10, top - 10);
}
function size() {
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2) * (soft && !good && !calm ? 0.68 : 1);
  const ratio = sceneRatio(W, H, dpr, fine, good ? 1650000 : 530000, 2200);
  const w = Math.max(1, Math.round(W * ratio)),
    h = Math.max(1, Math.round(H * ratio));
  if (canvas.width !== w || canvas.height !== h || !stage.film.w) stage.size(w, h);
  measure();
}

// what is written on the floor goes when the wave gets there, and what is on the back of the last stone comes when it lies down
const [floor, slab] = ['.floor', '.slab'].map((s) => document.querySelector(s));
function show(el, k) {
  if (el.k === k) return;
  el.k = k;
  el.style.opacity = k;
  el.style.pointerEvents = k > 0.5 ? '' : 'none';
}

/* ---- what a hand can do ---- */
const at = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / canvas.clientHeight) * 2];
const ours = (e) => !e.target.closest?.('a, button, .sheet, .slab, .aside, .apps');
// who of the two, or the bomb, is under the pointer
function who([x, y]) {
  const { cam, crew } = stage;
  if (Math.abs(u - STUDIO) > 0.3) return null;
  return (
    crew.spots.find(({ p, r }) => {
      const [px, py, far] = cam.on(p);
      const h = r / (far * cam.k);
      return Math.hypot((x - px) * cam.wide, y - py) < h;
    })?.who ?? null
  );
}
function stone(e, most) {
  const p = stage.cam.down(...at(e), 0.035);
  return p ? stage.live.near(p[0], p[2], wave, most) : -1;
}
let runs = [];
function push(i) {
  if (i < 0) return;
  const { n, up } = stage.live.push(i, wave);
  if (calm) {
    stage.live.now = up - 1;
    draw();
    return;
  }
  const x = stage.course.set.at[i * 4];
  say('tick', { x, gain: 0.7 });
  runs.push({ n, x, left: n });
}
addEventListener('click', (e) => {
  if (lost || !ours(e) || e.button) return;
  const found = who(at(e));
  if (found === 'bomb') stage.crew.light();
  else if (found) stage.crew.press(found);
  else return push(stone(e, touch ? 0.09 : 0.045));
  if (calm) settle();
});
const button = document.querySelector('[data-do="bang"]');
const mosaic = () => !!apps.app && !apps.app.spell?.[0];
if (button && mosaic()) button.textContent = 'Tip the stones';
button?.addEventListener('click', () => {
  if (lost) return;
  if (mosaic()) {
    stage.crew.ripple();
    quiet = 0;
    if (calm) settle();
  } else if (calm) {
    stage.board.turn(apps.at, !stage.board.late);
    settle();
  } else stage.crew.light();
});
for (const b of document.querySelectorAll('[data-do="again"]'))
  b.addEventListener('click', () => {
    if (calm) return scrollTo({ top: 0, behavior: 'instant' });
    // the whole morning backwards, in a few seconds
    say('setup', { x: 0 });
    rewind = { from: scrollY, top: scrollY, t: 0 };
  });
let rewind = null;
// A scroll away from the last position we set gives control back to the reader.
addEventListener(
  'scroll',
  () => {
    if (rewind && Math.abs(scrollY - rewind.top) > 1) rewind = null;
  },
  { passive: true },
);
function deal() {
  if (button) button.textContent = mosaic() ? 'Tip the stones' : 'Light the fuse';
  if (lost || apps.at === stage.board.i) return;
  stage.crew.change(apps.at);
  quiet = 0;
  if (calm) redraw();
}
apps.onFrame(deal);
let next = null;
function redraw() {
  if (lost || next !== null) return;
  next = requestAnimationFrame(() => {
    next = null;
    if (!lost) settle();
  });
}

/* ---- one moment ---- */
let shake = 0;
let quiet = 0; // seconds since anything moved
let before = 0;
function noises(dt, from, to) {
  const all = Math.abs(stage.gone(to) - stage.gone(from));
  const x = stage.cam.p[0];
  if (all) {
    const speed = all / Math.max(dt, 0.008);
    say(to > from ? 'fall' : 'rise', { x, speed, gap: speed > 400 ? 0.045 : 0.028 });
  }
  const walls = stage.gone(to, stage.flights) - stage.gone(from, stage.flights);
  if (walls > 3) say('clatter', { x, gain: Math.min(1, 0.3 + walls / 60), gap: 0.07 });
  for (const g of stage.giants.list)
    if (from < g.t && to >= g.t && g.h > 0.12) say('knock', { x: stage.giants.x, pitch: 0.6 / g.h ** 0.5 });
  const { last } = stage.giants;
  if (from < last.to && to >= last.to) {
    say('boom', { x: stage.giants.x });
    shake = 1;
    for (let i = 0; i < 90; i++) {
      const s = Math.random() * 2 - 1;
      const side = Math.abs(s) > 0.5 ? Math.sign(s) : 0;
      stage.bits.add(
        'dust',
        [
          stage.giants.x + (side ? side * last.w * 0.5 : s * last.w),
          0.05,
          last.z + last.h * (side ? Math.random() : 1),
        ],
        [side * (0.8 + Math.random()), 0.25 * Math.random(), side ? 0.3 : 1 + 1.4 * Math.random()],
        { ink: '#d9c4a0', size: 0.16, life: 2.4 },
      );
    }
  }
}
function tick(dt, elapsed = dt) {
  time += dt;
  if (rewind) {
    rewind.t += dt;
    const k = clamp(rewind.t / 9, 0, 1);
    rewind.top = rewind.from * (1 - k * k * (3 - 2 * k));
    scrollTo({ top: rewind.top, behavior: 'instant' });
    if (k >= 1) rewind = null;
  }
  const to = pinned ?? where(scrollY);
  const was = u;
  // As it lands, shorten the camera lag. Even a slow phone should
  // reach the links while the last domino is still in view.
  const rate = rewind ? 20 : to === END ? 18 : 8;
  u = Math.abs(to - u) < (to === END ? 0.008 : 1e-5) ? to : u + (to - u) * (1 - Math.exp(-elapsed * rate));
  const from = wave;
  wave = stage.tour.wave(u);
  if (Math.round(was) !== Math.round(u)) sound.mood(Math.round(u));
  if (from !== wave) noises(dt, from, wave);
  const near = Math.abs(u - STUDIO) < 0.3;
  stage.live.tick(dt);
  if (runs.length) {
    for (const r of runs) {
      const n = Math.min(r.left, Math.ceil(dt * RATE * Math.max(1, r.n / 60)));
      if (n) say('fall', { x: r.x, speed: n / dt, gap: 0.03, gain: 0.8 });
      r.left -= n;
    }
    runs = runs.filter((r) => r.left > 0);
  }
  stage.board.tick(dt);
  stage.crew.tick(dt, near && pinned === null);
  stage.balloons.tick(dt, wave, Math.abs(u - 3.5) < 0.2);
  stage.bits.tick(dt);
  shake *= Math.exp(-dt * 4.5);
  const alive = from !== wave || near || stage.bits.list.length || stage.live.now < stage.live.end;
  quiet = alive ? 0 : quiet + dt;
}
function draw() {
  if (lost) return;
  shot = stage.tour.at(u);
  if (shake > 0.002) {
    const s = shake * 0.02;
    shot.p = shot.p.map((v, i) => v + s * Math.sin(time * (47 + i * 13)));
  }
  stage.draw(shot, time);
  show(floor, clamp(1.5 - u * 12, 0, 1));
  show(slab, Number(wave > stage.giants.last.to));
}
/* a still picture: everything has come to rest */
function settle() {
  stage.board.rest();
  stage.live.now = stage.live.end > stage.live.now ? stage.live.end : stage.live.now;
  stage.crew.pose(Infinity);
  u = Math.round(pinned ?? where(scrollY));
  wave = stage.tour.wave(u);
  stage.balloons.tick(0, wave, false);
  draw();
}

let then = 0;
let [slow, count] = [0, 0];
function pace(ms) {
  if (ms > 400 || !good) return;
  slow += ms;
  if (++count < PATIENCE) return;
  if (slow / count > SLOW && fine > COARSE) {
    fine = Math.max(COARSE, fine * 0.82);
    if (fine < 0.75) stage.quality.samples = 0;
    stage.film.w = 0;
    size();
  }
  slow = count = 0;
}
function frame(now) {
  if (lost) return false;
  // nothing but dust moves: a third of the frames are enough
  const still = quiet > 1 && before++ % 3;
  if (still) return;
  const took = Math.max(0, now - then);
  then = now;
  if (quiet < 0.5) pace(took);
  // Keep the physics step small, but let the camera follow wall time.
  // Several missed frames must not hold back the links on the last slab.
  const elapsed = took / 1000 || 1 / 60;
  tick(Math.min(0.05, elapsed), Math.min(0.45, elapsed));
  draw();
}
let lost = false;

/* ---- the start ---- */
const restore = bookmark('[data-stop]');
root.classList.add('lit');
root.classList.toggle('calm', calm);
size();
restore((i, _el, control) => {
  if (control) scrollTo({ top: reach(i, control, scrollY), behavior: 'instant' });
});
let position,
  width = innerWidth;
function record() {
  if (lost || innerWidth !== width) return;
  const at = where(scrollY);
  const mark = marks[Math.round(at)];
  const part = clamp((scrollY - mark.start) / Math.max(1, mark.end - mark.start), 0, 1);
  position = { at, part };
}
record();
u = pinned ?? position.at;
wave = stage.tour.wave(u);
sound.mood(Math.round(u));
if (apps.at !== stage.board.i) {
  stage.crew.change(apps.at);
  stage.board.rest();
}
if (calm) settle();
else {
  stage.crew.tick(0.01, false);
  stage.balloons.tick(0, wave, false);
  draw();
}

// Keep the course we already built. Reframe the same stones when the
// paper moves. This also keeps a half-finished wave and the app board.
let soon;
const again = () => {
  if (lost) return;
  const turn = width !== innerWidth;
  width = innerWidth;
  size();
  if (turn && pinned === null) {
    const { at, part } = position;
    const i = Math.round(at);
    const mark = marks[i];
    const target = at === i ? mark.start + (mark.end - mark.start) * part : down(at);
    const control = i === STUDIO && readingApp(false, stops[i]);
    scrollTo({ top: reach(i, control, target), behavior: 'instant' });
    rewind = null;
  }
  record();
  quiet = 0;
  if (calm || pinned !== null) redraw();
};
const resize = () => {
  clearTimeout(soon);
  soon = setTimeout(again, 85);
};
addEventListener('resize', resize);
const observer = new ResizeObserver(() => {
  if (lost || width !== innerWidth) return;
  if (holds.some((hold, i) => hold && marks[i].extra !== Math.max(0, hold.offsetHeight - innerHeight)))
    resize();
});
for (const hold of holds) if (hold) observer.observe(hold);
addEventListener(
  'scroll',
  () => {
    record();
    quiet = 0;
    if (calm && pinned === null && Math.round(position.at) !== u) redraw();
  },
  { passive: true },
);
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  const restore = bookmark('[data-stop]');
  lost = true;
  clearTimeout(soon);
  observer.disconnect();
  removeEventListener('resize', resize);
  if (next !== null) cancelAnimationFrame(next);
  root.classList.remove('js', 'lit');
  restore();
});

const run = (n) => {
  for (let i = 0; i < n; i++) tick(1 / 30);
  draw();
};
window.world = {
  get stage() {
    return stage;
  },
  run,
  get at() {
    return { u, wave };
  },
  go: (v) => scrollTo({ top: down(v), behavior: 'instant' }),
  // any camera at all, for a closer look
  see(change) {
    shot = { ...stage.tour.at(u), ...change };
    stage.draw(shot, time);
    gl.finish();
    return [stage.tiles.drawn, shot.p, shot.wave];
  },
};
// a picture of stop v, or of what lies between two of them
window.photograph = (v, warm = 20) => {
  scrollTo({ top: down(v), behavior: 'instant' });
  u = v;
  if (pinned !== null) pinned = v;
  wave = stage.tour.wave(v);
  if (calm) {
    draw();
    return stage.tiles.drawn;
  }
  const n = Math.min(90, warm);
  for (let i = 0; i < n; i++) {
    stage.board.tick(1 / 30);
    stage.crew.tick(1 / 30, false);
    stage.balloons.tick(1 / 30, wave, false);
  }
  draw();
  gl.finish();
  return stage.tiles.drawn;
};
if (pinned !== null) window.photograph(pinned, +(Q.get('warm') ?? 20));
if (!calm && pinned === null) {
  const advance = paced(gl, frame);
  whileVisible((now) => (lost ? false : advance(now)), {
    pause: advance.cancel,
    resume(time) {
      then = time;
    },
  });
}
document.title += ' ready';
