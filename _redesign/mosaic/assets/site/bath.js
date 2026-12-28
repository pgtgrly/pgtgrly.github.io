/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The green paving under the pool and its two borders of dark stone.
import { sin, PI, min, max, wash, bloom, paper } from './paintbox.js';
import { gold, pomp, madder, stones } from './stones.js';
import { pavement } from './borders.js';

const LEN = 500;
function floor(c) {
  c.fillStyle = '#40665d';
  c.fillRect(0, 0, LEN, LEN);
  const p = stones(c, 83);
  const inks = ['#329993', '#49aaa0', '#2a9d94', '#299392', '#138c88', '#218989', '#4bae9d'];
  const turns = 24;
  for (let k = 0; k < turns; k++) {
    const wave = (u) => 0.11 * sin(4 * PI * u + 0.23 * k);
    const rail = (j) => (u) => [u * LEN, ((k + j + wave(u)) * LEN) / turns];
    p.run(rail(0), rail(1), 23 + (k % 3), () => inks[Math.floor(p.r() * inks.length)], 0.19);
  }
}
function edge(c) {
  c.fillStyle = '#725a47';
  c.fillRect(0, 0, 176, LEN);
  const p = stones(c, 63);
  const band = (x, w, ink) =>
    p.run(
      (t) => [x, LEN * t],
      (t) => [x + w, LEN * t],
      Math.round(LEN / w),
      ink,
    );
  band(0, 16, pomp);
  band(16, 7, gold);
  band(23, 10, madder);
  c.save();
  c.translate(33, 0);
  pavement(p, LEN, 110, 4);
  c.restore();
  band(143, 10, madder);
  band(153, 7, gold);
  band(160, 16, pomp);
}
export function thermae(rate) {
  return {
    floor: paper(LEN, LEN, floor, rate),
    edge: paper(176, LEN, edge, rate),
  };
}
export function bath(c, b, w, h, u) {
  const rate = min(1.15, max(0.57, Math.min(w, h) / 832));
  const size = LEN * rate;
  const y0 = -size - ((u * 0.93 * h) % size);
  for (let y = y0; y < h; y += size)
    for (let x = 0; x < w; x += size) c.drawImage(b.floor, x, y, size + 0.8, size + 0.8);
  const thin = w / h < 0.96;
  const border = thin ? min(0.51, w / 815) : min(0.76, w / 1750);
  const high = LEN * border,
    wide = 176 * border;
  const d = thin ? wide * -0.37 : 0;
  for (let k = 0; k < 2; k++) {
    c.save();
    if (k) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    c.fillStyle = wash(c, d + wide - 1, 0, d + wide + 34, 0, '#092333aa', '#0c475900');
    c.fillRect(wide + d - 1, 0, 36, h);
    for (let y = -high - ((u * 0.93 * h) % high); y < h; y += high)
      c.drawImage(b.edge, d, y, wide, high + 0.45);
    c.restore();
  }
  c.fillStyle = wash(c, w * 0.22, 0, w * 0.76, h, '#073f4c80', '#03697432', '#92f9a948', '#10474d9d');
  c.fillRect(0, 0, w, h);
  c.fillStyle = bloom(c, w * 0.43, h * 0.33, max(w, h) * 0.76, '#a2dfaf44', '#065e622b', '#001b39dc');
  c.fillRect(0, 0, w, h);
}
