/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them on one lead: who you steer, what the other one does about it, and what the lead does to both.
import { Body, BOTCH, FETCH } from './body.js';
import { Lead } from './lead.js';
import { walk } from './way.js';

/** The lead itself. */
export const LEAD = {
  long: 6.4,
  short: 0.75,
  slack: 16, // how fast a slack lead is taken in
  haul: { robot: 2.7, dog: 1.9 }, // how fast each of them pulls the other up
  out: 3.4, // letting someone down
  tug: 0.74, // the share of its length at which the other one comes along
};
const GRIP = { robot: 90, dog: 36 }; // the strongest pull each can stand against on its own four, or two, feet
const SWING = 7; // how hard you can pump a swing
const WILD = 11; // and how fast it may get that way
const WHIP = 15; // the fastest anybody goes on the end of the lead
const STEPS = 4; // the world is worked out this many times for each step of the game

const still = () => ({ move: 0, jump: false, press: false, pull: false, down: false });

export class Pair {
  constructor(shapes, { robot, dog }) {
    this.shapes = shapes;
    this.robot = new Body(BOTCH, shapes, ...robot);
    this.dog = new Body(FETCH, shapes, ...dog);
    this.lead = new Lead(shapes, this.robot.middle, this.dog.middle);
    this.long = LEAD.long; // how much of it is out
    this.steers = 'dog';
    this.digs = false; // he stands on soft ground, so his pulling is digging
    this.taut = false;
    this.pull = { robot: 0, dog: 0 }; // how hard the lead pulls each of them, smoothed: for the picture and the sound
    this.heel = { coming: false, jumped: false }; // the one who follows
  }

  other(name) {
    return name === 'robot' ? 'dog' : 'robot';
  }

  swap() {
    this.steers = this.other(this.steers);
    this.heel.coming = false;
  }

  /** `want` for the one you steer; `second` when somebody has taken the other set of keys. */
  step(dt, want, second = null) {
    const { robot, dog } = this;
    const me = this[this.steers];
    const it = this[this.other(this.steers)];
    const theirs = second ?? this.#follow(me, it);
    const wants = { [this.steers]: want, [this.other(this.steers)]: theirs };
    this.wants = wants;
    this.#length(dt, wants);
    if (robot.climb || dog.climb) this.long = Math.max(this.long, this.lead.length()); // over an edge he takes what he needs
    const h = dt / STEPS;
    for (let i = 0; i < STEPS; i++) {
      for (const who of ['robot', 'dog']) {
        const w = wants[who];
        const b = this[who];
        const hung = this.taut && !b.ground && !b.climb;
        b.step(h, i ? { ...w, press: false } : w, hung);
        if (hung && w.move && !b.climb) this.#pump(b, who, w.move, h);
      }
      this.#hold(h, wants);
    }
    this.#brace(wants);
  }

