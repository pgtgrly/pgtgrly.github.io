/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ice where the next app is being made: ridges cut from card, and the floe printed on the page under them.
import { TAU, rng } from './kit/shape.js';
import { star } from './paper.js';

// a broken edge. h says how high it is at x
const ridge = (x0, x1, h, seed) => {
  const r = rng(seed),
    top = [];
  for (let x = x1; x > x0; x -= 0.7 + r() * 0.9)
    top.push([x, h(x) * (0.75 + r() * 0.35)], [x - 0.25 - r() * 0.3, h(x) * (0.62 + r() * 0.2)]);
  return [[x0, 0], [x1, 0], ...top, [x0, h(x0) * 0.5]];
};

// back, mid, front: where the three folds stand. low(i): how far fold i has gone into its slit
export function snow(p, { wide, back, mid, front }, low) {
  const side = (x) => Math.max(0, Math.abs(x) - 2.4) / (wide - 2.4),
    fold = (z, high, art, al = 80) => {
      const v = p.v(z, al, art);
      v.high = high;
      return v;
    };
  const a = fold(back, 4, [
      [ridge(-wide, wide, (x) => 0.9 + side(x) * 2.2, 3), '#6aa9d6', {}],
      [ridge(-wide + 0.6, wide - 0.4, (x) => 0.7 + side(x) * 1.5, 6), '#8fcdec', { z: 0.2 }],
    ]),
    b = fold(mid, 2.6, [
      [ridge(-wide, wide, (x) => 0.6 + side(x) * 1.1, 11), '#b6e1f6', {}],
      [ridge(-wide + 0.3, wide, (x) => 0.4 + side(x) * 0.7, 15), '#e2f5fd', { z: 0.2 }],
    ]),
    c = fold(
      front,
      1.2,
      [[ridge(-wide + 0.1, wide - 0.1, (x) => (Math.abs(x) > wide * 0.72 ? 0.6 : 0.24), 21), '#ffffff', {}]],
      87,
    );
  [a, b, c].forEach((v, i) => (v.sink = () => low(i)));
  return b;
}

const path = (x, points) => {
  x.beginPath();
  points.forEach((a, i) => x[i ? 'lineTo' : 'moveTo'](...a));
  x.fill();
};
// the night behind it all: rings of light around the bomb, stars, and here and there a flower
export function sky(x, p, { PW, PH }, { bomb, end }) {
  x.fillStyle = '#10151e';
  x.fillRect(-PW, -PH, 2 * PW, 2 * PH);
  const q = rng(9);
  x.save();
  x.translate(0, p.Z0 + bomb * p.S);
  x.scale(p.S, p.S);
  for (const [R, c] of [
    [9.6, '#151c28'],
    [7.8, '#1b2433'],
    [6, '#222d3f'],
  ]) {
    x.fillStyle = c;
    path(x, star(0, 0, R, R * 0.8, 24));
  }
  x.restore();
  for (let i = 0; i < 170; i++) {
    const a = q(),
      s = 0.02 + a * a * 0.07,
      X = (q() * 2 - 1) * PW,
      Y = -PH + q() * (PH + p.Z0 + end * p.S);
    x.fillStyle = i % 9 ? '#5b6a80' : ['#c0f79e', '#ffd465', '#ff5a1f'][i % 3];
    x.beginPath();
    if (i % 9) x.arc(X, Y, s, 0, 7);
    else
      for (let k = 0; k < 6; k++) {
        x.save();
        x.translate(X, Y);
        x.rotate((k * TAU) / 6);
        x.rect(-0.02, 0, 0.04, 0.13);
        x.restore();
      }
    x.fill();
  }
}
export function floe(x, p, { wide, back, front }) {
  x.save();
  x.translate(0, p.Z0);
  x.scale(p.S, p.S);
  for (const [grow, c] of [
    [0.3, '#4d86ad'],
    [0, '#a7d6ee'],
  ]) {
    const g = rng(6),
      P = [];
    for (let i = 0; i <= 14; i++) {
      const u = -1 + i / 7;
      P.push([u * (wide + grow), front + 0.45 + grow + Math.abs(u) * 0.25 + (g() - 0.5) * 0.4]);
    }
    for (let i = 14; i >= 0; i--) {
      const u = -1 + i / 7;
      P.push([u * (wide + grow), back - 0.3 - grow + Math.abs(u) * 1.2]);
    }
    x.fillStyle = c;
    path(x, P);
  }
  x.restore();
}
