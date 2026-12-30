/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An old television in a dark room, and what is on tonight. This file puts the parts together and keeps time.
import { bookmark } from './reader.js';
import { whenIdle, whileVisible } from './visible.js';
import { loaded } from './faces.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { FULL, open, Card } from './gl.js';
import { place } from './place.js';
import { LOOK } from './shaders/look.js';
import { Room } from './room.js';
import { Tube } from './tube.js';
import { Programmes, TONIGHT } from './programmes.js';
import { Evening } from './evening.js';
import { Dial } from './dial.js';
import { Show } from './show.js';
import { Dog } from './dog.js';
import { Hands } from './hands.js';

const live = new AbortController(),
  { signal } = live,
  root = document.documentElement,
  spare = root.hasAttribute('data-low-power'),
  canvas = document.querySelector('.set'),
  asked = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  band = canvas.dataset.set === 'band',
  gl = open(canvas, spare);

/* what every part may ask for */
const w = {
  ...{ gl, canvas, reduced, band, spare, signal }, // band: the set stands over an inner page, with one programme on
  calm: reduced || asked.has('still'),
  pinned: asked.has('u'), // held at one place, for a picture
  small: innerWidth < 700,
  tonight: band ? [{ kind: canvas.dataset.show }] : TONIGHT,
  now: null, // the programme that is on
  ...{ W: 0, H: 0, dpr: 1, phone: false },
  places: [], // the seats: far, and near
  cam: null,
  glass: [0, 0, 1, 1], // the picture on the page
  ...{ seat: 0, both: 0 },
  ...{ t: 0, age: 0, switched: 9 },
  m: { x: 0, y: 0, on: 0 }, // the visitor's hand
  redraw() {},
  get clock() {
    return this.calm ? 7.4 + (this.dial?.at ?? 0) : this.t;
  },
};
const plainPage = (why) => {
  if (signal.aborted) return;
  live.abort();
  const page = w.dial?.pages[w.dial.at];
  w.sound?.set(false, { save: false });
  w.redraw = () => {};
  root.classList.remove('js', 'lit', 'walking', 'compact');
  console.info('The television is not running, so the page shows its words without it.', why);
  for (const p of w.dial?.pages ?? []) {
    p.style.removeProperty('transform');
    p.classList.remove('on', 'dim');
  }
  (page?.querySelector('.apps') ?? page)?.scrollIntoView({ block: 'center', behavior: 'instant' });
};

/* ---- size ---- */
const pace = { scale: 1, slow: 0, last: 0 };
function fit() {
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!W || !H) return false;
  const compact = !band && H <= 575 && W >= H * 0.95,
    phone = compact || W < 700 || W < H * 0.82,
    dpr =
      Math.min(
        devicePixelRatio,
        spare ? 1.4 : 2,
        Math.sqrt((spare ? 680000 : band ? 920000 : 1950000) / (W * H)),
      ) * pace.scale;
  w.compact = compact;
  root.classList.toggle('compact', compact);
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);

  Object.assign(w, { W, H, phone, dpr: canvas.width / W });
  if (!band) {
    // On a phone the listings sit on paper. Run the sea film behind the Talks page.
    w.tonight[3].kind = phone ? 'whale' : 'text';
    document.documentElement.style.setProperty(
      '--length',
      Math.round(w.dial.starts.at(-1) * w.dial.step + H) + 'px',
    );
  }
  const seat = (near) => place(W, H, { band, phone, compact, near, keys: w.dial.keys.length });
  w.places = band || phone ? [seat(false)] : [seat(false), seat(true)];
  w.room.fit(w.places);
  w.dial.lay();
  if (w.now) w.evening.view();
  return true;
}

/* ---- one picture ---- */
const camera = (c) => ({ uR: [w.W, w.H], uC: [c.cx, c.cy], uK: c.K, uD: c.D, uEye: c.eye });
// from the page as it is seen now to the page as the room was worked out for it
const back = (p) => {
  const s = p.K / w.cam.K;
  return [p.cx - w.cam.cx * s, p.cy - w.cam.cy * s, s];
};
function draw(force) {
  // There are two careful pictures of the whole room on a wide screen.
  // A still camera needs only the seat that's actually in use.
  if (w.calm || w.pinned) {
    w.room.finish(w.seat);
    if (w.both > 0) w.room.finish(1);
  }
  w.programmes.draw(force);
  const { cam, places, seat, both, t, calm } = w,
    A = w.room.from(seat).t,
    E = both > 0 ? w.room.from(1).t : A,
    lamp = w.lamp * (0.985 + (calm ? 0 : 0.015 * Math.sin(t * 13)));
  const light = { ...camera(cam), uT: w.clock, uDpr: w.dpr, uOn: 1, uLamp: lamp, uStill: calm ? 1 : 0 };
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  w.card.use(
    look,
    {
      ...light,
      ...{ uBox: FULL, uSeat: back(places[seat]), uNext: back(places[1] ?? places[0]), uBoth: both },
      ...{ uShake: w.shake * w.shake, uGauss: w.gauss, uFlash: w.flash * 0.22 },
      uScr: w.glass.map((v) => v * w.dpr),
    },
    {
      ...{ tA: A[0], tB: A[1], tC: A[2], tD: A[3], tV: w.tube.picture },
      ...{ eA: E[0], eB: E[1], eC: E[2], eD: E[3] },
    },
  );
  w.card.draw();
  w.dog.draw(light);
  if (!band) w.dial.words();
}

