/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* High-boiled sweets and pressed pearls. The highlights are on a second
   layer: the light stays still when a lollipop spins. */
import { TAU, sin, cos, max, brush, paper, place, wash, bloom, oval } from './paintbox.js';
export const plum = '#542039',
  berry = '#b20d48',
  candy = '#e41d52',
  pink = '#ff7999',
  peach = '#ffc49d',
  vanilla = '#fff0bd',
  milk = '#fffbee',
  mint = '#94dcc8',
  pool = '#117c7b',
  lilac = '#a565be';
export const gold = (c, x, y, u, v) =>
  wash(c, x, y, u, v, '#782238', '#ffbc55', '#fffbb0', '#f1b148', '#aa5227', '#ffcd66');
export const satin = (c, x, y, u, v) =>
  wash(c, x, y, u, v, '#750737', '#ff4873', '#de154b', '#c00c3a', '#a90946', '#fd6885', '#94083e');
export const silk = (c, x, y, u, v) =>
  wash(c, x, y, u, v, '#b75f4d', '#ffedb4', '#fffdda', '#fff4c0', '#d48974');
export function drop(c, x, y, r, fill, edge, w = 1) {
  oval(c, x, y, r, r, fill, 0, edge, w);
}
export function glint(c, x, y, r, colour = milk, aspect = 0.77) {
  c.beginPath();
  c.moveTo(x - r * aspect, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.quadraticCurveTo(x, y, x + r * aspect, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r * aspect, y);
  c.closePath();
  c.fillStyle = colour;
  c.fill();
}
export function pearl(c, x, y, r, body = vanilla) {
  drop(c, x + r * 0.08, y + r * 0.15, r, '#731b3b77');
  drop(c, x, y, r, bloom(c, x - r * 0.32, y - r * 0.35, r * 1.54, milk, body, '#c87056', '#6c1838'));
  oval(c, x - r * 0.31, y - r * 0.52, r * 0.31, r * 0.15, milk, -0.51);
  drop(c, x + r * 0.5, y + r * 0.19, r * 0.094, '#fff3a0');
}
export function boiled(c, x, y, r, flavour = candy) {
  drop(c, x + r * 0.092, y + r * 0.21, r, '#6b103851');
  drop(
    c,
    x,
    y,
    r,
    bloom(c, x - r * 0.19, y - r * 0.12, r * 1.48, '#ffd370', flavour, flavour, '#6f173e'),
    plum,
    r * 0.057,
  );
  drop(c, x, y, r * 0.915, null, '#fffbc179', r * 0.058);
  oval(c, x - r * 0.36, y - r * 0.46, r * 0.39, r * 0.172, milk, -0.651);
  oval(c, x + r * 0.32, y + r * 0.61, r * 0.36, r * 0.104, '#fffda16e', -0.43);
  drop(c, x + r * 0.16, y - r * 0.68, r * 0.098, milk);
}
// A synchronous bake records its canvases. A cold tray can release the
// backing stores immediately instead of waiting for a browser GC.
let inventory;
export function layer(...args) {
  const canvas = paper(...args);
  inventory?.push(canvas);
  return canvas;
}
export function bake(factory, d, low) {
  const stock = [];
  function release() {
    for (const sheet of stock) sheet.width = sheet.height = 0;
    stock.length = 0;
  }
  const previous = inventory;
  inventory = stock;
  try {
    return { d, release, serve: factory(d, low) };
  } catch (error) {
    release();
    throw error;
  } finally {
    inventory = previous;
  }
}
export function print(w, h, d, paint) {
  const p = layer(
    w,
    h,
    (c) => {
      c.translate(w / 2, h / 2);
      paint(c);
    },
    d,
  );
  return (c, x = 0, y = 0) => c.drawImage(p, x - w / 2, y - h / 2, w, h);
}
export function sprinkles(c, count, w, h, r, inks = [candy, milk, mint, peach]) {
  for (let i = 0; i < count; i++) {
    const u = r() * w - w / 2,
      v = r() * h - h / 2;
    const dye = inks[Math.floor(r() * inks.length)];
    const a = r() * TAU,
      dx = cos(a) * 3.8,
      dy = sin(a) * 3.8;
    c.beginPath();
    c.moveTo(u, v);
    c.lineTo(u + dx, v + dy);
    c.strokeStyle = dye;
    c.lineWidth = 1.25 + r() * 1.67;
    c.stroke();
  }
}
export function spiral(c, r, n, inks, turn = 2.69) {
  // Trace each ribbon from the stalk to the rim, then trace its neighbour
  // backwards. Overlap the seam very slightly at fractional pixel sizes.
  drop(c, 0, 0, r, inks[0]);
  const sides = 21,
    part = TAU / n;
  const lip = 0.003;
  for (let i = 0; i < n; i++) {
    const g = new Path2D();
    const walk = (a, start, end, direction) => {
      for (let j = start; direction > 0 ? j <= end : j >= end; j += direction) {
        const q = j / sides;
        const theta = a + turn * (q - 0.43 * q * (1 - q));
        g.lineTo(r * q * cos(theta), r * q * sin(theta));
      }
    };
    walk(i * part - lip, 0, sides, 1);
    const theta = i * part + turn;
    g.arc(0, 0, r, theta - lip, theta + part + lip);
    walk((i + 1) * part + lip, sides, 0, -1);
    g.closePath();
    brush(c, g, inks[i % inks.length]);
  }
  drop(c, 0, 0, r, null, plum, r * 0.034);
}
function sparkle(c, r) {
  const shine = bloom(c, -0.2 * r, -0.16 * r, 1.23 * r, '#fff29519', '#fff7db00', '#69122a6d');
  drop(c, 0, 0, r * 0.991, shine);
  drop(c, 0, 0, r * 0.936, null, '#fff9c984', r * 0.037);
  oval(c, -r * 0.39, -r * 0.45, r * 0.397, r * 0.167, '#fffdf4b5', -0.71);
  oval(c, -r * 0.51, -r * 0.536, r * 0.206, r * 0.068, '#ffffff', -0.734);
  drop(c, r * 0.035, -r * 0.659, r * 0.069, milk);
  oval(c, r * 0.392, r * 0.609, r * 0.273, r * 0.046, '#fffbd472', -0.54);
}
export function candyWheel(d, r, inks, n = 14, twists = 2.75) {
  const size = r * 2.12;
  const body = print(size, size, d, (c) => spiral(c, r, n, inks, twists));
  const finish = print(size, size, d, (c) => sparkle(c, r));
  return (c, x, y, angle, k = 1) => {
    place(c, x, y, angle, k, () => body(c));
    if (k === 1) finish(c, x, y);
    else place(c, x, y, 0, k, () => finish(c));
  };
}
export function blossom(c, x, y, r, dye = milk) {
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    oval(
      c,
      x + cos(a) * r * 0.49,
      y + sin(a) * r * 0.49,
      r * 0.49,
      r * 0.276,
      dye,
      a,
      '#8c2d4677',
      max(1, r * 0.039),
    );
  }
  pearl(c, x, y, r * 0.291, peach);
}
export function medallion(c, x, y, r, dye, n = 32) {
  const step = TAU / n;
  const R = r * 0.9;
  const lip = R * sin(step / 2) * 1.32;
  drop(c, x, y, R, dye);
  for (let i = 0; i < n; i++) {
    const a = step * i;
    drop(c, x + R * cos(a), y + R * sin(a), lip, dye);
  }
  drop(c, x, y, R * 0.893, null, '#9c27477f', max(1, r * 0.0091));
}
