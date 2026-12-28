/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sorting house rises in steps. Fluted piers carry a winged seal
// above the glazed sign, with compressors and switchgear underneath.
import { paper, oval, line, brush, wash, sin, cos, TAU, PI } from './paintbox.js';
import {
  brass,
  copper,
  enamel,
  stone,
  night,
  sea,
  amber,
  red,
  rust,
  rail,
  reed,
  plate,
  bolt,
  wings,
  gauge,
} from './metal.js';

function fan(c) {
  c.save();
  c.translate(0, -162);
  for (let i = -11; i <= 11; i++) {
    const a = (i * PI) / 26;
    const r = 207 - 9 * Math.abs(i) + (i % 2 === 0 ? 13 : 0);
    c.save();
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 8);
    c.lineTo(-r * 0.082, -r + 17);
    c.lineTo(0, -r);
    c.lineTo(r * 0.082, -r + 17);
    c.closePath();
    c.fillStyle = i % 2 === 0 ? brass(c, -14, 0, 30, 0) : copper(c, -14, 0, 30, 0);
    c.fill();
    c.strokeStyle = rust;
    c.lineWidth = 1.2;
    c.stroke();
    plate(c, -1.66, -r + 15, 3.34, r - 25, '#7037208c');
    c.restore();
  }
  c.restore();
}
function flutes(c, x, y, w, h, n) {
  plate(c, x, y, w, h, night);
  const gap = w / n;
  for (let i = 0; i < n; i++) {
    const start = x + i * gap;
    plate(c, start, y, gap * 0.59, h, enamel(c, start, y, gap * 0.61, 0));
    plate(c, start, y, 1.5, h, sea);
    for (let v = 0; v < h - 30; v += 36) {
      plate(c, start + gap * 0.67, v + y + 5, gap * 0.24, 21, '#2d6970');
      plate(c, start + gap * 0.67, v + y + 5, gap * 0.24, 4, '#72b5a383');
    }
  }
}

function pilaster(c, x, y, w, h, dome) {
  const mid = x + w * 0.5;
  if (dome) {
    reed(c, mid - 3, y - 86, 6, 82);
    oval(c, mid, y - 83, 5, 5, red, 0, rust, 1);
    for (let j = 0; j < 5; j++) {
      const size = 13 + j * w * 0.08;
      rail(c, mid - size, y - 62 + j * 13, size * 2, 15, j % 2);
    }
  }
  plate(c, x, y, w, h, stone(c, y, h), 0, '#8f5037', 2);
  plate(c, x + w * 0.79, y, w * 0.21, h, '#7c4937b8');
  plate(c, x + w * 0.11, y + 24, w * 0.73, h - 24, night);
  flutes(c, x + w * 0.14, y + 31, w * 0.65, h - 31, 3);
  for (let j = 0; j < 3; j++) {
    rail(c, x - 8 + j * 3, y + 8 * j, w + 16 - 6 * j, 9, j !== 1);
  }
  plate(c, x + 1, y + 27, 3.3, h - 27, '#ffdb97');
  for (let j = 1; j < h / 55; j++) {
    plate(c, x, y + j * 55, w, 0.98, '#56243967');
  }
}

export function towers(c) {
  // Outer pair, central shaft and two stepped shoulders.
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    pilaster(c, 295, -119, 94, 749, true);
    pilaster(c, 191, -175, 102, 820, false);
    pilaster(c, 125, -223, 82, 866, true);
    c.restore();
  }
  plate(c, -156, -211, 312, 856, enamel(c, -161, 0, 328, 0), 5, night, 2);
  flutes(c, -130, -186, 260, 821, 11);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let n = 0; n < 3; n++) {
      const x = 120 + n * 20,
        top = -302 + n * 26;
      reed(c, x, top, 19, 451, brass);
      plate(c, x + 7, top + 12, 4, 118, '#91421f');
    }
    c.restore();
  }
  fan(c);
  for (let k = 0; k < 5; k++) rail(c, -216 - k * 11, -193 + k * 14, 432 + k * 22, 15, k % 2 === 0);
  wings(c, 0, -227, 1.26);
}

