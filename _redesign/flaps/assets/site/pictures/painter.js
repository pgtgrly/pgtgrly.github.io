/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flat shapes in the wall's own paints, as on a printed poster.
import { font } from '../faces.js';
import { C, PAL } from '../wall/paint.js';

const TAU = Math.PI * 2;
/* x: a canvas. What it gives back draws in the wall's paints, and every call can be followed by the next */
export function painter(x) {
  const k = {
    fill(c) {
      x.fillStyle = PAL[C[c]];
      return k;
    },
    line(c, w) {
      x.strokeStyle = PAL[C[c]];
      x.lineWidth = w;
      x.lineCap = x.lineJoin = 'round';
      return k;
    },
    disc(X, Y, r, c) {
      k.fill(c);
      x.beginPath();
      x.arc(X, Y, r, 0, TAU);
      x.fill();
      return k;
    },
    egg(X, Y, a, b, c, t = 0) {
      k.fill(c);
      x.beginPath();
      x.ellipse(X, Y, a, b, t, 0, TAU);
      x.fill();
      return k;
    },
    box(X, Y, w, h, c) {
      k.fill(c);
      x.fillRect(X, Y, w, h);
      return k;
    },
    poly(p, c) {
      k.fill(c);
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.closePath();
      x.fill();
      return k;
    },
    run(p, c, w) {
      k.line(c, w);
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.stroke();
      return k;
    },
    path(s, c) {
      k.fill(c);
      x.fill(new Path2D(s));
      return k;
    },
    trace(s, c, w) {
      k.line(c, w);
      x.stroke(new Path2D(s));
      return k;
    },
    ring(X, Y, r, c, w, a = 0, b = TAU) {
      k.line(c, w);
      x.beginPath();
      x.arc(X, Y, r, a, b);
      x.stroke();
      return k;
    },
    block(X, Y, w, h, r, c) {
      k.fill(c);
      x.beginPath();
      x.roundRect(X, Y, w, h, r);
      x.fill();
      return k;
    },
    letter(l, X, Y, size, c) {
      k.fill(c);
      x.textAlign = 'center';
      x.font = font(size, 700);
      x.fillText(l, X, Y + size * 0.36);
      return k;
    },
    /* f draws with 0, 0 at X, Y, turned by t and larger by s (a number, or one for each way) */
    at(X, Y, t, s, f) {
      x.save();
      x.translate(X, Y);
      x.rotate(t);
      x.scale(...[s, s].flat().slice(0, 2));
      f(k);
      x.restore();
      return k;
    },
    cut(s, f) {
      x.save();
      x.clip(new Path2D(s));
      f(k);
      x.restore();
      return k;
    },
  };
  return k;
}
