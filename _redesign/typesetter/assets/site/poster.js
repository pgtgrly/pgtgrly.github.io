/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wood type bites into paper. The flecks come from dry areas high on the blocks.
import words from './words.js';
import { random, sin, cos, wash, bloom, brush, line, oval, place, TAU } from './paintbox.js';
import { impression, scratch } from './iron.js';

const name = words.name.trim().toUpperCase().split(/\s+/);
export const initials = name
  .map((w) => w[0])
  .join('')
  .slice(0, 2);
export const ink = [
  ['#bc3010', '#171f1c'],
  ['#12384a', '#a22510'],
  ['#422749', '#794610'],
];
export const FACE = '"Alfa Slab One",Georgia,serif';

export function setType(c, word, x, y, w, h, colour, edge, weight = 1) {
  if (!word) return;
  c.save();
  c.font = '400 184px ' + FACE;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const m = c.measureText(word);
  const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * 0.5;
  const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || m.width;
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 145;
  c.translate(x, y);
  c.scale(w / width, h / height);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.strokeText(word, dx, dy);
  }
  c.fillStyle = colour;
  c.fillText(word, dx, dy);
  c.restore();
}
export function sun(c, x, y, size, colour) {
  place(c, x, y, 0, size, () => {
    const path = new Path2D();
    for (let i = 0; i < 40; i++) {
      const a = (i * TAU) / 40,
        d = i % 2 === 0 ? 1 : 0.48;
      path.lineTo(cos(a) * d, sin(a) * d);
    }
    path.closePath();
    brush(c, path, colour);
    oval(c, 0, 0, 0.29, 0.29, '#f7e2b7');
    oval(c, 0, 0, 0.2, 0.2, colour);
  });
}
function flourish(c, x, y, side, colour) {
  place(c, x, y, 0, 1, () => {
    c.scale(side, 1);
    line(c, 'M-12 61C3 44 2 18 -6 -6C-26 -74 32 -89 36 -59Q36 -38 16 -46', colour, 4.5);
    line(c, 'M-5 -13C-4 16 -25 17 -33 -4Q-42 -26 -21 -33', colour, 3.8);
    brush(c, 'M-10 -19C-58 -71 -6 -76 -10 -19ZM-2 22C16 -3 40 -4 38 -28C65 -2 30 6 -2 22Z', colour);
    brush(c, 'M-3 49C24 31 51 34 36 55Q38 40 -3 49Z', colour);
    oval(c, 1, 1, 6.5, 6.5, colour);
    oval(c, 22, -51, 9, 9, colour);
    oval(c, -22, -26, 6, 6, colour);
  });
}
function bite(c, word, x, y, w, h, colour) {
  setType(c, word, x + 0.6, y + 2.8, w, h, '#fff8db', '#fff8df', 2.5);
  setType(c, word, x - 0.8, y - 1.4, w, h, '#63372390', '#63372390', 1.7);
  setType(c, word, x, y, w, h, colour, colour, 0.68);
}
// The jobbing shop carries stars, a split acanthus and shaded display type.
export function badge(c, x, y, colour, b) {
  place(c, x, y, 0, 1, () => {
    const star = new Path2D();
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10 - 0.25) * TAU,
        d = i % 2 ? 19 : 43;
      star.lineTo(cos(angle) * d, sin(angle) * d);
    }
    star.closePath();
    brush(c, star, colour);
    c.scale(0.66, 0.66);
    line(c, star, '#fff3d1', 2.7);
    oval(c, 0, 0, 9, 9, b);
  });
}
export function acanthus(c, x, y, a, b) {
  place(c, x, y, 0, 1, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      brush(c, 'M0 36Q14 16 15 2 C19 -31 46 -36 48 -4 Q41 -21 30 -9 C18 9 27 22 0 36Z', a);
      line(c, 'M13 44 Q38 4 43 19 C49 40 16 40 25 60 Q36 72 41 47', b, 4);
      brush(c, 'M0 17 Q24 -15 12 -37 Q1 -59 0 -78Z', b);
      oval(c, 38, 1, 7, 7, b);
      oval(c, 22, -43, 5, 5, a);
      c.restore();
    }
    brush(c, 'M0 34 L12 52 L0 72 L-12 52Z', a);
    oval(c, 0, 51, 4.8, 4.8, b);
  });
}
function rules(c, a, b, edition, y) {
  if (!edition) {
    c.fillStyle = b;
    c.fillRect(4, 3, 1042, 3.5);
    c.fillRect(4, 12, 1042, 1.6);
    c.fillRect(4, 504, 1042, 2.2);
    c.fillRect(4, 511, 1042, 6.7);
    sun(c, 525, y, 11.4, a);
    for (let side = 0; side < 2; side++) {
      c.fillRect(side ? 548 : 16, y - 1, 486, 1.5);
    }
    return;
  }
  if (edition === 1) {
    line(c, 'M11 7H1039M11 513H1039', b, 4);
    line(c, 'M25 14H1025M25 506H1025', a, 2);
    for (let i = -20; i <= 20; i++) {
      place(c, 525 + 24.8 * i, y, 0, 0.12, () => badge(c, 0, 0, i % 2 ? a : b, b));
    }
  } else {
    line(c, 'M24 5H1026 M24 515H1026', a, 3);
    for (const yy of [15, 505]) {
      line(c, `M24 ${yy}H1026`, b, 3.5);
      for (let i = 0; i <= 48; i++) oval(c, 24 + 20.875 * i, yy, 3.5, 3.5, a);
    }
    line(c, `M17 ${y}H487M563 ${y}H1033`, b, 1.8);
    for (const x of [502, 525, 548])
      place(c, x, y, 0, x === 525 ? 0.18 : 0.112, () => acanthus(c, 0, 0, a, b));
  }
}
function ornamental(c, edition, word, x, y, w, h, a, b) {
  if (!edition) return bite(c, word, x, y, w, h, a);
  if (edition === 1) {
    bite(c, word, x + 4, y + 5, w, h, b);
    setType(c, word, x - 2, y - 3, w, h, a, '#ffedc7', 4.4);
    return;
  }
  bite(c, word, x, y, w, h, a);
  // An engraved lower edge. The grooves are cut only through the printed face.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  const ruled = new Path2D();
  for (let i = -h; i < w + h; i += 9) {
    ruled.moveTo(x - w / 2 + i, y + h * 0.49);
    ruled.lineTo(x - w / 2 + i + h * 0.43, y + h * 0.06);
  }
  line(c, ruled, '#fff2c843', 1.8);
  setType(c, word, x, y, w, h, '#0000', a, 5.2);
  c.restore();
}
function pinholes(c, seed) {
  const { width: w, height: h } = c.canvas;
  const n = Math.round((w * h * 8800) / (1050 * 520));
  const r = random(seed);
  // Break up the ink once in the offscreen type, without thousands of path intersections.
  const mask = c.getImageData(0, 0, w, h);
  const pixels = mask.data;
  for (let i = 0; i < n; i++) {
    const px = Math.floor(r() * (w - 1)),
      py = Math.floor(r() * (h - 1));
    const j = (py * w + px) * 4 + 3;
    const alpha = 0.27 + 0.66 * r();
    pixels[j] *= alpha;
    pixels[j + 4] *= 0.24 + alpha * 0.75;
    pixels[j + 4 * w] *= 0.57 + 0.42 * alpha;
  }
  c.putImageData(mask, 0, 0);
}
export function poster(edition) {
  const [a, b] = ink[edition];
  return impression(
    1050,
    520,
    (c) => {
      const one = name.length === 1;
      ornamental(c, edition, name[0], 525, one ? 260 : 143, 1012, one ? 378 : 204, a, b);
      if (!one) {
        ornamental(c, edition, name.slice(1).join(' '), 525, 375, 771, 204, b, a);
        for (const side of [-1, 1]) {
          const x = 525 + 455 * side;
          if (edition === 1) {
            badge(c, x, 375, b, a);
            for (const d of [-1, 1]) place(c, x, 375 + 72 * d, 0, 0.41, () => badge(c, 0, 0, a, b));
          } else if (edition === 2) acanthus(c, x, 375, a, b);
          else flourish(c, x, 375, -side, a);
        }
      }
      rules(c, a, b, edition, one ? 477 : 260);
      pinholes(c, 238 + edition);
      c.globalCompositeOperation = 'source-atop';
      scratch(c, 0, 0, 1050, 520, 2050);
      c.fillStyle = wash(c, 40, 12, 870, 409, '#e6954f18', '#ba3a1400', '#011a1d0f', '#b4350a00');
      c.fillRect(0, 0, 1050, 520);
    },
    1,
    true,
  );
}
export function news() {
  const r = random(2217);
  return impression(736, 582, (c) => {
    c.fillStyle = wash(c, 0, 20, 738, 15, '#cfb487', '#f0dfb2', '#faeec7', '#f3e6c1', '#f4e5bd', '#dbc092');
    c.fillRect(0, 0, 736, 582);
    c.fillStyle = bloom(c, 371, 200, 411, '#fffbea8e', '#f6ebd11b', '#9139110c');
    c.fillRect(0, 0, 736, 582);
    for (let i = 0; i < 180; i++) {
      const x = r() * 736,
        y = r() * 582;
      oval(c, x, y, r() * 68, r() * 44, r() > 0.41 ? '#fffdcf13' : '#5a381009');
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#77441912' : '#fffcda36';
      c.fillRect(1, i * 38, 734, 0.46);
    }
    scratch(c, 0, 0, 730, 581, 9740, 57);
    for (let j = 0; j < 740; j++) {
      const x = r() * 736,
        y = r() * 582;
      oval(c, x, y, 0.24 + r() * 0.87, 0.28 + r() * 0.65, r() > 0.41 ? '#744a2157' : '#fffde5a1', r());
    }
  });
}
