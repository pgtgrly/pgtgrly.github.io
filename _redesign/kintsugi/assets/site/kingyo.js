/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Summer. Two fantails under a collar of floating plum flowers.
import { wash, oval, place, proof, line, brush, PI, cos, sin, random } from './paintbox.js';
import { dark, cobalt, milk, gold, red, blossom, willow } from './brushwork.js';
const orange = '#ee4c21',
  bright = '#ffa438',
  pearl = '#fff5d6';
function fish(c, light) {
  const tint = light ? milk : orange;
  const edge = light ? gold : '#fbc864';
  const ink = light ? '#6290ab' : '#a12c21';
  // A trailing double tail. The lower lobes twist towards the viewer.
  for (let j = -1; j <= 1; j++) {
    place(c, -58, 3, j * 0.57, 1 - 0.11 * j * j, () => {
      brush(
        c,
        'M4 -4C-49 -92 -108 -11 -165 -57C-158 -43 -154 -30 -139 -24Q-166 -27 -179 -36C-132 47 -21 -36 0 10Z',
        wash(c, -11, 1, -155, -28, tint, light ? '#e5e7de' : bright, pearl),
        edge,
        3,
      );
      for (let i = 0; i < 4; i++) {
        const y = -81 + i * 14;
        line(c, `M-4 0 Q-35 ${y} -149 ${-29 + i * 8}`, ink, 1.38);
      }
    });
  }
  brush(c, 'M46 -28 Q30 -82 -35 -59L-21 -49Q-66 -43 -68 -16L-9 12Z', light ? pearl : bright, edge, 3);
  brush(
    c,
    'M-88 6C-25 -52 3 -63 57 -47Q87 -37 94 -3Q78 54 22 52C-43 49 -40 10 -88 6Z',
    wash(c, 0, -44, 0, 42, tint, tint, light ? '#9fd6df' : bright, pearl),
    edge,
    3.8,
  );
  for (let j = -1; j <= 1; j++) {
    for (let i = 0; i < 4; i++)
      place(c, 7 - i * 16 + 8 * (j === 0), j * 17, 0, 1 - i * 0.089, () =>
        line(c, 'M2 -9Q-14 0 2 9', i % 2 ? ink : gold, 1.9),
      );
  }
  brush(c, 'M34 6Q-25 16 -45 71Q-29 58 -22 59L-28 68Q22 65 34 6Z', light ? pearl : orange, edge, 2.4);
  line(c, 'M24 16L-23 54 M30 14L-8 54', ink, 2.1);
  line(c, 'M33 -43 Q3 6 41 38 M45 -37 Q15 -2 42 26', ink, 2.4);
  oval(c, 51, -34, 19, 11, light ? orange : milk, 0.32);
  oval(c, 69, -6, 13, 12, milk, 0, ink, 2.6);
  oval(c, 72, -5, 8, 8, dark);
  oval(c, 74, -8, 2.8, 2.9, pearl);
  line(c, 'M96 -1Q86 -4 83 4', dark, 2);
}
export function shoal() {
  return proof(
    2048,
    704,
    (c) => {
      const rand = random(545);
      c.fillStyle = wash(c, 0, 0, 0, 704, dark, cobalt, '#103568', dark, '#1b537a', dark);
      c.fillRect(0, 0, 2048, 704);
      for (let j = 0; j < 7; j++) {
        const n = j * 320;
        for (let i = 0; i < 8; i++) {
          const x = n + i * 37;
          line(c, `M${x} 646q-55 -60 0 -94t-8 -113`, i % 3 ? '#6299a285' : '#87c3c796', 4 - i * 0.28);
          oval(c, x - 12, 489 + rand() * 112, 11, 32, i % 4 ? '#49837c' : '#85aca1', 0.81);
        }
      }
      for (let i = 0; i < 158; i++) {
        const x = rand() * 2048,
          y = rand() * 357 + 197,
          r = 1 + rand() ** 3 * 11;
        oval(c, x, y, r, r, '#c0f5ff0b', 0, i % 6 ? '#7ec2d4' : gold, i % 6 ? 1.3 : 3);
        if (r > 6) oval(c, x - r * 0.34, y - r * 0.49, 1.91, 1.87, milk);
      }
      for (const x of [338, 1024, 1710]) {
        place(c, x - 103, 351, -0.241, 1.081, () => fish(c, false));
        place(c, x + 99, 467, PI - 0.42, 0.892, () => fish(c, true));
      }
      for (const [y, w, tint] of [
        [56, 103, gold],
        [87, 14, dark],
        [118, 17, milk],
        [158, 14, gold],
        [199, 67, '#ece8d4'],
        [234, 9, gold],
        [251, 3, gold],
        [608, 9, gold],
        [634, 22, orange],
        [671, 29, dark],
        [694, 17, gold],
      ]) {
        c.fillStyle = tint;
        c.fillRect(0, y - w * 0.5, 2048, w);
      }
      for (let i = 0; i < 32; i++) {
        place(c, i * 64, 199, cos(i) * 0.31, 0.33, () => blossom(c, i % 2 ? milk : red, cobalt));
        oval(c, i * 64 + 32, 199, 5.3, 11, gold);
        for (let j = 0; j < 6; j++) oval(c, i * 64 + j * 10.67, 664, 2.5, 5.7, milk, -0.37);
      }
    },
    0.75,
  );
}

