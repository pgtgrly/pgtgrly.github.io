/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The starting line doubles as a mooring for two rows of inflatable letters.
import words from './words.js';
import { ease, clip, max, min, abs, sin, cos, place, line, oval, wash, TAU } from './paintbox.js';
import { print, knot, ripple, ink, dark, sail, gold, sun, lemon, vermillion, scarlet, patch } from './ink.js';

const gap = 205;
const weights = [
  {
    back: '#7d2232',
    rim: sail,
    top: '#ff9861',
    main: '#fc4427',
    lower: '#db211d',
    shade: '#a7191e',
    dot: lemon,
  },
  {
    back: '#0d3257',
    rim: dark,
    top: '#ffffff',
    main: '#fff9e1',
    lower: '#fff0b0',
    shade: '#e89d37',
    dot: '#fff',
  },
];

function letter(ch, inks) {
  const { back, rim, top, main, lower, shade, dot } = inks;
  return print(
    216,
    226,
    (c) => {
      c.font = '900 210px Anybody, sans-serif';
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      const m = c.measureText(ch);
      const width = m.actualBoundingBoxRight + m.actualBoundingBoxLeft || m.width;
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 170;
      const x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * 0.5;
      const y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
      const kx = min(1.42, 151 / width);
      const ky = 157 / height;
      for (const x of [-96, 48]) patch(c, x, -14, 48, 30, 10, back, dark, 1.6);
      for (const side of [-1, 1]) knot(c, side * 89, -1, 9.6, side < 0 ? gold : sun);
      c.save();
      c.scale(kx, ky);
      // Broad return below the seam. The intersecting layers of print
      // keep the outer pipe lit from the left as the floats roll.
      const run = (w, dx, dy, col) => {
        c.lineWidth = w / kx;
        c.strokeStyle = col;
        c.fillStyle = col;
        c.strokeText(ch, x + dx / kx, y + dy / ky);
        c.fillText(ch, x + dx / kx, y + dy / ky);
      };
      run(30, 3, 14, '#083a5e62');
      run(26, 1, 8, dark);
      run(24, 1, 6, back);
      run(22, 0, 0.5, rim);
      run(13, 0, -3, shade);
      run(11, -1, -9, top);
      run(9, -1, -7, main);
      run(8, -2, -6, wash(c, 0, -86 / ky, -24, 74 / ky, top, main, main, lower));
      c.restore();
      // A pressure valve and crescent of foam on the downwind side.
      for (const d of [-1, 1]) oval(c, d * 91 - 2, -5, 1.8, 1.3, dot);
    },
    1.24,
  );
}
function buoy(c, x, y, k, t, blue) {
  place(c, x, y, t, k, () => {
    oval(c, 7, 10, 29, 28, '#04548599');
    oval(c, 0, 0, 29, 29, blue ? ink : vermillion, 0, dark, 2);
    oval(c, 0, 0, 22, 22, sail);
    oval(c, -1, -1, 16, 16, blue ? dark : vermillion);
    oval(c, -3, -3, 11, 11, sun);
    oval(c, -8, -9, 7, 3.6, sail, -0.61);
    for (const d of [-1, 1]) knot(c, d * 22, 0, 4);
  });
}
function chain(c, points, colour) {
  const path = new Path2D();
  const [x, y] = points[0];
  path.moveTo(x, y);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i],
      [a, b] = points[i - 1];
    path.quadraticCurveTo((x + a) * 0.5, (y + b) * 0.5 + 0.033 * abs(a - x), x, y);
  }
  line(c, path, dark, 10);
  line(c, path, sail, 5.4);
  c.setLineDash([6.2, 11.7]);
  line(c, path, colour, 5);
  c.setLineDash([]);
}
function seam(c, x, y, z) {
  c.beginPath();
  for (let d = 0; d <= 12; d++) {
    const a = 0.46 + (2.3 * d) / 12;
    const r = 115 + 5 * sin(d * 3.4 + z);
    c.lineTo(x + cos(a) * r, y + sin(a) * r * 0.98);
  }
  c.strokeStyle = '#befff0af';
  c.lineWidth = 3.2;
  c.stroke();
  for (let j = 0; j < 4; j++)
    oval(c, x + (j - 1.5) * 48, y + 107 + 9 * sin(z + j), 10 + 4 * cos(j), 2.1, '#faffdec2', -0.41);
}
function floatingRow(row, low, scale, angle, y, motion) {
  const { c, W, t, calm, hit, stamp, s, lines, roll, dy } = motion;
  const power = calm ? stamp % 2 : 1 - ease(hit / 3);
  const cells = row.length;
  const half = (cells - 1) * gap * 0.5;
  const edge = max(half + 120, (W * 0.57) / scale);
  // Convert the moving cleats into this row's tilted coordinates.
  function end(side) {
    if (!lines) return [side * edge, side < 0 ? 31 + 21 * sin(1.61 * t) : -23 + 16 * cos(1.21 * t)];
    const pin = lines[low ? 1 : 0][side < 0 ? 0 : 1];
    const X = pin.x * cos(roll) + (pin.y - dy) * sin(roll);
    const Y = (pin.y - dy) * cos(roll) - pin.x * sin(roll) - y;
    return [(X * cos(angle) + Y * sin(angle)) / scale, (Y * cos(angle) - X * sin(angle)) / scale];
  }
  place(c, 0, y, angle, scale, () => {
    const points = [end(-1)];
    const caps = [];
    for (let i = 0; i < cells; i++) {
      const x = i * gap - half;
      const distance = abs((s * W) / scale - x);
      const phase = 1.86 * t + i * 1.41 + (low ? 3.13 : 0);
      const local = hit - distance * 0.00042;
      const wave = calm ? power * 0.71 : local > 0 ? power * sin(local * 8.1) * Math.exp(-local * 0.77) : 0;
      // Adjacent lines ride the same swell. Keep both rows readable as
      // their neighbours alternately buck and fall back on the rope.
      const side = (i + (low ? motion.offset : 0)) % 2 ? 1 : -1;
      const lift = sin(phase) * 8 + wave * 31 * side;
      const a = 0.055 * cos(phase * 0.83) + wave * 0.215 * side;
      points.push([x, lift]);
      caps.push(a);
    }
    points.push(end(1));
    chain(c, points, low ? ink : scarlet);
    for (const d of [-1, 1]) {
      const i = d < 0 ? 1 : cells;
      const [u, v] = points[i + d];
      const [a, b] = points[i];
      const length = abs(u - a);
      // With the boats in frame, only the lower run carries markers.
      if (lines && (!low || length < 239)) continue;
      const q = 154 / length;
      const x = a + q * (u - a);
      const val = b + q * (v - b) + 0.066 * length * q * (1 - q);
      if (abs(x) * scale > W * 0.51) continue;
      const z = TAU * ((t * 0.33 + 0.067 * (d + 1)) % 1);
      ripple(c, x, val, 38 + 2.1 * z, 2.4);
      buoy(c, x, val, 1.18, 0.26 * sin(t + 0.5 * d), !low);
    }
    for (let i = 0; i < cells; i++) {
      const [x, v] = points[i + 1];
      const phase = 2.17 * t + i * 1.41 + (low ? 3.13 : 0);
      seam(c, x, v, phase);
      place(c, x, v, caps[i], 1, () => row[i](c));
    }
  });
}
export function buoys() {
  const parts = words.name.trim().toUpperCase().split(/\s+/);
  // Repeated initials share their original letterpress.
  function letters(text, inks) {
    const seen = new Map();
    return Array.from(text, (ch) => {
      if (!seen.has(ch)) seen.set(ch, letter(ch, inks));
      return seen.get(ch);
    });
  }
  const upper = letters(parts[0], weights[0]);
  const lower = letters(parts.slice(1).join(''), weights[1]);
  return function fly(s, w, h, press, lines) {
    const { c, calm } = s;
    const narrow = h > w * 0.87;
    const low = ease((w / h - 2.16) * 1.45);
    const top = min((w * (narrow ? 0.935 : 0.633)) / (upper.length * gap), (h * (0.395 - 0.053 * low)) / 230);
    const bottom = min(
      top * (narrow ? 1.22 : 1.126),
      (w * (narrow ? 0.843 : 0.544)) / (max(1, lower.length) * gap),
    );
    const attack = clip((s.t - press.time) / 0.32);
    const lean = calm
      ? 0.031 * (press.count % 2)
      : 0.011 * sin(s.t) + 0.03 * attack * (1 - ease((s.t - press.time) / 1.82));
    const m = { c, W: w, t: calm ? 0.556 : s.t, calm, hit: s.t - press.time, stamp: press.count, s: press.x };
    m.offset = Math.floor((upper.length - lower.length) / 2);
    m.lines = lines;
    m.roll = -0.102 + 0.044 * low + lean;
    m.dy = -0.01 * h;
    place(c, 0, m.dy, m.roll, 1, () => {
      floatingRow(upper, false, top, -0.007, -122 * bottom, m);
      if (lower.length) floatingRow(lower, true, bottom, 0.021, 126 * top, m);
    });
  };
}
