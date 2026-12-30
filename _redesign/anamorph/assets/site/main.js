/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walking round the cloud. Hundreds of things hang on threads in one place, and from a few spots on the ring round them they add up to something.
import { early } from './linking.js';
import { surface } from './surface.js';
import { bookmark, readingApp } from './reader.js';
import { lenses, framePicture } from './labels.js';
import { whenIdle, whileVisible } from './visible.js';
import { Hall } from './hall.js';
import { FRAME, HALL } from './picture.js';
import { AFTER, OTHER, STUDIO, pose, tuckIn } from './places.js';
import { game, list, tiles } from './speller.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { apps } from './apps.js';
import { Boards } from './boards.js';
import { Swarm } from './swarm.js';
import { Crew } from './crew.js';
import { Fuse } from './fuse.js';
import { dwell } from './dwell.js';
import { Hands } from './hands.js';
import { Paint } from './words-on-walls.js';
import { clamp, smooth } from './kit/shape.js';
import { between, ever } from './turns.js';

const D = document,
  $ = (s, e = D) => e.querySelector(s),
  $$ = (s, e = D) => [...e.querySelectorAll(s)],
  root = D.documentElement;
const asked = new URLSearchParams(location.search),
  held = asked.has('still'),
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  title = D.title;
let pin = asked.has('u') ? +asked.get('u') : null; // held at one place, for a picture
const stops = $$('.stop'),
  copies = stops.map((s) => $('.copy', s)),
  LAST = stops.length - 1,
  marks = $$('.plan a'),
  you = $('.you');
const LEG = [1.54, 1.8, 1.67, 1.55, 1.65]; // how much scrolling each part of the walk takes, in windows
const EXPO = [0.62, 0.62, 0.74, 0.72, 0.64, 0.6], // the eye getting used to the light
  TALL_BLOG = 1.2;

/* what every part of the page may ask for */
const w = {
  root,
  copies,
  W: 0,
  H: 0,
  s: 1, // pixels for one unit of the picture
  layout: 'wide',
  small: Math.min(innerWidth, innerHeight) < 600,
  still: held || calm.matches,
  u: pin ?? 0, // where you are: 2 is the studio, 2.5 is half way from there to the next
  E: {}, // the eye
  sway: { x: 0, y: 0, X: 0, Y: 0 },
  walk: { x: 0, X: 0 },
  time: 0,
  idle: 0,
  five: false, // the bomb has gone off, so there are more letters
  other: false, // the picture hangs in place of letter tiles
  lit: null, // seconds since the fuse was lit
  dirty: true,
  sound: new Sound(plan),
  /* which of the studio's pictures hangs there now */
  place: () => (list.length && (w.other || !tiles.length) ? OTHER : w.five ? AFTER : STUDIO),
};
let swarm, boards, crew, fuse, hands, paint;
let tops = [0],
  intro = 0, // 1 at first: you walk the last few steps to where the name is whole
  alive = true;

// A long label unrolls before the walk to the next viewing mark begins.
// The window keeps ownership of scrolling and keyboard navigation.
const extra = [],
  rise = [];
function measure(only) {
  const { H, panels } = w;
  const list = only == null ? copies : [copies[only]];
  // Each caption scrolls only as far as the page beneath it has travelled.
  const heights = list.map((copy) => (panels ? Math.max(0, copy.scrollHeight - copy.clientHeight) : 0));
  let next = 0;
  for (let i = 0; i < stops.length; i++) {
    tops[i] = next;
    if (only == null || only === i) {
      extra[i] = heights[only == null ? i : 0];
      rise[i] = -1;
      if (!extra[i]) copies[i].scrollTop = 0;
    }
    const length = extra[i] + Math.round((LEG[i] ?? 1) * H);
    stops[i].style.height = length + 'px';
    next += length;
  }
  if (panels && only == null) w.lenses = lenses(w);
  if (panels) roll();
}
function roll() {
  for (let i = 0; i < copies.length; i++) {
    if (!extra[i]) continue;
    const d = Math.round(Math.min(extra[i], Math.max(0, scrollY - tops[i])));
    if (rise[i] === d) continue;
    rise[i] = d;
    copies[i].scrollTop = d;
  }
}
function readAt(i, control) {
  if (!extra[i] || !control || !copies[i].contains(control)) return tops[i];
  const nav = control.closest('.apps-nav'),
    c = copies[i].getBoundingClientRect(),
    b = (nav ?? control).getBoundingClientRect();
  const current = copies[i].scrollTop;
  const edge = 12;
  let dy = 0;
  if (nav || b.top < c.top + edge - 4) dy = b.top - c.top - edge;
  else if (b.bottom > c.bottom - 5) dy = b.bottom - c.bottom + 12;
  return tops[i] + Math.max(0, Math.min(extra[i], current + dy));
}

