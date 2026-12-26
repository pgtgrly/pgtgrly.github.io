/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visor. This joins its parts: the page, the flight through the dark, the lamps, the mirror and what the eye sees of them.
import { Page } from './page.js';
import { Flight } from './flight.js';
import { Tube, LINES } from './tube.js';
import { Mirror } from './mirror.js';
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
const LAZY = 3.2; // how fast the head follows, a second
const SLOW_LEAN = [0.5, 0.35]; // how far the head moves by itself
const LONGEST = 0.05; // seconds one picture may take in the world's time
const CALM = 0.4; // seconds in which one still gives way to the next
const RUNS_DOWN = 5; // seconds after the last scrolling, at the end of the page, until the mirror begins to fall…
const STOPS = 24; // …and until it stands
const CRAWL = 0.12; // how fast it still goes then: one line
const READS = 9000; // milliseconds the hint stays on a phone
const HEARS = 0.1; // seconds from one look at what there is to hear to the next
const HUM = [34, 104]; // the mirror's note when it all but stands, and at full speed

const root = document.documentElement;
const canvas = document.querySelector('.world');
const query = new URLSearchParams(location.search);
const pinned = query.has('u');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
const held = matchMedia('(hover: none)').matches; // a phone or a tablet
const page = new Page();
const facts = {
  ...words,
  ...page.facts(),
  apps: list.map((app) => ({ shape: loops(app, 3), ...spelling(app) })),
};
facts.titles.apps = list[0]?.name;
const visor = new Visor(canvas);
const sound = new Sound(plan);

let slim = false;
let flight = null;
let m = null; // the lamps: how many and how large
let tubes = []; // one, or one for each eye
let mirrors = [];
let both = query.has('both');
const ride = new Ride(page.u);
let u = page.u; // where we are on the flight
let time = 0;
let since = 0; // seconds since the letters set off
let shown = 0; // which of the apps
let still = 99; // seconds that nobody has moved the head
let lean = [0, 0];
const head = { to: [0, 0] };

/* ---- sizes ---- */

function size() {
  const sharp = Math.min(SHARP, devicePixelRatio);
  const [w, h] = [canvas.clientWidth, canvas.clientHeight].map((v) => Math.round(v * sharp));
  const halves = both ? 2 : 1;
  const narrow = innerWidth / halves / innerHeight < NARROW + 0.01;
  if (!flight || narrow !== slim) {
    flight = new Flight(page.names, facts, narrow);
    flight.get('apps')?.stand(shown);
    if (calm) flight.settle();
  }
  slim = narrow;
  m = { ...measure(w, h, halves), sharp, left: 0, top: 0 };
  m.left = Math.floor((w - m.columns * halves * m.wide) / 2);
  m.top = Math.floor((h - LINES * m.tall) / 2);
  tubes = Array.from({ length: halves }, () => new Tube(m.columns));
  mirrors = tubes.map(() => new Mirror(m.columns));
  visor.resize([w, h], m, halves);
}

/** Where his words lie, in lamps. */
const boxes = () =>
  [...document.querySelectorAll('.words > *')]
    .map((e) => e.getBoundingClientRect())
    .filter((b) => b.bottom > -80 && b.top < innerHeight + 80)
    .map((b) => [
      (b.left * m.sharp - m.left) / m.wide,
      (b.top * m.sharp - m.top) / m.tall,
      (b.right * m.sharp - m.left) / m.wide,
      (b.bottom * m.sharp - m.top) / m.tall,
    ]);

/* ---- one picture ---- */

function advance(dt) {
  time += dt;
  since += dt;
  still += dt;
  ride.step(dt, page.u);
  u = ride.u;
  const own = [Math.sin(time * 0.23) * SLOW_LEAN[0], Math.sin(time * 0.31 + 1) * SLOW_LEAN[1]];
  const to = still > 4 ? own : head.to;
  const k = 1 - Math.exp(-dt * (still > 4 ? 0.8 : LAZY));
  lean = lean.map((v, i) => v + (to[i] - v) * k);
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
  if (idle > RUNS_DOWN && !hold) turn(idle > STOPS ? 0 : CRAWL, false);
}

/** Which eye sees which picture: on a desk people cross their eyes, a phone they hold in front of both. */
const side = (i) => (both ? (i ? 1 : -1) * (held ? 1 : -1) : 0);

function draw(dt) {
  const seen = tubes.map((tube, i) => {
    flight.draw(tube, u, lean, { time, since }, { ratio: m.ratio, side: side(i) });
    return mirrors[i].see(tube.lamps);
  });
  if (!both)
    return visor.show(cover(seen[0], m.columns, query.has('bare') ? [] : boxes(), m.ratio), dt, ride.glow);
  const wide = m.columns;
  const all = new Uint8Array(wide * 2 * LINES);
  for (let y = 0; y < LINES; y++)
    seen.forEach((s, i) => all.set(s.subarray(y * wide, (y + 1) * wide), (y * 2 + i) * wide));
  visor.show(all, dt, ride.glow);
}

