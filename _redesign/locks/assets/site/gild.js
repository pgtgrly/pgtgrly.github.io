/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A chased surface has a rolled lip, a chased hollow and little burrs along the grain.
import { TAU, cos, sin, max, min, wash, bloom, line, brush, oval, random, paper } from './paintbox.js';
export const dark = '#150e0a',
  tarnish = '#6e361b',
  amber = '#cb8140',
  gleam = '#ffeeb0',
  light = '#fff6cb',
  blue = '#367989',
  peacock = '#0a2936',
  black = '#020d17',
  wine = '#8c2031';

export const brass = (c, x, y, X, Y) =>
  wash(
    c,
    x,
    y,
    X,
    Y,
    '#652e1b',
    '#de9d4f',
    '#fffbc3',
    '#eecc79',
    '#b76c34',
    '#7b401e',
    '#dc9850',
    '#ffe69d',
    '#b1642e',
  );
export const steel = (c, x, y, X, Y) =>
  wash(
    c,
    x,
    y,
    X,
    Y,
    '#18363d',
    '#588592',
    '#b9dad1',
    '#4e8b98',
    '#214453',
    '#0a1928',
    '#1b3d4c',
    '#41838d',
    '#0b212f',
  );
export const lacquer = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#123944', '#19616a', '#257576', '#135460', '#113844', '#0a1c2e', '#112333', '#143d47');
export function disc(c, r, fill, edge, w = 1, x = 0, y = 0) {
  oval(c, x, y, r, r, fill, 0, edge, w);
}
export function ring(c, r, w, ink, x = 0, y = 0) {
  disc(c, r, null, ink, w, x, y);
}
export function rim(c, shape, fill, bevel, m = 8, shadow = 1) {
  if (shadow) {
    c.translate(0, m * 0.55);
    brush(c, shape, dark, '#020812aa', m * 1.72);
    c.translate(0, -m * 0.55);
  }
  line(c, shape, dark, m * 1.48);
  line(c, shape, bevel, m * 1.25);
  line(c, shape, '#4f2015', m * 0.7);
  line(c, shape, bevel, m * 0.49);
  brush(c, shape, fill);
}
export function screw(c, x, y, r, a, iron = false) {
  c.save();
  c.translate(x, y);
  disc(c, r * 1.25, '#02081189');
  disc(
    c,
    r,
    bloom(c, -r * 0.39, -r * 0.49, r * 1.5, light, iron ? '#88a5ad' : amber, iron ? peacock : tarnish, dark),
    dark,
    1.4,
  );
  c.rotate(a);
  c.lineCap = 'butt';
  c.scale(r, r);
  line(c, 'M-.87 .11 H.8', iron ? '#adc7ba' : '#f9d584', 0.15);
  line(c, 'M-.89 -.025 H.8', dark, 0.21);
  c.restore();
}
export function stone(c, x, y, r, colour = 'red') {
  c.save();
  c.translate(x, y);
  const red = colour === 'red';
  disc(c, r * 1.24, brass(c, -r, -r, r, r), dark, r * 0.1);
  disc(
    c,
    r,
    bloom(
      c,
      -0.28 * r,
      -0.4 * r,
      1.6 * r,
      red ? '#ff6a3c' : '#41ffda',
      red ? '#992031' : '#008488',
      '#140f22',
    ),
    dark,
    r * 0.12,
  );
  c.scale(r, r);
  brush(c, 'M-1 0L-.5-.83L-.58-.22L-.8.26ZM-.5-.83L.43-.85L0-.61L-.58-.22Z', '#fffbdd8a');
  brush(c, 'M-1 0L-.59 .79L.3 .91L-.2 .59L-.72 .41Z M.72-.68L.36-.23L.46 .37L1 .14Z', '#25001850');
  brush(c, 'M-.8 .49 Q.04 1.09 .79 .07L.62 .75L0 .99Z', red ? '#ff643d' : '#2de6b0');
  oval(c, -0.43, -0.51, 0.28, 0.11, light, -0.68);
  disc(c, 0.095, light, null, 1, 0.39, 0.62);
  c.restore();
}
// Parallel scratches are narrow enough to disappear into the rubbed highlights.
let wear;
export function rubbed(c, x, y, w, h, opacity = 1) {
  wear ??= paper(143, 109, (q) => {
    const r = random(7310);
    for (let i = 0; i < 1105; i++) {
      q.fillStyle = i % 3 ? '#19071544' : '#fff4a941';
      q.fillRect(r() * 144, r() * 110, r() ** 6 * 8 + 0.72, 0.45 + r() * 0.96);
    }
  });
  c.save();
  c.globalAlpha *= opacity;
  c.fillStyle = c.createPattern(wear, 'repeat');
  c.fillRect(x, y, w, h);
  c.restore();
}
// Strokes divide a band into leaves or indicate marks on the locksmith's scale.
export function ticks(c, n, r, l, width, ink, shift = 0) {
  const marks = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = shift + (TAU * i) / n,
      x = sin(a),
      y = cos(a);
    marks.moveTo(r * x, r * y);
    marks.lineTo((r + l) * x, (r + l) * y);
  }
  line(c, marks, ink, width);
}
// A three-part acanthus curl, starting at the stem on the left.
const scroll =
  'M0 0C36 7 57 55 93 47 Q111 43 103 33 Q99 36 87 29 Q71 15 64 14 Q85 19 103 19 C130 21 140 42 156 42 Q148 36 148 29 Q151 36 164 34 Q178 32 177 46 Q189 37 177 27 C166 17 147 18 129 15 Q156 17 172 5 Q190-10 175-23 Q168-27 164-18 Q179-16 169-8 Q155 5 139 5 Q167-6 150-20 Q136-9 112-8 Q126-18 119-29 Q104-21 83-18 Q46-16 0 0Z';
