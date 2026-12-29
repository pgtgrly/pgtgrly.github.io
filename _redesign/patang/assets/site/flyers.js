/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two friends on a roof, one flying and the other bringing the reel.
// The face of the kite is a separate tissue patch so the app can change
// during a turn of the reel without remaking the canopy.
import { draw as mark } from './marks.js';
import { spelling } from './words.js';
import { PI, min, sin, cos, ease, oval, place, wash, line, brush } from './paintbox.js';
import { lead, between, pull, ribbons } from './thread.js';
import { sheet, face, shades, flower } from './paper.js';
import { cast, firki, stone, ink, butter, ivory, red, plum, jade } from './terrace.js';
import { ray } from './pol.js';
const tug = pull(0.85);
const dyes = {
  pop: ['#e3292a', '#ff9241', '#ffed92'],
  attract: ['#01544a', '#0dac8b', '#a3fefe'],
  orbit: ['#202964', '#4a1480', '#77e9ff'],
  pour: ['#094587', '#1382b3', '#acfff2'],
};
let cloth,
  flying,
  print,
  start = -30,
  direction = 1,
  word = false;
function canopy(s) {
  cloth ??= sheet((c) => face(c, shades.sun), s.low ? 0.49 : 0.88);
}
function sign(c, app, t, u) {
  const mode = app?.motion;
  const [base, mid, light] = dyes[mode] ?? ['#781831', '#cb5b21', butter];
  const id = 'M0-217L257-23L0 192L-257-23Z';
  brush(c, id, wash(c, 0, -231, 0, 177, base, mid, base), ink, 14);
  line(c, id, light, 7);
  const angle = mode === 'orbit' ? t * 0.75 + u : mode === 'pour' ? cos(t * 0.72 + u) * 0.26 : sin(t) * 0.09;
  const k = mode === 'pop' ? 1 + 0.074 * cos(t * 4) : 1;
  const stand = mode === 'attract' ? sin(t * 5) * 33 : mode === 'pour' ? 16 * cos(t * 2) : 0;
  for (let i of [-1, 1]) {
    place(c, 169 * i, -13, angle, 0.74 * k, () => {
      if (mode === 'attract') {
        for (const x of [-1, 1]) ray(c, x * 25 + stand * 0.26, -24, x * 15 + stand * 0.41, 29, light, 6);
      } else if (mode === 'orbit') {
        oval(c, 0, 0, 33, 15, null, 0.6, light, 5);
        oval(c, 21, 18, 13, 13, ivory);
      } else if (mode === 'pour') {
        oval(c, 3, stand, 17, 19, light);
        oval(c, -24, -14 - stand, 8, 10, ivory);
      } else flower(c, 0, 0, 0.86, true);
    });
  }
  c.save();
  c.translate(0, -22 + stand * 0.24);
  c.rotate(0.035 * sin(t * 1.3) + 0.11 * u);
  if (app) {
    c.fillStyle = ink;
    mark(c, app, 1, 8, 234);
    c.fillStyle = wash(c, 0, -94, 0, 130, '#fff', ivory, light);
    mark(c, app, 0, 0, 228);
  } else flower(c, 0, 0, 2.7);
  c.restore();
}
function pennants(c, app, t, k, p) {
  if (!print || app !== flying) {
    flying = app;
    print = spelling(app);
  }
  const tiles = word ? print.after : print.before;
  const w = tiles.length || 5;
  const width = min(w * 87, 629),
    slot = width / w;
  const sag = 31 - 22 * k + 12 * p;
  const path = [-width * 0.5, 196, width * 0.5, 196, sag];
  lead(c, ...path, t, 3.7);
  for (let j = 0; j < w; j++) {
    const q = (j + 0.5) / w,
      a = t * 2.7 + j + p * 3;
    const [x, y] = between(...path, q);
    place(c, x, y, 0.08 * sin(a) + 0.09 * p, min(1, slot / 76), () => {
      const tone = [jade, red, plum, '#093e68'][j % 4];
      brush(c, 'M-45 0L0-52L45 0L0 59Z', tone, ink, 5);
      line(c, 'M-40 0L0-46L40 0L0 51Z', butter, 3);
      brush(c, 'M0 51L15 67H-15Z', red, ink, 3);
      if (tiles) {
        c.font = '400 42px "Kumar One"';
        c.textAlign = 'center';
        c.fillStyle = ivory;
        c.fillText(tiles[j], 0, 20, 49);
      } else if (app) {
        c.fillStyle = ivory;
        mark(c, app, 0, 1, 48);
      } else flower(c, 0, 0, 0.45);
    });
  }
}
export const flyers = {
  prepare: canopy,
  change(s, d) {
    start = s.t;
    direction = d;
    word = false;
  },
  tap(s) {
    word = !word;
    tug.tap(s);
  },
  draw(s) {
    const { c, app, t } = s;
    canopy(s);
    const h = tug.at(s),
      k = tug.impulse(s);
    const swap = s.calm ? 0 : sin(PI * ease((t - start) * 1.9)) * direction;
    const x = cos(1.14 * t) * 20 + swap * 34 - 17 * h,
      y = -119 - 10 * k + 5 * sin(1.5 * t);
    const angle = -0.086 + 0.07 * sin(1.76 * t) + 0.15 * k + 0.205 * swap;
    const lift = min(1, h + 0.25 * k);
    lead(c, x, y, -193, 34 - 20 * k, 76 - 46 * lift, t, 3.2);
    ray(c, -193, 34 - 20 * k, -211, 94, ink, 3.2);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(0.51, 0.51);
    place(c, 6, 336, -0.92, 1, () => ribbons(c, s.t, 0.85));
    c.drawImage(cloth, -442, -390, 884, 790);
    sign(c, app, t, k);
    c.restore();
    cast(c, s, app?.guest, h, k);
    firki(c, -212, 99, 0.69, t + 1.21 * lift, 0.32 - 0.15 * h);
    stone(c, s.low ? 0.61 : 1.04);
    pennants(c, app, t, h, k);
  },
};
