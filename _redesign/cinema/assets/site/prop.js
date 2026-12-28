/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The metalwork, the silver screen and a very small box of light.
import { PI, cos, sin, brush, oval, random, bloom, wash, paper } from './paintbox.js';

export const soot = '#0e0912',
  night = '#101320',
  velvet = '#710320',
  red = '#da0c2b',
  wine = '#250618';
export const ivory = '#fff5ce',
  gleam = '#fff8d7',
  brass = '#edb448',
  ochre = '#8c4017',
  copper = '#cc6128';
export const lake = '#092c39',
  cyan = '#68e6f1',
  steel = '#8a989c',
  silver = '#e0ddce',
  smoke = '#363844';

export const gold = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, ochre, '#f9ad3a', ivory, '#dda246', '#9a511f', '#47231b', '#dda64b');
export const nickel = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#262630', steel, ivory, '#938a75', '#565360', '#131720', '#706a57', silver);
export const enamel = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, smoke, '#435562', '#212833', '#0a0b15', '#09070f', '#29232b');

export function rod(c, x, y, u, v, colour, w) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.stroke();
}

export function panel(c, x, y, w, h, r, fill, stroke, d = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = d;
    c.stroke();
  }
}
export function sheen(c, x, y, r, colour = '#ffb933') {
  oval(c, x, y, r, r, bloom(c, x, y, r, colour + 'eb', colour + '55', colour + '14', colour + '00'));
}
export function shine(c, x, y, r, n = 1) {
  c.save();
  c.translate(x, y);
  c.scale(r, r * n);
  brush(
    c,
    'M0 -1C.06 -.13 .08 -.08 1 0C.09 .08 .08 .15 0 1C-.07 .15 -.09 .08 -1 0C-.08 -.07 -.06 -.11 0 -1Z',
    gleam,
  );
  c.restore();
}

export function bulb(c, x, y, r, on = true) {
  oval(c, x, y, r * 1.25, r * 1.25, '#4b1712');
  if (on) {
    sheen(c, x, y, r * 3.67);
    oval(c, x, y, r, r, '#ffb837');
    oval(c, x - r * 0.11, y - r * 0.14, r * 0.82, r * 0.82, gleam);
  } else oval(c, x, y, r, r, '#c1551c');
}
export function screw(c, x, y, r, a = -0.6) {
  oval(c, x, y, r * 1.26, r * 1.26, soot);
  oval(c, x, y, r, r, gold(c, x - r, y - r, x + r, y + r));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  rod(c, -r * 0.73, 0, r * 0.73, 0, soot, r * 0.27);
  c.restore();
}
export function star(c, x, y, r, n = 5, colour = brass, s = ochre, d = 1) {
  c.beginPath();
  for (let i = 0; i <= 2 * n; i++) {
    const a = (i * PI) / n - PI / 2;
    const l = i % 2 ? r * 0.45 : r;
    c.lineTo(x + l * cos(a), y + l * sin(a));
  }
  c.closePath();
  c.fillStyle = colour;
  c.fill();
  if (s) {
    c.lineWidth = d;
    c.strokeStyle = s;
    c.stroke();
  }
}

// Objects are photographed at the density of the audience's screen and
// kept with their local registration points so that the hinges stay put.
export function cut(x, y, w, h, k, paint) {
  const image = paper(
    w,
    h,
    (c) => {
      c.translate(-x, -y);
      paint(c);
    },
    k,
  );
  return { image, x, y, w: image.width / k, h: image.height / k };
}
export function stamp(c, b, x = 0, y = 0, a = 0, k = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  c.drawImage(b.image, b.x, b.y, b.w, b.h);
  c.restore();
}

// Symmetric wings register against the same optical axis. A two-unit
// overlap at zero covers subpixel projection on either side of the join.
export function pair(c, b, y = 0) {
  stamp(c, b, 0, y);
  c.save();
  c.scale(-1, 1);
  stamp(c, b, 0, y);
  c.restore();
}

export function dust(c, seed, x, y, w, h, n, ink = '#12030931') {
  const r = random(seed);
  c.fillStyle = ink;
  for (let i = 0; i < n; i++) c.fillRect(x + r() * w, y + r() * h, r() * 3.1 + 0.3, r() * 1.5 + 0.3);
}
