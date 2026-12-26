/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: scrolling is the push. How far down somebody is says how many stones have gone, and going back stands them up again.
import { gl, open, clear } from './gpu.js';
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
const HOLD = 340; // milliseconds a stone is pressed until it is taken out
const [SLOW, PATIENCE, COARSE] = [24, 40, 0.5]; // milliseconds a frame that are too many, frames until something is done, and the fewest pixels

const card = open(canvas).getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
const touch = matchMedia('(pointer: coarse)').matches;
const good = calm || pinned !== null || !soft;
const quality = good
  ? { shadow: touch && !calm ? 2048 : 4096, samples: 4, beams: 3, cube: 512, fine: !touch || calm }
  : { shadow: 1024, samples: 0, beams: 4, cube: 128, fine: false };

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
let narrow = slim();
let stage = new Stage(canvas, { words, fonts, narrow, quality, say });

/* ---- the page ---- */
let marks = [];
let fine = 1; // less when the machine cannot keep up
// the part of the window that is not under words, from -1 to 1: [left, bottom, right, top]
function free(el, i) {
  const [W, H] = [innerWidth, innerHeight];
  const pad = narrow ? 12 : 28;
  const to = (l, t, r, b) => [(l / W) * 2 - 1, 1 - (b / H) * 2, (r / W) * 2 - 1, 1 - (t / H) * 2];
  if (i === 0) {
    const floor = el.querySelector('.floor').getBoundingClientRect();
    const side = narrow ? 10 : W * 0.03;
    const low = Math.min(H, floor.top + scrollY) - 22;
    // on a phone as far down as it goes, so that the menu has the wall behind it, and the board that counts hangs below the menu
    return to(side, narrow ? clamp(low - W * 0.8, H * 0.2, H * 0.48) : H * 0.2, W - side, low);
  }
  if (i === END) {
    const s = el.querySelector('.slab');
    return to((W - s.offsetWidth) / 2, s.offsetTop, (W + s.offsetWidth) / 2, s.offsetTop + s.offsetHeight);
  }
  const s = el.querySelector('.sheet');
  const [l, t, r, b] = [
    s.offsetLeft,
    s.offsetTop,
    s.offsetLeft + s.offsetWidth,
    s.offsetTop + s.offsetHeight,
  ];
  if (s.offsetWidth > W * 0.6) return to(pad, H * 0.07, W - pad, Math.max(t - 16, H * 0.3));
  if (el.dataset.stop === 'writing') return to(pad, H * 0.24, l - 40, H * 0.97); // under the board that counts
  return l > W - r ? to(pad, H * 0.1, l - 40, H * 0.94) : to(r + 40, H * 0.1, W - pad, Math.max(b, H * 0.94));
}
function measure() {
  const most = root.scrollHeight - innerHeight;
  marks = stops.map((el, i) =>
    i === 0 ? 0 : i === END ? most : el.offsetTop + (el.offsetHeight - innerHeight) / 2,
  );
  stage.tour.size(innerWidth / canvas.clientHeight, stops.map(free));
}
const where = (y) => {
  const i = clamp(marks.findIndex((m) => m > y) - 1, 0, END - 1);
  if (y >= marks[END]) return END;
  return i + clamp((y - marks[i]) / (marks[i + 1] - marks[i]), 0, 1);
};
const down = (v) => {
  const i = Math.min(END - 1, Math.floor(v));
  return marks[i] + (marks[i + 1] - marks[i]) * (v - i);
};
function size() {
  const ratio = Math.min(devicePixelRatio || 1, 2) * (good ? fine : 0.45);
  const [w, h] = [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)];
  if (canvas.width !== w || canvas.height !== h || !stage.film.w) stage.size(w, h);
  measure();
}

