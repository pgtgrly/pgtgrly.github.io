/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An orange portal straddles the rails. The trolley rides on the
// crossbeam and four bright locks take the weight of the cargo.
import { min, oval } from './paintbox.js';
import { ink, ice, paint, bar, rect, block, face, stripe, axle, girder } from './steel.js';
const red = paint.orange;

function upright(c, x, y, top, direction) {
  const hand = x + direction * 23;
  const knee = x - direction * 18;
  girder(c, knee, y, hand, top + 24, 34, red);
  girder(c, knee, y, hand + direction * 53, top + 24, 21, paint.red);
  const h = y - top;
  for (let i = 0; i < 7; i++) {
    const q = i / 7,
      p = (i + 1) / 7;
    bar(
      c,
      knee + (hand - knee) * q,
      y - h * q - 4,
      knee + (hand - knee + direction * 53) * p,
      y - h * p + 7,
      8,
      red[2],
    );
  }
  block(c, knee - 42, y, 84, 34, 64, red);
  stripe(c, knee - 31, y - 27, 62, 15);
  axle(c, knee - 28, y, 11);
  axle(c, knee + 28, y, 11);
  rect(c, hand - 23, top, 48, 76, red[0], ink, 3);
  rect(c, hand - 17, top + 11, 9, 59, red[3]);
}
export function portal(c, x, y, right, top) {
  const w = right - x;
  upright(c, x, y, top, 1);
  upright(c, right, y, top, -1);
  const h = 65;
  girder(c, x - 30, top - 43, right + 30, top - 43, 15);
  const n = Math.ceil(w / 69),
    step = (w + 60) / n;
  for (let i = 0; i <= n; i++) {
    const a = x - 30 + i * step;
    const Y = top - 43 + (i % 2 ? 0.83 : 0) * h;
    if (i < n) girder(c, a, Y, a + step, top - 43 + (i % 2 ? 0 : 0.83) * h, 11, red);
  }
  block(c, x - 43, top + 29, w + 86, 22, 24, red);
  rect(c, x - 44, top + 14, w + 89, 4, '#f4934a');
  for (let i = 0; i < n; i++) {
    const a = x - 31 + i * step;
    oval(c, a, top + 21, 4, 4, ink);
    oval(c, a, top + 19, 2.4, 2.4, '#efa777');
    bar(c, a, top - 51, a, top - 73, 3.18, ink);
  }
  bar(c, x - 32, top - 71, right + 18, top - 71, 5, ink);
  bar(c, x - 32, top - 72, right + 18, top - 72, 2, '#ede092');
  for (const X of [x - 21, right - 57]) {
    block(c, X, top - 51, 78, 13, 33, paint.yellow);
    stripe(c, X + 1, top - 63, 76, 10);
    for (const dx of [0, 77]) {
      rect(c, X + dx - 2, top - 101, 5, 39, ink);
      oval(c, X + dx, top - 99, 5, 5, '#ff5c22', 0, ink, 2.4);
    }
  }
}
// The cable ends always meet their corners even while the spreader tilts.
export function ropes(c, startX, startY, x, y, w, angle) {
  const width = min(181, w * 0.73);
  for (let i = -1; i <= 1; i += 2) {
    const a = startX + i * width * 0.37;
    const b = x + i * width * 0.47;
    const bottom = y + angle * i * width * 0.47;
    bar(c, a, startY, b, bottom, 4, ink);
    bar(c, a + 8, startY - 2, b + 11, bottom - 4, 2.8, ink);
    bar(c, a + 6, startY, b + 7, bottom, 1.5, '#ffda8e');
  }
}
export function bogie(c, x, y, w) {
  const width = min(217, w * 0.93);
  block(c, x - width / 2, y, width, 43, 37, paint.yellow);
  stripe(c, x - width * 0.4, y - 35, width * 0.8, 22);
  for (let i = -1; i <= 1; i += 2) axle(c, x + i * width * 0.33, y + 1, 12);
}
export function lock(c, w) {
  const m = w * 0.38;
  face(c, [-m, -6, -m + 16, -27, m - 16, -27, m, -6], ink);
  block(c, -w * 0.5, 0, w, 16, 31, paint.yellow);
  stripe(c, -w * 0.38, -14, w * 0.76, 12);
  for (const x of [-m, m]) {
    rect(c, x - 8, -20, 16, 21, '#d44c20', ink);
    oval(c, x, -12, 4, 4, ice);
  }
}
