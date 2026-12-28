/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's corner: the bomb, an enormous tight coil with a spring for a fuse; the two who work there; and what an app looks like in paper.
import { Sheet, soft } from './sheet.js';
import { botch, fetch, gait } from './crew.js';
import { Marks } from './marks.js';
import { clamp, TAU } from '../kit/shape.js';

const { cos, sin, PI, hypot, exp } = Math;
const [BLACK, SMOKE, ORANGE, AMBER] = ['#1b1824', '#3a3548', '#f2701d', '#ffb12e'];
const PARTY = ['#ffc21e', '#f0365a', '#17a8a0', '#ff7a2b', '#7a3cc4', '#1f83d6'];
const BURN = 1.7; // seconds from the light to the bang
const LOOSE = 1.9; // how long everything lies about in ribbons

export class Studio extends Sheet {
  /* plan: { bomb: [x, y, r], crew: [x, y, size, how far apart], mark: [x, y, w, h], fuse: [which way, how long], right: how far the dog may run } */
  constructor(box, plan, apps, sizes, say, initial) {
    super(box, sizes, 404);
    const { u, h } = this;
    this.say = say;
    this.plan = plan;
    const [bx, by, R] = plan.bomb;
    this.bomb = { x: bx, y: by, r: R };
    this.round(bx, by, R, {
      tight: true,
      turns: R / (2 * u),
      a: BLACK,
      b: SMOKE,
      split: 0.16,
      h: h * 1.5,
      jumps: R * 2.1,
    });
    // what was wound up in it: bright strips that nobody sees before the bang
    for (let i = 0; i < 22; i++) {
      const r = R * (0.22 + 0.3 * this.random());
      const [way, far] = [i * 2.4, R * (1.25 + 1.9 * this.random())];
      let dx = cos(way) * far;
      // not over his words
      const most = plan.right - bx - r;
      if (dx > most) dx = most - this.random() * R * 1.6;
      this.coil({
        x: bx,
        y: by,
        r,
        inner: 4 * u,
        turns: 2 + 2.4 * this.random(),
        turn: this.random() * TAU,
        a: PARTY[i % PARTY.length],
        h: h * (0.9 + 0.5 * this.random()),
        z: h * 0.6,
        spare: true,
        to: [dx, sin(way) * far * 0.8],
      });
    }
    this.coil({
      x: bx,
      y: by,
      r: R + 9 * u,
      inner: R + 2.5 * u,
      turns: 3.2,
      to: [-R * 0.9, -R * 0.7],
      a: ORANGE,
      b: AMBER,
      split: 0.4,
      h: h * 1.75,
    });
    this.#crack(bx, by, R);
    // the collar, and the fuse that comes out of it
    const [a, c] = [plan.fuse[0], R + 13 * u];
    const [nx, ny] = [bx + cos(a) * c, by + sin(a) * c];
    for (let i = -1; i <= 1; i++)
      this.round(
        nx + cos(a + PI / 2) * i * R * 0.13 + cos(a) * R * 0.06,
        ny + sin(a + PI / 2) * i * R * 0.13 + sin(a) * R * 0.06,
        R * 0.068,
        { tight: true, a: BLACK, h: h * 1.6 },
      );
    const long = R * plan.fuse[1];
    const spring = Array.from({ length: 90 }, (_, i, t = i / 89) => {
      const [d, w] = [R * 0.12 + long * t, R * 0.15 * sin(t * TAU * 3.5) * Math.min(1, t * 6)];
      const b = a + 0.45 * t;
      return [nx + cos(b) * d - sin(b) * w, ny + sin(b) * d + cos(b) * w];
    }).reverse();
    this.fuse = this.strip(spring, { a: '#c9a06a', h: h * 1.1 });
    this.spark = [];
    const [sx, sy] = spring[0];
    for (let i = 0; i < 9; i++) {
      const b = (i / 9) * TAU;
      const r = R * (i % 2 ? 0.085 : 0.12);
      this.spark.push(
        this.drop(sx + cos(b) * (r + R * 0.05), sy + sin(b) * (r + R * 0.05), r, b, 0.5, {
          a: i % 2 ? '#ffd84a' : ORANGE,
          turns: 2.6,
          h: h * 1.5,
        }),
      );
    }
    this.spark.push(this.round(sx, sy, R * 0.05, { tight: true, a: '#fff2c0', h: h * 1.8 }));
    this.bombEnd = this.list.length;
    this.bombStrips = this.strips.slice();
    this.petal = [];
    for (let i = 0; i < 14; i++) {
      const a = (TAU * i) / 14,
        d = R * 0.68;
      this.petal.push(
        this.drop(bx + d * cos(a), by + d * sin(a), R * 0.43, a, 0.43, {
          hidden: true,
          a: PARTY[i % PARTY.length],
          b: '#fff1d9',
          split: 0.56,
          h: h * 1.24,
        }),
      );
    }
    this.round(bx, by, R * 0.3, {
      tight: true,
      hidden: true,
      a: '#ee8525',
      b: '#fff4a1',
      split: 0.42,
      h: h * 1.54,
    });
    this.flowerEnd = this.list.length;
    this.spinning = 0;
    // the two, and the strip between them
    const [cx, cy, s, wide] = plan.crew;
    this.robot = botch(this, cx, cy, s);
    this.dog = fetch(this, cx + wide, cy, s * 0.86);
    const [hx, hy] = this.robot.hand;
    this.reel = { x: hx + s * 0.1, y: hy - s * 0.03 };
    this.roll = this.round(this.reel.x, this.reel.y, s * 0.15, {
      tight: true,
      a: '#ffc93c',
      b: '#f08a24',
      split: 0.4,
      h: h * 1.35,
    });
    const [mx, my] = this.dog.mouth;
    const end = [Math.max(plan.right, mx + 30), my];
    this.pull = this.strip(
      soft([
        end,
        [mx, my],
        [(mx + this.reel.x) / 2, Math.min(my, this.reel.y) - s * 0.1],
        [this.reel.x + s * 0.04, this.reel.y - s * 0.15],
      ]),
      { a: '#ffc93c', h: h * 0.95 },
    );
    this.ground = this.strip(
      [
        [cx - s * 0.6, cy - 4 * u],
        [cx + wide + s * 0.9, cy - 4 * u],
      ],
      { a: '#5a3a22', h: h * 0.9 },
    );
    this.done();
    const slot = new Map(this.coils.list.map((k, i) => [k.mark, i]));
    this.sparks = this.spark.map((i) => slot.get(i));
    this.petal = this.petal.map((i) => slot.get(i));
    this.reeled = slot.get(this.roll);
    this.robot.ready();
    this.dog.ready();
    this.end = [mx, my];
    this.time = 0;
    this.lit = -1;
    this.loose = -1;
    this.run = 0;
    this.jump = 0;
    this.marks = apps.length ? new Marks(box, plan.mark, apps, sizes) : null;
    this.select(initial, true);
  }
  /* the crack of the studio's mark, set on edge across the bomb */
  #crack(x, y, R) {
    const { u, h } = this;
    const line = [[0.92, 0.62], [0.6, 0.27], [0.33, 0.36], [-0.04, -0.07], [-0.46, -0.01]]; // prettier-ignore
    const wide = [0.1, 0.13, 0.13, 0.12, 0];
    // out from the line to one side, across the corners
    const beside = (k, side) => {
      const [[ax, ay], [bx, by]] = [line[Math.max(0, k - 1)], line[Math.min(line.length - 1, k + 1)]];
      const d = hypot(bx - ax, by - ay);
      const [p, q] = line[k];
      const w = side * wide[k];
      return [x + (p - ((by - ay) / d) * w) * R, y + (q + ((bx - ax) / d) * w) * R];
    };
    const [one, other] = [1, -1].map((side) => line.map((_, k) => beside(k, side)));
    this.strip([...one, ...other.reverse()], { a: ORANGE, h: h * 2.05, gap: 5 * u }, true);
    this.strip(line.slice(0, 4).map(([p, q]) => [x + p * R, y + q * R]), { a: AMBER, h: h * 1.9, gap: 4 * u }); // prettier-ignore
  }
  /* the dog has got this far, 0 to 1, with the end of the strip */
  pose(k, step = 0) {
    const { robot, dog, plan, time, jump } = this;
    const room = Math.max(0, plan.right - this.dog.spot.x - plan.crew[2] * 0.5);
    const x = room * k;
    gait(dog, step, 0.55);
    const { body, head, tail, ear, ear2 } = dog.by;
    for (const n of ['near1', 'near2', 'far1', 'far2', 'body']) dog.by[n].x = x;
    head.turn = 0.05 * sin(time * 3) + 0.1 * k;
    tail.turn = 0.35 * sin(time * 11);
    ear.turn = 0.18 * sin(time * 5) - 0.5 * k;
    ear2.turn = 0.14 * sin(time * 5 + 1);
    body.y += jump * 24;
    dog.pose();
    robot.by.body.turn = 0.03 * sin(time * 2.1) - 0.05 * k;
    robot.by.head.turn = 0.06 * sin(time * 1.7) + (this.lit >= 0 ? 0.12 * sin(time * 31) : 0);
    robot.by.arm.turn = 0.1 * sin(time * 6.4);
    robot.by.other.turn = this.lit >= 0 ? -1.4 : -0.25 + 0.2 * sin(time * 1.9);
    robot.pose();
    // the strip is as long as the way between them, and the roll as large as what is left
    const { live } = this.pull;
    const [px] = this.end;
    const at = this.pull.points.findIndex((p) => p[0] <= px + x);
    live.back = Math.max(0, at) * 2.5;
    this.springs.place(this.reeled, 0, 0, -(k * 9));
    this.springs.hold(this.reeled, 1.08 - 0.3 * k, 0, 0, -(k * 9));
  }
  select(i, quick) {
    if (!this.marks) {
      this.pose(0.55);
      return;
    }
    this.lit = this.loose = -1;
    this.fuse.live.back = -1;
    this.flower = !this.marks.list[i]?.spell?.[0];
    for (const c of this.coils.list) {
      if (c.mark < this.bombEnd) c.hidden = this.flower;
      else if (c.mark < this.flowerEnd) c.hidden = !this.flower;
    }
    for (const s of this.bombStrips) s.live.hidden = this.flower;
    this.springs.home();
    this.pose(0.55);
    this.marks.turn(i, false, quick);
    this.spinning = quick ? 0 : 0.6;
    if (this.flower) this.open(this.time);
    this.springs.tick(0);
  }
  open(t) {
    const { x, y, r } = this.bomb;
    const role = this.marks.list[this.marks.i]?.motion;
    const angle = role === 'attract' ? 0.16 * sin(t * 2) : t * 0.56;
    for (let i = 0; i < this.petal.length; i++) {
      const n = this.petal[i],
        c = this.coils.list[n];
      const a = (TAU * i) / this.petal.length + angle + this.spinning * 1.86;
      const d = r * (0.68 + this.spinning * 0.11 + 0.06 * sin(t * 3 + i));
      this.springs.place(n, x + d * cos(a) - c.x, y + d * sin(a) - c.y, angle + this.spinning * 1.86);
    }
  }
  spin(quick) {
    this.marks.turn(this.marks.i, !this.marks.late, quick);
    this.spinning = quick ? (this.spinning ? 0.0 : 0.64) : 1;
    this.open(this.time);
    this.springs.tick(0);
    this.say('roll', { x: this.bomb.x });
  }
  light() {
    if (this.lit >= 0 || this.loose >= 0) return false;
    this.lit = 0;
    this.say('hiss', { x: this.bomb.x });
    return true;
  }
  /* a touch on one of them */
  press(who) {
    if (who === 'dog') this.jump = 1;
    if (who === 'robot') this.robot.by.head.y = 14;
    this.say(who === 'dog' ? 'bark' : 'hello', { x: who === 'dog' ? this.dog.spot.x : this.robot.spot.x });
  }
  get shown() {
    return [this, ...(this.marks?.sheets ?? [])];
  }
  /* every coil in these sheets lets go of its shape: out from (x, y) */
  fly(sheets, x, y) {
    for (const s of sheets) s.springs.fly(x, y);
    for (const s of sheets) for (const r of s.strips ?? []) r.live && (r.live.flown = Math.random());
  }
  tick(dt, near) {
    this.time += dt;
    let moving = near;
    if (near) {
      // he winds it in, and off the dog goes with it again
      this.run += dt * 0.24;
      const w = this.run % 1;
      const k = w < 0.42 ? (w / 0.42) ** 0.8 : 1 - clamp((w - 0.5) / 0.42);
      const speed = w < 0.42 ? 9 : w > 0.5 && w < 0.92 ? -5 : 0;
      this.step = (this.step ?? 0) + (speed * dt) / TAU;
      this.jump *= exp(-dt * 5);
      this.robot.by.head.y *= exp(-dt * 9);
      if (this.loose < 0) this.pose(k * 0.9, this.step);
      if (this.flower) {
        this.spinning = Math.max(0, this.spinning - dt * 1.2);
        this.open(this.time);
      }
    }
    if (this.lit >= 0) {
      this.lit += dt / BURN;
      const { live } = this.fuse;
      live.back = live.long * clamp(this.lit);
      const p = this.fuse.points[Math.min(this.fuse.points.length - 1, Math.floor(live.back / 2.5))];
      const [x, y] = this.fuse.points[0];
      this.sparks.forEach(
        (i, k) =>
          this.springs.place(i, p[0] - x, p[1] - y, 0) ||
          this.springs.poke(i, 2.2 * sin(this.time * 40 + k * 2)),
      );
      moving = true;
      if (this.lit >= 1) {
        this.lit = -1;
        this.loose = 0;
        this.bang?.();
      }
    }
    if (this.loose >= 0) {
      this.loose += dt;
      moving = true;
      if (this.loose > LOOSE) {
        this.loose = -1;
        this.fuse.live.back = -1;
        this.sparks.forEach((i) => this.springs.place(i, 0, 0, 0));
        this.after?.();
      }
    }
    moving = this.springs.tick(dt) || moving;
    if (this.marks) moving = this.marks.tick(dt) || moving;
    return moving;
  }
  hit(x, y) {
    const on = (p, k = 1) => hypot(x - p.x, y - p.y) < p.r * k;
    if (on(this.bomb, 1.18)) return 'bomb';
    // The paper letters and emblem answer the same way as the action button.
    const [mx, my, w, h] = this.plan.mark;
    if (
      this.marks &&
      Math.abs(y - my) < h * 0.53 &&
      Math.abs(x - mx) < (this.flower ? Math.min(w, h) : w) * 0.51
    )
      return 'bomb';
    const { dog, robot } = this;
    if (on({ ...dog.spot, x: dog.spot.x + dog.by.body.x })) return 'dog';
    return on(robot.spot) ? 'robot' : null;
  }
}
