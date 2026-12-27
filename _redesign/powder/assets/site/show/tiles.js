/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured game's letters: blocks of pressed sand that stand on the ground of the cold chamber. Any two to eight letters, or none.
import { clamp, mix } from '../kit/shape.js';
import { ink, write } from '../kit/strokes.js';
import { M } from '../look/stuff.js';
import { mixed, tiles as letters } from '../words.js';

const GAP = 1.09;
const early = letters.filter((l) => !l.late).map((l) => l.i);
const full = letters.map((l) => l.i);

export class Tiles {
  list = [];
  order = early; // which letters stand there, from left to right
  bangs = 0;
  constructor(gpu, grains, painter, say) {
    Object.assign(this, { grains, painter, say });
    if (letters.length) painter.glyphs = { count: letters.length, texture: glyphs(gpu) };
  }
  load(page) {
    const r = page.spot.tiles;
    const n = letters.length;
    this.S = page.S;
    this.away = false;
    this.list = [];
    this.wait = [];
    this.order = early;
    this.grains.tiles.fill(0);
    if (!r || !n) return;
    this.size = Math.floor(Math.min((r.x1 - r.x0) / (n * GAP), r.y1 - r.y0));
    this.left = r.x0;
    this.floor = Math.round(r.y1);
    // a row that is short of its box moves a little to the middle, so there is no hole beside it
    this.left += Math.max(0, r.x1 - r.x0 - n * GAP * this.size) * 0.12;
    this.list = letters.map((l) => ({
      ...l,
      on: !l.late,
      x: this.#slot(l.i),
      y: this.floor - this.size,
      v: 0,
    }));
    this.painter.tileLooks.set(this.list.flatMap((t) => [t.i, t.late ? 1 : 0, 0, 0]));
  }
  get end() {
    return this.#slot(letters.length) - (GAP - 1) * this.size;
  }
  #slot(i) {
    return this.left + i * GAP * this.size;
  }
  /* do something in a while; whatever was planned before is forgotten when `alone` is set */
  #later(t, what, alone = false) {
    if (alone) this.wait = [];
    this.wait.push({ t, what });
  }
  #crumble(t, stuff, gold = 0) {
    if (!t.on) return;
    t.on = false;
    const half = this.size / 2;
    this.grains.act('box', t.x + half, t.y + half, half * 0.96, stuff, 1, 6, half * 0.96);
    if (gold)
      this.painter.bursts.push({
        x: t.x + half,
        y: t.y + half,
        speed: this.size * gold,
        age: 0,
        gold: true,
        seed: Math.random() * 10,
      });
  }
  /* letters drop into their places from above */
  spell(order, from = this.size * 2.6) {
    this.order = order;
    for (const t of this.list) {
      const at = order.indexOf(t.i);
      if (at < 0) this.#crumble(t, M.sand);
      else if (!t.on)
        Object.assign(t, { on: true, x: this.#slot(at), y: this.floor - this.size - from, v: 0 });
    }
  }
  /* the bang throws all of them up, and they come down in another order */
  blast() {
    if (!this.list.length || this.away) return;
    this.spell(mixed(++this.bangs), this.size);
    for (const t of this.list) t.v = -(400 + 90 * ((t.i * 3) % 5)) * this.S;
    this.#later(12, () => this.spell(early), true);
  }
  /* take the short word as it is */
  take() {
    if (this.away || !this.list.length) return;
    this.spell(early, 0);
    this.#later(0.12, () => this.#cash(early), true);
  }
  /* the late letters come out of the snow at x, y one by one and fly to their places */
  grow(x, y) {
    if (this.away || !this.list.length) return;
    this.order = full;
    this.wait = [];
    const late = this.list.filter((t) => !t.on);
    late.forEach((t, i) => this.#later(i * 0.17, () => this.#launch(t, x, y)));
    this.#later(2.4 + late.length * 0.17, () => this.#cash(full));
  }
  #launch(t, x, y) {
    const { size } = this;
    const [from, up] = [x - size / 2, y - size];
    const ground = this.floor - size;
    const fall = 900 * this.S;
    const high = Math.max(0, up - ground) + size * (0.35 + (t.i % 2) * 0.2); // how far up it goes
    const v = Math.sqrt(2 * fall * high);
    const long = v / fall + Math.sqrt((2 * (high + ground - up)) / fall);
    Object.assign(t, { on: true, x: from, y: up, v: -v, fly: { from, t: 0, long } });
    this.say('hop', x, { pitch: 1 + t.i * 0.06 });
  }
  #cash(order) {
    const long = order.length > early.length;
    this.say('chime', this.left, { count: order.length });
    this.grains.wind(this.#slot(order.length / 2), this.floor, this.size * (long ? 4 : 2.4), {
      long: long ? 0.4 : 0.2,
      out: true,
    });
    this.painter.flash = Math.max(this.painter.flash, long ? 0.22 : 0.08);
    for (const t of this.list) this.#crumble(t, M.gold, long ? 5.5 : 3.2);
    early.forEach((_, i) => this.#later(3 + i * 0.28, () => this.spell(early.slice(0, i + 1))));
  }
  /* another app is on the disc, or this one is back */
  rest(away, atOnce) {
    if (atOnce) {
      this.away = away;
      this.wait = [];
      this.order = early;
      for (const t of this.list)
        Object.assign(t, {
          on: !away && !t.late,
          x: this.#slot(t.i),
          y: this.floor - this.size,
          v: 0,
          fly: null,
        });
      this.step(0);
      return;
    }
    if (away === !!this.away) return;
    this.away = away;
    this.wait = [];
    if (away) for (const t of this.list) this.#crumble(t, M.sand);
    else early.forEach((_, i) => this.#later(0.18 + i * 0.065, () => this.spell(early.slice(0, i + 1))));
  }
  step(dt) {
    for (const w of this.wait) if ((w.t -= dt) <= 0) (w.what(), (w.done = true));
    this.wait = this.wait.filter((w) => !w.done);
    const { size } = this;
    this.list.forEach((t, n) => {
      if (t.on) this.#fall(t, dt);
      this.grains.tiles.set(t.on ? [Math.round(t.x), Math.round(t.y), size, size] : [0, 0, 0, 0], n * 4);
    });
  }
  #fall(t, dt) {
    const at = this.#slot(Math.max(0, this.order.indexOf(t.i)));
    if (t.fly) {
      t.fly.t += dt;
      t.x = mix(t.fly.from, at, clamp(t.fly.t / t.fly.long));
      if (t.fly.t > t.fly.long) t.fly = null;
    } else t.x += (at - t.x) * Math.min(1, dt * 6);
    t.v += 900 * this.S * dt;
    t.y += t.v * dt;
    const ground = this.floor - this.size;
    if (t.v < 0 || t.y <= ground) return;
    t.y = ground;
    if (t.v > 220 * this.S) {
      this.grains.wind(t.x + this.size / 2, this.floor, this.size * 0.9, {
        strong: 0.9,
        long: 0.12,
        out: true,
      });
      this.say('land', t.x, { step: t.i });
    }
    t.v = t.v > 120 * this.S ? -t.v * 0.22 : 0;
  }
}

/* every letter once, side by side, in the strokes the big words are written in */
function glyphs(gpu, n = 128) {
  const { gl } = gpu;
  const c = Object.assign(document.createElement('canvas'), { width: n * letters.length, height: n });
  const x = c.getContext('2d');
  x.fillRect(0, 0, c.width, n);
  x.strokeStyle = '#fff';
  letters.forEach((l, i) => {
    const t = write([l.letter], { height: 1 });
    ink(x, t, n * (i + 0.5), n / 2, Math.min(72, 50 / t.box.w), 62, 19);
  });
  const t = gpu.texture(c.width, n, gl.RGBA8);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
  return t;
}
