/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A ball bounces inside a ring. A crescent on the rim goes round with the scroll and is always there in time, by a hair.
// Caught in its middle the ball goes back straight, near its edge the line bends. Crystals crack, then shatter.
// A tap is Blast: a ring of force runs out from the ball and shatters everything that has a crack.
//
//   bodies   BALL: angle is where it goes. TRAIL: where it was, life fades. PADDLE: on the rim, angle seen from the middle,
//            size is how long it is. CRYSTAL: life 1 whole, 0.5 cracked. SHARD: life runs out in 0.7 seconds
//   events   bounce (caught, or off a crystal: power 0.4), shatter, pop (a Blast)
//   more     toy.ring: { x, y, r }. toy.paddle: { angle, half } in radians. toy.flash: 1 when the last crystal goes, then fading
//            toy.mark: the outline the ball should draw, for an app that has no motion of its own
//
// Cost on an M2: under 0.02 ms a step.
import { STEP, Toy, clamp, smooth, turn } from './play.js';

export const BALL = 0;
export const TRAIL = 1;
export const PADDLE = 2;
export const CRYSTAL = 3;
export const SHARD = 4;

const SLOW = 0.9; // rooms a second at the first catch
const FAST = 1.6;
const FASTER = 0.05; // with each catch
const BEND = 1.05; // radians: as far as an edge catch turns the line
const HALF = 0.36; // radians: half of the crescent
const DASH = 4.6; // radians a second: the crescent waits until it has to be this quick
const TAIL = 14;
const PIECES = 10;
const LIVES = 0.7;
const BLAST = 1.9; // rooms a second
const BIG = 0.64; // of the stop: here Blast comes by itself, and it takes everything
const ALL = 9; // crystals, at most

// Where the crystals stand, in parts of the ring: [how far out, angle in turns]
const round = (n, r, from = 0) => Array.from({ length: n }, (_, i) => [r, from + i / n]);
const PATTERNS = [
  round(6, 0.42),
  [...round(3, 0.2, 0.25), ...round(6, 0.55)],
  [[0, 0], ...round(7, 0.48, 0.25)],
  [...round(4, 0.3, 0.125), ...round(4, 0.58)],
  [...round(3, 0.56, 0.75), ...round(3, 0.56, 0.68), ...round(3, 0.56, 0.82)],
];

export class Rim extends Toy {
  name = 'rim';

