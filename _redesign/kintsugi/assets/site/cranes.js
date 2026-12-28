/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cranes in the low sun. The iron red overglaze sits between
// waves of cobalt and a cloud collar just under the lip.
import { brush, line, place, oval, paper, random, sin, cos, wash, PI } from './paintbox.js';
import { dark, milk, cobalt, gold, red, blossom } from './brushwork.js';

function plumage(c, underside) {
  const ink = underside ? '#78909b' : milk;
  // Secondary feathers nest inside the long, black-tipped primaries.
  brush(
    c,
    'M-58 9 Q-132 -93 -120 -163Q-91 -148 -85 -130Q-82 -162 -68 -149Q-54 -175 -47 -135Q-30 -168 -30 -120Q-19 -138 1 -44L13 -4Z',
    ink,
    dark,
    3,
  );
  for (let i = 0; i < 11; i++) {
    const a = -0.91 + i * 0.126;
    place(c, -25 + i * 1.56, -29 + i * 0.57, a, 1 - i * 0.027, () => {
      brush(c, 'M-15 -11C-25 -72 -18 -164 1 -182Q15 -143 13 -83Q10 -43 7 -18Z', i < 5 ? dark : ink, dark, 2);
      line(c, 'M-4 -33Q-7 -121 0 -164', i < 5 ? gold : cobalt, 1.7);
    });
  }
  brush(
    c,
    'M8 4Q12 -31 -21 -96Q-17 -66 -35 -82Q-39 -62 -63 -74Q-72 -52 -87 -62Q-84 -41 -103 -49Q-81 -6 -46 6Z',
    ink,
    cobalt,
    2,
  );
  for (let i = 0; i < 7; i++) {
    line(c, 'M-35 1Q' + (-43 - i * 6) + ' -14 ' + (-43 - i * 6) + ' ' + (-73 + i * 6), cobalt, 1.8);
  }
}
function crane(c, scale) {
  place(c, -13, -3, 0.32, 0.88, () => plumage(c, true));
  brush(
    c,
    'M-39 -9Q-12 -18 30 -11C103 -14 108 -101 179 -87L176 -67C129 -75 118 -8 52 15Q4 25 -71 1Z',
    milk,
    dark,
    3.8,
  );
  brush(c, 'M19 -5C110 -13 103 -100 174 -85L159 -77Q132 -71 106 -37Q75 2 32 11Z', dark);
  brush(c, 'M166 -77L194 -81L253 -68L184 -66Z', gold, dark, 2.7);
  oval(c, 173, -79, 21, 10, milk, -0.118, dark, 2.5);
  oval(c, 165, -85, 13, 6, red, -0.217);
  oval(c, 181, -78, 3.4, 3.4, dark);
  line(c, 'M-41 -1L-161 19L-231 19M-37 7L-127 27L-227 36', dark, 4);
  brush(c, 'M0 2Q-37 31 -115 17L-79 4L-132 11Q-93 -12 -16 -15Z', dark);
  place(c, -28, 14, -0.163, -scale, () => plumage(c, false));
  brush(c, 'M22 -4Q-37 -1 -83 16Q-28 -4 -111 -8Q-60 -19 1 -18Z', milk, dark, 2.4);
}
function fans(c) {
  for (let j = 0; j < 5; j++)
    for (let i = -1; i < 21; i++) {
      const x = i * 98 + (j % 2) * 49;
      const y = 719 + j * 36 + 21 * sin(x / 133);
      for (let s = 0; s < 5; s++) {
        c.beginPath();
        c.arc(x, y, 52 - s * 9, PI, 0);
        c.fillStyle = s % 2 ? '#204775' : dark;
        c.fill();
        c.strokeStyle = s % 3 ? milk : gold;
        c.lineWidth = s ? 1.6 : 3.5;
        c.stroke();
      }
    }
}
export function flight() {
  return paper(
    1960,
    896,
    (c) => {
      const rnd = random(1208);
      c.fillStyle = wash(c, 0, 0, 0, 896, '#f0d7a8', milk, '#fff9e7', '#dfdbbc', milk);
      c.fillRect(0, 0, 1960, 896);
      for (const x of [309, 947, 1579]) {
        oval(c, x, 472, 172, 166, red, 0.1, gold, 5);
        for (let i = 0; i < 54; i++) {
          const a = rnd() * 2 * PI,
            r = rnd() * 144;
          oval(c, x + cos(a) * r, 472 + sin(a) * r, rnd() * 30, 1.51, '#fdbc6372');
        }
      }
      for (let i = 0; i < 52; i++) {
        const x = rnd() * 1930,
          y = rnd() * 420 + 182;
        oval(c, x, y, 29 + rnd() * 64, 2.1, gold);
        oval(c, x + 64, y + 12, 31 + rnd() * 36, 1.4, '#b2763e');
        if (i % 4 === 0) oval(c, x - 62, y - 10, 49, 2, gold);
      }
      for (let i = 0; i < 8; i++) {
        place(c, i * 245, 286 + (i % 3) * 29, -0.178, 0.31, () => blossom(c, gold, dark));
        if (i % 2) place(c, i * 245, 636, 0.072, 0.35, () => blossom(c));
      }
      for (const x of [302, 970, 1617]) {
        place(c, x, 471, -0.14, 0.887, () => crane(c, 0.912));
        place(c, x + 151, 595, -0.31, 0.415, () => crane(c, 0.735));
      }
      fans(c);
      for (const [y, tint, width] of [
        [14, dark, 41],
        [52, gold, 12],
        [105, cobalt, 64],
        [154, gold, 9],
        [185, dark, 6],
        [811, gold, 14],
        [830, dark, 14],
        [853, red, 25],
        [879, gold, 16],
      ]) {
        c.fillStyle = tint;
        c.fillRect(0, y - width * 0.5, 1960, width);
      }
      for (let i = 0; i < 28; i++) {
        place(c, i * 70, 102, 0.784, 0.253, () => blossom(c, milk, gold));
        oval(c, i * 70 + 35, 104, 6, 7, gold);
        place(c, i * 70, 176, 0, 0.218, () => {
          brush(c, 'M-147 0L0 167L147 0Z', gold);
          brush(c, 'M-107 0L0 118L107 0Z', cobalt);
          oval(c, 0, 42, 33, 31, milk);
        });
      }
    },
    0.64,
  );
}
