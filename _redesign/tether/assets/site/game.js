/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is happening in the film: the two performers, their actions and the camera.
import { World } from './play/world.js';
import { Bot } from './play/bot.js';
import { Tape } from './play/tape.js';
import { Director } from './play/director.js';

const GLAD = 1.7; // how long they are pleased about something
const LANDED = 3; // a fall slower than this is no landing

export class Game {
  constructor({ level, shows, goals }) {
    this.shows = shows;
    this.world = new World(level);
    const ahead = new World(level);
    this.tape = new Tape(ahead, new Bot(ahead, goals));
    this.film = new Director(this.tape, shows);
    this.glad = 0;
    this.news = []; // what happened in this step
    this.spliced = false; // there is a join in the film just here
  }

  get pair() {
    return this.world.pair;
  }

  step(dt, u) {
    this.news = [];
    this.#run(dt, u);
    if (this.news.some((n) => ['mended', 'placed', 'bell'].includes(n.what))) this.glad = GLAD;
    this.glad = Math.max(0, this.glad - dt);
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

  view(u, dt) {
    return this.film.view(u, (this.pair.robot.x + this.pair.dog.x) / 2, dt);
  }

  /** The two have done everything there is to do and are at the end of the way. */
  get rests() {
    const { robot, dog } = this.pair;
    const seat = this.shows.at(-1).stop.seat[0];
    return [robot, dog].every((b) => b.ground && Math.abs(b.x - seat) < 1.1 && Math.abs(b.vx) < 0.3);
  }
}

const pick = ({ vy, ground }) => ({ vy, ground });