/** Everything stands as it should in a still. */
function rest() {
  since = Infinity;
  ride.set(u);
  flight.settle();
  for (const one of mirrors) one.set(1, 0);
  show(1);
}

/* ---- the clock ---- */

let last = 0;
let running = false;
function tick(now) {
  if (document.hidden) return void (running = false);
  const real = Math.max(0.001, (now - last) / 1000);
  last = now;
  if (calm) {
    u = Math.min(page.names.length - 1, Math.round(page.u));
    draw(real * (0.09 / CALM));
    quiet += real;
    if (quiet > CALM * 5) return void (running = false);
  } else {
    advance(Math.min(LONGEST, real));
    draw(real);
  }
  requestAnimationFrame(tick);
}
let quiet = 0; // seconds that a still has been standing
function wakeUp() {
  quiet = 0;
  if (running || pinned) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(tick);
}

/* ---- the visitor ---- */

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  head.to = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
  still = 0;
});
/** A phone that may be asked without asking: leaning it leans the head. */
if (!window.DeviceOrientationEvent?.requestPermission) {
  let rest = null;
  addEventListener('deviceorientation', (e) => {
    if (e.gamma === null) return;
    rest ??= [e.gamma, e.beta];
    rest = rest.map((v, i) => v + ([e.gamma, e.beta][i] - v) * 0.01);
    head.to = [(e.gamma - rest[0]) / 22, (e.beta - rest[1]) / 22].map((v) => Math.max(-1, Math.min(1, v)));
    still = 0;
  });
}
const dials = document.querySelectorAll('[data-mirror]');
/** The dials go along, whoever slows the mirror. */
const show = (speed) => dials.forEach((dial) => (dial.value = speed * 100));
let hold = false; // the visitor has the mirror in hand
/** by: is it them who does it? */
const turn = (speed, by = true) => {
  if (by) hold = speed < 1;
  show(speed);
  for (const one of mirrors) one.wanted = speed;
};
for (const dial of dials) {
  dial.addEventListener('input', () => turn(dial.value / 100));
  dial.addEventListener('change', () => turn(1)); // let go, and it runs up again
}
/** With a mouse the picture itself can be held on to. */
new Hands({
  hold: () => turn(0),
  free: () => hold && turn(1),
  press: (x, y) => {
    const at = [(x * m.sharp - m.left) / m.wide, (y * m.sharp - m.top) / m.tall];
    flight.places[Math.round(u)]?.press?.(at);
    wakeUp();
  },
});
const eyes = document.querySelector('[data-eyes]');
const hint = document.querySelector('[data-hint]');
let read = 0;
function see(two) {
  both = two;
  root.classList.toggle('both', two);
  hint.hidden = !two;
  clearTimeout(read);
  // in a viewer it would only stand in the way of the picture
  if (two && held) read = setTimeout(() => (hint.hidden = true), READS);
  eyes.setAttribute('aria-pressed', two);
  size();
  wakeUp();
}
eyes.addEventListener('click', () => see(!both));
document.querySelector('[data-rest]').addEventListener('click', (e) => {
  calm = !calm;
  since = Infinity;
  if (calm) rest();
  e.currentTarget.setAttribute('aria-pressed', calm);
  wakeUp();
});
addEventListener(
  'scroll',
  () => {
    idle = 0;
    if (!hold) turn(1, false);
    wakeUp();
  },
  { passive: true },
);
/* ---- the apps, and what can be lit or picked ---- */

apps.on(({ app, d }) => {
  facts.titles.apps = app.name;
  shown = list.indexOf(app);
  flight.get('apps')?.go(shown, d);
  if (calm) rest();
  wakeUp();
});
document.querySelector('[data-light]')?.addEventListener('click', ({ currentTarget: b }) => {
  flight.get('apps').light();
  b.textContent = b.dataset.again;
  if (calm) rest();
  wakeUp();
});
page.titles.forEach((li, i) => {
  for (const what of ['pointerenter', 'focusin'])
    li.addEventListener(what, () => flight.get('writing').pick(i));
});

document.addEventListener('visibilitychange', wakeUp);
let later = 0;
addEventListener('resize', () => {
  clearTimeout(later);
  later = setTimeout(() => {
    page.measure();
    see(both);
  }, 120);
});
new ResizeObserver(() => page.measure()).observe(document.body);

root.classList.toggle('bare', query.has('bare'));
if (pinned) page.go(Number(query.get('u')) || 0);
see(both);
if (calm) rest();
root.classList.add('ready');

/* ---- for photographs and tests ---- */

window.world = {
  /** n more pictures, each a sixtieth of a second later. */
  run(n) {
    for (let i = 0; i < n; i++) advance(1 / 60);
    draw();
  },
  lean(x, y) {
    lean = head.to = [x, y];
    still = 0;
    draw();
  },
  mirror(speed, from) {
    for (const one of mirrors) {
      one.set(speed, from);
      one.weigh();
    }
    show(speed);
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
