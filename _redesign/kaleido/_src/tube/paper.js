/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tube can look at other things than its cap: at this page, printed as a sheet of paper that slides by.
import { $ } from '../page.js';
import { body, font } from '../faces.js';
import { MARK } from '../studio/mark.js';

const SIDE = 1024,
  INKS = ['#b3101e', '#14258f', '#0a6b43', '#12100e', '#c4480a'];

function lines() {
  const kind = (e) => (/^H/.test(e.tagName) ? 2 : e.tagName === 'A' ? 1 : 0);
  return $('h1, h2, h3, main p:not(.go), main a, main span, .bio')
    .map((e) => [e.textContent.trim(), kind(e)])
    .filter(([text]) => text);
}
function stamp(x, a, b, size) {
  x.save();
  x.translate(a - size, b - size);
  x.scale(size / 32, size / 32);
  for (const [ink, d] of MARK) {
    x.fillStyle = ink;
    x.fill(new Path2D(d));
  }
  x.restore();
}
// returns { t, k }: the picture, and how many of its points go to one of the page
export function paper(g, k) {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    all = lines();
  c.width = c.height = SIDE * k;
  x.scale(k, k);
  x.fillStyle = '#f6ecd6';
  x.fillRect(0, 0, SIDE, SIDE);
  for (let y = 0, i = 0; y < SIDE + 40; i++) {
    const [text, kind] = all[i % all.length],
      size = [24, 34, 76][kind];
    x.font = font(size, kind ? 700 : 400, body);
    x.fillStyle = kind === 2 ? INKS[i % 5] : kind ? INKS[1] : INKS[3];
    y += size * 1.12;
    const step = x.measureText(text + '   ').width;
    for (let X = -((i * 137) % 300); X < SIDE; X += step) x.fillText(text, X, y);
    if (i % 4 === 0) {
      x.fillStyle = INKS[(i + 3) % 5];
      x.fillRect(0, y + 10, SIDE, 12);
      y += 18;
    }
  }
  stamp(x, 250, 300, 150);
  stamp(x, 780, 760, 180);
  stamp(x, 820, 160, 90);
  stamp(x, 130, 850, 100);
  const t = g.tex(4, 4, { bytes: true, mips: true, wrap: g.gl.REPEAT });
  g.show(t, c);
  return { t, k };
}
