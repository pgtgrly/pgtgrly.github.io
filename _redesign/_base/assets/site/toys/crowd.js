/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few figures run towards you down a road, through a gate that says +10, and thirteen come out. The next says x3.
// Beside each gate stands a worse one, and the crowd changes its mind at the last moment. Scrolling is its speed.
// A tap is the magnet: everything loose flies to it and hangs there in a ball. Another tap, or waiting, flings it out.
//
//   bodies   RUNNER: angle is his lean, or how far he has tumbled in the air. COIN: angle is its spin
//            GATE: one panel, as wide as toy.gates[who].wide says, standing on y. Life glows for a moment when it is run through
//   events   gate (power: how many run on), pull, fling, land (they are back on their feet)
//   more     toy.gates: { text, side, far, wide, good }. toy.at(side, far): where a place on the road is seen, [x, y, scale],
//            with side from -1 to 1 and far from 0 (in front) to 1. toy.force while the magnet pulls
//
// Bodies come from back to front, so draw them in their order and nobody stands on somebody else's head.
// Cost on an M2: 0.1 ms a step with 240 bodies.
import { STEP, Toy, apart, clamp, mix, smooth } from './play.js';

export const RUNNER = 0;
export const COIN = 1;
export const GATE = 2;

const HIGH = 1 / 14; // of the room: a figure in front
const DEEP = 6; // at the back he is 1 / (1 + DEEP) of that
const HORIZON = 0.07; // where the road would end, if it went on for ever
const CAMERA = 1.3; // the road is DEEP times this long, in heights of the room
const APART = 0.55; // of a figure: the distance they keep
const PACE = 0.2; // of the road, each second, when nobody scrolls
const PULL = 0.8; // seconds until all hang in the ball
const HANG = 0.8; // and how long it holds without another tap
const FLING = 1.6; // rooms a second
const AGAIN = 0.24; // of the road between one group and the next
const CROWDED = 0.3; // of their pace, where the road ends at your feet
const BIG = 0.64; // of the stop: here the magnet comes by itself
const COINS = 9;
const PANEL = 0.17; // a gate in front, in heights of the room

// 13 = after('+10', 3), 39 = after('x3', 13)
export function after(text, n) {
  const by = Number(String(text).slice(1)) || 0;
  const how = String(text)[0];
  if (how === '+') return n + by;
  if (how === 'x' || how === '×') return n * by;
  if (how === '-' || how === '−') return Math.max(1, n - by);
  return how === '÷' || how === '/' ? Math.max(1, Math.floor(n / (by || 1))) : n;
}
// What stands beside a good gate: something that sounds nice and is worse.
const worse = (text) => (text[0] === '+' ? `−${Math.max(2, Math.round(Number(text.slice(1)) * 0.8))}` : '+2');

export class Crowd extends Toy {
  name = 'crowd';

  constructor({ gates = ['+10', 'x3'], start = 3, ...options } = {}) {
    const most = (options.level ?? 'full') === 'full' ? 240 - COINS - 4 : 90;
    super({ ...options, most: most + COINS + 4 });
    this.start = start;
    this.people = most;
    this.telling = 210; // three, thirteen and thirty-nine are all to be seen
    // The better one is now on this side and now on that.
    this.gates = [].concat(
      ...gates.slice(0, 2).map((g, row) => {
        const [good, bad] = Array.isArray(g) ? g : [String(g), worse(String(g))];
        const far = gates.length > 1 ? [0.4, 0.13][row] : 0.25;
        const side = row % 2 ? 1 : -1;
        return [
          { text: good, good: true, side, far, row, lit: 0 },
          { text: bad, good: false, side: -side, far, row, lit: 0 },
        ];
      }),
    );
    this.rows = this.gates.filter((g) => g.good);
    const blank = () => new Float32Array(most);
    // On the road: x from the middle, z along it, both in heights of the room. In the air: ax, ay and a speed.
    Object.assign(this, {
      x: blank(),
      z: blank(),
      ax: blank(),
      ay: blank(),
      avx: blank(),
      avy: blank(),
      spin: blank(),
      size: blank(),
    });
    this.group = new Int16Array(most).fill(-1); // -1: nobody
    this.groups = [];
    this.pulling = 0;
    this.flying = 0;
    this.coins = Array.from({ length: COINS }, (_, i) => ({
      side: this.roll.between(-0.9, 0.9),
      far: 0.05 + i * 0.09,
      back: 0,
      life: 1,
    }));
    for (const far of [0.46, 0.7, 0.94]) this.send(far); // the first ones are at the gate within a second
  }

  fit(room) {
    super.fit(room);
    this.half = Math.min(this.wide * 0.46, 0.5); // half the road in front, in heights of the room
  }

