/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A winter fishing village on the dark spit below the mountains.
// Warm points of light belong to real windows, to be mirrored below.
import { paper, random, bloom, oval, brush, line, sin, cos, min, max } from './paintbox.js';

const roofs = ['#7b3447', '#b14545', '#375876', '#6e828d', '#2f4f71', '#8a4b3f'];
const floor = '#06172d',
  snow = '#81aec7';
const width = 1710,
  height = 179;
function pine(c, x, y, s, r) {
  c.save();
  c.translate(x, y);
  c.scale(s * 0.64, s);
  c.fillStyle = '#071935';
  c.fillRect(-0.8, -22, 1.6, 22);
  for (let i = 0; i < 4; i++) {
    const w = 8 - i * 1.3;
    c.translate(0, -5);
    c.beginPath();
    c.moveTo(-w * (0.74 + r() * 0.63), 0);
    c.lineTo(0, -15);
    c.lineTo(w, 0);
    c.lineTo(-w * 0.18, -2);
    c.fill();
    c.fillStyle = i % 2 ? '#0a2035' : '#102443';
  }
  c.restore();
}
function glow(c, x, y, r, high) {
  c.fillStyle = high ? '#ffd396' : '#f29151';
  c.fillRect(x - 1.1, y - 1.5, 2.2, 3);
  oval(c, x, y, r, r, bloom(c, x, y, r, high ? '#ffd475bf' : '#ffb3539a', '#ef6c1945', '#ec660d00'));
}
export function cottage(c, x, y, size, pigment, r) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const w = 6 + 9 * r();
  const ink = roofs[(r() * roofs.length) | 0];
  c.fillStyle = ink;
  c.fillRect(-8, -11, 16, 11);
  c.fillStyle = '#15334d';
  c.fillRect(8, -11, w * 0.94, 11);
  c.fillRect(w * 0.9, -24, 2.3, 9);
  brush(c, 'M-9 -10L0 -19L9 -10Z', ink);
  brush(c, 'M0 -20l' + w + ' 0l8 10l' + -w + ' 0Z', snow);
  line(c, 'M-10 -10L0 -20L10 -10', '#d3e4e6', 1.8);
  c.fillStyle = floor;
  c.fillRect(-1.6, -6, 3.2, 6);
  for (const j of [-5, 5]) glow(c, j, -6.5, r() * 6 + 4, r() > 0.43);
  if (w > 9) glow(c, 10 + w * 0.36, -5.5, 5, false);
  c.fillStyle = pigment;
  c.fillRect(-8, -1, 16 + w, 1);
  c.restore();
}
function light(c, x, y) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#092443';
  c.fillRect(-0.84, -26, 1.68, 27);
  c.fillRect(-2.7, -24, 5.4, 0.91);
  glow(c, 2, -23, 14, true);
  c.restore();
}
function shore(c, centres) {
  const r = random(65343);
  const profile = (x) =>
    145 + 4 * sin(x * 0.057) + 3 * sin(0.021 * x) + 1.63 * cos(x * 0.199) - 13 * sin(x * 0.011);
  for (let x = 0; x < width; x += 3) {
    const y = profile(x);
    c.fillStyle = floor;
    c.fillRect(x, y, 4, height - y);
    c.fillStyle = snow;
    c.fillRect(x, y, 4, 1.04);
    if (r() < 0.31) pine(c, x, y, 0.54 + 1.44 * r() ** 2, r);
  }
  for (const [x, span, scale] of centres) {
    for (let j = -span; j <= span; j += 18 + 9 * r()) {
      const u = x + j;
      const y = profile(u);
      if (r() < 0.19) pine(c, u, y, 1.7, r);
      else cottage(c, u, y + 9, scale * (0.61 + r() * 0.51), floor, r);
      if (r() < 0.42) light(c, u + 21, y + 19);
    }
  }
  for (let x = 0; x < width; x += 2) {
    const y = min(176, profile(x) + 20 + r() * 5);
    c.fillStyle = '#254267';
    c.fillRect(x, y, 3, height - y);
    c.fillStyle = '#0a1930';
    c.fillRect(x, y + 2, 3, height - y);
    if (r() < 0.064) oval(c, x, y - 1, r() * 5, 1.35, snow);
  }
}
export function hamlet() {
  return paper(width, height, (c) =>
    shore(c, [
      [179, 120, 1.16],
      [412, 86, 0.94],
      [588, 34, 1.2],
      [1131, 62, 0.79],
      [1356, 118, 1.21],
      [1590, 127, 1.48],
    ]),
  );
}
export function shorefront(c, b, W, H, u) {
  const w = max(W * 1.24, min(H * 2.69, W * 1.99));
  const h = (w * height) / width;
  const x = (W - w) * (0.19 + 0.43 * (1 - cos(0.84 * u)));
  c.drawImage(b, x, H - h + 1, w, h);
}
