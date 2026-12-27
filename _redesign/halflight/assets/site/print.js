/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts a block of ordinary HTML exactly onto a poster, a board or a sheet of paper, whatever the camera does.
import { M, smooth } from './gl.js';
export class Print {
  // m: where the paper is, with its low left corner at 0, 0. w and h in metres, px: how many pixels of text fill one metre
  constructor(el, s) {
    this.el = el;
    this.stop = el.closest('.stop');
    this.set(s);
  }
  set(s) {
    Object.assign(this, { pad: 0.07 }, s);
    const { el, w, h, px, pad } = this,
      p = (this.p = pad * Math.min(w, h) + 0.02);
    this.W = Math.round((w - p * 2) * px);
    this.H = Math.round((h - p * 2) * px);
    el.style.width = this.W + 'px';
    el.style.height = 'auto';
    // Projected paper does not need sixty synchronous layouts to fit.
    // Find the largest of the original type sizes with a binary search.
    const at = (i) => (this.big || 1.45) * 0.965 ** i;
    const fits = (i) => {
      el.style.setProperty('--u', at(i).toFixed(3));
      return el.offsetHeight <= this.H && el.scrollWidth <= this.W + 1;
    };
    this.slip = el.dataset.print === 'studio' && innerWidth <= 560;
    el.classList.toggle('slip', this.slip);
    if (this.slip) {
      el.style.removeProperty('width');
      el.style.removeProperty('transform');
      this.eh = el.offsetHeight;
      return this;
    }
    let lo = 0,
      hi = 60;
    if (!fits(lo)) {
      while (hi - lo > 1) {
        const m = (hi + lo) >> 1;
        if (fits(m)) hi = m;
        else lo = m;
      }
      lo = hi;
      el.style.setProperty('--u', at(lo).toFixed(3));
    }
    const u = at(lo);
    this.eh = el.offsetHeight;
    this.u = u;
    return this;
  }
  place(view, vp, W, H, u) {
    const el = this.el,
      k = 1 - smooth(0.26, 0.42, Math.abs(u - this.at));
    let ok = k > 0.01;
    const p = this.p,
      y1 = this.h - p - (this.mid ? (this.H - this.eh) / 2 / this.px : 0),
      y0 = y1 - this.eh / this.px,
      P =
        ok && !this.slip
          ? [
              [p, y1],
              [this.w - p, y1],
              [this.w - p, y0],
              [p, y0],
            ].map(([x, y]) => {
              const a = M.point(this.m, [x, y, 0.012]),
                q = M.point(vp, a);
              if (q[3] < 0.3) ok = false;
              return [(q[0] * 0.5 + 0.5) * W, (0.5 - q[1] * 0.5) * H];
            })
          : 0;
    const on = ok && k > 0.5;
    if (this.on !== on) {
      this.on = on;
      el.classList.toggle('on', on);
    }
    if (!ok) {
      if (el.style.opacity !== '0') el.style.opacity = '0';
      return;
    }
    if (this.slip) {
      el.style.opacity = k.toFixed(3);
      return;
    }
    const [a, b, d, e] = P;
    const EW = this.W,
      EH = this.eh;
    const dx1 = b[0] - d[0],
      dx2 = e[0] - d[0],
      sx = a[0] - b[0] + d[0] - e[0],
      dy1 = b[1] - d[1],
      dy2 = e[1] - d[1],
      sy = a[1] - b[1] + d[1] - e[1],
      D = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / D,
      h = (dx1 * sy - sx * dy1) / D;
    el.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / EW, (b[1] - a[1] + g * b[1]) / EW, 0, g / EW, (e[0] - a[0] + h * e[0]) / EH, (e[1] - a[1] + h * e[1]) / EH, 0, h / EH, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(8)).join()})`;
    el.style.opacity = k.toFixed(3);
  }
}
