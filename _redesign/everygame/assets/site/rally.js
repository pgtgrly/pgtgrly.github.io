/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one game that never stops. It holds a ball, two bats and a dog, and knows nothing of pictures: every age only draws what is in here.
import { BALL, BAT, SEAT, clamp, dice, mix } from './place.js';

const SPEED = 5.2; // of a new ball, metres a second
const QUICKER = 0.22; // a little more with every hit
const TOP = 8.2;
const STEP = 1 / 120;
const LEGS = 4.6; // how fast a player can run
const DOG = 5.4;
const HOP = 3.2; // the dog’s way out when the ball comes straight at it
const READY = 0.34; // from the ball at Botch’s feet to his bat
const BURN = 5.5; // seconds from the first spark to the end of the fuse
const SMOKE = 1.25; // how long everybody stands and stares

export class Rally {
  constructor(view, seed = 7) {
    this.rnd = dice(seed);
    this.heard = [];
    this.t = 0;
    this.left = 0; // time not yet used
    this.hits = 0;
    this.points = [0, 0];
    this.hand = 0; // 1 while a visitor moves the right-hand bat
    this.wish = 0; // where that visitor wants it, in metres
    this.kind = 'ball'; // or 'bomb', or 'gone' while there is only smoke
    this.armed = false; // the next hit turns the ball into a bomb
    this.burn = 1; // what is left of the fuse
    this.boom = null; // { x, z, t } where it went off, and how long ago
    this.run = this.best = 0; // hits in this rally, and in the longest one
    this.yours = this.bestYours = 0; // and how many of them were the visitor's
    this.resize(view);
    this.bats = [-1, 1].map((side) => ({
      side,
      z: 0,
      v: 0,
      aim: 0,
      run: 0,
      kick: 0,
      glad: 0,
      sad: 0,
      soot: 0,
    }));
    this.near = false; // the dog waits behind the far kerb, or on the court
    this.dog = { ...this.seat, h: 0, vh: 0, dir: 1, does: 'sits', run: 0, glad: 0, look: 0 };
    this.ball = {
      x: 0,
      z: 0,
      h: 0,
      vx: 0,
      vz: 0,
      vh: 0,
      held: false,
      turn: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      scuffs: 0,
    };
    this.slip = 9;
    this.serve(-1);
  }

  // The court has another shape on another screen: everything keeps its place in it.
  resize({ X, Z }) {
    const [kx, kz] = [X / (this.X ?? X), Z / (this.Z ?? Z)];
    Object.assign(this, { X, Z });
    for (const o of [this.ball, this.dog, this.boom, ...(this.bats ?? [])]) {
      if (!o) continue;
      if (o.x !== undefined) o.x *= kx;
      o.z *= kz;
    }
  }

  // the same moment, in a room of another shape
  as({ X, Z }) {
    const [kx, kz] = [X / this.X, Z / this.Z];
    const { ball: b, dog: d, boom } = this;
    const out = Math.abs(d.z) > this.Z ? Math.sign(d.z) * (Z + Math.abs(d.z) - this.Z) : d.z * kz;
    return Object.assign(Object.create(Rally.prototype), this, {
      X,
      Z,
      ball: { ...b, x: b.x * kx, z: b.z * kz, vx: b.vx * kx, vz: b.vz * kz },
      dog: { ...d, x: d.x * kx, z: out },
      boom: boom && { ...boom, x: boom.x * kx, z: boom.z * kz },
      bats: this.bats.map((a) => ({ ...a, z: a.z * kz })),
    });
  }

  get seat() {
    return this.near ? { x: -this.X * 0.5, z: this.Z * 0.36 } : { x: SEAT.x, z: -this.Z - SEAT.back };
  }
  // where people have come to see the dog, it waits on the court, and there is more for it to do
  waits(near, now) {
    if (near === this.near) return;
    this.near = near;
    if (near) this.slip = Math.min(this.slip, 3);
    if (!['sits', 'goes back'].includes(this.dog.does)) return;
    if (now) Object.assign(this.dog, this.seat, { does: 'sits', dir: 1 });
    else this.dog.does = 'goes back';
  }

