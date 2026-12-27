/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: one card under one lamp. Scrolling moves along it, a hand makes the coils shiver, and a single strip runs ahead from picture to picture.
import { bookmark } from './reader.js';
import { gl, open, clear } from './gpu.js';
import { Stage, eye } from './stage.js';
import { measure, lettering, ribbon } from './layout.js';
import { Sheet } from './pictures/sheet.js';
import { Name } from './pictures/name.js';
import { Peacock } from './pictures/peacock.js';
import { Balloons } from './pictures/balloons.js';
import { Hedge } from './pictures/hedge.js';
import { Studio } from './pictures/studio.js';
import { Wave } from './pictures/wave.js';
import { clamp, rng } from './kit/shape.js';
import { list } from './words.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const Q = new URLSearchParams(location.search);
const root = document.documentElement;
const canvas = document.querySelector('.world');
const stops = [...document.querySelectorAll('[data-stop]')];
const NAMES = stops.map((s) => s.dataset.stop);
const calm = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinned = Q.has('u') ? +Q.get('u') : null;
const touch = matchMedia('(pointer: coarse)').matches;
const card = open(canvas).getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
const good = calm || pinned !== null || !soft;
const TIERS = {
  best: { shadow: 4096, samples: 4, looks: 8, over: 4, fine: true },
  hand: { shadow: 2048, samples: 4, looks: 5, over: 4, fine: false },
  poor: { shadow: 1024, samples: 0, looks: 3, over: 6, fine: false },
};
const OPENING = 3.8; // seconds from the first coil to the whole name
const INKS = ['#f6a81c', '#ee4a4a', '#c01e74', '#6a35b8', '#1378b8', '#17a08a', '#f8f3e9'];
const END = NAMES.length - 1;

const sound = new Sound(plan);
let place = null; // how the page is laid out right now
let stage = null;
let pictures = {}; // by the name of their stop, and `run`: the strip
let ratio = 1;
let fine = 1;
let dirty = true;
let time = 0;
let opening = null;
let front = 0; // how far the strip has been laid
let at = 0;
const say = (what, { x, ...o } = {}) => {
  if (!calm)
    sound.play(what, { pan: x === undefined ? 0 : clamp((x / innerWidth) * 2 - 1, -0.8, 0.8), ...o });
};