  at(side, far, up = 0) {
    const scale = 1 / (1 + DEEP * far);
    return [
      0.5 + (side * this.half * scale) / this.wide,
      HORIZON + (1 - HORIZON) * scale - up * scale,
      scale,
    ];
  }

  // How many come out in the end, so that a group is only sent when there is room for all of it.
  get whole() {
    return this.rows.reduce((n, g) => after(g.text, n), this.start);
  }

  send(far = 1) {
    const g = { far, says: this.start, row: 0, side: 0, n: 0, made: 0, left: 0 };
    this.groups.push(g);
    for (let i = 0; i < this.start; i++)
      this.add(g, this.roll.between(-0.05, 0.05), far * DEEP * CAMERA + this.roll.between(0, 0.09));
    g.side = this.rows.length ? -this.rows[0].side : 0; // they set out for the wrong one
  }

  add(g, x, z) {
    const i = this.group.indexOf(-1);
    if (i < 0) return -1;
    this.group[i] = this.groups.indexOf(g);
    this.x[i] = x;
    this.z[i] = z;
    this.size[i] = 0;
    g.n++;
    return i;
  }

  tap(x, y) {
    if (this.pulling && this.pulling < PULL + HANG)
      this.pulling = Math.max(this.pulling, PULL + HANG); // let go
    else this.pull(x, y);
  }

  pull(x, y) {
    this.pulling = STEP;
    this.flying = 0;
    this.force = { what: 'magnet', x, y: clamp(y, 0.16, 0.8), reach: 0.9, power: 0 };
    this.say('pull', x, y, 1);
    for (let i = 0; i < this.people; i++) {
      if (this.group[i] < 0) continue;
      const [sx, sy, scale] = this.at(this.x[i] / this.half, this.z[i] / (DEEP * CAMERA));
      this.ax[i] = sx * this.wide;
      this.ay[i] = sy - HIGH * scale * 0.5;
      this.avx[i] = this.avy[i] = 0;
      this.spin[i] = 0;
    }
  }

  tick() {
    if (this.progress < 0.3) this.done = false;
    if (this.progress >= BIG && this.progress < 0.95 && !this.done && !this.pulling) {
      this.done = true;
      this.pull(0.5, 0.42);
    }
    if (this.pulling) this.hang();
    else if (this.flying) this.fly();
    else this.run();
    for (const g of this.gates) g.lit *= 0.9;
    this.draw();
  }

  // --- on the road
  run() {
    const long = DEEP * CAMERA;
    const pace = Math.max(0.05, PACE + this.speed * 0.3) * long * STEP;
    for (const g of this.groups) {
      let sum = 0;
      for (let i = 0; i < this.people; i++) if (this.groups[this.group[i]] === g) sum += this.z[i];
      g.z = g.n ? sum / g.n : -9;
      const gate = this.rows[g.row];
      const away = gate ? g.z / long - gate.far : 1;
      // The last moment: about three figures before the gate.
      const goal = !gate
        ? 0
        : away < 0.075
          ? gate.side * 0.5
          : -gate.side * 0.45 * smooth((0.35 - away) / 0.2);
      g.side += (goal - g.side) * (away < 0.075 ? 0.3 : 0.08);
    }
    for (let i = 0; i < this.people; i++) {
      const g = this.groups[this.group[i]];
      if (!g) continue;
      const before = this.z[i] / long;
      const behind = this.z[i] - g.z;
      const front = this.rows[g.row] ? 1 : mix(CROWDED, 1, clamp(before / 0.12)); // in front they pile up
      this.z[i] -= pace * front * clamp(1 + behind * 1.2, 0.6, 1.6);
      // Few keep together, many take the whole road: each has a lane of his own.
      const room = Math.min(0.03 + g.n * 0.009, this.half * 0.92);
      const lane = (((i * 0.618) % 1) * 2 - 1) * room;
      const goal = clamp(g.side * this.half + lane, -this.half * 0.94, this.half * 0.94);
      this.x[i] += (goal - this.x[i]) * (this.rows[g.row] ? 0.13 : 0.07);
      this.size[i] = Math.min(1, this.size[i] + 0.16);
      this.pass(i, g, before);
      if (this.z[i] < -0.09 * long) this.leave(i, g); // out below the picture
    }
    apart(this.x, this.z, this.people, HIGH * APART, 0.7, (i) => this.group[i] >= 0);
    const edge = this.half * 0.96;
    for (let i = 0; i < this.people; i++) {
      if (this.group[i] < 0) continue;
      this.x[i] = clamp(this.x[i], -edge, edge);
      this.squeeze(i);
    }
    const last = this.groups[this.groups.length - 1];
    if (
      (!last || last.z / long < 1 - AGAIN) &&
      this.group.filter((g) => g < 0).length >= this.owed() + this.whole
    )
      this.send();
    while (this.groups.length && !this.groups[0].n && this.groups[0].row >= this.rows.length) {
      this.groups.shift();
      for (let i = 0; i < this.people; i++) if (this.group[i] >= 0) this.group[i]--;
    }
  }

