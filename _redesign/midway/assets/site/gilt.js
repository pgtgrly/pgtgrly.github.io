/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lacquer, gilt, lamp glass and the little cuts made by the sign carver.
import { line, brush, oval, wash, bloom, sin, cos, PI, TAU, paper, place } from './paintbox.js';

export const ink = '#301435',
  brass = '#ffc54a',
  ivory = '#fff5bb',
  ruby = '#c82550',
  oak = '#672439';
export const gold = (c, y, h) =>
  wash(c, 0, y, 0, y + h, '#d06a2e', ivory, brass, '#c05328', '#ffcd4c', '#843138');
export const shaft = (c, x, w) =>
  wash(c, x, 0, x + w, 0, oak, '#d56d28', '#ffe19a', '#fff8c4', brass, '#ab4b28', oak);
export const velvet = (c, y, h) => wash(c, 0, y, 0, y + h, '#75173d', ruby, '#ff4665', '#be1548', '#6b1844');
export const teal = (c, y, h) =>
  wash(c, 0, y, 0, y + h, '#072d4d', '#0e6979', '#149394', '#095468', '#202049');

export function bar(c, x, y, w, h, fill, edge = ink, n = 1, r = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.lineWidth = n;
    c.strokeStyle = edge;
    c.stroke();
  }
}

export function jewel(c, x, y, r, gem = ruby) {
  oval(
    c,
    x,
    y,
    r,
    r,
    bloom(c, x - r * 0.28, y - r * 0.46, r * 1.55, ivory, brass, '#b4522e', ivory),
    0,
    oak,
    1,
  );
  oval(c, x, y, r * 0.64, r * 0.64, gem, 0, oak, 1);
  oval(c, x - r * 0.23, y - r * 0.24, r * 0.18, r * 0.14, ivory, -0.6);
}

export function rosette(c, x, y, r, gem) {
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8;
    oval(
      c,
      x + 0.64 * r * cos(a),
      y + 0.64 * r * sin(a),
      0.4 * r,
      0.196 * r,
      i < 4 ? brass : ivory,
      a,
      oak,
      0.96,
    );
  }
  jewel(c, x, y, r * 0.47, gem);
}

const scroll = 'M0 1C20 -10 44 3 44 16C44 30 28 30 28 19C28 15 34 12 37 16C35 6 24 1 0 1Z';
const ribbon = 'M0 3Q18 -9 32 -3C66 12 73 19 89 -2C92 18 74 26 55 17C45 9 21 -6 0 3Z';
const leaf = 'M0 0Q9 2 18 5C33 4 32 23 43 27Q30 29 25 20Q22 27 8 21C20 18 17 10 0 0Z';
export function plume(c, x, y, k = 1, a = 0) {
  place(c, x, y, a, k, () => {
    brush(c, ribbon, gold(c, -3, 23), oak, 1.3);
    brush(c, scroll, gold(c, 0, 25), oak, 1.2);
    brush(c, leaf, gold(c, 0, 26), oak, 0.84);
    line(c, 'M14 3Q26 6 29 11M41 4C53 9 69 24 84 6M28 18L35 23', ivory, 1.5);
    oval(c, 51, 23, 3.5, 3.5, brass);
    oval(c, 61, 26, 2.4, 2.4, ivory);
  });
}

export function flare(c, x, y, r, fill = ivory) {
  c.beginPath();
  c.moveTo(x, y - r);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    c.quadraticCurveTo(
      x + r * 0.09 * (cos(a) + sin(a)),
      y + r * 0.09 * (sin(a) - cos(a)),
      x + cos(a) * r,
      y + sin(a) * r,
    );
  }
  c.fillStyle = fill;
  c.fill();
}

// A soft reflected glow is shared by every bulb and held in a small transparent tile.
let lamp;
export function bulb(c, x, y, r = 5, power = 1) {
  lamp ??= paper(96, 96, (g) => {
    oval(g, 48, 48, 48, 48, bloom(g, 48, 48, 48, '#ffec8fe8', '#ffbe4473', '#f98a3d2b', '#ff5c3400'));
    oval(g, 48, 48, 10, 10, bloom(g, 46, 45, 12, '#ffffe7', '#fffec8', '#ffba4b'));
    oval(g, 45, 44, 3, 2.4, '#fff');
  });
  const a = c.globalAlpha;
  c.globalAlpha = a * power;
  c.drawImage(lamp, x - r * 4.8, y - r * 4.8, 9.6 * r, 9.6 * r);
  c.globalAlpha = a;
}

export function stake(c, x, y, w, h) {
  bar(c, x - w / 2, y, w, h, shaft(c, x - w / 2, w), oak, 0.9, 2);
  for (const j of [y + 2, y + h - 15]) {
    bar(c, x - 0.89 * w, j, w * 1.78, 13, gold(c, j, 13), oak, 0.96, 4);
    bar(c, x - w, j + 4, w * 2, 4, shaft(c, x - w, w * 2), oak, 0.96);
  }
}
