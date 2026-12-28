/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The moving picture on the roll. The slots never move: a strip of coloured tissue slides sideways behind them, and every slot
// uncovers a bit of the next picture as it goes, ten times a second.
import { TRACKS } from './pictures.js';

const ACROSS = 4, // pixels to a track in the painted tissue, and down it
  DOWN = 7;

export class Stage {
  constructor(w, el) {
    this.w = w;
    this.el = el;
    this.canvas = document.createElement('canvas');
    this.x = this.canvas.getContext('2d', { willReadFrequently: true });
    this.tissue = [0, 1].map(() => w.card.texture(1, 1, w.card.colour));
    this.slid = 1;
    this.top = this.end = this.high = 0;
  }
  // box: where it is on the sheet
  fit(box, pit) {
    this.top = box.y;
    this.end = box.y + box.h;
    this.pit = pit;
    this.high = box.h / pit;
    this.fine = this.w.p.phone ? 1 : 1.5; // slots to a track: where there is room they are cut finer than the rest
    this.cell = pit * (this.w.p.phone ? 5.6 : 4.2);
    this.canvas.width = TRACKS * ACROSS;
    this.canvas.height = Math.max(8, Math.round(this.high * DOWN));
    this.show();
    this.show();
  }
  get numbers() {
    return { uStage: [this.top, this.end, this.slid, this.fine], uCell: this.cell ?? 1 };
  }
  get textures() {
    return { tOld: this.tissue[0], tNew: this.tissue[1] };
  }
  // paint the next picture on the tissue
  show() {
    const { x, canvas, w } = this;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.setTransform(ACROSS, 0, 0, DOWN, 0, 0);
    w.duo.paint(x, this.high);
    this.tissue.reverse();
    w.card.send(this.tissue[1], canvas);
    this.slid = w.calm ? 1 : 0;
    w.fresh.paper = true;
  }
  advance(dt) {
    const { w } = this;
    if (!this.high || !this.near) return;
    if (w.duo.feed.stamp) {
      this.show();
      // Its own slide is already painted by the reel. A second blend
      // with the previous tissue would bring back the previous guest.
      w.duo.feed.stamp = false;
      this.slid = 1;
      return;
    }
    this.slid += dt / (w.card.soft && !w.pinned ? 0.2 : 0.1);
    if (this.slid >= 1) this.show();
    w.fresh.paper = true;
  }
  // is any of it between the spools
  get near() {
    const { p, pos, OFF } = this.w,
      y = pos + OFF;
    return this.end > y - 40 && this.top < y + p.by - p.yr + 40;
  }
  // which tracks have light behind them, this far down the picture: 0 is its top, 1 its foot
  lit(down) {
    const { width, height } = this.canvas,
      row = Math.min(height - 1, Math.max(0, Math.round(down * height))),
      { data } = this.x.getImageData(0, row, width, 1),
      out = [];
    for (let t = 0; t < TRACKS; t++) {
      const o = (t * ACROSS + 1) * 4;
      if (data[o + 3] > 127 && data[o] + data[o + 1] + data[o + 2] > 200) out.push(t);
    }
    return out;
  }
  // a row of slots that reached the brass bar between two moments, or nothing
  crossed(y0, y1) {
    if (y1 <= this.top || y1 >= this.end) return null;
    const row = (y) => Math.floor((y - this.top) / (this.cell / 2));
    return row(y0) === row(y1) ? null : this.lit((y1 - this.top) / (this.end - this.top));
  }
}
