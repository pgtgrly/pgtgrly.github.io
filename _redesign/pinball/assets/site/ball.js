/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A steel ball on a sloping table: it rolls, skids, spins and bounces. 240 steps a second, more when it is fast. No picture in here, only numbers.
import { BALL } from './table.js';

const { abs, ceil, cos, floor, hypot, max, min, sin, sqrt, PI } = Math;
export const STEP = 1 / 240;
const G = 386; // inches a second, every second
const SLOPE = 0.113; // the table stands at six and a half degrees
const WOOD = 0.21; // how well steel grips varnish
const DRAG = 0.055; // what the wood takes from a rolling ball

// what things are made of: how much of a bounce they give back, how fast that fades with a harder hit, and how they grip
export const FEEL = {
  rubber: { back: 0.86, fade: 0.0042, grip: 0.55 },
  steel: { back: 0.46, fade: 0.0016, grip: 0.12 },
  wood: { back: 0.42, fade: 0.0014, grip: 0.18 },
  plastic: { back: 0.52, fade: 0.0022, grip: 0.2 },
  bat: { back: 0.74, fade: 0.0036, grip: 0.6 },
};
const CELL = 2.2;
const key = (x, z) => floor(x / CELL) * 1000 + floor(z / CELL);

// everything a ball can run into. A wall is a line with a round edge; a post is a wall without length
export class Field {
  constructor() {
    this.walls = [];
    this.grid = new Map();
    this.pads = []; // places that notice a ball and do not stop it
    this.bats = [];
  }
  wall(a, b, r, feel, more = {}) {
    const w = { a, b, r, feel: FEEL[feel], on: true, high: 1.5, ...more };
    this.walls.push(w);
    const reach = r + BALL + 0.2;
    for (let x = min(a[0], b[0]) - reach; x < max(a[0], b[0]) + reach + CELL; x += CELL)
      for (let z = min(a[1], b[1]) - reach; z < max(a[1], b[1]) + reach + CELL; z += CELL) {
        const k = key(x, z);
        if (!this.grid.has(k)) this.grid.set(k, new Set());
        this.grid.get(k).add(w);
      }
    return w;
  }
  line(points, r, feel, more = {}) {
    return points.slice(1).map((p, i) => this.wall(points[i], p, r, feel, more));
  }
  loop(points, r, feel, more) {
    return this.line([...points, points[0]], r, feel, more);
  }
  post([x, z], r, feel, more) {
    return this.wall([x, z], [x, z], r, feel, more);
  }
  pad(x, z, r, touch) {
    const p = { x, z, r, touch, on: true };
    this.pads.push(p);
    return p;
  }
  near(x, z) {
    return this.grid.get(key(x, z)) ?? [];
  }
}

// a flipper: a pin, a tapering bat, and a coil that throws it up
export class Bat {
  constructor({ x, z, side, long }) {
    Object.assign(this, { x, z, side, long: long - 0.55, thick: 0.56, thin: 0.34, low: 0.45, high: -0.52 });
    this.angle = this.low; // how far it hangs down
    this.speed = 0;
    this.held = false;
  }
  step(dt) {
    const before = this.angle;
    this.speed += (this.held ? -2700 : 900) * dt;
    this.speed = max(-34, min(16, this.speed));
    this.angle = max(this.high, min(this.low, this.angle + this.speed * dt));
    // at either end it stops dead
    if (this.angle === this.low || this.angle === this.high) this.speed = (this.angle - before) / dt;
  }
  get tip() {
    const { x, z, side, long, angle } = this;
    return [x + side * long * cos(angle), z + long * sin(angle)];
  }
}

export class Ball {
  constructor(x = 0, z = 0) {
    this.x = x;
    this.z = z;
    this.vx = this.vy = this.vz = 0;
    this.y = BALL;
    // spin, as the speed of its skin: over its sides, over its ends, and like a top
    this.rx = this.rz = this.top = 0;
    this.turned = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    this.on = null; // the wire it runs on, if it is up on one
    this.held = false;
  }
  get speed() {
    return hypot(this.vx, this.vz);
  }
}

// how the wood holds the ball: it skids first, then rolls
function roll(ball, dt, tilt) {
  ball.vx += tilt * G * dt;
  ball.vz += G * SLOPE * dt;
  const [sx, sz] = [ball.vx - ball.rx, ball.vz - ball.rz];
  const slip = hypot(sx, sz);
  const grip = WOOD * G * dt;
  if (slip > 3.5 * grip) {
    ball.vx -= (sx / slip) * grip;
    ball.vz -= (sz / slip) * grip;
    ball.rx += (sx / slip) * grip * 2.5;
    ball.rz += (sz / slip) * grip * 2.5;
  } else {
    ball.vx -= sx * (2 / 7);
    ball.vz -= sz * (2 / 7);
    ball.rx = ball.vx;
    ball.rz = ball.vz;
  }
  const slow = 1 - DRAG * dt;
  ball.vx *= slow;
  ball.vz *= slow;
  ball.top *= 1 - 1.6 * dt;
}

