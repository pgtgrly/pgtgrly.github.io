/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Screen inks, station signs and registration marks for the paper railway.

import { TAU, sin, cos, min, random, place, oval, line, brush, paper } from './paintbox.js';

export const night = '#141933',
  black = '#090d22',
  white = '#fffdf3',
  ivory = '#fbf0d8',
  buff = '#f2d59e',
  copper = '#ff9442',
  orange = '#ef4b16',
  scarlet = '#ce2535',
  pink = '#e60f59',
  leaf = '#00845c',
  lime = '#cbe535',
  navy = '#172c6b',
  blue = '#0951bb',
  pool = '#199fca',
  pale = '#c7eeec',
  silver = '#a5b9c0',
  dark = '#3d485f',
  gold = '#ffbe14',
  honey = '#ffe46c';
export const lines = [blue, pink, leaf, orange];
export const face = '"Asap Condensed","Arial Narrow",sans-serif',
  display = '"Public Sans",Arial,sans-serif';
export const point = (c, x, y, r, t, b, w) => oval(c, x, y, r, r, t, 0, b, w);
export function rule(c, x, y, X, Y, t, w = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = t;
  c.lineWidth = w;
  c.stroke();
}
export function box(c, x, y, w, h, r, t, b, line = 2) {
  c.beginPath();
  if (!r) c.rect(x, y, w, h);
  else c.roundRect(x, y, w, h, r);
  if (t) {
    c.fillStyle = t;
    c.fill();
  }
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = line;
    c.stroke();
  }
}
export function stamp(c, text, x, y, size, colour, w, align = 'center', wide = false) {
  c.textAlign = align;
  c.font = '700 ' + size + 'px ' + (wide ? display : face);
  c.textBaseline = 'middle';
  c.fillStyle = colour;
  c.fillText(text, x, y, w);
}
// An impression belongs to a particular stop. The folded ticket, train
// and distant map are at different scales. Print an extra row only if
// an app or a change of size asks for it, on the same piece of paper.
const density = [1, 1, 1, 1, 1, 1, 1];
const lean = navigator.deviceMemory <= 2;
let roll = 5;
export function select(i) {
  roll = i;
}
export function fit(i, k) {
  const d =
    k < 0.39 ? 0.49 : k < 0.552 ? 0.642 : k < 0.731 ? 0.816 : k < 0.938 ? 0.99 : k < 1.13 ? 1.19 : 1.35;
  density[i] = lean ? min(0.97, d) : d;
}
export function print(w, h, paint, grade = 1, parts = 1, owner = roll) {
  const canvas = document.createElement('canvas');
  const brush = canvas.getContext('2d', { willReadFrequently: true });
  let scale, pitch;
  const refresh = () => {
    scale = min(grade, density[owner]);
    pitch = Math.ceil(w * scale);
    const across = pitch * parts,
      tall = Math.ceil(h * scale);
    if (canvas.width !== across || canvas.height !== tall) {
      canvas.width = across;
      canvas.height = tall;
    } else {
      brush.resetTransform();
      brush.clearRect(0, 0, across, tall);
    }
    brush.lineCap = brush.lineJoin = 'round';
    for (let i = 0; i < parts; i++) {
      brush.save();
      brush.setTransform(pitch / w, 0, 0, tall / h, pitch * (i + 0.5), tall * 0.5);
      if (parts > 1) {
        brush.beginPath();
        brush.rect(-w / 2, -h / 2, w, h);
        brush.clip();
      }
      paint(brush, i);
      brush.restore();
    }
  };
  refresh();
  const use = (c, x = 0, y = 0, i = 0, changed = false) => {
    if (changed || scale !== min(grade, density[owner])) refresh();
    c.drawImage(canvas, pitch * i, 0, pitch, canvas.height, x - w * 0.5, y - h * 0.5, w, h);
  };
  use.release = () => {
    canvas.width = canvas.height = 1;
    scale = 0;
  };
  return use;
}
// One stipple screen. Shift its registration from one billet to the
// next, and vary the amount of ink with the paper stock.
let screen;
const size = 197;
function flecks(c) {
  const r = random(7271);
  for (const pigment of [night, white, white]) {
    c.fillStyle = pigment;
    for (let i = 0; i < 771; i++) c.fillRect(size * r(), size * r(), 0.51 + 2.35 * r(), 0.44 + 1.26 * r());
  }
}
export function grain(c, x, y, w, h, r, n = 11827, a = 0.15) {
  const panel = (screen ??= paper(size, size, flecks));
  const xt = size * r(),
    yt = size * r();
  c.save();
  c.globalAlpha *= min(1, (a * n * size * size) / (2313 * w * h));
  c.translate(xt, yt);
  c.fillStyle = c.createPattern(panel, 'repeat');
  c.fillRect(x - xt, y - yt, w, h);
  c.restore();
}
export function halftone(c, x, y, w, h, colour, step, amount = 0.3) {
  c.fillStyle = colour;
  c.beginPath();
  for (let i = 0; i < h; i += step)
    for (let j = 0; j < w; j += step) {
      const X = x + j + ((i / step) % 2) * 0.5 * step,
        Y = y + i;
      const size = amount * step * (1 - i / h);
      c.moveTo(X + size, Y);
      c.arc(X, Y, size, 0, TAU);
    }
  c.fill();
}
export function striped(c, x, y, w, h, ink, thick, lean = 0.62) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.beginPath();
  for (let X = x - h; X < x + w + h; X += 2 * thick) {
    c.moveTo(X, y);
    c.lineTo(X - h * lean, y + h);
  }
  c.strokeStyle = ink;
  c.lineWidth = thick;
  c.stroke();
  c.restore();
}
export function studs(c, x, y, w, r, n, ink, edge) {
  for (let i = 0; i < n; i++) {
    const X = x + (i * w) / (n - 1);
    point(c, X, y, r, ink, edge, 0.23 * r);
    point(c, X - r * 0.26, y - r * 0.4, r * 0.25, white);
  }
}
export function signal(c, x, y, r, on = true, pigment = gold) {
  point(c, x, y, r, night, silver, r * 0.17);
  point(c, x, y, r * 0.72, on ? pigment : dark, black, r * 0.105);
  oval(c, x - r * 0.24, y - r * 0.26, r * 0.32, r * 0.16, on ? white : silver, -0.42);
}
export function roundel(c, x, y, r, a = pink, b = night) {
  point(c, x, y, r, a);
  point(c, x, y, r * 0.6, ivory);
  box(c, x - r * 1.22, y - r * 0.18, r * 2.44, r * 0.36, 0, b);
}
export function arrow(c, x, y, r, a = 0, colour = night) {
  place(c, x, y, a, r, () => {
    brush(c, 'M-1 -.2 H.25 L-.26 -.71 L.04 -1 L1 0 L.04 1 L-.26 .71 L.25 .2 H-1Z', colour);
  });
}
export function trainIcon(c, x, y, r, t = night, w = ivory) {
  place(c, x, y, 0, r / 45, () => {
    for (const d of [-1, 1]) rule(c, 15 * d, 10, 32 * d, 40, t, 7);
    box(c, -32, -38, 64, 65, 13, t);
    box(c, -24, -23, 48, 23, 4, w);
    rule(c, 0, -21, 0, 2, t, 5);
    rule(c, -12, -31, 11, -31, w, 4);
    for (const d of [-1, 1]) point(c, 18 * d, 13, 5, w);
    rule(c, -18, 36, 18, 36, t, 5);
  });
}
export function die(c, x, y, r, colour, number) {
  point(c, x + 1, y + 3, r, night);
  point(c, x, y, r, colour, night, 2);
  if (number) stamp(c, number, x, y + 1, r * 1.53, white, r * 1.5);
}
export function orbit(c, x, y, r, n, t, width = 2) {
  for (let j = 0; j < n; j++) {
    const a = (j * TAU) / n;
    const X = cos(a),
      Y = sin(a);
    rule(c, x + r * X, y + r * Y, x + 1.12 * r * X, y + 1.12 * r * Y, t, width);
  }
}
export function barcode(c, x, y, w, h, seed) {
  const r = random(seed);
  for (let X = 0; X < w;) {
    const q = 1 + Math.floor(r() * 4);
    box(c, x + X, y, q, h, 0, night);
    X += q + min(6, Math.ceil(r() * 5));
  }
}
export function river(c, path, w) {
  line(c, path, ivory, w + 9);
  line(c, path, pale, w);
  line(c, path, '#a5ced1', 2.8);
}
