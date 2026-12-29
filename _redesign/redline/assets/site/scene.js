/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visor. This joins its parts: the page, the flight through the dark, the lamps, the mirror and what the eye sees of them.
import { Page, bounds } from './page.js';
import { bookmark, holdApp } from './reader.js';
import { lowPower, painted, paced, sceneRatio } from './surface.js';
import { whileVisible } from './visible.js';
import { Flight } from './flight.js';
import { Tube, LINES } from './tube.js';
import { Mirror } from './mirror.js';
import { prepared } from './linking.js';
import { Visor, measure } from './visor.js';
import { cover } from './shade.js';
import words, { list, spelling } from './words.js';
import { loops } from './marks.js';
import { apps } from './apps.js';
import { Hands } from './hands.js';
import { Ride } from './ride.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const NARROW = 0.8; // width for height: below this it is the phone's picture
const SHARP = 3; // real pixels for one of the window's, at most
const SLOW_LEAN = [0.5, 0.35]; // how far the head moves by itself
const LONGEST = 0.05; // seconds one picture may take in the world's time
const RUNS_DOWN = 5; // seconds after the last scrolling, at the end of the page, until the mirror begins to fall…
const STOPS = 24; // …and until it stands
const CRAWL = 0.12; // how fast it still goes then: one line
const HEARS = 0.1; // seconds from one look at what there is to hear to the next
const HUM = [34, 104]; // the mirror's note when it all but stands, and at full speed

const root = document.documentElement;
const canvas = document.querySelector('.world');
const query = new URLSearchParams(location.search);
const pinned = query.has('u');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
await painted();
const visor = new Visor(canvas);
const sound = new Sound(plan);
if (visor.gl) await prepared(visor.gl);
const restore = bookmark('.stop', bounds, holdApp());
const page = new Page();
const facts = {
  ...words,
  ...page.facts(),
  apps: list.map((app) => ({ shape: loops(app, 3), motion: app.motion, ...spelling(app) })),
};

let slim = false;
let flight = null;
let m = null; // the lamps: how many and how large
let tubes = [];
let mirrors = [];
const ride = new Ride(page.u);
let u = page.u; // where we are on the flight
let time = 0;
let since = 0; // seconds since the letters set off
let shown = apps.at; // which of the apps
facts.titles.apps = apps.app?.name;
let lean = [0, 0];

/* ---- sizes ---- */

function size() {
  const width = canvas.clientWidth || innerWidth;
  const height = canvas.clientHeight || innerHeight;
  const dpr = Math.min(SHARP, devicePixelRatio || 1);
  const cap = sceneRatio(width, height, dpr, 1, 2.5e6, 4096);
  // Every line of lamps has the same whole number of pixels. Avoid
  // allocating large black margins between two steps in resolution.
  const rows = Math.max(1, Math.floor((cap * height) / LINES));
  const sharp = lowPower ? Math.min(cap, (rows * LINES * 1.2) / height) : cap;
  const w = Math.max(1, Math.round(width * sharp));
  const h = Math.max(1, Math.round(height * sharp));
  const halves = 1;
  const narrow = width / height < NARROW + 0.01;
  if (!flight || narrow !== slim) {
    flight = new Flight(page.names, facts, narrow);
    flight.get('apps')?.stand(shown);
    if (calm) flight.settle();
  }
  // The caption and two lines of controls take a larger part of a
  // short phone. Keep the selected crest clear of the visor's mask.
  const gallery = flight.get('apps');
  if (gallery) gallery.drop = narrow ? Math.max(0, Math.min(0.13, (830 - height) * 0.00046)) : 0;
  flight.get('name').raise = !narrow && height <= 492 ? 0.073 : 0;
  slim = narrow;
  m = measure(w, h, halves);
  // The flat visor stretches the entire 224-line screen. The shader
  // fits a grid of whole pixels inside it. Taps and shadows must use
  // the same projection as whichever picture is on screen.
  const left = Math.floor((w - m.columns * halves * m.wide) / 2);
  const top = Math.floor((h - LINES * m.tall) / 2);
  m.x = visor.gl ? (x) => ((x * w) / width - left) / m.wide : (x) => (x * m.columns) / width;
  m.y = visor.gl ? (y) => ((y * h) / height - top) / m.tall : (y) => (y * LINES) / height;
  maskY = null;
  if (tubes.length !== halves || tubes[0].w !== m.columns) {
    tubes = Array.from({ length: halves }, () => new Tube(m.columns));
    mirrors = tubes.map(() => new Mirror(m.columns));
  }
  visor.resize([w, h], m, halves);
}

/** Where his words lie, in lamps. */
const captions = [...document.querySelectorAll('.words > *')];
let maskY = null,
  mask;
function boxes() {
  if (maskY === scrollY) return mask;
  maskY = scrollY;
  mask = [];
  for (const el of captions) {
    const b = el.getBoundingClientRect();
    if (b.bottom <= -80 || b.top >= innerHeight + 80 || !b.width || !b.height) continue;
    mask.push([m.x(b.left), m.y(b.top), m.x(b.right), m.y(b.bottom)]);
  }
  return mask;
}

/* ---- one picture ---- */

function advance(dt) {
  time += dt;
  since += dt;
  ride.step(dt, page.u);
  u = ride.u;
  const own = [Math.sin(time * 0.23) * SLOW_LEAN[0], Math.sin(time * 0.31 + 1) * SLOW_LEAN[1]];
  const k = 1 - Math.exp(-dt * 0.8);
  lean = lean.map((v, i) => v + (own[i] - v) * k);
  flight.step(dt, u);
  runDown(dt);
  for (const one of mirrors) one.step(dt);
  listen(dt);
}