// off a wire: it falls, and lands on the wood with a knock
function drop(ball, dt, hit) {
  ball.vy -= G * dt;
  ball.y += ball.vy * dt;
  if (ball.y > BALL) return;
  ball.y = BALL;
  const hard = -ball.vy;
  ball.vy = hard > 14 ? hard * 0.32 : 0;
  if (hard > 8) hit?.('wood', hard, ball);
}

// a hit: n points from the thing to the ball, deep says how far it is inside, (px, pz) is how fast the thing itself moves there
function bounce(ball, nx, nz, deep, feel, px = 0, pz = 0) {
  ball.x += nx * deep;
  ball.z += nz * deep;
  const vn = (ball.vx - px) * nx + (ball.vz - pz) * nz;
  if (vn >= 0) return 0;
  const hard = -vn;
  // a very soft touch does not bounce at all: the ball lies against it
  const back = hard < 3 ? 0 : feel.back / (1 + feel.fade * hard);
  const push = hard * (1 + back);
  const [tx, tz] = [-nz, nx];
  const along = (ball.vx - px) * tx + (ball.vz - pz) * tz + ball.top;
  const most = feel.grip * push;
  const drag = max(-most, min(most, -along * (2 / 7)));
  ball.vx += nx * push + tx * drag;
  ball.vz += nz * push + tz * drag;
  ball.top += drag * 2.5;
  return hard;
}

// the closest place on a wall
function meet(ball, { a, b, r }) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const long = dx * dx + dz * dz;
  const t = long ? max(0, min(1, ((ball.x - a[0]) * dx + (ball.z - a[1]) * dz) / long)) : 0;
  const [ox, oz] = [ball.x - a[0] - dx * t, ball.z - a[1] - dz * t];
  const far = hypot(ox, oz) || 1e-6;
  return { deep: r + BALL - far, nx: ox / far, nz: oz / far, t };
}

function meetBat(ball, bat, hit) {
  const [ex, ez] = bat.tip;
  const [dx, dz] = [ex - bat.x, ez - bat.z];
  let t = max(0, min(1, ((ball.x - bat.x) * dx + (ball.z - bat.z) * dz) / (bat.long * bat.long)));
  // the bat gets thinner, so its side leans a little
  t = max(0, min(1, t + ((bat.thick - bat.thin) / bat.long) * 0.12));
  const [cx, cz] = [bat.x + dx * t, bat.z + dz * t];
  const [ox, oz] = [ball.x - cx, ball.z - cz];
  const far = hypot(ox, oz) || 1e-6;
  const deep = bat.thick + (bat.thin - bat.thick) * t + BALL - far;
  if (deep <= 0) return;
  const [nx, nz] = [ox / far, oz / far];
  // how fast the bat moves where the ball lies on it
  const turn = bat.speed * bat.side;
  const [qx, qz] = [ball.x - nx * BALL - bat.x, ball.z - nz * BALL - bat.z];
  const hard = bounce(ball, nx, nz, deep, FEEL.bat, -turn * qz, turn * qx);
  if (hard > 6) hit?.('bat', hard, ball);
}

// one ball, one step. hit(what, how hard, ball, wall) is called for everything it runs into
export function step(ball, field, dt, { tilt = 0, hit } = {}) {
  if (ball.held) return;
  if (ball.on) return ride(ball, dt);
  if (ball.y > BALL || ball.vy) drop(ball, dt, hit);
  const n = ceil((ball.speed * dt) / (BALL * 0.3)) || 1;
  const d = dt / n;
  for (let i = 0; i < n; i++) {
    roll(ball, d, tilt);
    ball.x += ball.vx * d;
    ball.z += ball.vz * d;
    for (const w of field.near(ball.x, ball.z)) {
      if (!w.on || ball.y > w.high) continue;
      const { deep, nx, nz, t } = meet(ball, w);
      if (deep <= 0) continue;
      if (w.touch) {
        w.touch(ball);
        if (ball.on || ball.held) break;
        continue;
      }
      if (w.oneWay && ball.vx * w.oneWay[0] + ball.vz * w.oneWay[1] > 0) continue;
      const hard = bounce(ball, nx, nz, deep, w.feel);
      if (w.kick && hard > w.wake) {
        const now = ball.vx * nx + ball.vz * nz;
        const more = max(0, w.kick * (w.even ? 0.72 + 0.28 * sin(PI * t) : 1) - now);
        ball.vx += nx * more;
        ball.vz += nz * more;
        hit?.(w.name, w.kick, ball, w);
      } else if (hard > 5) hit?.(w.name ?? 'wall', hard, ball, w);
    }
    for (const bat of field.bats) meetBat(ball, bat, hit);
    if (ball.held || ball.on) break;
  }
  for (const p of field.pads) {
    const inside = p.on && hypot(ball.x - p.x, ball.z - p.z) < p.r;
    if (inside && p.last !== ball) p.touch(ball, p);
    if (inside) p.last = ball;
    else if (p.last === ball) p.last = null;
  }
  turnSkin(ball, dt);
}

