/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lacquer ferry. Two little wind-up figures bow to a bell, and a paper sunshade carries the studio seal.
import { draw as stamp } from './marks.js';
import { spelling } from './words.js';
import {
  sin,
  cos,
  TAU,
  clip,
  ease,
  random,
  place,
  line,
  brush,
  wash,
  bloom,
  oval,
  shadow,
} from './paintbox.js';
import { block } from './stock.js';

const COPPER = '#562211',
  EDGE = '#351911';
const ivory = ['#fffce4', '#ffdfa4', '#b77c49'];
const persimmon = ['#ffc455', '#fa6a1b', '#941f10'];
const peacock = ['#5ba799', '#1b686d', '#062737'];
const wood = ['#fbbf63', '#bf6532', '#61200f'];

function lacquer(c, x, y, w, h, r, pal) {
  const panel = new Path2D();
  panel.roundRect(x, y, w, h, r);
  brush(c, panel, wash(c, x + w * 0.14, y, x + w * 0.42, y + h, ...pal), EDGE, 2.6);
  const glint = new Path2D();
  glint.moveTo(x + w * 0.14, y + 6);
  glint.quadraticCurveTo(x + w * 0.24, y + 3, x + w * 0.65, y + 4);
  line(c, glint, '#fff7c389', 2.3);
}

function screen(c, eyes, bot) {
  const w = bot ? 129 : 96,
    h = bot ? 85 : 69;
  lacquer(c, -w / 2, -h / 2, w, h, h * 0.38, ['#7b5942', '#130f13', '#011521']);
  oval(c, -3, -h * 0.15, w * 0.41, h * 0.28, '#fff3e916', -0.12);
  for (const d of [-1, 1]) {
    const x = d * w * 0.206;
    oval(c, x, 2, 12 * eyes + 1, 20 * eyes + 2, '#ffdca236');
    oval(c, x, 2, 7 + 4 * (1 - eyes), (bot ? 17 : 13) * eyes + 1.6, '#ffefb4');
    oval(c, x - 1, -3 * eyes, 4, 6 * eyes, '#fffef4');
  }
  if (!bot) oval(c, 0, 21, 5.5, 3.5, '#e67e2a');
}

function robot(c, t, k) {
  const turn = sin(2.2 * t),
    reach = 0.4 * sin(t * 2.8) - k * 0.6;
  for (const d of [-1, 1]) {
    lacquer(c, d * 23 - 13, -37, 26, 47, 9, peacock);
    lacquer(c, d * 25 - 23, -13, 46, 23, 10, persimmon);
  }
  lacquer(c, -45, -103, 90, 82, 29, persimmon);
  lacquer(c, -26, -81, 52, 40, 11, ivory);
  for (let i = 0; i < 3; i++) line(c, 'M-14 ' + (-55 - i * 6) + 'h28', COPPER, 2.5);
  for (const d of [-1, 1]) {
    c.save();
    c.translate(d * 41, -76);
    c.scale(d, 1);
    c.rotate(d === 1 ? reach - 0.91 : 0.34 + turn * 0.16);
    lacquer(c, -4, -9, 56, 24, 10, peacock);
    lacquer(c, 20, -12, 18, 30, 10, persimmon);
    oval(c, 53, 3, 19, 18, wash(c, 40, -17, 61, 20, ...ivory), 0, COPPER, 2.5);
    line(c, 'M57 -8Q44 2 57 13', COPPER, 3);
    c.restore();
  }
  place(c, 0, -157 + 3 * turn + k * 21, -0.09 + 0.06 * sin(t * 2) + k * 0.21, 1, () => {
    for (const d of [-1, 1]) lacquer(c, d * 79 - 11, -18, 22, 50, 10, persimmon);
    line(c, 'M1 -54L14 -102L44 -108', '#1b100e', 7);
    line(c, 'M0 -53L13 -104L44 -110', '#ffdb88', 2);
    oval(c, 43, -108, 13, 13, bloom(c, 38, -113, 16, ...persimmon), 0, COPPER, 2.4);
    lacquer(c, -79, -64, 158, 132, 54, persimmon);
    line(c, 'M-67 37Q-51 66 26 62', '#ffc45e', 2);
    screen(c, clip(4 - 5 * sin(2 * t + 0.16) - 0.7 * k), true);
  });
}