  // Those who are still to come out of the gates that the groups on the road have ahead of them.
  owed() {
    let n = 0;
    for (const g of this.groups)
      n +=
        this.rows.slice(g.row + (g.through ? 1 : 0)).reduce((k, gate) => after(gate.text, k), g.says) -
        g.n -
        (g.gone ?? 0);
    return n;
  }

  // Nobody runs through a post: close to a gate everyone is within its opening.
  squeeze(i) {
    const body = HIGH * 0.3;
    for (const gate of this.rows) {
      const away = this.z[i] / (DEEP * CAMERA) - gate.far;
      if (away < -0.035 || away > 0.045) continue;
      const [a, b] = gate.side > 0 ? [body, this.half - body] : [body - this.half, -body];
      this.x[i] = mix(clamp(this.x[i], a, b), this.x[i], away < 0.018 ? 0 : 0.55);
    }
  }

  // The gate makes the number it says: each one who runs through brings his share of the new ones.
  pass(i, g, before) {
    const gate = this.rows[g.row];
    if (!gate || before < gate.far || this.z[i] / (DEEP * CAMERA) >= gate.far) return;
    const long = DEEP * CAMERA;
    if (!g.through) {
      g.through = 0;
      g.from = g.says;
      g.says = after(gate.text, g.from);
      const [x, y] = this.at(gate.side * 0.5, gate.far);
      this.say('gate', x, y, g.says);
    }
    g.through++;
    gate.lit = 1;
    const more = g.says - g.from;
    const share = Math.round((more * g.through) / g.from) - Math.round((more * (g.through - 1)) / g.from);
    for (let k = 0; k < share; k++) {
      const x = clamp(
        this.x[i] + this.roll.between(-0.1, 0.1),
        Math.min(gate.side, 0) * this.half + 0.03,
        Math.max(gate.side, 0) * this.half - 0.03,
      );
      this.add(g, x, gate.far * long - this.roll.between(0.002, 0.12));
    }
    for (let k = 0; k > share; k--) if (k === 0) this.leave(i, g, true);
    if (g.through < g.from) return;
    g.row++;
    g.through = 0;
  }

  leave(i, g, taken = false) {
    this.group[i] = -1;
    this.drop(i);
    g.n--;
    if (!taken) g.gone = (g.gone ?? 0) + 1;
  }

  // --- in the air
  hang() {
    const f = this.force;
    this.pulling += STEP;
    f.power = smooth(this.pulling / 0.2);
    const mx = f.x * this.wide;
    for (let i = 0; i < this.people; i++) {
      if (this.group[i] < 0) continue;
      const dx = mx - this.ax[i];
      const dy = f.y - this.ay[i];
      const d = Math.hypot(dx, dy) || 1e-3;
      const force = Math.min(26, 3.4 / d) * f.power;
      this.avx[i] = (this.avx[i] + (dx / d) * force * STEP) * 0.86;
      this.avy[i] = (this.avy[i] + (dy / d) * force * STEP) * 0.86;
      // Whoever is late is taken along, so that all hang there in time.
      const late = smooth((this.pulling - 0.25) / (PULL - 0.25)) * 0.14;
      this.ax[i] += this.avx[i] * STEP + dx * late;
      this.ay[i] += this.avy[i] * STEP + dy * late;
      this.spin[i] += (i % 2 ? 1 : -1) * Math.min(0.5, 0.06 / d) * f.power;
    }
    for (let k = 0; k < 2; k++)
      apart(this.ax, this.ay, this.people, HIGH * 0.62, 0.8, (i) => this.group[i] >= 0);
    if (this.pulling < PULL + HANG) return;
    this.pulling = 0;
    this.flying = STEP;
    this.say('fling', f.x, f.y, 1);
    this.force = { what: 'blast', x: f.x, y: f.y, reach: 0, power: 1 };
    for (let i = 0; i < this.people; i++) {
      if (this.group[i] < 0) continue;
      // From the ball to his own place on the road, in a high arc, at FLING rooms a second.
      const [tx, ty] = this.at(this.x[i] / this.half, this.z[i] / (DEEP * CAMERA));
      this.avx[i] = this.ax[i];
      this.avy[i] = this.ay[i];
      this.size[i] = clamp(
        Math.hypot(tx * this.wide - this.ax[i], ty - this.ay[i]) / FLING + 0.22,
        0.32,
        0.95,
      ); // seconds in the air
      this.spin[i] = this.spin[i] % (2 * Math.PI);
    }
  }

