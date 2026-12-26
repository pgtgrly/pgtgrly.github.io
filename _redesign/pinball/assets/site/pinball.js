/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: a pinball machine that somebody built about one person. Scrolling takes the ball for a ride; a flipper key hands you the game.
import { apps } from './apps.js';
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
import { PLAY, TALL, WIDE } from './stops.js';
import { clamp, mix, near } from './sums.js';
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

const plain = () => {
  canvas.hidden = true;
  root.classList.remove('lit', 'lying');
  root.classList.add('plain');
};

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
  root.classList.add('lit');
  root.classList.toggle('lying', wide);
  // his first words are printed on the wood beside the name. A tall window has no room there, so they hang on a sign like all the others
  const first = document.querySelector('[data-first]');
  const printed = wide && innerHeight >= SHORT;
  if (!printed) first.className = 'card';
  const stops = [...document.querySelectorAll('.stop')];
  return {
    wide,
    printed,
    first,
    stops,
    cards: stops.map((s) => s.querySelector('.card')),
    posts: [...document.querySelectorAll('[data-post]')],
    ...cities(),
    plan: wide ? WIDE : TALL,
    player: wide ? PLAY.wide : PLAY.tall,
    shape: wide ? 1.6 : 0.462,
    sides: Math.max(3, list.length),
  };
}

// the table with everything on it, and one step of time for all of it
class Night {
  constructor(g, page) {
    this.page = page;
    const { wide, printed, names, sides, stops, cards, plan, talks, posts, first } = page;
    this.scene = look(g, { fine: wide, words: wide, cities: names, apps: list, sides });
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
    this.playing = 0; // 0 the page, 1 the game
    this.mood = -1;
  }
  measure() {
    const { plan, shape, stops } = this.page;
    this.signs.fit(
      plan.map((p) => stand(p, shape)),
      plan.map((p, i) => (i || !this.page.printed ? p.sign : null)),
    );
    // a list that is longer than its sign gets a longer stretch of road
    for (const s of this.signs.signs)
      if (s.on && s.over) stops[s.i].style.setProperty('--more', s.over * 1.6 + 'px');
    this.ride.measure();
  }
  // held: the ride stays where it is
  move(dt, held = false) {
    const { machine, ride, signs, page } = this;
    const { game } = machine;
    if (!held) ride.tick(dt);
    const goal = game.playing ? 1 : 0;
    this.playing = near(this.playing, goal, 3.4, dt);
    if (Math.abs(this.playing - goal) < 0.002) this.playing = goal;
    signs.tick(held ? 0 : dt, ride, game.playing);
    machine.tick(dt, ride);
    const mood = game.playing ? 6 : Math.min(5, Math.round(ride.way / 2 - 0.25));
    if (mood !== this.mood) sound.mood((this.mood = mood));
    page.talks.forEach((t, i) => t.el.classList.toggle('now', machine.stop === 2 && i === machine.reading));
    page.posts.forEach((el, i) => el.classList.toggle('now', machine.stop === 3 && i === machine.reading));
  }
  draw(whole = false) {
    const { scene, ride, signs, machine, page, playing } = this;
    const { ball } = scene.state;
    const p = pose(page.plan, ride.stop, ride.road, ball, page.player, playing);
    const { view } = stand(p, page.shape, machine.game.push + machine.pair.shaken.at * 0.6);
    const focus = mix(away(view, p.at), away(view, ball.slice(0, 3)), p.close);
    this.view = view;
    signs.lay(view);
    this.tapes.lay(view, ride.way, playing);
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
  const { machine, ride, controls, page } = night;
  const turn = () => {
    machine.turn(apps.app, apps.at, page.sides);
    root.classList.toggle('spells', spelling(apps.app).after !== '');
  };
  turn();
  apps.on(() => {
    turn();
    play('click');
    redraw();
  });
  page.talks.forEach((t, i) => {
    for (const name of ['pointerenter', 'focusin']) t.el.addEventListener(name, () => (machine.chosen = i));
    for (const name of ['pointerleave', 'focusout']) t.el.addEventListener(name, () => (machine.chosen = -1));
  });
  // the words on a sign are always there for Tab; going to one brings its stop
  addEventListener('focusin', (e) => {
    const i = page.stops.indexOf(e.target.closest('.stop'));
    if (i < 0 || Math.abs(ride.wanted() - 2 * i - 0.5) < 0.55) return;
    if (machine.game.playing) controls.leave();
    scrollTo(0, ride.tops[i] + Math.min(ride.spare[i] * 0.2, 80));
  });
}

async function start() {
  const g = gpu(canvas, pinned);
  if (!g) return plain();
  const page = read();
  await document.fonts.load('40px Chango');
  await new Promise((done) => setTimeout(done)); // the page shows its words before the long work starts
  const night = new Night(g, page);
  const { scene, machine, ride } = night;

  // without movement: one finished picture for every stop
  let shown = -1;
  const still = (again) => {
    const u = clamp(Math.round(ride.wanted() / 2 - 0.25), 0, page.stops.length - 1);
    if (u === shown && !again) return;
    shown = u;
    ride.way = 2 * u + 0.45;
    night.run(2.5);
    night.draw(true);
  };
  const loop = new Loop({
    best: pinned,
    size: (unit) => {
      canvas.width = Math.max(2, Math.round(innerWidth * unit));
      canvas.height = Math.max(2, Math.round(innerHeight * unit));
      scene.fit(canvas.width, canvas.height);
    },
    picture: (dt) => {
      night.move(dt, quiet());
      night.draw();
    },
    rests: () => quiet() && !machine.game.playing,
    rest: () => still(true),
  });
  const quiet = () => calm.matches || loop.tired;
  const redraw = () => !pinned && quiet() && !machine.game.playing && still(true);
  night.controls = new Controls({ machine, ride, play, root, redraw, wake: () => !pinned && loop.wake() });
  join(night, redraw);
  loop.fit();
  night.measure();
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    loop.fit();
    night.measure();
    if (pinned) night.draw(true);
    else redraw();
  });

  hooks(g, night);
  if (pinned) {
    if (asked.has('play')) night.controls.enter();
    window.photograph(Number(asked.get('u') ?? 0));
    document.title += ' ready';
    return;
  }
  let waiting = 0;
  const scrolled = () => {
    if (!quiet()) return;
    clearTimeout(waiting);
    waiting = setTimeout(() => machine.game.playing || still(), 80);
  };
  addEventListener('scroll', scrolled, { passive: true });
  calm.addEventListener('change', loop.wake);
  if (scrollY < innerHeight * 0.3 && !quiet()) machine.begin();
  loop.wake();
}

start().catch((e) => {
  plain();
  if (pinned) throw e;
  console.error(e);
});
