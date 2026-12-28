/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts a block of ordinary HTML exactly onto the felt, a card or a plaque, whatever the camera does.
import { V } from './kit/geo.js';
import { smooth } from './kit/shape.js';
const Q = [V(), V(), V(), V()],
  Z = V();
export class Print {
  // s: at [x, z] top left corner, w and h in chip radii, px pixels across one radius, tall: how much longer than wide the print is, so that it reads right from where you sit
  // or: m, the matrix of the thing it is printed on, with x, z the corner in that thing's own flat plane and y its height
  constructor(el, s) {
    this.el = el;
    Object.assign(this, { px: 48, tall: 1.2, y: 0.01, from: 0, to: 9, m: null, turn: 0 }, s);
    this.size();
  }
  size() {
    const { el, w, h, px } = this;
    this.W = Math.round(w * px);
    this.H = Math.round((h * px) / this.tall);
    el.style.width = this.W + 'px';
    el.style.height = 'auto';
    let u = 1;
    el.style.setProperty('--u', u);
    for (let i = 0; i < 30 && (el.offsetHeight > this.H || el.scrollWidth > this.W + 1); i++)
      el.style.setProperty('--u', (u *= 0.96).toFixed(3));
    this.eh = el.offsetHeight;
    this.u = u;
  }
  // The same hand, on a small table: print the index on the card
  // and the complete title in the matching line of the ledger.
  deal(low) {
    if (low === this.low) return;
    this.low = low;
    this.on = null;
    const { el } = this;
    if (!low) {
      this.size();
      return;
    }
    if (this.pip || el.nodeName !== 'LI') return;
    const p = document.createElement('b');
    p.className = 'table-index';
    p.ariaHidden = 'true';
    if (el.hasAttribute('data-way')) p.classList.add('bronze');
    const i = Array.from(el.parentElement.children).indexOf(el);
    const mark = ['♣', '♦', '♥', '♠'][i % 4];
    if (i % 4 === 1 || i % 4 === 2) p.classList.add('ruby');
    p.textContent = (['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][i] ?? i + 1) + mark;
    el.dataset.rank = p.textContent;
    p.style.width = this.W + 'px';
    p.style.height = this.H + 'px';
    p.style.fontSize = Math.floor(Math.min(this.W * 0.42, this.H * 0.78)) + 'px';
    document.body.appendChild(p);
    this.pip = p;
  }
  place(cam, W, H, u) {
    const el = this.low ? this.pip : this.el;
    if (!el) return;
    const height = this.low ? this.H : this.eh;
    const m = typeof this.m === 'function' ? this.m() : this.m;
    if (m === undefined) return;
    const k =
      (this.show ?? 1) * smooth(this.from, this.from + 0.2, u) * (1 - smooth(this.to - 0.2, this.to, u));
    let ok = k > 0.01;
    if (ok) {
      const x0 = this.x,
        x1 = this.x + this.W / this.px,
        z0 = this.z,
        z1 = this.z + (height / this.px) * this.tall,
        c = Math.cos(this.turn),
        s = Math.sin(this.turn);
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ].forEach(([x, z], i) => {
        const a = x - x0,
          b = z - z0;
        Q[i].set(x0 + a * c - b * s, this.y, z0 + a * s + b * c);
        if (m) Q[i].applyMatrix4(m);
        Z.copy(Q[i]).applyMatrix4(cam.matrixWorldInverse);
        if (Z.z > -0.3) ok = false;
        Q[i].project(cam);
      });
    }
    const on = ok && k > 0.5;
    if (this.on !== on) {
      this.on = on;
      el.classList.toggle('on', on);
      el.closest('.stop')?.classList.toggle('on', on);
    }
    if (!ok) {
      if (el.style.opacity !== '0') el.style.opacity = '0';
      return;
    }
    const P = Q.map((q) => [(q.x * 0.5 + 0.5) * W, (0.5 - q.y * 0.5) * H]),
      [a, b, d, e] = P,
      EW = this.W,
      EH = height;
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
