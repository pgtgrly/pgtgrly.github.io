/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand held against the wall and blown round with red earth. No two are the same: long or short, wide or closed, left or right.
import { curve } from '../hand/sheet.js';

const { PI, sin, cos } = Math;
// the fingers from the little one to the first: where each begins on the palm, how long, how thick, which way
const FINGERS = [
  [-0.21, 0.1, 0.36, 0.062, 0.3],
  [-0.085, 0.17, 0.47, 0.07, 0.09],
  [0.05, 0.185, 0.51, 0.073, -0.05],
  [0.18, 0.14, 0.45, 0.071, -0.19],
];
const PALM = [
  [-0.27, 0.12],
  [-0.12, 0.22],
  [0.08, 0.235],
  [0.235, 0.16],
  [0.265, -0.06],
  [0.2, -0.27],
  [0.15, -0.45],
  [-0.12, -0.45],
  [-0.18, -0.28],
  [-0.27, -0.08],
];
export function someHand(r, more = {}) {
  return {
    size: 0.15 * (0.78 + r() * 0.4),
    turn: (r() - 0.5) * 0.9,
    left: r() < 0.7,
    wide: 0.5 + r() * 0.9,
    long: 0.9 + r() * 0.2,
    bend: Array.from({ length: 5 }, () => (r() - 0.5) * 0.16),
    arm: r() < 0.25 ? 0.5 + r() * 0.5 : 0,
    ...more,
  };
}
// the parts of a hand as outlines round x, y
export function outlines({ x, y, size, turn, left, wide = 1, long = 1, bend = [0, 0, 0, 0, 0], arm = 0 }) {
  const [s, c, m] = [sin(turn), cos(turn), left ? -1 : 1];
  const put = ([a, b]) => [x + (a * m * c - b * s) * size, y + (a * m * s + b * c) * size];
  const finger = (fx, fy, length, thick, lean, b) => {
    const [front, back] = [[], []];
    let [px, py, a] = [fx, fy, lean];
    const N = 7;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const t = thick * (1 - 0.24 * u + 0.05 * sin(u * 9)) * (i === 0 ? 1.1 : 1);
      front.push([px - cos(a) * t, py - sin(a) * t]);
      back.push([px + cos(a) * t, py + sin(a) * t]);
      px += (-sin(a) * length) / N;
      py += (cos(a) * length) / N;
      a += (b * 1.6) / N;
    }
    const t = thick * 0.78;
    const cap = Array.from({ length: 7 }, (_, i) => {
      const q = PI - (i / 6) * PI;
      return [px + (cos(q) * cos(a) - sin(q) * sin(a)) * t, py + (cos(q) * sin(a) + sin(q) * cos(a)) * t];
    });
    return [...front, ...cap, ...back.reverse()].map(put);
  };
  const parts = [curve(PALM, 5, true).map(put)];
  FINGERS.forEach(([fx, fy, l, t, lean], i) =>
    parts.push(finger(fx, fy, l * long, t, lean * wide * 1.25, bend[i])),
  );
  parts.push(finger(0.17, -0.2, 0.44 * long, 0.085, -0.72 - 0.2 * wide, bend[4] + 0.3)); // the thumb
  if (arm)
    parts.push(
      [
        [-0.13, -0.4],
        [0.14, -0.4],
        [0.17, -0.45 - arm],
        [-0.17, -0.45 - arm],
      ].map(put),
    );
  return parts;
}
// one puff of paint out of the mouth
export function puff(sheet, x, y, far, much) {
  const [px, py] = sheet.px(x, y);
  const R = far * sheet.k;
  const g = sheet.x.createRadialGradient(px, py, 0, px, py, R);
  g.addColorStop(0, `rgba(255,255,255,${much})`);
  g.addColorStop(0.5, `rgba(255,255,255,${much * 0.62})`);
  g.addColorStop(0.8, `rgba(255,255,255,${much * 0.16})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  sheet.x.globalAlpha = 1;
  sheet.x.fillStyle = g;
  sheet.x.fillRect(px - R, py - R, R * 2, R * 2);
  sheet.x.fillStyle = '#fff';
}
// a mouthful of paint round one hand. much: how strong
export function blown(sheet, hand, much = 0.8) {
  const { r } = sheet;
  const { size: s } = hand;
  // it was blown in several puffs, from a little to one side
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28;
    puff(
      sheet,
      hand.x + cos(a) * s * 0.34,
      hand.y + s * (0.12 + sin(a) * 0.38),
      s * (0.62 + r() * 0.34),
      much * (0.22 + r() * 0.16),
    );
  }
  for (let i = 0; i < 260; i++) {
    const a = r() * 6.28;
    const d = s * (0.5 + r() * r() * 0.95);
    sheet.dot(
      hand.x + cos(a) * d,
      hand.y + 0.08 * s + sin(a) * d * 1.1,
      0.0008 + r() * 0.0014,
      much * (0.3 + r() * 0.5),
    );
  }
  bare(sheet, hand);
}
export function bare(sheet, hand) {
  for (const part of outlines(hand)) sheet.clear(part, 0, 0.0016);
}
