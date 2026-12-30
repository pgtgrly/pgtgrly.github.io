/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The journey: this file keeps the clock, the speed and the place on the way, and says which stop is drawn.
import { dwell } from './dwell.js';
import { Look } from './kit/look.js';
import { clamp } from './kit/shape.js';
import { bookmark, readingApp } from './reader.js';
import { Page } from './page.js';
import { Tunnel } from './tunnel.js';
import { STOPS } from './stops.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const query = new URLSearchParams(location.search);
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const frozen = query.has('still');
let pinned = query.has('u') ? Number(query.get('u')) : null;
const small = Math.min(innerWidth, innerHeight) < 600;
const SPEED = 24; // metres in a second
let spacing = 1; // pixels between actual stops, measured at resize
const REST = 0.23; // how far along that is when the words have just arrived
const LAST = STOPS.length - 1;

/* where the visitor is: 2 is the middle of the third stop, 2.5 the middle of the tunnel to the next */
const reading = () => clamp(scrollY / spacing - REST, -REST, LAST + 0.4);
const spot = (u) => (u <= 0 ? 0 : (Math.min(u, LAST) + REST) * spacing);

const look = new Look(document.querySelector('.window'), { still: frozen });
const page = new Page();
const tunnel = new Tunnel(look);
/* what every stop is given */
const stage = {
  look,
  small: small || lowPower,
  query,
  frozen,
  speed: SPEED,
  time: 0,
  hand: page.hand,
  calm: () => reduce.matches,
  sound: (name, o) => page.sound(name, o),
  redraw: (steps = 30) => running || world.run(steps),
};
const places = [];
const place = (i) => {
  if (!places[i]) {
    places[i] = new STOPS[i](stage);
    page.meet(i, places[i]);
  }
  return places[i];
};

/* ---- one moment ---- */
let now = -1; // which stop is on show
let was = null; // where the visitor was a moment ago
let rush = 0; // how much the scrolling adds to the speed
function enter(i) {
  if (i === now) return;
  places[now]?.drop?.();
  now = i;
  idle = 0;
  const p = place(i);
  p.size(look.W, look.H, look.W / innerWidth);
  page.enter(i, p);
}
function step(dt) {
  const u = dwell(pinned ?? reading(), 0.21);
  const i = clamp(Math.round(u), 0, LAST);
  enter(i);
  const moved = was === null || dt <= 0 ? 0 : Math.abs(u - was) / dt;
  was = u;
  rush += (Math.min(46, moved * 70) - rush) * (1 - Math.exp(-dt * 4));
  tunnel.at(u, LAST);
  const p = places[i];
  const pace = p.pace ?? 1;
  // out of a halt, a tunnel is where the train gets up to speed again
  stage.speed = SPEED * (pace + (1 - pace) * tunnel.dark) + rush;
  stage.time += dt;
  look.time = stage.time;
  if (!reduce.matches) tunnel.step(dt, stage.speed);
  p.step(dt, u - i, reduce.matches ? 0 : tunnel.dark);
  page.step({ u, i, v: u - i, dt, speed: stage.speed, dark: tunnel.dark, calm: reduce.matches });
}
function draw() {
  if (!tunnel.full || reduce.matches) places[now].draw(reduce.matches ? 0 : tunnel.dark);
  if (!reduce.matches) tunnel.draw();
}

/* ---- size, speed, and when to rest ---- */
let scale = 1;
function size() {
  if (!innerWidth || !innerHeight) return false;
  spacing = Math.max(1, page.stops[0].getBoundingClientRect().height);
  look.scale = scale;
  look.size(innerWidth, innerHeight, Math.min(devicePixelRatio, small ? 2 : 1.75));
  places[now]?.size(look.W, look.H, look.W / innerWidth);
  return true;
}
let slow = 0;
let quick = 0;
function pace(ms) {
  if (frozen || pinned !== null || ms > 1500 || window.loading?.busy) return;
  slow = ms > 34 ? slow + 1 : Math.max(0, slow - 0.5);
  quick = ms < 15 ? quick + 1 : 0;
  const next = slow > 14 ? Math.max(0.42, scale * 0.8) : quick > 400 ? Math.min(1, scale * 1.12) : scale;
  if (next === scale) return;
  scale = next;
  slow = quick = 0;
  size();
}
/* work for a quiet moment: have the next stop ready before you get there */
let idle = 0,
  waiting = false;
