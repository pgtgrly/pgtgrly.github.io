/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game itself: balls that really roll, the flippers, the plunger, and what happens when something is hit. There are no points. What counts is the name, the word on the drums, and the bomb.
import { Ball, STEP, clash, step } from './ball.js';
import { HOME, field } from './field.js';
import { BALL, BOMB, SHOOTER } from './table.js';
import { dice } from './sums.js';

const roll = dice(41);
const MOST = 3; // balls at once

// on: { pop, sling, bat, bomb, target, bank, lane, climb, city, home, spin, saucer, wood, serve, launch, drain, tilt, ball }
export class Game {
  constructor(on) {
    this.on = on;
    this.balls = [];
    this.playing = false;
    this.wait = 0; // until the plunger lets go
    this.nudges = 0; // how badly the machine has been pushed
    this.tilted = 0;
    this.push = 0;
    this.auto = 0; // seconds that the machine still plays by itself
    this.holding = []; // balls in the hole: [ball, seconds]
    this.rest = 0;
    this.keys = [false, false];
    this.least = [0, 0]; // a tap shorter than one picture still swings the flipper: so long it stays up at least
    this.table = field({
      lane: (i, ball) => on.lane(i, ball),
      climb: (i) => on.climb(i),
      city: (i) => on.city(i),
      home: () => on.home(),
      spin: (ball) => on.spin(ball.speed),
      saucer: (ball) => {
        ball.held = true;
        this.holding.push([ball, 0.9]);
        on.saucer();
      },
      drain: (ball) => {
        ball.gone = true;
        on.drain();
      },
    });
  }
  get bats() {
    return this.table.bats;
  }
  get busy() {
    return this.balls.length > 0;
  }
  start() {
    this.playing = true;
    this.balls = [];
    this.holding = [];
    this.serve();
  }
  stop() {
    this.playing = false;
    this.balls = [];
    this.holding = [];
    this.keys = [false, false];
    this.tilted = this.nudges = 0;
  }
  serve() {
    const ball = new Ball(...HOME);
    ball.held = true;
    ball.waits = true;
    this.balls.push(ball);
    this.wait = 1.1;
    this.on.serve();
  }
  // balls fly out of the bomb. They are kept in play for a while, whoever plays
  burst(n = 2) {
    for (let i = 0; i < n && this.balls.length < MOST; i++) {
      const a = -2.35 + i * 1.15 + roll() * 0.5; // up the table, one to each side
      const ball = new Ball(
        BOMB.x + Math.cos(a) * (BOMB.r + BALL + 0.1),
        BOMB.z + Math.sin(a) * (BOMB.r + BALL + 0.1),
      );
      Object.assign(ball, { y: BALL + 1, vy: 34, vx: Math.cos(a) * 62, vz: Math.sin(a) * 62 });
      this.balls.push(ball);
    }
    this.auto = 9;
  }
  // a push against the machine. Three in a row are too many
  nudge(way) {
    if (this.tilted) return;
    this.push = way;
    this.nudges += 1;
    for (const b of this.balls) {
      b.vx += way * 9;
      b.vz -= 7;
    }
    if (this.nudges > 2.6) {
      this.tilted = 3.2;
      this.on.tilt();
    }
  }
  raise(i, up) {
    if (up && !this.keys[i] && !this.tilted) this.on.bat(i);
    if (up) this.least[i] = 0.07;
    this.keys[i] = up;
  }
  // by itself the machine plays quite well, but not for ever
  help(bat, i) {
    if (this.playing || this.auto <= 0) return false;
    const near = this.balls.some((b) => {
      const d = (b.x - bat.x) * bat.side;
      return !b.held && b.z > 15.7 && b.z < 18.5 && d > 0.8 && d < 3.1 && b.vz > -5;
    });
    if (near && !bat.held) this.on.bat(i);
    return near;
  }
  tick(dt) {
    this.nudges = Math.max(0, this.nudges - dt * 0.9);
    this.tilted = Math.max(0, this.tilted - dt);
    this.auto = Math.max(0, this.auto - dt);
    this.push *= Math.exp(-dt * 9);
    this.rest = Math.min(0.1, this.rest + dt);
    while (this.rest >= STEP) {
      this.rest -= STEP;
      this.step();
    }
    for (const h of this.holding) {
      h[1] -= dt;
      if (h[1] > 0) continue;
      const [ball] = h;
      ball.held = false;
      ball.vx = ball.rx = -52 - roll() * 14;
      ball.vz = ball.rz = 30 + roll() * 14;
      this.on.kick();
    }
    this.holding = this.holding.filter((h) => h[1] > 0);
    // a ball that has rolled back to the plunger
    for (const b of this.balls) {
      if (b.waits || b.held || b.x < SHOOTER || b.z < 17 || b.speed > 2) continue;
      if (this.playing) {
        b.held = b.waits = true;
        this.wait = 0.8;
      } else b.gone = true;
    }
    const waiting = this.balls.find((b) => b.waits);
    if (waiting && (this.wait -= dt) <= 0) {
      Object.assign(waiting, { held: false, waits: false });
      waiting.vz = waiting.rz = -(108 + roll() * 22);
      this.on.launch();
    }
    const before = this.balls.length;
    this.balls = this.balls.filter((b) => !b.gone);
    if (this.playing && before && !this.balls.length) {
      this.tilted = this.nudges = 0;
      this.serve();
    }
  }
  step() {
    this.table.bats.forEach((bat, i) => {
      this.least[i] -= STEP;
      bat.held = ((this.keys[i] || this.least[i] > 0) && !this.tilted) || this.help(bat, i);
      bat.step(STEP);
    });
    const hit = (what, hard, ball, wall) => this.hit(what, hard, ball, wall);
    for (const b of this.balls) {
      step(b, this.table, STEP, { tilt: 0, hit });
      if (b.z > 23.5 || Math.abs(b.x) > 12) b.gone = true;
    }
    for (let i = 0; i < this.balls.length; i++)
      for (let k = i + 1; k < this.balls.length; k++) clash(this.balls[i], this.balls[k], hit);
  }
  hit(what, hard, ball, wall) {
    const loud = Math.min(1, hard / 90);
    const pan = ball.x / 12;
    if (what === 'bumper') this.on.pop(wall.id, pan);
    else if (what === 'sling') this.on.sling(wall.id, pan);
    else if (what === 'bomb') this.on.bomb(ball);
    else if (what === 'target') this.fell(wall.id, pan);
    else if (what === 'ball') this.on.ball(loud, pan);
    else if (what !== 'start') this.on.wood(what, loud, pan);
  }
  // a target goes down. When all five are, they come up again
  fell(i, pan = -0.7) {
    const wall = this.table.targets[i];
    if (!wall.on) return;
    wall.on = false;
    this.on.target(i, pan);
    if (this.table.targets.some((w) => w.on)) return;
    this.on.bank();
  }
  bank(up = true) {
    for (const w of this.table.targets) w.on = up;
  }
  get standing() {
    return this.table.targets.map((w) => w.on);
  }
}