const wantU = () => {
  for (let i = 0; i < LAST; i++)
    if (scrollY < tops[i + 1]) {
      const from = tops[i] + extra[i];
      return dwell(i + clamp((scrollY - from) / (tops[i + 1] - from)), 0.31);
    }
  return LAST;
};
const pace = { slow: 0, heavy: 0, dpr: 1, last: 0 };
function dots() {
  const sharp = devicePixelRatio || 1;
  return held ? Math.min(sharp, 2) : Math.min(sharp, w.small ? 2 : 1.6) * pace.dpr;
}
function size() {
  const W = root.clientWidth,
    H = innerHeight;
  if (!W || !H) return false;
  const layout = W / H > 1.02 ? 'wide' : 'tall',
    [fw, fh] = FRAME[layout],
    s = layout === 'tall' ? Math.min(W / fw, Math.max(H / fh, 0.74)) : Math.min(W / fw, H / fh);
  const panels = layout === 'wide' ? W < 1140 || H < 780 : W < 360 || H < 740;
  Object.assign(w, { W, H, layout, s, panels, dirty: true });
  root.classList.toggle('panels', panels);
  root.classList.toggle('wide', layout === 'wide');
  root.classList.toggle('tall', layout === 'tall');
  root.style.setProperty('--s', s.toFixed(4));
  w.hall.size(W, H, dots(), s);
  w.hall.roof.visible = layout === 'wide';
  w.repaint();
  swarm.size();
  boards.paint();
  crew.size();
  return true;
}