function dog(c, t, k) {
  // The tail is a length of bent wire with a bead crimped on the end.
  const wag = sin(t * 6.4);
  place(c, 65, -54, 0.27 * wag - 0.2 * k, 1, () => {
    line(c, 'M-7 10Q42 8 32 -40C24 -97 88 -88 71 -45Q61 -20 51 -42', EDGE, 7);
    line(c, 'M-8 9Q40 6 30 -41C22 -99 86 -89 69 -46Q59 -22 49 -43', '#ffdb8c', 2.7);
    oval(c, 49, -43, 7, 7, '#fb862c');
  });
  for (const a of [-30, 44]) {
    lacquer(c, a - 8, -40, 24, 43, 10, peacock);
    lacquer(c, a - 15, -10, 36, 19, 8, ivory);
  }
  lacquer(c, -62, -95, 143, 72, 35, ivory);
  lacquer(c, 28, -89, 43, 53, 19, peacock);
  lacquer(c, -61, -95, 47, 69, 19, peacock);
  lacquer(c, -84, -100, 85, 26, 9, persimmon);
  oval(c, -42, -69, 12, 12, bloom(c, -46, -73, 16, '#fff7b6', '#ffc45f', '#ae4819'), 0, EDGE, 2);
  place(c, -51, -134 + 2 * wag + k * 25, 0.14 + 0.18 * sin(t * 1.6) + 0.25 * k, 0.99, () => {
    lacquer(c, -62, -52, 124, 104, 38, ivory);
    place(c, 56, -41, -0.22 + wag * 0.09 - 0.5 * k, 1, () => {
      brush(
        c,
        'M-17 5C10 -26 57 -7 55 45Q51 93 16 76Q3 49 -17 5',
        wash(c, -3, 5, 30, 80, ...peacock),
        EDGE,
        3,
      );
      line(c, 'M3 4Q37 9 39 46', '#add7b777', 2.6);
    });
    screen(c, clip(4 - 5 * sin(1.8 * t + 1.52)), false);
  });
}

function hull(c) {
  c.translate(380, 80);
  const r = random(272);
  brush(
    c,
    'M-362 -60 Q-270 -24 -165 -40L175 -40Q303 -31 360 -62L284 57Q266 81 221 84L-195 84Q-265 83 -299 41Z',
    wash(c, 0, -50, 0, 86, '#a72811', '#d2501e', '#6d170e', '#291510'),
    EDGE,
    5,
  );
  brush(
    c,
    'M-362 -60Q-219 -94 257 -67Q334 -69 360 -62Q275 19 0 11Q-254 15 -362 -60',
    wash(c, 0, -80, 0, 19, '#803013', '#f4af55', '#864427'),
    COPPER,
    3,
  );
  for (let i = -9; i <= 9; i++) {
    const d = i * 31;
    const end = 10 - 55 * (i / 10) ** 2;
    line(c, 'M' + d + ' -65L' + d * 1.04 + ' ' + end, '#53261297', 2);
    line(c, 'M' + (d + 3) + ' -65L' + (3 + d * 1.04) + ' ' + end, '#ffe4a493', 1.3);
  }
  for (let i = 0; i < 130; i++) {
    const d = r() * 530 - 265,
      y = 24 + r() * 38;
    line(c, 'M' + d + ' ' + y + 'q13 ' + (r() * 2.3 - 1.2) + ' 23 -2', '#ffdc7458', 0.8);
  }
  const lip = 'M-361 -62Q-277 16 0 13Q272 15 359 -62';
  line(c, lip, EDGE, 13);
  line(c, lip, '#e39939', 7);
  line(c, lip, '#ffe89f', 2);
  line(c, 'M-306 15Q-160 97 312 12', '#ffbc5c', 3);
  for (let j = -8; j <= 8; j++) {
    const x = j * 34,
      y = 33 - 22 * (j / 8) ** 2;
    oval(c, x, y, 4.8, 4.2, '#592013');
    oval(c, x, y - 1, 3.7, 3.2, '#ffcd6e');
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = (264 + j * 5) * d;
      line(c, 'M' + x + ' -29l' + d * 7 + ' 27', '#5d2b11', 5);
      line(c, 'M' + x + ' -29l' + d * 7 + ' 25', '#ffe3a3', 3.3);
    }
  }
}

