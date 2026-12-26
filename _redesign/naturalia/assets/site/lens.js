/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hand lens. What is under it is cut again, finer than paper could hold.
import { Print } from './folio/gl.js';
import { clamp } from './folio/sums.js';

const BIG = 2.5; // how much bigger things look
const REST = 2.6; // seconds without moving, and it is put down

export class Lens {
  constructor(press, book) {
    Object.assign(this, { press, book, print: new Print(press.gl), x: 0, y: 0, seen: 0, want: 0, age: 9 });
  }
  get r() {
    return this.book.phone ? 62 : 82;
  }
  // over this place of this plate
  over(sheet, x, y) {
    if (this.sheet !== sheet || x !== this.x || y !== this.y) this.moved = true;
    Object.assign(this, { sheet, x, y, want: 1, age: 0 });
  }
  away() {
    this.want = 0;
  }
  tick(dt) {
    this.age += dt;
    if (this.age > REST) this.want = 0;
    const was = this.seen;
    this.seen = clamp(this.seen + (this.want ? dt * 6 : -dt * 4));
    return this.seen !== was || (this.seen > 0 && this.moved);
  }
  cut() {
    const { sheet, r, x, y } = this;
    if (!sheet || this.seen <= 0) return;
    this.moved = false;
    const w = (r * 2) / BIG;
    this.press.cut(this.print, sheet.items, {
      wide: r * 2,
      tall: r * 2,
      D: this.book.D,
      from: [x - w / 2, y - w / 2],
      big: BIG,
    });
  }
  draw(press) {
    const { sheet, r, seen } = this;
    if (!sheet || seen <= 0 || !this.print.pictures) return;
    const [x, y] = [sheet.rect[0] + this.x, sheet.rect[1] + this.y];
    const w = (r * 2) / BIG;
    press.glass([x, y, r], seen, true);
    press.sheet([x - r, y - r, r * 2, r * 2], {
      print: this.print,
      plate: sheet.rect,
      tex: [x - w / 2, y - w / 2, w, w],
      dark: sheet.plate.dark,
      lens: [x, y, r, BIG],
      seen,
    });
    press.glass([x, y, r], seen, false);
  }
}
