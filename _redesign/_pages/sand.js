/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A window, and Drizzl's sand in it. The other windows are in windows.js.
import { Grains, WALL } from '../_base/assets/site/toys/grains.js';
import { clamp, dice } from '../_base/assets/site/toys/play.js';

export class Window {
  fit(c, w, h) {
    Object.assign(this, { c, w, h });
    this.made();
    this.draw(0);
  }
  go(progress, speed) {
    this.toy.go(progress, speed);
  }
  play(dt) {
    this.toy.step(dt);
    this.draw(dt);
  }
  tap(x, y) {
    this.toy.tap(x / this.w, y / this.h);
  }
}

const HUES = [[], [83, 232, 227], [241, 158, 220], [241, 191, 104], [143, 155, 255]];
export class SandWindow extends Window {
  constructor(level) {
    super();
    this.level = level;
  }
  made() {
    const cells = clamp((this.w * this.h) / 9, 6000, this.level === 'full' ? 15000 : 7000);
    this.toy = new Grains({ room: [this.w, this.h], level: this.level, seed: 4, cells, mouth: 0.62 });
    this.toy.settle();
    const { cols, rows } = this.toy;
    this.sheet = document.createElement('canvas');
    [this.sheet.width, this.sheet.height] = [cols, rows];
    this.s = this.sheet.getContext('2d');
    this.image = this.s.createImageData(cols, rows);
    this.dots = new Uint32Array(this.image.data.buffer);
    // The same four shades in the same places, so that it looks like grains and not like paint.
    const roll = dice(9);
    this.shade = Uint8Array.from({ length: 1024 }, () => Math.floor(roll() * 4));
    this.inks = new Uint32Array(1024);
    for (let k = 1; k < HUES.length; k++)
      for (let s = 0; s < 4; s++) {
        const [r, g, b] = HUES[k].map((v) => Math.min(255, Math.round(v * [1, 0.9, 0.78, 1.1][s])));
        this.inks[k * 4 + s] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
      }
  }
  draw() {
    const { c, w, h, toy, dots, inks, shade } = this;
    const { cols, rows, field } = toy;
    for (let i = 0; i < field.length; i++)
      dots[i] = field[i] && field[i] !== WALL ? inks[field[i] * 4 + shade[(i * 7 + (i >> 5)) & 1023]] : 0;
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const at = Math.floor(b[i + 1] * rows) * cols + Math.floor(b[i] * cols);
      if (at >= 0 && at < dots.length) dots[at] = inks[b[i + 4] * 4 + ((i >> 3) & 3)];
    }
    this.s.putImageData(this.image, 0, 0);
    c.clearRect(0, 0, w, h);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.sheet, 0, 0, w, h);
  }
}
