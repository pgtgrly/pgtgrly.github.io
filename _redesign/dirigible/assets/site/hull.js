/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scalloped silk envelope, its meridian seams and gilded festival lettering.
import words from './words.js';
import { abs, min, max, wash, bloom, brush, line, oval, place } from './paintbox.js';
import { grain, navy, shade, brass, gilt, ivory, red, stud, swallow } from './foundry.js';

// Fractional heights of the cloth seams, measured from the keel.
const heights = [
  -1, -0.948, -0.859, -0.752, -0.635, -0.492, -0.328, -0.162, 0.02, 0.205, 0.376, 0.53, 0.665, 0.777, 0.864,
  0.949, 1,
];
const radius = (u) => Math.pow(max(0, 1 - abs(u) ** 2.5), 0.56) * (1 + 0.078 * u);
const bow = (u) => 0.095 * (u * u - 0.4);
function bend(x, y, u, h, w) {
  return [x + u * w, y + (h + bow(u)) * radius(u)];
}

function gore(w, h, a, b) {
  const path = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const u = i / 48 - 1;
    path.lineTo(...bend(0, 0, u, a * h, w));
  }
  for (let i = 96; i >= 0; i--) {
    const u = i / 48 - 1;
    path.lineTo(...bend(0, 0, u, b * h, w));
  }
  path.closePath();
  return path;
}
function rib(w, h, u, dir = 1, path = new Path2D()) {
  // The cover straps follow the roundness of the envelope at either end.
  for (let i = 0; i <= 40; i++) {
    const a = dir * (i / 20 - 1);
    const x = u - 0.089 * u * (1 - a * a) * (1 - abs(u) ** 4);
    path.lineTo(x * w, a * h * radius(x));
  }
  return path;
}
function strap(c, w, h, u, v, paint, width = 2) {
  const path = rib(w, h, v, -1, rib(w, h, u));
  brush(c, path, paint, navy, width);
  line(c, rib(w, h, v), ivory, width);
}
function stripe(c, w, h, d) {
  const scarlet = wash(c, 0, -h, 0, h, '#8d271e', '#ff7b43', '#d64124', '#ae2b18', '#6d271d');
  strap(c, w, h, 0.734 * d, 0.748 * d, navy, 1);
  strap(c, w, h, 0.762 * d, 0.862 * d, scarlet, 1.4);
  c.setLineDash([5.6, 4.6]);
  line(c, rib(w, h, 0.786 * d), ivory, 1.35);
  line(c, rib(w, h, 0.849 * d), ivory, 1.35);
  c.setLineDash([]);
  strap(c, w, h, 0.878 * d, 0.899 * d, brass, 1.5);
  strap(c, w, h, 0.919 * d, d, scarlet, 2.8);
  strap(c, w, h, 0.982 * d, d, navy, 1.2);
  for (let i = 0; i < 7; i++) {
    const p = (i - 3) * 0.28,
      u = 0.816 * d;
    const x = u - 0.089 * u * (1 - p * p) * (1 - abs(u) ** 4);
    place(c, x * w, p * h * radius(x), 0, 0.83, () => {
      brush(c, 'M-8 0L0 -11L8 0L0 11Z', gilt, navy, 1.4);
      stud(c, 0, 0, 2.6);
    });
  }
}
function body(c, w, h, short) {
  const paint = wash(
    c,
    0,
    -h,
    0,
    h,
    '#df8c35',
    '#fff6b1',
    '#ffdf72',
    '#fbbe46',
    '#ec9c30',
    '#b86832',
    '#733c36',
    '#613028',
  );
  c.fillStyle = paint;
  c.fillRect(-w, -h, 2 * w, 2 * h);
  for (let i = 1; i < heights.length; i++) {
    const a = heights[i - 1],
      b = heights[i];
    const gleam = wash(c, 0, h * a, 0, h * b, '#43171e25', '#ffedb530', '#fffac212', '#64331e28');
    brush(c, gore(w, h, a, b), gleam, '#6c391f6b', 1.35);
    line(c, gore(w, h, a, a + 0.005), '#ffde8988', 1);
  }
  c.save();
  for (let i = -w - 50; i < w; i += 3.5) {
    c.beginPath();
    c.moveTo(i, h * 0.9);
    c.lineTo(i + 40, h * 0.4);
    c.strokeStyle = '#55242122';
    c.lineWidth = 1;
    c.stroke();
  }
  c.restore();
  const ink = bloom(c, w * 0.42, -h * 0.56, h * 1.45, '#fff7b58c', '#fff4a600');
  c.fillStyle = ink;
  c.fillRect(-w, -h, 2 * w, 2 * h);
  for (let i = -4; i <= 4; i++) {
    line(c, rib(w, h, 0.195 * i), '#8e592748', 1);
    line(c, rib(w, h, 0.195 * i + 0.0035), '#ffe0a056', 1.2);
  }
  const margin = short ? 0.67 : 0.52;
  brush(
    c,
    gore(w, h, -margin, margin - 0.095),
    wash(c, 0, -h * 0.6, 0, h * 0.5, '#ffcc69', '#fff7c7', '#ffefba', '#f5c56e'),
    shade,
    2.4,
  );
  for (const d of [-1, 1]) {
    const edge = d < 0 ? -margin : margin - 0.095;
    const lip = d < 0 ? edge + 0.038 : edge - 0.038;
    brush(c, gore(w, h, edge, lip), red, shade, 1);
    for (let j = -9; j <= 9; j++) {
      if (!j && !short) continue;
      const u = j * 0.076;
      stud(c, u * w, (lip + edge) * 0.5 * h * radius(u), 2.2);
    }
  }
  for (const d of [-1, 1]) stripe(c, w, h, d);
  // Two runs of studs where the painted panel is lashed to the rigging.
  if (!short) {
    for (const y of [-0.7, 0.59]) {
      for (const d of [-1, 1]) {
        line(
          c,
          'M' +
            0.096 * d * w +
            ' ' +
            y * h +
            'q' +
            0.28 * d * w +
            ' 0 ' +
            0.564 * d * w +
            ' ' +
            -0.14 * y * h,
          navy,
          3,
        );
        line(
          c,
          'M' +
            0.1 * d * w +
            ' ' +
            (y * h - 2) +
            'q' +
            0.28 * d * w +
            ' 0 ' +
            0.556 * d * w +
            ' ' +
            -0.14 * y * h,
          ivory,
          1.6,
        );
      }
      swallow(c, 6, y * h, -0.069, 1.19, 0.093);
    }
  }
}

