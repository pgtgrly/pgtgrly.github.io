/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talks: up to three hang side by side under their pictures; more than that make a list with one picture.
import { clamp } from '../kit/shape.js';
import { C } from '../wall/paint.js';
import { Listing } from './listing.js';

export class Talks extends Listing {
  ground = C.bottle;
  ink = C.cream;
  side = 'mint';

  lay(sheet) {
    const { tall } = this.grid;
    const text = this.one('.big').textContent.trim().toUpperCase();
    this.posters = [{ text, x: tall ? 1 : 3, y: 2, w: tall ? 34 : 31, h: 8, ink: C.butter }];
    this.#plan();
    super.lay(sheet);
  }
  #plan() {
    const { H, tall } = this.grid;
    const { print } = this.wall;
    const n = this.items.length;
    const inks = ['butter', 'cream'];
    this.frames = [];
    this.words = [];
    if (!tall && n > 1 && n <= 3) {
      const w = 24;
      const xs = [3, 30, 57];
      const need = Math.max(
        0,
        ...this.items.map((li, i) => this.measure([li], { x: xs[i], y: 0, w: w + 1 }, 1, 0).end),
      );
      const h = clamp(H - need - 16, 10, 24);
      this.items.forEach((li, i) => {
        const box = { x: xs[i], y: 13 + h + 2, w: w + 1 };
        this.frames.push({ x: xs[i], y: 13, w, h });
        this.words.push([[li], { ...this.measure([li], box, 1, 0), size: 1 }, box.w, inks]);
      });
      return;
    }
    const w = tall ? 34 : 43;
    const top = tall ? 13 + print.split(this.text(this.one('.about')), 34).length * 2 : 14;
    const box = { x: tall ? 1 : 3, y: top, w };
    if (!tall) {
      const h = Math.min(H - 17, 27);
      this.frames = [{ x: 50, y: 13, w: 31, h }];
      this.words = [[this.items, this.fit(this.items, box, H - top - 2), w, inks]];
      return;
    }
    const h = clamp(H - this.fit(this.items, box, H - top - 2).end - 3, 0, 24);
    if (h >= 9) {
      this.frames = [{ x: 1, y: top, w: 34, h }];
      box.y += h + 2;
    }
    this.words = [[this.items, this.fit(this.items, box, H - box.y - 1), w, inks]];
  }
  backdrop() {
    this.drift(C.moss, 6, 6);
    this.edges();
  }
  place() {
    const { tall } = this.grid;
    const about = tall ? { x: 1, y: 11, w: 34 } : { x: 38, y: 4, w: 43 };
    this.say(this.one('.about'), about);
    for (const [list, spots, w, inks] of this.words) this.sayList(list, spots, w, inks);
  }
  prepare() {
    super.prepare();
    this.stillFrames();
  }
}
