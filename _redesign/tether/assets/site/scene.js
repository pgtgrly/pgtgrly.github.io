/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A painted film of a robot and his dog. The scroll sets the camera and the clock.
import { Painter } from './paint/brush.js';
import { prepared } from './linking.js';
import words, { speller, tiles, list } from './speller.js';
import { apps } from './apps.js';
import { buildWorld } from './levels/index.js';
import { Film } from './film.js';
import { Stage } from './stage.js';
import { Picture } from './picture.js';
import { Game } from './game.js';
import { Page } from './page.js';
import { readMark } from './paint/mark.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const NARROW = 700; // pixels: up to here it is the phone's picture
const SHARP = { wide: 1.5, slim: 2 }; // how many pixels are painted for one of the window's, at most
const LONGEST = 0.1; // seconds one picture may take in the film's time
const AGAIN = 350; // milliseconds without a change of size before the picture is painted anew
const SLOW = 1 / 38; // seconds a picture: slower than this and it is made of fewer pixels
const FEWEST = 0.7;
const LOWER = 0.2; // of the window's height: how much lower the camera may look to clear the words
const CLOUD = 0.08; // how far the cloud goes on above them
const PACE = [2500, 40000]; // brush strokes for one picture, at least and at most
const AT_ONCE = 9; // seconds: after so long everything has arrived where it was going
const WARM = 2; // seconds of acting before a photograph

const root = document.documentElement;
const canvas = document.querySelector('.world');
const query = new URLSearchParams(location.search);
const pinned = query.has('u');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
const page = new Page();
const sound = new Sound(plan);
const film = new Film(canvas);
const painter = new Painter(film.gl);
const [mark] = await Promise.all([readMark(), prepared(film.gl)]);
const count = {
  talks: document.querySelectorAll('.talks li').length,
  posts: Number(document.querySelector('[data-posts]')?.dataset.posts) || 1,
  links: document.querySelectorAll('.links li').length,
};

let game;
let stage;
let picture;
let shape = 1;
let slim = null;
let sharp = 1;
let pace = 9000;
/* ---- the size of things ---- */

function build() {
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  const was = slim;
  slim = w <= NARROW;
  shape = w / h;
  sharp = Math.min(devicePixelRatio, SHARP[slim ? 'slim' : 'wide'], Math.sqrt(2.55e6 / (w * h)));
  film.size(Math.round(w * sharp), Math.round(h * sharp));
  const made = buildWorld({ name: words.name, ...count, tiles, apps: list.length > 0 }, slim, shape);
  if (was === slim) {
    // the same world in another window: only what the camera shows is new
    game.shows = game.film.shows = made.shows;
  } else {
    const at = game?.film.t ?? 0;
    game = new Game(made);
    game.film.t = at;
  }
  picture?.drop();
  stage?.drop();
  const scale = Math.min(116, (h * sharp) / made.shows[0].home.tall);
  stage = new Stage(painter, { shows: made.shows, stops: made.stops, scale, shape, slim, mark });
  picture = new Picture(film, stage, game.world, scale);
  if (apps.app) picture.show(apps.app);
  picture.blank = !tiles.length || picture.app?.now !== speller;
  settle();
}

/** The page has its shape: look a little lower where the words would lie on what the two are doing. */
function settle() {
  page.measure();
  game.film.shows.forEach(({ home }, i) => {
    if (home.foot === undefined) return;
    home.was ??= home.y;
    const ground = 0.5 + (home.was - home.foot) / home.tall;
    home.y = home.was - Math.max(0, Math.min(LOWER, ground - page.above(i) + CLOUD)) * home.tall;
  });
}

/** The two say hello when tapped. */
function hit(px, py) {
  const cam = picture.cam;
  if (!cam) return null;
  const one = canvas.clientWidth / cam.wide;
  const [x, y] = [cam.x + (px - canvas.clientWidth / 2) / one, cam.y - (py - canvas.clientHeight / 2) / one];
  const { robot, dog } = game.pair;
  const who = [dog, robot].find((b) => Math.abs(b.x - x) < 0.6 && y > b.y - 0.2 && y < b.y + 1.15);
  if (!who) return null;
  const name = who === robot ? 'robot' : 'dog';
  if (name === 'robot') picture.botch.waves = 1.3;
  else picture.fetch.barks = 0.5;
  sound.play(name === 'robot' ? 'hello' : 'bark', { gain: 0.6 });
  if (calm) wakeUp();
}

