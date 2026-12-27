/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cartoon: the full-size drawing a glazier works from. It says where the lead goes, what colour each pane is and what is painted on it.
// Nothing here is a picture: the panes are found afterwards (panes.js), by filling in between the leads.
//
// Two canvases. `art`: red is lead, green is paint fired on the glass, blue is height above the foot of an opening. `tint`: red is the
// colour's number, green is the group it belongs to.
import { rng, TAU } from '../kit/shape.js';
import { shape, step, span, GL } from './letters.js';
import { number, GROUPS } from './shelf.js';

export class Cartoon {
  // `pictures` draws an opening by its kind: { letter(cartoon, opening), … }
  constructor(plan, wide, pictures) {
    this.plan = plan;
    this.pictures = pictures;
    this.show = plan.show; // what the studio's picture has in it now
    this.k = wide / plan.W; // dots to a metre
    this.w = wide;
    this.h = Math.round(plan.H * this.k);
    this.art = document.createElement('canvas');
    this.tint = document.createElement('canvas');
    for (const c of [this.art, this.tint]) Object.assign(c, { width: this.w, height: this.h });
    this.A = this.art.getContext('2d', { willReadFrequently: true });
    this.C = this.tint.getContext('2d', { willReadFrequently: true });
    this.A.fillStyle = '#f00'; // stone, until an opening is cut in it
    this.C.fillStyle = '#000';
    for (const c of [this.A, this.C]) {
      c.fillRect(0, 0, this.w, this.h);
      c.setTransform(this.k, 0, 0, -this.k, plan.half * this.k, this.h);
      c.lineJoin = c.lineCap = 'round';
    }
    this.r = rng(77);
    this.panes = [null];
    this.ids = new Uint16Array(this.w * this.h);
    for (const o of plan.open) this.draw(o);
    if (plan.scene) this.draw(plan.scene);
  }

  // The full tint map is a tracing used once to find the panes. The
  // studio is the only part of the picture that the glazier will repaint.
  keepTint([x, y, w, h]) {
    this.tracing = [x, y];
    const colour = w && h ? this.C.getImageData(x, y, w, h) : null;
    this.tint.width = w;
    this.tint.height = h;
    if (!colour) return;
    this.C.putImageData(colour, 0, 0);
    this.C.setTransform(this.k, 0, 0, -this.k, this.plan.half * this.k - x, this.h - y);
    this.C.lineJoin = this.C.lineCap = 'round';
  }

  /* one opening, or the same one again with something else in it */
  draw(o) {
    o.path = this.poly(o.pts);
    if (o.kind === 'part') {
      this.pictures.part(this, o);
      return;
    }
    for (const c of [this.A, this.C]) {
      c.fillStyle = '#000';
      c.fill(o.path);
    }
    this.clip(o.path, () => this.pictures[o.kind](this, o));
    const y0 = o.y0 ?? Math.min(...o.pts.map((p) => p[1])),
      up = this.A.createLinearGradient(0, y0, 0, y0 + 0.5);
    up.addColorStop(0, '#00f');
    up.addColorStop(1, '#000');
    this.over(() => {
      this.A.fillStyle = up;
      this.A.fill(o.path);
    });
  }

  /* shapes */
  poly(pts, close = true) {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (close) p.closePath();
    return p;
  }
  circle(x, y, r, a = 0, b = TAU) {
    const p = new Path2D();
    p.arc(x, y, r, a, b);
    return p;
  }

  /* what can be done along a shape */
  over(f) {
    this.A.globalCompositeOperation = 'lighter';
    f();
    this.A.globalCompositeOperation = 'source-over';
  }
  lead(p, w = 0.015) {
    this.over(() => {
      this.A.strokeStyle = '#f00';
      this.A.lineWidth = w;
      this.A.stroke(p);
    });
  }
  line(x1, y1, x2, y2, w) {
    const ends = [
      [x1, y1],
      [x2, y2],
    ];
    this.lead(this.poly(ends, false), w);
  }
  glass(p, name, group, rule = 'nonzero') {
    this.C.fillStyle = `rgb(${name === 'burst' ? 1 : number[name]},${GROUPS.indexOf(group)},0)`;
    this.C.fill(p, rule);
  }
  // paint: filled, or a line if it has a width
  ink(p, strong = 1, w = 0) {
    this.over(() => {
      this.A.fillStyle = this.A.strokeStyle = `rgba(0,255,0,${strong})`;
      this.A.lineWidth = w;
      if (w) this.A.stroke(p);
      else this.A.fill(p);
    });
  }
  // a piece laid over whatever is there, with its own lead round it
  put(p, name, group, w = 0.011) {
    this.lead(p, w * 2);
    this.A.fillStyle = '#000';
    this.A.fill(p);
    this.glass(p, name, group);
  }
  clip(p, f) {
    this.A.save();
    this.C.save();
    this.A.clip(p);
    this.C.clip(p);
    f();
    this.A.restore();
    this.C.restore();
  }

  /* a letter in glass: the lead runs round the outside, so the strokes stay whole */
  glyph(ch, x, y, h, half, { lead = 0.022, tall = 1 } = {}) {
    const s = h / 10,
      all = new Path2D(),
      outline = shape(ch, half, 0.3, ch === 'G' ? 0.16 : 0.42).map((l) =>
        this.poly(l.map(([a, b]) => [x + a * s, y + (10 - b) * s * tall])),
      );
    for (const p of outline) {
      this.lead(p, lead * 2);
      all.addPath(p);
    }
    this.A.fillStyle = '#000';
    for (const p of outline) {
      this.A.fill(p);
      this.glass(p, 'cream', 'letter');
    }
    this.clip(all, () => {
      const H = h * tall,
        cuts = Math.round(H / 0.42) + (ch === 'G' ? 1 : 0);
      for (let i = 1; i <= cuts; i++) {
        const Y = y + H * (i / (cuts + 1) + (this.r() - 0.5) * 0.1),
          q = (this.r() - 0.5) * 0.3;
        this.line(x - 1, Y - q, x + 2.4, Y + q, 0.012);
      }
    });
  }
  // a word painted on a pane
  text(str, x, y, w, h, half = 1.15) {
    const T = span(str, half) + half * 2,
      s = Math.min(w / T, h / 13);
    let X = x + (w - T * s) / 2 + half * s;
    [...str].forEach((ch, i) => {
      if (GL[ch] && ch !== ' ')
        for (const l of shape(ch, half, 0.22, 0.6))
          this.ink(this.poly(l.map(([a, b]) => [X + a * s, y + (h - 10 * s) / 2 + (10 - b) * s])));
      X += ((GL[ch] || GL[' '])[0] + step(str, i, half)) * s;
    });
  }
}
