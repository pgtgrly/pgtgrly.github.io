/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small reusable pieces of the shallows. Each tile has a home in its own drawing coordinates.
import { paper, oval, bloom, wash, sin, cos, TAU, PI, place } from './paintbox.js';

export const low = document.documentElement.hasAttribute('data-low-power');
export function tile(x, y, w, h, paint, density = 1) {
  // A ledge can span the entire drawing. On the smaller display budget
  // thin out its backing first, keeping bubbles and fish scales crisp.
  if (low) {
    const side = Math.max(w, h);
    density = Math.min(density, side > 625 ? 0.68 : side > 264 ? 0.89 : 1.35);
  }
  let image;
  function draw(c) {
    if (!image) draw.prepare();
    c.drawImage(image, x, y, w, h);
  }
  draw.prepare = () => {
    image ??= paper(
      w,
      h,
      (ctx) => {
        ctx.translate(-x, -y);
        paint(ctx);
      },
      density,
    );
  };
  draw.free = () => {
    if (image) image.width = image.height = 1;
    image = null;
  };
  return draw;
}
export function pulse(v) {
  return v > 0 && v < 1 ? sin(PI * v) : 0;
}
export function glint(c, x, y, r, strength = 1) {
  if (strength <= 0) return;
  c.save();
  c.translate(x, y);
  c.globalAlpha *= strength;
  oval(c, 0, 0, r, r, bloom(c, 0, 0, r, '#fffdea', '#ffc96255', '#fff4b100'));
  c.fillStyle = '#fffff3';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8,
      k = i % 2 ? 0.089 : i % 4 === 0 ? 0.9 : 0.65;
    c.lineTo(r * sin(a) * k, r * cos(a) * k);
  }
  c.fill();
  c.restore();
}
const foam = tile(
  -13,
  -13,
  26,
  26,
  (c) => {
    oval(
      c,
      0,
      0,
      11,
      11,
      bloom(c, 2, 1, 11.5, '#42d9e202', '#42d9e205', '#fffad136', '#b1fffe9c'),
      0,
      wash(c, -6, -8, 6, 9, '#f9fff8', '#95f9ee2a', '#bffaff'),
      0.91,
    );
    oval(c, -4, -6, 2.2, 1.45, '#fff', -0.5);
    oval(c, 5, 6, 3, 0.84, '#bfffff', -0.76);
  },
  1.7,
);
export function bubble(c, x, y, r) {
  place(c, x, y, 0, r / 11, () => foam(c));
}
export function bubbles(c, x, y, t, n = 6, height = 150) {
  for (let i = 0; i < n; i++) {
    const q = (i * 0.57 + t * (0.23 + 0.01 * (i % 5))) % 1;
    const size = (3.7 + ((i * 7) % 6)) * pulse(q) ** 0.46;
    bubble(c, x + sin(8 * q + 2.6 * i) * (7 + q * 14), y - q * height, size);
  }
}
export function bead(c, x, y, r, tint = '#9ce4ed', edge = '#204467') {
  const peal = bloom(c, x - r * 0.46, y - r * 0.54, r * 1.64, '#fff', '#fcf4d2', tint, '#5d5599', '#f7a8d2');
  oval(c, x, y, r, r, peal, 0, edge, r * 0.045);
  oval(c, x - r * 0.34, y - r * 0.63, r * 0.26, r * 0.115, '#fff', -0.52);
  oval(c, x + r * 0.29, y + r * 0.65, r * 0.36, r * 0.085, '#dafffb92', -0.42);
}
