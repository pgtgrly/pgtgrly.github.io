/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bag on a belt, as the machine at the airport sees it. This file runs it: what is made when, what is drawn, and what the hand does.
import { apps } from './apps.js';
import { AT, belt, clamp, ease, EXIT, LAST } from './belt.js';
import { daylight } from './day.js';
import { loaded } from './faces.js';
import { Forge } from './forge.js';
import { Hands } from './hands.js';
import { machine } from './ray.js';
import { Show } from './show.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const Q = new URLSearchParams(location.search),
  STILL = Q.has('still'),
  PINNED = Q.has('u') || STILL,
  CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { abs, hypot, max, min, PI, round, sin } = Math,
  TAU = PI * 2;
const $ = (q) => document.querySelector(q),
  canvas = $('.screen'),
  page = document.documentElement;
const toward = (now, goal, rate, dt) => now + (goal - now) * (1 - Math.exp(-rate * dt));

const s = {
  go: 0,
  turn: 0,
  tilt: [0, 0],
  only: [1, 1, 1],
  scale: 1,
  over: 2,
  dpr: 1,
  time: 0,
  awake: 0,
};
let layer = 'all',
  list = [],
  shown = [],
  cam = null;
const m = machine(canvas, PINNED);
let warming = false,
  day = null,
  lit = false; // is the daylight at the end of the belt ready
const sound = new Sound(plan);
const asides = [...document.querySelectorAll('[data-stop]')].map((el) => el.querySelector('.aside .says'));
const first = asides.map((el) => el?.textContent);
const show = new Show({
  calm: CALM,
  play: (name, more = {}) => sound.play(name, more),
  says: (stop, text) => asides[stop] && (asides[stop].textContent = text),
});

// ---- making things, one after another, while nobody is waiting. What is about to be seen comes first
const forged = (g) => g.things.every((t) => (t.of ?? t).mesh);
function forge(t, light) {
  const it = t.of ?? t;
  if (it.mesh) return;
  const f = new Forge();
  it.build(f);
  it.mesh = m.load(f);
  if (light) {
    it.mesh.day = day.load(f);
  }
  it.born = s.time;
}
let typed = false;
loaded.then(() => {
  typed = true;
  s.making = true;
  wake(700);
});
const sunny = (g) => g.day || g === show.curtain;
function make(budget) {
  const from = performance.now(),
    late = typed ? 1e9 : 1; // the letters on tiles and spines are cut from this page's own type, so they wait for it
  const line = show
    .all()
    .slice(0, late)
    // Build one stop ahead in each direction. A visitor at the name
    // doesn't need the books, the studio or the daylight scene yet.
    .filter((g) => abs(g.stop - s.stop) <= 1 && !forged(g) && (lit || !sunny(g)))
    .sort(
      (a, b) =>
        abs(AT[a.stop] - s.go) - abs(AT[b.stop] - s.go) ||
        Number(b.app === show.shown) - Number(a.app === show.shown),
    );
  for (const g of line)
    for (const t of g.things) {
      if ((t.of ?? t).mesh) continue;
      if (performance.now() - from > budget) return true;
      forge(t, sunny(g));
    }
  return line.length > 0;
}

// ---- where things are
function spot(stop, room) {
  const a = belt.areas[stop],
    k = min(1.12, a.w / room[0], a.h / room[1]),
    [x, y] = belt.spot(AT[stop]);
  return [x + a.x, y + a.y, k];
}
spot.along = (at) => belt.spot(at);
spot.across = () => belt.across;
function measure() {
  if (!innerWidth || !innerHeight) return;
  belt.measure(canvas, !CALM);
  const allowance = m.weak && !PINNED ? 620000 : belt.wide ? 1800000 : 1300000;
  s.dpr = min(
    min(devicePixelRatio || 1, belt.wide ? 1.75 : 2.25) * s.scale,
    Math.sqrt(allowance / (belt.w * belt.tall)),
    m.max / max(belt.w, belt.tall),
  );
  const w = round(belt.w * s.dpr),
    h = round(belt.tall * s.dpr);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  spot.span = belt.areas[2].w;
  spot.wide = belt.wide;
  if (show.wide !== belt.wide || !show.name) {
    show.pack(belt.wide);
    s.making = true;
  }
}