/* ---- the pictures ---- */
const text = (s) => document.querySelector(s);
const cities = [...document.querySelectorAll('.s-talks li')];
const posts = [...document.querySelectorAll('.posts a')];
const MAKE = {
  name({ W, H, parts, sizes }) {
    const { at: corner, form } = lettering(text('h1').textContent.trim().toUpperCase().split(/\s+/), place);
    return new Name(
      [0, parts.name.all[1], W, 0],
      text('h1').textContent.trim().toUpperCase().split(/\s+/),
      corner,
      form,
      sizes,
      H,
    );
  },
  run({ W, H, narrow, parts, sizes }) {
    const { letters } = pictures.name;
    const last = letters.at(-1);
    const y = parts.name.text[3] + (narrow ? 14 : 20);
    const x = narrow ? W * 0.08 : last.x + last.w + W * 0.03;
    const start = [
      [x, y],
      [x + (W - x) * 0.34, y + 6],
      [x + (W - x) * 0.72, y + 2],
      [W - (narrow ? 22 : W * 0.06), y - 6],
    ];
    const { points, seams, laid, side } = ribbon(
      place,
      start,
      narrow ? W * 0.6 : (W - x) * 0.5,
      root.scrollHeight - H,
    );
    const s = new Sheet([0, parts.end.all[1], W, 0], sizes, 5);
    s.pace = laid;
    s.side = side;
    s.laid = s.strip(points, {
      inks: INKS.map((c, i) => [c, seams[i] ?? 1e9]),
      h: sizes.h * 1.1,
      gap: 30,
      side: 1,
    });
    s.laid.points = points; // spaced evenly already
    return s.done();
  },
  job({ W, H, narrow, parts, sizes }) {
    const { all, room, text: words } = parts.job;
    const high = narrow ? room[3] - room[1] : all[3] - all[1];
    const r = narrow ? Math.min(W * 0.92, high * 0.86) : Math.min(high * 0.79, W * 0.47);
    const low = narrow ? room[1] : all[1];
    return new Peacock(
      [0, all[1] - 30, W, all[3] + 30],
      {
        cx: W * (narrow ? 0.5 : 0.645),
        cy: low + H * (narrow ? 0.045 : 0.1),
        r,
        tall: r * 0.74,
        keep: [words],
      },
      sizes,
    );
  },
  talks({ W, parts, sizes }) {
    const { all, room } = parts.talks;
    return new Balloons(
      [0, all[1], W, all[3]],
      room,
      cities.map((c) => c.dataset.place ?? ''),
      sizes,
    );
  },
  writing({ W, narrow, parts, sizes }) {
    const { all, room, text: words } = parts.writing;
    const edge = narrow ? 14 : W * 0.045;
    return new Hedge(
      [0, all[1] - 40, W, all[3]],
      [narrow ? edge : room[0], room[1], W - edge, room[3]],
      +stops[NAMES.indexOf('writing')].dataset.posts,
      sizes,
      [[0, ...words.slice(1)]],
    );
  },
  studio({ narrow, parts, sizes }) {
    const { all, room } = parts.studio;
    const [l, b, r, t] = room;
    const [w, h] = [r - l, t - b];
    let plan_;
    if (narrow) {
      // close together under the words: the letters, the bomb over the dog, and the robot beside it
      const q = Math.min(w, h / 1.38);
      const [s, R, ground] = [q * 0.4, q * 0.19, t - q * 1.36];
      plan_ = {
        crew: [l + s * 0.52, ground, s, s * 1.26],
        mark: [l + w * 0.5, t - q * 0.25, w, q * 0.5],
        bomb: [r - R * 2, ground + s * 0.8 + R * 1.2, R],
        fuse: [0.16 * Math.PI, 0.85],
      };
    } else {
      const s = Math.min(h * 0.36, w * 0.28);
      const R = Math.min(h * 0.16, w * 0.125);
      const top = h - s * 1.3; // what is left above the two
      plan_ = {
        crew: [l + s * 0.6, b + h * 0.03, s, s * 1.75],
        mark: [l + w * 0.335, t - top * 0.5, w * 0.67, top * 0.92],
        bomb: [r - R * 1.1, t - top * 0.6, R],
        fuse: [0.3 * Math.PI, 1.25],
      };
    }
    return new Studio([0, all[1], place.W, all[3]], { ...plan_, right: r }, list, sizes, say);
  },
  end({ W, H, narrow, parts, sizes }) {
    const { all, room } = parts.end;
    const [l, b, , t] = room;
    const waves = narrow
      ? [
          [-0.02, 0.24, 1.1, 0.72],
          [-0.12, 0.06, 0.62, 0.32],
        ]
      : [
          [0.12, 0.2, 0.9, 0.78],
          [-0.08, 0.03, 0.56, 0.4],
        ];
    return new Wave([0, all[1] - H * 0.3, W, all[3] + H * 0.1], [narrow ? 0 : l, b, W, t], waves, sizes);
  },
};
const make = (name) => (pictures[name] ??= MAKE[name](place));
/* everything that lies on the card between two heights */
function sheets(low, high) {
  const seen = [];
  for (const [name, p] of Object.entries(pictures)) {
    if (name === 'run' || p.box[1] > high || p.box[3] < low) continue;
    seen.push(...(p.shown ?? [p]));
  }
  return seen;
}
const view = () => {
  const y = -scrollY;
  return [y - canvas.clientHeight, y];
};
function build() {
  root.style.setProperty('--high', `${innerHeight}px`);
  root.classList.add('lit');
  place = measure(stops);
  const { thick } = place.sizes;
  const tier = good ? (touch && !calm ? TIERS.hand : TIERS.best) : TIERS.poor;
  stage = new Stage({ ...tier, thick });
  pictures = {};
  make('name');
  make('run');
  size();
}
// what is not in the window yet is made while nobody waits for it
function later() {
  const next = NAMES.find((n) => !pictures[n]);
  if (!next) return;
  make(next);
  dirty = true;
  setTimeout(later, 40);
}
function need([low, high]) {
  for (const n of NAMES) {
    const { all } = place.parts[n];
    if (!pictures[n] && all[1] < high + 60 && all[3] > low - 60) make(n);
  }
}
function size() {
  ratio = Math.min(devicePixelRatio || 1, 2) * (good ? fine : 0.4);
  [canvas.width, canvas.height] = [
    Math.round(canvas.clientWidth * ratio),
    Math.round(canvas.clientHeight * ratio),
  ];
  stage.size(canvas.width, canvas.height);
  dirty = true;
}

