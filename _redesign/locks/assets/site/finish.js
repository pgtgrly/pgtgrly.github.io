/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a plate is finished. Each is a square of 256 that repeats. In the greys, red is how high a place is and green how bright:
// half is as it was. The number of a finish is its place in this list, from 1 on.
import { random, sin, cos, TAU, PI } from './paintbox.js';

const tone = (up, light = 0.5) => `rgb(${Math.round(up * 255)} ${Math.round(light * 255)} 0)`;
const everywhere = (x, y, r, f) => {
  for (const X of [x - 256, x, x + 256])
    for (const Y of [y - 256, y, y + 256]) if (X > -r && X < 256 + r && Y > -r && Y < 256 + r) f(X, Y);
};

// 1: perlage, small round clouds in rows, each ground with a peg
function pearls(t) {
  const c = t.up,
    P = 32,
    R = 23;
  c.fillStyle = tone(0.4);
  c.fillRect(0, 0, 256, 256);
  for (let j = 8; j >= -1; j--)
    for (let i = 8; i >= -1; i--) {
      const x = i * P + (j % 2 ? P / 2 : 0),
        y = j * P;
      c.save();
      c.beginPath();
      c.arc(x, y, R, 0, 7);
      c.clip();
      // a bow tie of light lies on every one
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * TAU,
          v = Math.pow(Math.abs(cos(a + 0.8)), 2.2);
        c.fillStyle = tone(0.45 + 0.25 * Math.abs(cos(a)), 0.27 + 0.5 * v);
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, R + 1, a, a + TAU / 24 + 0.02);
        c.fill();
      }
      c.lineWidth = 0.9;
      for (let r = 3; r < R; r += 2.6) {
        c.strokeStyle = tone(r % 2 < 1 ? 0.42 : 0.72, 0.5);
        c.globalAlpha = 0.28;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.lineWidth = 1.6;
      c.strokeStyle = tone(0.2, 0.2);
      c.beginPath();
      c.arc(x, y, R, 0, 7);
      c.stroke();
      c.restore();
    }
}
// 2: Geneva waves: broad bands, each one hollow
function waves(t) {
  const c = t.up;
  for (let i = 0; i < 4; i++) {
    const g = c.createLinearGradient(i * 64, 0, i * 64 + 64, 0);
    for (let k = 0; k <= 10; k++) {
      const x = k / 10;
      g.addColorStop(x, tone(0.75 - 0.6 * sin(x * PI), 0.3 + 0.52 * x));
    }
    c.fillStyle = g;
    c.fillRect(i * 64, 0, 65, 256);
  }
  c.lineWidth = 0.7;
  for (let i = -1; i < 5; i++)
    for (let y = -30; y < 290; y += 4) {
      c.strokeStyle = y % 8 ? '#fff' : '#000';
      c.globalAlpha = 0.07;
      c.beginPath();
      c.arc(i * 64 + 32, y + 46, 56, -PI + 0.95, -0.95);
      c.stroke();
    }
  c.globalAlpha = 1;
}
// 3: brushed along its length
function brushed(t) {
  const c = t.up,
    dice = random(5);
  c.fillStyle = tone(0.5);
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    const x = dice() * 256,
      y = Math.floor(dice() * 256) + 0.5,
      l = 30 + dice() * 190,
      v = dice();
    c.strokeStyle = tone(v, 0.32 + 0.36 * dice());
    c.globalAlpha = 0.28;
    c.lineWidth = 0.6 + dice() * 1.1;
    everywhere(x, y, l, (X, Y) => {
      c.beginPath();
      c.moveTo(X, Y);
      c.lineTo(X + l, Y);
      c.stroke();
    });
  }
  c.globalAlpha = 1;
}
// 4: guilloche, barley corns cut by an engine
function barley(t) {
  const c = t.up;
  c.fillStyle = tone(0.7, 0.55);
  c.fillRect(0, 0, 256, 256);
  c.lineWidth = 1.5;
  for (let k = -2; k < 18; k++)
    for (const [phase, up] of [
      [0, 0.1],
      [PI, 0.25],
    ]) {
      c.strokeStyle = tone(up, 0.3);
      c.beginPath();
      for (let x = -4; x <= 260; x += 4) c.lineTo(x, k * 16 + 8 * sin((x / 32) * TAU + phase));
      c.stroke();
    }
}
// 5: cast and filed: rough all over
function cast_(t) {
  const c = t.up,
    dice = random(23);
  c.fillStyle = tone(0.5);
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const r = 1 + dice() ** 3 * 13;
    c.fillStyle = tone(dice(), 0.36 + 0.28 * dice());
    c.globalAlpha = 0.16;
    everywhere(dice() * 256, dice() * 256, r, (X, Y) => {
      c.beginPath();
      c.ellipse(X, Y, r, r * 0.7, r, 0, 7);
      c.fill();
    });
  }
  c.globalAlpha = 1;
}
// 6: scrolls and leaves, chased into the edge of the barrel
function leaves(t) {
  const c = t.up;
  c.fillStyle = tone(0.25, 0.34);
  c.fillRect(0, 0, 256, 256);
  c.lineCap = 'round';
  const curl = (x, y, a, r, way, up, wide) => {
    c.strokeStyle = tone(up, 0.58);
    c.beginPath();
    for (let i = 0; i <= 26; i++) {
      const k = i / 26,
        q = r * (1 - k * 0.86),
        w = a + way * k * 5.4;
      c.lineWidth = wide;
      c.lineTo(x + cos(w) * q, y + sin(w) * q);
    }
    c.stroke();
  };
  for (const dx of [-256, 0, 256])
    for (const [x, y, way] of [
      [64, 64, 1],
      [192, 192, -1],
      [64, 192 + 0, -1],
      [192, 64, 1],
    ]) {
      curl(x + dx, y, way > 0 ? PI : 0, 58, way, 0.8, 8);
      curl(x + dx, y, way > 0 ? PI : 0, 58, way, 1, 3.6);
      for (let k = 0; k < 9; k++) {
        const a = (way > 0 ? PI : 0) + way * k * 0.52,
          q = 60 - k * 3.6,
          X = x + dx + cos(a) * q,
          Y = y + sin(a) * q;
        c.save();
        c.translate(X, Y);
        c.rotate(a + way * 0.9);
        c.fillStyle = tone(0.86, 0.6);
        c.beginPath();
        c.ellipse(9, 0, 13 - k * 0.7, 5.4 - k * 0.3, 0, 0, 7);
        c.fill();
        c.strokeStyle = tone(0.35, 0.3);
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(19 - k, 0);
        c.stroke();
        c.restore();
      }
      c.fillStyle = tone(1, 0.66);
      c.beginPath();
      c.arc(x + dx, y, 6, 0, 7);
      c.fill();
    }
}
export const finishes = [
  { draw: pearls, reach: 1.6, steep: 1.1, hollow: 3 },
  { draw: waves, reach: 2.4, steep: 1.6 },
  { draw: brushed, reach: 1, steep: 1.1 },
  { draw: barley, reach: 1.6, steep: 1.5 },
  { draw: cast_, reach: 2.4, steep: 1.8 },
  { draw: leaves, reach: 3, steep: 1.9 },
];
export const [PEARLS, WAVES, BRUSHED, BARLEY, CAST, LEAVES] = [1, 2, 3, 4, 5, 6];
export const SUNRAY = 9;
export const RAYS = 8;
