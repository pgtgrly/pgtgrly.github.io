/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: a pinball machine that somebody built about one person. Scrolling takes the ball for a ride.
import { apps } from './apps.js';
import { sampleLimit, painted } from './surface.js';
import { bookmark, readingApp } from './reader.js';
import { away, pose, stand } from './camera.js';
import { Controls } from './controls.js';
import { gpu } from './gpu.js';
import { look } from './look.js';
import { Loop } from './loop.js';
import { Machine } from './machine.js';
import { hooks } from './photograph.js';
import { Ride } from './ride.js';
import { SHORT, Signs } from './signs.js';
import { Sound } from './sound/sound.js';
import { TALL, WIDE } from './stops.js';
import { clamp, mix } from './sums.js';
import { ramps } from './table.js';
import { tapes } from './tapes.js';
import { plan as tune } from './tune.js';
import { list, spelling } from './words.js';

const root = document.documentElement;
const canvas = document.querySelector('#table');
const asked = new URLSearchParams(location.search);
const pinned = asked.has('u') || asked.has('still');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const sound = new Sound(tune);
const play = (name, o) => sound.play(name, o);
const EXPOSE = 1.25;

const lifetime = new AbortController();
const { signal } = lifetime;
const plain = () => {
  if (signal.aborted) return;
  const restore = bookmark();
  lifetime.abort();
  canvas.hidden = true;
  root.classList.remove('lit', 'lying', 'spells');
  root.classList.add('plain');
  for (const el of document.querySelectorAll('.card,[data-first],.card .inner,[data-first] .inner')) {
    el.classList.remove('long', 'away');
    el.removeAttribute('style');
  }
  const first = document.querySelector('[data-first]');
  if (first) first.className = 'wood';
  delete window.world;
  delete window.photograph;
  restore();
};
canvas.addEventListener(
  'webglcontextlost',
  (e) => {
    e.preventDefault();
    plain();
  },
  { once: true },
);

// each talk goes with the ramp that has its city; what has none takes the next one
function cities() {
  const names = [];
  const talks = [...document.querySelectorAll('[data-place]')].map((el) => {
    const { place } = el.dataset;
    if (!names.includes(place) && names.length < ramps.length) names.push(place);
    return { el, place };
  });
  talks.forEach((t, i) => (t.ramp = names.includes(t.place) ? names.indexOf(t.place) : i % ramps.length));
  return { talks, names: ramps.map((_, i) => names[i] ?? names[i % (names.length || 1)] ?? '') };
}

// what is on the page, and how it is laid out: once, for a lying window or a standing one
function read() {
  const wide = innerWidth > innerHeight * 0.9;
  // his first words are printed on the wood beside the name. A tall window has no room there, so they hang on a sign like all the others
  const first = document.querySelector('[data-first]');
  const printed = wide && innerHeight >= SHORT;
  const stops = [...document.querySelectorAll('.stop')];
  return {
    wide,
    printed,
    wood: printed,
    first,
    stops,
    cards: stops.map((s) => s.querySelector('.card')),
    posts: [...document.querySelectorAll('[data-post]')],
    ...cities(),
    plan: wide ? WIDE : TALL,
    shape: wide ? 1.6 : 0.462,
    sides: Math.min(6, Math.max(3, list.length)),
  };
}

// When a phone turns, the type hangs on a sign over the left side of
// the table. Slide the view of the neon into the space beside it and
// widen the lens only as far as needed to see both ends of the name.
function beside() {
  const first = WIDE[0];
  const width = innerWidth,
    height = innerHeight;
  const sign = Math.min(
    0.54,
    (first.sign.wide * clamp(Math.min(width / 1280, height / 800), 1, 1.7)) / width,
  );
  const free = width * (1 - sign - 0.09);
  const letters = 1.07 * Math.min(height, width / 1.6);
  const scale = Math.max(1, letters / free);
  const tall = (360 / Math.PI) * Math.atan(Math.tan((first.tall * Math.PI) / 360) * scale);
  const shift = [sign + 0.015 + (0.1 * letters) / (width * scale), 0.09];
  return [{ ...first, tall, shift }, ...WIDE.slice(1)];
}