// ---- one moment
let movedAt = 0;
addEventListener(
  'scroll',
  () => {
    movedAt = performance.now();
  },
  { passive: true },
);
function step(dt, elapsed = dt) {
  s.time += dt;
  const { go: atY, turn } = belt.read(scrollY),
    go = belt.across && !PINNED && (CALM || performance.now() - movedAt > 150) ? AT[belt.nearest(atY)] : atY,
    lazy = belt.across && !PINNED,
    was = s.go ?? go;
  s.go = lazy ? toward(s.go, go, 17, elapsed) : go;
  if (abs(s.go - go) < 0.0004) s.go = go;
  // how fast the belt goes: what lies in stripes across it is a blur then, and does not flicker
  s.rush = toward(s.rush ?? 0, clamp((abs(s.go - was) / max(dt, 0.004) - 0.07) / 0.2), 9, dt);
  s.turn = lazy ? toward(s.turn, turn, 9, dt) : turn;
  cam = belt.view(s.go);
  const at = belt.nearest(s.go);
  if (at !== s.stop) {
    if (s.stop !== undefined) {
      sound.play('belt');
      if (asides[s.stop]) asides[s.stop].textContent = first[s.stop];
      if (s.stop === 0) see('all');
    }
    s.stop = at;
    s.making = true;
    if (at >= 2 && !warming) dawn().catch((e) => console.info('No daylight today.', e));
    sound.mood(at);
  }
  // A tap tilts a bag a little. The first case turns as the belt starts.
  const here = hands.here && !CALM,
    sway = CALM ? 0 : 1;
  s.tilt[0] = toward(
    s.tilt[0],
    here ? (hands.y / belt.h - 0.5) * 0.34 : sway * 0.05 * sin(s.time * 0.31 + 1),
    3,
    dt,
  );
  s.tilt[1] = toward(
    s.tilt[1],
    here ? (hands.x / belt.w - 0.5) * 0.62 : sway * 0.15 * sin(s.time * 0.42),
    3,
    dt,
  );
  s.only = s.only.map((v, i) => toward(v, layer === 'all' || +layer === i ? 1 : 0.035, CALM ? 1e6 : 6, dt));
  // where the pointer is, in the bag that lies in the middle
  const [bx, by, k] = spot(at, at === 3 ? [13, 13.4] : at === 1 ? show.work.room : [13, 13]),
    [wx, wy] = belt.world(cam.eye, hands.x, hands.y, 1),
    can = hands.here;
  show.step(dt, { elapsed, go: s.go, hand: can ? [(wx - bx) / k, (wy - by) / k] : null });
}
const born = (it) => (CALM || PINNED ? 1 : clamp((s.time - it.born) / 0.35));

function draw() {
  const sway = {
    rx: s.tilt[0],
    ry: s.tilt[1],
    nx: s.tilt[0],
    ny: s.tilt[1] + (CALM ? 0 : ease(clamp(s.turn * 1.12)) * TAU),
  };
  list = show.everything(spot, sway).filter(({ th }) => (th.of ?? th).mesh);
  shown = [];
  const { eye, view } = cam,
    [w, h] = [canvas.width, canvas.height],
    [ex, ey] = belt.spot(EXIT),
    end = belt.screen(eye, [ex, ey, -1.15])[belt.across ? 0 : 1] * s.dpr,
    cut = round(clamp(end, 0, belt.across ? w : h)),
    dim = belt.across ? w : h,
    lens = show.lens && abs(s.go - 1) < 0.9 ? lensAt(eye) : undefined;
  if (cut > 0)
    m.draw(
      list.map((it) => ({
        mesh: (it.th.of ?? it.th).mesh,
        put: it.put,
        fade: it.fade * born(it.th.of ?? it.th),
      })),
      {
        view,
        eye,
        dpr: s.dpr,
        time: CALM ? 0 : s.time,
        only: s.only,
        over: !m.weak && w * h <= 360000 && max(w, h) * 2 <= m.max && s.dpr < 1.42 ? s.over : 1,
        lens,
        part: cut < dim ? (belt.across ? [0, 0, cut, h] : [0, h - cut, w, cut]) : null,
      },
    );
  if (cut < dim && lit) {
    shown = show.outside(spot).filter(({ th }) => th.mesh?.day);
    day.draw(
      shown
        .map((it) => ({ mesh: it.th.mesh, put: it.put, paint: it.th.paint }))
        .filter((it, i) => shown[i].fade > 0.5),
      {
        view,
        eye,
        part: belt.across ? [cut, 0, w - cut, h] : [0, 0, w, h - cut],
        edge: belt.across ? ex : ey,
        rush: s.rush,
        down: !belt.across,
        mid: [eye[0], eye[1]],
        reach: (max(belt.w, belt.tall) * belt.unit) / 2 + 2.5,
        size: s.scale < 0.6 || !belt.wide || m.weak ? 1024 : 1536,
      },
    );
  }
}
function lensAt(eye) {
  const [x, y, k] = spot(1, show.work.room),
    [gx, gy] = show.lens,
    [px, py] = belt.screen(eye, [x + gx * k, y + gy * k, 1.6 * k]);
  return [px * s.dpr, canvas.height - py * s.dpr, ((1.55 * 0.9 * k) / belt.unit) * s.dpr, 1.75];
}

