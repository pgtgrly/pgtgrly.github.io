/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A preserving jar, a lid with holes in it, an old stump, and what the toys in the jar need: letters, arches, a ring of dew.
// 0, 0 is the middle of the jar's floor, y up is below zero. The room inside is ROOM.
import { random, sin, cos, PI, TAU, mix, wash, oval } from '../paintbox.js';
import { grass, blade, fern, inks } from './leaves.js';
import { font } from '../faces.js';

export const ROOM = { w: 196, h: 172, y: -92 }, // of the toys, and where its middle is
  TOP = 194;
const W = 110,
  H = TOP + 8;

function shape(c, k = 1) {
  const w = W * k,
    top = -H;
  c.beginPath();
  c.moveTo(-w + 14, 2);
  c.quadraticCurveTo(-w, 0, -w, -18);
  c.lineTo(-w, top + 44);
  c.bezierCurveTo(-w, top + 20, -w * 0.74, top + 18, -w * 0.72, top + 2);
  c.lineTo(w * 0.72, top + 2);
  c.bezierCurveTo(w * 0.74, top + 18, w, top + 20, w, top + 44);
  c.lineTo(w, -18);
  c.quadraticCurveTo(w, 0, w - 14, 2);
  c.closePath();
}
export function back(c) {
  shape(c);
  // night behind the glass, so that whatever shines in it is seen
  c.fillStyle = wash(c, 0, -H, 0, 0, '#16305a99', '#0e1f45e6', '#122a4aee');
  c.fill();
  c.fillStyle = wash(c, -W, 0, W, 0, '#a9d8dc66', '#6fa9b600', '#6fa9b600', '#a9d8dc55');
  c.fill();
  oval(c, 0, -4, W * 0.9, 9, '#8fd0cf55');
}
export function front(c) {
  c.save();
  shape(c);
  c.clip();
  // thick glass is bright where one looks along it
  for (const s of [-1, 1]) {
    c.strokeStyle = wash(c, s * W, 0, s * (W - 17), 0, '#e9fff7cc', '#bfeee933', '#bfeee900');
    c.lineWidth = 34;
    c.beginPath();
    c.moveTo(s * W, 0);
    c.lineTo(s * W, -H + 40);
    c.stroke();
  }
  // two long gleams
  c.fillStyle = wash(c, 0, -H, 0, 0, '#ffffffaa', '#ffffff33', '#ffffff66');
  c.beginPath();
  c.moveTo(-W + 16, -H + 62);
  c.bezierCurveTo(-W + 26, -H * 0.66, -W + 25, -H * 0.4, -W + 17, -34);
  c.bezierCurveTo(-W + 38, -H * 0.36, -W + 38, -H * 0.68, -W + 16, -H + 62);
  c.fill();
  c.fillStyle = '#ffffff3d';
  c.beginPath();
  c.moveTo(W - 26, -H + 78);
  c.bezierCurveTo(W - 19, -H * 0.6, W - 19, -H * 0.4, W - 25, -52);
  c.bezierCurveTo(W - 14, -H * 0.4, W - 13, -H * 0.62, W - 26, -H + 78);
  c.fill();
  c.restore();
  c.strokeStyle = '#dcfff4cc';
  c.lineWidth = 2.4;
  shape(c, 0.99);
  c.stroke();
  // the rim with its thread
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = ['#f0fffacc', '#9fd9d299', '#e6fff899'][i];
    c.lineWidth = [3.2, 2.2, 2][i];
    c.beginPath();
    c.ellipse(0, -H + 3 + i * 7, W * 0.72, 5, 0, 0, PI);
    c.stroke();
  }
  // damp has settled on it
  const r = random(5);
  for (let i = 0; i < 46; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * mix(W * 0.5, W * 0.95, r()),
      y = mix(-H + 50, -8, r()),
      k = mix(0.7, 2.4, r() ** 2);
    oval(c, x, y, k, k * 1.1, '#e9fff944');
    oval(c, x - k * 0.3, y - k * 0.3, k * 0.35, k * 0.35, '#ffffffbb');
  }
}
export function lid(c) {
  // seen a little from above. 0, 0 is its left edge, where he holds it
  const w = W * 0.78;
  c.translate(w, 0);
  c.fillStyle = wash(c, -w, 0, w, 0, '#c98f3e', '#f3cf7a', '#b9772e', '#8a5426');
  c.beginPath();
  c.ellipse(0, 0, w, 9, 0, 0, PI);
  c.lineTo(-w, -15);
  c.ellipse(0, -15, w, 9, 0, PI, TAU);
  c.fill();
  oval(c, 0, -15, w, 9, '#d9a24e');
  oval(c, -6, -16, w * 0.84, 6.4, '#f0c873');
  for (let i = 0; i < 9; i++)
    oval(c, cos((i / 9) * TAU) * w * 0.52, -15.4 + sin((i / 9) * TAU) * 3.8, 3.4, 1.5, '#4d2f2a');
  c.strokeStyle = '#8a5426';
  c.lineWidth = 1.4;
  for (let i = -12; i <= 12; i++) {
    const a = PI / 2 + i * 0.125;
    c.beginPath();
    c.moveTo(cos(a) * w, sin(a) * 9 - 13);
    c.lineTo(cos(a) * w, sin(a) * 9 - 1);
    c.stroke();
  }
}

