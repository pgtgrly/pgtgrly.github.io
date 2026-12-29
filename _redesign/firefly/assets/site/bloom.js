/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four rings of petals open in succession. Each separate curl and
// vein is printed on the same small piece of paper for the whole ring.
import {
  backedBy,
  sin,
  cos,
  TAU,
  place,
  paper,
  line,
  brush,
  wash,
  bloom,
  ease,
  oval,
  min,
  max,
} from './paintbox.js';
import { lamp, shell } from './terraces.js';
import { pearl, sprig } from './frog.js';
import { bug } from './pulse.js';

const shades = [
  ['#933d86', '#e8729f', '#f8d9ed', '#5e2a67'],
  ['#6a569f', '#e3b4ec', '#fff9e6', '#59448a'],
  ['#6b93c5', '#fff3dd', '#ffffee', '#8a85b3'],
  ['#ff9f56', '#ffde86', '#fffae8', '#d47b62'],
];

function blade(tints, scale, drop) {
  const [base, pink, rim, shade] = tints;
  return paper(
    130,
    248,
    (c) => {
      c.translate(65, 240);
      const shape = 'M0 2C-71 -115 -36 -159 13 -234C9 -186 89 -120 0 2Z';
      brush(c, shape, wash(c, 0, 0, 0, -220, shade, base, pink, rim), shade, 2);
      c.save();
      c.clip(new Path2D(shape));
      brush(
        c,
        'M1 2C36 -143 -17 -146 13 -232Q95 -122 2 2Z',
        wash(c, 4, -130, 46, -135, rim + '2d', pink + '9b', shade + 'dd'),
      );
      for (let j = -4; j <= 5; j++) {
        c.beginPath();
        c.moveTo(3 + j, -6);
        c.bezierCurveTo(23 + j * 11, -115, -21 + j * 7, -154, 13 + j * 2, -237);
        c.strokeStyle = j === 0 ? rim : shade + '4d';
        c.lineWidth = j === 0 ? 3.2 : 1;
        c.stroke();
      }
      brush(c, 'M-52 -95Q-29 -199 13 -234Q-27 -150 -52 -95', rim + 'ac');
      c.restore();
      line(c, 'M-35 -94Q-46 -154 13 -234', rim, 2.7);
      if (drop) pearl(c, 11, -134, 9.2);
    },
    scale,
  );
}

function pollen(c) {
  for (let j = 0; j < 59; j++) {
    const radius = 12 + 60 * Math.sqrt(j / 59);
    const a = j * 2.39996;
    const x = radius * cos(a),
      y = radius * sin(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(x * 0.78 - y * 0.16, y * 0.63 + x * 0.08, x, y);
    c.strokeStyle = j % 3 === 0 ? '#ffe29c' : '#f7943c';
    c.lineWidth = 1.6;
    c.stroke();
    oval(c, x, y, 3.6, 6.6, j % 4 ? '#ffc43e' : '#fd9033', a + 1.1, '#9c3d3f', 1);
    oval(c, x - 0.6, y - 2, 1.8, 3.8, '#fffb9d', a + 1.1);
  }
  oval(c, 0, 0, 19, 17, bloom(c, 0, -7, 19, '#fded95', '#e96a31', '#6c1736'));
  for (let j = 0; j < 7; j++) {
    const a = (j / 7) * TAU;
    oval(c, 10 * cos(a), 10 * sin(a), 12, 6, '#ffffce', a, '#c89153');
  }
}

function bud(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    brush(
      c,
      'M0 6C-65 -49 -10 -85 -16 -146C50 -84 33 -29 0 6Z',
      wash(c, -34, -55, 40, -66, '#f2b8e7', '#9952a2', '#fd8b98', '#622d6e'),
      '#0e2340',
      3,
    );
    brush(c, 'M0 6 Q-19 -47 14 -103Q16 -70 31 -46Q8 -45 0 6Z', '#ffe4bd96');
    line(c, 'M-22 -39 Q-30 -66 -12 -100 M-1 -23 Q-12 -39 -2 -60', '#ffe5c4', 3);
    brush(
      c,
      'M0 19Q-35 -34 -49 -80Q-4 -50 -1 -1 Q4 -38 46 -72Q38 -2 0 19Z',
      wash(c, -40, -49, 40, -29, '#56ae65', '#1c6957', '#072444'),
      '#033743',
      2,
    );
    line(c, 'M-43 -70Q-19 -28 0 10Q19 -24 42 -62', '#afcb64', 2);
    pearl(c, -21, -31, 8);
  });
}