function hatch(c, x, y) {
  c.save();
  c.translate(x, y);
  oval(c, 4, 6, 70, 70, '#0c2a3297');
  oval(c, 0, 0, 69, 69, copper(c, -50, -58, 98, 111), 0, night, 2);
  oval(c, 0, 0, 58, 58, night);
  oval(c, 0, 0, 57, 57, '#103844', 0, amber, 1);
  for (let n = 0; n < 12; n++) bolt(c, 62 * cos((n * TAU) / 12), 62 * sin((n * TAU) / 12), 2.6);
  c.restore();
}

function apron(c) {
  plate(c, -418, -56, 836, 689, '#9c5436');
  plate(c, -396, -22, 792, 671, stone(c, -25, 673));
  for (let y = 58; y < 625; y += 52) {
    plate(c, -396, y, 792, 1, '#813c2967');
    for (let x = -335; x < 395; x += 135) plate(c, x + (y % 104 < 52 ? -45 : 0), y, 1, 52, '#75382130');
  }
  flutes(c, -269, 45, 538, 608, 18);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    rail(c, 219, 59, 187, 16);
    for (let j = 0; j < 3; j++) {
      const x = 276 + j * 36;
      reed(c, x, 82, 35, 562, enamel);
      reed(c, x + 6, 66, 13, 567, brass);
      plate(c, x + 23, 77, 5, 560, night);
    }
    reed(c, 377, 55, 33, 594, copper);
    c.restore();
  }
  plate(c, -251, 160, 501, 428, wash(c, 0, 163, 0, 455, '#143a4a', '#21545b', '#112b37'), 3, night, 3);
  for (let j = 0; j < 18; j++) rail(c, -231, 197 + j * 23, 461, 14, true);
  for (const s of [-1, 1]) hatch(c, s * 146, 263);
  for (let j = 0; j < 3; j++) rail(c, -285 + j * 18, 375 + j * 18, 570 - j * 36, 19, j % 2 === 1);
  plate(c, -255, 412, 510, 245, enamel(c, -251, 0, 536, 0));
  flutes(c, -236, 433, 472, 220, 10);
  gauge(c, -25, 259, 31);
}
export function lift(c) {
  apron(c);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    reed(c, 391, -104, 82, 754, enamel);
    for (let j = 0; j < 3; j++) reed(c, 398 + j * 23, -127, 18, 781, brass);
    for (let j = 0; j < 4; j++) rail(c, 378, 186 + j * 21, 114 - j * 4, 21, j % 2 === 0);
    c.restore();
  }
}

// The dark vanes are cut out of a single sheet and roll behind a grille.
export function blower(sharp) {
  return paper(
    118,
    118,
    (c) => {
      c.translate(59, 59);
      for (let j = 0; j < 9; j++) {
        c.rotate(TAU / 9);
        brush(c, 'M0 0L-15 -44Q-9 -56 9 -53L9 -12Z', enamel(c, -11, 4, 21, -6), night, 1.2);
        line(c, 'M-3 -14L-13 -44L-5 -50', '#95c1ac', 1.64);
      }
      oval(c, 0, 0, 17, 17, brass(c, -14, -14, 21, 31));
      oval(c, 0, 0, 9, 9, night);
    },
    sharp,
  );
}
export function guard(c) {
  for (const x of [-146, 146]) {
    c.save();
    c.translate(x, 263);
    for (let j = -2; j <= 2; j++) {
      const w = Math.sqrt(53 * 53 - j * j * 19 * 19);
      plate(c, -w, j * 19 - 1, 2 * w, 3.5, '#0a2b35', 1);
      plate(c, -w, j * 19 - 1, 2 * w, 0.9, sea);
    }
    c.restore();
  }
}