/* ---- where somebody is ---- */
let marks = [];
function rule() {
  const most = root.scrollHeight - innerHeight;
  marks = stops.map((el, i) =>
    i === 0 ? 0 : i === END ? most : Math.min(most, el.offsetTop + (el.offsetHeight - innerHeight) / 2),
  );
}
const where = (y) => {
  if (y >= marks[END]) return END;
  const i = clamp(marks.findIndex((m) => m > y) - 1, 0, END - 1);
  return i + clamp((y - marks[i]) / (marks[i + 1] - marks[i]));
};
const down = (v) => {
  const i = Math.min(END - 1, Math.floor(v));
  return marks[i] + (marks[i + 1] - marks[i]) * (v - i);
};
const ahead = () => pictures.run.pace(scrollY);

/* ---- a hand on the paper ---- */
const ours = (e) => !e.target.closest?.('a, button, .text > *, .top, .exits');
let hand = null;
const on = (e) => [e.clientX + scrollX, -(e.clientY + scrollY) - 4];
function under([x, y]) {
  const p = pictures;
  const in_ = (n) => p[n] && y > p[n].box[1] && y < p[n].box[3];
  if (in_('studio') && p.studio.hit(x, y)) return { what: p.studio.hit(x, y) };
  if (in_('job') && p.job.hit(x, y)) return { what: 'eye' };
  if (in_('talks') && p.talks.hit(x, y) >= 0)
    return { what: 'balloon', to: cities[p.talks.hit(x, y)]?.querySelector('a') };
  if (in_('writing') && p.writing.hit(x, y) >= 0) {
    const i = p.writing.flowers[p.writing.hit(x, y)].i;
    return { what: 'flower', to: posts[i] ?? text('.s-writing .go a') };
  }
  if (in_('end') && p.end.hit(x, y)) return { what: 'heart' };
  return null;
}
addEventListener('pointerdown', (e) => {
  if (!ours(e) || e.button) return;
  const p = on(e);
  hand = {
    x: p[0],
    y: p[1],
    from: [e.clientX, e.clientY],
    t: 0,
    down: true,
    found: under(p),
    kind: e.pointerType,
  };
});
addEventListener('pointermove', (e) => {
  const p = on(e);
  const was = hand ?? { x: p[0], y: p[1] };
  const [dx, dy] = [p[0] - was.x, p[1] - was.y];
  hand = { ...was, x: p[0], y: p[1], over: ours(e) };
  if (hand.down && Math.hypot(e.clientX - hand.from[0], e.clientY - hand.from[1]) > 8) hand.moved = true;
  if (!calm && !opening && hand.over) {
    for (const s of sheets(p[1] - 200, p[1] + 200)) s.springs.brush(p[0], p[1], dx, dy, 20 * place.sizes.u);
    if (hand.held) for (const s of sheets(...view())) s.springs.press(p[0], p[1], 78 * place.sizes.u);
  }
  if (e.pointerType === 'mouse') root.style.cursor = hand.over && under(p) ? 'pointer' : '';
});
function lift(e) {
  if (!hand?.down) return;
  const { held, moved, found } = hand;
  hand.down = hand.held = false;
  if (held) {
    for (const s of Object.values(pictures)) s.springs?.press();
    for (const s of sheets(...view())) s.springs.press();
    return say('sigh', { x: hand.x });
  }
  if (moved || e.type === 'pointercancel' || !found) return;
  act(found);
}
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
function act({ what, to }) {
  if (to) return to.click();
  if (what === 'bomb') light();
  else if (what === 'heart') flood();
  else if (what === 'eye') {
    say('found', { x: hand.x });
    if (!calm) pictures.job.greet();
  } else if (!calm) pictures.studio.press(what);
}
function light() {
  const { studio } = pictures;
  if (!studio) return;
  if (!calm) return void studio.light();
  studio.marks?.turn(studio.marks.i, !studio.marks.late, true);
  dirty = true;
}
let dyed = null;
function flood() {
  if (dyed) return;
  dyed = { t: 0 };
  say('flood', { x: pictures.end.heart.x });
  if (calm) {
    pictures.end.dye(1);
    dirty = true;
  }
}
for (const b of document.querySelectorAll('[data-do="bang"]')) b.addEventListener('click', light);
let rewind = null;
for (const b of document.querySelectorAll('[data-do="again"]'))
  b.addEventListener('click', () => {
    if (calm) return scrollTo({ top: 0, behavior: 'instant' });
    say('wind');
    rewind = { from: scrollY, t: 0 };
  });