/* on a wide window the titles on the walls are the links */
const posts = [...document.querySelectorAll('.posts li')];
document.querySelector('.posts').classList.toggle('on-walls', !narrow);
function hang() {
  if (narrow) return;
  const { walls } = stage.course.shelf;
  const near = Math.abs(u - 3) < 0.6;
  posts.forEach((li, i) => {
    const w = walls[i];
    const there = near && w && wave < w.from + 12;
    li.classList.toggle('gone', !there);
    if (!there) return;
    const seen = [0, w.h].flatMap((y) => [-1, 1].map((s) => stage.cam.on([w.x + (s * w.w) / 2, y, w.z])));
    const [xs, ys] = [0, 1].map((k) =>
      seen.map((p) => ((k ? 1 - p[1] : 1 + p[0]) / 2) * (k ? canvas.clientHeight : innerWidth)),
    );
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const { left, top } = li.parentElement.getBoundingClientRect();
    li.firstElementChild.style.cssText = `left:${box[0] - left}px;top:${box[1] - top}px;width:${box[2] - box[0]}px;height:${box[3] - box[1]}px`;
  });
}

for (const li of posts)
  li.firstElementChild.addEventListener(
    'focus',
    () => narrow || Math.abs(u - 3) < 0.3 || scrollTo({ top: down(3), behavior: 'instant' }),
  );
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
let hand = null;
function push(i) {
  if (i < 0) return;
  const { n } = stage.live.push(i, wave);
  if (calm) return;
  const x = stage.course.set.at[i * 4];
  say('tick', { x, gain: 0.7 });
  hand.runs.push({ n, x, left: n });
}
// held long enough: it comes off the floor, and leaves a gap that no wave gets across
function take() {
  hand.up = true;
  const i = stone({ clientX: hand.x, clientY: hand.y }, touch ? 0.09 : 0.045);
  if (i < 0) return;
  stage.live.lift(i);
  say('lift', { x: stage.course.set.at[i * 4] });
}
addEventListener('pointerdown', (e) => {
  if (!ours(e) || e.button) return;
  const found = who(at(e));
  hand = {
    ...hand,
    x: e.clientX,
    y: e.clientY,
    from: performance.now(),
    found,
    runs: hand?.runs ?? [],
    drag: e.pointerType === 'mouse',
    down: true,
    up: false,
  };
  if (e.pointerType === 'mouse' && !found) e.preventDefault();
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  if (hand?.down && hand.drag && !hand.found && Math.hypot(e.clientX - hand.x, e.clientY - hand.y) > 5) {
    hand.moved = true;
    push(stone(e, 0.03));
  }
  if (!hand?.down) root.style.cursor = ours(e) && (who(at(e)) || stone(e, 0.03) >= 0) ? 'pointer' : '';
});
addEventListener('pointercancel', () => hand && (hand.down = false));
addEventListener('pointerup', (e) => {
  if (!hand?.down) return;
  hand.down = false;
  if (hand.moved || Math.hypot(e.clientX - hand.x, e.clientY - hand.y) > 9) return void (hand.moved = false);
  if (hand.found === 'bomb') stage.crew.light();
  else if (hand.found) stage.crew.press(hand.found);
  else {
    const i = stone(e, touch ? 0.09 : 0.045);
    if (i < 0) return;
    if (!hand.up) push(i);
  }
  if (calm) settle();
});
for (const b of document.querySelectorAll('[data-do="bang"]'))
  b.addEventListener('click', () =>
    calm ? (stage.board.turn(0, !stage.board.late), settle()) : stage.crew.light(),
  );
for (const b of document.querySelectorAll('[data-do="again"]'))
  b.addEventListener('click', () => {
    if (calm) return scrollTo({ top: 0, behavior: 'instant' });
    // the whole morning backwards, in a few seconds
    say('setup', { x: 0 });
    rewind = { from: scrollY, t: 0 };
  });
