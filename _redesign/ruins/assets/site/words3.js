/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts a block of ordinary HTML exactly onto a slab of stone in the city, whatever the camera does.
import { V } from './kit/geo.js';
import { smooth } from './kit/shape.js';
const Q = [V(), V(), V(), V()],
  Z = V();
export class Sign {
  // s: { at: [x, y, z] middle of the face, ry, rx, w, h in metres, px: pixels for a metre, from, to: when it can be read }
  constructor(el, s) {
    this.el = el;
    Object.assign(this, { rx: 0, ry: 0, px: 90, pad: 0.4 }, s);
    this.size();
  }
  size() {
    const { el, w, h, px } = this;
    this.W = Math.round((w - this.pad * 2) * px);
    this.H = Math.round((h - this.pad * 2) * px);
    el.style.width = this.W + 'px';
    el.style.height = 'auto';
    let u = this.u || 1;
    el.style.setProperty('--u', u);
    for (let i = 0; i < 24 && (el.offsetHeight > this.H || el.scrollWidth > this.W + 1); i++)
      el.style.setProperty('--u', (u *= 0.955).toFixed(3));
    this.top = this.mid === false ? 0 : Math.max(0, (this.H - el.offsetHeight) / 2);
    el.style.height = el.offsetHeight + 'px';
    this.eh = el.offsetHeight;
  }
  place(cam, W, H, u) {
    const k = smooth(this.from, this.from + 0.22, u) * (1 - smooth(this.to - 0.22, this.to, u)),
      el = this.el,
      host = el.parentElement;
    let ok = k > 0.01;
    if (ok) {
      const c = Math.cos(this.ry),
        s = Math.sin(this.ry),
        cx = Math.cos(this.rx),
        sx = Math.sin(this.rx),
        hw = this.W / this.px / 2,
        y1 = this.h / 2 - this.pad - this.top / this.px,
        y0 = y1 - this.eh / this.px;
      [
        [-hw, y1],
        [hw, y1],
        [hw, y0],
        [-hw, y0],
      ].forEach(([x, y], i) => {
        const yy = y * cx,
          zz = y * sx;
        Q[i].set(this.at[0] + x * c + zz * s, this.at[1] + yy, this.at[2] - x * s + zz * c);
        Z.copy(Q[i]).applyMatrix4(cam.matrixWorldInverse);
        if (Z.z > -0.2) ok = false;
        Q[i].project(cam);
      });
    }
    // Leave a blank slab as it goes round the corner. In particular, the wall of
    // the hall swings sideways much sooner than it disappears into the distance.
    const atRest = Math.abs(u - Math.round(u)) < 0.03;
    const reveal = ok ? k * (atRest ? 1 : smooth(1, 0.97, Math.max(...Q.map((q) => Math.abs(q.x))))) : 0;
    host.classList.toggle('on', reveal > 0.5);
    if (!ok) {
      if (el.style.opacity !== '0') el.style.opacity = '0';
      return;
    }
    const P = Q.map((q) => [(q.x * 0.5 + 0.5) * W, (0.5 - q.y * 0.5) * H]),
      [a, b, d, e] = P,
      EW = this.W,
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
    el.style.opacity = reveal.toFixed(3);
  }
}