for (const e of ['wheel', 'touchstart', 'keydown'])
  addEventListener(e, () => (rewind = null), { passive: true });
apps.on(({ app }) => {
  const i = list.indexOf(app);
  const { studio } = pictures;
  if (!studio?.marks) return null;
  if (calm) {
    studio.marks.turn(i, false, true);
    dirty = true;
    return null;
  }
  say('roll', { x: studio.plan.mark[0] });
  // his words do not wait for the last coil, however slow the machine is
  return Promise.race([studio.marks.turn(i, false), new Promise((done) => setTimeout(done, 600))]);
});

/* ---- the bang: the glue gives everywhere at once, and later everything rolls itself up again ---- */
let loose = null;
function bang() {
  const { studio } = pictures;
  const { x, y } = studio.bomb;
  const random = rng(Math.floor(time * 1000) + 1);
  studio.marks?.turn(studio.marks.i, !studio.marks.late, true);
  const all = sheets(...view());
  const { text: words } = place.parts.studio;
  const free = place.narrow ? { right: 1e9, top: words[1] - 14 } : { right: words[0] - 14, top: 1e9 };
  for (const s of all) s.springs.fly(x, y, free);
  const strips = all
    .flatMap((s) => s.strips)
    .map((s) => {
      const p = s.points[Math.floor(s.points.length / 2)];
      const d = Math.hypot(p[0] - x, p[1] - y) || 1;
      const far = 40 + 130 * random();
      let [dx, dy] = [((p[0] - x) / d) * far, ((p[1] - y) / d) * far];
      if (Math.max(...s.points.map((q) => q[0])) + dx > free.right) dx = -Math.abs(dx);
      if (Math.max(...s.points.map((q) => q[1])) + dy > free.top) dy = -Math.abs(dy);
      return { live: s.live, by: [dx, dy, 0, (random() - 0.5) * 1.6], pivot: p, was: [s.live.pose, s.live.pivot] }; // prettier-ignore
    });
  loose = { t: 0, all, strips, back: false };
  say('bang', { x });
}
function calmDown() {
  loose.back = true;
  for (const s of loose.all) s.springs.letGo();
  say('gather');
}
function scatter(dt) {
  loose.t += dt;
  const { t, back } = loose;
  loose.k = (loose.k ?? 0) + ((back ? 0 : 1) - (loose.k ?? 0)) * (1 - Math.exp(-dt * (back ? 3.6 : 10)));
  for (const s of loose.strips) {
    s.live.pivot = s.pivot;
    s.live.pose = s.by.map((v) => v * loose.k);
  }
  if (back && t > 4.2) {
    for (const s of loose.strips) [s.live.pose, s.live.pivot] = s.was;
    loose = null;
  }
}