function name(c, value, w, h, y, arc) {
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = '400 128px Rye,serif';
  const text = Array.from(value);
  const advances = text.map((l) => c.measureText(l).width + 3);
  const total = advances.reduce((a, b) => a + b, 0);
  let pen = -total / 2;
  const size = min(w / total, h / 96);
  const inks = wash(c, 0, -91, 0, 0, '#37576b', '#1e3749', '#1a2b3a', '#0f2637');
  for (const [i, l] of text.entries()) {
    const advance = advances[i];
    pen += advance / 2;
    const u = pen / (total * 0.5);
    place(c, pen * size, y + arc * (u * u - 0.36), (4 * arc * u) / w, size, () => {
      c.scale(1, min(1.21, h / (96 * size)) * (1 - 0.04 * u * u));
      c.translate(0, 46);
      c.lineJoin = 'round';
      // Bone white key line, two runs of vermilion and a midnight face.
      c.lineWidth = 10;
      c.strokeStyle = ivory;
      c.strokeText(l, 1.8, 4);
      c.lineWidth = 6;
      c.strokeStyle = '#9e3b24';
      c.strokeText(l, 1.7, 5);
      c.fillStyle = red;
      c.fillText(l, 1.7, 5);
      c.lineWidth = 4;
      c.strokeStyle = '#ffdfa0';
      c.strokeText(l, 0, 0);
      c.fillStyle = inks;
      c.fillText(l, 0, 0);
    });
    pen += advance / 2;
  }
}
export function envelope(c, w, h, short) {
  const skin = gore(w, h, -1, 1);
  c.save();
  c.clip(skin);
  body(c, w, h, short);
  const value = words.name.toUpperCase();
  const parts = value.split(' ');
  if (short && parts.length >= 2) {
    name(c, parts[0], w * 1.27, h * 0.47, -h * 0.32, -h * 0.059);
    name(c, parts.slice(1).join(' '), w * 1.14, h * 0.49, h * 0.23, h * 0.04);
  } else name(c, value, w * 1.31, h * 0.72, -h * 0.064, -h * 0.076);
  grain(c, -w, -h, w * 2, h * 2, 0.52);
  c.restore();
  line(c, skin, navy, 3.7);
  // A copper cap on the mooring eye.
  oval(c, w * 0.996, 0, 9, 21, brass, 0, navy, 2.5);
  oval(c, w * 1.015, 0, 10, 8, null, 0, navy, 6);
  oval(c, w * 1.015, 0, 10, 8, null, 0, gilt, 2.9);
}