  /** Whoever stands and holds the other turns to face the pull. */
  #brace(wants) {
    if (!this.taut) return;
    const u = this.lead.pulls();
    for (const [n, v] of [
      ['robot', u.a],
      ['dog', u.b],
    ])
      if (this[n].ground && !wants[n].move && Math.abs(v[0]) > 0.35) this[n].face = Math.sign(v[0]);
  }

  /* ---- the lead ---- */

  #length(dt, wants) {
    const d = this.lead.length();
    const hanging = ['robot', 'dog'].find((n) => !this[n].ground && !this[n].climb && this.taut);
    const puller = ['robot', 'dog'].find((n) => wants[n].pull && !(n === 'dog' && this.digs));
    this.hauling = 0;
    if (puller) {
      if (this.long > d + 0.02) this.long = Math.max(d, this.long - LEAD.slack * dt);
      else {
        const strong = hanging ? this.other(hanging) : puller;
        this.long = Math.max(LEAD.short, d - 0.1, Math.min(this.long, d + 0.01) - LEAD.haul[strong] * dt);
        this.hauling = 1;
        this.#over(hanging);
      }
    } else if (hanging && wants[hanging].down) this.long = Math.min(LEAD.long, this.long + LEAD.out * dt);
    else if (!hanging) this.long = Math.min(LEAD.long, this.long + LEAD.slack * 0.6 * dt);
  }

  /** Somebody has been pulled up to the edge the lead runs over: help them over it. */
  #over(name) {
    if (!name) return;
    const b = this[name];
    const edge = name === 'robot' ? this.lead.bends[0] : this.lead.bends.at(-1);
    if (!edge) return;
    const side = Math.sign(edge.at[0] - b.x) || 1;
    if (Math.abs(edge.at[0] - b.x) < b.kind.r + 0.22 && edge.at[1] - b.y < b.kind.tall + 0.35)
      b.catch(b.kind.tall + 0.4, side);
  }

  #pump(b, who, move, h) {
    const u = this.lead.pulls()[who === 'robot' ? 'a' : 'b'];
    const t = u[1] > 0 ? [u[1], -u[0]] : [-u[1], u[0]]; // across the lead, to the right
    if (Math.hypot(b.vx, b.vy) > WILD && move * b.vx > 0) return;
    const k = move * SWING * Math.max(0, u[1]) * h;
    b.vx += t[0] * k;
    b.vy += t[1] * k;
  }

  /** The lead does not stretch. Whoever cannot stand against the pull moves. */
  #hold(h, wants) {
    const { robot, dog, lead } = this;
    let felt = 0;
    this.taut = false;
    for (let turn = 0; turn < 3; turn++) {
      lead.move(robot.middle, dog.middle);
      const over = lead.length() - this.long;
      if (over < -0.004) break;
      this.taut = true;
      const u = lead.pulls();
      const slip = lead.hold();
      const away = -(u.a[0] * robot.vx + u.a[1] * robot.vy) - (u.b[0] * dog.vx + u.b[1] * dog.vy);
      const fast = Math.max(0, away);
      const free = this.#free(slip, wants);
      const sum = free.robot / BOTCH.mass + free.dog / FETCH.mass;
      if (sum <= 0) break;
      const push = fast / sum;
      for (const [b, v, name] of [
        [robot, u.a, 'robot'],
        [dog, u.b, 'dog'],
      ]) {
        const w = free[name] / b.kind.mass;
        if (b.climb || !w) continue;
        b.vx += v[0] * push * w;
        b.vy += v[1] * push * w;
        const move = Math.min(Math.max(0, over), 0.12) * (w / sum);
        b.x += v[0] * move;
        b.y += v[1] * move;
        if (v[1] > 0.35 && (v[1] * push * w > 0.4 || this.hauling)) b.ground = null;
        b.touch(h);
      }
      felt += push / h;
      if (over < 0.0005) break;
    }
    lead.move(robot.middle, dog.middle);
    if (this.taut)
      for (const b of [robot, dog]) {
        const v = Math.hypot(b.vx, b.vy);
        if (b.ground || v < WHIP) continue;
        b.vx *= WHIP / v;
        b.vy *= WHIP / v;
      }
    for (const n of ['robot', 'dog']) this.pull[n] += (felt - this.pull[n]) * Math.min(1, h * 14);
  }

  /** 1 for whoever the lead can move, 0 for whoever stands firm. */
  #free(slip, wants) {
    const { robot, dog } = this;
    const stands = (b) => (b.ground || b.climb ? 1 : 0);
    const r = stands(robot);
    const d = stands(dog);
    if (r && d) {
      // both on their feet: the one who is walking away from the other is stopped, unless the other is coming along
      const u = this.lead.pulls();
      if (this.hauling && u.a[1] > 0.35 && BOTCH.mass * BOTCH.jump.g <= GRIP.dog * slip)
        return { robot: 1, dog: 0 }; // well anchored: up he goes
      const goes = (n, v) => wants[n].move * -v[0] > 0.1;
      if (goes('dog', u.b) && !goes('robot', u.a)) return { robot: 0, dog: 1 };
      if (goes('robot', u.a) && !goes('dog', u.b))
        return GRIP.dog * slip > GRIP.robot ? { robot: 1, dog: 0 } : { robot: 0, dog: 1 };
      return { robot: 0, dog: 1 };
    }
    if (r && !d) return { robot: 0, dog: 1 };
    if (d && !r) {
      // Botch hangs. Fetch can stand it only if the lead goes round something
      const weight = BOTCH.mass * BOTCH.jump.g;
      return weight <= GRIP.dog * slip ? { robot: 1, dog: 0 } : { robot: 0.35, dog: 1 };
    }
    return { robot: 1, dog: 1 }; // both hang: the heavy one goes down
  }

  /* ---- what the other one does ---- */

  /** Stays where it is until the lead tells it otherwise; then comes along, by its own way. */
  #follow(me, it) {
    const h = this.heel;
    const w = still();
    const out = this.lead.length() / this.long;
    if (!it.ground && this.taut && this.pull[it.kind.name] > 4) return w; // hanging
    if (it.ground) {
      if (out > LEAD.tug) h.coming = true;
      if (me.ground && me.vx * (it.x - me.x) > 1) h.coming = false; // on the way here already
      if (this.lead.length() < 1.7 || (!me.ground && this.taut && me.y < it.y - 0.5)) h.coming = false; // close enough, or he is hanging: stand and brace
      if (!h.coming) return w;
    }
    const bend = it === this.robot ? this.lead.bends[0] : this.lead.bends.at(-1);
    Object.assign(
      w,
      walk(this.shapes, it, bend?.at[0] ?? me.x, { careful: true, down: me.ground && me.y < it.y - 1 }),
    );
    w.press = w.jump && !h.jumped;
    h.jumped = w.jump;
    if (it.ground) w.move *= Math.min(1, 0.55 + Math.max(0, out - 0.4) * 1.2);
    return w;
  }
}
