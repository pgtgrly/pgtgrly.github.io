/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sprung arm closes the composing stick. The dog has a pressure needle and a crank of its own.
import { oval, place, shadow, brush, line, bloom, wash, PI, sin, cos, max } from './paintbox.js';
import {
  impression,
  rod,
  screw,
  nut,
  block,
  scratch,
  black,
  gold,
  nickel,
  red,
  NIGHT,
  SILK,
} from './iron.js';

const enamel = ['#531a09', '#d75113', '#ff9b29', '#da6012', '#83300d', '#ffa23d', '#551d0d'];
const teal = ['#061c1a', '#176560', '#3e9684', '#195c56', '#0d3a30', '#31735c', '#041916'];
function dial(c, x, y, r) {
  place(c, x, y, 0, r, () => {
    oval(c, 0, 0, 1, 1, wash(c, -0.31, -0.84, 0.59, 1, ...gold), 0, NIGHT, 0.06);
    oval(c, 0, 0, 0.81, 0.81, bloom(c, -0.22, -0.29, 1.1, SILK, '#cda974'), 0, '#683e19', 0.065);
    for (let i = 0; i < 17; i++) {
      const a = -PI * 0.25 + (i * PI * 1.5) / 16;
      c.beginPath();
      c.moveTo(-cos(a) * 0.76, -sin(a) * 0.76);
      c.lineTo(-cos(a) * 0.58, -sin(a) * 0.58);
      c.lineWidth = 0.036;
      c.strokeStyle = i < 12 ? NIGHT : '#bd2a0c';
      c.stroke();
    }
    line(c, 'M-.62 -.25L.31 .12', '#932808', 0.069);
    oval(c, 0, 0, 0.12, 0.12, NIGHT);
  });
}
function face(c, x, y, w, h) {
  block(
    c,
    x - w * 0.5,
    y - h * 0.5,
    w,
    h,
    h * 0.38,
    wash(c, x, y - h * 0.5, x, y + h * 0.5, '#83531e', '#fdd380', '#88501d'),
    NIGHT,
    3,
  );
  block(
    c,
    x - w * 0.5 + 5,
    y - h * 0.5 + 4,
    w - 10,
    h - 9,
    h * 0.32,
    wash(c, x, y - h * 0.36, x, y + h * 0.57, '#020706', '#071412', '#254035'),
    NIGHT,
    2,
  );
  const a = x - w * 0.39,
    b = y - h * 0.27;
  c.save();
  c.translate(a, b);
  c.scale(w / 100, h / 70);
  brush(c, 'M1 10Q2 -2 12 0L68 0L48 6L9 8L4 14Z', '#95b7b846');
  c.restore();
}
function eyes(c, x, y, size, t, blink) {
  for (const d of [-1, 1]) {
    const ex = x + size * (d * 1.11 + 0.09 * sin(t * 1.2)),
      ey = y;
    const height = max(1, size * (1 - 0.92 * blink));
    oval(c, ex, ey, size * 0.69, height * 1.27, bloom(c, ex, ey, size * 1.25, '#fbde7a83', '#fae97200'));
    block(
      c,
      ex - size * 0.32,
      ey - height,
      size * 0.64,
      2 * height,
      size * 0.33,
      wash(c, ex, ey - height, ex, ey + height, '#fffdf1', '#fce7a8', '#ffda72'),
    );
  }
}
function shoe(c, x, y, d) {
  place(c, x, y, 0, 1, () => {
    c.scale(d, 1);
    rod(c, -15, -45, 30, 50, nickel, true);
    rod(c, -18, -33, 36, 11, black);
    block(c, -30, -22, 66, 27, 12, wash(c, 0, -22, 0, 6, ...enamel), NIGHT, 2.6);
    block(c, -33, 1, 73, 10, 4, wash(c, 0, 0, 0, 10, ...black), NIGHT, 2.4);
  });
}
function robot() {
  return impression(
    284,
    354,
    (c) => {
      c.translate(142, 171);
      c.save();
      shadow(c, 5, 3, 7, '#000c09bc');
      for (const d of [-1, 1]) shoe(c, d * 42, 150, d);
      block(c, -76, 11, 152, 106, 32, wash(c, -69, 42, 72, 50, ...enamel), NIGHT, 4);
      c.restore();
      rod(c, -65, 69, 130, 14, black);
      rod(c, -67, 21, 134, 17, nickel);
      for (const d of [-1, 1]) {
        oval(c, d * 70, 51, 23, 27, wash(c, 0, 32, 0, 74, ...gold), 0, NIGHT, 3);
        nut(c, d * 70, 51, 14, nickel, 0.6);
      }
      dial(c, 0, 77, 33);
      line(c, 'M-8 -65L-16 -110L-52 -133', NIGHT, 12);
      line(c, 'M-10 -65L-18 -110L-54 -133', '#e7bc79', 6);
      oval(
        c,
        -55,
        -135,
        15,
        15,
        bloom(c, -60, -142, 19, '#fffaca', '#ffc02e', '#e14b13', '#6e2011'),
        0,
        '#651b09',
        1.5,
      );
      for (const d of [-1, 1]) {
        block(c, d * 107 - 14, -61, 28, 58, 12, wash(c, 90, -61, 90, 4, ...enamel), NIGHT, 3);
        block(c, d * 121 - 6, -54, 12, 44, 6, wash(c, 90, -55, 90, -10, ...gold), NIGHT, 1.5);
      }
      c.save();
      shadow(c, 9, 0, 7);
      block(c, -110, -99, 220, 132, 55, wash(c, -105, -25, 105, -19, ...enamel), NIGHT, 4);
      c.restore();
      block(
        c,
        -106,
        -94,
        212,
        121,
        49,
        wash(c, -10, -94, 7, 23, '#ffd574', '#fca437', '#ea651e', '#c0400f'),
        '#ffcd6e',
        1.25,
      );
      scratch(c, -77, -90, 151, 21, 19, 66);
      face(c, 3, -31, 181, 96);
      line(c, 'M-89 -73Q-68 -94 -21 -89', '#fff2acb8', 2.6);
      for (const i of [-1, 1]) screw(c, i * 87, -62, 4.44, i * 0.37, gold);
      for (let i = 0; i < 6; i++) block(c, 56 + i * 4.6, 10 - i * 1.77, 2.7, 6, 1, '#4c2217');
    },
    1.33,
  );
}
function hound() {
  return impression(
    280,
    302,
    (c) => {
      c.translate(147, 147);
      for (const d of [-1, 1]) {
        rod(c, d * 41 - 11, 69, 22, 54, nickel, true);
        block(c, d * 41 - 28, 106, 50, 23, 7, wash(c, 0, 106, 0, 129, ...teal), NIGHT, 3);
        rod(c, d * 41 - 23, 108, 40, 4, gold);
      }
      c.save();
      shadow(c, 6, 2, 6);
      brush(
        c,
        'M-53 20Q-18 -3 40 17C87 27 95 87 68 98Q8 113 -41 94Q-70 74 -53 20Z',
        wash(c, -54, 17, 83, 91, '#897455', SILK, '#e1d7b9', '#9e8762'),
        NIGHT,
        3.5,
      );
      oval(c, 44, 62, 27, 35, wash(c, 19, 65, 77, 65, ...teal), 0.19, NIGHT, 3);
      c.restore();
      nut(c, 41, 70, 16, nickel, 0.33);
      rod(c, -70, 13, 101, 29, red);
      block(c, -70, 17, 103, 20, 5, wash(c, -66, 15, 36, 31, '#ff8a28', '#ffae56', '#b33209'), NIGHT, 2.54);
      dial(c, -27, 49, 20);
      brush(
        c,
        'M-89 -66L-93 -109Q-100 -147 -45 -105L-29 -76Z',
        wash(c, -85, -122, -60, -75, ...teal),
        NIGHT,
        3,
      );
      c.save();
      shadow(c, 7, 3, 6);
      block(
        c,
        -113,
        -92,
        178,
        119,
        51,
        wash(c, -67, -96, 54, 21, '#b9956c', '#fff2d3', '#e8dbb8', '#a49367'),
        NIGHT,
        4,
      );
      c.restore();
      line(c, 'M-99 -67Q-74 -99 -12 -82', '#fffbd8', 2);
      face(c, -39, -35, 123, 77);
      brush(
        c,
        'M17 -79Q78 -113 96 -61C115 -20 87 36 49 26Q20 23 17 -79Z',
        wash(c, 22, -81, 89, 12, '#10413a', '#348e78', '#0d4943', '#102c29'),
        NIGHT,
        3.3,
      );
      line(c, 'M29 -76Q98 -95 90 -18', '#aad5947a', 2.9);
      nut(c, 49, -60, 11, nickel, 0.34);
      brush(
        c,
        'M-123 -13Q-89 -25 -55 -2Q-48 23 -78 26Q-119 28 -123 -13Z',
        wash(c, -109, -13, -91, 26, SILK, '#cbbb92'),
        NIGHT,
        2.5,
      );
      oval(c, -112, -11, 20, 13, bloom(c, -119, -17, 23, '#a5b3ab', '#1a3228', '#091610'), 0.05, NIGHT, 2);
      oval(c, -118, -15, 6, 2.8, '#fffce6', -0.3);
    },
    1.28,
  );
}
function hand(c, x, y, u, v) {
  const a = Math.atan2(v - y, u - x),
    d = Math.hypot(u - x, v - y);
  place(c, x, y, a, 1, () => {
    rod(c, 0, -12, d, 24, nickel);
    for (let i = 3; i < d; i += 9) {
      rod(c, i, -12, 3, 24, black);
    }
    oval(c, d, 0, 19, 19, wash(c, 0, -20, 0, 20, ...enamel), 0, NIGHT, 2.1);
    nut(c, d, 0, 11, gold);
  });
}
export function pair() {
  const helper = robot(),
    pup = hound();
  return (c, t, press, pull) => {
    const dip = 14 * press,
      reach = -135 + 45 * press;
    place(c, -258, 3 - dip, 0.049 * sin(t * 1.4) + 0.14 * press, 0.84, () => {
      hand(c, -83, 54, -124, 6 + 26 * sin(t * 1.11 + 2));
      c.drawImage(helper, -142, -171, 284, 354);
      const blink = max(0, 1 - Math.abs(((t * 1.13) % 4.2) - 2.37) * 14);
      eyes(c, 6, -29, 22, t, blink);
    });
    hand(c, -200, 55 - dip, reach, 92 + 8 * pull);
    place(c, 261, 50 - 38 * pull, 0.084 * cos(t * 1.27) - 0.18 * press, 0.85, () => {
      place(c, 51, 63, 0.31 * cos(t * 4.6) * (0.59 + press), 1, () => {
        const tail = 'M12 0Q57 17 68 -19Q79 -47 57 -50Q31 -46 46 -24Q64 -7 81 -78';
        line(c, tail, NIGHT, 9.5);
        line(c, tail, '#d49750', 4.5);
        oval(c, 81, -78, 7.2, 8.7, '#ff8d3c', 0, '#692109', 1.7);
      });
      c.drawImage(pup, -147, -147, 280, 302);
      const blink = max(0, 1 - Math.abs(((t * 1.08) % 5.2) - 1.39) * 15);
      eyes(c, -42, -36, 16.5, t + 2, blink);
    });
  };
}

