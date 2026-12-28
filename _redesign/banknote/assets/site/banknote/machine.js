/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The numbering machine under the badge. It has a wheel for every letter of the word, and a star where a letter is missing.
// The dog works it: see dog.js. Other apps print their seal over each star, using the medal's die.
import { M4, TAU, clamp } from './gl.js';
import { after, before, mixed, tiles } from '../speller.js';
import * as F from './wheels.js';
import { any } from './note.js';
import { say } from './sound.js';

const STAR = -1;
const STAYS = 15; // seconds that the whole word stays
const letters = [...new Set(after)];
export const LETTERS = letters;
// a number for the shader: which letter, and whether it is one of the first
const code = (k) =>
  k < 0 ? letters.length * 2 : letters.indexOf(tiles[k].letter) * 2 + (tiles[k].late ? 0 : 1);
const home = tiles.map((q) => q.i);
export const wheelsFor = () => Math.max(3, after.length);

export class Machine {
  constructor(side, plan) {
    const [x, y, a] = plan.wheels;
    const n = wheelsFor();
    Object.assign(this, { x, y, a, n, roof: y + a * 1.14, ends: x + F.wide(a, n) / 2 });
    this.plateAt = [this.ends + a * F.PLATE, y - a * 0.62];
    const drum = side.mesh(F.drum(a));
    this.wheels = Array.from({ length: n }, () => {
      const form = side.put({
        mesh: drum,
        halo: 0,
        line: 0.8,
        face: new Float32Array(F.FACES).fill(code(STAR)),
      });
      return { a: 0, aim: 0, slow: 3, shows: STAR, form };
    });
    this.box = side.put({ mesh: side.mesh(F.housing(a, n)), halo: 3 });
    this.plate = side.put({ mesh: side.mesh(F.plate(a)), halo: 0 });
    this.loose = tiles.map((q) => {
      const face = new Float32Array(F.FACES).fill(code(q.i));
      return {
        off: true,
        form: side.put({ mesh: side.mesh(F.tile(a, q.late)), halo: 2.6, off: true, face }),
      };
    });
    this.away = !after;
    this.order = home;
    this.bangs = 0;
    this.down = 0; // how far the plate has gone down
    this.wait = 0;
    this.joy = 0;
    this.first(true);
  }
  at(i) {
    return this.x + (i - (this.n - 1) / 2) * this.a * 1.02;
  }

  /* ---- what the wheels say ---- */
  turn(i, k, { now = false, spins = 0, slow = 3 } = {}) {
    const w = this.wheels[i];
    if (w.shows === k && !spins && !now) return;
    w.shows = k;
    if (now) {
      w.a = w.aim = 0;
      w.form.face[0] = code(k);
      return;
    }
    const from = Math.round(w.a / F.STEP);
    const to = from + 3 + spins * F.FACES;
    // whatever passes by on the way there is made up
    for (const q of [2, 4])
      w.form.face[(from + q) % F.FACES] = code(
        this.away || any() < 0.3 ? STAR : Math.floor(any() * tiles.length),
      );
    w.form.face[to % F.FACES] = code(k);
    w.aim = to * F.STEP;
    w.slow = slow;
  }
  set(places, o = {}) {
    this.wheels.forEach((_, i) =>
      this.turn(i, places[i] ?? STAR, { ...o, slow: (o.slow ?? 3.6) - i * (o.spins ? 0.3 : 0.2) }),
    );
  }
  first(now) {
    this.state = this.away ? 'away' : 'first';
    this.order = home;
    this.wait = 0;
    this.set(this.away ? [] : home.slice(0, before.length), { now });
  }
  whole(now) {
    if (this.away) return this.first(now);
    this.state = 'whole';
    this.order = home;
    this.wait = 0;
    this.set(home, { now });
    if (!now) {
      this.joy = 1.6;
      say.win();
    }
  }
  // another app: { true } sends the letters away, { false } brings them back
  leave(away, now) {
    this.away = away || !after;
    if (this.away) for (const w of this.wheels) w.form.face.fill(code(STAR));
    for (const q of this.loose) q.off = q.form.off = true;
    this.state = this.away ? 'away' : 'first';
    this.order = home;
    this.wait = 0;
    this.set(this.away ? [] : home.slice(0, before.length), now ? { now } : { spins: 1, slow: 9 });
  }
  // the blast takes the letters off their wheels. They come down as another word
  scatter(b, still) {
    const order = this.away ? null : mixed(++this.bangs);
    if (!order) return this.set([], { spins: 3, slow: 2 });
    this.state = 'mixed';
    this.order = order;
    this.wait = 0;
    if (still) return this.set(order, { now: true });
    const { x, y, a } = this;
    order.forEach((k, to) => {
      const from = this.wheels.findIndex((w) => w.shows === k);
      const i = from < 0 ? to : from;
      const q = this.loose[k];
      q.off = q.form.off = false;
      Object.assign(q, {
        t: -0.1 - to * 0.05,
        dur: 2.3 + to * 0.16,
        to,
        from: [this.at(i), y, a * 0.9],
        via: [
          x + (this.at(i) - x) * (1.8 + any()) + (any() - 0.5) * 140,
          y - 40 - any() * 90,
          420 + any() * 260,
        ],
        spin: [2 + (k % 2), 1 + ((k + this.bangs) % 3), k % 2 ? 1 : -1],
      });
    });
    this.wheels.forEach((_, i) => this.turn(i, STAR, { spins: 2, slow: 1.6 }));
    return null;
  }