// A strip of washi. A single arc of leaves follows the curl of the paper.
export function tanzaku() {
  return proof(
    288,
    860,
    (c) => {
      c.fillStyle = wash(c, 0, 0, 216, 839, '#ffead2', milk, '#f0d6ae', milk);
      c.fillRect(0, 0, 288, 860);
      const r = random(1351);
      for (let i = 0; i < 340; i++) {
        const x = r() * 288,
          y = r() * 860;
        oval(c, x, y, 0.6 + r() * 1.4, 3 + r() * 14, '#794d2423', r() - 0.5);
      }
      for (let i = 0; i < 2; i++) {
        c.strokeStyle = i ? gold : dark;
        c.lineWidth = i ? 2 : 6;
        const p = 12 + i * 11;
        c.strokeRect(p, p, 288 - 2 * p, 860 - 2 * p);
      }
      c.beginPath();
      c.rect(23, 23, 242, 814);
      c.clip();
      oval(c, 185, 216, 111, 111, '#d24824', 0, gold, 5);
      for (let i = 0; i < 14; i++) {
        const x = 104 + r() * 160;
        oval(c, x, 271 + 25 * sin(x * 0.109), 21 + r() * 48, 1.63, '#fabc67');
      }
      line(
        c,
        'M-2 687C137 616 185 526 167 418C145 286 113 263 26 210M156 525Q217 439 296 468 M154 335Q102 339 13 400',
        dark,
        8,
      );
      const leaf = (x, y, a, k, tint) => place(c, x, y, a, k, () => willow(c, tint));
      for (const [x, y, a, k] of [
        [61, 650, 1.26, 1.31],
        [119, 596, -0.81, 1],
        [152, 545, -1.17, 0.826],
        [204, 478, 0.62, 0.906],
        [165, 423, -1.206, 1.105],
        [158, 367, 0.631, 0.78],
        [114, 344, -0.6, 0.85],
        [191, 486, 1.97, 0.746],
        [67, 238, -0.909, 1.18],
        [54, 225, -0.341, 0.966],
      ]) {
        leaf(x, y, a, k, k > 1 ? cobalt : '#467f92');
      }
      place(c, 92, 489, 0.142, 0.65, () => blossom(c, pearl, dark));
      place(c, 74, 349, -0.39, 0.522, () => blossom(c, '#eea59a', red));
      place(c, 181, 415, 0.57, 0.719, () => blossom(c, milk, cobalt));
      c.fillStyle = red;
      c.fillRect(173, 733, 69, 69);
      place(c, 207, 766, 0.2, 0.38, () => blossom(c, milk, red));
    },
    0.63,
  );
}
