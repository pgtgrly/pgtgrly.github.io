/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Weight settles over the supporting pair. A calf needs two quick steps
// to keep up with the long stride of the elephant in front.
import { place, sin, cos, PI, TAU, brush, line, oval, wash, atan2, min, max } from './paintbox.js';
import { night, moon, peat, ochre } from './reserve.js';

const rim = '#e47b49';
function leg(c, t, front, facing, speed, ink) {
  const point = front ? 50 : -67;
  const reach = (front ? 25 : 28) * speed;
  const t0 = t + (front ? 0 : 1.79) + (facing ? 0 : PI);
  const lift = max(0, sin(t0)),
    toe = reach * cos(t0);
  const heel = 14 * lift * speed,
    back = front ? 1 : -1;
  place(c, point, -91, 0, 1, () => {
    const bend = toe * 0.43 + back * (front ? -7 : -13) * lift;
    const edge = front ? 15 : 17;
    const y = 89 - heel;
    c.beginPath();
    c.moveTo(-edge, -12);
    c.bezierCurveTo(-edge - 4, 10, bend - edge, 29, bend - edge + 3, 44);
    c.lineTo(toe - 11, y - 11);
    c.quadraticCurveTo(toe - 14, y - 1, toe - 11, y);
    c.lineTo(toe + 15, y);
    c.quadraticCurveTo(toe + 19, y - 4, toe + 10, y - 13);
    c.lineTo(bend + edge - 4, 41);
    c.bezierCurveTo(bend + 16, 19, edge, 26, edge + 7, -9);
    c.fillStyle = ink;
    c.fill();
    if (facing) {
      c.beginPath();
      c.moveTo(bend + edge - 4, 41);
      c.lineTo(toe + 10, y - 13);
      c.lineTo(toe + 15, y - 6);
      c.strokeStyle = '#a15345';
      c.lineWidth = 1.3;
      c.stroke();
      for (let i = 0; i < 3; i++) oval(c, toe + 4 + i * 4, y - 2.7, 1.5, 1.45, '#e8895d99');
    }
  });
}
function ivory(c) {
  brush(c, 'M107-84Q145-39 170-79Q155-34 97-72Z', moon);
  line(c, 'M119-69Q147-44 165-70', '#efa250', 2.2);
}
// One scratch edge per herd. The far edge can be stroked directly.
const rimX = new Float64Array(20),
  rimY = new Float64Array(20);
function trunk(c, t, up, ink, calf) {
  // Taper through short sections of nearly constant length. Each piece
  // bends a little further towards the brow as the animal calls.
  let x = 112,
    y = -99,
    ox = x,
    oy = y;
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i <= 19; i++) {
    const u = i / 19;
    const a =
      0.31 +
      0.63 * Math.exp(-u * 11) +
      0.15 * sin(t * 1.4 - u * 2) +
      0.66 * u * sin(t * 1.21 + 2) +
      u ** 3 * (2.3 + 0.58 * sin(t * 1.18)) +
      up * (0.85 + 1.71 * u);
    const w = 4.7 + 10 * (1 - u) ** 2;
    ox = x;
    oy = y;
    x += 5.9 * sin(a);
    y += 5.9 * cos(a);
    c.lineTo(x - w * cos(a), y + w * sin(a));
    rimX[i] = x + w * cos(a);
    rimY[i] = y - w * sin(a);
  }
  for (let i = 19; i >= 0; i--) c.lineTo(rimX[i], rimY[i]);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(rimX[0], rimY[0]);
  for (let i = 1; i < 20; i++) c.lineTo(rimX[i], rimY[i]);
  c.strokeStyle = rim;
  c.lineWidth = 1.94;
  c.stroke();
  const angle = atan2(y - oy, x - ox);
  place(c, x, y, angle, 1, () => {
    oval(c, 0, 0, 3.56, 5.8, ink);
    oval(c, 2.2, -0.83, 1.24, 4.74, rim);
  });
  if (!calf) ivory(c);
}
function rump(c, t, up, ink) {
  const shift = sin(t * 2.14 + 1);
  c.beginPath();
  c.moveTo(-85, -121);
  c.bezierCurveTo(-112, -118, -101, -68, -123 + 12 * shift, -43);
  c.lineWidth = 3.35;
  c.strokeStyle = ink;
  c.stroke();
  oval(c, -123 + shift * 12, -43, 3.86, 11, ink, 0.4);
  const outline =
    'M-99-80C-105-123-79-148-40-147C-2-148 16-135 51-146C67-160 97-155 102-137Q130-135 127-100Q124-75 104-68L85-64Q82-38 59-43Q43-45 38-59Q-11-32-43-57L-67-47L-79-58Q-99-64-99-80Z';
  brush(c, outline, ink);
  line(c, 'M-97-106Q-84-152-29-146Q26-137 51-147Q70-163 104-138Q128-132 127-100', rim, 2.75);
  brush(c, 'M-93-95Q-93-118-66-130Q-84-117-86-98Z', '#ab4a42');
  line(c, 'M-82-124Q-58-145-22-135M-66-127Q-46-138-27-130', '#ff90534c', 2.41);
  // The nearest ear falls forward a little at the top of each stride.
  place(c, 82, -114, 0.05 + 0.11 * shift + 0.31 * up, 1, () => {
    const e = 'M7-12Q-9-67-57-46L-72-30L-64-13L-67-4Q-49 43-26 52Q-11 56-14 27Q18 8 7-12Z';
    brush(c, e, wash(c, -37, -42, 4, 42, '#7c393d', '#452c3b', ink), ink, 3.6);
    line(c, 'M-72-31Q-51-69-14-40', rim, 3.4);
    line(c, 'M-39-24Q-29-13-22 17M-31-35Q-14-17-13 4', '#f1905850', 2.33);
  });
  oval(c, 102, -105, 6.6, 3.8, peat, -0.13);
  oval(c, 102, -105, 3.6, 2.47, moon, -0.07);
  oval(c, 103, -105, 1.83, 2.18, night);
  line(c, 'M94-113Q104-117 112-111', rim, 2.21);
}
export function elephant(c, x, floor, k, t, walk, up, calf = false) {
  const shade = calf ? '#32243b' : night;
  place(c, x, floor, 0, k, () => {
    const speed = 0.22 + 0.78 * walk;
    oval(c, 4, 0, 119, 6, '#281b3a94');
    leg(c, t, false, false, speed, '#432336');
    leg(c, t, true, false, speed, '#432336');
    const bounce = 3 * cos(t * 2) * speed;
    place(c, 0, bounce, 0.023 * sin(t), 1, () => {
      rump(c, t, up, shade);
      trunk(c, t, up, shade, calf);
    });
    leg(c, t, false, true, speed, shade);
    leg(c, t, true, true, speed, shade);
  });
}
export function dust(c, t, x, y, k, age, low) {
  if (age < 0.01 || age > 3.6) return;
  const lift = min(1, age);
  const n = low ? 13 : 42;
  for (let i = 0; i < n; i++) {
    const v = age - (i / n) * 0.48;
    const a = TAU * i * 0.382;
    const r = (3 + ((i * 11) % 7)) * k;
    if (v < 0 || v > 2.4) continue;
    const p = 1 - v / 2.4;
    const grain = r * p;
    oval(
      c,
      x + k * (103 * cos(a) - 107 * v),
      y - k * lift * (7 + 29 * v * (1 + sin(a * 0.5 + t * 0.1))),
      grain * 1.6,
      grain,
      i % 3 ? '#ffc06a91' : ochre,
    );
  }
}
