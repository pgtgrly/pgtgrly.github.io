/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop of the studio: a hole rubbed in the mist with a sleeve, Botch and Fetch at work behind it, the studio's sign across the street, and under it the letters of the game or the picture of another app.
import { clamp, smooth } from './kit/shape.js';
import { now, tall, calm, still, STUDIO } from './page.js';
import { apps } from './apps.js';
import { loops } from './marks.js';
import { game, tiles, guest, mixed } from './words.js';
import { letter } from './script.js';
import { of } from './hand.js';
import { doodle } from './doodles.js';
import { SHAPE } from './crew.js';

const STEP = 1.16, // from one letter to the next, in letters
  SWEEPS = 6, // how often the sleeve goes to and fro
  FRIGHT = 1.5, // seconds from the dark to the breath
  SELF = 5; // and until the sign shorts out by itself

// to and fro with a sleeve, until there is a hole to look out of
function rubbed(x, y, a, b) {
  const w = (b * 2.5) / SWEEPS,
    p = [];
  for (let i = 0; i < SWEEPS; i++) {
    const v = ((i + 0.5) / SWEEPS) * 2 - 1,
      reach = a * (1 - Math.abs(v) ** 3.2 * 0.42) - w * 0.42,
      way = i % 2 ? -1 : 1;
    for (let k = 0; k <= 10; k++) {
      const h = (k / 5 - 1) * way;
      p.push([x + h * reach, y + v * (b - w * 0.42) - Math.cos(h * 1.5) * b * 0.05 + h * b * 0.03]);
    }
  }
  return [{ p, w, dry: true }];
}
// a square with round corners around a letter
function tile(c, x, y, z, i) {
  const r = z * 0.24,
    h = z / 2,
    square = [];
  for (let k = 0; k <= 32; k++) {
    const a = ((k + 5) / 32) * Math.PI * 2,
      [u, v] = [Math.cos(a), Math.sin(a)],
      round = (t) => Math.sign(t) * Math.min(1, Math.abs(t) * 1.32) * (h - r * 0.12);
    square.push([x + round(u), y + round(v)]);
  }
  const s = z * 0.54,
    wide = of(c)[0] * s;
  return [
    { p: square, w: z * 0.06, dry: true, on: [x, y, h, r] },
    ...letter(c, x - wide / 2, y - s / 2, s, i + 31, { width: 0.26, lean: 0.8 }).map((l) => ({
      ...l,
      dry: true,
    })),
  ];
}