/* ---- one moment ---- */
let greeted = false;
function tick(dt) {
  time += dt;
  const { run, name, job, writing, end, studio } = pictures;
  if (rewind) {
    rewind.t += dt / 7;
    const k = clamp(rewind.t);
    scrollTo({ top: rewind.from * (1 - k * k * (3 - 2 * k)), behavior: 'instant' });
    if (k >= 1) rewind = null;
  }
  const v = where(scrollY);
  if (Math.round(v) !== Math.round(at)) sound.mood(Math.round(v));
  if (v !== at) dirty = true;
  at = v;
  const to = ahead();
  if (Math.abs(to - front) > 0.3) {
    const step = (to - front) * (1 - Math.exp(-dt * 5.5));
    front += step;
    say('lay', { speed: Math.abs(step) / dt, gap: 0.05 });
    dirty = true;
  } else front = to;
  run.laid.live.front = front;
  const out = run.side(front); // the roll keeps to the outside of the page
  const { live } = run.laid;
  if (live.side !== out) {
    live.side =
      Math.abs(out - live.side) < 0.02 ? out : live.side + (out - live.side) * (1 - Math.exp(-dt * 8));
    dirty = true;
  }
  const look = view();
  const near = (p) => p && p.box[1] < look[1] && p.box[3] > look[0];
  if (hand?.down && !hand.moved && !hand.held) {
    hand.t += dt;
    if (hand.t > 0.22 && !(hand.found && hand.kind !== 'mouse')) {
      hand.held = true;
      for (const s of sheets(...look)) s.springs.press(hand.x, hand.y, 78 * place.sizes.u);
      say('press', { x: hand.x });
    }
  }
  if (near(job)) {
    if (!greeted && Math.abs(v - 1) < 0.45) {
      greeted = true;
      job.greet();
    }
    const [a, b] = job.eye.look;
    job.watch(dt, Math.abs(v - 1) < 0.4, hand && [hand.x, hand.y]);
    if (Math.abs(a - job.eye.look[0]) + Math.abs(b - job.eye.look[1]) > 0.02) dirty = true;
  }
  if (near(writing)) {
    const k = clamp((v - 2.45) / 0.55);
    if (writing.k !== k) writing.open((writing.k = k));
  }
  if (dyed && dyed.t < 1) {
    dyed.t = Math.min(1, dyed.t + dt / 2.6);
    end.dye(dyed.t);
    dirty = true;
  }
  if (loose) {
    scatter(dt);
    dirty = true;
  }
  for (const p of [name, job, pictures.talks, writing, end]) if (near(p) && p.tick(dt)) dirty = true;
  if (near(studio) && studio.tick(dt, !loose && Math.abs(v - 4) < 0.45)) dirty = true;
  // whoever has been struck sounds, by size
  let n = 0;
  for (const s of sheets(...look)) {
    for (const [c, by] of s.springs.heard.splice(0))
      if (n++ < 4 && !loose) say('coil', { x: c.x, size: c.r / place.sizes.u, gain: by, gap: 0.035 });
  }
  if (opening) {
    opening.t += dt / OPENING;
    dirty = true;
    if (scrollY > 30) opening.t += dt / 0.7;
    if (opening.t > 0.8) root.classList.remove('opening');
    if (opening.t >= 1) opening = null;
  }
}
/* the camera: over the middle of the window, and in the opening close to the first coil */
function shot() {
  const { W } = place;
  const h = canvas.clientHeight;
  const e = { x: W / 2, y: -(scrollY + h / 2), w: W, h };
  const dusk = clamp(at - END + 1); // the last picture is lit by what is left of the day
  const s = {
    lamp: clamp(at / END),
    lampC: [3.5 + 0.35 * dusk, 2.85 - 0.12 * dusk, 2.05 - 0.4 * dusk],
    room: [0.4 - 0.13 * dusk, 0.47 - 0.14 * dusk, 0.6 - 0.12 * dusk],
    focus: [place.sizes.h * 0.9, 0.00005, 0.5, 0.0035],
    time,
  };
  if (opening) {
    const { first } = pictures.name;
    const k = clamp(opening.t);
    const z = Math.exp(Math.log(4.6) * (1 - k * k * (3 - 2 * k)));
    const w = (1 - 1 / z) / (1 - 1 / 4.6);
    Object.assign(e, { x: e.x + (first.x - e.x) * w, y: e.y + (first.y - e.y) * w, zoom: z });
    s.focus = [place.sizes.h * 0.95, 0.00005 + 0.0003 * w, 0.5, 0.0035 + 0.012 * w];
  }
  return { ...s, eye: eye(e) };
}
function draw(change = {}) {
  dirty = false;
  const s = { ...shot(), ...change };
  const [, y, , hh] = s.eye.see;
  need([y - hh, y + hh]);
  stage.draw([pictures.run, ...sheets(y - hh - 160, y + hh + 160)], s);
}
/* a still picture: everything is where it belongs */
function settle() {
  front = ahead();
  const { run } = pictures;
  Object.assign(run.laid.live, { front, side: run.side(front) });
  at = where(scrollY);
  draw();
}

