/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured game on the phone: a summer sky over the ice, water in the gap, and Fizz up on the ledge with the letters.
import { TAU, rng } from './kit/shape.js';
import { font } from './faces.js';
import { guest } from './words.js';
const { sin, abs } = Math;

const r = rng(77),
  FLAKES = Array.from({ length: 40 }, () => [r(), r(), 0.02 + r() * 0.05]);
// f turns places on the desk into the phone's own pixels: { x, w, h, k, px, py, u }
const sky = (f, t) => {
  const { x, w, h, k } = f,
    g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#8fd3f2');
  g.addColorStop(0.62, '#d3f0fb');
  g.addColorStop(1, '#eefaff');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffffffcc';
  for (const [a, b, c] of [
    [0.16, 0.24, 1.1],
    [0.47, 0.15, 0.8],
    [0.8, 0.27, 1.2],
  ]) {
    const X = (((a + t * 0.006 * c) % 1.2) - 0.1) * w,
      Y = b * h,
      q = c * k * 0.55;
    x.beginPath();
    x.ellipse(X, Y, q * 1.5, q * 0.46, 0, 0, TAU);
    x.ellipse(X - q * 0.5, Y - q * 0.3, q * 0.6, q * 0.5, 0, 0, TAU);
    x.ellipse(X + q * 0.4, Y - q * 0.38, q * 0.75, q * 0.6, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = '#a9dff2';
  x.beginPath();
  x.moveTo(0, h * 0.72);
  for (let i = 0; i <= 12; i++) x.lineTo((i / 12) * w, h * (0.56 + 0.1 * sin(i * 2.4) - 0.05 * (i % 2)));
  x.lineTo(w, h * 0.72);
  x.fill();
};
const water = ({ x, w, h, k, py }, ground, t) => {
  x.fillStyle = '#2f8fc4';
  x.fillRect(0, py(ground - 0.3), w, h);
  x.fillStyle = '#4fb0dd';
  for (let n = 0; n < 3; n++) {
    const y = py(ground - 0.42 - n * 0.5);
    x.beginPath();
    x.moveTo(0, y);
    for (let i = 0; i <= 40; i++)
      x.lineTo((i / 40) * w, y + sin(i * 0.9 + t * (1.6 - n * 0.3) + n * 2) * k * 0.05);
    x.lineTo(w, y + k * 0.12);
    x.lineTo(0, y + k * 0.12);
    x.fill();
  }
};
const floe = ({ x, px, py, u }, a, b, ground) => {
  for (const [colour, deep, round] of [
    ['#8ccbe6', 1.25, 0.4],
    ['#ffffff', 0.55, 0.26],
  ]) {
    x.fillStyle = colour;
    x.beginPath();
    x.roundRect(px(a), py(ground), (b - a) * u, deep * u, round * u);
    x.fill();
  }
};
const penguin = ({ x, k }, X, Y, flap) => {
  const q = k * 0.62,
    blob = (colour, ...o) => {
      x.fillStyle = colour;
      x.beginPath();
      x.ellipse(...o, 0, 0, TAU);
      x.fill();
    };
  x.save();
  x.translate(X, Y);
  blob('#2b62b8', 0, q * 0.55, q * 0.56, q * 0.72);
  blob('#ffffff', 0, q * 0.72, q * 0.38, q * 0.5);
  for (const s of [-1, 1]) blob('#17233f', s * q * 0.17, q * 0.22, q * 0.07, q * 0.07);
  x.fillStyle = '#ffa41c';
  x.beginPath();
  x.moveTo(-q * 0.13, q * 0.34);
  x.lineTo(q * 0.13, q * 0.34);
  x.lineTo(0, q * 0.52);
  x.fill();
  for (const s of [-1, 1]) blob('#ffa41c', s * q * 0.22, q * 1.24, q * 0.2, q * 0.09);
  x.strokeStyle = '#2b62b8';
  x.lineWidth = q * 0.2;
  x.lineCap = 'round';
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(s * q * 0.5, q * 0.45);
    x.lineTo(s * q * 0.78, q * (0.85 - flap * s));
    x.stroke();
  }
  x.restore();
};
const tile = ({ x, px, py, u }, t, size) => {
  const a = size * u * 0.94,
    gold = !t.i,
    g = x.createLinearGradient(0, -a / 2, 0, a / 2);
  x.save();
  x.translate(px(t.x), py(t.y) + a * 0.5);
  x.rotate(t.turn);
  x.fillStyle = gold ? '#d18a12' : '#b9c9da';
  x.beginPath();
  x.roundRect(-a / 2, -a / 2 + a * 0.08, a, a, a * 0.2);
  x.fill();
  g.addColorStop(0, gold ? '#ffd968' : '#ffffff');
  g.addColorStop(1, gold ? '#ffc02e' : '#eef4fa');
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(-a / 2, -a / 2, a, a * 0.97, a * 0.2);
  x.fill();
  x.fillStyle = '#14234a';
  x.font = font(a * 0.74, 700);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(t.letter, 0, a * 0.02);
  x.restore();
};
const snow = ({ x, w, h, k }, t) => {
  x.fillStyle = '#ffffffcc';
  for (const [a, b, c] of FLAKES) {
    x.beginPath();
    x.arc(((a + sin(t * 0.5 + b * 9) * 0.02) % 1) * w, ((b + t * (0.03 + c)) % 1) * h, c * k * 0.9, 0, TAU);
    x.fill();
  }
};
export const paintGame = (f, { set, ground, edge, from, to, t, walker, flash }) => {
  sky(f, t);
  water(f, ground, t);
  floe(f, from - 1, set.left - 0.06, ground);
  floe(f, edge + 0.06, to + 1, ground);
  const { x, w, h, k } = f;
  x.fillStyle = '#ffffff';
  x.beginPath();
  x.roundRect(0, -k * 0.2, w, k * 0.62, k * 0.16);
  x.fill();
  const hurry = !!set.next();
  if (guest === 'fizz')
    penguin(
      f,
      f.px(walker),
      k * 0.3 + abs(sin(t * 9)) * k * (hurry ? 0.04 : 0.008),
      hurry ? sin(t * 20) * 0.5 : 0,
    );
  for (const a of set.list) tile(f, a, set.size);
  if (flash > 0) {
    x.fillStyle = `rgba(255,255,255,${flash * 0.45})`;
    x.fillRect(0, 0, w, h);
  }
  snow(f, t);
};