  // tell someone when something happens: 'hit', 'bounce', 'miss', 'serve', 'drop', 'bark', 'fuse', 'bang'
  on(fn) {
    this.heard.push(fn);
  }
  tell(what, more) {
    for (const fn of this.heard) fn(what, more);
  }

  // somebody has pressed the button: the next bat that meets the ball lights it
  light() {
    this.armed = this.kind === 'ball';
  }
  get lit() {
    return this.armed || this.kind !== 'ball';
  }
  // another machine has taken over, and there it is only a ball
  plain() {
    this.armed = false;
    if (this.kind === 'gone') this.another();
    this.kind = 'ball';
    this.boom = null;
    for (const bat of this.bats) bat.soot = 0;
  }
  // it goes off at this player's feet
  bang(bat, i) {
    const b = this.ball;
    this.points[1 - i]++;
    Object.assign(this, {
      kind: 'gone',
      state: 'smoke',
      wait: 0,
      loser: i,
      run: 0,
      yours: 0,
      boom: { x: b.x, z: b.z, t: 0 },
    });
    bat.soot = bat.sad = 1;
    bat.v = 0;
    this.bats[1 - i].glad = 1;
    this.tell('bang', { x: b.x, z: b.z, i });
  }
  // the dog has another ball. It always has another ball.
  another() {
    Object.assign(this, { kind: 'ball', state: 'missed' });
    this.dog.does = 'brings';
    this.ball.held = true;
    this.ball.scuffs = 0;
    this.tell('bark', { x: this.dog.x, z: this.dog.z });
  }

  serve(side) {
    const b = this.ball;
    const angle = (this.rnd() - 0.5) * 1.1;
    this.speed = SPEED;
    b.vx = Math.cos(angle) * this.speed * side;
    b.vz = Math.sin(angle) * this.speed;
    b.held = false;
    this.state = 'rally';
    this.wait = 0;
    this.think(side < 0 ? 0 : 1);
    this.tell('serve', { x: b.x, z: b.z });
  }

  // where the ball will be when it reaches a bat
  meet(side) {
    const b = this.ball;
    const t = (side * (this.X - BAT.thick - BALL) - b.x) / b.vx;
    if (t < 0) return 0;
    const far = this.Z - BALL;
    let z = b.z + b.vz * t + far;
    z = ((z % (far * 4)) + far * 4) % (far * 4);
    return (z > far * 2 ? far * 4 - z : z) - far;
  }

  // a player makes up their mind. Now and then one of them gets it wrong, so that the dog has something to do.
  think(i) {
    const bat = this.bats[i];
    const reach = this.Z - BAT.half;
    this.slip--;
    const wrong =
      (this.slip <= 0 && this.kind === 'ball') ||
      (this.hand && i === 0 && this.speed > 6.6 && this.rnd() < 0.2);
    const off = (this.rnd() - 0.5) * BAT.half * 1.5;
    bat.aim = clamp(this.meet(bat.side) + off, -reach, reach);
    if (wrong && !(this.hand && i === 1)) {
      const m = this.meet(bat.side);
      bat.aim = clamp(m + (m > 0 ? -1 : 1) * (BAT.half + BALL * 2.4), -reach, reach);
      const most = this.near ? (this.X < 3 ? 8 : 5) : 11; // hits until the next one
      this.slip = most + Math.floor(this.rnd() * (this.near ? 3 : 6));
    }
    this.bats[1 - i].aim = bat.aim * 0.25;
  }

  step(dt) {
    this.left += clamp(dt, 0, 0.25);
    while (this.left >= STEP) {
      this.left -= STEP;
      this.tick(STEP);
    }
  }

