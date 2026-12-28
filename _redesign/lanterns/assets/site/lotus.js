/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Petals surround a small wick. When the envelope fills with warm air, another lantern rises from the flower.
import {
  paper,
  place,
  brush,
  line,
  bloom,
  wash,
  oval,
  sin,
  cos,
  ease,
  TAU,
  random,
  spray,
} from './paintbox.js';
import { fly } from './sky.js';
import { light, tassel } from './silk.js';
const gold = '#ffcc56',
  deep = '#591635',
  pale = '#fffed4';
function petal(side) {
  const inks = side
    ? ['#fffead', '#ffb878', '#ff4961', '#b11854', '#65123f']
    : ['#fff995', '#ffd879', '#ff9842', '#fa353a', '#b20e47'];
  return paper(
    236,
    348,
    (c) => {
      c.translate(118, 323);
      const outline = new Path2D(
        'M0 4C-119 -27 -110 -161 -49 -220C-25 -251 0 -272 0 -308Q17 -260 59 -217C131 -138 105 -38 0 4Z',
      );
      brush(c, outline, bloom(c, 2, -125, 184, ...inks), deep, 5.7);
      c.save();
      c.clip(outline);
      for (let i = -4; i <= 4; i++) {
        const x = i * 27;
        const vein = 'M0 -15Q' + x * 1.7 + ' -163 0 -276';
        line(c, vein, '#901041a3', 2.44);
        line(c, vein, '#ffe369', 1.23);
      }
      for (let j = 0; j < 9; j++) {
        const y = -27 - j * 29;
        line(c, 'M-106 ' + y + 'Q-5 ' + (y - 36) + ' 119 ' + (y + 3), '#b3154c69', 2);
      }
      spray(c, random(412 + side), 673, -94, -258, 184, 249, '#fffced65', 1.95);
      c.restore();
      line(c, outline, gold, 3.6);
      line(c, 'M0 0Q-19 -133 0 -285', pale, 3.11);
      const seal = 'M-2 -99C-9 -148 -48 -178 -12 -214L-3 -237L6 -207Q33 -188 5 -144Z';
      brush(c, seal, wash(c, -6, -219, -3, -109, pale, '#ffdb63', '#bf1151'), deep, 2.2);
      oval(c, -2, -183, 7, 11, '#ff4b39', 0, pale, 2.9);
      for (let i = 0; i < 3; i++) oval(c, -3, -86 + i * 17, 3.5 - i * 0.7, 5 - i * 0.8, pale);
    },
    1.19,
  );
}
function balloon() {
  return paper(
    304,
    315,
    (c) => {
      c.translate(147, 150);
      const f =
        'M-82 113Q-103 53 -118 -34Q-130 -122 -30 -133Q0 -137 35 -132Q133 -118 118 -28L84 112Q5 136 -82 113Z';
      brush(c, f, bloom(c, 4, 39, 188, pale, '#ffeb87', '#ffc83b', '#ff7b1e', '#be1a30'), deep, 4.7);
      line(c, f, gold, 3.8);
      for (let i = -3; i <= 3; i++) {
        const x = i * 29.2;
        const seam = 'M' + x * 0.69 + ' 118Q' + x * 1.54 + ' -41 ' + x * 0.74 + ' -119';
        line(c, seam, '#ad22369a', 2.98);
        line(c, seam, '#ffd849', 1.01);
      }
      for (let i = 0; i < 6; i++) {
        const y = -87 + 33 * i;
        const x = 106 - i * 4;
        line(c, 'M-' + x + ' ' + y + 'Q0 ' + (y + 23) + ' ' + x + ' ' + y, '#a9362161', 1.92);
      }
      const cap = 'M-114 -69Q-105 -152 0 -135Q99 -149 115 -68Q0 -111 -114 -69Z';
      brush(c, cap, wash(c, 0, -139, 0, -76, '#711749', '#ef3422', '#ff8f26'), deep, 3.2);
      line(c, 'M-99 -87Q1 -117 102 -87 M-69 -116Q0 -126 67 -116', gold, 3.1);
      oval(c, 0, 111, 84, 13, '#aa1834', 0, gold, 4);
      oval(c, 0, 114, 73, 6, '#ffe16c');
      oval(c, 0, 115, 26, 8, pale);
      oval(c, 0, 6, 68, 67, bloom(c, 6, 17, 69, '#fb5b1b', '#d41231', '#711032'), 0, gold, 4);
      oval(c, 0, 6, 62, 62, null, 0, pale, 2.6);
      c.translate(0, 6);
      for (let i = 0; i < 8; i++)
        place(c, 0, 0, (i * TAU) / 8, 1, () => {
          brush(
            c,
            'M-3 -14Q-21 -27 0 -53Q22 -27 3 -14Z',
            wash(c, 0, -15, 0, -48, '#ffa925', pale),
            deep,
            1.1,
          );
          line(c, 'M0 -14V-39', '#eb6025', 1.8);
        });
      oval(c, 0, 0, 14, 14, bloom(c, 0, 0, 16, pale, '#ffc64c', '#f52e25'), 0, deep, 2);
    },
    1.56,
  );
}
function rim(c, t) {
  const edge = wash(c, 0, 153, 0, 224, '#0e7478', '#34dbc0', '#044569', '#152040');
  for (let d = -1; d <= 1; d += 2) {
    c.save();
    c.scale(d, 1);
    brush(c, 'M0 183Q243 87 388 174Q326 179 318 191L356 202Q217 252 0 219Z', edge, deep, 3.8);
    line(c, 'M49 201Q210 173 334 178 M102 207Q137 206 238 187', '#fff694', 2.86);
    c.restore();
  }
  oval(c, 0, 193, 225, 47, bloom(c, 0, 192, 234, '#ffbd28', '#ff7739', '#a6193c', '#671038'), 0, gold, 4.6);
  for (let i = -9; i <= 9; i++) {
    const x = i * 21.7;
    const y = 192 + 26 * cos(i * 0.15) + sin(i * 3 + t);
    oval(c, x, y, 6, 6, pale, 0, deep, 2.41);
    light(c, x, y, 22, 0, 0.73);
  }
}
function leave(c, skin, t, age, calm, drift = 0) {
  if (age < 0 || age >= 4.92) return;
  const y = ease(age * 0.33);
  const x = y * (127 * cos(t * 0.92 + drift) + drift * 114 - 32);
  c.save();
  c.globalAlpha *= ease((4.92 - age) / 1.43);
  place(c, x, -92 - y * 687 + 4 * sin(t * 2.1), 0.065 * sin(t * 2.8), 1 - y * 0.81, () => {
    light(c, 0, 24, 269, 1, 0.79);
    light(c, 0, 74, 211, 0, 0.81);
    for (const d of [-1, 1]) tassel(c, d * 53, 116, cos(t * 2.47 + d) * 0.36, 1.38);
    c.drawImage(skin, -147, -150, 304, 315);
  });
  if (!calm && age)
    for (let i = 0; i < 26; i++) {
      const u = (age * 0.48 + i * 0.211) % 1;
      const ox = x + sin(i * 4 + t) * u * 121,
        oy = 8 - y * 580 + u * 222;
      light(c, ox, oy, 22, 1, 0.39 * (1 - u));
      oval(c, ox, oy, 2.7 * (1 - u), 6 * (1 - u), pale, t * 0.52 + i);
    }
  c.restore();
}
function leaves(c, t, panels, open, back) {
  const n = back ? 4 : 3;
  for (let j = n; j >= 0; j--) {
    for (let d = -1; d <= 1; d += 2) {
      if (!j && d === 1) continue;
      const row = j * d;
      const a = row * (back ? 0.334 : 0.39) + d * open * (back ? 0.13 : 0.26) + 0.042 * sin(t * 1.28 + row);
      const x = row * (back ? 17 : 35);
      const k = back ? 1 : 0.75;
      place(c, x, back ? 139 : 195, a, k, () => {
        c.scale(back ? 0.92 : 1, back ? 1.031 : 0.78 + 0.082 * j);
        c.drawImage(panels[(j + (back ? 0 : 1)) % 2], -118, -323, 236, 348);
      });
    }
  }
}
export function lotus() {
  // A new envelope fills behind the near petals. Those already in flight keep
  // rising on independent paths, even when another launch is requested.
  const flights = [];
  let released = -12,
    opened = false,
    panels,
    skin,
    side = 0;
  const prepare = () => {
    skin ??= balloon();
    panels ??= [petal(0), petal(1)];
  };
  return {
    prepare,
    tap(s) {
      if (s.calm) {
        opened = !opened;
        return;
      }
      if (s.t - released < 0.92) return;
      side = (side + 1) % 3;
      if (flights.length === 6) flights.shift();
      flights.push([s.t, side - 1]);
      released = s.t;
    },
    draw(s, t) {
      prepare();
      const { c } = s;
      const time = s.calm ? (opened ? 1.16 : 12) : s.t - released;
      const open = ease(time / 0.27) * ease((1.74 - time) / 0.96);
      for (let i = 0; i < 6; i++) {
        const y = (i * 0.91 + t * 0.085) % 1;
        const x = (i % 2 ? -1 : 1) * (231 + 117 * sin(i * 2.71 + 1) + 24 * cos(i + t * 0.87));
        c.save();
        c.globalAlpha *= ease(y * 7) * ease((1 - y) * 5);
        fly(c, x, 71 - 396 * y, 0.48 + (i % 3) * 0.24, i % 2, sin(t + i) * 0.16);
        c.restore();
      }
      place(c, 0, sin(t * 1.54) * 6, 0.032 * sin(t * 1.67), 1, () => {
        light(c, 0, 0, 417, 0, 0.69);
        rim(c, t);
        leaves(c, t, panels, open, true);
        light(c, 0, -47, 224, 1, 0.74);
        if (s.calm) leave(c, skin, t, time, true);
        else for (const [start, drift] of flights) leave(c, skin, t, s.t - start, false, drift);
        const ready = s.calm ? (opened ? 0 : 1) : ease((time - 0.26) / 0.65);
        if (ready > 0) {
          place(c, 0, 186 * (1 - ready), 0, 0.42 + 0.58 * ready, () => leave(c, skin, t, 0, true));
        }
        leaves(c, t, panels, open, false);
      });
    },
  };
}
