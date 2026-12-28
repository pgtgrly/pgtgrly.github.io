/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wire, sheathing and cable lamps between each cabin and its printed sign.
import { sin, cos, min, max, oval } from './paintbox.js';
import { navy, ivory, gilt, red, shade, smoke } from './foundry.js';

// These are the starting points on the four machines, in plate
// coordinates. On tall screens the signs hang below. On broad ones
// a pair of sagging lines pays out to the sign alongside.
const moorings = [
  null,
  [-254, 144, 238, 144, 180, 73, 245, 124],
  [-335, 213, 335, 213, -427, -256, -417, 204],
  [-224, 204, 223, 204, 290, -154, 332, 98],
  [-225, 137, 225, 137, -360, -4, -332, 130],
];

const sheathing = [null, ivory, gilt, '#fff2bc', '#cbb472'];

function catenary(c, i, k, x, y, tx, ty, sag, side, t) {
  const m = (x + tx) * 0.5;
  const n = (y + ty) * 0.5 + sag;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(m, n, tx, ty);
  c.lineWidth = k * 4.5;
  c.strokeStyle = i === 3 ? shade : navy;
  c.stroke();
  c.lineWidth = k * 2.08;
  c.strokeStyle = sheathing[i];
  c.stroke();
  if (i === 2 || i === 3) {
    c.setLineDash([k * (i === 2 ? 1 : 8), k * (i === 2 ? 4 : 13)]);
    c.lineWidth = i === 2 ? k * 3 : k * 2;
    c.strokeStyle = i === 2 ? shade : side === 1 ? red : smoke;
    c.stroke();
    c.setLineDash([]);
  }
  // Three lights over the last crossing.
  if (i !== 4) return;
  for (let j = 0; j < 3; j++) {
    const u = 0.38 + 0.23 * j;
    const a = 1 - u;
    const xx = x * a * a + 2 * m * a * u + tx * u * u;
    const yy = y * a * a + 2 * n * a * u + ty * u * u;
    const size = k * (3.85 + 0.6 * sin(t * 1.79 + side + j));
    oval(c, xx, yy, size, size, gilt, 0, navy, k * 1.6);
    oval(c, xx, yy - size * 0.21, size * 0.53, size * 0.51, ivory);
  }
}
export function moor(s, i, f, stacked, y, cx, cy, angle, k) {
  const c = s.c;
  const wire = max(0.69, min(1.25, k * 1.23));
  const ca = cos(angle) * k,
    sa = sin(angle) * k;
  const points = moorings[i];
  const d = i % 2 ? 1 : -1;
  const base = stacked ? 0 : 4;
  for (let j = 0; j < 2; j++) {
    const side = 2 * j - 1;
    const a = points[base + 2 * j],
      b = points[base + 2 * j + 1];
    const x = cx + ca * a - sa * b,
      h = cy + ca * b + sa * a;
    let endX, endY, sag;
    if (stacked) {
      endX = f.x + side * min(214, f.w * 0.344);
      endY = y + f.h * 0.5 + 52;
      sag = (i === 3 ? 31 : 8) * wire;
    } else {
      endX = f.x + d * (f.w * 0.5 + 43);
      endY = y + (i === 1 ? 94 + 30 * side : side * 82);
      sag = (i === 3 ? 79 : 44) * wire;
    }
    catenary(c, i, wire, x, h, endX, endY, sag, side, s.t);
  }
}
