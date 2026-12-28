/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Counterweighted cars on the mountain line. They meet halfway up at the double track.
import { paper, place, cos, sin, random, brush, wash, mix, PI, ease } from './paintbox.js';
import {
  fine,
  box,
  pen,
  polygon,
  circle,
  bolt,
  wheel,
  badge,
  red,
  black,
  ivory,
  gold,
  navy,
} from './press.js';

const SLOPE = 0.396,
  ANGLE = -Math.atan(SLOPE);
const LEVEL = 172,
  PIER = 214,
  REACH = 1110;
function archway(c) {
  const r = random(168);
  c.translate(26, 100);
  // Masonry between two centred arches. The abutments step uphill.
  const arch = new Path2D('M-23 1080L-23 6L213 -92L213 1080H187V94A84 84 0 0 0 19 94V1080Z');
  brush(c, arch, '#8b432c');
  c.save();
  c.clip(arch);
  polygon(c, '#be6932', [0, 12, 228, -66, 235, 1080, -3, 1080]);
  for (let j = 0; j < 55; j++) {
    const yy = j * 21 - 71;
    pen(c, '#8a472c', 1.5, -5, yy, 213, yy);
    for (let k = -1; k < 5; k++) {
      const x = k * 53 + (j % 2 ? 28 : 0);
      if (r() > 0.5) box(c, x, yy + 1, 51, 18, r() > 0.5 ? '#d5873b' : '#b25d2b');
      pen(c, '#914d31', 1, x, yy, x, yy + 20);
    }
  }
  c.restore();
  for (let j = 0; j < 19; j++) {
    const a = PI + (PI * j) / 19,
      b = PI + (PI * (j + 1)) / 19;
    polygon(
      c,
      j % 3 ? '#d99a57' : '#e8b46e',
      [
        103 + cos(a) * 81,
        95 + sin(a) * 81,
        103 + cos(a) * 96,
        95 + sin(a) * 96,
        103 + cos(b) * 96,
        95 + sin(b) * 96,
        103 + cos(b) * 81,
        95 + sin(b) * 81,
      ],
      '#8e472b',
      1,
    );
  }
  pen(c, '#492e2c', 6, 21, 1080, 20, 95);
  box(c, -15, 101, 32, 7, '#e7ae63');
  polygon(c, navy, [-22, 4, 210, -94, 228, -58, -22, 36]);
}
function girder(c) {
  c.translate(REACH, 60);
  // The second line passes behind the first on a riveted girder.
  const behind = 58 * Math.cos(ANGLE);
  for (let i = -REACH; i <= REACH; i += 42) {
    pen(c, '#18394a', 7, i, -10, i + 39, -behind);
    pen(c, '#456870', 6, i, -behind, i + 40, -10);
    pen(c, navy, 6, i, -6, i, -behind);
  }
  box(c, -REACH, -behind, 2 * REACH, 8, navy);
  pen(c, ivory, 2, -REACH, -behind, REACH, -behind);
  for (let i = -REACH; i < REACH; i += 21) {
    pen(c, '#573a29', 6, i, -6, i + 6, 4);
    pen(c, '#a16c3d', 3, i + 3, -6, i + 10, 4);
  }
  for (const [j, ink, t] of [
    [-17, black, 5],
    [-14, ivory, 2],
    [0, black, 5],
    [4, '#ffbd55', 2],
    [13, navy, 5],
  ])
    pen(c, ink, t, -REACH, j, REACH, j);
}
function coach(ink) {
  return paper(356, 266, (c) => {
    c.translate(178, 202);
    // Three stepped compartments, all standing level over one sloping frame.
    polygon(c, navy, [-166, 18, 140, -104, 153, -70, -138, 47]);
    for (let j = 0; j < 3; j++) {
      const x = j * 96 - 135,
        y = -SLOPE * x;
      box(c, x, y - 128, 97, 88, ivory, 2);
      box(c, x, y - 69, 97, 35, ink);
      box(c, x, y - 68, 97, 4, gold);
      for (let i = 0; i < 2; i++) {
        const xx = x + 6 + i * 45;
        box(c, xx, y - 120, 39, 46, wash(c, 0, y - 124, 0, y - 61, navy, '#5d9194'), 4, black, 1.4);
        const h = (j * 2 + i) % 3;
        circle(c, xx + 15, y - 93 - h, 6, black);
        circle(c, xx + 15, y - 83, 8, black);
        box(c, xx + 4, y - 82, 29, 7, navy, 2);
        polygon(c, '#d7e2ca42', [xx + 19, y - 117, xx + 32, y - 117, xx + 11, y - 77, xx + 1, y - 77]);
      }
      box(c, x - 3, y - 132, 106, 8, navy, 3);
      box(c, x - 4, y - 133, 105, 3, '#ffcf6f', 2);
      badge(c, x + 40, y - 51, 10, ivory, ink);
      bolt(c, x + 89, y - 59, 1.8);
    }
    polygon(c, ink, [-135, 15, 153, -99, 153, -78, -135, 33]);
    pen(c, ivory, 3, -135, 24, 153, -90);
    polygon(c, '#75222a', [-162, -55, -135, -73, -135, 32, -162, 44]);
    polygon(c, '#384955', [-153, 27, -142, 22, -142, -59, -153, -52]);
    pen(c, gold, 4, -163, -56, -139, -74);
    box(c, -167, 34, 9, 8, navy);
    box(c, 154, -107, 10, 9, navy);
    for (const d of [-120, 0, 120]) bolt(c, d, -d * SLOPE - 20, 2.2);
  });
}
function car(c, body, x, y, scale) {
  place(c, x, y, 0, scale, () => {
    for (const dx of [-112, -83, 92, 122]) wheel(c, dx, -SLOPE * dx - 11, 11, x * 0.5, 7);
    c.drawImage(body, -178, -202, 356, 266);
  });
}
function rails(c) {
  c.save();
  c.translate(0, LEVEL);
  c.rotate(ANGLE);
  c.beginPath();
  for (let x = -REACH; x <= REACH; x += 39) {
    c.moveTo(x, -21);
    c.lineTo(x, 14);
    c.moveTo(x - 39, 7);
    c.lineTo(x, -13);
  }
  c.strokeStyle = navy;
  c.lineWidth = 3.3;
  c.stroke();
  pen(c, '#09253b', 5, -REACH, -22, REACH, -22);
  pen(c, '#ffe1a5', 1.5, -REACH, -24, REACH, -24);
  c.restore();
}
export function incline() {
  // One cut arch prints the whole viaduct. The girder is printed level
  // and tilted on the page so the blank triangles above it take no memory.
  const arch = paper(258, 1180, archway, fine),
    deck = paper(REACH * 2, 82, girder, fine);
  const first = coach(red),
    second = coach('#1a756d');
  return ({ c, t, calm }, hit) => {
    for (let i = -4; i <= 5; i++) {
      const left = (i - 0.5) * PIER;
      c.drawImage(arch, left - 26, LEVEL - left * SLOPE - 100, 258, 1180);
    }
    place(c, 0, LEVEL, ANGLE, 1, () => c.drawImage(deck, -REACH, -60, REACH * 2, 82));

    const phase = t * 0.46 + hit * PI;
    const x = calm ? mix(119, -35, ease((1 - cos(hit * PI)) / 2)) : 53 + 138 * cos(phase);
    const back = -x - 70;
    car(c, second, back, LEVEL - back * SLOPE - 58, 0.78);
    car(c, first, x, LEVEL - x * SLOPE, 1);
    rails(c);
  };
}