  tick(dt) {
    this.t += dt;
    this.bats.forEach((bat, i) => this.move(bat, i, dt));
    if (this.state === 'rally') this.fly(dt);
    else if (this.state === 'set') this.set(dt);
    else if (this.state === 'smoke') {
      this.wait += dt;
      for (const bat of this.bats) bat.aim = bat.z;
      if (this.wait > SMOKE) this.another();
    } else this.fetch(dt);
    if (this.kind === 'bomb') this.burn = Math.max(0, this.burn - dt / BURN);
    if (this.boom && (this.boom.t += dt) > 3) this.boom = null;
    if (this.dog.does === 'goes back') this.goHome(dt);
    const d = this.dog;
    this.hop(dt);
    d.glad = Math.max(0, d.glad - dt * 0.7);
    d.look = mix(d.look, clamp((this.ball.x - d.x) * 0.5, -1, 1), dt * 9);
  }

  move(bat, i, dt) {
    const reach = this.Z - BAT.half;
    const mine = i === 1 && this.hand;
    const aim = mine ? clamp(this.wish, -reach, reach) : bat.aim;
    const most = mine ? 15 : LEGS + Math.max(0, this.speed - SPEED) * 0.6;
    const want = clamp((aim - bat.z) * (mine ? 22 : 7), -most, most);
    bat.v += (want - bat.v) * Math.min(1, dt * (mine ? 30 : 14));
    bat.z = clamp(bat.z + bat.v * dt, -reach, reach);
    bat.run += Math.abs(bat.v) * dt;
    bat.kick = Math.max(0, bat.kick - dt * 4);
    bat.glad = Math.max(0, bat.glad - dt * 0.6);
    bat.sad = Math.max(0, bat.sad - dt * 0.5);
    bat.soot = Math.max(0, bat.soot - dt * 0.13);
  }