/* ---------- the clock ---------- */
function walkOn(dt) {
  const { sway, walk } = w;
  if (pin == null) {
    const to = w.still ? Math.round(wantU()) : wantU();
    w.u = w.still ? to : w.u + (to - w.u) * (1 - Math.exp(-dt * 13));
    if (Math.abs(to - w.u) < 0.0004) w.u = to;
    if (Math.abs(to - w.u) > 0.02 && walk.X) walk.X *= Math.exp(-dt * 4);
    if (intro > 0 && !window.loading?.on)
      intro = w.still || wantU() > 0.03 ? 0 : Math.max(0, intro - dt / 1.9);
  }
  // The cloud turns to show its depth only at the entrance. All the later inscriptions stay aligned.
  sway.X = 0;
  if (!w.still && pin == null && w.u < 0.001 && w.idle > 5) {
    const k = ((w.idle - 5) % 11) / 4;
    if (k < 1) sway.X = Math.sin(k * Math.PI * 2) * 0.06 * Math.sin(k * Math.PI);
  }
  const g = 1 - Math.exp(-dt * 7);
  sway.x += (sway.X - sway.x) * g;
  sway.y += (sway.Y - sway.y) * g;
  walk.x += (walk.X - walk.x) * (1 - Math.exp(-dt * 6));
  if (Math.abs(sway.x) < 4e-5 && Math.abs(sway.X) < 4e-5) sway.x = sway.X = 0;
  if (Math.abs(sway.y) < 4e-4) sway.y = 0;
  if (Math.abs(walk.x - walk.X) < 4e-5) walk.x = walk.X;
}
function step(dt) {
  const { hall, E, u: was } = w;
  w.time += dt;
  w.idle += dt;
  walkOn(dt);
  fuse.step(dt);
  const A = Math.min(LAST, Math.floor(w.u)),
    B = Math.min(LAST, A + 1),
    t = ever(0.05, 0.95, w.u - A),
    side = w.sway.x + w.walk.x - 0.62 * ever(0, 1, intro),
    near = t < 0.5 ? A : B,
    k = Math.min(t, 1 - t),
    off = Math.abs(side) * 12 + Math.abs(w.sway.y) + fuse.shake,
    there = k < 0.007 && (near === 0 || off < 0.025);
  pose(w.layout, A, B, t, E, side);
  if (w.panels) framePicture(w.lenses, E, A, B, t);
  E.y = Math.max(0.4, E.y + w.sway.y);
  if (fuse.shake > 0.01) {
    E.x += Math.sin(w.time * 61) * fuse.shake * 0.05;
    E.y += Math.sin(w.time * 53) * fuse.shake * 0.05;
  }
  hall.sun(between(A, B, t));
  swarm.step(dt, A, B, t, near);
  crew.step(dt, near);
  hear(near, w.still || !dt ? 0 : Math.min(1, (Math.abs(w.u - was) / dt) * 2.2) * Math.sin(Math.PI * t));
  copies.forEach((c, i) => c.classList.toggle('lock', i === near && (there || (intro > 0 && !i))));
  root.classList.toggle('lined', there);
  paint.words(A, intro > 0 ? 0 : smooth(0.42, 0.16, t));
  paint.words(A + 1, t > 0 ? smooth(0.58, 0.84, t) : 0);
  lens(A, B, t, near, off);
  hall.eye(E);
  map(near);
  byItself(dt, near, there);
  w.dirty = true;
}
function lens(A, B, t, near, off) {
  const { hall } = w,
    { lens } = hall.look,
    { uBlast, uTime, uTK, uLine } = hall.U,
    k = Math.min(t, 1 - t),
    light = (i) => EXPO[i] * (i === 4 && w.layout === 'tall' ? TALL_BLOG : 1);
  lens.focus = 9;
  lens.exposure = between(light(A), light(B), t);
  lens.blur = (w.layout === 'wide' ? 0.03 : 0.015) + Math.min(0.1, off * 0.02) + 0.1 * Math.sin(Math.PI * t);
  lens.haze = Math.min(0.5, uBlast.value.w * 0.006);
  uTime.value = hall.look.time = w.time;
  uTK.value = near === STUDIO ? 1 - smooth(0.02, 0.4, k) : 0;
  uLine.value = 0.3 + 0.7 * smooth(0, 0.12, Math.max(k, Math.min(0.12, off * 0.04)));
}
/* the little map: a dot for each place, and an arrow for you */
function map(near) {
  marks.forEach((a, i) => {
    if ((a.getAttribute('aria-current') === 'true') === (i === near)) return;
    if (i === near) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  if (!you || w.panels) return;
  const x = (w.E.x - HALL.x0) / (HALL.x1 - HALL.x0),
    z = (w.E.z - HALL.z0) / (HALL.z1 - HALL.z0);
  you.style.transform = `translate(${(x * 100).toFixed(1)}%,${(z * 100).toFixed(1)}%) rotate(${(w.E.yaw * 57.296).toFixed(1)}deg)`;
}
let heard = -1,
  winding = 0;
function hear(near, wind) {
  const { sound } = w;
  if (near !== heard) sound.mood((heard = near));
  // the reels under the roof, for as long as they turn
  if (!sound.on || (wind < 0.02 && !winding)) return;
  winding = wind;
  sound.steady?.reels?.level(wind);
  sound.steady?.reels?.tone(480 + wind * 620);
}
/* somebody who only looks on sees the bomb go off once */
let waited = 0;
function byItself(dt, near, there) {
  if (near !== STUDIO || w.other || w.lit != null || w.still || pin != null || waited > 14) return;
  waited += dt;
  if (waited > 14 && there) fuse.light();
  else waited = Math.min(waited, 14);
}
const draw = () => {
  w.hall.render();
  w.dirty = false;
};
function frame(now) {
  if (!alive || !w.W) return;
  const gone = Math.max(0, now - pace.last);
  pace.last = now;
  if (w.still) {
    if (pin == null && Math.round(wantU()) !== w.u) w.dirty = true;
    if (!w.dirty) return;
    step(0.05);
    draw();
    return;
  }
  for (let r = Math.min(gone, 500); r > 0; r -= 50) step(Math.min(50, r) / 1000);
  draw();
  // a gap of over 1.5 seconds is a tab that slept, unless it goes on and on
  pace.heavy = gone < 1500 ? 0 : pace.heavy + 1;
  if (pace.heavy && pace.heavy < 3) return;
  const g = Math.min(gone, 1500);
  pace.slow = pace.slow * 0.92 + g * 0.08;
  if (pace.slow <= 30 || pace.dpr <= 0.5 || w.time < 2) return;
  pace.dpr = Math.max(0.5, pace.dpr * (g > 200 ? 0.6 : 0.84));
  pace.slow = 18;
  if (pace.dpr < 0.75) w.hall.thrift();
  size();
  step(0);
  draw();
}

/* ---------- what the page tells the hall ---------- */
function links() {
  const go = (i) => {
    hands.home();
    scrollTo({ top: tops[i], behavior: w.still ? 'instant' : 'smooth' });
  };
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const i = stops.findIndex((q) => '#' + q.id === a.getAttribute('href'));
      if (i < 0) return;
      e.preventDefault();
      go(i);
      if (a.closest('.plan')) return;
      copies[i].tabIndex = -1;
      copies[i].focus({ preventScroll: true });
    }),
  );
  D.addEventListener('focusin', (e) => {
    const i = copies.findIndex((c) => c.contains(e.target));
    if (i < 0) return;
    if ((extra[i] || Math.abs(wantU() - i) > 0.06) && pin == null)
      scrollTo({ top: readAt(i, e.target), behavior: 'instant' });
    hands.home();
  });
}
function news() {
  addEventListener(
    'scroll',
    () => {
      if (w.panels) roll();
    },
    { passive: true },
  );
  D.addEventListener('visibilitychange', () => {
    alive = !D.hidden;
    pace.last = performance.now();
  });
  addEventListener('resize', () => {
    const at = w.u;
    if (!size()) return;
    if (pin == null && Math.abs(at - Math.round(at)) < 0.02)
      scrollTo({ top: readAt(Math.round(at), readingApp(false) ?? D.activeElement), behavior: 'instant' });
    step(0);
    draw();
  });
  calm.addEventListener('change', () => {
    w.still = held || calm.matches;
    w.dirty = true;
  });
  D.fonts?.ready.then(() => {
    w.repaint();
    boards.paint();
  });
  $('.hall').addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.classList.remove('js', 'installed');
    root.classList.add('flat');
    alive = false;
  });
  apps.onFrame(({ app, d }) => {
    label(app);
    w.reverse = false;
    w.lit = null;
    fuse.shake = 0;
    w.hall.U.uBlast.value.w = 0;
    if (fuse.said) fuse.said.textContent = '';
    w.repaint(STUDIO);
    if (extra[STUDIO] && copies[STUDIO].contains(D.activeElement))
      scrollTo({ top: readAt(STUDIO, D.activeElement), behavior: 'instant' });
    boards.show(app);
    if (w.still) swarm.put(w.place());
    else {
      swarm.change(w.place(), d);
      crew.change();
      w.sound.play('winch', { pan: d * 0.4 });
    }
    paint.hold();
    w.dirty = true;
  });
}