// A small enameled paperweight looks over the top of the completed word.
export function paperweight() {
  return impression(
    144,
    107,
    (c) => {
      c.translate(72, 66);
      const tone = wash(c, -34, -51, 42, 27, '#1a2a2a', '#263634', '#070d0d', '#131e1d');
      brush(c, 'M-46 34C-55 -24 -34 -60 0 -60C41 -60 54 -9 45 35Z', tone, '#bf8a43', 4.4);
      brush(
        c,
        'M-31 31C-52 -32 -17 -54 0 -32C19 -53 49 -23 31 31Z',
        wash(c, -36, -18, 24, 24, SILK, '#fff5d6', '#c6ac78'),
        NIGHT,
        1.5,
      );
      for (const d of [-1, 1]) {
        oval(c, d * 17, -10, 5.8, 10.3, NIGHT);
        oval(c, d * 17 - 1, -14, 2.1, 3.6, SILK);
        oval(c, d * 48, 18, 10, 19, tone, -d * 0.63, '#c19a55', 3);
      }
      brush(c, 'M-14 3Q-1 -4 14 3L0 14Z', '#f28723', '#762308', 1.66);
      line(c, 'M-20 -48Q-29 -47 -34 -35', '#ffe8a8a8', 3);
    },
    1.19,
  );
}
