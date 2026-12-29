/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each pair of wings pivots at the thorax. The narrow hindwing tails
// follow a little later, like pennants in the slipstream.
import {
  backedBy,
  sin,
  cos,
  min,
  max,
  place,
  paper,
  line,
  brush,
  oval,
  bloom,
  wash,
  ease,
  random,
} from './paintbox.js';
import { lamp, deep } from './terraces.js';
const cypress = '#023f4a',
  raisin = '#6a284c',
  rose = '#da6876',
  flax = '#ffebb4';

function ocellus(c, x, y, k, a) {
  place(c, x, y, a, k, () => {
    brush(c, 'M-43 -10Q-13 -39 30 -16 C64 1 19 45 -18 24 Q-39 14 -43 -10Z', flax, '#21595d', 3);
    oval(c, 2, -1, 32, 22, raisin, -0.16, rose, 3);
    oval(c, 5, -2, 23, 18, '#061b36', -0.33, '#ddaf5e', 3);
    oval(c, 0, 0, 10, 15, '#7dc5c4', 0.7);
    oval(c, -4, 1, 4, 11, flax, 0.82);
    oval(c, 18, -8, 5, 3, '#fffce4');
    line(c, 'M-50 -1Q-29 44 23 31', '#167665', 3);
  });
}

function fore(c) {
  const shape = 'M0 -10Q77 -108 306 -126Q326 -119 308 -93Q289 32 216 64Q154 80 93 39L-2 16Z';
  brush(c, shape, wash(c, 9, -82, 204, 52, '#5cb68b', '#bce18e', '#e2f698', '#b3eea2', '#5dc4a4'), deep, 4);
  brush(
    c,
    'M1 -7Q77 -109 306 -126Q321 -123 315 -102Q198 -109 47 -28L7 7Z',
    wash(c, 0, 0, 295, -111, raisin, rose, raisin),
    deep,
    2.5,
  );
  line(c, 'M35 -21Q155 -91 303 -107', '#ffb895', 4.5);
  line(c, 'M12 -11Q133 -100 288 -116', '#f9af7d', 2);
  const veins =
    'M10 3Q98 9 169 -18Q239 -60 297 -100 M74 2Q172 -51 253 -87 M141 -12Q160 -6 180 9L230 47 M193 -33L275 -23 M221 -53L296 -56M96 3L139 48M142 -12L160 48M125 -27L202 -74M183 11L251 24';
  line(c, veins, '#54996b', 4);
  line(c, veins, '#f7fab7', 1.25);
  brush(c, 'M71 22C222 101 280 10 307 -90C280 83 173 107 71 22Z', '#22868888');
  line(c, 'M72 21C222 99 279 13 308 -91', '#fffdb0', 3.8);
  line(c, 'M138 45Q266 99 307 -86', '#52795a', 2);
  ocellus(c, 153, -37, 0.91, -0.51);
  for (let j = 0; j < 11; j++)
    oval(c, 224 + 6.9 * j, 38 - 3.7 * j - 0.73 * j * j, 2 + j * 0.08, 4, flax, 0.76);
}

function hind(c) {
  const shape =
    'M6 1C89 -22 203 -37 221 18Q247 67 188 130C160 158 176 199 158 239Q138 280 147 337C86 306 125 240 113 211C-12 200 1 72 6 1Z';
  brush(c, shape, wash(c, 12, 105, 205, 58, '#457773', '#85be83', '#c8ed79', '#aff9a5', '#63cbac'), deep, 3);
  brush(
    c,
    'M113 211Q172 194 200 111C160 153 176 202 158 239Q138 280 147 337C86 306 125 240 113 211Z',
    wash(c, 108, 226, 169, 245, cypress, rose, '#ffc79e', raisin),
    deep,
    2,
  );
  line(c, 'M114 219Q160 202 184 151M146 226Q125 266 138 313', flax, 3);
  const veins =
    'M12 11Q35 78 111 182M24 15L65 190M14 11Q110 83 139 169 M56 15L199 118 M90 53L192 83M41 43L30 145M94 76L151 165M136 42L214 66';
  line(c, veins, '#428957', 4.5);
  line(c, veins, '#fbffab', 1.25);
  line(c, 'M22 146Q101 246 183 122', '#fffbb2', 4.2);
  line(c, 'M37 170Q128 255 194 113', '#714655', 4);
  ocellus(c, 110, 113, 1.08, 0.71);
  for (let j = 0; j < 7; j++)
    oval(c, 55 + j * 16, 165 - 18 * cos(j * 0.98), 3, 5, '#ffffb9', -0.27 + j * 0.1);
}