/* ---- the start ---- */
const restoreReading = bookmark('[data-stop]');
root.classList.toggle('calm', calm);
build();
rule();
restoreReading((i) => scrollTo({ top: down(i), behavior: 'instant' }));
if (pinned !== null) scrollTo({ top: down(pinned), behavior: 'instant' });
const fresh = !calm && pinned === null && scrollY < 10;
if (fresh) {
  opening = { t: 0 };
  root.classList.add('opening');
  pictures.name.build(OPENING * 0.92);
}
at = where(scrollY);
sound.mood(Math.round(at));
settle();
if (!calm || pinned === null) setTimeout(later, fresh ? OPENING * 1000 + 200 : 200);
const studio_ = () => {
  const { studio } = pictures;
  if (!studio || studio.bang) return;
  Object.assign(studio, { bang, after: calmDown });
};

let [slow, count] = [0, 0];
function speed(ms) {
  if (ms > 300 || !good) return;
  slow += ms;
  if (++count < 45) return;
  if (slow / count > 24 && fine > 0.5) {
    fine = Math.max(0.5, fine * 0.8);
    size();
  }
  slow = count = 0;
}
let then = performance.now();
let busy = false;
function frame(now) {
  if (document.hidden || lost) return;
  requestAnimationFrame(frame);
  const took = Math.max(0, now - then);
  then = now;
  if (busy) speed(took);
  studio_();
  tick(clamp(took / 1000 || 1 / 60, 0, 0.05));
  busy = dirty;
  if (dirty) draw();
}
let lost = false;
let soon;
let shape = [innerWidth, innerHeight];
function again() {
  const [w, h] = shape;
  shape = [innerWidth, innerHeight];
  // on a phone the bars come and go, and that changes nothing here
  if (innerWidth === w && touch && Math.abs(innerHeight - h) < 160) return;
  clear();
  opening = null;
  root.classList.remove('opening');
  build();
  rule();
  settle();
  if (!calm) setTimeout(later, 200);
}
addEventListener('resize', () => {
  clearTimeout(soon);
  soon = setTimeout(again, 160);
});
if (calm) addEventListener('scroll', settle, { passive: true });
document.addEventListener('visibilitychange', () => {
  then = performance.now();
  if (!document.hidden && !calm) requestAnimationFrame(frame);
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  lost = true;
});

const run = (n) => {
  for (let i = 0; i < n; i++) {
    studio_();
    tick(1 / 30);
  }
  draw();
};
window.world = {
  get pictures() {
    return pictures;
  },
  get place() {
    return place;
  },
  get stage() {
    return stage;
  },
  run,
  go: (v) => scrollTo({ top: down(v), behavior: 'instant' }),
  // any camera at all, for a closer look: { x, y, zoom }, and anything a shot can have
  see({ x, y, zoom = 1, ...more } = {}) {
    const h = canvas.clientHeight;
    const e = eye({ x: x ?? place.W / 2, y: y ?? -(scrollY + h / 2), w: place.W, h, zoom });
    draw({ eye: e, ...more });
    gl.finish();
  },
};
// a picture of stop v, or of what lies between two of them
window.photograph = (v, warm = 20) => {
  opening = null;
  root.classList.remove('opening');
  pictures.name.making = null;
  scrollTo({ top: down(v), behavior: 'instant' });
  need(view());
  settle();
  if (!calm) for (let i = 0; i < Math.min(90, warm); i++) tick(1 / 30);
  for (const s of sheets(...view())) if (!calm && Math.round(v) === 0) s.springs.home();
  settle();
  gl.finish();
  return sheets(...view()).reduce((n, s) => n + s.list.length, 0);
};
if (pinned !== null) window.photograph(pinned, +(Q.get('warm') ?? 20));
if (!calm && pinned === null) requestAnimationFrame(frame);
document.title += ' ready';