// ---- the hand
// the thing under a point of the screen: the smallest one whose box is there
function under(px, py) {
  const [x, y] = belt.world(cam.eye, px, py, 0),
    d = [x - cam.eye[0], y - cam.eye[1], -cam.eye[2]];
  let best = null,
    small = Infinity;
  for (const it of [...list, ...shown]) {
    const { put: p, th } = it,
      mesh = (th.of ?? th).mesh,
      inv = back(p),
      o = turnBy(inv, [cam.eye[0] - p[9], cam.eye[1] - p[10], cam.eye[2] - p[11]]),
      v = turnBy(inv, d);
    let near = -1e9,
      far = 1e9;
    for (let i = 0; i < 3; i++) {
      const half = mesh.size[i] / 2 + 0.06,
        a = (mesh.mid[i] - half - o[i]) / v[i],
        b = (mesh.mid[i] + half - o[i]) / v[i];
      near = max(near, min(a, b));
      far = min(far, max(a, b));
    }
    const size = mesh.size.slice().sort((a, b) => b - a),
      area = size[0] * size[1] * hypot(p[0], p[1], p[2]) ** 2;
    if (near <= far && area < small && it.on !== 'curtain') {
      small = area;
      best = it;
    }
  }
  return best;
}
const turnBy = (r, v) => [0, 1, 2].map((i) => r[i] * v[0] + r[3 + i] * v[1] + r[6 + i] * v[2]);
function back([a, b, c, d, e, f, g, h, i]) {
  const A = e * i - f * h,
    B = f * g - d * i,
    C = d * h - e * g,
    det = a * A + b * B + c * C || 1e-9;
  return [
    A,
    c * h - b * i,
    b * f - c * e,
    B,
    a * i - c * g,
    c * d - a * f,
    C,
    b * g - a * h,
    a * e - b * d,
  ].map((v) => v / det);
}
const hands = new Hands(canvas, {
  tap(x, y) {
    wake(2500);
    if (!cam) return;
    const hit = under(x, y);
    if (hit) {
      show.touch(hit);
      label();
    }
  },
});