export function stump(c, w, h) {
  const r = random(14),
    y0 = 30;
  c.beginPath();
  c.moveTo(w * 0.09, y0);
  c.bezierCurveTo(w * 0.12, h * 0.5, w * 0.08, h * 0.8, -4, h);
  c.lineTo(w + 4, h);
  c.bezierCurveTo(w * 0.93, h * 0.8, w * 0.89, h * 0.5, w * 0.91, y0);
  c.closePath();
  c.fillStyle = wash(c, 0, 0, w, 0, '#8a6a52', '#7a5a4a', '#4c3444');
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 170; i++) {
    const x = w * mix(0.02, 0.98, r());
    c.strokeStyle = ['#47303c', '#a98362', '#5f6a44'][i % 3];
    c.globalAlpha = 0.6;
    c.lineWidth = mix(1, 3.4, r());
    c.beginPath();
    const y = mix(y0, h, r());
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (x / w - 0.5) * 10, y + 24, x + (x / w - 0.5) * 34, y + mix(30, 74, r()));
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  // the cut: rings, a crack, and moss creeping in
  oval(c, w / 2, y0, w * 0.415, 26, '#5c4038');
  oval(c, w / 2, y0 - 2, w * 0.405, 24, wash(c, w * 0.1, 0, w * 0.9, 0, '#e0b67e', '#c9935e', '#9a6a4e'));
  c.strokeStyle = '#8a5a44';
  for (let i = 1; i < 9; i++) {
    c.globalAlpha = 0.55;
    c.lineWidth = 1 + (i % 3) * 0.5;
    c.beginPath();
    c.ellipse(w * 0.49 + i, y0 - 2, w * 0.4 * (i / 9), 23 * (i / 9), 0, 0, TAU);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = '#4b2f34';
  c.beginPath();
  c.moveTo(w * 0.5, y0 - 2);
  c.lineTo(w * 0.74, y0 + 14);
  c.lineTo(w * 0.72, y0 + 17);
  c.fill();
  for (let i = 0; i < 420; i++) {
    const s = r() < 0.5 ? -1 : 1,
      a = PI / 2 + s * mix(0.35, 1.5, r() ** 0.7),
      x = w / 2 + cos(a) * w * 0.41 + (r() - 0.5) * 14,
      y = y0 + sin(a) * 25 + r() ** 2 * 60 - 6;
    c.strokeStyle = inks([2, 0, 3][i % 3])[1 + (i % 2)];
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (r() - 0.5) * 6, y - mix(4, 11, r()));
    c.stroke();
  }
  // shelves of fungus, and what grows at its foot
  for (const [x, y, k] of [
    [0.2, 78, 1],
    [0.27, 98, 0.8],
    [0.16, 116, 1.15],
    [0.83, 92, 0.9],
  ]) {
    // prettier-ignore
    c.beginPath();
    c.ellipse(w * x, y, 25 * k, 9 * k, 0.05, PI, TAU);
    c.ellipse(w * x, y, 25 * k, 5 * k, 0.05, 0, PI);
    c.fillStyle = wash(c, 0, y - 9 * k, 0, y + 5 * k, '#ffdba0', '#e8955a', '#b05a4a');
    c.fill();
    oval(c, w * x, y + 1.6 * k, 23 * k, 3.4 * k, '#fff0d0');
  }
  for (const [x, s] of [
    [0.04, 1],
    [0.97, -1],
  ]) {
    // prettier-ignore
    c.save();
    c.translate(w * x, h);
    c.scale(s, 1);
    grass(c, 92, { ink: inks(2), seed: 9, many: 11 });
    c.rotate(-1);
    fern(c, 120, { ink: inks(3), pairs: 13 });
    c.restore();
  }
  // it goes on in bark (wood.js)
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = wash(c, 0, h - 60, 0, h, 'rgba(0,0,0,0)', '#000');
  c.fillRect(-9, h - 60, w + 18, 70);
  c.globalCompositeOperation = 'source-over';
}

