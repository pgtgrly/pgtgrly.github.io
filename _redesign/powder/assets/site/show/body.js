/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Somebody made of grains. An actor draws itself here in simple shapes, in units with its feet at 0, 0 and up as minus; every cell a
// shape covers becomes one grain. The heap can fall apart and pour itself up again.
import { BODY_H, BODY_W } from '../look/chem.js';
import { M } from '../look/stuff.js';
import { clamp, mix } from '../kit/shape.js';
import { turn } from './forms.js';

const FEET = BODY_H - 10; // the row of the block that the feet stand on
const MID = BODY_W / 2;
const dice = (x, y, z) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// what the parts are made of when nobody has poured anything: [stuff, colour, darkest, lightest]
const OWN = {
  screen: [M.iron, 0, 0.2, 0.8],
  glow: [M.glow, 0, 0.6, 1],
  mug: [M.bone, 0, 0.3, 1],
  coffee: [M.oil, 0, 0, 1],
};

export class Body {
  cells = new Uint8Array(BODY_W * BODY_H * 4);
  form = 'own';
  was = 'own';
  turned = 1; // how far down the new form has come
  hue = 0;
  heap = null; // the grains, one by one, while they are not holding together
  #skew = [1, 0, 0, 1, 0, 0];
  /* own: { part: [stuff, colour, darkest, lightest] }. unit: cells to a unit. tall: units from the feet to the top */
  constructor(own, unit, tall) {
    Object.assign(this, { own: { ...OWN, ...own }, unit, tall, x: 0, foot: 0, flip: false });
  }
  /* the light comes from the left, whichever way they look */
  get side() {
    return this.flip ? -0.55 : 0.55;
  }
  get left() {
    return Math.round(this.x) - MID;
  }
  get top() {
    return Math.round(this.foot) - FEET;
  }
  clear() {
    this.cells.fill(0);
    this.place(0, 0);
  }
  /* ---- the pen ---- */
  /* everything after this is drawn from here, turned by so much and pressed flat by so much */
  place(x, y, angle = 0, sx = 1, sy = 1) {
    const s = this.unit * (this.flip ? -1 : 1);
    const [c, d] = [Math.cos(angle), Math.sin(angle)];
    this.#skew = [
      c * s * sx,
      -d * s * sy,
      d * this.unit * sx,
      c * this.unit * sy,
      MID + x * s,
      FEET + y * this.unit,
    ];
  }
  /* far(u, v) is below 0 inside a shape; tilt(u, v) says which way its surface faces there */
  #cover(part, x0, y0, x1, y1, far, tilt) {
    const [a, b, c, d, e, f] = this.#skew;
    const det = a * d - b * c;
    let [l, r, t, u] = [1e9, -1e9, 1e9, -1e9];
    for (const [p, q] of [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ]) {
      const X = a * p + b * q + e;
      const Y = c * p + d * q + f;
      l = Math.min(l, X);
      r = Math.max(r, X);
      t = Math.min(t, Y);
      u = Math.max(u, Y);
    }
    const seed = Math.round(x0 * 13 + y0 * 7);
    for (let Y = Math.max(0, Math.floor(t)); Y <= Math.min(BODY_H - 1, u); Y++)
      for (let X = Math.max(0, Math.floor(l)); X <= Math.min(BODY_W - 1, r); X++) {
        const dx = X + 0.5 - e;
        const dy = Y + 0.5 - f;
        const p = (d * dx - b * dy) / det;
        const q = (a * dy - c * dx) / det;
        if (far(p, q) > 0) continue;
        const light = tilt(p, q);
        this.#grain(X, Y, part, light, dice(Math.floor(p * this.unit), Math.floor(q * this.unit), seed));
      }
  }
  #grain(X, Y, part, light, r) {
    const [stuff, colour, low, high] = this.own[part];
    const k = clamp(0.5 + light * 0.42 + (r - 0.5) * 0.34);
    const up = (FEET - Y) / this.unit / this.tall; // 0 at the feet
    const form = 1 - up < this.turned * 1.25 - r * 0.2 ? this.form : this.was;
    const other = turn(form, part, k, r, this.hue);
    const n = (X + Y * BODY_W) * 4;
    this.cells[n] = 1;
    this.cells[n + 1] = 255 * clamp(other ? other[1] : mix(low, high, k));
    this.cells[n + 2] = other ? other[0] : stuff;
    this.cells[n + 3] = other ? other[2] : colour && (colour + r * 8) & 255;
  }
  oval(part, x, y, a, b = a) {
    this.#cover(
      part,
      x - a,
      y - b,
      x + a,
      y + b,
      (p, q) => ((p - x) / a) ** 2 + ((q - y) / b) ** 2 - 1,
      (p, q) => ((x - p) / a) * this.side + ((y - q) / b) * 0.8,
    );
  }
  block(part, x, y, w, h, r) {
    const [cx, cy, a, b] = [x + w / 2, y + h / 2, w / 2, h / 2];
    this.#cover(
      part,
      x,
      y,
      x + w,
      y + h,
      (p, q) => Math.hypot(Math.max(Math.abs(p - cx) - a + r, 0), Math.max(Math.abs(q - cy) - b + r, 0)) - r,
      (p, q) => -(((p - cx) / a) ** 3) * this.side - ((q - cy) / b) ** 3 * 0.8,
    );
  }
  /* a thick line through some points; from w to w1 thick */
  limb(part, points, w, w1 = w) {
    const n = points.length - 1;
    points.slice(1).forEach((to, i) => {
      const from = points[i];
      const [wa, wb] = [mix(w, w1, i / n) / 2, mix(w, w1, (i + 1) / n) / 2];
      const [ux, uy] = [to[0] - from[0], to[1] - from[1]];
      const long = ux * ux + uy * uy || 1;
      const t = (p, q) => clamp(((p - from[0]) * ux + (q - from[1]) * uy) / long);
      const m = Math.max(wa, wb);
      this.#cover(
        part,
        Math.min(from[0], to[0]) - m,
        Math.min(from[1], to[1]) - m,
        Math.max(from[0], to[0]) + m,
        Math.max(from[1], to[1]) + m,
        (p, q) => {
          const s = t(p, q);
          return Math.hypot(p - from[0] - ux * s, q - from[1] - uy * s) - mix(wa, wb, s);
        },
        (p, q) => {
          const s = t(p, q);
          return ((from[0] + ux * s - p) * this.side + (from[1] + uy * s - q) * 0.8) / m;
        },
      );
    });
  }

  /* ---- turning into something ---- */
  become(form, hue = 0) {
    if (form === this.form && (form !== 'sand' || Math.abs(hue - this.hue) < 6)) return false;
    if (form === this.form) {
      this.hue = hue;
      return false;
    }
    Object.assign(this, { was: this.turned > 0.5 ? this.form : this.was, form, hue, turned: 0 });
    return true;
  }

  /* ---- falling apart ---- */
  /* every grain is thrown away from the push, or just drops. floor(x): the ground there, in cells below the feet */
  crumble(floor, push = null) {
    const grains = [];
    for (let Y = BODY_H - 1; Y >= 0; Y--)
      for (let X = 0; X < BODY_W; X++) {
        const n = (X + Y * BODY_W) * 4;
        if (!this.cells[n] || this.cells[n + 2] === M.glow) continue;
        const r = dice(X, Y, 5);
        const s = dice(X, Y, 9);
        const away = push ? push * (0.35 + r) : 0;
        grains.push({
          x: X,
          y: Y,
          vx: (s - 0.5) * 44 + away,
          vy: (push ? -70 : -10) * r - dice(X, Y, 11) * 70,
          look: [this.cells[n + 1], this.cells[n + 2], this.cells[n + 3]],
          rest: false,
        });
      }
    this.heap = {
      grains,
      high: new Float32Array(BODY_W),
      floor: Float32Array.from({ length: BODY_W }, (_, X) => FEET + floor(this.x + X - MID)),
      age: 0,
      up: 0,
    };
  }
  #settle(g, { high, floor }) {
    let X = clamp(Math.round(g.x), 1, BODY_W - 2);
    const level = (x) => floor[x] - high[x];
    if (g.y < level(X)) return false;
    const lazy = Math.random() < 0.3 ? 2 : 0; // no two grains stop quite alike
    for (let i = 0; i < 90; i++) {
      const side = level(X + 1) > level(X - 1) ? 1 : -1;
      if (level(clamp(X + side, 1, BODY_W - 2)) <= level(X) + lazy || X + side < 2 || X + side > BODY_W - 3)
        break;
      X += side;
    }
    high[X]++;
    Object.assign(g, { x: X, y: level(X), rest: true });
    return true;
  }
  /* one step of the fall. Hands back the highest place of the heap, in units above the feet */
  fall(dt, gravity) {
    const { heap } = this;
    heap.age += dt;
    if (heap.goes && heap.age > 0.8) heap.grains = heap.grains.filter(() => Math.random() > dt * 3); // the snow takes it
    this.cells.fill(0);
    for (const g of heap.grains) {
      if (!g.rest) {
        g.vy += gravity * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        this.#settle(g, heap);
      }
      this.#dot(g.x, g.y, ...g.look);
    }
    let top = 0;
    for (let X = MID - 8; X < MID + 8; X++) top = Math.max(top, FEET - heap.floor[X] + heap.high[X]);
    return top / this.unit;
  }
  #dot(x, y, light, stuff, carries) {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X < 0 || Y < 0 || X >= BODY_W || Y >= BODY_H) return;
    const n = (X + Y * BODY_W) * 4;
    this.cells[n] = 1;
    this.cells[n + 1] = light;
    this.cells[n + 2] = stuff;
    this.cells[n + 3] = carries;
  }
  /* the grains go home, from the feet up. `cells` holds the whole of them, as just drawn. True when everybody is back */
  gather(dt) {
    const { heap } = this;
    const whole = this.cells.slice();
    const home = [];
    for (let n = whole.length - 4; n >= 0; n -= 4) if (whole[n]) home.push(n);
    if (!heap.up) heap.grains.sort((a, b) => b.y - a.y);
    heap.up += dt;
    this.cells.fill(0);
    let done = true;
    home.forEach((n, i) => {
      const X = (n / 4) % BODY_W;
      const Y = (n / 4 - X) / BODY_W;
      const g = heap.grains[Math.floor((i / home.length) * heap.grains.length)];
      const t = clamp((heap.up - ((FEET - Y) / this.unit / this.tall) * 0.8) / 0.45);
      if (t < 1) done = false;
      const x = mix(g.x, X, t * (2 - t));
      const y = mix(g.y, Y, t * t) - Math.sin(t * Math.PI) * 5 * this.unit;
      if (t) this.#dot(x, y, whole[n + 1], whole[n + 2], whole[n + 3]);
      else this.#dot(g.x, g.y, ...g.look);
    });
    if (done) this.heap = null;
    return done;
  }
}
