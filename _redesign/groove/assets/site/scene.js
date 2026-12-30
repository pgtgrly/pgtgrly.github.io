/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A record, and everything down in its groove. This file runs it: what is made when, what turns, what is drawn, and what a tap does.
import { gpu } from './gpu.js';
import { painted } from './surface.js';
import { apps } from './apps.js';
import { Crate } from './crate.js';
import { Crew } from './crew.js';
import { levels, PACE, press, TRACKS, TURN, walls } from './cut.js';
import { Hands } from './hands.js';
import { Motes } from './motes.js';
import { Pace } from './pace.js';
import { Page, talks } from './page.js';
import { clamp, ease, mix, plan as ridePlan, stretch } from './ride.js';
import { Sights } from './sights.js';
import { FINE, LONG, STRETCHES } from './sizes.js';
import { Sleeve } from './sleeve.js';
import { Stand } from './stand.js';
import { Tape } from './tape.js';

const Q = new URLSearchParams(location.search),
  PINNED = Q.has('u') || Q.has('still'),
  CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { abs, exp, floor, hypot, max, min, PI, sin } = Math,
  TAU = PI * 2,
  FULL = TAU / TURN; // how fast the record turns, a second
const $ = (q) => document.querySelector(q),
  canvas = $('.screen'),
  page = document.documentElement;
const toward = (now, goal, rate, dt) => now + (goal - now) * (1 - exp(-rate * dt));

const m = gpu(canvas, PINNED),
  ride = ridePlan(max(1, min(4, talks.length))),
  sights = new Sights(m, canvas, ride),
  pace = new Pace(m.weak && !PINNED),
  tape = new Tape();
// turn: how far the record has gone round. motor: how fast it drives, 1 is right.
const s = {
  time: 0,
  turn: 0,
  motor: 0,

  speed: 1,
  y: scrollY,
  awake: 0,
  rush: 0, // how fast the page goes by, for the eye
  now: null,
  view: null,
  room: false,
};
const play = (name, more = {}) =>
  tape.play(name, { ...more, gain: (more.gain ?? 1) * (s.now?.inRoom ? 1 : 0) });
let paper = null, // the page, measured
  stand = null,
  motes = null,
  card = null;
const crew = new Crew({ calm: CALM, play, sparks: (kind, at) => CALM || motes?.throw(kind, at) }),
  crate = new Crate(CALM, play);
const hasTiles = () => !!apps.app?.spell?.length;

// ---- making things
// where the middle of the groove is at a place, for the camera
const bends = [];
function middle(at) {
  const { j, loud } = stretch(ride, at),
    wall = bends[ride.list[j].track - 1];
  if (!wall) return 0;
  const k = (((at + sights.run[j]) % LONG) + LONG) % LONG,
    n = LONG * FINE,
    i = floor(k * FINE),
    a = wall[i * 4],
    b = wall[((i + 1) % n) * 4];
  return (a + (b - a) * (k * FINE - i)) * ride.list[j].bend * loud;
}
async function cutAll() {
  for (let track = 1; track < TRACKS; track++) {
    if (!ride.list.some((a) => a.track === track)) continue;
    const sides = await press(track),
      all = levels(await walls(sides));
    tape.add(track, sides);
    bends[track - 1] = all[6];
    sights.bakery.wall(sights.T.uWave, track - 1, all);
    if (s.now && !s.now.inRoom && s.now.fall > 0.6) wake(160);
  }
}
function build() {
  stand = new Stand(m, sights.bakery);
  motes = new Motes(m);
  card = new Sleeve(m);
}
const lay = () => card.lay({ ...sights.T, uWords: [...sights.wide, 0.5, 0.42] }, sights.rows);