const tip =
  'M29 0Q62-9 97-8 Q115-8 135-13 M39 0Q57 4 83 33 M71 5Q89 14 122 12 Q149 12 164-2 M142 20 Q161 23 172 31';
export function leaf(c, x, y, a, scale, flip = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale * flip);
  line(c, scroll, '#050811aa', 8);
  brush(c, scroll, brass(c, 82, -40, 105, 47), dark, 2.4);
  line(c, tip, '#fff8c6', 4);
  c.translate(0, -1.7);
  line(c, tip, tarnish, 2.8);
  line(c, 'M6-1 Q48-14 74-16 M133 0 Q166-3 171-13 M69 21 Q95 45 102 40', gleam, 3);
  c.restore();
}
const petal = 'M0 0 C-8-17-21-26-18-50 Q-15-70 0-84 Q15-70 18-50 C21-26 8-17 0 0Z';
export function flower(c, x, y, r, n = 8, red = true) {
  c.save();
  c.translate(x, y);
  c.scale(r / 84, r / 84);
  const g = brass(c, -20, -36, 20, -60);
  for (let i = 0; i < n; i++) {
    brush(c, petal, g, dark, 4);
    line(c, 'M0-12 Q-5-48 0-69', tarnish, 2);
    c.rotate(TAU / n);
  }
  stone(c, 0, 0, 23, red ? 'red' : 'blue');
  c.restore();
}
export function shine(c, x, y, r, k = 1) {
  if (k <= 0) return;
  const span = max(0, r * k);
  c.save();
  c.translate(x, y);
  disc(c, span, bloom(c, 0, 0, span, '#ffdc8bc9', '#fac86c44', '#fece5800'));
  c.rotate(-0.24);
  c.scale(span, span);
  brush(c, 'M-1 0Q-.07-.03 0-1 Q.07-.03 1 0 Q.06 .032 0 .94 Q-.06 .032-1 0', light);
  c.restore();
}
export function density(s, width, unit) {
  // A small set of resolutions prevents toolbar changes from rebuilding a plate.
  const point = (s.sharp * width) / unit;
  return s.low ? (point > 0.74 ? 0.88 : 0.65) : min(1.5, max(0.82, Math.ceil(point * 3) / 3));
}
export function release(sheet) {
  if (sheet) sheet.width = sheet.height = 1;
  return null;
}
// The springs follow the position of the hand even through a quick reversal.
export function latch(duration = 0.53) {
  let time = -1,
    from = 0,
    target = 0;
  function value(s) {
    const t = s.calm ? 1 : min(1, (s.t - time) / duration);
    return from + (target - from) * t * t * (3 - 2 * t);
  }
  return {
    value,
    get open() {
      return target;
    },
    turn(s) {
      from = value(s);
      target = 1 - target;
      time = s.t;
    },
  };
}