function label(app) {
  w.other = !!app && app !== game;
  const button = $('.fuse');
  if (button) button.textContent = w.other ? 'Turn them over' : 'Light the fuse';
}

async function start() {
  await D.fonts?.load('700 20px "Hanken Grotesk"');
  w.hall = new Hall($('.hall'), { still: w.still, small: w.small });
  tuckIn(w.hall.half);
  paint = new Paint(w);
  boards = new Boards(w);
  swarm = new Swarm(w, boards);
  crew = new Crew(w);
  fuse = new Fuse(w, swarm, boards, crew);
  w.repaint = (only) => {
    const { layout, H } = w;
    // Allow for a wrapped title and for changes to the size of the actual app.
    // The paint pass below must see the same positions as the links.
    for (const copy of only == null ? copies : [copies[only]]) {
      const blocks = [...copy.children].filter((block) => block.offsetHeight && !block.matches('.five'));
      for (const block of blocks) {
        block.style.removeProperty('--lift');
        block.removeAttribute('data-plaque');
      }
      if (w.panels || layout !== 'tall' || !copy.closest('#studio,#blog,#talks,#links')) continue;
      let bottom = H - 20;
      for (const block of blocks.reverse()) {
        const rect = block.getBoundingClientRect();
        const shift = Math.max(0, Math.ceil(rect.bottom - bottom));
        if (shift > 0) block.style.setProperty('--lift', -shift + 'px');
        block.toggleAttribute('data-plaque', rect.top - shift < H * 0.43);
        bottom = rect.top - shift - 10;
      }
    }
    measure(only);
    paint.again();
    w.dirty = true;
  };
  w.landed = (i, size, hit) => {
    crew.landed(i);
    if (hit > 1) w.sound.play('thud', { size, hit });
  };
  // While the hall is being lit, leave the entire illustrated page usable.
  if (early(w.hall.look.r.getContext())) {
    w.hall.look.size(root.clientWidth || innerWidth, innerHeight, dots()); // a program is made for the sheet that it draws on
    await Promise.all([w.hall.scene, w.hall.mirScene].map((scene) => w.hall.look.warm(scene, w.hall.cam)));
  }
  const restore = bookmark();
  boards.app = apps.app;
  label(apps.app);
  hands = new Hands(w, swarm, crew, fuse);
  crew.hands = hands;
  root.classList.add('installed');
  size();
  swarm.put(w.place());
  restore((i, _stop, control) => scrollTo({ top: readAt(i, control), behavior: 'instant' }));
  if (w.panels) roll();
  if (pin == null) {
    w.u = w.still ? Math.round(wantU()) : wantU();
    if (!w.still && w.u < 0.03) intro = 0.28;
  }
  links();
  news();
  // for the cameras that check the page: stand at one place, with the page scrolled to it
  const stay = (u) => {
    w.u = pin = u;
    scrollTo({ top: tops[Math.min(Math.round(u), LAST)], behavior: 'instant' });
  };
  if (pin != null) stay(pin);
  const run = (k) => {
    for (let i = 0; i < k; i++) step(0.05);
    draw();
  };
  window.world = {
    ...{ run, step, draw, w, swarm, crew, fuse, boards, hands, hall: w.hall },
    get u() {
      return w.u;
    },
    set u(u) {
      stay(u);
    },
  };
  window.photograph = (u, warm = 20) => {
    stay(u);
    w.five = false;
    swarm.put(w.place());
    run(Math.min(Math.max(warm, 36), 60));
    return [w.hall.tris, w.hall.calls];
  };
  run(pin != null ? 40 + Math.min(+(asked.get('warm') || 0), 80) : 1);
  root.classList.add('live');
  if (pin != null) {
    setTimeout(() => (D.title = title + ' ready'), 60);
    return;
  }
  pace.last = performance.now();
  whileVisible(frame, {
    resume(time) {
      pace.last = time;
    },
  });
  // the light that comes back from the walls, for the places you have not been to yet
  const more = [1, 2, 3, 4, 5];
  const next = () => {
    if (!more.length) return;
    w.hall.radFor(more.shift());
    whenIdle(next, { timeout: 900 });
  };
  setTimeout(() => whenIdle(next, { timeout: 900 }), 700);
}

async function open() {
  if (await surface($('.hall'), { depth: true, colour: 'half' })) {
    try {
      await start();
      return;
    } catch (error) {
      console.info('The gallery is showing the paper version.', error);
    }
  }
  root.classList.remove('installed');
  root.classList.remove('js');
  root.classList.add('flat');
  D.title = title + ' ready';
}
await open();