let rewind = null;
addEventListener('wheel', () => (rewind = null), { passive: true });
addEventListener('touchstart', () => (rewind = null), { passive: true });
addEventListener('keydown', () => (rewind = null));
apps.on(({ app }) => {
  const i = list.indexOf(app);
  if (calm) {
    stage.board.turn(i, false);
    settle();
    return null;
  }
  return stage.crew.change(i);
});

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
function tick(dt) {
  time += dt;
  if (hand?.down && !hand.moved && !hand.found && !hand.up && performance.now() - hand.from > HOLD) take();
  if (rewind) {
    rewind.t += dt;
    const k = clamp(rewind.t / 9, 0, 1);
    scrollTo({ top: rewind.from * (1 - k * k * (3 - 2 * k)), behavior: 'instant' });
    if (k >= 1) rewind = null;
  }
  const to = pinned ?? where(scrollY);
  const was = u;
  u = Math.abs(to - u) < 1e-5 ? to : u + (to - u) * (1 - Math.exp(-dt * (rewind ? 20 : 8)));
  const from = wave;
  wave = stage.tour.wave(u);
  if (Math.round(was) !== Math.round(u)) sound.mood(Math.round(u));
  if (from !== wave) noises(dt, from, wave);
  const near = Math.abs(u - STUDIO) < 0.3;
  stage.live.tick(dt);
  if (hand?.runs.length) {
    for (const r of hand.runs) {
      const n = Math.min(r.left, Math.ceil(dt * RATE * Math.max(1, r.n / 60)));
      if (n) say('fall', { x: r.x, speed: n / dt, gap: 0.03, gain: 0.8 });
      r.left -= n;
    }
    hand.runs = hand.runs.filter((r) => r.left > 0);
  }
  stage.board.tick(dt);
  stage.crew.tick(dt, near && pinned === null);
  stage.balloons.tick(dt, wave, Math.abs(u - 3.5) < 0.2);
  stage.bits.tick(dt);
  shake *= Math.exp(-dt * 4.5);
  const alive =
    from !== wave || near || stage.bits.list.length || stage.live.now < stage.live.end || stage.live.held;
  quiet = alive ? 0 : quiet + dt;
}
function draw() {
  shot = stage.tour.at(u);
  if (shake > 0.002) {
    const s = shake * 0.02;
    shot.p = shot.p.map((v, i) => v + s * Math.sin(time * (47 + i * 13)));
  }
  stage.draw(shot, time);
  hang();
  show(floor, clamp(1.5 - u * 12, 0, 1));
  show(slab, clamp((wave - stage.giants.last.to) / 3, 0, 1));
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
    if (fine < 0.75) stage.quality.samples = 2;
    stage.film.w = 0;
    size();
  }
  slow = count = 0;
}
function frame(now) {
  if (document.hidden || lost) return;
  requestAnimationFrame(frame);
  // nothing but dust moves: a third of the frames are enough
  const still = quiet > 1 && before++ % 3;
  if (still) return;
  const took = Math.max(0, now - then);
  then = now;
  if (quiet < 0.5) pace(took);
  tick(Math.min(0.05, took / 1000 || 1 / 60));
  draw();
}
let lost = false;

/* ---- the start ---- */
size();
u = pinned ?? where(scrollY);
wave = stage.tour.wave(u);
sound.mood(Math.round(u));
if (calm) settle();
else {
  stage.crew.tick(0.01, false);
  stage.balloons.tick(0, wave, false);
  draw();
}
root.classList.add('lit');
root.classList.toggle('calm', calm);

let soon;
const again = () => {
  if (slim() !== narrow) {
    // another shape of window: another floor
    narrow = slim();
    document.querySelector('.posts').classList.toggle('on-walls', !narrow);
    for (const li of posts) li.firstElementChild.style.cssText = '';
    clear();
    stage = new Stage(canvas, { words, fonts, narrow, quality, say });
  }
  size();
  calm ? settle() : draw();
};
addEventListener('resize', () => {
  clearTimeout(soon);
  soon = setTimeout(again, 140);
});
new ResizeObserver(measure).observe(document.body);
if (calm) addEventListener('scroll', () => Math.round(where(scrollY)) !== u && settle(), { passive: true });
document.addEventListener('visibilitychange', () => {
  then = performance.now();
  if (!document.hidden && !calm) requestAnimationFrame(frame);
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  lost = true;
});
canvas.addEventListener('webglcontextrestored', () => location.reload());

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
if (!calm && pinned === null) requestAnimationFrame(frame);
document.title += ' ready';