// ---- one moment
function step(dt) {
  s.time += dt;
  const lazy = !PINNED && !CALM,
    before = s.y;
  s.y = lazy ? toward(s.y, scrollY, 11, dt) : scrollY;
  if (abs(s.y - scrollY) < 0.3) s.y = scrollY;
  const now = (s.now = paper.at(s.y, CALM)),
    moved = (s.y - before) / innerHeight,
    deck = now.inRoom || now.fall < 0.9,
    drives = !CALM && (tape.on || now.stop > 4);
  s.motor = toward(
    s.motor,
    drives ? s.speed * (now.inRoom ? crew.brake(s.turn) : 1) : 0,
    now.inRoom && s.motor > 0.5 ? 30 : 3.2,
    dt,
  );

  // the record: its motor and the scroll
  const sway =
      CALM || deck === false
        ? 0
        : 0.05 *
          sin(s.time * 0.6) *
          (1 - ease(0, 0.1, now.fall)) *
          (now.inRoom ? 0 : 1) *
          (1 - clamp(s.motor)),
    was = s.turn + (s.sway ?? 0);
  s.turn += dt * FULL * s.motor;
  if (!now.inRoom) s.turn += moved * 2.6 * (1 - ease(0.6, 0.9, now.fall));
  if (dt) s.rush = toward(s.rush, clamp(abs(moved) / dt / 0.5), 7, dt);
  s.sway = sway;
  // the walls go by under the needle by themselves too, but never those with the name on them
  const drift = CALM ? 0 : (tape.on ? 0 : 1.5) + s.motor * PACE;
  if (!deck) for (let j = 1; j < STRETCHES; j++) sights.run[j] = (sights.run[j] + dt * drift) % (LONG * 64);
  crew.near = now.inRoom ? 1 : 0;
  if (crate.moving) crate.step(dt);
  if (now.inRoom) {
    crew.step(dt, s.turn);
    motes?.step(dt);
  }
  if (now.talk !== s.talk) {
    s.talk = now.talk;
    talks.forEach((li, i) => li.classList.toggle('on', i === s.talk));
  }
  $('.speeds').hidden = !tape.on;
  if (dt || (CALM && tape.on)) listen(dt || 1 / 60, CALM ? s.speed : (s.turn + sway - was) / dt / FULL);
}
// what is under the needle, and how fast it goes by
function listen(dt, round_) {
  if (!tape.on) return;
  const { now } = s,
    air = s.view?.air,
    at = now.along + (air?.needle ?? 0),
    { j, loud } = stretch(ride, at),
    down = now.inRoom ? 0 : ease(0.86, 0.99, now.fall),
    place = (at + sights.run[j]) / PACE,
    goes = clamp((place - (s.place ?? place)) / dt, -7, 7),
    same = s.under === j && down > 0;
  s.place = place;
  s.under = j;
  s.goes = same ? toward(s.goes ?? 0, goes, 28, dt) : 0;
  s.round = toward(s.round ?? 0, clamp(round_, -7, 7), 28, dt);
  if (CALM) s.goes = s.round = s.speed;
  const off = now.inRoom ? crew.lifted : 0;
  // in the last groove there is only the end of it to hear, once a turn
  const rounds = floor(s.turn / TAU);
  if (rounds !== s.rounds && now.room > 1.6) tape.play('patch', { gain: 0.7 });
  s.rounds = rounds;
  tape.turn(
    [
      {
        track: 0,
        at: (s.turn / TAU) * TURN,
        speed: s.round,
        gain:
          (1 - down) *
          (now.inRoom ? 0.62 : 0.85) *
          (1 - 0.5 * now.cover) *
          (1 - off) *
          (1 - ease(1.3, 1.9, now.room)),
      },
      { track: ride.list[j].track, at: place, speed: s.goes, gain: down * loud },
    ],
    { dust: (0.6 + 1.1 * down) * (1 - off), near: down },
  );
}
function draw() {
  const { now, time } = s,
    tall = sights.tall,
    veils = paper.veils(now);
  if (now.inRoom && s.room) {
    s.view = stand.aim(now.room, tall);
    stand.draw(sights.film.raw, sights.T, s.view, {
      turn: s.turn,
      crew: crew.uniforms(s.turn, hasTiles(), now.room),
      crate: crate.uniforms(),
    });
    motes.draw(sights.film.raw, s.view);
    sights.show({ time: CALM ? 0 : time, veils, soft: true });
  } else {
    s.view = sights.aim({ fall: now.fall, s: now.along, at: middle });
    sights.ride_(s.view, { turn: (s.turn + (s.sway ?? 0)) % TAU, rush: s.rush });
    sights.show({ time: CALM ? 0 : time, veils, soft: now.fall < 0.85, edge: mix(0.75, 0.5, now.fall) });
  }
}

// ---- the hand
// where a place on the deck is on the screen
function screen([x, y, z]) {
  const { eye, look, lens } = s.view,
    d = [x - eye[0], y - eye[1], z - eye[2]],
    [a, b, c] = [0, 3, 6].map((i) => look[i] * d[0] + look[i + 1] * d[1] + look[i + 2] * d[2]),
    k = innerHeight / 2 / (c * lens);
  return [innerWidth / 2 + a * k, innerHeight / 2 - b * k, k];
}
const near = (x, y, at, mm) => {
  const [a, b, k] = screen(at);
  return hypot(x - a, y - b) < max(26, mm * k);
};
const things = {
  bomb: () => crew.bomb && hasTiles() && [[-96, 0, 26], 27],
  dog: () => [crew.dogPlace, 24],
  robot: () => [[crew.place.x, crew.place.y, 16], 30],
  crate: () => [[404, -170, 20], 86],
};
const under = (x, y) =>
  s.now?.inRoom && s.room
    ? Object.keys(things).find((k) => things[k]() && near(x, y, ...things[k]()))
    : undefined;