/* ---- time ---- */
function advance(dt) {
  w.t += dt;
  w.m.on = Math.max(0, w.m.on - dt * 0.6);
  w.evening.advance(dt);
  w.programmes.advance(dt);
  w.show?.advance(dt);
  w.dog.advance(dt);
}
function frame(now) {
  const raw = Math.max(0, now - pace.last) / 1000;
  pace.last = now;
  if (band && scrollY > w.H + 40) return;
  if (w.room.busy) w.room.step(raw, w.seat);
  w.dial.read();
  w.dial.time();
  advance(Math.min(0.05, raw));
  draw();
  if (w.room.busy || raw > 1.5 || window.loading?.walking) return;
  // a machine that cannot keep up gets fewer points to work out
  pace.slow = raw > 1 / 34 ? pace.slow + Math.min(raw, 0.5) : Math.max(0, pace.slow - raw * 0.5);
  if (pace.slow > 1.6 && pace.scale > 0.5) {
    pace.slow = -2;
    pace.scale = Math.max(0.5, pace.scale * 0.8);
    fit();
    draw(); // a new size empties the canvas
  }
}

/* ---- from outside ---- */
function show() {
  window.world = {
    w,
    run(n) {
      for (let i = 0; i < n; i++) {
        w.dial.read();
        advance(0.05);
        if (i > n - 4) draw(true);
      }
      w.dial.time();
    },
  };
  // go to a place on the page and let `warm` steps of time pass there
  window.photograph = (u, warm = 20) => {
    w.jumping = true;
    w.dial.go(u);
    window.world.run(Math.max(6, warm));
    w.jumping = false;
    return [Math.floor(u), 0];
  };
}
function listen() {
  addEventListener(
    'resize',
    () => {
      if (canvas.clientWidth === w.W && Math.abs(canvas.clientHeight - w.H) <= 130) return;
      const n = w.dial.at;
      if (!fit()) return;
      if (!band) w.dial.go(n);
      w.redraw();
    },
    { signal },
  );
}
let look = null;
function begin() {
  if (signal.aborted) return;
  const place = band ? null : bookmark('.air');
  root.classList.add('js');
  try {
    if (!fit()) {
      place?.(() => {});
      root.classList.remove('js');
      addEventListener('resize', begin, { once: true, signal });
      return;
    }
    if (band) w.now = w.tonight[0];
    else place((i) => w.dial.go(i));
    w.dial.read();
    w.evening.view();
    new Hands(w);
    listen();
    show();
    if (w.pinned || w.calm) {
      canvas.style.transition = 'none';
      w.power = 1;
    } else w.power = 0.3;
    advance(0);
    w.dial.time();
    draw(true);
  } catch (e) {
    plainPage(e.message);
    return;
  }
  root.classList.add('lit');
  if (w.pinned) {
    if (!band) window.photograph(+asked.get('u'), +(asked.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (w.calm) {
    let next = 0,
      drawn = w.dial.at,
      force = false;
    w.redraw = (event) => {
      // The dial only has six positions. Scrolling within one of them
      // shouldn't trace a new picture for every pixel.
      force ||= event?.type !== 'scroll';
      if (next || signal.aborted || document.hidden) return;
      next = requestAnimationFrame(() => {
        next = 0;
        w.dial.read();
        if (!force && w.dial.at === drawn) return;
        force = false;
        drawn = w.dial.at;
        advance(0);
        draw(true);
      });
    };
    if (!band) addEventListener('scroll', w.redraw, { passive: true, signal });
    signal.addEventListener('abort', () => cancelAnimationFrame(next), { once: true });
    document.addEventListener(
      'visibilitychange',
      () => {
        cancelAnimationFrame(next);
        next = 0;
        if (!document.hidden) w.redraw();
      },
      { signal },
    );
    return;
  }
  pace.last = performance.now();
  whileVisible(frame, {
    signal,
    target: band ? canvas : null,
    resume(time) {
      pace.last = time;
    },
  });
  // Compile one new programme at a time. A small card needs
  // only the next channel and shouldn't have the whole set queued.
  const prepare = (i) => {
    if (signal.aborted || i >= w.tonight.length) return;
    whenIdle(
      () => {
        if (signal.aborted) return;
        w.tube.get(w.tonight[i].kind);
        if (!spare) prepare(i + 1);
      },
      { fallback: 130 },
    );
  };
  if (!band) prepare(Math.max(1, w.dial.at + 1));
}
function start() {
  w.card = new Card(gl);
  if (w.card.soft && !w.pinned) pace.scale = w.calm ? 0.82 : 0.5;
  look = w.card.program(LOOK);
  w.sound = new Sound(plan);
  w.room = new Room(w);
  w.tube = new Tube(w);
  w.dog = new Dog(w);
  w.evening = new Evening(w);
  w.programmes = new Programmes(w);
  w.dial = new Dial(w);
  if (!band) w.show = new Show(w);
  const first = w.tonight[0].kind;
  w.tube.get(first);
  const parts = [look, w.room.bake, w.dog.program, w.tube.cable, w.tube.get(first)];
  // the card compiles on its own time; the page waits without standing still
  if (w.pinned) loaded.then(begin);
  else
    whileVisible(
      () => {
        if (!parts.every((p) => w.card.done(p))) return;
        loaded.then(begin);
        return false;
      },
      { interval: 36, signal },
    );
}
if (gl) {
  canvas.addEventListener('webglcontextlost', () => plainPage('The graphics card went away.'), {
    once: true,
  });
  try {
    start();
  } catch (error) {
    plainPage(error.message);
  }
} else plainPage('There is no 3D here.');
