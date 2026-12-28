/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Brass fittings shared by the airship, the port and the freight elevators.
import {
  TAU,
  cos,
  sin,
  hypot,
  atan2,
  max,
  min,
  paper,
  random,
  wash,
  bloom,
  place,
  brush,
  line,
  oval,
} from './paintbox.js';

export const navy = '#192e42',
  shade = '#4e3529',
  ochre = '#93512e',
  brass = '#cd823a',
  gilt = '#f9bf55',
  ivory = '#fff0be',
  red = '#bb3822',
  smoke = '#5c8395';

// One grain across the impressions. Scatter the two inks into a
// small repeat directly. This keeps tens of thousands of tiny arcs
// out of the live drawing, especially where the print is clipped.
let powder, dust;
function dots() {
  const span = 197;
  const tile = paper(span, span, (ink) => {
    const image = ink.createImageData(span, span);
    const a = image.data;
    const r = random(452);
    for (let i = 0; i < 8500; i++) {
      const p = 4 * Math.floor(r() * span * span);
      const pale = r() > 0.46;
      a[p] = pale ? 255 : 67;
      a[p + 1] = pale ? 245 : 43;
      a[p + 2] = pale ? 210 : 39;
      a[p + 3] = Math.floor(15 + r() * 46);
    }
    ink.putImageData(image, 0, 0);
  });
  return tile;
}
export function veil(c, W, H) {
  const tile = (powder ??= dots());
  const old = c.globalAlpha;
  c.globalAlpha = old * 0.36;
  for (let y = 0; y < H; y += tile.height) {
    for (let x = 0; x < W; x += tile.width) c.drawImage(tile, x, y);
  }
  c.globalAlpha = old;
}
export function grain(c, x, y, w, h, strength) {
  const old = c.globalAlpha;
  c.globalAlpha = old * strength;
  c.fillStyle = dust ??= c.createPattern((powder ??= dots()), 'repeat');
  c.fillRect(x, y, w, h);
  c.globalAlpha = old;
}
export function metal(c, y, h, cold = false) {
  const inks = cold
    ? [navy, '#40717d', '#c5e7dd', '#558996', '#304756', '#1a273c', '#447081']
    : [shade, brass, '#fff4a4', gilt, '#b66728', '#68351d', '#d39039'];
  return wash(c, 0, y, 0, y + h, ...inks);
}
export function box(c, x, y, w, h, bg, edge = '', r = 0, thick = 1.8) {
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  if (bg) {
    c.fillStyle = bg;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = thick;
    c.stroke();
  }
}
export function stud(c, x, y, r = 2) {
  oval(c, x, y, r, r, gilt, 0, shade, r * 0.43);
  oval(c, x - r * 0.24, y - r * 0.26, r * 0.47, r * 0.44, ivory);
}
// The rod stock is cut to length each frame, but the cross sections
// have only two metals and a fixed set of thicknesses.
const stock = new Map();
export function rod(c, x, y, X, Y, thick = 5, cold = false) {
  const long = hypot(X - x, Y - y);
  const id = cold ? -thick : thick;
  let metalwork = stock.get(id);
  if (!metalwork) {
    metalwork = metal(c, -thick / 2, thick, cold);
    if (stock.size < 48) stock.set(id, metalwork);
  }
  place(c, x, y, atan2(Y - y, X - x), 1, () => {
    box(c, 0, -thick / 2, long, thick, metalwork, navy, 1, min(1.6, 0.3 * thick));
  });
}
export function porthole(c, x, y, r, lit = false) {
  place(c, x, y, 0, r / 20, () => {
    oval(c, 0, 0, 20, 20, metal(c, -20, 40), 0, navy, 1.9);
    oval(
      c,
      0,
      0,
      15,
      15,
      lit
        ? wash(c, 0, -15, 0, 15, ivory, '#ffbd4c', '#f5881b')
        : wash(c, 0, -13, 0, 13, '#1a3148', '#49708a', '#a0d5ca'),
      0,
      navy,
      1.8,
    );
    brush(c, 'M-14 0Q-12 -12 2 -14L-10 10L-13 5ZM-7 12L6 -13L8 -12L-4 13Z', '#fffff799');
    if (r > 20)
      for (let i = 0; i < 8; i++) stud(c, 17.5 * cos((TAU * i) / 8), 17.5 * sin((TAU * i) / 8), 1.25);
  });
}
// Across the whole sky the lights have just two kinds of glass.
const lamps = [];
const tints = [
  ['#e6ffff', '#a4f8ef77', '#5bc4ff00'],
  ['#fffad1', '#ffcf5d8e', '#ff933300'],
];
function halo(inks) {
  return paper(192, 192, (c) => {
    oval(c, 96, 96, 96, 96, bloom(c, 96, 96, 96, ...inks));
    oval(c, 96, 96, 14, 14, '#fffdee');
  });
}
export function flare(c, x, y, r, warm = true) {
  const i = warm ? 1 : 0;
  const paint = tints[i];
  const glass = (lamps[i] ??= halo(paint));
  c.drawImage(glass, x - r, y - r, r * 2, r * 2);
  c.beginPath();
  c.moveTo(x - 0.62 * r, y);
  c.lineTo(x + 0.62 * r, y);
  c.lineWidth = max(0.55, 0.022 * r);
  c.strokeStyle = paint[0];
  c.stroke();
}
// All still parts of a mechanism share one sheet. Draw movable parts on their own.
export function plate(w, h, paint, k = 1) {
  const print = paper(
    w,
    h,
    (c) => {
      c.translate(w * 0.5, h * 0.5);
      paint(c);
    },
    k,
  );
  return (c) => c.drawImage(print, -w * 0.5, -h * 0.5, w, h);
}
// A cabin spans a thousand points. On a phone a smaller print can
// still give every pixel its own sample. Print again after a rotation
// only if the scale has crossed a grade. Keep one sheet per mechanism.
let density = 1;
export function gauge(s) {
  const space = s.frame(1);
  const k = min(space.w / 1000, space.h / 680) * s.sharp;
  density = k < 0.42 ? 0.54 : k < 0.68 ? 0.77 : k < 0.88 ? 0.98 : 1.25;
}
export function mount(w, h, paint, limit = 1) {
  const print = document.createElement('canvas');
  const ink = print.getContext('2d', { willReadFrequently: true });
  let current;
  function refresh() {
    current = min(limit, density);
    print.width = Math.ceil(w * current);
    print.height = Math.ceil(h * current);
    ink.setTransform(print.width / w, 0, 0, print.height / h, print.width / 2, print.height / 2);
    ink.lineJoin = ink.lineCap = 'round';
    paint(ink);
  }
  refresh();
  return (c) => {
    if (current !== min(limit, density)) refresh();
    c.drawImage(print, -w / 2, -h / 2, w, h);
  };
}
const rims = new Map();
function rim(n) {
  return plate(
    80,
    80,
    (c) => {
      const spoke = new Path2D('M8 -3L34 -2V2L8 3Z');
      for (let i = 0; i < n; i++) {
        c.rotate(TAU / n);
        brush(c, spoke, gilt, navy, 1.8);
        line(c, 'M12 -1H32', ivory, 1.2);
      }
      oval(c, 0, 0, 34, 34, null, 0, navy, 9);
      oval(c, 0, 0, 34, 34, null, 0, brass, 5);
      oval(c, 0, 0, 33, 33, null, 0, ivory, 1.25);
      oval(c, 0, 0, 10, 10, metal(c, -10, 20), 0, navy, 2);
      stud(c, 0, 0, 5);
    },
    2.1,
  );
}
// Only three patterns of wheel, each turning on its own axle.
export function wheel(c, x, y, r, a = 0, n = 8) {
  let disc = rims.get(n);
  if (!disc) {
    disc = rim(n);
    rims.set(n, disc);
  }
  place(c, x, y, a, r / 38, () => disc(c));
}
export function propeller(c, x, y, a, r, fast) {
  place(c, x, y, 0, r / 90, () => {
    c.scale(0.254, 1);
    if (fast) {
      oval(c, 0, 0, 91, 91, '#fbf4cc35', 0, '#fff8de91', 1.6);
      oval(c, 0, 0, 84, 84, null, 0, '#ffcf7722', 9);
    }
    for (let i = 0; i < 3; i++) {
      place(c, 0, 0, a + (i * TAU) / 3, 1, () => {
        brush(c, 'M-3 -5Q-12 -68 -8 -85Q-5 -95 1 -89C13 -76 10 -29 4 -5Z', smoke, navy, 3);
        brush(c, 'M-8 -80Q-8 -94 1 -89L6 -78L-8 -78Z', gilt);
        brush(c, 'M-6 -77Q1 -78 7 -75L8 -69L-7 -70Z', red);
        line(c, 'M0 -60L2 -18', ivory, 1.4);
      });
    }
  });
  oval(c, x, y, 7, 9, metal(c, y - 10, 21), 0, navy, 1.7);
}
const fin = new Path2D('M-15 3L-19 8L-22 14L-33 25Q-4 17 9 1Q1 6 -15 3Z');
export function pennant(c, x, y, a, k = 1) {
  // A wind pennant is attached at its right seam.
  place(c, x, y, a, k, () => {
    brush(c, 'M0 0Q-16 4 -32 -2T-67 0L-51 11L-68 19Q-44 12 -32 17T0 18Z', red, navy, 1.8);
    line(c, 'M-7 8Q-20 10 -34 6T-54 5', ivory, 4);
    box(c, -4, 0, 5, 18, metal(c, 0, 18), navy, 1);
  });
}
export function swallow(c, x, y, a, k, t, ink = navy) {
  const wing = Math.sin(12 * t);
  place(c, x, y, a, k, () => {
    c.save();
    c.scale(0.9, 0.7 + 0.46 * wing);
    brush(c, 'M12 0C-1 -17 -10 -26 -44 -31L-25 -19L-22 -13L-19 -13L-17 -8L-13 -9L-11 -5L-6 -4L-4 2Z', ink);
    c.restore();
    brush(c, 'M31 -6L21 -4Q17 4 8 5L-12 4L-49 16L-25 1L-46 -11L-12 -3Q0 -10 9 -9Q17 -17 21 -8Z', ink);
    brush(c, 'M12 -4Q9 4 -10 3Q6 -7 12 -4', ivory);
    c.save();
    brush(c, 'M22 -8L33 -6L21 -4Z', gilt);
    c.scale(1, 0.7 + 0.41 * wing);
    brush(c, fin, ink);
    c.restore();
    oval(c, 15, -9, 1.5, 1.5, gilt);
  });
}