// two balls against each other: steel on steel
export function clash(a, b, hit) {
  if (a.held || b.held || a.on || b.on) return;
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const far = hypot(dx, dz) || 1e-6;
  const deep = 2 * BALL - far;
  if (deep <= 0) return;
  const [nx, nz] = [dx / far, dz / far];
  a.x -= (nx * deep) / 2;
  a.z -= (nz * deep) / 2;
  b.x += (nx * deep) / 2;
  b.z += (nz * deep) / 2;
  const hard = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (hard <= 0) return;
  const push = hard * 0.97;
  a.vx -= nx * push;
  a.vz -= nz * push;
  b.vx += nx * push;
  b.vz += nz * push;
  if (hard > 4) hit?.('ball', hard, a);
}

// a wire or a ramp: places in space, one after the other. The ball runs along it, up for as long as it has the speed
export class Wire {
  constructor(points, { drag = 0.12 } = {}) {
    this.points = points;
    this.at = [0];
    for (let i = 1; i < points.length; i++)
      this.at.push(this.at[i - 1] + hypot(...points[i].map((v, k) => v - points[i - 1][k])));
    this.long = this.at.at(-1);
    this.drag = drag;
  }
  // where it is after s inches, and which way it goes there
  spot(s) {
    s = max(0, min(this.long, s));
    let [lo, hi] = [0, this.at.length - 1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (this.at[mid] <= s) lo = mid;
      else hi = mid;
    }
    const [a, b] = [this.points[lo], this.points[hi]];
    const long = this.at[hi] - this.at[lo] || 1;
    const t = (s - this.at[lo]) / long;
    return { p: a.map((v, k) => v + (b[k] - v) * t), way: a.map((v, k) => (b[k] - v) / long) };
  }
  // takes a ball at its start, or at any place along it
  take(ball, speed, s = 0) {
    ball.on = { wire: this, s, v: speed };
  }
}
function ride(ball, dt) {
  const { wire } = ball.on;
  const { way } = wire.spot(ball.on.s);
  // a ball that rolls keeps five sevenths of what pulls it
  ball.on.v += (-way[1] * G + way[2] * G * SLOPE) * (5 / 7) * dt;
  ball.on.v *= 1 - wire.drag * dt;
  ball.on.s += ball.on.v * dt;
  const { p, way: now } = wire.spot(ball.on.s);
  [ball.x, ball.y, ball.z] = p;
  ball.vx = ball.rx = now[0] * ball.on.v;
  ball.vz = ball.rz = now[2] * ball.on.v;
  if (ball.on.s >= wire.long || ball.on.s <= 0) {
    const end = ball.on.s > 0;
    ball.on = null;
    ball.vy = 0;
    wire.off?.(ball, end);
  }
  turnSkin(ball, dt);
}

// puts a ball somewhere else, as if it had rolled there
export function rollTo(ball, [x, y, z], dt) {
  ball.vx = ball.rx = dt ? (x - ball.x) / dt : 0;
  ball.vz = ball.rz = dt ? (z - ball.z) / dt : 0;
  Object.assign(ball, { x, y, z, vy: 0, on: null });
  if (dt) turnSkin(ball, dt);
}

// the skin turns as it rolls: three rows of a turning matrix
function turnSkin(ball, dt) {
  const [wx, wy, wz] = [ball.rz / BALL, ball.top / BALL, -ball.rx / BALL];
  const w = hypot(wx, wy, wz);
  if (w < 1e-4) return;
  const [a, x, y, z] = [w * dt, wx / w, wy / w, wz / w];
  const [c, s, k] = [cos(a), sin(a), 1 - cos(a)];
  const r = [
    c + x * x * k,
    x * y * k - z * s,
    x * z * k + y * s,
    y * x * k + z * s,
    c + y * y * k,
    y * z * k - x * s,
    z * x * k - y * s,
    z * y * k + x * s,
    c + z * z * k,
  ];
  const m = ball.turned;
  const o = new Float32Array(9);
  // m is kept column by column
  for (let col = 0; col < 3; col++)
    for (let row = 0; row < 3; row++)
      o[col * 3 + row] =
        r[row * 3] * m[col * 3] + r[row * 3 + 1] * m[col * 3 + 1] + r[row * 3 + 2] * m[col * 3 + 2];
  // rounding would slowly bend it
  for (let col = 0; col < 3; col++) {
    const l = sqrt(o[col * 3] ** 2 + o[col * 3 + 1] ** 2 + o[col * 3 + 2] ** 2);
    if (abs(l - 1) > 1e-5) for (let row = 0; row < 3; row++) o[col * 3 + row] /= l;
  }
  ball.turned = o;
}
