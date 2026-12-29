/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tide carries long facets past the quays. A few bright glints
// skate against the current before the light goes.
import { paper, random, clip, sin, max, min, wash, oval } from './paintbox.js';
import { ink, ice, face, bar } from './steel.js';

const tileW = 704,
  tileH = 512;
function ripples(c) {
  const r = random(799);
  for (let i = 0; i < 420; i++) {
    const x = r() * tileW,
      y = r() * tileH;
    const w = 3 + 65 * r() ** 2,
      h = 0.65 + r() * 3.8;
    const tint = ['#72f7e855', '#167a924e', '#07395e36', '#0a7c8a36', '#adfff154', '#e3ffe44e'][i % 6];
    for (let X = x; X + w >= 0; X -= tileW) {
      const points = [
        X,
        y,
        X + w * 0.68,
        y - h * 0.24,
        X + w,
        y - 0.67 * h,
        X + w * 0.96,
        y + 0.2 * h,
        X + 0.6 * w,
        y + h,
        X + 0.11 * w,
        y + h * 1.07,
      ];
      face(c, points, tint);
    }
  }
}
let bed, surface;
function prepare(s) {
  if (!bed) {
    bed = paper(tileW, tileH, ripples);
    surface = s.c.createPattern(bed, 'repeat');
  }
}
const glints = (() => {
  const r = random(321);
  return Array.from({ length: 84 }, () => ({ x: r(), y: r(), w: r() * 11 + 2, p: r() * 6, f: r() + 0.68 }));
})();
export function tide(s, night) {
  const { c, t, W, H, u } = s;
  prepare(s);
  c.fillStyle = wash(c, 0, 0, W * 0.18, H, '#65e4d5', '#22ccca', '#119fb6', '#08788f');
  c.fillRect(0, 0, W, H);
  c.save();
  const k = max(0.62, min(W / 810, H / 548, 1.52));
  c.scale(k, k);
  const x = -((t * 12.5 + u * 473) % tileW),
    y = -tileH * 0.25;
  c.translate(x, y);
  c.fillStyle = surface;
  c.fillRect(-x, -y, W / k, H / k);
  c.restore();
  if (night > 0) {
    c.globalAlpha = 0.93 * night;
    c.fillStyle = wash(c, 0, 0, 0, H, '#1d1947', '#1d3163', '#133763', '#135874');
    c.fillRect(0, 0, W, H);
  }
  const n = s.low ? 39 : glints.length;
  c.fillStyle = night > 0.5 ? '#8fb5e9' : '#fffed0';
  for (let i = 0; i < n; i++) {
    const p = glints[i];
    const f = p.f * t + p.p;
    const x = ((((p.x * W + 17 * f - u * 515) % (W + 82)) + W + 82) % (W + 82)) - 37;
    const y = p.y * H;
    const reach = clip(sin(f) * 0.8 + 0.14);
    if (!reach) continue;
    c.globalAlpha = reach * 0.88;
    c.fillRect(x, y, p.w * (reach + 0.78), 0.77 + reach);
    if (i % 7 === 0) c.fillRect(x + p.w * 0.51, y - 4 * reach, 1.64, 1 + 8 * reach);
  }
  c.globalAlpha = 1;
}
export function buoy(c, x, y, angle, signal) {
  c.save();
  c.translate(x, y);
  oval(c, 7, 2, 23, 6, '#11556771');
  oval(c, 2, 2, 18, 4, '#0f6b76', 0, '#7ee0c5', 2);
  c.rotate(angle);
  oval(c, 0, -1, 12, 4, ink);
  oval(c, 0, -4, 12, 4, '#d83622', 0, ink, 1.8);
  face(c, [-9, -6, -3, -23, 3, -23, 9, -6, 3, -4, -3, -4], '#e5422a', ink, 1.4);
  bar(c, -6, -13, 6, -13, 3, ice);
  bar(c, 0, -33, 0, -21, 3, ink);
  oval(c, 0, -32, 3.8, 4.9, signal ? '#ffbc48' : '#eb341f', 0, ink, 1.5);
  if (signal) oval(c, 0, -33, 9, 9, '#ffda4e46');
  c.restore();
}
