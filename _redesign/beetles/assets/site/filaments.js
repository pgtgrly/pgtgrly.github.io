/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A field of gilt filings, a clockwork sky and chains of dew around the specimen under glass.
import { brush, line, oval, place, wash, bloom, sin, cos, min } from './paintbox.js';
import { piece, gold, dark, light, curved } from './chitin.js';
import { sides, sparkle } from './cabinet.js';

function filings(c, t, lift) {
  for (const d of sides) {
    c.save();
    c.scale(d, 1);
    c.translate(54, -3);
    c.rotate(-0.13);
    for (let j = 0; j < 3; j++) {
      const w = 142 + 45 * j;
      const h = 127 + 24 * j;
      oval(c, 0, 0, w, h, null, 0, j === 1 ? '#f1aa72a8' : '#f1aa7262', 1.7);
      for (let k = 0; k < 9; k++) {
        const a = ((t * 0.48 + j * 0.91 + k * 0.22 + 2 * lift) % 2.5) - 1.25;
        const x = w * cos(a),
          y = h * sin(a);
        // Orient every filing along the tangent to its field line.
        const angle = Math.atan2(w * sin(a), h * cos(a));
        const opacity = min(1, (1.25 - Math.abs(a)) * 8);
        place(c, x, y, angle, 1.23, () => {
          c.globalAlpha *= opacity;
          line(c, 'M0 -5.5V5.5', j % 2 ? '#ff9a4f' : '#fff1ae', 2.65);
          oval(c, 0, -5.6, 1.71, 2.1, light);
        });
      }
    }
    c.restore();
  }
}
function orrery(c, t, lift) {
  for (let i = 0; i < 3; i++) {
    const r = 184 + 34 * i;
    const h = 91 + 27 * i;
    const a = t * (0.62 + 0.15 * i) + i * 2.72 + lift * 1.62;
    place(c, 0, 0, -0.87 + i * 1.19 + 0.056 * sin(t * 0.98), 1, () => {
      oval(c, 0, 0, r, h, null, 0, '#efb37789', 1.56);
      for (const d of sides) {
        const x = cos(a) * r * d,
          y = sin(a) * h * d;
        curved(c, x, y, d > 0 ? 8 : 5, d > 0 ? 8 : 5, i === 1 ? '#f8a452' : '#b9dbfd');
        if (d > 0) sparkle(c, x - 3, y - 2, 16, 0.66);
      }
    });
  }
}
function dew(c) {
  const drop = 'M0 -17C-3 -7 -13 -3 -11 6C-9 18 10 18 11 6C13 -3 3 -7 0 -17Z';
  brush(c, drop, bloom(c, 4, 9, 24, '#ecffde', '#49cfcb', '#07738d', '#0a2141'), '#a5fdef', 1.1);
  oval(c, -5, 1, 2.3, 4.4, '#fffdea', 0.39);
  oval(c, 1, 10, 3, 1.7, '#e2ffea', -0.23);
}
function stream(c, t, lift, droplet) {
  for (const d of sides) {
    for (let i = 0; i < 7; i++) {
      const u = (t * (0.31 + 0.019 * i) + i * 0.673 + d * 0.073 + 0.4 + lift * 0.22) % 1;
      const x = d * (163 + 97 * sin(u * 3.8 + 0.26) + 13 * cos(i + 2.7 * u));
      const y = -176 + u * u * 405;
      const k = (0.38 + 0.76 * u) * min(1, 9 - 9 * u);
      place(c, x, y, 0.54 * d * cos(4 * u), k, () => {
        c.globalAlpha *= min(1, u * 8);
        droplet(c);
      });
    }
  }
}
function bubbles(c, t, lift) {
  for (const d of sides) {
    for (let i = 0; i < 8; i++) {
      const u = (0.4 + t * (0.21 + 0.016 * i) + i * 0.671 + d * 0.14 + lift * 0.15) % 1;
      const x = d * (143 + 132 * sin(u * 3.6 + 0.037) + 12 * cos(t * 1.7 + i * 3));
      const y = 139 - u * 331;
      const r = (4 + (i % 4) * 2.1) * Math.max(0, sin(u * Math.PI)) ** 0.5;
      oval(c, x, y, r, r, '#8ef8ff10', 0, '#f6bb8eaf', 1.1);
      oval(c, x - 0.37 * r, y - 0.55 * r, 0.37 * r, 0.17 * r, '#fff8d7', -0.68);
    }
  }
}
export function field() {
  let drop;
  return (c, motion, t, lift) => {
    if (motion === 'attract') filings(c, t, lift);
    else if (motion === 'orbit') orrery(c, t, lift);
    else if (motion === 'pour') stream(c, t, lift, (drop ??= piece(-14, -20, 28, 40, dew)));
    else if (motion === 'pop') bubbles(c, t, lift);
  };
}

// The little clockwork penguin peeks above the letter rail once the wings have lifted.
function bird(c) {
  oval(
    c,
    0,
    2,
    39,
    48,
    bloom(c, -11, -29, 70, '#398ca7', '#162039', '#0f0d20'),
    0,
    gold(c, -38, -24, 38, 35),
    3.1,
  );
  brush(
    c,
    'M0 -19C-9 -39 -31 -25 -28 -4Q-24 7 -28 18C-33 51 33 51 28 18Q24 7 28 -4C31 -25 9 -39 0 -19Z',
    wash(c, -19, -8, 13, 31, '#fffbd5', '#fff5ed', '#e3af65'),
  );
  for (const d of sides) {
    curved(c, 14 * d, -8, 5.2, 7, '#15284b');
    oval(c, 18 * d, 3.4, 6.2, 3.4, '#f4915b');
  }
  brush(c, 'M-11 2Q0 -6 11 2L0 10Z', gold(c, -9, -2, 6, 12), dark, 1.1);
  brush(c, 'M-29 13Q0 25 29 13Q28 28 0 25Q-28 28 -29 13Z', '#ba3320', dark, 1);
  line(c, 'M-18 18Q0 23 18 18', '#ffe7b3', 1.5);
}
let penguin;
export function cameo(c, t, lift) {
  if (lift < 0.02) return;
  penguin ??= piece(-45, -51, 90, 105, bird);
  c.save();
  c.beginPath();
  c.rect(-80, 68, 160, 133);
  c.clip();
  place(c, 0, 248 - 102 * lift, 0.048 * cos(t * 2.72), 1, () => {
    for (const d of sides) {
      const a = 0.22 + 0.26 * cos(t * 3.36 + d);
      oval(c, d * 37, 15, 12, 27, '#172331', 0.61 * d + a, gold(c, 8, -3, 10, 65), 2.2);
    }
    penguin(c);
    sparkle(c, -12, -40, 10, 0.61);
  });
  c.restore();
}
