/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Profiles of the studio family on the same ledge. A turn of the centre
// doll paints the next app onto its apron and brings it to the foreground.
import { spelling } from './words.js';
import { outline } from './marks.js';
import { TAU, min, max, cos, sin, place, paper, wash, bloom, ease, oval, line, brush } from './paintbox.js';
import { deep, brass, gold, chalk, cherry, scarlet, ilex, grass, gilt, grain } from './petals.js';
import { blossom } from './stems.js';
import { carve } from './workshop.js';
import { action, small } from './turning.js';
import { shade, cloth } from './shelf.js';
const paints = {
  pop: [cherry, '#cb2b2f', '#f46037', chalk, 0],
  attract: ['#104866', '#146e80', '#33879c', '#fff8dc', 3],
  orbit: ['#273358', '#47468b', '#735198', '#ffd061', 2],
  pour: ['#07504b', '#11786a', '#139e76', '#fff4ca', 4],
};
const otherwise = [deep, '#8b2950', '#cb375c', chalk, 2];
const dim = 86;
// A rosette stands in for the sign if the catalogue is empty.
const rosette =
  'M36 25C36 1 64 1 64 25C85 13 99 38 78 50C99 62 85 87 64 75C64 99 36 99 36 75C15 87 1 62 22 50C1 38 15 13 36 25Z M50 37A13 13 0 1 0 50 63A13 13 0 1 0 50 37Z';
function glaze(c, app) {
  const [rim, base, lit, surface, n] = paints[app?.motion] ?? otherwise;
  c.save();
  c.translate(152, 144);
  const motif = 'M-75-96Q-11-124 72-96Q128-67 122 9Q122 81 76 99Q0 127-74 99Q-122 76-122 6Q-124-63-75-96Z';
  line(c, motif, deep, 19);
  brush(c, motif, wash(c, -127, -87, 97, 95, lit, base, rim), gilt(c, -110, -94, 123, 101), 11);
  c.save();
  c.clip(new Path2D(motif));
  grain(c, -127, -120, 253, 246, 0.85);
  c.fillStyle = bloom(c, -53, -66, 180, '#ffffff4c', '#ffffff00', '#44132947');
  c.fillRect(-120, -120, 240, 240);
  c.restore();
  for (const x of [-1, 1]) {
    c.save();
    c.scale(x, 1);
    for (const y of [-1, 1]) {
      c.save();
      c.scale(1, y);
      blossom(c, 101, 76, 0.34, 0.13, n);
      c.restore();
    }
    for (const u of [-1, 0, 1]) oval(c, 119, 24 * u, 6, 6, brass, 0, chalk, 2);
    c.restore();
  }
  c.save();
  c.translate(-101, -101);
  c.scale(2.02, 2.02);
  const shape = new Path2D(app ? outline(app) : rosette);
  line(c, shape, deep, 5.6);
  c.fillStyle = wash(c, 0, 0, 32, 93, '#ffffee', surface, surface, '#f4bb5a');
  c.fill(shape, 'evenodd');
  c.clip(shape, 'evenodd');
  c.translate(0, -1.5);
  line(c, shape, '#cb4e2682', 2.2);
  c.restore();
  oval(c, -93, -50, 4, 15, '#ffffdca5', 0.37);
  oval(c, -87, -67, 3, 3, chalk);
  c.restore();
}
function bead(c, x, char, i) {
  c.save();
  c.translate(x + 43, 43);
  const alt = i % 2;
  const fill = alt ? [cherry, scarlet, '#ffa53b'] : [ilex, grass, '#b7d962'];
  oval(c, 0, 1, 38, 40, bloom(c, -19, -26, 73, fill[2], fill[1], fill[0]), 0, deep, 4);
  oval(c, 0, 0, 32, 35, null, 0, gold, 1.7);
  c.textAlign = 'center';
  c.font = '48px "Yeseva One"';
  c.fillStyle = deep;
  c.fillText(char, 1, 20, 57);
  c.fillStyle = chalk;
  c.fillText(char, 0, 17, 57);
  oval(c, -22, -22, 7, 3, '#fff8d590', -0.74);
  c.restore();
}
let apron,
  beads,
  colours,
  central,
  stand,
  help,
  changed = -7,
  game,
  high = action(0.58),
  direction = 1;