// the table with everything on it, and one step of time for all of it
class Night {
  constructor(g, page, scene) {
    this.page = page;
    const { wide, printed, stops, cards, plan, talks, posts, first } = page;
    this.scene = scene;
    root.classList.add('lit');
    root.classList.toggle('lying', wide);
    if (!printed) {
      first.className = 'card';
      cards[0] = first;
    }
    this.ride = new Ride(stops);
    this.signs = new Signs(g.gl, cards, !wide);
    this.tapes = tapes(printed && first, wide);
    this.machine = new Machine({
      scene: this.scene,
      plan,
      play,
      talks,
      posts: posts.length,
      words: (app) => {
        const { before, after } = spelling(app);
        return [before, after];
      },
    });
    this.view = null;
    this.mood = -1;
  }
  measure() {
    const { page, signs, ride } = this;
    const wide = innerWidth > innerHeight * 0.9;
    const printed = page.wood && wide && innerHeight >= SHORT;
    if (wide !== page.wide || printed !== page.printed) {
      const plan = wide ? WIDE : TALL;
      const { first } = page;
      Object.assign(page, { plan, wide, printed, shape: wide ? 1.6 : 0.462 });
      this.machine.plan = plan;
      root.classList.toggle('lying', wide);
      first.className = printed ? 'wood' : 'card';
      first.removeAttribute('style');
      const inner = first.querySelector('.inner');
      inner.removeAttribute('style');
      page.cards[0] = printed ? null : first;
      Object.assign(signs.signs[0], { card: page.cards[0], inner, clear: undefined, pixels: undefined });
      signs.tall = !wide;
      this.tapes = tapes(printed && first, wide);
    }
    if (wide && !printed) page.plan = this.machine.plan = beside();
    const { plan, shape, stops } = page;
    signs.fit(
      plan.map((p) => stand(p, shape)),
      plan.map((p, i) => (i || !printed ? p.sign : null)),
    );
    for (const s of signs.signs) stops[s.i].style.setProperty('--more', (s.on ? s.over * 1.48 : 0) + 'px');
    ride.measure();
  }
  place(way, control) {
    const { ride, signs } = this;
    const i = ride.index(way);
    if (control) way = 2 * i + signs.reading(i, control, clamp(way - 2 * i));
    scrollTo({ top: ride.offset(way), behavior: 'instant' });
    ride.way = ride.wanted();
    signs.read(ride.way);
  }
  // held: the ride stays where it is
  move(dt, held = false) {
    const { machine, ride, signs, page } = this;
    if (!held) ride.tick(dt);
    signs.tick(ride, held ? ride.way : ride.wanted());
    machine.tick(dt, ride);
    const mood = Math.min(5, Math.round(ride.way / 2 - 0.25));
    if (mood !== this.mood) sound.mood((this.mood = mood));
    page.talks.forEach((t, i) => t.el.classList.toggle('now', machine.stop === 2 && i === machine.reading));
    page.posts.forEach((el, i) => el.classList.toggle('now', machine.stop === 3 && i === machine.reading));
  }
  draw(whole = false) {
    const { scene, ride, signs, machine, page } = this;
    const { ball } = scene.state;
    const p = pose(page.plan, ride.stop, ride.road, ball);
    const { view } = stand(p, page.shape, machine.pair.shaken.at * 0.6);
    const focus = mix(away(view, p.at), away(view, ball.slice(0, 3)), p.close);
    this.view = view;
    signs.lay(view);
    this.tapes.lay(view, ride.way);
    this.controls.look(view);
    scene.draw(
      view,
      { focus, strength: p.strength, expose: EXPOSE, time: machine.show.time },
      { whole, signs },
    );
  }
  // so many seconds at once, for a picture without movement
  run(secs) {
    for (let t = 0; t < secs; t += 1 / 30) this.move(1 / 30, true);
  }
}

// the page and the machine tell each other what happens
function join(night, redraw) {
  const { machine, ride, page } = night;
  const turn = () => {
    machine.turn(apps.app, apps.at, page.sides);
    const button = document.querySelector('.strike');
    if (button) button.textContent = spelling(apps.app).after ? 'Hit the bomb' : 'Hit the target';
    root.classList.toggle('spells', spelling(apps.app).after !== '');
  };
  turn();
  const leave = apps.onFrame(() => {
    turn();
    play('click');
    redraw(true);
  });
  signal.addEventListener('abort', leave, { once: true });
  page.talks.forEach((t, i) => {
    t.el.addEventListener('focusin', () => (machine.chosen = i), { signal });
    t.el.addEventListener('focusout', () => (machine.chosen = -1), { signal });
  });
  // Tab through the real links in source order. An off-screen item can
  // belong to the same stop as the last one, on a longer inscription.
  addEventListener(
    'focusin',
    (e) => {
      if (!e.target.matches(':focus-visible')) return;
      const i = page.stops.indexOf(e.target.closest('.stop'));
      if (i < 0) return;
      const prior = ride.wanted() - 2 * i;
      const stay = prior >= 0 && prior <= 1 ? prior : 0;
      night.place(2 * i + stay, e.target);
      if (prior < 0 || prior > 1) redraw();
    },
    { signal },
  );
}

