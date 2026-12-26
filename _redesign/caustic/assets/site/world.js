/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One lamp, some glasses and a long table, and what happens to them from one moment to the next. front.js adds the studio and the hands.
import { clamp, mix } from './kit/shape.js';
import { band, calm, canvas, pinned, still } from './page.js';
import { Place } from './place.js';
import { Light } from './light.js';
import { Flock } from './flock.js';
import { Cloth } from './cloth.js';
import { Glasses } from './glasses.js';
import { Draw } from './draw.js';

const MOST = 3e6; // pixels

export class World {
  constructor(card) {
    this.card = card;
    this.calm = calm;
    this.pinned = pinned;
    this.t = this.turn = 0;
    this.sy = 0; // how far down the page, in whole pixels of the screen
    this.cur = 0; // which spot of light is nearest
    this.from = this.to = null; // which word the light leaves, and which it goes to: { g: the spot, key, what }
    this.s = 1; // and how far it has got
    this.rise = 1; // how loose the light is, before it knows its word
    this.gather = this.hot = this.flash = this.hurt = 0;
    this.focus = this.bright = 1;
    this.bold = 0.95;
    this.sun = 0.26;
    this.more = {}; // what else is done to the photons (studio.js)
    this.smoke = { x: 0, y: 0, k: 0 };
    this.m = { x: -999, y: -999, on: false }; // the pointer
    this.hold = null; // what it holds: { o: a glass, or null for the light itself, far }
    this.scale = card.soft && !calm ? 0.5 : 1;
    this.sound = { play() {}, mood() {}, on: false };
    this.place = new Place();
    this.light = new Light(this);
    this.flock = new Flock(this);
    this.cloth = new Cloth(this);
    this.glasses = new Glasses(this);
    this.draw = new Draw(this);
  }
  get programs() {
    return [...this.flock.programs, this.cloth.program, this.glasses.stand, ...this.draw.programs];
  }
  /* ---- the words ---- */
  // what the light should show on a spot
  says(g) {
    if (g.key === 'star') return { g, key: 'star', what: { star: [g.aspect / 2, 0.5, 0.42] } };
    return { g, key: g.key, what: this.lines(g.lines) };
  }
  lines(lines) {
    return lines.length > 1 ? { lines, pad: 0.055, gap: 0.09 } : { lines, pad: 0.12 };
  }
  wordOf({ g, key, what }) {
    return this.light.word(key, g.aspect, what, g === this.place.spots[0]);
  }
  // the surface that the slab at the top shows
  get relief() {
    const g = this.place.spots[0];
    return g ? this.wordOf(this.says(g)).b : this.light.none.b;
  }
  // the box a word is written in, in the window. The first one goes along with its slab
  boxOf({ g }) {
    const slab = this.glasses.all[0],
      along = slab?.name === 'slab' && g === this.place.spots[0];
    return [g.x + (along ? slab.ox : 0), g.y - this.sy + (along ? slab.oy : 0), g.w, g.h];
  }
  /* ---- size ---- */
  // false when the window has no size yet
  fit() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return false;
    this.place.size(W, H);
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(MOST / (W * H))) * this.scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    this.dpr = canvas.width / W;
    this.measure();
    this.draw.fit();
    for (const o of this.glasses.all) o.dirty = true;
    return true;
  }
  // the words on the page have moved
  measure() {
    const was = this.to?.g.aspect;
    this.place.measure();
    this.glasses.measure();
    this.cloth.fit();
    this.wish();
    if (!this.to || this.to.g.aspect === was) return;
    this.from = this.to = this.says(this.to.g);
    this.s = 1;
  }
  // every word this page will want, so that the light has them when somebody gets there
  wish() {
    for (const g of this.place.spots) this.wordOf(this.says(g));
  }
  /* ---- time ---- */
  // took: how long it truly was since the last time. dt is never more than a twentieth of a second
  advance(dt, snap = false, took = dt) {
    this.t += dt;
    this.sy = Math.round(scrollY * this.dpr) / this.dpr;
    this.cur = this.#near();
    this.light.advance(took);
    this.#turn(snap, took);
    this.glasses.advance(dt, snap);
    this.#finger(dt);
    this.flash = Math.max(0, this.flash - dt * 2.6);
    this.hurt = Math.max(0, this.hurt - dt * 1.8);
    this.focus = still ? 1.05 : 1.05 + 0.012 * Math.sin(this.t * 0.53) + 0.008 * Math.sin(this.t * 1.31);
    this.bold = (still ? 0.97 : 0.95 + 0.05 * Math.sin(this.t * 0.37 + 1.2)) * (this.to.what.lines ? 1 : 0.6);
    if (!still)
      for (let n = clamp(Math.round(dt * 60), 1, 3); n > 0; n--) this.flock.ripple(this.to.g.aspect);
    this.#lightPrint(dt, snap);
  }
  #near() {
    const { spots, H } = this.place;
    let best = 0,
      least = 1e9;
    spots.forEach((g, i) => {
      const d = Math.abs(g.y + g.h / 2 - this.sy - H * 0.5) * (i === this.cur ? 0.8 : 1);
      if (d >= least) return;
      least = d;
      best = i;
    });
    return best;
  }
  // from one word to the next
  #turn(snap, took) {
    const want = this.says(this.place.spots[this.cur]),
      same = (a, b) => a.g === b.g && a.key === b.key;
    this.to ??= want;
    this.from ??= want;
    if (snap) {
      this.from = this.to = want;
      this.s = 1;
    } else if (this.s >= 1 && !same(want, this.to)) {
      this.from = this.to;
      this.to = want;
      this.s = 0;
      this.left?.(this.from, this.to);
    } else if (this.s < 1) {
      this.s = Math.min(1, this.s + Math.min(took, 0.12) * this.pace * (same(want, this.to) ? 1 : 2.6));
      if (this.s >= 1) this.from = this.to;
    }
    const { stage } = this.wordOf(this.to),
      loose = stage < 0 ? 0.5 : stage < 3 ? 0.1 : 0;
    this.rise += (loose - this.rise) * (snap || calm ? 1 : 1 - Math.exp(-took * 3.4));
  }
  get pace() {
    return 1 / 1.7;
  }
  // a finger on the light gathers it, and where it stays the cloth begins to burn
  #finger(dt) {
    const { hold, m, place, smoke } = this,
      pressing = hold && !hold.o;
    this.gather = mix(this.gather, pressing ? 0.93 : 0, 1 - Math.exp(-dt * (pressing ? 3 : 4)));
    if (this.gather < 0.004) this.gather = 0;
    if (pressing && this.gather > 0.62) {
      const y = m.y + this.sy;
      this.hot = Math.min(1, this.hot + dt * 1.2);
      if (place.cloth(y) !== 2 && this.t - (this.burnt ?? 0) > 0.05 && this.hot > 0.3) {
        this.burnt = this.t;
        this.draw.scorch(m.x, y, place.U * 0.13, 0.05 + 0.1 * this.hot);
        Object.assign(smoke, { x: m.x, y, k: Math.min(1, smoke.k + 0.06) });
        this.sound.play('burn', { gap: 0.14 });
      }
      this.touched?.(m.x, m.y);
    } else this.hot = Math.max(0, this.hot - dt * 1.6);
    smoke.k = Math.max(0, smoke.k - dt * 0.28);
  }
  // the printed words are lit by whatever light is near them
  #lightPrint(dt, snap) {
    this.since = (this.since ?? 0) + dt;
    if (this.since < 0.06 && !snap) return;
    this.since = 0;
    const { W, H, says } = this.place,
      a = this.boxOf(this.from),
      b = this.boxOf(this.to),
      at = (i) => mix(a[i] + a[i + 2] / 2, b[i] + b[i + 2] / 2, this.s);
    for (const e of says) {
      const d = Math.hypot(
          ((e.x + e.w / 2 - at(0)) / W) * 0.7,
          ((e.y - this.sy + e.h / 2 - at(1)) / H) * 1.25,
        ),
        lit = Math.round(clamp(Math.exp(-d * d * 1.7) * (1.15 + 0.5 * Math.sin(3.14 * this.s))) * 20) / 20;
      if (lit === e.lit) continue;
      e.lit = lit;
      e.el.style.setProperty('--l', `${lit * 100}%`);
    }
  }
  render() {
    this.turn++;
    this.draw.render();
  }
  // false when the window has no size yet
  open() {
    return this.fit();
  }
  // nobody can see it
  get away() {
    return document.hidden || (band && scrollY > this.place.H + 40);
  }
  // reduced motion: one picture, and another only when something has changed
  redraw = () => {
    if (!still || this.asked) return;
    this.asked = requestAnimationFrame(() => {
      this.asked = 0;
      this.advance(0, true);
      this.render();
    });
  };
  steps(n) {
    for (let i = 0; i < n; i++) {
      this.advance(0.05);
      if (i > n - 3) this.render();
    }
  }
  get waiting() {
    return this.light.waiting > 0 || (pinned && !this.glasses.programs.every((p) => this.card.done(p)));
  }
}