function prepare(s) {
  if (stand) return;
  const d = s.low ? 0.76 : 1.03;
  stand = paper(
    860,
    164,
    (c) => {
      c.translate(430, 53);
      cloth(c, 829, 0);
    },
    d,
  );
  help = carve(s);
  central = small(3, s.low ? 0.48 : 0.83);
}
function paint(s) {
  const { app } = s;
  colours = paints[app?.motion] ?? otherwise;
  game = { app, ...spelling(app) };
  apron ??= paper(304, 288, () => {}, s.low ? 0.98 : 1.17);
  const c = apron.getContext('2d');
  c.clearRect(0, 0, 304, 288);
  glaze(c, app);
  if (!game.after) return;
  if (!beads) beads = paper(dim * max(8, game.after.length), dim, () => {}, 1);
  if (beads.width < dim * game.after.length) beads.width = dim * game.after.length;
  const row = beads.getContext('2d');
  row.clearRect(0, 0, beads.width, dim);
  for (let i = 0; i < game.after.length; i++) bead(row, i * dim, game.after[i], i);
}
function chain(c, time, k) {
  const { before, after } = game;
  const total = before.length + (after.length - before.length) * k;
  const w = min(89, 688 / after.length),
    left = (-w * (total - 1)) / 2;
  line(c, 'M-384 226Q0 319 384 226', deep, 11);
  line(c, 'M-384 226Q0 319 384 226', gold, 5);
  for (let i = 0; i < after.length; i++) {
    const x = left + w * i;
    const y = 272 - (x / 390) ** 2 * 44;
    const n = i < before.length ? 1 : ease(1.95 * k - (i - before.length) * 0.13);
    if (n <= 0) continue;
    place(c, x, y, 0.16 * sin(time + i * 4.24) + x * 0.0007, n, () => {
      c.drawImage(beads, i * dim, 0, dim, dim, -w * 0.5, -w * 0.5, w, w);
    });
  }
}
function toys(c, time, t, action) {
  const [rim, , lit, front] = colours;
  for (let j = 0; j < 10; j++) {
    let x, y, r;
    const side = j % 2 ? 1 : -1;
    if (action === 'orbit') {
      const p = (j * TAU) / 10 + time * 0.72 + t * 1.12;
      x = 211 * cos(p);
      y = 26 + 128 * sin(p);
      r = 9 + 3 * cos(p + t);
    } else if (action === 'attract') {
      const drift = 0.5 + 0.5 * cos(time * 1.7 + j);
      x = side * (88 + (1 - t) * (84 + 29 * drift));
      y = -91 - (j >> 1) * 32 + (1 - t) * drift * 52;
      r = 6 + (j % 3) * 3;
    } else if (action === 'pour') {
      x = side * (125 + 23 * cos(j * 2.4));
      y = -170 + ((j * 111 + time * 73 + t * 140) % 322);
      r = 4 + (j % 3) * 5;
    } else {
      x = side * (174 + 42 * cos(j));
      y = -221 + j * 18;
      r = 6;
    }
    if (action === 'pour') {
      oval(c, x, y + 5, r, r + 6, lit, 0, rim, 2.6);
      oval(c, x - 2, y, r * 0.55, r * 0.36, chalk);
    } else if (action === 'attract') {
      place(c, x, y, -side * (0.55 + 0.3 * sin(j + time)) * (1 - t), 1, () => {
        brush(c, 'M-5-11H5L4 8L0 15L-4 8Z', chalk, rim, 3);
        oval(c, 0, -9, r, r * 0.7, lit, 0, rim, 3);
        oval(c, -3, -11, r * 0.48, r * 0.24, chalk);
      });
    } else {
      oval(c, x, y, r, r, j % 2 ? front : lit, 0, rim, 3);
      oval(c, x - 2, y - 3, r * 0.39, r * 0.25, chalk);
    }
  }
}
export const companions = {
  prepare,
  change(s, d) {
    direction = d || 1;
    changed = s.t;
    high = action(0.58);
  },
  tap(s) {
    high.turn(s);
  },
  draw(s) {
    const { c, calm, t, app } = s;
    prepare(s);
    if (!game || game.app !== app) paint(s);
    const time = calm ? 0 : t;
    const k = high.at(s);
    const arrival = calm ? 0 : 1 - ease((t - changed) / 0.4);
    const rotation = sin(time * 1.86) * 0.016 - 0.055 * k;
    c.drawImage(stand, -430, 144, 860, 164);
    for (const x of [-251, 0, 251]) shade(c, x, 195, x ? 162 : 205, 43, 0.86);
    const guest = app?.guest === 'fizz';
    c.save();
    c.translate(0, 199);
    c.rotate(rotation);
    c.scale(1 - arrival * 0.26, 1);
    central(c, 0, 0, 0.524);
    place(c, 0, -163, arrival * direction * 0.27, 1, () => c.drawImage(apron, -152, -144, 304, 288));
    c.restore();
    if (!game.before) toys(c, time, k, app?.motion);
    place(c, -250, 206, -0.08 + 0.043 * sin(time * 2.2) - 0.12 * k, 0.96, () => {
      c.drawImage(help.botch, -133, -334, 266, 351);
    });
    place(c, 258, 206, 0.083 - 0.066 * sin(time * 2.4) + 0.11 * k, 0.95, () => {
      c.drawImage(help.fetch, -132, -294, 292, 314);
      if (guest)
        place(c, 1, -279, -0.095 + 0.047 * sin(time), 1, () => {
          c.drawImage(help.penguin, -66, -130, 132, 151);
        });
    });
    if (game.before) chain(c, time, k);
  },
};
