/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall as a grid of modules: how many there are, how large one is, and which is which. Some plain ones carry on past the page's edges.

export class Grid {
  constructor(canvas, band) {
    this.vw = canvas.clientWidth;
    this.vh = canvas.clientHeight;
    this.band = band;
    this.tall = this.vw < this.vh * 1.05 || this.vw < 620;
    this.W = this.tall ? 36 : 84;
    this.cw = this.vw / this.W; // a module's width on the screen, in pixels
    this.H = Math.max(band ? 6 : this.tall ? 60 : 40, Math.round(this.vh / (this.cw * 1.25)));
    this.rh = this.vh / this.H;
    this.ch = this.rh / this.cw; // its height, when its width is 1
    this.MX = band ? (this.tall ? 7 : 18) : this.tall ? 7 : 13;
    this.MY = band ? 6 : this.tall ? 5 : 9;
    this.TW = this.W + 2 * this.MX;
    this.TH = this.H + 2 * this.MY;
    this.N = this.TW * this.TH;
  }
  id(x, y) {
    return x + this.MX + (y + this.MY) * this.TW;
  }
  has(x, y) {
    return x >= -this.MX && y >= -this.MY && x < this.W + this.MX && y < this.H + this.MY;
  }
  every(tell) {
    let n = 0;
    for (let y = -this.MY; y < this.H + this.MY; y++)
      for (let x = -this.MX; x < this.W + this.MX; x++) tell(x, y, n++);
  }
  /* a place on the wall in the hall's own measure: one module wide is 1, and up is up */
  spot(x, y) {
    return [x, (this.H - y) * this.ch];
  }
}
