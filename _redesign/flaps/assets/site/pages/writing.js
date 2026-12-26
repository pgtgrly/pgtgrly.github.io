/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing: the latest posts, and a large picture that changes with the line you point at.
import { clamp } from '../kit/shape.js';
import { C } from '../wall/paint.js';
import { Listing } from './listing.js';

export class Writing extends Listing {
  ground = C.cream;
  ink = C.cobalt;
  side = 'butter';
  swell = 1.1;

  lay(sheet) {
    const { H, tall } = this.grid;
    const text = this.one('.big').textContent.trim().toUpperCase();
    this.posters = [
      tall ? { text, x: 1, y: 2, w: 34, h: 8, ink: C.wine } : { text, x: 3, y: 3, w: 42, h: 9, ink: C.wine },
    ];
    this.w = tall ? 34 : 43;
    const box = { x: tall ? 1 : 3, y: tall ? 11 : 14, w: this.w };
    const room = H - box.y - 5;
    this.frames = [];
    if (!tall) {
      const h = Math.min(H - 6, 29);
      this.frames = [{ x: 50, y: Math.round((H - h) / 2), w: 31, h }];
    } else {
      const h = clamp(H - this.fit(this.items, box, room).end - 6, 0, 26);
      if (h >= 9) {
        this.frames = [{ x: 1, y: box.y, w: 34, h }];
        box.y += h + 2;
      }
    }
    if (!this.items.length) this.frames = [];
    this.spots = this.fit(this.items, box, H - box.y - 4);
    super.lay(sheet);
  }
  backdrop() {
    this.drift(C.bone, 9, 5);
    this.edges();
  }
  place() {
    const { H, tall } = this.grid;
    this.sayList(this.items, this.spots, this.w, ['deep', 'wine']);
    const y = Math.min(H - 3, this.spots.end + (tall ? 1 : 2));
    this.say(this.one('[data-more]'), { x: tall ? 2 : 4, y, w: 30, on: 'wine', ink: 'cream' });
  }
  prepare() {
    super.prepare();
    this.stillFrames();
  }
}
