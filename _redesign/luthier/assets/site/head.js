/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A peg head in rosewood with paired machine heads. The winding posts
// turn more slowly than the handles, winding a little line at a time.
import { sin, cos, PI, TAU, abs, min, max, ease, place, oval, brush, line, wash } from './paintbox.js';
import { draw } from './marks.js';
import { list, tilesFor } from './words.js';
import {
  wood,
  reed,
  beads,
  fill,
  screw,
  bright,
  black,
  pearl,
  metal,
  ink,
  bark,
  ebony,
  wine,
  flax,
  milk,
  silk,
  gold,
} from './tonewood.js';
import { circles, motif } from './marquetry.js';
import { players } from './marionettes.js';
const peacock = ['#63e7bc', '#b4ead7', '#fffbd2', '#a9eeb9', '#efe9bb', '#acd5bd'];
const options = {
  pop: ['#ed8034', '#fad97f', '#fff9de', '#ffba54', '#ec6b27', '#ffdba3'],
  attract: ['#f65b5a', '#ffd7b9', '#ffae6e', '#f48763', '#f13b24', '#fff9c1'],
  orbit: ['#9e8ee6', '#ffeaff', '#a7d6ec', '#e6b4da', '#deb9eb', '#c4fff7'],
  pour: peacock,
};
function profile(c) {
  const profile =
    'M-157 437L-172 195Q-172 142-222 104L-247-252Q-222-317-146-327Q-34-337 0-417Q34-337 146-327Q222-317 247-252L222 104Q172 142 172 195L157 437Z';
  place(c, 5, 13, 0, 1, () => brush(c, profile, ebony, bark, 11));
  wood(c, profile, -254, -423, 515, 894, 'rose', 0.84);
  for (const [d, color] of [
    [16, ink],
    [11, gold],
    [8, ebony],
    [3, flax],
  ])
    line(c, profile, color, d);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const channel = 'M155-235Q185-298 214-236L197 69Q177 114 156 62Z';
    brush(c, channel, black(c, 142, -164, 77, 68), bark, 13);
    line(c, channel, gold, 3);
    line(c, 'M153-252Q212-340 226-234L210 75', pearl(c, 146, -164, 81, 239), 3.8);
    line(c, 'M114-265C8-204 46 21 119 49Q198 116 120 163', metal(c, 61, -115, 74, 161), 4);
    line(c, 'M-24-350L41-307L101-286', gold, 4);
    c.restore();
  }
  const collar = 'M-109-290L-95-318Q4-399 96-318L110-290L66-257H-66Z';
  brush(c, collar, black(c, -89, -286, 178, 0), ebony, 4);
  line(c, collar, pearl(c, -80, -283, 147, 0), 4);
  motif(c, 0, -286, 0.48);
  fill(c, -173, 132, 346, 51, pearl(c, -107, 128, 12, 57));
  fill(c, -166, 181, 332, 246, black(c, -153, 240, 301, 43));
  for (let j = 0; j < 3; j++) {
    const y = 209 + j * 75;
    fill(c, -156, y, 312, 15, bright(c, 0, y, 0, 15));
  }
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 44;
    fill(c, x - 3, 148, 5, 298, '#251211');
    fill(c, x, 148, 2.9, 298, flax);
  }
}
function spindle(c) {
  oval(c, 0, 0, 53, 52, bark);
  circles(c, 0, 0, 51, [
    [6, metal(c, -44, -26, 98, 42)],
    [2.3, ebony],
    [5.4, metal(c, 0, -39, 0, 81)],
    [2.6, ebony],
  ]);
  for (let j = 0; j < 20; j++) {
    fill(c, -6, -52, 12, 9, gold);
    c.rotate(TAU / 20);
  }
  reed(c, 0, 0, 28, bright(c, -23, 0, 48, 0));
  reed(c, 0, 0, 23, metal(c, -22, 0, 42, 0));
  screw(c, 0, 0, 16);
}
function worm(c) {
  const lip = metal(c, 0, -21, 0, 42);
  fill(c, -43, -14, 85, 27, ebony);
  fill(c, -28, -12, 74, 23, lip);
  for (let j = 0; j < 8; j++) {
    const x = -31 + 8 * j;
    brush(c, `M${x}-16l6 3 6 31-7-2Z`, lip, bark, 2.5);
  }
}
function paddle(c) {
  const shape = 'M-33-30C-17-57 18-49 22-31C45 7 25 54 0 48Q-63 33-33-30Z';
  brush(c, shape, pearl(c, -32, -13, 47, 37), ebony, 6);
  line(c, 'M-25-19Q-13-51 13-26', silk, 5);
  screw(c, 1, 0, 12);
}
function shaft(c, spindle, bar, button, hand) {
  const y0 = 39;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 3; j++) {
      const y = y0 - (2 - j) * 128,
        x = 186 + (2 - j) * 7;
      const a = hand * (1.02 - j * 0.14) + j * 0.87;
      const local = side * a + 0.21;
      c.save();
      c.translate(x, y);
      c.rotate(0.057);
      bar(c, 57, 0);
      spindle(c, 0, 0, a / 13);
      place(c, 106, 0, local * 0.21, 1, () => {
        c.scale(0.69 + 0.31 * abs(cos(a)), 1);
        button(c);
      });
      c.restore();
    }
    c.restore();
  }
}
function nut(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const guide = 'M158 55L106 149H62L136 57Z';
    wood(c, guide, 59, 48, 104, 108, 'nut', 0.6);
    line(c, 'M182 38L108 160M165 17L76 159M112 37L28 159', ebony, 7);
    line(c, 'M182 38L108 160M165 17L76 159M112 37L28 159', flax, 2.7);
    c.restore();
  }
}
function timber(c) {
  const top =
    'M-503 220L-336 204Q-53 222 333 204L511 227L566 309Q539 385 498 380L219 391L134 373H-144L-292 391H-522Q-574 366-563 302Z';
  wood(c, top, -573, 196, 1155, 201, 'nut', 0.67);
  line(c, top, bark, 12);
  line(c, top, metal(c, -506, 222, 989, 163), 6);
  line(c, 'M-478 248Q20 205 481 248M-492 345H480', flax, 4);
  for (const sign of [-1, 1]) {
    place(c, 482 * sign, 303, 0.06, 1, () => {
      reed(c, 0, 0, 63, ink);
      reed(c, 0, 0, 52, metal(c, -39, -36, 83, 93));
      reed(c, 0, 0, 40, black(c, -39, -36, 83, 93));
      screw(c, 0, 0, 23);
      beads(c, -47, 65, 31, 4, 6, flax);
    });
  }
}
function inlay(c, app) {
  const pigment = options[app?.motion] || peacock;
  const panel = 'M-144-128Q0-214 144-128Q172 1 142 120Q60 193 0 164Q-60 193-142 120Q-172 1-144-128Z';
  wood(c, panel, -167, -179, 333, 365, 'ebony', 0.33);
  line(c, panel, ebony, 17);
  line(c, panel, metal(c, -145, -132, 274, 271), 9.1);
  line(c, panel, ebony, 3.6);
  for (let j = 0; j < 6; j++) {
    const x0 = -128 + j * 8;
    line(c, `M${x0} 54Q${x0 + 8} 122-19 151`, '#ffdc815e', 2.8);
  }
  const cut = (x, y, size, color) => {
    c.fillStyle = color;
    draw(c, app, x, y, size);
  };
  cut(0, 10, 306, ebony);
  cut(0, 8, 303, milk);
  cut(0, 5, 302, wine);
  cut(0, 0, 294, pearl(c, -123, -139, 233, 283));
  cut(0, -1, 286, wash(c, -107, -108, 212, 132, ...pigment));
  cut(-4, -1, 251, '#fffbd225');
  for (const x of [-119, 119]) screw(c, x, -114, 10);
  for (const x of [-111, 111]) screw(c, x, 119, 9);
}
function letter(c, mark) {
  const r = 52;
  oval(c, 0, 6, r, r, ebony, 0, bark, 3);
  oval(c, 0, 0, r, r, metal(c, -38, -32, 77, 88), 0, ebony, 4);
  oval(
    c,
    0,
    0,
    r - 9,
    r - 9,
    mark.late ? metal(c, -21, -39, 54, 66) : pearl(c, -34, -37, 63, 67),
    0,
    bark,
    4,
  );
  c.font = '700 73px Martel';
  c.textAlign = 'center';
  c.fillStyle = flax;
  c.fillText(mark.letter, 0, 29, 72);
  c.fillStyle = ink;
  c.fillText(mark.letter, 0, 26, 72);
}
function atlas(stock, d) {
  const count = list.reduce((n, app) => max(n, tilesFor(app).length), 0);
  const height = 398 + Math.ceil(count / 4) * 127;
  const sheet = stock.spare(499, height);
  const face = sheet.getContext('2d');
  function section(x, y, w, h, draw) {
    place(face, x + w / 2, y + h / 2, 0, 1, () => draw(face));
    return (c, u, v, k = 1) =>
      c.drawImage(sheet, x * d, y * d, w * d, h * d, u - (w * k) / 2, v - (h * k) / 2, w * k, h * k);
  }
  return (app) => {
    face.clearRect(0, 0, 499, height);
    const mask = section(62, 1, 374, 391, (c) => inlay(c, app));
    const slugs = tilesFor(app).map((tile, j) => ({
      ...tile,
      draw: section(4 + (j % 4) * 123, 396 + (j >> 2) * 127, 118, 125, (c) => letter(c, tile)),
    }));
    return { app, mask, slugs };
  };
}
function ivory(c, t, tiles, on, calm, age) {
  const cut = tiles.findIndex((mark) => mark.late);
  const n = cut < 0 || on ? tiles.length : cut;
  const k = min(1.08, 807 / (117 * n));
  for (let j = 0; j < n; j++) {
    const q = tiles[j],
      x = (j - (n - 1) * 0.5) * k * 119;
    const u = q.late && !calm ? ease((age - 0.1 - 0.064 * (j - cut)) / 0.33) : 1;
    const y = 307 + 0.00019 * x * x - 3 * sin(2.21 * t + 0.76 * j);
    if (u > 0) q.draw(c, x, y - 94 * (1 - u), k * u);
  }
}
function shellwork(c, t, app, turn) {
  const inks = options[app?.motion] || peacock;
  for (let j = -3; j <= 3; j++) {
    const x0 = j * 104,
      phase = t * 1.76 + j * 1.26;
    const slide = app?.motion === 'pour',
      orbit = app?.motion === 'orbit';
    const gather = app?.motion === 'attract' ? 0.09 * (1 + cos(phase)) : 0.022;
    const x = orbit ? x0 + 21 * cos(phase) : x0 * (1 - gather);
    const y = 302 + (slide ? ((0.44 + t * 0.7 + j * 0.14) % 1) ** 2 * 42 - 17 : 18 * sin(phase));
    const a = turn * (j % 2 === 0 ? 1 : -1);
    place(c, x, y, a, 0.76, () => {
      const r = 46;
      reed(c, 0, 0, r, ebony);
      reed(c, 0, 0, r - 4, inks[(j + 3) % 6]);
      for (let i = 0; i < 6; i++) {
        oval(c, 0, -23, 7, 17, inks[(i + j + 4) % 6], 0, bark, 2.5);
        c.rotate(TAU / 6);
      }
      screw(c, 0, 0, 10);
    });
  }
}
export function pegs(stock, low, d) {
  const board = stock(562, 891, profile, 286, 437);
  const bone = stock(419, 165, nut, 209, -6);
  const gear = stock(118, 118, spindle);
  const handle = stock(99, 117, paddle);
  const shafting = stock(126, 57, worm);
  const rail = stock(1173, 223, timber, 586, -185);
  const helpers = players(stock);
  const make = atlas(stock, d);
  let state,
    began,
    stored = 0,
    turns = 0,
    last = -1;
  return (c, t, age, count, calm, app, direction) => {
    if (!state || state.app !== app) {
      began = state ? t : -2;
      state = make(app);
    }
    const u = age < 0 || calm ? 1 : ease(age / 1.082);
    const on = count % 2 === 1;
    const tension = on ? u : 1 - u;
    if (last !== count) {
      stored = last < 0 ? max(0, count - 1) : turns;
      last = count;
    }
    turns = stored + (count ? u : 0);
    const turn = turns * TAU * 1.37 + sin(0.97 * t) * 0.119;
    const pulse = sin(PI * tension);
    const bounce = 27 * sin(turn);
    const lift = calm ? 0 : 1 - ease((t - began) / 0.42);
    board(c);
    shaft(c, gear, shafting, handle, turn);
    bone(c);
    place(c, 0, -99 - 49 * lift, 0.24 * direction * lift + 0.038 * sin(3.41 * t) * pulse, 1, () => {
      state.mask(c, 0, 0);
    });
    helpers(c, t, app?.guest, turn, bounce, pulse);
    rail(c);
    if (state.slugs.length) ivory(c, t, state.slugs, on, calm, age);
    else shellwork(c, t, app, turn);
  };
}
