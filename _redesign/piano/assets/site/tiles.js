/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters on the keys. The app being shown says which; the late ones only come after the bang.
import { clamp } from './kit/shape.js';
import { mixed, spelling } from './words.js';
import { font } from './faces.js';
import { $ } from './page.js';

const MOST = 8,
  CELL = 128;

export class Tiles {
  constructor(w) {
    this.w = w;
    this.canvas = document.createElement('canvas');
    this.canvas.width = CELL * MOST;
    this.canvas.height = CELL;
    this.texture = w.card.texture(1, 1, w.card.colour);
    this.all = []; // { letter, late, on (it belongs on its key now), u (0 up out of sight, 1 lying there), v }
    this.blown = false;
    this.bangs = 0;
    this.seen = 0;
    this.status = $('.said');
  }
  spell(app) {
    const { before, after } = spelling(app),
      letters = [...after].slice(0, MOST),
      order =
        this.bangs > 1 && letters.length === after.length ? mixed(this.bangs - 1) : letters.map((_, i) => i);
    this.app = app;
    this.all = letters.map((_, i) => {
      const from = order[i];
      return {
        letter: letters[from],
        late: from >= before.length,
        on: this.blown || from < before.length,
        u: 0,
      };
    });
    this.#print();
    this.say();
  }
  // one of the studio's other apps: these fly off, and its own come down
  change(app) {
    this.w.sound.play('puff');
    this.spell(app);
  }
  #print() {
    const x = this.canvas.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, CELL * MOST, CELL);
    x.fillStyle = '#fff';
    x.font = font(CELL * 0.86, 700);
    x.textAlign = 'center';
    this.all.forEach(({ letter }, i) => {
      const m = x.measureText(letter),
        y = (CELL + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      x.fillText(letter, (i + 0.5) * CELL, y);
    });
    this.w.card.send(this.texture, this.canvas);
    this.w.fresh.keys = true;
  }
  // the key the first tile is on, and how many keys there are from one to the next
  get place() {
    const { p } = this.w,
      n = this.all.length,
      wide = ((p.W / p.U) * 17.5) / 24, // keys across the window, where the tiles lie
      step = (n - 1) * 2 + 1 < wide - 0.6 ? 2 : 1;
    return { n, step, first: -Math.floor(((n - 1) * step + 1) / 2) };
  }
  key(i) {
    const { first, step } = this.place;
    return first + i * step;
  }
  get word() {
    return this.all
      .filter((a) => a.on)
      .map((a) => a.letter)
      .join('');
  }
  say() {
    if (this.status) this.status.textContent = this.word ? `The keys say ${this.word}.` : '';
  }
  // the bang throws them all off the keys; the dog brings them back one at a time
  scatter() {
    this.blown = true;
    this.bangs++;
    this.spell(this.app);
    for (const a of this.all) a.on = false;
  }
  land(i) {
    const a = this.all[i];
    if (!a || a.on) return;
    a.on = true;
    if (this.all.every((b) => b.on)) this.say();
  }
  // he ran past underneath
  hop(i) {
    const a = this.all[i];
    if (a?.on && a.u > 0.99) a.u = 0.72;
  }
  all_down() {
    for (const a of this.all) a.on = true;
    this.say();
  }
  advance(dt) {
    const { w } = this,
      near = !!w.stage?.near && w.way.view.z === 1;
    this.seen = near ? this.seen + dt : 0;
    this.all.forEach((a, i) => {
      const was = a.u,
        down = near && a.on && (w.calm || this.seen > 0.25 + i * 0.09);
      a.u = w.calm ? +down : clamp(a.u + (down ? dt * 2.6 : -dt * 3.5));
      if (was < 1 && a.u >= 1 && !w.calm) w.sound.play('tile', { pan: (this.key(i) / 14) * 0.8, pitch: 1 });
      if (was !== a.u) w.fresh.keys = true;
    });
  }
  get numbers() {
    const { n, first, step } = this.place;
    return { uOn: [n, first, step] };
  }
  get lists() {
    const u = new Float32Array(MOST),
      late = new Float32Array(MOST);
    this.all.forEach((a, i) => {
      u[i] = a.u;
      late[i] = +a.late;
    });
    return { uTile: [u, 1], uLate: [late, 1] };
  }
}