/* ---- one picture ---- */

let u = 0;
function advance(dt) {
  u = page.u;
  hush();
  game.step(dt, u);
  picture.news(game.news);
  tell(game.news);
  if (game.spliced) film.tear = 1;
  film.tear = Math.max(0, film.tear - dt * 7);
  picture.step(dt, { happy: game.glad > 0, rests: game.rests });
}

/** While another app is shown its neighbour's letters and bomb are left alone. */
function hush() {
  picture.blank = !tiles.length || picture.app?.now !== speller;
  const { film: tape, shows } = game;
  const i = Math.floor(u);
  const from = shows[i].stop === shows[i - 1]?.stop ? tape.span(i)[0] : null;
  tape.wait = picture.blank && from !== null && tape.t <= from + 0.1 ? from : null;
}

function draw(dt) {
  const cam = (picture.cam = game.view(u, dt));
  picture.banks = query.has('bare') ? [] : page.banks(film.w / canvas.clientWidth);
  picture.draw(cam, u, dt);
  page.name(cam, u, places());
  sound.mood(Math.round(u));
}

/** Where the things are that have names on the page. */
function places() {
  const out = {};
  const { world } = game;
  for (const { stop } of game.shows) {
    (stop.bells ?? []).forEach(
      (b, i) => (out[`bell${i}`] = { at: [b.at[0], b.at[1] - 0.85], swing: picture.swings[i].a * -9 }),
    );
    if (stop.bomb) {
      const bomb = world.broken.find((b) => b.id === 'bomb');
      out.bomb = {
        wind: picture.blank,
        at: [stop.bomb[0], stop.bomb[1] - 0.3],
        on: bomb.mended && !bomb.burning,
      };
    }
  }
  return out;
}

const NOISES = {
  picked: 'pick',
  mended: 'mend',
  placed: 'block',
  dug: 'dig',
  lift: 'lift',
  bang: 'bang',
  fell: 'fall',
  back: 'land',
  swap: 'swap',
  mending: 'tape',
};
function tell(news) {
  for (const n of news) {
    if (picture.blank && n.what === 'bang') continue;
    const pan = Math.max(
      -1,
      Math.min(1, ((n.at[0] - (picture.cam?.x ?? 0)) / (picture.cam?.wide ?? 20)) * 2),
    );
    if (n.what === 'bell')
      sound.play('bell', { pan, pitch: game.world.bells.findIndex((b) => b.id === n.id) });
    else sound.play(NOISES[n.what], { pan });
  }
  const { botch, fetch } = picture;
  for (const [a, name] of [
    [botch, 'step'],
    [fetch, 'paw'],
  ]) {
    const beat = Math.floor(a.cycle * 2);
    if (a.b.ground && a.beat !== undefined && beat !== a.beat) sound.play(name, { gain: 0.5 });
    a.beat = beat;
  }
}

/* ---- the clock ---- */

let last = 0;
let slow = 0;
let running = false;
function tick(now) {
  if (document.hidden) {
    running = false;
    return;
  }
  const real = (now - last) / 1000;
  last = now;
  const dt = Math.min(LONGEST, Math.max(0.001, real));
  game.tape.record(Infinity, 5);
  stage.near(page.u);
  const painting = stage.work(pace);
  pace = Math.max(PACE[0], Math.min(PACE[1], pace * (real > 0.034 ? 0.8 : 1.15)));
  measure(real, painting);
  const rests = calm;
  if (rests) still();
  else advance(dt);
  draw(rests ? AT_ONCE : dt);
  if (!root.classList.contains('lit') && stage.shown(u)) {
    root.classList.add('lit');
    settle();
  }
  if (rests && !painting && game.tape.done) running = false;
  else requestAnimationFrame(tick);
}

/** Fewer pixels when the machine cannot keep up. */
function measure(real, painting) {
  if (painting || real > 0.25) return;
  slow += (real > SLOW ? 1 : -1) * real;
  slow = Math.max(-1, slow);
  if (slow < 1.2 || sharp <= FEWEST) return;
  slow = 0;
  sharp = Math.max(FEWEST, sharp * 0.8);
  film.size(Math.round(canvas.clientWidth * sharp), Math.round(canvas.clientHeight * sharp));
}

