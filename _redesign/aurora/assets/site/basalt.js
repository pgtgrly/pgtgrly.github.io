/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The headland is built from dark basalt columns with broken joints.
// A second range of columns turns out toward the water.
import { brush, line, oval, wash, random } from './paintbox.js';
import { navy, aqua, chalk } from './ice.js';

function ledge(c, x, y, w, h, r, front) {
  const p = 0.19 + r() * 0.54;
  const sign = r() > 0.5 ? 1 : -1;
  const v = w * (sign * 0.08 + 0.11);
  c.save();
  c.translate(x, y);
  const face = new Path2D();
  face.moveTo(1, 0);
  face.lineTo(w * 0.53, -5);
  face.lineTo(w, 3);
  face.lineTo(w + v * 0.24, h * 0.53);
  face.lineTo(w + v, h);
  face.lineTo(v * 0.23, h);
  face.lineTo(0, h * 0.24);
  face.closePath();
  const side = r() > 0.5;
  const lit = front ? '#34597c' : side ? '#3f5376' : '#575c7d';
  const shade = front ? '#0d2643' : '#263656';
  brush(c, face, wash(c, 0, 0, w * 0.11, h * 0.94, lit, shade, navy, '#06112b'), navy, 1.6);
  c.save();
  c.clip(face);
  const q = new Path2D();
  q.moveTo(0, 0);
  q.lineTo(p * w, 0);
  q.lineTo(p * w - 0.21 * v, r() * h * 0.4);
  q.lineTo(p * w + v * 0.6, h * 0.75);
  q.lineTo(p * w, h);
  q.lineTo(0, h);
  brush(c, q, r() > 0.68 ? '#91bad342' : '#04122b60');
  const path = new Path2D();
  path.moveTo(w, -2);
  path.lineTo(p * w, 5);
  path.lineTo(0.24 * w, 7);
  path.lineTo(4, 16);
  path.lineTo(-3, h * 0.59);
  path.lineTo(-3, -5);
  path.lineTo(w, -5);
  brush(c, path, aqua + '70');
  for (let i = 0; i < 4; i++) {
    const k = r() * w;
    c.save();
    c.translate(k, 0);
    line(c, 'M0 3L1 12L8 16L4 20L8 24', r() > 0.61 ? '#aad8ef70' : '#020a277d', r() * 2 + 1);
    c.restore();
  }
  c.restore();
  const crust = 4 + r() * 6;
  c.save();
  c.scale(w / 70, crust / 10);
  brush(
    c,
    'M-4 3Q-3 -7 26 -7Q48 -11 73 4L59 9Q55 5 47 8Q33 12 19 9L9 11Z',
    wash(c, 0, -8, 0, 12, '#dfffff', '#a4c8dc', '#5575a3'),
  );
  c.restore();
  c.restore();
}
const crest = (x) => (Math.abs(x) < 262 ? -66 + 0.067 * (x + 95) : -54 + 0.226 * (Math.abs(x) - 263));
export function basalt(c) {
  const r = random(73963);
  for (let x = -455; x < 433;) {
    const w = 36 + 62 * r();
    const y = crest(x) - r() * 19;
    ledge(c, x, y, w, 62 + r() * 43 - y, r, false);
    x += w * 0.69;
  }
  brush(
    c,
    'M-347 -30L-260 -87L-152 -94L-99 -97L-28 -85L45 -93L206 -78L344 -43L90 0L-294 -42Z',
    chalk(c, -58, -123, 0, 69),
    navy,
    2.5,
  );
  c.save();
  for (let i = 0; i < 390; i++) {
    const x = r() * 499 - 250,
      y = r() * 42 - 76;
    oval(c, x, y, 9 * r(), r() + 0.25, r() < 0.4 ? '#336d9655' : '#f7fffd6d');
  }
  c.restore();
}
export function shoal(c) {
  const r = random(977563);
  for (let x = -482; x < 438;) {
    const w = 21 + 53 * r();
    const y = crest(x) + 19 + r() * 31;
    ledge(c, x, y, w, 52 + r() * 25 - y, r, true);
    x += w * 0.72;
  }
}