export function flower(s, k) {
  const d = min(s.low ? 0.93 : 1.65, max(0.75, k * s.sharp));
  const petals = shades.map((h, i) => blade(h, d, i === 2));
  const heart = paper(
    184,
    184,
    (c) => {
      c.translate(92, 92);
      pollen(c);
    },
    d,
  );
  const leaves = paper(
    737,
    469,
    (c) => {
      c.translate(365, 166);
      for (const w of [-1, 1]) {
        const path = w > 0 ? 'M-15 235 C201 242 319 145 263 -37' : 'M18 235C-171 240 -249 169 -276 97';
        line(c, path, '#062838', 15);
        line(c, path, '#5c9859', 9);
        line(c, path, '#d2dc6a', 2);
        sprig(c, 98 * w, 221, w * -0.48, 0.99, w);
        sprig(c, 183 * w, 160, w * -0.96, 0.8, w);
      }
      bud(c, 265, -26, 0.61, 0.89);
      bud(c, -268, 113, -0.35, 0.84);
      pearl(c, 151, 201, 14);
      pearl(c, 180, 189, 8);
      pearl(c, -208, 158, 8);
    },
    d,
  );
  function draw(c, t, age) {
    const breathe = sin(t * 0.96);
    const open = ease(age * 1.52) * (1 - ease((age - 1.67) * 0.86));
    c.drawImage(leaves, -365, -166, 737, 469);
    const y = -3 + 4 * breathe;
    lamp(c, -15, y, 321, '#ff82bb', 0.24 + open * 0.55);
    place(c, -15, y, -0.12 + sin(t * 0.9) * 0.014, 0.95, () => {
      for (let l = 0; l < 4; l++) {
        const n = [17, 14, 11, 8][l];
        const stage = ease((age - l * 0.063) * 1.82) * (1 - ease((age - 1.35 - l * 0.11) * 0.84));
        const k = [1.05, 0.95, 0.765, 0.595][l] * (0.93 + 0.018 * breathe + 0.124 * stage);
        for (let j = 0; j < n; j++) {
          const a = (TAU * (j + 0.15 * l)) / n + 0.08 * stage * (l % 2 ? 1 : -1);
          const z = k * (1 + 0.034 * sin(j * 16.53));
          c.save();
          c.rotate(a);
          c.scale(k * (l === 0 ? 0.8 : 1.12), z);
          c.drawImage(petals[l], -65, -240, 130, 248);
          c.restore();
        }
      }
      const r = 91 + 9 * open;
      c.drawImage(heart, -r, -r, r * 2, r * 2);
      lamp(c, 0, 0, 108 + 110 * open, '#ffdc65', 0.28 + 0.49 * open);
    });
    if (open > 0) {
      c.save();
      c.globalAlpha *= open;
      for (let j = 0; j < 34; j++) {
        const a = j * 2.39 + age * 0.24;
        const dist = 74 + age * (46 + 11 * (j % 7));
        oval(c, -15 + cos(a) * dist, y + sin(a) * dist, 0.86 + (j % 4), 1 + (j % 3), shell);
      }
      c.restore();
    }
    const u = 1 - open;
    bug(
      c,
      19 + u * (212 + 42 * sin(t * 0.7)),
      y - 51 - u * (134 + 34 * cos(t * 1.1)),
      -0.4 + 0.2 * sin(t),
      0.76,
      t,
      open,
      -1,
    );
  }
  return backedBy(draw, heart, leaves, ...petals);
}