// The bright face of the parasol and the inlay along the waterline are dipped together.
const cinnabar = ['#ac271f', '#de4532', '#fb8e4b', '#b62818'];
const indigo = ['#152e57', '#265183', '#9ed9de', '#153a5e'];
const iris = ['#5d255f', '#903365', '#ffc578', '#7b2657'];
const celadon = ['#0b5c56', '#128177', '#afeacc', '#075f60'];
function dyes(app) {
  switch (app.motion) {
    case 'attract':
      return indigo;
    case 'orbit':
      return iris;
    case 'pour':
      return celadon;
    default:
      return cinnabar;
  }
}
function parasol(app) {
  const ink = dyes(app);
  return block(
    300,
    300,
    (c) => {
      c.translate(150, 150);
      shadow(c, 10, 1, 8, '#11101693');
      oval(c, 0, 0, 135, 135, '#fe6842', 0, '#49160e', 4);
      c.shadowColor = 'transparent';
      for (let i = 0; i < 40; i++) {
        place(c, 0, 0, (i * TAU) / 40, 1, () => {
          brush(c, 'M0 0L-10.58 -134L10.58 -134Z', ink[i % 2], ink[2], 1);
          brush(c, 'M0 0L0 -134L10.58 -134Z', '#1305112b');
          oval(c, 0, -127, 3.2, 3.2, '#ffe294');
        });
      }
      oval(c, 0, 0, 102, 102, '#ffebc4', 0, COPPER, 1.8);
      oval(c, 0, 0, 93, 93, '#fff2d6', 0, ink[3], 1.6);
      c.fillStyle = ink[3];
      stamp(c, app, 0, 0, 153);
    },
    1.45,
  );
}

// Three kinds of moving inlay. Each stays inside the same curved gold fillet.
function inlay(c, app, t, bow, open) {
  const inks = dyes(app);
  const board = new Path2D('M-213 103Q0 131 213 103L191 148Q0 182 -191 148Z');
  brush(c, board, wash(c, 0, 110, 0, 174, inks[0], inks[1], inks[0]), '#ffc66e', 4);
  c.save();
  c.clip(board);
  const gold = '#ffd08a',
    rice = '#fff4cc';
  if (app.motion === 'attract') {
    // Gold filings race to the two silver tips of the magnet.
    for (const side of [-1, 1]) {
      place(c, 0, 132, 0, 1, () => {
        c.scale(side, 1);
        for (let j = 0; j < 4; ++j) {
          const curve = new Path2D();
          curve.moveTo(27, 5);
          curve.quadraticCurveTo(78, -38 + 26 * j, 212, -16 + j * 6);
          line(c, curve, '#f7e1b454', 2.4);
          for (let i = 0; i < 4; i++) {
            const p = (i + ((j * 0.13 + t * (open ? 1.5 : 0.68)) % 1)) / 4;
            const q = 1 - p;
            const x = 212 * q * q + 156 * p * q + 27 * p * p;
            const y = (-16 + j * 6) * q * q + 2 * (-38 + 26 * j) * p * q + 5 * p * p;
            oval(c, x, y, 7, 3, j % 2 ? gold : rice, 0.07 * (j - 2));
          }
        }
      });
    }
    oval(c, 0, 137, 26, 26, rice, 0, gold, 3);
    c.fillStyle = inks[0];
    stamp(c, app, 0, 137 + bow * 2, 41);
  } else if (app.motion === 'orbit') {
    // A gold moon crosses three tilted orbits, with silver beads passing behind it.
    const pass = [];
    for (let k = 0; k < 3; k++) {
      const tilt = (k - 1) * 0.115;
      const a = t * (1.7 + 0.33 * k) + (k - 1) * 2.3 + bow * 0.5;
      const r = 85 + k * 45;
      oval(c, 0, 136, r, 19, null, tilt, '#ffdea5be', 2);
      pass.push({ x: r * cos(a), y: 136 + 19 * sin(a) + tilt * r * cos(a), z: sin(a) });
    }
    const bead = (p) => oval(c, p.x, p.y, 7, 7, rice, 0, inks[0], 2);
    pass.filter((p) => p.z < 0).forEach(bead);
    oval(c, 0, 135, 24, 24, bloom(c, -8, 129, 34, rice, gold, '#de591d'), 0, inks[0], 3);
    pass.filter((p) => p.z >= 0).forEach(bead);
    for (let i = -3; i <= 3; i++)
      if (i) {
        const x = 55 * i,
          y = 132 + 8 * sin(1.4 * t + i);
        place(c, x, y, 0, open ? 1.32 : 1, () =>
          brush(c, 'M0 -9Q2 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-2 -1 0 -9', rice),
        );
      }
  } else {
    // Falling pearls above overlapping blue ocean wave fans.
    for (let j = -6; j < 7; j++) {
      const p = (t * (open ? 1.48 : 0.92) + (j + 6) * 0.57) % 1;
      oval(c, 32 * j, 95 + 49 * p, 3.6, 7.2, rice);
    }
    for (let i = 0; i < 3; i++) {
      for (let j = -5; j <= 5; j++) {
        const x = 46 * j + 23 * (i % 2) + 6 * sin(t + i);
        const y = 150 + 14 * i + 6 * cos(j * 0.8 + t * 2) + bow * 7 - 13 * (j / 4) ** 2;
        oval(c, x, y, 26, 26, inks[i % 2], 0, rice, 2.8);
        oval(c, x, y, 18, 18, null, 0, gold, 2.8);
        oval(c, x, y, 10, 10, null, 0, rice, 2.6);
      }
    }
  }
  c.restore();
  line(c, board, '#ffdf82', 3);
}