function antenna(c) {
  line(c, 'M2 -27Q17 -70 62 -108', raisin, 4);
  for (let j = 0; j < 19; j++) {
    const u = j / 19,
      x = 2 + 30 * u + 29 * u * u,
      y = -27 - 86 * u + 5 * u * u;
    const size = 3 + 13 * sin(u * 3.1);
    c.beginPath();
    c.moveTo(x + size, y - size * 0.21);
    c.lineTo(x, y);
    c.lineTo(x - 3, y - size);
    c.strokeStyle = j % 2 ? '#df952e' : flax;
    c.lineWidth = 2;
    c.stroke();
  }
}
function thorax(c) {
  for (let j = 0; j < 9; j++) {
    const k = 1 - j * 0.075;
    oval(
      c,
      0,
      16 + 13 * j,
      25 * k,
      17 * k,
      wash(c, -23 * k, 0, 22 * k, 0, '#855443', '#fcd980', flax, '#b3754d'),
      0,
      raisin,
      1.8,
    );
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    antenna(c);
    oval(c, 13, -35, 8, 11, '#14243d', 0.1, '#ffdb83', 2);
    oval(c, 14, -39, 2, 2, flax);
    c.restore();
  }
  oval(
    c,
    0,
    -3,
    24,
    43,
    wash(c, -21, 4, 24, 0, '#c88441', '#fff1b6', '#fffdec', '#f3cea3', '#95604d'),
    0,
    '#753949',
    2.8,
  );
  const roll = random(22001);
  for (let j = 0; j < 178; j++) {
    const u = roll() * 6.28,
      k = Math.sqrt(roll());
    oval(c, k * cos(u) * 22, -3 + k * sin(u) * 39, 1.1, 4, j & 1 ? '#ffe4b797' : '#cc954964', sin(u) * 0.24);
  }
}

export function moth(s, k) {
  const d = min(s.low ? 0.96 : 1.51, max(0.78, k * s.sharp));
  const upper = paper(
    336,
    217,
    (c) => {
      c.translate(6, 139);
      fore(c);
    },
    d,
  );
  const lower = paper(
    253,
    395,
    (c) => {
      c.translate(7, 42);
      hind(c);
    },
    d,
  );
  const velvet = paper(
    153,
    257,
    (c) => {
      c.translate(76, 122);
      thorax(c);
    },
    d,
  );
  const moon = paper(
    632,
    556,
    (c) => {
      c.translate(316, 245);
      lamp(c, 0, 0, 232, '#9cffff', 0.54);
      oval(
        c,
        0,
        0,
        169,
        169,
        bloom(c, -45, -48, 236, '#fffbe7', '#fff8d7', '#ffe5a8', '#e79e60'),
        0,
        '#fffbd4',
        4,
      );
      const roll = random(307);
      for (let i = 0; i < 49; i++) {
        const a = roll() * 6.28,
          r = Math.sqrt(roll()) * 136,
          z = 2 + roll() ** 2 * 23;
        oval(c, r * sin(a), r * cos(a), z, z, '#c8844733', 0, '#fffcdf55', 2);
      }
      for (const radius of [182, 186, 208]) {
        oval(c, 0, 0, radius, radius, null, 0, '#a8ffd98c', radius === 182 ? 2.2 : 0.8);
      }
      for (let j = 0; j < 44; j++) {
        const a = (j * 6.283) / 44,
          r = j % 11 === 0 ? 6 : 1.8;
        oval(c, 197 * cos(a), 197 * sin(a), r, 1.7 * r, '#fff1a1', a + 1.57);
      }
    },
    d,
  );
  function draw(c, t, age) {
    c.drawImage(moon, -316, -280, 632, 556);
    const spread = ease(age * 1.64) * (1 - ease((age - 1.44) * 0.91));
    const wing = 0.79 + 0.082 * cos(t * 2.1) + 0.16 * spread;
    const rise = 12 * sin(t * 1.36) + spread * 16;
    place(c, 0, -53 - rise, sin(t * 0.73) * 0.084, 1, () => {
      for (const flip of [-1, 1]) {
        c.save();
        c.scale(flip, 1);
        c.save();
        c.scale(0.91 + 0.06 * spread, 0.89);
        c.rotate(-0.039 + 0.05 * sin(t * 1.52) - spread * 0.29);
        c.drawImage(lower, -7, -41, 253, 395);
        c.restore();
        c.scale(wing, 1);
        c.rotate(-0.038 + 0.096 * sin(t * 2.1) - spread * 0.175);
        c.drawImage(upper, -7, -137, 336, 217);
        c.restore();
      }
      c.drawImage(velvet, -76, -122, 153, 257);
    });
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4 + t * 0.48;
      lamp(
        c,
        (266 + sin(j * 5.9) * 58) * cos(a),
        sin(a) * 200,
        16 + 7 * cos(a * 5),
        '#ffec76',
        0.6 + 0.28 * sin(t + j),
      );
    }
  }
  return backedBy(draw, upper, lower, velvet, moon);
}
