/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What both woven figures are made of: shapes with a dark thread round them, stepped the way a loom steps a slope.
import { css } from '../draft.js';

export class Pen {
  constructor(x, k = 1) {
    this.x = x;
    this.k = k; // threads for one unit of the drawing
  }
  // points -> a shape; `edge` is how thick the dark thread round it is
  shape(points, colour, edge = 2.6) {
    const { x } = this;
    x.beginPath();
    points.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
    x.closePath();
    this.#fill(colour, edge);
  }
  path(d, colour, edge = 2.6) {
    const p = new Path2D(d),
      { x } = this;
    if (edge) {
      x.strokeStyle = css('night');
      x.lineWidth = edge;
      x.lineJoin = 'round';
      x.stroke(p);
    }
    x.fillStyle = css(colour);
    x.fill(p);
  }
  // a box with its corners cut in steps
  box(a, b, w, h, colour, step = 0, edge = 2.6) {
    const s = step,
      t = step / 2;
    this.shape(
      s
        ? [
            [a + s, b],
            [a + w - s, b],
            [a + w - s, b + t],
            [a + w - t, b + t],
            [a + w - t, b + s],
            [a + w, b + s],
            [a + w, b + h - s],
            [a + w - t, b + h - s],
            [a + w - t, b + h - t],
            [a + w - s, b + h - t],
            [a + w - s, b + h],
            [a + s, b + h],
            [a + s, b + h - t],
            [a + t, b + h - t],
            [a + t, b + h - s],
            [a, b + h - s],
            [a, b + s],
            [a + t, b + s],
            [a + t, b + t],
            [a + s, b + t],
          ]
        : [
            [a, b],
            [a + w, b],
            [a + w, b + h],
            [a, b + h],
          ],
      colour,
      edge,
    );
  }
  // a rectangle always covers whole threads, so small things such as eyes stay sharp
  rect(a, b, w, h, colour) {
    const { x, k } = this,
      on = (v) => Math.round(v * k) / k;
    x.fillStyle = css(colour);
    x.fillRect(on(a), on(b), Math.max(1, Math.round(w * k)) / k, Math.max(1, Math.round(h * k)) / k);
  }
  diamond(a, b, r, colour, edge = 0) {
    this.shape(
      [
        [a, b - r],
        [a + r, b],
        [a, b + r],
        [a - r, b],
      ],
      colour,
      edge,
    );
  }
  // a limb wound with thread of two colours
  limb(points, colour, wound, wide = 5) {
    const { x } = this;
    x.lineCap = 'butt';
    x.lineJoin = 'round';
    for (const [c, w, dash] of [
      ['night', wide + 2.6, []],
      [colour, wide, []],
      [wound, wide, [1.6, 3.4]],
    ]) {
      x.strokeStyle = css(c);
      x.lineWidth = w;
      x.setLineDash(dash);
      x.beginPath();
      points.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
      x.stroke();
    }
    x.setLineDash([]);
  }
  disc(a, b, r, colour, edge = 2.6) {
    const { x } = this;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    this.#fill(colour, edge);
  }
  // both of them look at you through a dark glass with two lights in it
  eyes(a, b, gap, w, h, mood, look = 0) {
    for (const s of [-1, 1]) {
      const c = a + s * gap + look;
      if (mood === 'shut') this.rect(c - w / 2, b + 1, w, 1.6, 'frost');
      else if (mood === 'happy')
        for (const [k, [u, v]] of [
          [-1, 1],
          [0, -1],
          [1, 1],
        ].entries())
          this.rect(c + u * w * 0.42 - 1, b + v * 1.6, k === 1 ? 2.4 : 2, 2.6, 'frost');
      else {
        const k = mood === 'wide' ? 1.3 : 1;
        this.rect(c - (w * k) / 2, b - (h * k) / 2, w * k, h * k, 'frost');
      }
    }
  }
  #fill(colour, edge) {
    const { x } = this;
    if (edge) {
      x.strokeStyle = css('night');
      x.lineWidth = edge;
      x.lineJoin = 'round';
      x.stroke();
    }
    x.fillStyle = css(colour);
    x.fill();
  }
}

// where the elbow goes, when the shoulder and the hand are given
export function elbow([a, b], [c, d], one, two, side) {
  const far = Math.min(Math.hypot(c - a, d - b), (one + two) * 0.999) || 0.01,
    base = Math.atan2(d - b, c - a),
    bend = Math.acos(Math.max(-1, Math.min(1, (one * one + far * far - two * two) / (2 * one * far))));
  return [a + Math.cos(base + side * bend) * one, b + Math.sin(base + side * bend) * one];
}
