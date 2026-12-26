/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The metal things: eight cans, a roller, a lamp.
import { TAU } from './gl.js';
import { x, o, cell, grad, tube } from './press.js';

export const PAINTS = [
  // name, colour, 0 plain, 1 chrome, .5 fluorescent
  ['Red', '#e62a1c', 0],
  ['Yellow', '#ffc814', 0],
  ['Turquoise', '#16b8b0', 0],
  ['Blue', '#1a49c8', 0],
  ['White', '#f7f3e8', 0],
  ['Black', '#121216', 0],
  ['Chrome', '#c6c7ca', 1],
  ['Glow pink', '#ff2f86', 0.5],
];
function can(c, k) {
  return (w, h) => {
    const a = 12,
      b = w - 12,
      m = w / 2,
      r = b - a,
      body = () => {
        x.beginPath();
        x.moveTo(a, 104);
        x.lineTo(a, h - 18);
        x.ellipse(m, h - 18, r / 2, 9, 0, Math.PI, 0, true);
        x.lineTo(b, 104);
        x.ellipse(m, 104, r / 2, 8, 0, 0, Math.PI, true);
        x.closePath();
      };
    // the tin, its paper, and a stripe of what is inside
    body();
    x.fillStyle = '#e9e6df';
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = c;
    x.fillRect(0, 150, w, h - 210);
    x.beginPath();
    x.moveTo(0, 150);
    for (let i = 0; i <= 12; i++) x.lineTo((i / 12) * w, 150 + (i % 2 ? 22 : 2) + o() * 16);
    x.lineTo(w, 190);
    x.lineTo(w, 220);
    x.lineTo(0, 220);
    x.fill();
    x.fillStyle = '#17161c';
    x.fillRect(0, h - 74, w, 7);
    x.strokeStyle = 'rgba(255,255,255,.92)';
    x.lineWidth = 7;
    x.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const t = (i * Math.PI) / 3 + 0.2;
      x.beginPath();
      x.moveTo(m - Math.cos(t) * 20, 262 - Math.sin(t) * 20);
      x.lineTo(m + Math.cos(t) * 20, 262 + Math.sin(t) * 20);
      x.stroke();
    }
    x.fillStyle = k === 1 ? 'rgba(255,255,255,.4)' : c;
    for (let i = 0; i < 4; i++) {
      const u = 18 + o() * (w - 36),
        l = 30 + o() * 80;
      x.beginPath();
      x.roundRect(u, 96, 5 + o() * 4, l, 4);
      x.fill();
    }
    x.fillStyle = tube(a, b);
    x.fillRect(0, 0, w, h);
    x.restore();
    x.fillStyle = grad(a, 0, b, 0, [
      [0, '#4e4f52'],
      [0.3, '#fff'],
      [0.42, '#b9babd'],
      [0.8, '#6b6c70'],
      [1, '#8a8b8f'],
    ]);
    x.beginPath();
    x.ellipse(m, 104, r / 2 + 2, 9, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(a + 3, 102);
    x.bezierCurveTo(a + 6, 72, m - 26, 72, m - 24, 60);
    x.lineTo(m + 24, 60);
    x.bezierCurveTo(m + 26, 72, b - 6, 72, b - 3, 102);
    x.ellipse(m, 102, r / 2 - 3, 7, 0, 0, Math.PI);
    x.fill();
    x.beginPath();
    x.ellipse(m, 60, 25, 6, 0, 0, TAU);
    x.fill();
    // the cap, stained with it
    x.fillStyle = '#efece4';
    x.beginPath();
    x.roundRect(m - 15, 22, 30, 38, 6);
    x.fill();
    x.fillStyle = c;
    x.globalAlpha = 0.85;
    x.beginPath();
    x.ellipse(m + 1, 36, 9, 8, 0, 0, TAU);
    x.fill();
    x.globalAlpha = 1;
    x.fillStyle = '#222';
    x.beginPath();
    x.arc(m + 1, 35, 2.6, 0, TAU);
    x.fill();
    x.save();
    x.beginPath();
    x.roundRect(m - 15, 22, 30, 38, 6);
    x.clip();
    x.fillStyle = tube(m - 15, m + 15, 0.8);
    x.fillRect(0, 0, w, 80);
    x.restore();
  };
}
export function tins() {
  PAINTS.forEach((p, i) => cell('can' + i, i * 132, 0, 128, 400, can(p[1], p[2])));
  // a roller seen from behind the hand: the sleeve is a separate cell because it takes the colour of the paint
  cell('frame', 1070, 0, 300, 400, (w, h) => {
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const wire = (a, c) => {
      x.strokeStyle = c;
      x.lineWidth = a;
      x.beginPath();
      x.moveTo(24, 48);
      x.lineTo(24, 100);
      x.quadraticCurveTo(24, 118, 44, 124);
      x.lineTo(130, 146);
      x.quadraticCurveTo(150, 152, 150, 176);
      x.lineTo(150, 226);
      x.stroke();
    };
    wire(13, '#55585c');
    wire(7, '#c9ccd0');
    x.fillStyle = '#a5271c';
    x.beginPath();
    x.roundRect(131, 214, 38, 170, 15);
    x.fill();
    x.fillStyle = tube(131, 169, 0.9);
    x.beginPath();
    x.roundRect(131, 214, 38, 170, 15);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,.28)';
    for (let i = 0; i < 5; i++) x.fillRect(131, 262 + i * 18, 38, 5);
  });
  cell('sleeve', 1380, 0, 300, 90, (w, h) => {
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(6, 8, w - 12, h - 18, 13);
    x.fill();
    x.save();
    x.beginPath();
    x.roundRect(6, 8, w - 12, h - 18, 13);
    x.clip();
    x.fillStyle = grad(0, 8, 0, h - 10, [
      [0, 'rgba(0,0,0,.25)'],
      [0.25, 'rgba(255,255,255,.3)'],
      [0.5, 'rgba(0,0,0,.05)'],
      [1, 'rgba(0,0,0,.62)'],
    ]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = o() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)';
      x.fillRect(o() * w, 6 + o() * (h - 14), 2 + o() * 3, 2);
    }
    x.restore();
  });
  cell('lamp', 1380, 100, 300, 300, (w, h) => {
    const m = 150;
    x.lineCap = 'round';
    for (const [a, c] of [
      [15, '#17191b'],
      [9, '#4a4f52'],
      [3, '#8d9498'],
    ]) {
      x.strokeStyle = c;
      x.lineWidth = a;
      x.beginPath();
      x.moveTo(m, 0);
      x.lineTo(m, 96);
      x.stroke();
    }
    x.fillStyle = grad(40, 0, 260, 0, [
      [0, '#0c1713'],
      [0.25, '#3f6354'],
      [0.36, '#9fc4b2'],
      [0.5, '#2c4a3e'],
      [1, '#0a1410'],
    ]);
    x.beginPath();
    x.moveTo(m - 24, 84);
    x.lineTo(m + 24, 84);
    x.bezierCurveTo(m + 34, 130, m + 112, 140, m + 118, 194);
    x.lineTo(m - 118, 194);
    x.bezierCurveTo(m - 112, 140, m - 34, 130, m - 24, 84);
    x.fill();
    x.fillStyle = '#0a100e';
    x.beginPath();
    x.ellipse(m, 194, 118, 17, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#d9d2bd';
    x.beginPath();
    x.ellipse(m, 192, 108, 12, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#fff6df';
    x.beginPath();
    x.ellipse(m, 206, 26, 23, 0, 0, TAU);
    x.fill();
  });
}