  fly() {
    this.flying += STEP;
    const f = this.force;
    if (f) {
      f.reach += FLING * STEP;
      f.power = clamp(1 - f.reach / 1.3);
      if (!f.power) this.force = null;
    }
    let up = 0;
    for (let i = 0; i < this.people; i++) if (this.group[i] >= 0 && this.flying < this.size[i]) up++;
    if (up) return;
    this.flying = 0;
    this.force = null;
    this.size.fill(1);
    this.say('land', 0.5, 0.8, 1);
  }

  draw() {
    const long = DEEP * CAMERA;
    for (let i = 0; i < this.people; i++) {
      if (this.group[i] < 0) {
        this.drop(i);
        continue;
      }
      const side = this.x[i] / this.half;
      const [x, y, scale] = this.at(side, this.z[i] / long);
      const high = HIGH * scale;
      if (this.pulling) {
        const t = smooth(this.pulling / PULL);
        this.put(
          i,
          this.ax[i],
          this.ay[i],
          this.spin[i],
          mix(high, HIGH * 0.72, t),
          RUNNER,
          1,
          this.avx[i],
          this.avy[i],
        );
      } else if (this.flying && this.flying < this.size[i]) {
        const t = this.flying / this.size[i];
        const out = 1 - (1 - t) ** 1.6;
        const px = mix(this.avx[i], x * this.wide, out);
        const py = mix(this.avy[i], y - high / 2, out) - 0.5 * t * (1 - t);
        this.put(
          i,
          px,
          py,
          mix(this.spin[i], 2 * Math.PI * (i % 2 ? 1 : -1), t),
          mix(HIGH * 0.72, high, t),
          RUNNER,
        );
      } else {
        const lean = this.groups[this.group[i]] ? (this.groups[this.group[i]].side - side) * 0.12 : 0;
        const bob = Math.abs(Math.sin(this.age * 9 + i * 1.7)) * 0.09;
        this.put(
          i,
          x * this.wide,
          y - high * (0.5 + bob),
          clamp(lean, -0.2, 0.2),
          high * (this.flying ? 1 : smooth(this.size[i])),
          RUNNER,
          1,
          0,
          0,
        );
      }
    }
    this.coins.forEach((c, k) => this.money(c, this.people + k));
    this.gates.forEach((g, k) => {
      const [x, y, scale] = this.at(g.side * 0.5, g.far);
      g.wide = (this.half * scale * 0.94) / this.wide;
      this.put(
        this.people + COINS + k,
        x * this.wide,
        y - (PANEL * scale) / 2,
        0,
        PANEL * scale,
        GATE,
        g.lit,
      );
    });
  }

  // Coins lie along the road. Whoever comes near takes one, and so does the magnet.
  money(c, slot) {
    const [x, y, scale] = this.at(c.side, c.far);
    const px = x * this.wide;
    const py = y - HIGH * scale * 0.45;
    const f = this.pulling ? this.force : null;
    if (c.back > 0) {
      if ((c.back -= STEP) <= 0) Object.assign(c, { life: 1, gone: 0, side: this.roll.between(-0.9, 0.9) });
      return this.drop(slot);
    }
    if (f || c.gone) c.gone = Math.min(1, (c.gone ?? 0) + STEP * 1.8);
    else
      for (let i = 0; i < this.people && !c.gone; i++)
        if (
          this.group[i] >= 0 &&
          Math.abs(this.z[i] / (DEEP * CAMERA) - c.far) < 0.012 &&
          Math.abs(this.x[i] / this.half - c.side) < 0.1
        )
          c.gone = STEP;
    const t = smooth(c.gone ?? 0);
    if (t >= 1) c.back = this.roll.between(1.5, 4);
    const to = f ? [f.x * this.wide, f.y] : [px, py - 0.16 * scale];
    this.put(
      slot,
      mix(px, to[0], t),
      mix(py, to[1], t),
      this.age * 4 + slot,
      HIGH * 0.6 * scale * (1 - t * 0.6),
      COIN,
      1 - t,
    );
  }

  // From back to front: by where they stand, and in the air by size.
  sort(who) {
    const n = this.now;
    const foot = (i) => n[i * 8 + 1] + n[i * 8 + 3] / 2;
    who.sort((a, b) => foot(a) - foot(b));
    for (let k = 0; k < who.length; k++)
      if (who[k] >= this.people + COINS) this.gates[who[k] - this.people - COINS].who = who[k];
  }

  // The magnet collects what lies here from another toy.
  sweep(b, i, t) {
    b[i + 6] += ((0.5 - b[i]) * 30 - b[i + 6] * 7) * STEP;
    b[i + 7] += ((0.45 - b[i + 1]) * 30 - b[i + 7] * 7) * STEP;
    if (t > 0.5) b[i] += (0.5 - b[i]) * 0.2;
  }
}