function ahead(dt) {
  if (waiting || rush > 1 || (idle += dt) < 1.2) return;
  idle = 0;
  // Set up the next carriage on either side, leaving the far end of
  // the train asleep until the visitor is closer.
  const next = [now + 1, now - 1].find((k) => k >= 0 && k <= LAST && !places[k]);
  if (next === undefined) {
    idle = -Infinity;
    return;
  }
  const prepare = () => {
    waiting = false;
    if (document.hidden || Math.abs(now - next) !== 1 || places[next] || rush > 1) return;
    const p = place(next);
    if (p.scene) look.warm(p.scene, p.cam);
  };
  waiting = true;
  if (window.requestIdleCallback) window.requestIdleCallback(prepare, { timeout: 950 });
  else requestAnimationFrame(prepare);
}
let last = 0;
let running = 0;
function frame(t) {
  running = requestAnimationFrame(frame);
  const ms = Math.max(0, t - last);
  last = t;
  const dt = Math.min(0.05, ms / 1000);
  if (window.loading?.busy) return; // behind the loader nobody sees it, and the other carriages are being built
  pace(ms); // before the picture: a new size empties the canvas
  step(dt);
  draw();
  ahead(dt);
}
function start() {
  if (
    !html.classList.contains('ready') ||
    running ||
    document.hidden ||
    frozen ||
    pinned !== null ||
    reduce.matches
  )
    return;
  last = performance.now();
  running = requestAnimationFrame(frame);
}
function stop() {
  cancelAnimationFrame(running);
  running = 0;
}
/* for somebody who asked for less movement: one picture for each stop */
let asked = 0;
function still() {
  if (!html.classList.contains('ready') || !reduce.matches || asked || pinned !== null) return;
  asked = requestAnimationFrame(() => {
    asked = 0;
    const before = now;
    step(0.05);
    if (before !== now) world.run(30);
  });
}
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
reduce.addEventListener('change', () => (reduce.matches ? (stop(), still()) : start()));
addEventListener('scroll', still, { passive: true });
// The caption scrolls inside the carriage, independently of the
// journey. Keep the chosen app at hand when that window gets shorter.
const next = document.querySelector('#studio .apps-nav [data-step="1"]');
const carriage = next?.closest('.words');
let width = innerWidth;
let inView = false;
function remember() {
  if (!next || width !== innerWidth) return;
  const frame = carriage.getBoundingClientRect();
  const r = next.getBoundingClientRect();
  inView = r.top + r.height / 2 > frame.top && r.bottom - r.height / 2 < frame.bottom;
}
function reveal(control) {
  if (!control) return;
  const words = control.closest('.words');
  const frame = words.getBoundingClientRect();
  const group = control.closest('.apps').getBoundingClientRect();
  const r = group.height + 16 <= frame.height ? group : control.getBoundingClientRect();
  // Give the controls a full line of air below when the carriage allows it.
  const edge = Math.min(16, Math.max(0, (frame.height - r.height) / 2));
  if (r.bottom > frame.bottom - edge) words.scrollTop += r.bottom - frame.bottom + edge;
  else if (r.top < frame.top + edge) words.scrollTop += r.top - frame.top - edge;
}
carriage?.addEventListener('scroll', remember, { passive: true });
addEventListener('resize', () => {
  if (!html.classList.contains('ready') || !size()) return;
  if (pinned === null && width !== innerWidth && now >= 0) {
    width = innerWidth;
    scrollTo({ top: spot(now), behavior: 'instant' });
    if (carriage && page.words[now] === carriage && inView) reveal(readingApp(false, carriage) || next);
  }
  step(0.001);
  remember();
  draw();
});

/* for the cameras that check the page */
const world = (window.world = {
  look,
  stage,
  page,
  tunnel,
  places,
  place,
  get at() {
    return places[now];
  },
  lamp: (on) => page.lamp(on),
  // go to another place
  go(u, n = 40) {
    pinned = clamp(u, 0, LAST);
    scrollTo({ top: spot(u), behavior: 'instant' });
    was = null;
    this.run(n);
  },
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
  },
});
window.photograph = (u, warm = 40) => world.go(u, Math.min(warm, 60));
// The view through a window has a separate camera for each side of the glass.
const warmed = (p) =>
  Promise.all(
    [
      [p.scene, p.cam],
      [p.land?.scene, p.land?.camera],
      [p.room?.scene, p.room?.camera],
      [p.water?.scene, p.land?.camera],
      [p.near, p.camera],
    ]
      .filter(([s, c]) => s?.isScene && c?.isCamera)
      .map(([s, c]) => look.warm(s, c)),
  );
/* nobody scrolls yet: couple the other carriages. A weak phone gets them one by one, on the way */
async function couple() {
  // The driver makes the programs of one carriage while the next one is built
  const jobs = [];
  for (let i = 0; i <= LAST; i++) {
    if (places[i]) continue;
    jobs.push(warmed(place(i)));
    await new Promise((next) => requestAnimationFrame(next));
  }
  let done = 0;
  await Promise.all(jobs.map((job) => job.then(() => window.loading.to(++done / (jobs.length + 1)))));
}
async function go() {
  if (!size()) return addEventListener('resize', go, { once: true });
  // Keep the windows and their links in normal reading order while the
  // shaders warm up. A reader may already be in the dining car.
  const nearest = page.stops.findIndex((s) => s.getBoundingClientRect().bottom > innerHeight / 3);
  const startAt = place(clamp(Math.round(pinned ?? nearest), 0, LAST));
  await warmed(startAt);
  const restore = bookmark();
  if (window.loading?.on && pinned === null && !frozen && !lowPower) window.loading.wait(couple());
  html.classList.add('js', 'ready');
  size();
  if (pinned !== null) scrollTo({ top: spot(pinned), behavior: 'instant' });
  restore((i, _, control) => {
    scrollTo({ top: spot(i), behavior: 'instant' });
    reveal(control);
  });
  width = innerWidth;
  remember();
  step(0.001);
  if (pinned !== null || frozen || reduce.matches) for (let k = 0; k < 40; k++) step(0.05);
  draw();
  start();
  document.title += ' ready';
}
await go();
