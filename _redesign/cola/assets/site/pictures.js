/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures the light can read: words to freeze into ice, a slice of lime, the studio's mark on a sweet.
import { MARK } from './mark.js';
import { font, loaded } from './faces.js';
import { before, after, list } from './speller.js';
import { draw } from './marks.js';
await loaded;
const face = (s, w = 400) => font(s, w);
const sheet = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
// a long name is set on two lines where it has a capital or a space in the middle
const split = (s) => {
  const p = s.trim().split(/\s+|(?<=[a-z])(?=[A-Z])/);
  if (p.length < 2)
    return s.length > 9 ? [s.slice(0, Math.ceil(s.length / 2)), s.slice(Math.ceil(s.length / 2))] : [s];
  const k = Math.ceil(p.length / 2);
  return [p.slice(0, k).join(' '), p.slice(k).join(' ')];
};
// Shared atlas for the ice and its boiled sweet. One mask per app, no upload on selection.
// A short word on three faces and a longer one on five faces. A cube
// can take two or three narrow letters when the next app spells more.
export const PICTURES = 1 + 3 + 5;
export const rows = Math.ceil((PICTURES + list.length) / 8);
export function frozen(project, z = 320) {
  const [c, x] = sheet(z * 8, z * rows);
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = x.strokeStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.lineJoin = 'round';
  const lines = split(project);
  let s = z * 0.5;
  x.font = face(100);
  s = Math.min(z * 0.46, ...lines.map((l) => (z * 0.84 * 100) / x.measureText(l).width));
  x.font = face(s);
  lines.forEach((l, i) => {
    const m = x.measureText('H'),
      cap = m.actualBoundingBoxAscent || s * 0.7,
      y = z / 2 + cap / 2 + (i - (lines.length - 1) / 2) * s * 0.98;
    x.fillText(l, z / 2, y);
    x.lineWidth = s * 0.03;
    x.strokeText(l, z / 2, y);
  });
  const word = (text, first, n) => {
    for (let i = 0; i < n; i++) {
      const l = text.slice(Math.ceil((i * text.length) / n), Math.ceil(((i + 1) * text.length) / n));
      if (!l) continue;
      const cell = first + i;
      x.font = face(z * 0.74, 900);
      const m = x.measureText(l),
        cap = m.actualBoundingBoxAscent - m.actualBoundingBoxDescent || z * 0.52;
      const cx = z * ((cell % 8) + 0.5),
        cy = z * (Math.floor(cell / 8) + 0.5) + cap / 2;
      x.fillText(l, cx, cy, z * 0.88);
      x.lineWidth = z * 0.028;
      x.strokeText(l, cx, cy, z * 0.88);
    }
  };
  word(before, 1, 3);
  word(after, 4, 5);
  list.forEach((app, i) => {
    const slot = i + PICTURES;
    draw(x, app, z * ((slot % 8) + 0.5), z * (Math.floor(slot / 8) + 0.5), z * 0.94);
  });
  return c;
}
export function lime(R, z = 512) {
  const [c, x] = sheet(z, z),
    h = z / 2,
    r = h * 0.985;
  x.fillStyle = '#1f5a12';
  x.fillRect(0, 0, z, z);
  const g = x.createRadialGradient(h, h, r * 0.86, h, h, r);
  g.addColorStop(0, '#e9f2b4');
  g.addColorStop(0.35, '#cfe58c');
  g.addColorStop(0.55, '#7fb536');
  g.addColorStop(1, '#2c6d14');
  x.fillStyle = g;
  x.beginPath();
  x.arc(h, h, r, 0, 7);
  x.fill();
  x.fillStyle = '#eef5c4';
  x.beginPath();
  x.arc(h, h, r * 0.885, 0, 7);
  x.fill();
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + 0.07 * (R() - 0.5),
      b = ((i + 1) / n) * 6.2832,
      m = (a + b) / 2,
      w = (b - a) / 2 - 0.035;
    x.save();
    x.beginPath();
    const p = (t, k) => [h + Math.cos(t) * r * k, h + Math.sin(t) * r * k];
    x.moveTo(...p(m, 0.1));
    x.lineTo(...p(m - w, 0.72));
    x.quadraticCurveTo(...p(m - w, 0.845), ...p(m - w * 0.6, 0.845));
    for (let k = -6; k <= 6; k++) x.lineTo(...p(m + (w * k) / 10, 0.85));
    x.quadraticCurveTo(...p(m + w, 0.845), ...p(m + w, 0.72));
    x.closePath();
    x.fillStyle = '#9cc93a';
    x.fill();
    x.clip();
    for (let k = 0; k < 90; k++) {
      const t = m + (R() - 0.5) * 2 * w,
        d = 0.16 + R() * 0.7,
        l = 0.05 + R() * 0.11,
        q = R();
      x.strokeStyle =
        q < 0.5 ? `rgba(214,240,120,${0.25 + R() * 0.4})` : `rgba(96,150,24,${0.2 + R() * 0.35})`;
      x.lineWidth = z * (0.004 + R() * 0.01);
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(...p(t, d));
      x.lineTo(...p(t + (m - t) * 0.1, d + l));
      x.stroke();
    }
    x.restore();
  }
  x.fillStyle = '#f3f7d6';
  x.beginPath();
  x.arc(h, h, r * 0.075, 0, 7);
  x.fill();
  return c;
}
export function sweet(z = 256) {
  const [c, x] = sheet(z, z);
  x.fillStyle = '#F4F0E6';
  x.fillRect(0, 0, z, z);
  x.scale(z / 64, z / 64);
  for (const [f, d] of MARK) {
    x.fillStyle = f;
    x.fill(new Path2D(d));
  }
  return c;
}