const hands = new Hands(canvas, {
  tap(x, y) {
    wake(3000);
    const what = under(x, y);
    if (what === 'bomb') light();
    else if (what === 'crate') apps.next();
    else if (what) crew.touch(what);
  },
});
function light() {
  if (hasTiles() && crew.light()) {
    if (CALM) crew.finish(s.turn);
    wake(16000);
  }
}
$('.fire')?.addEventListener('click', light);
addEventListener('click', () => wake(1500)); // it may have turned the sound on
for (const b of document.querySelectorAll('[data-speed]'))
  b.addEventListener('click', () => {
    s.speed = +b.dataset.speed;
    for (const o of document.querySelectorAll('[data-speed]'))
      o.setAttribute('aria-pressed', String(o === b));
    wake(1500);
  });
apps.onFrame(({ app }) => {
  if (!hasTiles()) crew.fuse = -1;
  if (app) crate.go(app, s.room ? (c, x, y) => stand.reprint(c, x, y) : null);
  wake(1250);
});

// One outstanding frame at most. A still page idles until the next
// tap or scroll. The audio thread keeps the sound going on its own.
let frameId = 0;
function ask() {
  if (!frameId && !document.hidden && !PINNED && paper) frameId = requestAnimationFrame(frame);
}
function wake(ms = 0) {
  if (!CALM) s.awake = max(s.awake, performance.now() + ms);
  ask();
}
const rests = () => CALM || (!tape.on && pace.most < 0.8);
function measure() {
  if (!innerWidth || !innerHeight) return;
  sights.film.scale = PINNED ? 1 : pace.scale;
  sights.film.size();
  paper.measure();
}
let last = 0,
  sharp = false;
function frame(t) {
  frameId = 0;
  if (document.hidden || !innerWidth || !innerHeight) return (last = 0);
  // Behind the loader nobody sees it, and the other sides are being cut
  if (window.loading?.busy) {
    ask();
    return (last = 0);
  }
  const moving = t < s.awake || abs(scrollY - s.y) > 0.3 || crate.moving || !rests();
  if (!moving) {
    last = 0;
    sharp = true;
    if (pace.rest()) measure();
    step(0);
    return draw();
  }
  ask();
  const gap = last ? t - last : 16;
  if (sharp && rests() && pace.move()) measure();
  sharp = false;
  if (last && !m.weak && pace.frame(gap, t)) measure();
  if (last && m.weak && pace.frame(min(gap, 400), t)) measure();
  last = t;
  step(min(gap / 1000, 0.05));
  draw();
}
async function start() {
  await m.ready();
  sights.first();
  sights.film.scale = PINNED ? 1 : pace.scale;
  sights.film.size();
  paper = new Page(ride);
  if (Q.has('u')) scrollTo({ top: +Q.get('u') * innerHeight, behavior: 'instant' });
  s.y = scrollY;
  step(0);
  draw();
  page.classList.add('lit');
  addEventListener('resize', () => {
    measure();
    card?.cancel();
    clearTimeout(s.later);
    s.later = setTimeout(() => s.pressed && lay(), 250);
    wake(400);
  });
  addEventListener('scroll', () => wake(700), { passive: true });
  document.fonts?.ready.then(() => {
    paper.measure();
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frameId);
    frameId = last = 0;
    clearTimeout(s.later);
    if (document.hidden) card?.cancel();
    else {
      if (s.pressed) lay();
      wake();
    }
  });
  wake();
  // everything else is made while the record can be seen already
  await painted();
  sights.descend();
  build();
  await m.ready();
  sights.deep = true;
  stand.paint(crate);
  s.room = true;
  wake(500);
  await cutAll();
  s.pressed = true;
  await lay();
  window.world = {
    s,
    m,
    sights,
    paper,
    ride,
    crew,
    crate,
    stand,
    tape,
    hands,
    pace,
    run,
    draw,
    step,
    middle,
    light,
    apps,
  };
  document.title += ' ready';
}
const run = (n, dt = 0.05) => {
  for (let i = 0; i < n; i++) step(dt);
  draw();
};
window.photograph = (u, warm = 30) => {
  scrollTo({ top: u * innerHeight, behavior: 'instant' });
  run(warm);
};
const all = start();
window.loading?.wait(all); // all tracks are cut before the page opens
await all;
