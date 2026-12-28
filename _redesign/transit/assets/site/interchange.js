/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Set a route on the signal box. The switches illuminate a line to one of the places in the talks.

import { PI, sin, cos, random, place, wash, bloom, line, brush, ease } from './paintbox.js';
import { service } from './service.js';
import { route, run, trace, stops, trip, station } from './lines.js';
import {
  black,
  night,
  navy,
  dark,
  silver,
  ivory,
  white,
  lime,
  gold,
  point,
  box,
  arrow,
  rule,
  signal,
  studs,
  stamp,
  trainIcon,
  striped,
  print,
  grain,
} from './press.js';

const colours = ['#35aeff', '#ff2467', lime];
const shape =
  'M-512 153 V-276 Q-512 -337 -451 -337 H450 Q510 -337 510 -276 V153 L534 285 Q540 332 496 332 H-493 Q-546 332 -537 286 Z';
function housing(c) {
  c.save();
  c.translate(0, 21);
  brush(c, shape, black, black, 8);
  c.restore();
  brush(
    c,
    shape,
    wash(c, 0, -340, 0, 328, '#fff9d9', '#c4d5ce', '#748389', '#e8d49d', '#af7a3a'),
    night,
    7.5,
  );
  line(c, 'M-501 144 V-271 Q-501 -326 -446 -326 H433', white, 4.21);
  box(c, -483, -308, 965, 458, 34, dark, black, 6);
  box(c, -468, -293, 934, 428, 22, black, night, 5.3);
  for (let X = -451; X < 461; X += 24) rule(c, X, -282, X, 127, navy, 0.62);
  for (let Y = -273; Y < 133; Y += 24) rule(c, -457, Y, 453, Y, navy, 0.62);
  studs(c, -462, -321, 925, 6.18, 13, night, silver);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      box(c, d * 495 - 4, -224 + j * 47, 8, 29, 4, black);
    }
    for (const y of [142, -298]) point(c, d * 492, y, 6.4, silver, black, 2.7);
  }
  rule(c, -509, 167, 508, 167, black, 5.17);
  rule(c, -494, 173, 494, 173, white, 5.17);
  for (const x of [-457, 448]) {
    for (let i = 0; i < 5; i++) {
      const y = 204 + i * 19;
      rule(c, x - 23, y, x + 23, y, navy, 7.25);
      rule(c, x - 23, y + 5, x + 23, y + 5, white, 2.66);
    }
  }
  box(c, -387, 189, 590, 112, 11, night, black, 4.8);
  box(c, -376, 198, 143, 94, 4, ivory);
  trainIcon(c, -303, 246, 44, black, gold);
  striped(c, -227, 201, 425, 87, '#242b49', 13.4, 0.24);
  grain(c, -496, -321, 992, 629, random(257711), 25082, 0.176);
  studs(c, -462, 316, 926, 6.9, 13, navy, ivory);
}
function paths() {
  return [
    route([
      [-421, -164],
      [-347, -164],
      [-254, -71],
      [-23, -71],
      [129, -223],
      [228, -223],
    ]),
    route([
      [-421, 13],
      [-323, 13],
      [-104, -206],
      [-37, -206],
      [98, -71],
      [228, -71],
    ]),
    route([
      [-421, -241],
      [-289, -241],
      [-111, -63],
      [-111, 54],
      [-83, 82],
      [228, 82],
    ]),
  ];
}
function glass(c, rails) {
  rails.forEach((r, i) => {
    const pigment = colours[i];
    trace(c, r, pigment, 15.38, black, 7.2);
    stops(c, r, [0.042, 0.19, 0.42, 0.62, 0.79, 0.97], pigment, 14);
  });
  station(c, -111, -71, 21);
  point(c, -111, -71, 12, black);
  station(c, 33, -130, 19);
  point(c, 33, -130, 10, black);
  arrow(c, -388, 86, 21, -PI / 2, white);
  for (let j = 0; j < 6; j++) point(c, -338 + j * 27, 85, 5.14, j % 2 ? gold : silver);
  box(c, -463, -289, 923, 418, 22, null, '#495278', 3);
}
function handle(c, turn) {
  place(c, 319, 247, 0, 1, () => {
    point(c, 0, 6, 90, dark, night, 5.5);
    point(c, 0, 0, 85, silver, night, 5.77);
    point(c, 0, 0, 71, black);
    for (let j = 0; j < 17; j++) {
      const a = (j * PI) / 8;
      rule(c, 67 * cos(a), 67 * sin(a), 52 * cos(a), 52 * sin(a), j % 2 ? ivory : gold, j % 2 ? 3.41 : 6.87);
    }
    place(c, 0, 0, turn, 1, () => {
      box(c, -20, -91, 40, 106, 7, navy, black, 6);
      rule(c, 0, -86, 0, 3, silver, 24);
      rule(c, -6, -86, -6, 3, white, 6);
      point(c, 0, 0, 29, ivory, black, 6);
      point(c, 0, 0, 11, silver, night, 4.56);
      point(c, 0, -96, 33, bloom(c, -13, -113, 59, '#ffc67f', '#ff6541', '#cd1932', '#691637'), black, 6.38);
      point(c, -11, -113, 6.2, white);
    });
  });
}
function ticker(names) {
  let page = 0,
    single = 0,
    refresh = false;
  const signs = print(
    224,
    79,
    (c, i) => {
      const city = names.length === 1 ? (i === single ? names[0] : '') : names[page + i];
      const tint = colours[i];
      if (city) {
        box(c, -103, -31, 206, 62, 7, tint, black, 4.63);
        stamp(c, city, 0, 1, 40, black, 186);
      } else {
        for (let j = -1; j <= 1; j++) arrow(c, j * 55, 0, 22.51, 0, tint);
      }
    },
    1.18,
    3,
  );
  return (c, i, active, base) => {
    if (page !== base || (names.length === 1 && active !== single)) {
      page = base;
      single = active;
      refresh = true;
    }
    const y = [-223, -71, 82][i];
    if (i === active) box(c, 235, y - 38, 221, 76, 12, gold);
    c.save();
    if (i !== active) c.globalAlpha *= 0.76;
    signs(c, 345, y, i, refresh);
    c.restore();
    refresh = false;
  };
}
function nearest(tilt, x, y) {
  const a = 0.046 - 0.026 * tilt;
  const X = (x * cos(a) - y * sin(a)) / 0.94;
  const Y = (x * sin(a) + y * cos(a)) / 0.94;
  if (X > 219 && X < 481 && Y >= -295 && Y < 157) return Math.round((Y + 223) / 152);
  if (Y > 176 && Y < 322 && X > -229 && X < 160) return Math.round((X + 166) / 131);
  return -1;
}
function illuminate(c, r, age, calm) {
  c.save();
  c.lineDashOffset = calm ? 0 : -age * 193;
  c.setLineDash([11, 40]);
  line(c, r.path, white, 4.5);
  c.restore();
}
export function interchange() {
  const { names, call } = service('platform');
  const rails = paths();
  const instrument = print(
    1094,
    744,
    (c) => {
      housing(c);
      glass(c, rails);
    },
    1.09,
  );
  const signs = ticker(names);
  let selected = 0,
    when = -19,
    from = -1;
  const max = names.length < 2 ? 3 : names.length;
  const track = (s) =>
    s.calm ? (selected % 3) - 1 : from + ((selected % 3) - 1 - from) * ease((s.t - when) / 0.29);
  return {
    press(s, x, y) {
      from = track(s);
      when = s.t;
      const hit = nearest(from, x, y);
      const page = selected - (selected % 3);
      selected = hit >= 0 && page + hit < max ? page + hit : (selected + 1) % max;
      call(names.length === 1 ? 0 : selected);
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const elapsed = s.t - when;
      const vx = s.calm ? 0 : sin(PI * ease(elapsed / 0.56));
      const tilt = track(s);
      const active = selected % 3;
      place(c, 0, 0, -0.046 + 0.026 * tilt, 0.94, () => {
        instrument(c);
        for (let i = 0; i < 3; i++) {
          const r = rails[i];
          const next = active === i;
          const u = s.calm
            ? next
              ? 0.774
              : 0.233 + 0.173 * i
            : next
              ? trip(elapsed, 4.2, 0.036)
              : trip(t + i * 2.718, 5.67 + 1.23 * i, 0.035);
          if (next) illuminate(c, r, elapsed, s.calm);
          c.save();
          if (!next) c.globalAlpha *= 0.47;
          run(c, r, r.total * u, next ? 1.17 : 0.89, next ? gold : white, 3);
          c.restore();
          const x = i * 131 - 166;
          point(c, x, 246, 41, night, ivory, 4);
          signal(c, x, 246, 34, next, colours[i]);
          if (next) point(c, x, 246, 49 + vx * 33, bloom(c, x, 246, 49 + vx * 33, '#fff3bc52', '#ffc67f00'));
          const y = r.at(r.total).y;
          signal(c, 219, y - 38, 9.13, next, colours[i]);
          signs(c, i, active, selected - active);
        }
        brush(c, 'M-401 -285 H-273 L-397 126 H-461 V-143Z', '#bdefff10');
        brush(c, 'M62 -285 H118 L-6 126 H-68Z', '#baeaff0b');
        handle(c, tilt * 0.84 + vx * 0.062);
      });
    },
  };
}
