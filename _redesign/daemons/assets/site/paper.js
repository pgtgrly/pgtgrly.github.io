/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The words. They are ordinary text in the page; this lays every piece of it flat on its board, in the same perspective, so it stays
   real text that can be read, selected and clicked. It also says how high a board has to be to hold its words. */
import { sheet } from './stand.js';
const { min, max, cos, sin, hypot } = Math,
  ease = (x) => {
    x = min(1, max(0, x));
    return x * x * (3 - 2 * x);
  };
export class Paper {
  constructor(order) {
    this.order = order;
    const get = (s) => document.querySelector(s);
    this.top = get('.title');
    this.end = get('[data-stop="end"]');
    this.box = Object.fromEntries(order.map((n) => [n, get(`[data-stop="${n}"]`)]));
    this.cells = [...document.querySelectorAll('.posts li')];
  }
  destination(name) {
    if (name === this.next) return;
    this.next = name;
    if (!name) {
      this.link.hidden = true;
      return;
    }
    if (!this.link) {
      this.link = document.createElement('a');
      this.link.className = 'destination';
      this.heading = document.createElement('strong');
      this.caption = document.createElement('span');
      this.link.append(this.heading, this.caption);
      this.top.after(this.link);
    }
    const room = this.box[name] || this.end;
    const preview = room.querySelector(name === 'studio' ? '.motto' : 'li a');
    this.link.href = '#' + name;
    this.heading.textContent = room.querySelector('h2').textContent;
    this.caption.textContent = preview?.textContent || '';
    this.link.hidden = false;
  }
  el(b) {
    return b.cell == null ? this.box[b.sign] : this.cells[b.cell];
  }
  /* the height of some words in rows of the picture, at a width of so many columns. Smaller letters if it would be more than `most` */
  measure(name, cols, most, cell, k, tall, edge, low) {
    const el = cell == null ? this.box[name] : this.cells[cell],
      w = cols * k,
      big = name === 'job';
    let z = tall ? (big ? 24 : 17) : big ? min(34, max(20, w / 25)) : min(22, max(16, w / 41));
    if (cell != null) z = tall ? 17 : min(20, max(15, w / 21));
    el.hidden = false;
    el.classList.remove('long');
    el.style.width = w + 'px';
    el.style.height = '';
    el.style.setProperty('--edge', edge * k + 'px');
    for (; ; z -= 0.5) {
      el.style.fontSize = z + 'px';
      if (el.offsetHeight <= most * k || z <= (low ? 14 : 15)) break; // low: there is little height
    }
    // If the sign holds more than a screen, let the lettering scroll on
    // the board. Making every target ever smaller defeats its purpose.
    if (cell == null && el.offsetHeight > most * k) {
      el.classList.add('long');
      el.style.height = Math.floor(most * k) + 'px';
    }
    el._w = w;
    el._h = el.offsetHeight;
    return el._h / k;
  }
  // the screens there is room for; older posts are behind the last one
  keep(ids) {
    this.cells.forEach((el, i) => {
      el.hidden = !ids.has(i);
      if (el.hidden) el._w = 0;
    });
  }
  see(el, a) {
    const o = a < 0.02 ? '0' : a > 0.98 ? '1' : a.toFixed(2);
    if (el._o === o) return;
    el._o = o;
    el.style.opacity = o;
    el.style.visibility = a < 0.02 ? 'hidden' : 'visible';
    el.classList.toggle('on', a > 0.6);
  }
  /* boards: from stand.js. sight(board): can it be seen from here at all */
  lay(boards, cam, { W, k, dim = 0, sight }) {
    const ca = cos(cam.a),
      sa = sin(cam.a),
      some = {};
    for (const b of boards) {
      if (!b.sign) continue;
      const el = this.el(b);
      if (!el?._w) continue;
      let a = 0;
      const at = (x, y, z) => {
          const X = x - cam.x,
            Y = y - cam.y,
            t = X * ca + Y * sa;
          return [(W / 2 + ((Y * ca - X * sa) * cam.f) / t) * k, (cam.hz - ((z - cam.z) * cam.f) / t) * k, t];
        },
        d = b.far,
        p = at(b.x1, b.y1, b.z + b.tall),
        q = at(b.x2, b.y2, b.z + b.tall);
      if (p[2] > 20 && q[2] > 20 && q[0] > p[0] + 20) {
        const m = (p[2] + q[2]) / 2,
          off = hypot((p[0] + q[0]) / 2 / k - W / 2) / W;
        a =
          ease((2.3 * d - m) / (0.9 * d)) *
          ease((m - 0.42 * d) / (0.24 * d)) *
          ease((1.1 - off) * 3) *
          (1 - dim);
        if (a > 0.02 && !sight(b)) a = 0;
      }
      b.a = (b.a ?? 0) + (a - (b.a ?? 0)) * cam.ink;
      a = b.a;
      if (b.cell != null) some[b.sign] = max(some[b.sign] || 0, a);
      this.see(el, a);
      if (a < 0.02) continue;
      const css = sheet(el._w, el._h, [p, q, at(b.x2, b.y2, b.z), at(b.x1, b.y1, b.z)]);
      if (el._t !== css) {
        el._t = css;
        el.style.transform = css;
      }
    }
    for (const n in some) this.see(this.box[n], some[n]);
  }
}
