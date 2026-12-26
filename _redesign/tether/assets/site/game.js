/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one world on the screen, and whose turn it is: the film's, which follows the page, or the visitor's, whom the page follows.
import { World } from './play/world.js';
import { Bot } from './play/bot.js';
import { Tape } from './play/tape.js';
import { Camera } from './play/camera.js';
import { Director } from './play/director.js';

const STEP = 1 / 120;
const SLOWEST = 0.05; // seconds: a longer pause than this is not made up for
const HANDS = 0.9; // seconds in which the camera goes over from one to the other
const SAVE = 4; // seconds
const GLAD = 1.7; // how long they are pleased about something
const KEY = 'tether-game';
const LANDED = 3; // a fall slower than this is no landing

export class Game {
  /** made: from levels/index.js. sign: what the world was made from; a game saved in another world is of no use. */
  constructor({ level, shows, goals }, keys, sign) {
    this.shows = shows;
    this.keys = keys;
    this.sign = sign;
    this.world = new World(level);
    const ahead = new World(level);
    this.tape = new Tape(ahead, new Bot(ahead, goals));
    this.film = new Director(this.tape, shows);
    this.live = false;
    this.hands = 0; // 0 the film's camera, 1 the visitor's
    this.glad = 0;
    this.camera = null;
    this.show = 0; // where the two are
    this.since = 0; // seconds since the game was saved
    this.news = []; // what happened in this step
    this.spliced = false; // there is a join in the film just here
    this.starts = shows.map((s, i) =>
      i ? (s.stop === shows[i - 1].stop ? s.stop.bomb[0] - 3 : s.stop.x0) : -Infinity,
    );
  }

  get pair() {
    return this.world.pair;
  }

  /** Which stop somebody at x is at. */
  at(x) {
    return this.starts.findLastIndex((s) => x >= s);
  }

  step(dt, u) {
    this.spliced = false;
    this.news = [];
    if (this.live) this.#play(dt);
    else this.#run(dt, u);
    this.hands +=
      Math.sign((this.live ? 1 : 0) - this.hands) *
      Math.min(Math.abs((this.live ? 1 : 0) - this.hands), dt / HANDS);
    if (this.news.some((n) => ['mended', 'placed', 'bell'].includes(n.what))) this.glad = GLAD;
    this.glad = Math.max(0, this.glad - dt);
    this.show = this.at(this.pair[this.pair.steers].x);
  }

  #run(dt, u) {
    const { film, tape, world } = this;
    film.step(dt, u);
    this.spliced = film.cut;
    const was = { robot: { ...pick(world.pair.robot) }, dog: { ...pick(world.pair.dog) } };
    world.take(tape.at(film.t));
    if (film.cut) return;
    if (film.t > film.last) this.news = tape.news(film.last, film.t);
    // a moment does not say how it came about; the drawing needs to know
    for (const who of ['robot', 'dog']) {
      const b = world.pair[who];
      if (b.ground && !was[who].ground && was[who].vy < -LANDED) b.landed = -was[who].vy;
      if (!b.ground && was[who].ground && b.vy > LANDED) b.leapt = true;
    }
  }

  #play(dt) {
    const { world, keys } = this;
    const span = Math.min(dt, SLOWEST);
    const n = Math.max(1, Math.ceil(span / STEP - 0.01));
    const [want, second] = keys.read(world.pair);
    for (let i = 0; i < n; i++) {
      world.step(span / n, want, second);
      want.press = want.swap = false;
      if (second) second.press = false;
      this.camera.step(span / n, this.shape);
    }
    this.news = world.happened.splice(0);
    this.since += dt;
    if (this.since > SAVE) this.save();
  }

  /** From here on the visitor plays; from their own last moment, if they have been at this stop before. */
  grab(stop) {
    if (this.live) return;
    const kept = this.#kept();
    if (kept?.show === stop) {
      this.world.take(kept.shot);
      this.spliced = true;
    }
    this.pair.lead.a = this.pair.robot.middle;
    this.world.happened.length = 0;
    this.live = true;
    this.camera = new Camera(this.pair);
  }

  /** And from here on the film runs again. */
  release(u) {
    if (!this.live) return;
    this.save();
    this.live = false;
    this.spliced = true;
    const [i] = Director.along(u, this.shows.length);
    const [from, to] = this.film.span(i);
    if (this.film.t < from || this.film.t > to) this.film.t = Math.min(from, this.tape.long);
    this.film.last = this.film.t;
  }

  /** The camera, somewhere between the film's and the visitor's. */
  view(u, dt, shape) {
    this.shape = shape;
    const a = this.film.view(u, (this.pair.robot.x + this.pair.dog.x) / 2, dt);
    if (!this.hands || !this.camera) return a;
    const k = this.hands * this.hands * (3 - 2 * this.hands);
    const { x, y, tall } = this.camera;
    const mix = (p, q) => p + (q - p) * k;
    const high = mix(a.tall, tall);
    return { x: mix(a.x, x), y: mix(a.y, y), tall: high, wide: high * shape };
  }

  /** The two have done everything there is to do and are at the end of the way. */
  get rests() {
    const { robot, dog } = this.pair;
    const seat = this.shows.at(-1).stop.seat[0];
    return [robot, dog].every((b) => b.ground && Math.abs(b.x - seat) < 1.1 && Math.abs(b.vx) < 0.3);
  }

  save() {
    this.since = 0;
    if (this.world.lost > 0) return;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          sign: this.sign,
          show: this.at(this.pair[this.pair.steers].x),
          shot: this.world.shot(),
        }),
      );
    } catch {
      /* private window: the game lasts as long as the page */
    }
  }

  #kept() {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY));
      return kept?.sign === this.sign ? kept : null;
    } catch {
      return null;
    }
  }
}

const pick = ({ vy, ground }) => ({ vy, ground });