/** What there is to hear: the place we are at, the mirror's hum, and whatever has just happened. */
let heard = 0;
function listen(dt) {
  for (const place of flight.places) while (place.news?.length) sound.play(place.news.shift());
  if ((heard += dt) < HEARS || !sound.on) return;
  heard = 0;
  if (sound.at !== Math.round(u)) sound.mood(Math.round(u));
  const { speed } = mirrors[0];
  sound.steady?.hum.tone(HUM[0] + (HUM[1] - HUM[0]) * speed);
  sound.steady?.hum.level(Math.min(1, speed * 6));
}

/** At the end of the page, when nothing has been touched for a while, the mirror runs down and stops. Any scrolling brings it back. */
let idle = 0;
function runDown(dt) {
  idle = u > page.names.length - 1.3 ? idle + dt : 0;
  if (idle > RUNS_DOWN) turn(idle > STOPS ? 0 : CRAWL);
}

function draw(dt) {
  const tube = tubes[0];
  flight.draw(tube, u, lean, { time, since }, { ratio: m.ratio, side: 0 });
  const seen = mirrors[0].see(tube.lamps);
  // A new plate replaces the previous image outright in still mode.
  // A normal spin keeps the visor's short afterglow.
  visor.show(
    cover(seen, m.columns, query.has('bare') ? [] : boxes(), m.ratio),
    calm ? Infinity : dt,
    ride.glow,
  );
}

/** Everything stands as it should in a still. */
function rest() {
  since = Infinity;
  ride.set(u);
  flight.settle();
  for (const one of mirrors) one.set(1, 0);
}

/* ---- the clock ---- */

let last = 0;
let stop, queued;
function animate(now) {
  const real = Math.max(0.001, (now - last) / 1000);
  last = now;
  advance(Math.min(LONGEST, real));
  draw(real);
}
const tick = visor.gl ? paced(visor.gl, animate) : animate;
function wakeUp() {
  if (pinned) return;
  if (calm) {
    stop?.();
    stop = null;
    if (queued || document.hidden) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      u = Math.min(page.names.length - 1, Math.round(page.u));
      listen(HEARS);
      draw();
    });
    return;
  }
  if (queued) cancelAnimationFrame(queued);
  queued = 0;
  if (!stop)
    stop = whileVisible(tick, {
      resume(time) {
        last = time;
      },
      pause() {
        tick.cancel?.();
      },
    });
}

/* ---- the visitor ---- */

const turn = (speed) => {
  for (const one of mirrors) one.wanted = speed;
};
new Hands({
  press: (x, y) => {
    const at = [m.x(x), m.y(y)];
    flight.places[Math.round(u)]?.press?.(at, calm);
    wakeUp();
  },
});
const pause = document.querySelector('[data-rest]');
const label = () => {
  pause.textContent = calm ? 'Resume motion' : 'Pause motion';
};
label();
pause.addEventListener('click', () => {
  calm = !calm;
  since = Infinity;
  if (calm) rest();
  label();
  wakeUp();
});
addEventListener(
  'scroll',
  () => {
    idle = 0;
    page.remember();
    turn(1);
    wakeUp();
  },
  { passive: true },
);
/* ---- the apps, and what can be lit or picked ---- */

const lightButton = document.querySelector('[data-light]');
const lightLabel = lightButton?.textContent;
function labelLight(app) {
  if (lightButton) lightButton.textContent = spelling(app).after ? lightLabel : 'Pulse the coil';
}
labelLight(apps.app);
apps.onFrame(({ app, d }) => {
  labelLight(app);
  facts.titles.apps = app.name;
  shown = list.indexOf(app);
  flight.get('apps')?.go(shown, d);
  maskY = null;
  if (calm) rest();
  wakeUp();
});
lightButton?.addEventListener('click', ({ currentTarget: b }) => {
  const slot = flight.get('apps');
  if (spelling(apps.app).after) {
    slot.light();
    if (calm) {
      slot.lit = null;
      slot.since = slot.long ? null : 99;
      slot.long = !slot.long;
    }
    b.textContent = b.dataset.again;
  } else slot.pulse();
  maskY = null;
  if (calm) rest();
  wakeUp();
});
page.titles.forEach((li, i) => {
  li.addEventListener('focusin', () => {
    const writing = flight.get('writing');
    writing.pick(i);
    if (calm) writing.settle();
    wakeUp();
  });
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wakeUp();
  else if (queued) {
    cancelAnimationFrame(queued);
    queued = 0;
  }
});
let resize;
function fit() {
  if (resize) return;
  resize = requestAnimationFrame(() => {
    resize = 0;
    page.measure(!pinned && page.width !== innerWidth);
    size();
    wakeUp();
  });
}
addEventListener('resize', fit);
const changes = new ResizeObserver(fit);
changes.observe(canvas);
for (const view of page.views) changes.observe(view);

root.classList.toggle('bare', query.has('bare'));
root.classList.add('ready');
page.measure();
restore();
if (pinned) page.go(Number(query.get('u')) || 0);
page.remember(true);
u = calm ? Math.round(page.u) : page.u;
ride.set(u);
size();
if (calm) rest();
else since = 2.2;
draw();
if (!calm) wakeUp();

/* ---- for photographs and tests ---- */

window.world = {
  /** n more pictures, each a sixtieth of a second later. */
  run(n) {
    for (let i = 0; i < n; i++) advance(1 / 60);
    draw();
  },
};
if (pinned) {
  window.photograph = (at) => {
    page.measure();
    page.go(at);
    u = page.u;
    rest();
    draw();
  };
  window.photograph(Number(query.get('u')) || 0);
  document.title += ' ready';
}