// ---- the buttons, and the words that wake things
function see(which) {
  layer = which;
  document
    .querySelectorAll('.layers button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layer === which)));
}
document.querySelectorAll('.layers button').forEach((b) =>
  b.addEventListener('click', () => {
    see(b.dataset.layer === layer ? 'all' : b.dataset.layer);
    sound.play('layer', { which: b.dataset.layer });
    wake(1500);
  }),
);
const fire = $('.fire');
function label() {
  if (fire)
    fire.textContent = show.word
      ? CALM
        ? show.bang < -50
          ? 'Add the letters'
          : 'Take them back'
        : 'Light the fuse'
      : 'Wind the key';
}
label();
fire?.addEventListener('click', () => {
  show.light();
  label();
  wake(show.word ? 9000 : 3000);
});
$('.halt')?.addEventListener('click', (e) => {
  show.stopped = !show.stopped;
  e.currentTarget.textContent = show.stopped ? 'Start the belt' : 'Stop the belt';
  sound.play('belt');
});
const wakes = (stop, on, off) =>
  document.querySelectorAll(`[data-stop=${stop}] .list li`).forEach((li, i) => {
    for (const [name, fn] of [
      ['focusin', on],
      ['focusout', off],
    ])
      li.addEventListener(name, () => {
        fn(i);
        wake(2500);
      });
  });
wakes(
  'talks',
  (i) => (show.near = i),
  () => (show.near = -1),
);
wakes(
  'writing',
  (i) => show.choose(i, 1e6),
  () => show.choose(-1),
);
apps.on(({ d }) => {
  show.change(apps.at, d);
  label();
  s.making = true;
  wake(3000);
});

// ---- the loop. No polling in the background or when a still scene has settled.
let pending = 0,
  frame = null;
function schedule() {
  if (frame && !pending && !document.hidden) pending = requestAnimationFrame(frame);
}
function wake(ms) {
  s.awake = max(s.awake, performance.now() + ms);
  schedule();
}
// how much work this machine can do: fewer looks at every dot first, then fewer dots
const pace = { slow: 0, seen: 0, last: 0 };
function judge(gap, now) {
  if (++pace.seen < 6 || s.making) return;
  pace.slow = pace.slow * 0.85 + (gap > 27 ? 0.15 : 0) + (gap > 90 ? 0.1 : 0);
  if (pace.slow < 0.7 || now - pace.last < 500) return;
  pace.slow = 0;
  pace.last = now;
  if (s.over > 1) s.over = 1;
  else if (s.scale > 0.45) {
    s.scale = max(0.45, s.scale * (gap > 90 ? 0.6 : 0.8));
    measure();
  }
}
// the end of the belt needs shaders of its own. They are made once the first picture is there
async function dawn() {
  warming = true;
  day = daylight(m);
  await m.ready();
  lit = true;
  s.making = true;
  wake(650);
}
// Behind the loader everything on the belt is packed, and the daylight at its end is there.
async function whole() {
  await loaded;
  if (!warming) await dawn().catch((e) => console.info('No daylight today.', e));
  const all = show.all().flatMap((g) => (lit || !sunny(g) ? g.things.map((t) => [t, sunny(g)]) : []));
  for (const [i, [t, light]] of all.entries()) {
    if (!window.loading.on) return;
    forge(t, light);
    window.loading.to((i + 1) / all.length);
    await new Promise((go) => setTimeout(go));
  }
}
async function start() {
  await m.ready();
  if (m.weak && !PINNED) Object.assign(s, { over: 1, scale: 0.6 });
  measure();
  s.go = belt.read(scrollY).go;
  const now = belt.nearest(s.go),
    ahead = (stop) => {
      for (const g of show.all())
        if (g.stop === stop && (g.app == null || g.app === show.shown) && (lit || !sunny(g)))
          for (const t of g.things) forge(t, sunny(g));
    };
  if (now || PINNED) await loaded;
  if (now > 3 || PINNED) await dawn();
  const run = (n, dt = 0.05) => {
    for (let i = 0; i < n; i++) step(dt);
    draw();
  };
  window.world = {
    s,
    show,
    belt,
    m,
    run,
    hands,
    light: () => show.light(),
    under,
    get list() {
      return list;
    },
    get shown() {
      return shown;
    },
  };
  window.photograph = (u, warm = 40) => {
    scrollTo({ top: belt.find(u), behavior: 'instant' });
    const { go } = belt.read(scrollY);
    for (const i of new Set([
      Math.floor(clamp(go, 0, 5)),
      Math.ceil(clamp(go, 0, 5)),
      ...(go > 4 ? [5] : []),
    ]))
      ahead(min(i, LAST));
    for (const g of show.strays) for (const t of g.things) forge(t);
    s.go = go;
    carry();
    run(max(1, warm));
    return s.go.toFixed(2);
  };
  if (PINNED) {
    page.classList.add('lit');
    photograph(+(Q.get('u') ?? 0), +(Q.get('warm') || 60));
    document.title += ' ready';
    return;
  }
  ahead(now);
  step(0.001);
  carry();
  draw();
  if (!m.weak) window.loading?.wait(whole());
  page.classList.add('lit');
  let last = 0;
  for (const name of ['scroll', 'click']) addEventListener(name, () => wake(1200), { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(pending);
      pending = 0;
      last = 0;
    } else wake(850);
  });
  frame = (t) => {
    pending = 0;
    if (document.hidden) return;
    const gap = t - (last || t - 16);
    if (s.measure) {
      s.measure = false;
      measure();
    }
    if (!CALM && last) judge(gap, t);
    step(clamp(gap / 1000, 0.001, 0.1), gap / 1000);
    if (s.making) s.making = make(gap > 40 ? 6 : 10);
    carry();
    draw();
    const more = s.making || (!CALM && (!m.weak || performance.now() < s.awake));
    last = more ? t : 0;
    if (more) schedule();
  };
  wake(1500);
}
const carry = () => belt.carry(s.go);
function resized() {
  if (!innerWidth || !innerHeight) return;
  if (PINNED) measure();
  else {
    s.measure = true;
    wake(650);
  }
}
addEventListener('resize', resized);
document.fonts?.ready.then(() => belt.w && resized());
await start();
