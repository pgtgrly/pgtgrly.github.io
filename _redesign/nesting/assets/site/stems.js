/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each scarf has its own plant. The hands repeat the mark in a smaller
// measure as it disappears around the back of the doll.
import { sin, cos, TAU, oval, line, brush, paper } from './paintbox.js';
import {
  deep,
  cherry,
  scarlet,
  chalk,
  gold,
  ilex,
  grass,
  meadow,
  night,
  sky,
  apricot,
  rose,
  lake,
  berry,
  cream,
  daisy,
  twig,
} from './petals.js';
export const scarves = [
  { ground: cherry, lit: scarlet, shade: '#630d1d', petals: cream, lap: cherry },
  { ground: '#116e6a', lit: '#3ead91', shade: '#073439', petals: rose, lap: ilex },
  { ground: '#234e9d', lit: '#3d85ce', shade: '#172857', petals: cream, lap: night },
  { ground: '#c96527', lit: '#ffba33', shade: '#98311d', petals: lake, lap: '#8c2232' },
  { ground: '#852344', lit: '#cf3e54', shade: '#490d2c', petals: berry, lap: '#821732' },
];
function berrySpray(c, p) {
  line(c, 'M-33-10Q0 42 29-13 M-19-12Q0-24 16-14 M6-49L2 3', gold, 4);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    brush(c, 'M2-28Q23-67 60-50Q33-16 2-28Z', meadow, ilex, 2.7);
    line(c, 'M5-28L50-46M19-35L30-47M29-39H39', ilex, 2.6);
    c.restore();
  }
  for (const [x, y, r] of [
    [-24, -1, 22],
    [25, -1, 22],
    [-13, 23, 18],
    [16, 23, 18],
    [1, 44, 16],
    [0, -4, 19],
  ]) {
    oval(c, x, y, r, r, p.petals[1], 0, deep, 3);
    oval(c, x - r * 0.24, y - r * 0.27, r * 0.36, r * 0.24, chalk, -0.57);
    oval(c, x + r * 0.08, y + r * 0.52, 3, 2, deep);
  }
}
function tulip(c, p) {
  const [base, light, glow] = p.petals;
  const petal = 'M0 26Q-27 16-26-20Q-19-45 0-67Q20-48 25-20Q29 7 0 26Z';
  brush(c, petal, light, base, 3);
  brush(c, 'M-60-51Q-24-29-8-12Q24 31 0 36Q-49 19-60-51Z', glow, base, 3);
  brush(c, 'M58-48Q-5-22-11 33Q42 36 58-48Z', glow, base, 3);
  line(c, 'M-6 25Q20 7 41-30 M-22 10L-39-24', chalk, 4);
  oval(c, -2, -26, 6, 21, glow, 0.17);
  line(c, 'M-39 34Q-5 22 30 38L10 41L-1 61L-15 43Z', gold, 4);
}
function cornflower(c, p) {
  for (let i = 0; i < 7; i++) {
    c.rotate(TAU / 7);
    brush(c, 'M0-8Q-34-26-26-65L-13-56L-9-76L3-58L17-69L16-49L32-58Q16-11 0-8Z', p.petals[1], night, 3.5);
    line(c, 'M2-17L-12-41M5-22L6-44M2-24L15-37', p.petals[2], 5);
  }
  daisy(c, 0, 0, 33, -0.4, cream, 6);
}
function bud(c, p, mode) {
  if (mode === 0) daisy(c, 0, 0, 67, 0, p.petals);
  if (mode === 1) berrySpray(c, p);
  if (mode === 2) tulip(c, p);
  if (mode === 3) cornflower(c, p);
  if (mode === 4) {
    for (let j = 0; j < 6; j++) {
      c.rotate(TAU / 6);
      oval(c, 0, -43, 23, 25, p.petals[1], 0, p.petals[0], 4);
      oval(c, 0, -42, 11, 18, p.petals[2], 0.35);
    }
    daisy(c, 0, 0, 37, -0.12, cream, 6);
  }
}
// One reusable paint stamp per botanical motif. No per-doll copy.
const stamps = [];
export function blossom(c, x, y, k, a, i) {
  const mark = (stamps[i] ??= paper(
    170,
    170,
    (q) => {
      q.translate(85, 85);
      bud(q, scarves[i], i);
    },
    1.14,
  ));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.drawImage(mark, -85 * k, -85 * k, 170 * k, 170 * k);
  c.restore();
}
export function parcel(c, k, i, a = 0) {
  c.save();
  c.scale(k, k);
  c.rotate(a);
  const leaf = i === 3 ? sky : grass;
  for (const flip of [-1, 1]) {
    c.save();
    c.scale(flip, 1);
    twig(c, 2, 38, 1.01, 0.51, leaf);
    twig(c, 34, 46, 0.78, 1.09, leaf);
    blossom(c, 105, -33, 0.7, 0.6, (i + 1) % 5);
    for (let j = 0; j < 4; j++) {
      const phi = 1.2 + j * 0.48;
      oval(c, 136 + 29 * Math.sin(phi), 14 + 45 * Math.cos(phi), 5, 8, j % 2 ? gold : apricot, phi);
    }
    c.restore();
  }
  blossom(c, 0, 0, 1.37, 0.38, i);
  c.restore();
}
export function beads(c, y, width, r, a, style) {
  for (let i = -6; i <= 6; i++) {
    const t = i / 6.5;
    const angle = t * 1.38;
    const k = cos(angle) ** 0.62;
    const x = width * sin(angle);
    const h = y + a * (1 - t * t);
    oval(c, x, h, r * k, r, i % 2 ? chalk : gold, 0, deep, 2.3);
    if (Math.abs(i) % 3 === 0) blossom(c, x, h, r * 0.026, k, style);
  }
}