async function start() {
  await painted();
  const g = gpu(canvas, pinned);
  if (!g) return plain();
  const page = read();
  await document.fonts.load('40px Chango');
  await new Promise((done) => setTimeout(done)); // the page shows its words before the long work starts
  const { wide, names, sides } = page;
  const table = await look(g, { fine: wide, words: page.wood, cities: names, apps: list, sides });
  if (signal.aborted) return;
  const restore = bookmark();
  const night = new Night(g, page, table);
  const { scene, machine, ride, signs } = night;

  // With motion reduced, roll the text continuously over the same
  // photograph. A long list must never be frozen at its middle item.
  let shown = -1;
  const still = (again) => {
    const way = ride.wanted();
    const i = ride.index(way);
    ride.way = 2 * i + clamp(way - 2 * i);
    if (shown === i && !again) {
      signs.read(way);
      return;
    }
    shown = i;
    night.run(2.5);
    night.draw(true);
  };
  const samples = sampleLimit(g.gl);
  const loop = new Loop({
    gl: g.gl,
    signal,
    best: pinned,
    budget: g.basic ? 520000 : 1650000,
    size: (unit) => {
      const w = Math.max(48, Math.round(innerWidth * unit));
      const h = Math.max(48, Math.round(innerHeight * unit));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      scene.fit(w, h, g.basic ? 0 : samples(pinned ? 4 : 2));
    },
    picture: (dt) => {
      night.move(dt, quiet());
      night.draw();
    },
    rests: () => quiet(),
    rest: () => still(true),
  });
  const quiet = () => calm.matches || loop.tired;
  let next = null,
    refresh = 0;
  const redraw = (switched = false) => {
    if (pinned || !quiet() || signal.aborted) return;
    refresh = Math.max(refresh, switched ? 1 : 2);
    if (next !== null) return;
    next = requestAnimationFrame(() => {
      next = null;
      const quick = refresh === 1;
      refresh = 0;
      if (document.hidden || !quiet()) return;
      if (!quick || shown !== ride.index()) return still(true);
      machine.display();
      night.move(0, true);
      night.draw();
    });
  };
  night.controls = new Controls({ machine, ride, play, redraw, signal });
  join(night, redraw);
  loop.fit();
  night.measure();
  restore((i, _el, control) => night.place(2 * i + (control ? 0.55 : 0), control));
  ride.way = ride.wanted();
  let position = ride.way;
  let width = innerWidth,
    waiting;
  const resize = () => {
    clearTimeout(waiting);
    waiting = setTimeout(() => {
      if (!innerWidth || !innerHeight || signal.aborted) return;
      const i = ride.index(position);
      const control = readingApp(false, page.stops[i]);
      width = innerWidth;
      loop.fit();
      night.measure();
      if (!pinned) {
        night.place(position, control);
        position = ride.way;
        redraw();
      } else night.draw(true);
    }, 105);
  };
  addEventListener('resize', resize, { signal });
  const observer = new ResizeObserver(() => {
    if (signs.signs.some((s) => s.on && s.text !== s.inner.offsetHeight)) resize();
  });
  for (const s of signs.signs) if (s.inner) observer.observe(s.inner);
  observer.observe(page.first.querySelector('.inner'));
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(waiting);
      if (next !== null) cancelAnimationFrame(next);
      observer.disconnect();
    },
    { once: true },
  );

  hooks(g, night);
  if (pinned) {
    window.photograph(Number(asked.get('u') ?? 0));
    document.title += ' ready';
    return;
  }
  const scrolled = () => {
    if (innerWidth !== width) return;
    const way = (position = ride.wanted());
    signs.read(way);
    if (!quiet()) return;
    if (shown !== ride.index(way)) redraw();
    else ride.way = 2 * shown + clamp(way - 2 * shown);
  };
  addEventListener('scroll', scrolled, { passive: true, signal });
  calm.addEventListener('change', loop.wake, { signal });
  if (scrollY < innerHeight * 0.3 && !quiet()) machine.begin();
  loop.wake();
}

start().catch((e) => {
  plain();
  if (pinned) throw e;
  console.error(e);
});
