/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four jointed limbs change reach as the chest rises, and the tail balances the jump.
import {
  ease,
  clip,
  min,
  sin,
  cos,
  abs,
  atan2,
  hypot,
  PI,
  oval,
  line,
  brush,
  place,
  bloom,
  wash,
} from './paintbox.js';
import { crossing } from './crossing.js';
import { stripes } from './tiger-silk.js';
import { light } from './silk.js';
const dark = '#2b1432',
  pale = '#ffef9c',
  gold = '#ffb52d';
function tail(c, sheets, t, leap) {
  let x = 128,
    y = -31;
  for (let i = 0; i < 22; i++) {
    const n = i / 21;
    const bend = -0.67 + 0.35 * sin(t * 1.38 + n * 2.7);
    const a = bend + cos(n * 6.6 + t * 0.61) * 0.67 - n * n * 3.02 - 0.24 * leap;
    const k = 1.3 - 0.71 * n;
    const piece = i % 4 < 2 ? sheets.black : sheets.gold;
    place(c, x, y, a, k, () => c.drawImage(piece, -29, -27, 58, 54));
    x += cos(a) * 16;
    y += sin(a) * 16;
  }
}
function shin(c, x, y, tx, ty, r, faded) {
  const a = atan2(ty - y, tx - x) - PI * 0.5;
  const h = hypot(tx - x, ty - y);
  const coat = faded ? ['#ff8e19', '#e34822', '#811934'] : ['#fff69e', '#ff8618', '#b4112a'];
  place(c, x, y, a, 1, () => {
    c.scale(r * 0.01, h * 0.01);
    const shape = 'M-44 3Q-72 -47 -7 -48Q58 -58 47 15L20 98Q0 124 -22 95Z';
    brush(c, shape, wash(c, -37, -12, 33, 45, ...coat), dark, 4.5);
    line(c, shape, gold, 1.63);
    brush(c, 'M-47 -13Q-22 2 27 -1Q-17 20 -38 7Z M-31 23Q-16 37 32 33Q18 52 -27 42Z', dark);
    line(c, 'M-26 60Q-1 70 24 61 M-21 76Q0 86 21 76', '#a43625', 2.3);
  });
}
function leg(c, index, leap, reach, bob) {
  const far = index % 2;
  const fore = index < 2;
  const anchor = (fore ? -133 : 123) + (far ? 19 : 0);
  const foot = [-229, -105, 151, 234][index];
  const swing = fore ? -1 : 1;
  const tx = foot + swing * (far ? 71 : 98) * leap + (far ? 1 : -1) * reach * 27;
  const ty = 111 - bob + (foot + 38) ** 2 * 0.0006 - leap * (far ? 108 : 68);
  const angle = fore ? 1 : -1;
  const kneeX = anchor + (tx - anchor) * (0.36 + 0.18 * leap) + angle * (43 - 25 * leap);
  const kneeY = (ty + (far ? 10 : 0)) * 0.48 + 24 * leap;
  shin(c, kneeX, kneeY, tx, ty, 61, far);
  place(c, tx, ty, -0.36 * leap * angle, 1, () => {
    brush(
      c,
      'M-9 -21C-32 -25 -50 -10 -42 8Q-16 17 16 10Q28 -17 5 -24Z',
      wash(c, -18, -23, -18, 12, far ? '#dd8332' : pale, '#fdd359', '#fa7042'),
      dark,
      4.1,
    );
    line(c, 'M-28 11Q-32 4 -26 -2 M-17 10Q-20 2 -13 -3', dark, 2.9);
  });
  shin(c, anchor, 1, kneeX, kneeY, fore ? 88 : 102, far);
  oval(c, anchor, 0, 21, 21, bloom(c, anchor - 3, -8, 28, pale, '#f9771a', '#b93922'), 0, dark, 3.6);
  oval(c, anchor, 0, 9, 9, dark, 0, gold, 2.5);
  oval(c, anchor - 1, -3, 3, 3, pale);
}
function flight(t, birth, calm, up) {
  if (calm) return up ? 1 : 0;
  const age = t - birth;
  if (age >= 0.96) return 0;
  const n = clip((age - 0.081) / 0.703);
  return n * (1 - n) * 4 - 0.119 * sin(PI * clip(age / 0.141)) - 0.16 * sin(PI * clip((age - 0.77) / 0.19));
}
export function tiger() {
  let born = -8,
    stop = false,
    again = false,
    skin;
  const prepare = () => {
    skin ??= stripes();
  };
  return {
    prepare,
    tap(s) {
      // Each leap lands on the bridge. A second tap can cue one
      // more, without pulling the tiger out of mid-air.
      again = !s.calm && s.t - born < 0.96;
      if (!again) born = s.t;
      stop = !stop;
    },
    draw(s, t) {
      if (again && (s.calm || s.t - born >= 0.96)) {
        if (!s.calm && s.t - born < 1.15) born += 0.96;
        again = false;
      }
      prepare();
      const { c } = s;
      const age = s.t - born;
      const leap = flight(s.t, born, s.calm, stop);
      const swing = s.calm ? 0 : sin(PI * 2 * clip((age - 0.08) / 0.7));
      const bob = -126 * leap + sin(t * 2.12) * 4.5;
      const wave = s.calm ? 0 : ease((age - 0.69) / 0.1) * ease((1.86 - age) / 1.17);
      crossing(c, t, wave);
      light(c, 33, -62 + bob, 325, 1, 0.58);
      place(c, 38 + 50 * swing, 6 + bob, 0.053 * swing + 0.012 * sin(t), 1, () => {
        tail(c, skin, t, leap);
        leg(c, 1, leap, swing, bob + leap * 126);
        leg(c, 3, leap, swing, bob + leap * 126);
        c.drawImage(skin.body, -214, -148, 438, 281);
        leg(c, 2, leap, swing, bob + leap * 126);
        leg(c, 0, leap, swing, bob + leap * 126);
        const angle = sin(t * 2.56) * 0.065 + 0.08 * leap;
        place(c, -182, -55 - 9 * leap + 4 * cos(t * 2.21), angle, 1, () => {
          c.drawImage(skin.head, -165, -165, 321, 303);
          light(c, -60, -19, 32, 3, 0.28 + leap * 0.35);
          if (abs((t % 6.21) - 2.53) < 0.061) {
            oval(c, -50, -8, 28, 23, gold, -0.15);
            line(c, 'M-82 -13Q-55 5 -23 -19', dark, 8);
          }
        });
      });
      for (let i = 0; i < 14 && wave > 0; i++) {
        const n = min(1, (age - 0.69) * 1.4);
        const x = (i < 7 ? -126 : 146) + cos(i * 2.6) * 185 * n;
        const y = 133 + sin(i * 2.6) * 47 * n - 88 * sin(n * PI);
        light(c, x, y, 20, 0, wave * 0.9);
        oval(c, x, y, 3 * wave, 1.4 * wave, pale, i);
      }
    },
  };
}