export class Studio {
  constructor({ gx, water, written, breath, sign, crew, dice, say }) {
    Object.assign(this, { gx, water, written, breath, sign, crew, dice, say });
    this.near = 0;
    this.late = 0; // how much of the late letters the breath has uncovered
    this.bangs = 0;
    this.fright = -1; // seconds since the light went out
    apps.on(({ app }) => this.show(app));
  }
  // the room that the page leaves for it, and the lines that go into it
  open(glass) {
    const b = glass.querySelector('.doodle').getBoundingClientRect(),
      { H, W } = now,
      phone = tall(),
      count = Math.max(5, tiles.length),
      z = Math.min(b.width / (count * STEP), H * (phone ? 0.058 : 0.1)),
      room = b.height - z * (phone ? 1.5 : 2.3),
      words = glass.querySelector('.note').getBoundingClientRect().right,
      left = phone ? 0 : Math.max(b.left - 64, words + 14), // the hole stays clear of the words
      right = phone ? W : Math.min(W - 12, b.right + 34),
      half = Math.min((right - left) / 2, (room / 2) * SHAPE);
    this.z = z;
    this.hole = [phone ? W / 2 : right - half, b.top + half / SHAPE - (phone ? 0 : 14), half, half / SHAPE];
    this.row = [phone ? W / 2 : (b.left + b.right) / 2, b.bottom - z * 0.58];
    this.wide = b.width;
    const [x, y, a] = this.hole;
    this.crew.layout(x / H, y / H, (a / H) * 1.02);
    this.sign.place(...this.crew.here(0.66, 1.13), this.crew.unit * 0.235);
    return [...this.hollow(), ...this.picture(apps.app)];
  }
  hollow() {
    return rubbed(...this.hole);
  }
  // what a finger draws under the hole: letters and guest of the first app, or another app's own mark
  picture(app) {
    const [x, y] = this.row,
      { z } = this;
    if (app && app !== game) {
      const s = z * 2.1;
      return loops(app, 3).map((loop) => ({
        p: [...loop, loop[0]].map(([u, v]) => [x + u * s, y - z * 0.55 - v * s]),
        w: s * 0.055,
        dry: true,
      }));
    }
    const places = this.bangs > 1 ? mixed(this.bangs - 1) : tiles.map((t) => t.i),
      from = x - ((tiles.length - 1) / 2) * z * STEP;
    const out = places.flatMap((which, at) =>
      tile(tiles[which].letter, from + at * z * STEP, y, z, which).map((l) => ({
        ...l,
        late: tiles[which].late && this.bangs < 2,
        k: tiles[which].late && this.bangs < 2 ? this.late : 1,
      })),
    );
    if (guest === 'fizz' && !tall()) {
      const s = z * 1.75;
      out.push(
        ...doodle('fizz', from - z * 0.5, y - z * 0.5 - s * 0.97, s, s * 0.05).map((l) => ({
          ...l,
          dry: true,
        })),
      );
    }
    return out;
  }
  // another app: the mist closes over the old picture, and a finger draws the next one
  show(app) {
    if (this.written.stop !== STUDIO) return;
    this.fright = -1;
    this.#redraw(app);
    this.say('squeak', { gain: 0.5 });
  }
  #redraw(app) {
    this.written.replace([...this.hollow(), ...this.picture(app)], 1, true);
  }
  get letters() {
    return apps.app === game && tiles.length > 0;
  }
  // the sign shorts out. The first time the missing letters turn up in Fetch's breath, after that they change places
  bang() {
    this.seen = true;
    if (still) {
      this.bangs++;
      this.late = 1;
      if (this.letters) this.#redraw(game);
      return;
    }
    if (this.fright >= 0 && this.fright < 3) return;
    this.sign.short();
    this.crew.fright();
    this.water.shake();
    this.fright = 0;
    this.say('bang', { gain: 0.9 });
  }
  #breathe() {
    const { H } = now,
      nose = this.crew.here(...this.crew.dog.nose),
      { z } = this;
    this.say('breath', { gain: 0.7 });
    this.bangs++;
    if (!this.letters) return this.breath.puff(nose[0], nose[1] + 0.03, 0.16, { clear: true, stay: 3.5 });
    const late = tiles.map((t) => (t.late || this.bangs > 1 ? t.i : -1)).filter((i) => i >= 0),
      [x, y] = this.row,
      from = x - ((tiles.length - 1) / 2) * z * STEP;
    late.forEach((i) => {
      const to = [(from + i * z * STEP) / H, y / H];
      this.breath.puff(nose[0], nose[1] + 0.02, (z / H) * 1.25, {
        on: 1.5,
        stay: 1.5,
        drift: [to[0] - nose[0], to[1] - nose[1] - 0.02],
      });
    });
    if (this.bangs > 1) this.#redraw(game);
  }
  // the late letters stay readable for as long as there is breath around them, so it is kept fresh
  #keepFresh(dt) {
    if (!this.late || !this.letters) return;
    const { H } = now,
      [x, y] = this.row,
      from = x - ((tiles.length - 1) / 2) * this.z * STEP;
    this.fresh = (this.fresh || 0) - dt;
    if (this.fresh > 0) return;
    this.fresh = 0.9;
    for (const t of tiles)
      if (t.late)
        this.breath.puff((from + t.i * this.z * STEP) / H, y / H, (this.z / H) * 1.25, {
          on: 0.2,
          stay: 1,
          strength: 0.4,
        });
  }
  step(dt, { finger }) {
    this.near = smooth(0.95, 0.5, Math.abs(now.u - STUDIO));
    this.sign.step(dt, this.near);
    if (this.near <= 0 || !this.crew.at) {
      this.seen = false;
      return;
    }
    const { crew, written } = this,
      here = written.stop === STUDIO;
    crew.step(dt, { finger, still: calm() });
    if (!calm() && here && written.done && written.t > SELF && !this.seen && this.near > 0.95) this.bang();
    if (this.fright >= 0) {
      const was = this.fright;
      this.fright += dt;
      if (was < FRIGHT && this.fright >= FRIGHT) this.#breathe();
      const late = this.bangs === 1 ? smooth(FRIGHT + 0.5, FRIGHT + 1.9, this.fright) : this.late;
      if (this.letters && here && Math.abs(late - this.late) > 0.07) this.#uncover(late);
      if (this.fright > FRIGHT + 2) {
        if (this.letters && here) this.#uncover(this.late ? 1 : 0);
        this.fright = -1;
      }
    }
    if (here) this.#keepFresh(dt);
    this.#work(dt);
  }
  #uncover(k) {
    this.late = k;
    for (const l of this.written.body) if (l.late) l.k = k;
    this.written.draw();
  }
  // the squeegee takes the drops away, and Fetch leaves breath on the glass
  #work(dt) {
    const { crew, water, breath } = this,
      { blade } = crew;
    if (blade.on && !calm()) {
      const [x, y] = crew.here(blade.x, blade.y - 0.02),
        r = crew.unit * 0.24;
      water.rub(x - r, y, x + r, y, crew.unit * 0.035, 1, 1);
      water.near(x, y, r, (d) => {
        if (Math.abs(d.y - y) < crew.unit * 0.05) d.gone = 1;
      });
      if (crew.began && this.near > 0.9) this.say('squeegee', { gain: 0.35, pan: -0.2 });
    }
    crew.puffed = (crew.puffed || 0) - dt;
    if (crew.puffed < 0) {
      crew.puffed = 2.7;
      const [x, y] = crew.here(crew.dog.nose[0], crew.dog.nose[1] - 0.1); // under the nose, so that the eyes stay clear
      breath.puff(x, y, crew.unit * 0.2, {
        on: 0.9,
        stay: 1.3,
        strength: 0.42,
        clear: true,
        drift: [0, crew.unit * 0.05],
      });
      // and now and then the nose leaves its print
      if (this.dice() < 0.5)
        breath.puff(...crew.here(...crew.dog.nose), crew.unit * 0.055, {
          on: 0.1,
          stay: 14,
          strength: 0.5,
          clear: true,
        });
    }
  }
  // a hand on the glass here. True when it meant something
  press(x, y) {
    if (this.written.stop !== STUDIO || !this.crew.at) return false;
    const [sx, sy, r] = this.sign.spot,
      { H } = now;
    if (Math.hypot(x - sx, y - sy) < r) {
      this.bang();
      return true;
    }
    const [u, v] = this.crew.there(x, y);
    if (Math.abs(u) < 1.1 && v > -0.3 && v < 1.3) {
      this.crew.knock(x, y);
      this.say('knock', { gain: 0.6 });
      this.say('bark', { gain: 0.8, wait: 0.35, pan: 0.2 });
      this.say('hello', { gain: 0.6, wait: 0.75, pan: -0.2 });
      return true;
    }
    const [rx, ry] = this.row.map((q) => q / H),
      z = this.z / H,
      at = Math.round((x - rx) / (z * STEP) + (tiles.length - 1) / 2);
    if (this.letters && Math.abs(y - ry) < z * 0.6 && at >= 0 && at < tiles.length) {
      this.say('drop', { pitch: 1 + at * 0.12, gain: 0.6 });
      this.water.drop(
        rx + (at - (tiles.length - 1) / 2) * z * STEP,
        ry + z * 0.5,
        clamp(z * 0.09, 0.005, 0.009),
        { wait: 0.2, slow: 0.08 },
      );
      return true;
    }
    return false;
  }
}