  /* ---- the plate ---- */
  // what there is to do for somebody who jumps
  get job() {
    if (this.loose.some((q) => !q.off)) return '';
    if (this.state === 'first' && after !== before) return this.wait > 4.5 ? 'late' : '';
    return this.state === 'mixed' && this.wait > 0.7 ? 'sort' : '';
  }
  press() {
    this.down = 1;
    say.press();
    if (this.state === 'mixed') {
      const i = this.order.findIndex((k, j) => k !== j);
      if (i >= 0) {
        const j = this.order.indexOf(i);
        this.order = this.order.map((k, q) => (q === i ? i : q === j ? this.order[i] : k));
        for (const q of [i, j]) this.turn(q, this.order[q], { slow: 4.4 });
      }
      this.wait = 0;
      if (this.order.every((k, q) => k === q)) this.whole();
    } else if (this.state === 'first' && after !== before) this.whole();
    else {
      // nothing to put right: round they go
      const shows = this.wheels.map((w) => w.shows);
      this.set(shows, { spins: 2, slow: 2.8 });
      this.joy = 1;
    }
  }
  near(x, y) {
    return (
      Math.abs(x - this.x) < F.wide(this.a, this.n) / 2 + this.a * 0.3 && Math.abs(y - this.y) < this.a * 1.3
    );
  }
  step(dt, here) {
    const { a, y } = this;
    if (here) this.wait += dt;
    if (this.state === 'whole' && after !== before && this.wait > STAYS) this.first();
    this.joy = Math.max(0, this.joy - dt);
    this.down *= Math.exp(-dt * 7);
    this.wheels.forEach((w, i) => {
      const was = Math.floor(w.a / F.STEP);
      w.a += (w.aim - w.a) * (1 - Math.exp(-dt * w.slow));
      if (Math.abs(w.a - w.aim) < 0.002) w.a = w.aim;
      if (was !== Math.floor(w.a / F.STEP)) say.tick(0.12);
      w.form.m = M4.all(M4.move(this.at(i), y), M4.rx(w.a));
    });
    this.box.m = M4.move(this.x, y);
    this.plate.m = M4.move(this.plateAt[0], this.plateAt[1] - this.down * a * 0.2);
    for (const q of this.loose) {
      if (q.off) continue;
      q.t += dt;
      const k = clamp(q.t / q.dur);
      const u = 1 - (1 - k) ** 2.2;
      const to = [this.at(q.to), y, a * 0.88];
      const p = q.from.map((v, i) => (1 - k) ** 2 * v + 2 * k * (1 - k) * q.via[i] + k * k * to[i]);
      q.form.m = M4.all(
        M4.move(...p),
        M4.rx(TAU * q.spin[0] * u),
        M4.ry(TAU * q.spin[1] * u),
        M4.rz(TAU * q.spin[2] * u),
      );
      if (k < 1) continue;
      q.off = q.form.off = true;
      this.turn(q.to, this.order[q.to], { now: true });
      say.tick(0.8);
    }
  }
}
