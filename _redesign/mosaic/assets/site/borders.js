/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stone braids, continuous Greek keys and the fluted edge of a shield.
import { cos, sin, TAU, PI, oval, line } from './paintbox.js';
import { pale, shell, saffron, pomp, rose, gold, madder, ink, lead, night } from './stones.js';

const fret = [
  '111111111110',
  '100000000010',
  '101111111010',
  '101000001010',
  '101011101010',
  '101010101010',
  '101110101010',
  '100000101010',
  '111111101010',
  '000000001010',
  '111111111011',
];
export function key(sheet, radius, size, repeat, light = shell, dark = ink) {
  const h = size / fret.length;
  const { arc, c } = sheet;
  const a = 12 * repeat;
  oval(c, 0, 0, radius + size, radius + size, null, 0, lead, 2.9);
  for (let j = 0; j < 11; j++) {
    const row = fret[j];
    arc(
      radius + j * h,
      radius + (j + 1) * h,
      (i) => (row[i % 12] === '1' ? dark : light),
      a,
      -PI / 2,
      TAU,
      0,
    );
  }
}

// Two strings run over and under, one of red stone and one yellow.
// Each pass continues beyond the crossing, so shadows fall between them.
export function braid(sheet, r, thick, n, from = 0, end = n) {
  const { c, stripe } = sheet;
  const turn = TAU / n;
  const strand = (k, j, low) => {
    const side = j === 1 ? 1 : -1;
    const first = (k + (j + (low ? 1 : 0)) * 0.5) * turn;
    const curve = (t) => {
      const x = first + turn * 0.5 * t;
      const j = r + thick * 0.27 * cos(n * x) * side;
      return [cos(x) * j, sin(x) * j, thick * 0.32];
    };
    const path = new Path2D();
    for (let m = 0; m <= 20; m++) {
      const [x, y] = curve(m / 20);
      if (!m) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    line(c, path, night, thick * 0.44);
    stripe(curve, j ? (low ? madder : pomp) : low ? '#ba772f' : saffron, 6);
    stripe(
      (t) => {
        const [x, y, w] = curve(t),
          h = 1 - (w * 0.31) / r;
        return [x * h, y * h, w * 0.32];
      },
      j ? (low ? pomp : rose) : low ? saffron : pale,
      7,
    );
  };
  c.save();
  c.lineCap = 'butt';
  for (let i = from; i < end; i++) {
    const k = i * turn,
      x = r * cos(k),
      y = r * sin(k);
    oval(c, x, y, thick * 0.115, thick * 0.115, pale, 0, night, thick * 0.04);
  }
  for (let i = from; i < end; i++) for (let j = 0; j < 2; j++) strand(i, j, true);
  for (let i = from; i < end; i++) for (let j = 0; j < 2; j++) strand(i, j, false);
  c.restore();
}

// Scalloped outer edge. The colour of the shadow alternates with the ochre.
export function flutes(p, r, n, w, colour = gold, shade = madder, from = 0, end = n) {
  const step = TAU / n;

  for (let i = from; i < end; i++) {
    const k = i * step,
      t = k + step / 2,
      h = k + step;
    const a = [r * cos(k), r * sin(k)],
      b = [(r + w) * cos(t), (r + w) * sin(t)],
      d = [r * cos(h), r * sin(h)],
      s = [(r + w * 0.46) * cos(t), (r + w * 0.46) * sin(t)];
    p.tile(a, b, b, s, colour);
    p.tile(s, b, b, d, shade);
  }
}

export function pavement(p, span, w, repeats) {
  const rows = fret.length;
  for (let k = 0; k < rows; k++) {
    const x = (w * k) / rows,
      X = (w * (k + 1)) / rows;
    p.run(
      (t) => [x, t * span],
      (t) => [X, t * span],
      12 * repeats,
      (i) => (fret[k][i % 12] === '1' ? ink : pale),
      0,
    );
  }
}
