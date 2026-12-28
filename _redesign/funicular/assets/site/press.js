/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Registration marks and the six inks mixed by the poster printer.
import { oval, line, brush, random, TAU, mix, clip, ease, min, max } from './paintbox.js';

export const ivory = '#fff0c9',
  gold = '#ffbf42',
  red = '#e43d1e',
  lake = '#168c9a',
  navy = '#0c3048',
  black = '#081f35';
export function polygon(c, ink, coordinates, edge, width) {
  const p = new Path2D();
  p.moveTo(coordinates[0], coordinates[1]);
  for (let j = 2; j < coordinates.length; j += 2) p.lineTo(coordinates[j], coordinates[j + 1]);
  p.closePath();
  brush(c, p, ink, edge, width);
}
export function pen(c, ink, width, ...v) {
  const p = new Path2D();
  for (let k = 0; k < v.length; k += 2) p.lineTo(v[k], v[k + 1]);
  line(c, p, ink, width);
}
export function box(c, x, y, w, h, ink, r = 0, edge, thick = 1) {
  if (!edge && !r) {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
    return;
  }
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  brush(c, p, ink, edge, thick);
}
export function circle(c, x, y, r, ink, edge, thick) {
  oval(c, x, y, r, r, ink, 0, edge, thick);
}
export function bolt(c, x, y, r = 2) {
  circle(c, x, y + r * 0.28, r * 1.08, black);
  circle(c, x, y, r, '#bca883');
  circle(c, x - r * 0.35, y - r * 0.4, r * 0.46, ivory);
}
export function wheel(c, x, y, r, turn, spokes = 8) {
  circle(c, x, y, r, black, navy, r * 0.14);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 0; i < spokes; i++) {
    c.rotate(TAU / spokes);
    pen(c, '#547176', 0.14 * r, 0, 0, r * 0.84, 0);
    pen(c, '#a2b1a8', r * 0.046, 0, -r * 0.045, r * 0.81, -r * 0.045);
  }
  c.restore();
  circle(c, x, y, r * 0.83, null, '#a1aaa1', r * 0.076);
  circle(c, x, y, r * 0.33, '#4c6469', black, r * 0.06);
  bolt(c, x, y, r * 0.18);
}
export function badge(c, x, y, r, ink, back) {
  c.save();
  c.translate(x, y);
  circle(c, 0, 0, r, back, ink, 0.07 * r);
  c.scale(r / 100, r / 100);
  brush(c, 'M-76 35L-9 -68L18 -26L32 -42L78 35Z', ink);
  brush(c, 'M-36 -9L-9 -54L20 -6L0 -17L-6 -4L-18 -21Z', back);
  pen(c, ink, 6, -46, 50, 46, 50);
  c.restore();
}
// The hand-pulled ink breaks up a little at the margin of a shape.
export function dry(c, path, bounds, seed, n, ink, dx, dy) {
  c.save();
  c.clip(path);
  const r = random(seed),
    [x, y, w, h] = bounds;
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = x + w * r(),
      b = y + h * r(),
      k = 0.1 + r() ** 2;
    c.moveTo(a, b);
    c.lineTo(a + dx * k, b + dy * k);
    c.lineTo(a + dx * 0.34 * k + (0.4 + r() * 1.7), b + dy * 0.34 * k);
    c.closePath();
    // Keep the overlapping hatch marks in little groups. A single path
    // forces a rasteriser to resolve intersections among thousands of cuts.
    if ((i & 63) === 63) {
      c.fill();
      c.beginPath();
    }
  }
  c.fill();
  c.restore();
}
export function colour(u, inks) {
  const t = clip(u / (inks.length - 1)) * (inks.length - 1),
    i = min(Math.floor(t), inks.length - 2);
  const a = inks[i],
    b = inks[i + 1];
  const h = (j) => parseInt(a.slice(j, j + 2), 16),
    k = (j) => parseInt(b.slice(j, j + 2), 16);
  return 'rgb(' + [1, 3, 5].map((j) => Math.round(mix(h(j), k(j), ease(max(0, t - i))))).join(',') + ')';
}
// The smallest page dimension also stays useful after turning the phone.
// Size the carved plates once. Turning or zooming never rebuilds them.
const across = min(innerWidth, innerHeight) * min(2, devicePixelRatio || 1);
export const fine = min(1, max(0.57, across / 940));
export const bank = min(1, max(0.55, across / 1050));
