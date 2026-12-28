/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rough planes of blue ice, a thin seam of green and a cap of snow.
// The pale edge continues in broken pieces just under the surface.
import { paper, wash, line, brush, oval, sin, cos, TAU, random } from './paintbox.js';

export const navy = '#052440',
  aqua = '#86e6f4',
  mist = '#edffff',
  violet = '#5e5890';
export const orange = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#ffda83', '#ffac49', '#f57434', '#ce4c2e', '#872d35');
export const chalk = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#ffffeb', '#f3fafd', '#d1ebf6', '#8cb9d6', '#4f73ab');
export const teal = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#64b3b9', '#238a95', '#166378', '#193b64', '#132a50');

export function pillow(c, x, y, w, h, f, r = 12, k = 2, edge = navy) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
  if (k) {
    c.strokeStyle = edge;
    c.lineWidth = k;
    c.stroke();
  }
}
function points(r) {
  const rim = [];
  for (let i = 0; i < 46; i++) {
    const a = (i * TAU) / 46;
    const x = cos(a) * (0.948 + 0.052 * r());
    const y = sin(a) * (0.86 + 0.141 * r());
    rim.push({ x: x * 472, y: y * 104 + (r() - 0.5) * 13, depth: 31 + r() * 61 });
  }
  return rim;
}
function snowcap(c, rim, r) {
  const ledge = new Path2D();
  for (const p of rim) ledge.lineTo(p.x, p.y);
  ledge.closePath();
  brush(c, ledge, wash(c, -61, -95, 0, 95, '#6999c8', '#c3eded', '#fafffd', '#aff3ed', '#a1cde6'), navy, 2);
  c.save();
  c.clip(ledge);
  for (let j = 0; j < 400; j++) {
    const x = r() * 921 - 460,
      y = r() * 221 - 110;
    oval(c, x, y, 19 * r(), 0.54 + 1.52 * r(), r() < 0.6 ? '#f5ffff7c' : '#82aac653', 0.032);
  }
  for (let j = 0; j < 9; j++) {
    const x = r() * 761 - 380,
      y = r() * 45 + 47;
    c.save();
    c.translate(x, y);
    line(c, 'M5 66L0 44L-35 29L-31 14L-47 6', '#3c6fa688', 2);
    line(c, 'M-33 31L-61 32L-76 21', '#3c6fa688', 1.6);
    c.restore();
  }
  c.restore();
  line(c, ledge, '#ddffff', 3);
}
function ice(c) {
  const r = random(213);
  const rim = points(r);
  c.save();
  c.translate(0, 29);
  for (let i = 0; i < 23; i++) {
    const a = rim[i],
      b = rim[i + 1];
    const shade = i % 2 ? '#136078' : '#103e78';
    const corner = new Path2D();
    corner.moveTo(a.x, a.y);
    corner.lineTo(b.x, b.y);
    corner.lineTo(0.94 * b.x, b.y + b.depth);
    corner.lineTo(0.94 * a.x, a.y + a.depth);
    corner.closePath();
    brush(
      c,
      corner,
      wash(c, a.x, a.y, 0.94 * a.x, a.y + a.depth, aqua, '#238eac', shade, '#071e43'),
      shade,
      1.4,
    );
    c.save();
    c.clip(corner);
    c.fillStyle = r() > 0.52 ? '#9efbff8c' : '#05799aa8';
    c.beginPath();
    c.moveTo(b.x, b.y);
    c.lineTo(a.x, a.y);
    c.lineTo(a.x * 0.91, a.y + a.depth * 0.72);
    c.closePath();
    c.fill();
    c.restore();
    line(c, corner, '#7cdff46c', 2.2);
  }
  snowcap(c, rim, r);
  c.restore();
}
export function floe(d) {
  return paper(
    976,
    320,
    (c) => {
      c.translate(488, 89);
      ice(c);
    },
    d,
  );
}
export function drift(c, b, t) {
  c.save();
  c.globalAlpha *= 0.48;
  for (let j = 0; j < 23; j++) {
    const dx = sin(j * 0.61 + t * 2.8) * j;
    c.drawImage(
      b,
      0,
      (0.72 - 0.018 * j) * b.height,
      b.width,
      b.height * 0.019,
      -485 + dx,
      184 + j * 3,
      975,
      3.9,
    );
  }
  c.restore();
  for (let j = 0; j < 3; j++) {
    const p = (t * 0.25 + j / 3) % 1;
    oval(
      c,
      0,
      115 + p * 67,
      428 + p * 89,
      59 + 22 * p,
      null,
      0,
      'rgba(111,187,238,' + 0.36 * (1 - p) + ')',
      2,
    );
  }
  c.drawImage(b, -488, -89, 976, 320);
}