  constructor({ mark = '', ...options } = {}) {
    super({ ...options, most: 1 + TAIL + 1 + ALL + ALL * PIECES });
    this.mark = mark;
    this.telling = 96;
    this.paddle = { angle: this.roll.between(0.4, 2.6), half: HALF };
    this.ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0 };
    this.tail = [];
    this.shards = [];
    this.flash = 0;
    this.rally = 0;
    this.set = Math.floor(this.roll() * PATTERNS.length);
    this.grow();
    const a = this.paddle.angle;
    this.ball.x = Math.cos(a) * this.reach;
    this.ball.y = Math.sin(a) * this.reach;
    this.pick(a, this.crystals);
    this.aim(a);
  }

  fit(room) {
    super.fit(room);
    const was = this.ring?.r;
    this.ring = { x: 0.5, y: 0.5, r: 0.46 * Math.min(1, this.wide) };
    this.fat = this.ring.r * 0.055; // the ball
    this.reach = this.ring.r - this.fat * 1.6; // as far out as its middle gets
    if (!was) return;
    for (const one of [this.ball, ...this.crystals, ...this.shards])
      ((one.x *= this.ring.r / was), (one.y *= this.ring.r / was));
    this.look();
  }

  grow() {
    this.set = (this.set + 1 + Math.floor(this.roll() * (PATTERNS.length - 1))) % PATTERNS.length;
    const by = this.roll() * 2 * Math.PI;
    this.crystals = PATTERNS[this.set].map(([out, at]) => {
      const a = at * 2 * Math.PI + by;
      return {
        x: Math.cos(a) * out * this.ring.r,
        y: Math.sin(a) * out * this.ring.r,
        r: this.ring.r * 0.105,
        a: a + this.roll(),
        hits: 0,
        size: 0,
        jolt: 0,
      };
    });
  }

  // Off the crescent at angle `a`, along the line that was picked while the ball was still on its way there.
  aim(a) {
    this.head(a + Math.PI + this.bend);
  }

  // The next shot, from angle `a`: towards a crystal of these if one can be reached. The ball is caught off the middle
  // by as much as that line bends, so whoever watches sees why it goes there.
  pick(a, crystals) {
    const x = Math.cos(a) * this.reach;
    const y = Math.sin(a) * this.reach;
    const near = crystals
      .map((c) => turn(Math.atan2(c.y - y, c.x - x) - a - Math.PI))
      .filter((d) => Math.abs(d) < BEND);
    const to = near.length
      ? near[Math.floor(this.roll() * near.length)] + this.roll.between(-0.07, 0.07)
      : this.roll.between(-0.8, 0.8);
    this.bend = clamp(to, -BEND, BEND);
    this.off = (-this.bend / BEND) * 0.85 * HALF;
  }

  head(a) {
    const v = Math.min(FAST, SLOW + this.rally * FASTER);
    Object.assign(this.ball, { a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v });
    this.look();
  }

  // The whole line up to the next catch, bounces off crystals included. The crescent knows it, so it can take its time.
  look() {
    const b = { ...this.ball };
    const hits = new Map();
    const go = this.ring.r * 0.012;
    let way = 0;
    let long = 0;
    this.line = []; // pieces: { long, hit: the crystal at its end or null, vx, vy after it }
    while (way < 20 && Math.hypot(b.x, b.y) < this.reach + 1e-6) {
      b.x += (b.vx / b.v) * go;
      b.y += (b.vy / b.v) * go;
      way += go;
      long += go;
      const hit = this.crystals.find((c) => c.hits + (hits.get(c) ?? 0) < 2 && this.knock(b, c));
      if (!hit) continue;
      hits.set(hit, (hits.get(hit) ?? 0) + 1);
      this.line.push({ long, hit, vx: b.vx, vy: b.vy });
      long = 0;
    }
    this.line.push({ long, hit: null });
    this.way = way;
    this.meet = Math.atan2(b.y, b.x);
    this.pick(
      this.meet,
      this.crystals.filter((c) => c.hits + (hits.get(c) ?? 0) < 2),
    );
  }

  // Off a crystal, unless the ball is on its way out already.
  knock(b, c) {
    const dx = b.x - c.x;
    const dy = b.y - c.y;
    const near = c.r + this.fat;
    const d = Math.hypot(dx, dy) || 1e-6;
    const into = (b.vx * dx + b.vy * dy) / d;
    if (d > near || into >= 0) return false;
    b.vx -= (2 * into * dx) / d;
    b.vy -= (2 * into * dy) / d;
    return true;
  }

  crack(c, all = false) {
    c.hits = all ? 2 : c.hits + 1;
    c.jolt = 1;
    if (c.hits < 2) return this.say('bounce', ...this.spot(c), 0.4);
    this.say('shatter', ...this.spot(c), 1);
    const from = Math.atan2(c.y - this.ball.y, c.x - this.ball.x);
    for (let k = 0; k < PIECES; k++) {
      const a = from + this.roll.between(-1.6, 1.6);
      const v = this.roll.between(0.15, 0.95) * this.ring.r * 2;
      this.shards.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        a: this.roll() * 6,
        spin: this.roll.between(-12, 12),
        size: c.r * this.roll.between(0.35, 0.95),
        life: 1,
      });
    }
    while (this.shards.length > ALL * PIECES) this.shards.shift();
  }

  spot(p) {
    return [0.5 + p.x / this.wide, 0.5 + p.y];
  }

  tap() {
    this.blast(false);
  }

  blast(all) {
    const [x, y] = this.spot(this.ball);
    this.force = {
      what: 'blast',
      x,
      y,
      reach: 0,
      power: 1,
      all,
      from: { x: this.ball.x, y: this.ball.y },
      met: new Set(),
    };
    this.say('pop', x, y, all ? 4 : 2);
  }

  tick() {
    if (this.progress < 0.3) this.done = false;
    if (this.progress >= BIG && this.progress < 0.95 && !this.done) {
      this.done = true;
      this.blast(true);
    }
    this.fly();
    this.spread();
    this.flash *= 0.93;
    for (const c of this.crystals) {
      c.size += (1 - c.size) * 0.25;
      c.jolt *= 0.8;
    }
    this.shards = this.shards.filter((s) => (s.life -= STEP / LIVES) > 0);
    for (const s of this.shards) {
      s.x += s.vx * STEP;
      s.y += s.vy * STEP;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.a += s.spin * STEP;
    }
    this.draw();
  }

  // Everything counts in length of way and not in time, so the crescent is right at any speed.
  fly() {
    const b = this.ball;
    const quick = 1 + Math.min(0.5, Math.abs(this.speed) * 0.3);
    let go = b.v * quick * STEP;
    this.tail.unshift([b.x, b.y]);
    if (this.tail.length > TAIL) this.tail.pop();
    this.steer(go);
    while (go > 0) {
      const piece = this.line[0];
      const part = Math.min(go, piece.long);
      b.x += (b.vx / b.v) * part;
      b.y += (b.vy / b.v) * part;
      go -= part;
      piece.long -= part;
      this.way -= part;
      if (piece.long > 1e-7) continue;
      this.line.shift();
      if (!piece.hit) {
        this.caught();
        continue;
      }
      Object.assign(b, { vx: piece.vx, vy: piece.vy, a: Math.atan2(piece.vy, piece.vx) });
      this.crack(piece.hit);
    }
    this.sweepUp();
  }

  steer(go) {
    const p = this.paddle;
    const left = (this.way / go) * STEP; // seconds
    const to = turn(this.meet - this.off - p.angle);
    if (left < STEP * 1.05) p.angle += to;
    else if (Math.abs(to) / left > DASH) p.angle += (to / left) * STEP;
    else p.angle += clamp(this.speed * Math.PI, -DASH, DASH) * STEP + clamp(to, -0.8, 0.8) * STEP; // half a turn for a screen
    p.angle = turn(p.angle);
  }

  caught() {
    const b = this.ball;
    const a = Math.atan2(b.y, b.x);
    b.x = Math.cos(a) * this.reach;
    b.y = Math.sin(a) * this.reach;
    this.paddle.angle = turn(a - this.off); // it is there already, but for a hair
    this.say('bounce', ...this.spot(b), 1);
    this.rally++;
    if (!this.crystals.length) this.grow();
    this.aim(a);
  }

  // What is broken is gone. After the last one the ring flashes, and at the next catch new ones grow.
  sweepUp() {
    if (!this.crystals.length) return;
    this.crystals = this.crystals.filter((c) => c.hits < 2);
    if (this.crystals.length) return;
    this.flash = 1;
    this.rally = 0;
  }

  spread() {
    const f = this.force;
    if (!f) return;
    f.reach += BLAST * STEP;
    f.power = clamp(1.15 - f.reach / (this.ring.r * 2.2));
    let changed = false;
    for (const c of this.crystals) {
      if (f.met.has(c) || Math.hypot(c.x - f.from.x, c.y - f.from.y) > f.reach) continue;
      f.met.add(c);
      this.crack(c, f.all || c.hits > 0);
      changed = true;
    }
    if (changed) {
      this.sweepUp();
      this.look();
    }
    if (!f.power) this.force = null;
  }

  draw() {
    const cx = this.wide / 2;
    const { ball: b, paddle: p, ring } = this;
    const bodies = [];
    for (const c of this.crystals)
      bodies.push([
        c.x,
        c.y,
        c.a + c.jolt * 0.3,
        c.r * 2 * smooth(c.size) * (1 + c.jolt * 0.15),
        CRYSTAL,
        c.hits ? 0.5 : 1,
        0,
        0,
      ]);
    for (let i = 0; i < ALL; i++) this.set8(i, bodies[i], cx);
    const at = ALL;
    for (let i = 0; i < ALL * PIECES; i++) {
      const s = this.shards[i];
      this.set8(at + i, s && [s.x, s.y, s.a, s.size, SHARD, s.life, s.vx, s.vy], cx);
    }
    const next = at + ALL * PIECES;
    for (let i = 0; i < TAIL; i++) {
      const t = this.tail[TAIL - 1 - i];
      const life = (i + 1) / (TAIL + 1);
      this.set8(next + i, t && [t[0], t[1], b.a, this.fat * 2 * (0.3 + 0.6 * life), TRAIL, life, 0, 0], cx);
    }
    this.set8(
      next + TAIL,
      [Math.cos(p.angle) * ring.r, Math.sin(p.angle) * ring.r, p.angle, 2 * p.half * ring.r, PADDLE, 1, 0, 0],
      cx,
    );
    this.set8(next + TAIL + 1, [b.x, b.y, b.a, this.fat * 2, BALL, 1, b.vx, b.vy], cx);
  }

  set8(i, body, cx) {
    if (!body) return this.drop(i);
    this.put(i, cx + body[0], 0.5 + body[1], ...body.slice(2));
  }

  // The ball scatters what lies here from another toy.
  sweep(b, i, t) {
    if (t > 0.12) return;
    const a = Math.atan2(b[i + 1] - 0.5, b[i] - 0.5) + ((i % 40) - 20) * 0.02;
    b[i + 6] = Math.cos(a) * 1.5;
    b[i + 7] = Math.sin(a) * 1.5;
  }
}
