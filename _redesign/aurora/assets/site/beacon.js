/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One arm of the rotary lens scans the sea. The beam foreshortens
// and blooms into the viewer's eyes on the near half of every turn.
import { line, oval, wash, bloom, sin, cos, abs, clip, paper } from './paintbox.js';
import { mist, aqua, navy } from './ice.js';
import { basalt, shoal } from './basalt.js';
import { tower, outpost } from './lightkeeper.js';

const x = -96,
  y = -465;
function stake(c, p, q, h) {
  c.save();
  c.translate(p, q);
  c.scale(h, h);
  c.fillStyle = '#101e37';
  c.fillRect(-3, -84, 6, 91);
  line(c, 'M-3 -80L-3 4', aqua, 1);
  line(c, 'M-17 -81H18', navy, 6);
  line(c, 'M-17 -85H18', mist, 4);
  c.fillStyle = '#ffd797';
  c.fillRect(-5, -81, 10, 7);
  oval(c, 0, -77, 46, 45, bloom(c, 0, -77, 45, '#ffbd67d7', '#ff8c2e55', '#ff5d1800'));
  c.restore();
}
function point(c) {
  c.save();
  c.translate(507, 608);
  basalt(c);
  line(c, 'M-366 -103Q-302 -70 -249 -152Q5 -30 287 -143Q339 -111 372 -110', navy, 3);
  stake(c, -365, -32, 0.94);
  stake(c, -249, -78, 1.05);
  stake(c, 287, -64, 1.12);
  stake(c, 375, -43, 0.94);
  outpost(c);
  tower(c);
  shoal(c);
  c.restore();
}

function tern(c, x, y, a, k, tip) {
  const w = 44 * tip;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  c.beginPath();
  c.moveTo(-48, w);
  c.quadraticCurveTo(-19, w * 0.64 - 22, 1, -4);
  c.quadraticCurveTo(21, w * 0.72 - 20, 53, w * 0.93);
  c.quadraticCurveTo(21, w * 0.73 - 5, 6, 2);
  c.lineTo(0, 6);
  c.lineTo(-6, 2);
  c.quadraticCurveTo(-28, w * 0.65 - 4, -48, w);
  c.fillStyle = '#eefbff';
  c.fill();
  c.lineWidth = 1.5;
  c.strokeStyle = '#24395e';
  c.stroke();
  c.restore();
}
function flock(c, t, rise, side) {
  for (let i = 0; i < 6; i++) {
    const a = t * 0.41 + 0.31 * i + rise;
    const x = 261 + 98 * cos(a) + i * 8;
    const y = -235 - i * 33 - 39 * sin(a) + side * rise * 43;
    tern(c, x, y, 0.4 * sin(a * 3), 0.41 + 0.24 * sin(a * 1.83), 0.73 * sin(t * 4.7 + i * 3) + 0.26);
  }
}

function sweep(c, a) {
  const d = sin(a),
    length = cos(a) * 686;
  const radius = 106 + 131 * d;
  if (abs(length) < 3) return;
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = 'lighter';
  c.rotate(0.16 * sin(a * 2));
  const f = clip(0.74 + 0.42 * d);
  const alpha = c.globalAlpha * f;
  const grad = wash(c, 0, 0, length, 0, '#ffef8dd7', '#ffc66874', '#ffcc734c', '#ffca5828', '#f7cf7300');
  for (let i = 0; i < 6; i++) {
    const r = (0.78 + i * 0.08) * (70 + radius * 0.41);
    c.beginPath();
    c.moveTo(0, -12);
    c.lineTo(length, -r);
    c.lineTo(length, r);
    c.lineTo(0, 12);
    c.fillStyle = grad;
    c.globalAlpha = alpha * (i === 0 ? 0.47 : 0.073);
    c.fill();
  }
  c.restore();
}
function smoke(c, t) {
  c.save();
  const a = c.globalAlpha;
  for (let i = 0; i < 13; i++) {
    const q = (t * 0.24 + i / 13) % 1;
    const x = 128 + (97 + 22 * sin(t * 0.86 + 3 * q)) * q + 14 * q * sin(t - 11 * q);
    const y = -246 - 117 * q;
    const r = 14 + q * 46;
    c.globalAlpha = a * 0.52 * (1 - q);
    oval(c, x, y, r, r, bloom(c, x, y, r, '#d4ddf390', '#bebdd944', '#bcbbe100'));
  }
  c.restore();
}
function lens(c, d) {
  c.save();
  const strong = clip(d) ** 9;
  const r = 128 + strong * 114;
  c.globalCompositeOperation = 'lighter';
  oval(c, x, y, r, r, bloom(c, x, y, r, '#fffedd', '#ffb8497a', '#ed7b2e37', '#ff772f10', '#ff783700'));
  oval(c, x, y, 57 + 78 * strong, 14, bloom(c, x, y, 58 + 78 * strong, '#fffeee', '#ffd4755a', '#ffd47500'));
  oval(c, x, y, 18, 20, '#fffab6');
  c.restore();
}
function reflection(c, b, t) {
  c.save();
  c.globalAlpha *= 0.51;
  for (let j = 0; j < 24; j++) {
    const dx = sin(j * 2.67 + t * 1.9) * j * 0.82;
    c.drawImage(
      b,
      0,
      (0.884 - j * 0.028) * b.height,
      b.width,
      0.027 * b.height,
      dx - 497,
      65 + j * 4,
      995,
      4.5,
    );
  }
  c.restore();
}
export function headland(d) {
  return paper(1014, 718, point, d);
}
export function signal(c, b, t, { bearing, call, side }) {
  const a = bearing + t * 0.363;
  reflection(c, b, t);
  smoke(c, t);
  if (sin(a) < 0) sweep(c, a);
  c.drawImage(b, -507, -608, 1014, 718);
  for (let i = 0; i < 29; i++) {
    const x = i * 32 - 451;
    const d = sin(i * 0.62);
    const y = 61 + 16 * sin(i * 2.56 + t * 1.44);
    oval(c, x, y, 31 + 24 * d, 1.32 + 0.87 * d, '#c8fdfb79', 0.03);
  }
  if (sin(a) >= 0) sweep(c, a);
  lens(c, sin(a));
  flock(c, t, call, side);
}