function wakeUp() {
  if (running || pinned) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(tick);
}

/** For whoever wants no motion: one finished picture for every stop. */
function still() {
  const i = Math.round(page.u);
  if (u === i && still.of === game.tape.long) return;
  still.of = game.tape.long;
  u = i;
  pose(i);
}

/** Bring everything to the moment that goes with a place on the page. */
function pose(at) {
  const t = Math.min(game.film.moment(at) || 0, game.tape.long);
  hush();
  for (let s = Math.max(0, t - WARM); s <= t; s += 1 / 30) {
    game.world.take(game.tape.at(s));
    picture.step(1 / 30, { happy: false, rests: game.rests && s > game.film.span(game.shows.length - 1)[0] });
  }
  game.film.t = t;
  game.film.x = null;
  film.flash = film.tear = 0;
}

/* ---- the way in ---- */

build();
canvas.addEventListener('click', (e) => hit(e.clientX, e.clientY));
/** The film of the bomb, from its beginning. */
let lit = false; // somebody has asked for it
function rewind() {
  lit = true;
  const i = page.stops.findIndex((s) => s.dataset.stop === 'apps');
  game.film.t = game.film.last = Math.min(game.film.span(i)[0], game.tape.long);
  film.tear = 1;
}
document.querySelector('.fuse')?.addEventListener('click', () => {
  if (picture.blank) {
    picture.wind(calm);
    sound.play('haul');
    if (calm) wakeUp();
    return;
  }
  rewind();
  sound.play('fuse');
  if (calm) {
    picture.fizz.joy = 2;
    wakeUp();
  }
});
document.querySelector('.links')?.addEventListener('click', (e) => ring(e.target.closest('[data-pin]')));
function ring(el) {
  const i = Number(el?.dataset.pin.replace('bell', ''));
  if (!el || !picture.swings[i] || Math.abs(picture.swings[i].v) > 1) return;
  picture.swings[i].v += 4;
  sound.play('bell', { pitch: i, gain: 0.7 });
}
apps.onFrame(({ app, was, d }) => {
  picture.show(app, was, d);
  if (!calm && tiles.length && was === speller) rewind();
  if (app === speller) lit = false;
  hush();
  sound.play('haul');
  if (calm || pinned) picture.app.k = 1;
  if (calm) {
    still.of = -1;
    wakeUp();
  }
});

let later = 0;
let size = [canvas.clientWidth, canvas.clientHeight];
addEventListener('resize', () => {
  const at = page.u;
  settle();
  page.go(at); // a window of another size shows the same place
  const now = [canvas.clientWidth, canvas.clientHeight];
  if (now[0] === size[0] && now[1] === size[1]) return;
  size = now;
  shape = now[0] / now[1];
  clearTimeout(later);
  later = setTimeout(() => {
    build();
    wakeUp();
  }, AGAIN);
});
new ResizeObserver(() => settle()).observe(document.body);
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('js', 'lit');
  root.classList.add('flat');
  running = false;
});

if (query.has('look'))
  window.tether = {
    get game() {
      return game;
    },
    page,
    film,
    stage: () => stage,
    picture: () => picture,
  };
if (pinned) {
  canvas.style.transition = 'none';
  root.classList.add('lit');
  game.tape.record(Infinity);
  window.photograph = (at, steps = 0) => {
    settle();
    page.go(at);
    u = page.u;
    stage.finish(at);
    if (picture.app) stage.app(picture.app.now);
    stage.finish(at);
    if (!lit) pose(at);
    for (let i = 0; i < steps; i++) advance(1 / 30);
    draw(AT_ONCE);
    film.gl.finish();
    return [film.area.toFixed(1), film.calls];
  };
  window.world = {
    run: (n) => {
      for (let i = 0; i < n; i++) advance(1 / 30);
      stage.finish(u);
      draw(Math.min(0.9, n / 30));
    },
    game,
    picture,
    film,
    stage: () => stage,
  };
  photograph(Number(query.get('u')) || 0, Number(query.get('warm')) || 0);
  if (query.has('bare')) root.classList.add('bare');
  document.title += ' ready';
} else {
  if (calm) addEventListener('scroll', wakeUp, { passive: true });
  document.addEventListener('visibilitychange', wakeUp);
  wakeUp();
}
