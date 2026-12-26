/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One of the two, as something that runs, jumps, lands and hangs. Knows nothing of the lead or of who is steering.
// Lengths are in Botch's: he is about one unit tall. Speeds are in units a second.
const rise = (height, time) => ({ g: (2 * height) / time ** 2, v: (2 * height) / time }); // gravity and take-off speed for a jump this high, reached in this time

/** What each of them can do. These numbers are the feel of the game. */
export const BOTCH = {
  name: 'robot',
  r: 0.27,
  tall: 0.98,
  mass: 2.6,
  run: 4.9,
  start: 34, // how hard it gets going, on the ground
  stop: 46,
  turn: 70,
  air: 22,
  jump: rise(1.5, 0.34),
  reach: 0.42, // a ledge this far above the feet is still caught
};
export const FETCH = {
  name: 'dog',
  r: 0.25,
  tall: 0.62,
  mass: 1,
  run: 8,
  start: 62,
  stop: 58,
  turn: 105,
  air: 40,
  jump: rise(2.75, 0.4),
  reach: 0.5,
};

const FALL = 1.55; // falling is heavier than rising
const CUT = 0.42; // what is left of the rise when the button is let go early
const HANG = 0.55; // gravity at the very top, while the button is held
const COYOTE = 0.1; // still allowed to jump this long after the edge
const BUFFER = 0.13; // a jump pressed this early still counts on landing
const FASTEST = 21; // falling
const STEEP = 0.6; // the least upward part of a floor's direction: about 53 degrees
const SNAP = 0.16; // how far down the feet reach to stay on a slope
const PRESS = 0.6; // keeps the feet down
const KICK = [6.2, 3.2]; // off a wall, while hanging on the lead

export class Body {
  constructor(kind, shapes, x, y) {
    this.kind = kind;
    this.shapes = shapes;
    this.put(x, y);
  }

  put(x, y) {
    this.x = x;
    this.y = y; // the feet
    this.vx = this.vy = this.fell = 0;
    this.face = 1;
    this.ground = null; // which way the floor points, or null in the air
    this.wall = 0; // -1 or 1 while touching one
    this.since = 9; // seconds since the feet left the ground
    this.asked = 9; // seconds since jump was pressed
    this.rising = false; // a jump whose button is still held
    this.climb = null; // pulling itself over an edge
    this.landed = 0; // how hard it came down, for squash and dust; read and cleared by the picture
    this.leapt = false;
  }

  get middle() {
    return [this.x, this.y + this.kind.tall * 0.5];
  }

  /** `want`: { move: -1…1, jump: held, press: just pressed }. `hung` is true while the lead carries the weight. */
  step(dt, want, hung = false) {
    const k = this.kind;
    if (this.climb) return this.#over(dt);
    this.asked = want.press ? 0 : this.asked + dt;
    this.since = this.ground ? 0 : this.since + dt;
    const { move } = want;
    if (move) this.face = Math.sign(move);
    if (this.asked < BUFFER && this.since < COYOTE && !this.rising) this.jump();
    if (hung && want.press && this.wall) this.#kick();
    if (this.rising && this.vy <= 0) this.rising = false;
    if (this.rising && !want.jump) {
      this.vy *= CUT;
      this.rising = false;
    }
    if (this.ground) {
      const goal = move * k.run;
      const rate = !move ? k.stop : Math.sign(this.vx) === -Math.sign(move) ? k.turn : k.start;
      this.vx = toward(this.vx, goal, rate * dt);
      const [nx, ny] = this.ground;
      this.vy = (-this.vx * nx) / ny - ny * PRESS; // along the floor, and a little straight into it
      this.vx -= nx * PRESS;
    } else {
      if (!hung) this.vx = toward(this.vx, move ? move * k.run : 0, (move ? k.air : k.air * 0.35) * dt);
      const top = want.jump && Math.abs(this.vy) < 1.4 ? HANG : 1;
      this.vy = Math.max(this.vy - k.jump.g * (this.vy < 0 && !hung ? FALL : 1) * top * dt, -FASTEST);
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.touch(dt);
    if (move && !this.ground && this.wall === Math.sign(move) && this.vy < 5) this.catch(k.reach);
  }

  jump(speed = this.kind.jump.v) {
    this.vy = speed;
    this.ground = null;
    this.rising = true;
    this.since = this.asked = 9;
    this.leapt = true;
  }

  /** Hanging against a wall: push off it with both feet. */
  #kick() {
    this.vx = -this.wall * KICK[0];
    this.vy = Math.max(this.vy, KICK[1]);
    this.face = -this.wall;
    this.asked = 9;
    this.leapt = true;
  }

