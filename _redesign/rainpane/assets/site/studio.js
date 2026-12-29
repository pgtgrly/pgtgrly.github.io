/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop of the studio: a hole rubbed in the mist with a sleeve, Botch and Fetch at work behind it, the studio's sign across the street, and under it the letters of the game or the picture of another app.
import { clamp, smooth } from './kit/shape.js';
import { now, tall, calm, still, STUDIO } from './page.js';
import { apps } from './apps.js';
import { loops } from './marks.js';
import { game, tiles, guest, mixed } from './speller.js';
import { letter } from './script.js';
import { of } from './hand.js';
import { doodle } from './doodles.js';
import { SHAPE } from './crew.js';

// In the absence of a studio app the shop next door lends an umbrella.
const umbrella = {
  mark: 'M46 13V8Q50 3 54 8V13C76 14 91 31 94 54Q83 45 72 54Q62 45 54 52V79C54 96 28 100 25 80L32 79C34 89 46 89 46 79V52Q37 45 28 54Q17 45 6 54C9 31 24 14 46 13Z',
};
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
  constructor(world) {
    const { gx, water, written, breath, sign, crew, dice, say } = world;
    Object.assign(this, { gx, water, written, breath, sign, crew, dice, say });
    this.near = 0;
    this.late = 0; // how much of the late letters the breath has uncovered
    this.bangs = 0;
    this.fright = -1; // seconds since the light went out
    const off = apps.onFrame(({ app }) => {
      this.sign.show(this.letters ? null : app);
      this.show(app);
      if (still && this.written.stop === STUDIO) world.run?.(1);
    });
    world.signal.addEventListener('abort', off, { once: true });
  }
  // the room that the page leaves for it, and the lines that go into it
  open(glass) {
    const b = glass.querySelector('.doodle').getBoundingClientRect(),
      { H, W } = now,
      phone = tall(),
      count = Math.max(5, tiles.length),
      z = Math.min(b.width / (count * STEP), H * (phone ? 0.058 : 0.1)),
      room = Math.max(16, b.height - z * (phone ? 1.5 : 2.3)),
      words = glass.querySelector('.note').getBoundingClientRect().right,
      left = phone ? 0 : Math.max(b.left - 64, words + 14), // the hole stays clear of the words
      right = phone ? W : Math.min(W - 12, b.right + 34),
      half = Math.max(8, Math.min((right - left) / 2, (room / 2) * SHAPE));
    this.z = z;
    this.hole = [phone ? W / 2 : right - half, b.top + half / SHAPE - (phone ? 0 : 14), half, half / SHAPE];
    this.row = [phone ? W / 2 : (b.left + b.right) / 2, b.bottom - z * 0.58];
    this.wide = b.width;
    const [x, y, a] = this.hole;
    this.crew.layout(x / H, y / H, (a / H) * 1.02);
    this.#frame(glass);
    this.sign.show(this.letters ? null : (apps.app ?? umbrella));
    this.#hang(apps.app);
    return [...this.hollow(), ...this.picture(apps.app)];
  }
  // A tall note can be read independently of the glass. Leave its
  // first line in place unless it would hide the selector or its link.
  #frame(glass) {
    this.note = glass?.querySelector('.note') ?? this.note;
    const note = this.note;
    if (!note || note.scrollHeight <= note.clientHeight) return;
    const app = note.querySelector('.apps'),
      row = app?.querySelector('.apps-nav');
    if (!row) return;
    const box = note.getBoundingClientRect(),
      nav = row.getBoundingClientRect(),
      group = app.getBoundingClientRect();
    const top = group.height <= box.height ? group.top : nav.top;
    if (nav.bottom > box.bottom - 1) note.scrollTop += nav.bottom - box.bottom + 2;
    else if (top < box.top + 1) note.scrollTop += top - box.top - 2;
  }
  #hang(app) {
    this.sign.place(
      ...this.crew.here(0.615, 1.028),
      this.crew.unit * (app === game && tiles.length ? 0.235 : 0.29),
    );
  }
  hollow() {
    return rubbed(...this.hole);
  }
  // what a finger draws under the hole: letters and guest of the word game, or another app's own mark
  picture(app) {
    const [x, y] = this.row,
      { z } = this;
    if (app !== game || !tiles.length) {
      app ??= umbrella;
      const s = z * (tall() ? 2.16 : 2.54);
      const lines = loops(app, 2.45).map((loop) => ({
        p: [...loop, loop[0]].map(([u, v]) => [x + u * s, y - z * 0.62 - v * s]),
        w: s * 0.046,
        dry: true,
      }));
      // A pair of finger strokes under the sign. Leave the middle clear
      // for the emblem and the drops that follow its lower edge.
      for (const d of [-1, 1]) {
        const span = Math.max(0, Math.min(this.wide * 0.45, z * 3.4) - s * 0.59);
        if (span < z * 0.42) continue;
        const p = Array.from({ length: 25 }, (_, i) => {
          const q = i / 24,
            wave =
              app.motion === 'pour' ? Math.sin(q * 10) : app.motion === 'orbit' ? Math.cos(q * 3) : 1 - q;
          return [x + d * (s * 0.59 + span * q), y - z * (0.64 + 0.22 * wave)];
        });
        lines.push({ p, w: z * 0.067, dry: true });
      }
      return lines;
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
    this.late = Number(this.bangs > 0);
    this.seen = !this.letters;
    this.#frame();
    this.#hang(app);
    this.#redraw(app);
    if (!still) this.#drip();
    this.say('squeak', { gain: 0.5 });
  }
  #redraw(app) {
    // Close the old grooves before a new finger touches the glass.
    // In a still view there is just one frame to clear the previous word.
    this.gx.mist({ to: 0.97, k: 1, forget: 1, fade: 1, hold: 0 });
    this.written.replace([...this.hollow(), ...this.picture(app)], 1, true);
    this.written.speed *= 4.3;
    this.written.healing = 0.4;
  }
  #drip() {
    const [x, y] = this.row;
    for (let i = -2; i <= 2; i++)
      this.water.drop(
        (x + i * this.z * 0.36) / now.H,
        (y + this.z * (0.28 - 0.18 * Math.abs(i))) / now.H,
        clamp((this.z * 0.12) / now.H, 0.004, 0.009),
        { wait: 0.04 * Math.abs(i), slow: 0.12 },
      );
  }
  get letters() {
    return apps.app === game && tiles.length > 0;
  }
  // the sign shorts out. The first time the missing letters turn up in Fetch's breath, after that they change places
  bang() {
    this.seen = true;
    if (!this.letters) {
      this.sign.touch();
      this.#drip();
      this.crew.knock(this.sign.spot[0], this.sign.spot[1]);
      this.say('drop', { gain: 0.7, pitch: 1.1 });
      return;
    }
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
    if (this.letters && !calm() && here && written.done && written.t > SELF && !this.seen && this.near > 0.95)
      this.bang();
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
    if (!this.letters && Math.hypot(x - rx, y - ry + 0.6 * z) < 1.3 * z) {
      this.bang();
      return true;
    }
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
