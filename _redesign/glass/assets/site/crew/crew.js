/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch do all day. They live in the studio's picture. When a pane is lifted out Fetch goes to look through the hole, and
// after a while Botch fetches the pane back. They light the fuse, show each app, jump at thunder and sleep at night.
import { Figure, UNIT } from './figure.js';
import { Actor } from './actor.js';
import { Cutouts } from './mesh.js';
import { cut } from './sheet.js';
import * as botch from './botch.js';
import * as fetch from './fetch.js';
import { Sheet } from '../window/sheet.js';
import { rng, clamp } from '../kit/shape.js';
import { cast } from '../words.js';
import { say } from '../page.js';
import { w } from '../world.js';

const AWAY = 1.75, // up among the letters they are larger, or nobody would see them
  PATIENCE = 18; // seconds a pane may lie on the step before Botch puts it back

export class Crew {
  constructor(stone) {
    this.sheet = new Sheet(cut([...fetch.FETCH, ...botch.BOTCH]));
    this.robot = new Actor(new Figure(botch.BOTCH, botch.POSES, 1.3));
    this.dog = new Actor(new Figure(fetch.FETCH, fetch.POSES, 0.4));
    this.both = [this.robot, this.dog];
    this.drawn = new Cutouts([this.dog.figure, this.robot.figure], this.sheet, stone);
    this.dice = rng(21);
    this.bored = 2.5;
    this.robot.put(this.#home('robot'));
    this.dog.put(this.#home('dog'));
    w.scene.add(this.drawn.mesh);
  }
  #home(who) {
    const { floor, fuse, app } = w.car.stage;
    return who === 'robot' ? [fuse.at(-1)[0] + 0.19, floor, 1] : [app.x + app.r * 0.5, floor, 1];
  }
  // the floor of the light a pane is in, and a place on it beside the pane
  #under(p, side) {
    const { floors, half } = w.pl,
      [, , y] = floors.reduce((a, b) => (b[2] <= p.y && b[2] > a[2] ? b : a), floors[0]);
    return [clamp(p.x + side * 0.42, -half + 0.35, half - 0.35), y, AWAY];
  }
  get busy() {
    return this.both.some((a) => !a.idle || a.figure.loose);
  }
  get home() {
    return this.both.every((a) => a.figure.size < 1.05);
  }
  #back(actor, who) {
    if (Math.abs(actor.figure.y - this.#home(who)[1]) > 0.02) actor.then({ to: this.#home(who) });
    return actor;
  }
  goHome() {
    this.#back(this.robot.now(), 'robot');
    this.#back(this.dog.now(), 'dog');
  }

  /* what happens round them */
  sees(p) {
    this.waited = 0;
    if (w.near) return;
    const [x, y, size] = this.#under(p, this.dog.figure.x < p.x ? -1 : 1);
    this.dog.now(
      { to: [x, y, size] },
      {
        do: 'look',
        for: 1.1,
        face: Math.sign(p.x - x) || 1,
        then: () => w.sound.play('bark', { pan: x / 6 }),
      },
      { do: 'look', for: 9 },
    );
  }
  shows() {
    if (this.busy && !this.home) return;
    this.#back(this.robot.now(), 'robot').then({ do: 'show', for: 1.7, face: 1 });
    this.#back(this.dog.now(), 'dog').then({ do: 'bow', for: 1.3, face: -1 });
  }
  startle() {
    for (const a of this.both) if (a.idle) a.now({ do: 'brace', for: 0.7 });
  }
  // Botch sets the wick to the end of the fuse. `lit` is called when it has caught
  light(lit) {
    const [x] = w.car.stage.fuse.at(-1);
    this.#back(this.robot.now(), 'robot').then(
      { to: [x + 0.17, w.car.stage.floor, 1] },
      { do: 'light', for: 0.75, face: -1, then: lit },
      { do: 'brace', for: 1.5, stay: true },
    );
    this.#back(this.dog.now(), 'dog').then(
      { do: 'sit', for: 0.7, face: -1 },
      { do: 'brace', for: 1.6, stay: true },
    );
  }
  blown({ x, y }) {
    for (const a of this.both) {
      a.now({ do: 'stand', for: 1.4 }, { do: a === this.robot ? 'cheer' : 'bow', for: 1.8, face: 1 });
      a.figure.burst(x, y, this.dice);
    }
  }

  /* a tap on one of them. With a colour in hand the very piece under the finger is changed */
  tap(x, y) {
    for (const [actor, who] of [
      [this.robot, 'robot'],
      [this.dog, 'dog'],
    ]) {
      const hit = actor.figure.at(x, y);
      if (!hit) continue;
      const { pin } = hit.part,
        pane = this.sheet.under(pin[0] + hit.u * UNIT, pin[1] + hit.v * UNIT);
      if (!pane) continue;
      if (w.tool !== 'out') w.loose.stain(pane, w.tool, this.sheet);
      this.greet(actor, who);
      return true;
    }
    return false;
  }
  greet(actor, who) {
    w.sound.play(who === 'robot' ? 'hello' : 'bark', { pan: actor.figure.x / 6 });
    actor.now({ do: who === 'robot' ? 'wave' : 'bow', for: 1.8 });
    say(`${cast[who]} says hello.`);
  }

  tick(dt) {
    this.#pass(dt);
    for (const a of this.both) a.tick(dt);
    this.drawn.tick(dt);
  }
  // nobody has asked them for anything
  #pass(dt) {
    const asleep = w.night > 0.8 && !w.loose.out.length;
    // close to a slab there are words to read, so they are at home
    if (w.near && !this.home && (w.near !== this.was || !this.busy)) this.goHome();
    this.was = w.near;
    if (asleep && this.home) {
      for (const a of this.both) if (a.idle) a.figure.pose('sleep');
      return;
    }
    if (!asleep) for (const a of this.both) if (a.idle && a.figure.now === 'sleep') a.figure.pose('stand');
    if (w.loose.out.length && !w.near) this.#mend(dt);
    else if ((this.bored -= dt) < 0 && !this.busy) this.#stroll();
  }
  #mend(dt) {
    this.waited = (this.waited ?? 0) + dt;
    if (this.waited < PATIENCE || !this.robot.idle) return;
    const p = w.loose.out.find((q) => !q.busy);
    if (!p) return;
    const [x, y, size] = this.#under(p, this.robot.figure.x < p.x ? -1 : 1);
    this.robot.now(
      { to: [x, y, size] },
      {
        do: 'catch',
        for: 1.25,
        face: Math.sign(p.x - x) || 1,
        first: () => w.loose.isOut(p) && w.loose.lift(p),
      },
      { do: 'cheer', for: 0.8 },
    );
  }
  // along the letters and back, or a word with each other at home
  #stroll() {
    this.bored = 9 + this.dice() * 8;
    const { floors, half } = w.pl;
    if (w.near) {
      this.robot.now({ do: 'wave', for: 1.6, face: 1 });
      this.dog.now({ do: 'sit', for: 2.4, face: -1 });
      return;
    }
    if (!this.home) {
      this.goHome();
      return;
    }
    const [, , y] = floors[floors.length - 1 - Math.floor(this.dice() * Math.min(2, floors.length))],
      way = this.dice() < 0.5 ? -1 : 1,
      from = way * half * 0.35,
      to = -way * half * (0.4 + this.dice() * 0.3);
    this.robot.now({ to: [from, y, AWAY] }, { to: [to, y, AWAY] }, { do: 'wave', for: 1.8 });
    this.dog.now(
      { do: 'look', for: 0.5 },
      { to: [from + way * 0.7, y, AWAY] },
      { to: [to + way * 0.75, y, AWAY] },
      { do: 'sit', for: 3 },
    );
  }
}
