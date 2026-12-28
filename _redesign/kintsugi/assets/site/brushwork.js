/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The underglaze is painted on the wheel. Each flower turns a few degrees
// at a time and each brush starts with a different load of cobalt.
import { place, oval, brush, TAU, PI, cos, sin, line, wash } from './paintbox.js';
export const milk = '#fff6df',
  cobalt = '#164074',
  dark = '#091f46',
  fog = '#91afba',
  red = '#ae3823',
  gold = '#e6ac47';
export function ring(c, r, ink, width = 1) {
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}
export function pool(c, r, ink) {
  c.fillStyle = ink;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
}
export function turn(c, n, r, angle, fn) {
  for (let i = 0; i < n; i++) {
    const a = angle + (i * TAU) / n;
    place(c, r * sin(a), -r * cos(a), a, 1, () => fn(i, a));
  }
}
export function chrysanthemum(c, r, tint = milk, edge = dark) {
  for (let j = 0; j < 3; j++) {
    const n = [21, 16, 11][j];
    turn(c, n, 0, j * 0.17, () => {
      const k = 1 - j * 0.232;
      c.save();
      c.scale(k * (1 + j * 0.21), k * (0.93 + 0.18 * r()));
      const grad = wash(c, 0, -105, 0, -15, tint, j === 2 ? milk : '#b0c5c4', edge);
      brush(c, 'M0 -11C-10 -43 -27 -95 -6 -101Q5 -108 10 -95C25 -60 4 -45 0 -11Z', grad, edge, 2.45);
      line(c, 'M-4 -92Q-6 -61 -1 -34', tint === gold ? milk : edge, 1.6);
      c.restore();
    });
  }
  pool(c, 22, edge);
  pool(c, 18, gold);
  turn(c, 11, 14, 0, () => oval(c, 0, 0, 2.2, 3, edge));
  pool(c, 8, edge);
  pool(c, 4, milk);
}
export function blossom(c, tint = milk, edge = cobalt) {
  turn(c, 5, 0, 0, () => {
    brush(c, 'M-2 0Q-46 -45 -24 -61Q-12 -71 -4 -56Q3 -75 19 -64Q39 -41 4 2Z', tint, edge, 3);
    line(c, 'M0 -10Q-13 -27 -17 -46M2 -14L6 -39M4 -16Q16 -30 16 -38', edge, 1.5);
  });
  pool(c, 12, edge);
  pool(c, 8, gold);
  turn(c, 9, 14, 0, () => oval(c, 0, -1, 2.2, 2.5, gold));
}
export function willow(c, ink = cobalt) {
  brush(c, 'M0 0C-51 -67 -5 -104 31 -138C19 -111 52 -52 0 0Z', ink, dark, 1.7);
  line(c, 'M-2 3Q0 -76 31 -138M-10 -48L0 -22L18 -51M-10 -74L2 -45L26 -83M-2 -101L9 -78L21 -103', milk, 1.85);
}
export function sprig(c, r) {
  line(c, 'M-111 52Q-49 -7 12 11C64 25 109 4 94 -26Q77 -55 53 -27Q43 -4 66 -8', dark, 4);
  line(c, 'M-49 12Q-3 -7 -4 -35Q-16 -71 -44 -52Q-67 -24 -38 -18Q-14 -17 -25 -42', cobalt, 3);
  for (let i = 0; i < 4; i++) {
    const x = -69 + 41 * i,
      y = 10 + 5 * r();
    const a = PI * (i % 2 === 0 ? 0.78 : 0.14) + 0.21 * r();
    place(c, x, y, a, 0.48 + 0.29 * r(), () => willow(c, i % 2 ? cobalt : '#3e6792'));
  }
  place(c, 12, 12, -0.17, 0.46, () => blossom(c, milk, dark));
  place(c, -84, -28, 1.3, 0.32, () => blossom(c, gold, dark));
}
export function waves(c, n, r, ink) {
  turn(c, n, r, 0, () => {
    const k = (r * PI) / n;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(0, 0, k * (1 - i * 0.185), PI, TAU);
      c.strokeStyle = ink;
      c.lineWidth = 1.55;
      c.stroke();
    }
  });
}