  // the ball rolls: turn it about the line across its way
  roll(vx, vz, dt) {
    const v = Math.hypot(vx, vz);
    if (v < 1e-4) return;
    const a = (v * dt) / BALL;
    const [x, z] = [vz / v, -vx / v];
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 - c;
    const r = [c + x * x * k, -z * s, x * z * k, z * s, c, -x * s, x * z * k, x * s, c + z * z * k];
    const m = this.ball.turn;
    const out = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        out.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]);
    this.ball.turn = out;
  }

  fly(dt) {
    const b = this.ball;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    this.fall(dt);
    this.roll(b.vx, b.vz, dt);
    const far = this.Z - BALL;
    if (Math.abs(b.z) > far) {
      b.z = Math.sign(b.z) * (2 * far - Math.abs(b.z));
      b.vz = -b.vz;
      this.tell('bounce', { x: b.x, z: b.z });
    }
    const edge = this.X - BAT.thick - BALL;
    const i = b.vx > 0 ? 1 : 0;
    const bat = this.bats[i];
    const past = b.x * bat.side - edge;
    if (past > 0 && past < 0.3) {
      const off = (b.z - bat.z) / (BAT.half + BALL);
      if (Math.abs(off) < 1) this.hit(bat, i, off, edge);
    } else if (past > 0.5) this.miss(bat, i);
  }

  hit(bat, i, off, edge) {
    const b = this.ball;
    if (this.kind === 'bomb' && this.burn === 0) return this.bang(bat, i);
    this.hits++;
    this.run++;
    if (i === 1 && this.hand) this.yours++;
    if (this.run > this.best) [this.best, this.bestYours] = [this.run, this.yours];
    this.speed = Math.min(TOP, this.speed + QUICKER);
    const angle = clamp(off * 0.85 + bat.v * 0.02, -0.95, 0.95);
    b.x = bat.side * edge;
    b.vx = -bat.side * Math.cos(angle) * this.speed;
    b.vz = Math.sin(angle) * this.speed;
    b.scuffs++;
    bat.kick = 1;
    if (this.armed) {
      Object.assign(this, { armed: false, kind: 'bomb', burn: 1 });
      this.tell('fuse', { x: b.x, z: b.z });
    }
    this.think(1 - i);
    this.tell('hit', { x: b.x, z: b.z, i, off });
  }

  miss(bat, i) {
    if (this.kind === 'bomb') return this.bang(bat, i);
    this.run = this.yours = 0;
    this.points[1 - i]++;
    this.state = 'missed';
    this.wait = 0;
    this.loser = i;
    bat.sad = 1;
    this.bats[1 - i].glad = 1;
    this.dog.does = 'chases';
    this.tell('miss', { x: this.ball.x, z: this.ball.z, i });
  }

  // the dog brings it back: out to the ball, across to Botch, and down it goes at his feet
  fetch(dt) {
    const [b, d] = [this.ball, this.dog];
    this.wait += dt;
    if (!b.held) {
      const stop = Math.exp(-dt * 2.4);
      b.vx *= stop;
      b.vz *= stop;
      b.x += b.vx * dt;
      b.z = clamp(b.z + b.vz * dt, -this.Z + BALL, this.Z - BALL);
      const wall = this.X + 0.62;
      if (Math.abs(b.x) > wall) {
        b.x = Math.sign(b.x) * wall;
        b.vx *= -0.3;
      }
      this.roll(b.vx, b.vz, dt);
    }
    for (const bat of this.bats) bat.aim = 0;
    const feet = -this.X + 0.8;
    const from = d.dir > 0 && d.x < feet + 0.5; // from behind him: past him first, then round
    const [tx, tz] =
      d.does === 'chases' ? [b.x - d.dir * 0.42, b.z] : [from ? feet + 0.6 : feet, this.bats[0].z];
    const long = this.trot(tx, tz, d.does === 'chases' ? DOG : DOG * 1.3, dt);
    if (d.does === 'chases' && long < 0.12) {
      d.does = 'brings';
      b.held = true;
      this.tell('bark', { x: d.x, z: d.z });
    } else if (d.does === 'brings') {
      this.roll(d.dir * 0.4, 0, dt);
      Object.assign(b, { x: d.x + d.dir * 0.42, z: d.z + 0.02, h: 0.17, vx: 0, vz: 0, vh: 0 });
      if (long < 0.05 && !from) {
        d.does = 'goes back';
        d.glad = 1;
        b.vh = 1.4;
        b.held = false;
        Object.assign(this, { state: 'set', wait: 0 });
        this.tell('drop', { x: b.x, z: b.z });
      }
    }
  }

  // there it lies, for a moment, and then he gives it a good one
  set(dt) {
    const b = this.ball;
    this.fall(dt);
    if ((this.wait += dt) < READY) return;
    this.bats[0].kick = 1;
    this.serve(1);
    this.tell('hit', { x: b.x, z: b.z, i: 0, off: 0 });
  }
  fall(dt) {
    const b = this.ball;
    b.h = Math.max(0, b.h + b.vh * dt);
    b.vh = b.h > 0 || b.vh > 0 ? b.vh - 9.8 * dt : 0;
  }

  // the ball comes straight at the dog: up, and let it pass
  hop(dt) {
    const [b, d] = [this.ball, this.dog];
    d.h = Math.max(0, d.h + d.vh * dt);
    d.vh = d.h > 0 || d.vh > 0 ? d.vh - 9.8 * dt : 0;
    if (d.h > 0 || this.state !== 'rally' || !['sits', 'goes back'].includes(d.does)) return;
    const [dx, dz] = [d.x - b.x, d.z - b.z];
    const v = Math.hypot(b.vx, b.vz);
    const soon = (dx * b.vx + dz * b.vz) / (v * v); // seconds until it is nearest
    const wide = Math.abs(dx * b.vz - dz * b.vx) / v; // and how far from here it passes
    if (soon > 0 && soon < 0.3 && wide < 0.46) d.vh = HOP;
  }

  // the dog goes one step towards a place, and says how far it still is
  trot(x, z, fast, dt) {
    const d = this.dog;
    const [dx, dz] = [x - d.x, z - d.z];
    const long = Math.hypot(dx, dz);
    const go = Math.min(long, fast * dt);
    if (long > 0.02) {
      d.x += (dx / long) * go;
      d.z += (dz / long) * go;
      d.run += go;
      if (Math.abs(dx) > 0.05) d.dir = Math.sign(dx);
    }
    return long;
  }

  // it walks back to its place while the next rally is already on
  goHome(dt) {
    const { x, z } = this.seat;
    if (this.trot(x, z, DOG * 0.6, dt) < 0.03) Object.assign(this.dog, { does: 'sits', dir: 1 });
  }
}