  /** Push out of whatever it is in, and find out what it stands on. */
  touch(dt = 0) {
    const was = this.ground; // null too when it has just jumped
    this.walks = !!was;
    this.ground = null;
    this.wall = 0;
    this.#push(dt);
    if (!this.ground && was) {
      const y = this.y;
      const v = [this.vx, this.vy];
      this.y -= SNAP; // over the brow of a slope: reach down for it
      this.#push(dt);
      if (!this.ground) {
        this.y = y;
        [this.vx, this.vy] = v;
      } else [this.vx] = v;
    }
    if (this.ground) {
      if (!was) this.landed = Math.max(this.landed, -this.fell);
      this.rising = false;
    }
    this.fell = this.vy;
  }

  #push(dt) {
    const { r, tall } = this.kind;
    let left = false;
    let right = false;
    let leans = false;
    for (let turn = 0; turn < 5; turn++) {
      let deep = 1e-5;
      let hit = null;
      for (const at of tall > r * 2.6 ? [r, tall - r] : [r]) {
        const cx = this.x;
        const cy = this.y + at;
        for (const e of this.shapes.edges(cx - r, cy - r, cx + r, cy + r)) {
          const dx = e.b[0] - e.a[0];
          const dy = e.b[1] - e.a[1];
          const k = Math.min(1, Math.max(0, ((cx - e.a[0]) * dx + (cy - e.a[1]) * dy) / (dx * dx + dy * dy)));
          const ox = cx - e.a[0] - dx * k;
          const oy = cy - e.a[1] - dy * k;
          const side = ox * e.n[0] + oy * e.n[1];
          if (
            e.one &&
            (at !== r || (this.vy > 0.01 && !this.walks) || side < r - 0.09 - Math.abs(this.vy) * dt * 2)
          )
            continue;
          const far = Math.hypot(ox, oy);
          if (far > r) continue;
          if (side < 0 && (k <= 0 || k >= 1)) continue; // behind a corner: the other edge deals with it
          const d = side < 0 ? r + far : r - far;
          if (d > deep) {
            deep = d;
            const n = side < 0 || far < 1e-6 ? e.n : [ox / far, oy / far];
            hit = n;
          }
        }
      }
      if (!hit) break;
      this.x += hit[0] * deep;
      this.y += hit[1] * deep;
      const into = this.vx * hit[0] + this.vy * hit[1];
      if (into < 0) {
        this.vx -= hit[0] * into;
        this.vy -= hit[1] * into;
      }
      if (hit[1] > STEEP) this.ground = hit;
      else {
        if (Math.abs(hit[0]) > 0.7) this.wall = -Math.sign(hit[0]);
        if (hit[0] > 0.3) left = true;
        if (hit[0] < -0.3) right = true;
        if (hit[1] > 0.05) leans = true;
      }
    }
    // stuck fast between two walls that lean apart: that will do to jump from, but must not catch the jump itself
    if (!this.ground && left && right && leans && this.vy <= 0) this.ground = [0, 1];
  }

  /** Take hold of an edge no higher than `reach` above the feet, and go over it. */
  catch(reach, side = this.wall) {
    const { r, tall } = this.kind;
    if (!side || this.climb) return false;
    const x = this.x + side * (r + 0.2);
    const top = this.shapes.floor(x, this.y + reach);
    if (top === null || top < this.y + 0.02) return false;
    for (const e of this.shapes.edges(x - r, top + 0.05, x + r, top + tall))
      if (!e.one && Math.min(e.a[1], e.b[1]) > top + 0.04) return false; // no room
    this.climb = {
      from: [this.x, this.y],
      to: [x, top + 0.005],
      t: 0,
      time: 0.1 + 0.16 * Math.max(0.3, (top - this.y) / 0.6),
    };
    this.face = side;
    this.vx = this.vy = 0;
    this.rising = false;
    return true;
  }

  #over(dt) {
    const c = this.climb;
    c.t = Math.min(1, c.t + dt / c.time);
    const up = Math.min(1, c.t / 0.62);
    const on = Math.max(0, (c.t - 0.42) / 0.58);
    this.y = c.from[1] + (c.to[1] - c.from[1]) * Math.sin((up * Math.PI) / 2);
    this.x = c.from[0] + (c.to[0] - c.from[0]) * on * on * (3 - 2 * on);
    if (c.t < 1) return;
    this.climb = null;
    this.vx = this.face * this.kind.run * 0.45;
    this.ground = [0, 1];
  }
}

const toward = (v, goal, by) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