function letter(c, tile) {
  lacquer(c, -26, -30, 52, 60, 5, ivory);
  c.fillStyle = '#64220f';
  c.font = '700 37px "Kaisei Decol",serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(tile, 0, 0, 46);
  c.strokeStyle = '#8e300c';
  c.lineWidth = 0.92;
  c.strokeRect(-22, -26, 44, 52);
}
function bell(c, t, k) {
  c.save();
  c.translate(300, -119);
  c.rotate(k * sin(t * 8) + 0.1 * cos(1.1 * t));
  line(c, 'M0 0v40', '#d42713', 6);
  line(c, 'M1 0v40', '#f50330', 2);
  brush(c, 'M-24 52Q0 -2 24 52L29 78H-29Z', wash(c, -24, 52, 29, 55, ...wood), EDGE, 2.5);
  oval(c, 0, 78, 30, 7, '#441e0f', 0, '#ffdd81', 3);
  line(c, 'M0 77v28', '#dc461d', 4);
  oval(c, 0, 104, 8, 8, '#f7c568', 0, EDGE, 2);
  c.restore();
}

export function ferry() {
  const stock = new Map();
  let deck,
    parasolFor,
    umbrella,
    heard = -100,
    opened = false;
  function ring(s) {
    heard = s.t;
    opened = !opened;
  }
  function draw(s) {
    const { c, app, t } = s;
    if (!deck) deck = block(760, 186, hull, 1.45);
    if (app && parasolFor !== app) {
      parasolFor = app;
      if (!stock.has(app)) {
        if (stock.size >= 4) stock.delete(stock.keys().next().value);
        stock.set(app, parasol(app));
      }
      umbrella = stock.get(app);
    }
    const elapsed = t - heard;
    const bow = Math.exp(-elapsed * 1.35) * sin(6 * elapsed);
    const k = Math.exp(-elapsed * 1.85);
    // The rollers follow the same rocking motion, including the hanging bell.
    place(c, 3 * sin(0.68 * t), 36 + 5 * cos(1.54 * t), 0.03 * sin(1.38 * t), 1, () => {
      oval(c, 12, 106, 291, 69, '#001b29a9');
      if (app) {
        line(c, 'M-3 36L10 -208', EDGE, 16);
        line(c, 'M-4 36L9 -208', '#d8a767', 9);
        place(c, 7, -203, -0.04 + 0.1 * cos(0.9 * t) + bow, 0.97, () =>
          c.drawImage(umbrella, -150, -150, 300, 300),
        );
      }
      c.drawImage(deck, -380, 5, 760, 186);
      line(c, 'M300 54Q306 -130 274 -130L322 -129', EDGE, 13);
      line(c, 'M300 54Q306 -130 274 -130L322 -129', '#e2a24e', 7);
      bell(c, t, k);
      oval(c, -131, 59, 92, 15, '#37131c99');
      oval(c, 170, 59, 98, 15, '#37131c99');
      place(c, -149, 53, 0.015, 1.13, () => robot(c, t, bow));
      place(c, 147, 55, -0.022, 0.99, () => dog(c, t, bow));
      const { before, after } = spelling(app);
      const letters = opened ? after : before;
      if (app && !letters) inlay(c, app, t, bow, opened);
      for (let i = 0; i < letters.length; i++) {
        const x = (i - 0.5 * (letters.length - 1)) * 64;
        place(
          c,
          x,
          144 - bow * 17 * sin(i * 0.6),
          -0.035 * sin(t + i),
          i >= before.length ? 0.84 + ease(elapsed) * 0.16 : 1,
          () => letter(c, letters[i]),
        );
      }
    });
  }
  return {
    draw,
    ring,
    change(s) {
      opened = false;
      heard = s.t;
    },
  };
}