/* ---- for the toys ---- */
// a letter as the light would have it: white, with a soft edge
export function letter(c, text, high) {
  c.font = font(high, 800);
  c.textAlign = 'center';
  const m = c.measureText(text),
    wide = m.width / (high * 0.9),
    k = wide > 1 ? 1 / wide : 1;
  c.scale(k, k);
  c.fillStyle = wash(c, 0, -high * 0.4, 0, high * 0.4, '#f7ffd0', '#d6f36a');
  c.fillText(text, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}
// two blades of grass that lean over to each other, with a sign of pale wood
export function arch(c, text) {
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * 36, 24);
    c.rotate(-PI / 2 - s * 0.05);
    blade(c, 62, 9, { ink: inks(2), seed: 3, bow: -s * 0.34, veins: 3 });
    c.restore();
  }
  c.beginPath();
  c.roundRect(-25, -19, 50, 27, 6);
  c.fillStyle = wash(c, 0, -19, 0, 8, '#ffe3a8', '#c98f55');
  c.fill();
  c.fillStyle = '#4a2438';
  c.font = font(20, 800);
  c.textAlign = 'center';
  c.fillText(text, 0, 2);
}
// drops of dew on a ring of spider's thread
export function dew(c) {
  c.strokeStyle = '#dff5ff77';
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(0, 0, 90, 0, TAU);
  c.stroke();
  const r = random(8);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU + r() * 0.04,
      k = mix(1.5, 4.4, r() ** 1.6);
    oval(c, cos(a) * 90, sin(a) * 90, k, k, '#8fd6d2');
    oval(c, cos(a) * 90 - k * 0.3, sin(a) * 90 - k * 0.3, k * 0.4, k * 0.4, '#ffffff');
  }
}
export function hoop(c) {
  // the blade of grass that catches the light, bent like the ring
  c.strokeStyle = '#4f9a3c';
  c.lineWidth = 10;
  c.beginPath();
  c.arc(-90, 0, 90, -0.36, 0.36);
  c.stroke();
  c.strokeStyle = '#c9ef7a';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(-90, 0, 88, -0.34, 0.34);
  c.stroke();
}
export function bead(c) {
  oval(c, 0, 0, 11, 11, '#6fc4cf');
  oval(c, 0, 3, 8.6, 6, '#c9fff0');
  oval(c, -3.6, -4, 3, 2.4, '#ffffff', -0.6);
}
// a beetle with a lantern, half way through the long word: whoever drops the letters
export function guest(c) {
  oval(c, 0, 9, 11, 15, '#e6ff7a');
  oval(c, 0, -3, 13, 13, '#4a3038');
  oval(c, -6, -2, 6, 12, '#7a4a44', 0.2);
  oval(c, 6, -2, 6, 12, '#6a3f40', -0.2);
  oval(c, 0, -15, 9, 7, '#e8755a');
  oval(c, -4, -18, 2.4, 2.8, '#fff6d8');
  oval(c, 4, -18, 2.4, 2.8, '#fff6d8');
  c.strokeStyle = '#4a3038';
  c.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 3, -21);
    c.quadraticCurveTo(s * 6, -31, s * 13, -31);
    c.stroke();
  }
}
