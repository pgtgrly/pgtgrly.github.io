/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job: the machine's own search. Nobody types, it finds things by itself, and it opens them faster than anybody could close them.
import { rng, mix } from './kit/shape.js';
import { ink } from './hues.js';

const TYPING = 0.055; // seconds a letter
const PAUSE = 0.35; // seconds between the last letter and the first window
const OPEN = 0.042; // seconds between one window opening and the next
const SWEEPS = 7; // this many rows of windows, then the oldest place is cleared
const FADE = 0.7; // seconds it takes to clear a place
// each row of windows opens along a piece of a circle: middle x, y and radius as shares of the screen's height, then from and to in turns
const ARCS = {
  wide: [
    [0.92, 0.62, 0.36, -0.42, 0.2],
    [0.42, 1.06, 0.4, -0.46, -0.06],
    [1.02, 0.36, 0.2, 0.52, -0.12],
    [0.62, 0.62, 0.2, 0.3, 0.95],
    [1.12, 0.96, 0.36, -0.5, -0.12],
    [0.2, 0.68, 0.18, -0.3, 0.26],
    [0.78, 0.2, 0.26, 0.24, -0.02],
  ],
  tall: [
    [0.22, 0.56, 0.16, -0.4, 0.3],
    [0.32, 0.86, 0.18, -0.5, -0.02],
    [0.12, 0.8, 0.14, 0.55, 0.05],
    [0.3, 0.5, 0.12, 0.2, 0.9],
    [0.24, 0.72, 0.2, -0.3, 0.15],
    [0.08, 0.5, 0.2, -0.2, 0.2],
  ],
};

export class FindStop {
  constructor({ signal, screen, loose, sound, tall, dog, panels, words }) {
    Object.assign(this, { screen, loose, sound, tall, dog, panels });
    this.words = words;
    this.field = document.querySelector('.find .for');
    this.arcs = ARCS[tall ? 'tall' : 'wide'];
    this.size = tall ? [92, 62] : [136, 88];
    this.r = rng(5);
    document.querySelector('[data-close]')?.addEventListener('click', () => this.closeOne(), { signal });
  }
  enter() {
    this.t = -0.5;
    this.word = this.words.length ? Math.floor(this.r() * this.words.length) : 0;
    this.rows = [];
    this.made = 0;
    this.fades = [];
    this.type();
    this.sits();
  }
  leave() {
    this.rows = [];
    this.fades = [];
    this.dog.hide();
  }
  // a finished picture: three rows, already open
  settle({ tidy }) {
    this.enter();
    this.field.textContent = this.words[this.word] ?? '';
    if (tidy) return;
    for (let i = 0; i < (this.tall ? 3 : 5); i++) {
      const row = this.row();
      while (!row.done) this.open(row);
    }
    this.rows = [];
    this.t = 0;
  }
  sits() {
    const at = this.panels.spot('.find');
    if (!at) return;
    const seat = [at[0] + at[2] * (this.tall ? 0.72 : 0.8), at[1] + 2];
    this.seat = seat;
    this.dog.put(...seat, -1).then({ wait: 1, pose: { sit: 1 } });
  }
  type() {
    this.said = this.words[this.word % this.words.length] ?? '';
    this.word++;
  }
  row() {
    const arc = this.arcs[this.made % this.arcs.length];
    const [cx, cy, r, from, to] = arc.map((v, i) => (i < 3 ? v * this.screen.h : v * Math.PI * 2));
    const n = Math.max(6, Math.round((Math.abs(to - from) * r) / 15));
    const hue = (this.made * 0.23 + 0.05) % 1;
    const row = { cx, cy, r, from, to, n, i: 0, t: 0, hue, say: this.made * 13 };
    if (this.made >= SWEEPS) {
      const old = this.arcs[this.made % this.arcs.length];
      this.fades.push({
        x: old[0] * this.screen.h,
        y: old[1] * this.screen.h,
        r: old[2] * this.screen.h + this.size[0] * 0.8,
        t: 0,
      });
      row.t = -FADE;
    }
    this.made++;
    this.rows.push(row);
    return row;
  }
  at(row, i) {
    const a = mix(row.from, row.to, i / (row.n - 1));
    return [row.cx + Math.cos(a) * row.r, row.cy + Math.sin(a) * row.r];
  }
  open(row) {
    const [x, y] = this.at(row, row.i);
    const [w, h] = this.size;
    const hue = row.hue + row.i * 0.011;
    row.i++;
    if (row.i >= row.n) {
      row.done = true;
      this.loose.add(x, y, w, h, hue, { say: row.say + row.i });
    } else this.screen.stamp(x - w / 2, y - h / 2, w, h, ink(hue), { say: row.say + row.i, shade: 0.26 });
  }
  closeOne() {
    const list = this.loose.list.filter((it) => !it.falls && !it.held && !it.carried);
    const it = list.sort((a, b) => b.w - a.w || b.age - a.age)[0];
    if (it) this.loose.close(it, it.x + 8, it.y + 14);
    else this.row();
  }
  tick(dt, { still, tidy }) {
    if (still || tidy) return;
    this.t += dt;
    const letters = Math.floor(this.t / TYPING);
    if (letters <= this.said.length + 2) this.field.textContent = this.said.slice(0, Math.max(0, letters));
    if (letters !== this.letters && letters > 0 && letters <= this.said.length)
      this.sound('key', this.screen.w * 0.3);
    this.letters = letters;
    if (this.t > this.said.length * TYPING + PAUSE) {
      this.row();
      this.t = -0.15;
      this.type();
    }
    for (const f of [...this.fades]) {
      const was = f.t;
      f.t = Math.min(1, f.t + dt / FADE);
      this.screen.healDots(f.x, f.y, f.r, was, f.t);
      if (f.t === 1) this.fades.splice(this.fades.indexOf(f), 1);
    }
    for (const row of this.rows) {
      row.t += dt;
      while (row.t > OPEN && !row.done) {
        row.t -= OPEN;
        this.open(row);
        if (row.i % 3 === 1) this.sound('open', this.at(row, row.i)[0], 0.5, row.i / row.n);
      }
    }
    this.rows = this.rows.filter((row) => !row.done);
    this.chase();
  }
  // the dog goes after the small ones and carries them off
  chase() {
    const { dog } = this;
    if (this.prey) {
      if (this.prey.carried) [this.prey.x, this.prey.y] = [dog.grip[0], dog.grip[1] + 4];
      if (!dog.busy) this.prey = null;
      return;
    }
    const prey = this.loose.list.find((it) => it.bred && it.shy > 1 && it.age > 0.8 && !it.held && !it.falls);
    if (!prey) return;
    this.prey = prey;
    dog.stop().then(
      { to: () => [prey.x - 30 * dog.face, prey.y + 30], pace: 430, pose: {} },
      {
        call: () => {
          prey.carried = true;
          prey.writes = false;
          this.sound('bark', dog.x);
        },
      },
      { to: [-70, this.screen.h * 0.7], pace: 330 },
      { call: () => this.loose.remove(prey) },
      { to: this.seat, pace: 260 },
      { wait: 0.2, face: -1, pose: { sit: 1, happy: 1, glad: 1 } },
    );
  }
}
