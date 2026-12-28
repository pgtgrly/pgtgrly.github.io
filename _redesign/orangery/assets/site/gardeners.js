/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gardeners in straw hats and patched overalls, tending a topiary with a copper rose on the watering can.

import { PI, sin, cos, min, max, place, oval, wash, bloom, line, brush } from './paintbox.js';
import {
  bark,
  cream,
  paperWhite,
  saffron,
  orange,
  ink,
  pine,
  spot,
  dash,
  hoop,
  box,
  print,
  drop,
} from './palette.js';

const glass = '#10272a',
  teal = '#114d51';
function hat(c, plant, r) {
  place(c, 0, -75, 0.12, r, () => {
    const crown = 'M-80 -14Q-64 -80 -17 -82Q53 -91 84 -19L75 9Q8 27 -78 6Z';
    brush(c, crown, wash(c, -91, -48, 61, -31, '#ad6432', '#fffbb0', '#ffe58a', '#cf8437'), bark, 4.2);
    c.save();
    c.clip(new Path2D(crown));
    for (let j = 0; j < 15; j++) {
      dash(c, -108 + j * 12, -96, -66 + j * 12, 4, '#90401f79', 2.8);
      dash(c, -81 + j * 12, -92, -137 + j * 12, 4, '#9f52216d', 2.47);
    }
    c.restore();
    brush(
      c,
      'M-76 -41Q-4 -23 77 -38L85 -18Q7 -1 -81 -20Z',
      wash(c, -88, 0, 76, -15, '#114225', '#448a53', '#75a349', '#135035'),
      pine,
      3,
    );
    oval(c, 0, -4, 127, 23, wash(c, -5, -34, 8, 20, '#e3b46b', '#fff7b9', '#bc793c'), 0, bark, 4);
    oval(c, 1, 3, 106, 13, '#724328a3');
    plant.leaf(c, -57, -32, 3.32, 61, 2);
    plant.flower(c, -69, -39, 31, 0.67);
  });
}
function screen(c, x, y, w, h) {
  box(
    c,
    x - w / 2,
    y - h / 2,
    w,
    h,
    h * 0.38,
    wash(c, x, y - h / 2, x + 8, y + h / 2, '#3b6973', glass, '#091418', glass),
    ink,
    5.6,
  );
  oval(c, x - w * 0.31, y - 0.315 * h, 0.073 * w, 0.039 * h, '#f8fbf0ab', -0.47);
  line(c, 'M-43 -29L-56 -1', '#dbfdff28', 5);
}
function eyes(c, x, y, k, t, lift) {
  place(c, x, y, 0, k, () => {
    const blink = 1 - max(0, sin(t * 1.73 - 0.61)) ** 78;
    for (const d of [-1, 1]) {
      place(c, d * 27, 0, 0.008, 1, () => {
        if (lift > 0.58) line(c, 'M-12 4Q0 -17 12 4', paperWhite, 9.1);
        else box(c, -8.8, -23 * blink, 17.6, 5 + 43 * blink, 9, paperWhite);
      });
    }
  });
}
function casing(c, plant) {
  for (const d of [-1, 1]) {
    box(c, 97 * d - 17, -35, 34, 70, 14, wash(c, 0, -28, 0, 24, '#fc9f2d', orange, '#ac320e'), bark, 4);
    hoop(c, 102 * d, 0, 9);
  }
  box(
    c,
    -104,
    -80,
    207,
    164,
    69,
    bloom(c, -55, -57, 207, '#ffe264', '#ffa118', '#ff6416', '#b53a0f'),
    bark,
    6,
  );
  box(c, -96, -74, 191, 148, 59, '#ef6c0d33', saffron, 2);
  screen(c, 7, -2, 162, 110);
  hat(c, plant, 1);
  dash(c, -35, 64, -24, 64, cream, 3.4);
  dash(c, 24, 64, 35, 64, cream, 3.4);
}
function hound(c, plant) {
  box(
    c,
    -101,
    -73,
    193,
    159,
    58,
    bloom(c, -43, -52, 180, paperWhite, '#fff2c8', '#ecd2a9', '#aea276'),
    ink,
    6,
  );
  box(c, -94, -61, 142, 121, 46, teal, ink, 3.2);
  screen(c, -29, -3, 102, 86);
  oval(c, -97, 42, 32, 21, cream, 0.12, ink, 3.8);
  oval(c, -113, 30, 23, 18, bloom(c, -127, 21, 32, '#649791', teal, '#082c34'), -0.31, ink, 3);
  oval(c, -122, 22, 6.3, 3.6, '#ffffef', -0.36);
  line(c, 'M-91 57Q-79 63 -59 51', ink, 3.3);
  hat(c, plant, 0.8);
}
function flap(c) {
  brush(
    c,
    'M-9 7C-9 -13 12 -20 23 -8Q42 9 57 66Q78 126 56 132C18 148 7 91 3 70Q-8 47 -9 7Z',
    wash(c, 0, 24, 57, 137, '#368379', teal, '#0a303a'),
    ink,
    4.5,
  );
  line(c, 'M26 14Q40 30 46 72', '#59a79c', 5.9);
  hoop(c, 9, 10, 13);
}
function overalls(c, dog) {
  box(c, -77, 42, 154, 148, 49, dog ? cream : orange, ink, 4.7);
  brush(
    c,
    'M-73 81L-28 114H26L71 81Q87 100 80 166L62 190H-62L-81 167Q-89 100 -73 81Z',
    wash(c, -73, -112, 56, 179, '#318e75', '#337553', '#124532'),
    ink,
    4,
  );
  if (dog) {
    box(c, -76, 74, 146, 33, 12, wash(c, -11, 68, 5, 109, '#f25d03', '#f9740c', '#ff9b25'), bark, 4);
    hoop(c, -31, 106, 14);
  }
  for (const d of [-1, 1]) {
    if (!dog) dash(c, d * 49, 74, d * 31, 127, teal, 17);
    hoop(c, d * 35, 124, 8);
  }
  box(c, -33, 144, 65, 34, 8, pine, cream, 2.75);
}
function clay(c, x, y, w, d) {
  place(c, x, y, 0, w / 172, () => {
    brush(
      c,
      'M-80 1L-63 101Q-56 115 0 116Q56 115 63 101L80 1Z',
      wash(c, -83, 81, 81, 48, '#862c0d', '#e86f2c', '#ca4e17', '#81280f'),
      bark,
      4.9,
    );
    box(
      c,
      -89,
      -16,
      178,
      36,
      9,
      wash(c, -90, 0, 90, 2, '#cc5627', '#ffab60', '#ef7229', '#9f4016'),
      bark,
      3.8,
    );
    dash(c, -72, 10, 72, 10, '#863116', 3.7);
    for (let j = -3; j <= 3; j++) {
      place(c, j * 17, 46, 0.42 + PI * (Math.abs(j) % 2), 1, () => {
        oval(c, 0, 0, 6.8, 15, d ? cream : '#ffbe79');
      });
    }
  });
}
function wateringCan(c) {
  const glow = wash(c, -103, -66, 51, 55, '#175a56', '#4f9781', '#87beb1', '#398b7a', '#144f43');
  oval(c, -72, -6, 37, 41, null, 0, ink, 21);
  oval(c, -72, -6, 37, 41, null, 0, '#88bba6', 11);
  oval(c, 0, -55, 64, 51, null, 0, ink, 19);
  oval(c, 0, -55, 64, 51, null, 0, '#528e7b', 11);
  brush(c, 'M46 18L155 -84L172 -72L65 48Z', glow, ink, 4.62);
  brush(
    c,
    'M139 -82L161 -53L207 -67L170 -114Z',
    wash(c, 150, -91, 194, -76, '#e7a547', '#fff4a7', '#b97027'),
    ink,
    5,
  );
  for (let j = 0; j < 5; j++) spot(c, 162 + j * 8, -96 + j * 8, 3.2, bark);
  box(c, -69, -51, 138, 114, 27, glow, ink, 5.3);
  box(c, -73, -55, 146, 17, 7, cream, ink, 3.24);
  dash(c, -55, 41, 53, 41, cream, 3.17);
  hoop(c, -4, 0, 22);
  const s = 'M-4 51Q-21 14 -47 4Q-28 -13 -6 13Q9 -5 22 0Q16 19 2 18L4 51Z';
  place(c, -3, -5, 0.26, 0.44, () => brush(c, s, pine));
}
function arm(c, x, y, X, Y, hand = cream) {
  // Two articulated rods, with a brass pin at the elbow.
  const sign = Math.sign(x);
  const flex = Math.max(0.22, 1 - Math.hypot(X - x, Y - y) / 224);
  const u = 0.5 * (x + X) + sign * 39 * flex,
    v = 0.5 * (y + Y) + 23 * flex;
  const p = wash(c, x, y, X, Y, '#253432', '#fff1b3', '#93532a', '#307b72');
  for (const [w, colour] of [
    [29, ink],
    [21, p],
  ]) {
    dash(c, x, y, u, v, colour, w);
    dash(c, u, v, X, Y, colour, w);
  }
  hoop(c, x, y, 17);
  hoop(c, u, v, 14);
  spot(c, X, Y, 25, hand, ink, 4);
  for (let j = 0; j < 3; j++) dash(c, X - 14 + j * 10, Y - 9, X - 12 + j * 10, Y + 8, '#774619', 3);
}
function helper(c, plant) {
  for (const d of [-1, 1]) oval(c, d * 20, 46, 19, 10, saffron, 0.14 * d, bark, 3.6);
  oval(c, 0, -4, 47, 59, glass, 0, pine, 3.9);
  oval(c, 0, 7, 37, 39, cream);
  for (const d of [-1, 1]) {
    oval(c, d * 17, -8, 18, 28, cream);
    oval(c, d * 17, -17, 4.6, 8.6, ink);
  }
  brush(c, 'M-17 -3L0 -11L18 -4L1 10Z', saffron, bark, 2.9);
  box(c, -38, 13, 76, 14, 6, '#007966', ink, 3);
  brush(c, 'M9 17Q19 13 26 22L33 42L21 38L16 44Z', '#00a184', ink, 3);
  place(c, 0, 35, -0.12, 1, () => hat(c, plant, 0.48));
}
function stream(tear, c, t, startX, startY, pour) {
  // Distances are measured between the moving spout and the lip of the
  // terracotta pot. Split the jet into streams through the holes in the rose.
  const reach = 48 - startX,
    fall = max(21, 91 - startY);
  c.save();
  c.globalAlpha *= min(1, pour * 1.27);
  c.strokeStyle = '#d9fffb';
  c.lineWidth = 2.83;
  for (let j = -1; j <= 1; j++) {
    const x = startX + reach * 0.72 + j * 21;
    c.beginPath();
    c.moveTo(startX, startY + 12 * j);
    c.quadraticCurveTo((startX + x) * 0.5, startY - 7, x, startY + fall);
    c.stroke();
  }
  c.restore();
  const count = 27;
  for (let j = 0; j < count; j++) {
    const q = (j / count + t * 1.68) % 1;
    const opening = (j % 5) - 2;
    const x = startX + (reach * 0.72 + 13 * opening) * q;
    const y = startY + (fall + 14) * q * q - 14 * q + 7.5 * opening * (1 - q);
    const z = (0.36 + 0.067 * cos(7 * j)) * (1 - 0.093 * q);
    place(c, x, y, -0.78 + q * 0.64, z * min(1, pour * 2.11), () => tear(c));
  }
  for (let j = 0; j < 8; j++) {
    const q = (j * 0.37 + 2.39 * t) % 1;
    const x = (j - 3.5) * (12 + 21 * q);
    place(c, x, 91 - 39 * sin(q * PI), x * 0.02, 0.46 * (1 - q) * pour, () => tear(c));
  }
}
function bracket(c, d) {
  place(c, 467 * d, 196, 0, 0.93, () => {
    c.scale(d, 1);
    const iron = wash(c, -37, 7, 21, 76, '#84a577', '#185840', '#0d392b');
    const edge = '#adc17a';
    brush(c, 'M18 0V129H-3C-9 63 -35 27 -103 20V0Z', iron, ink, 5);
    line(c, 'M-77 13Q-8 16 8 88L9 7', edge, 2);
    line(c, 'M0 89C-26 49 -59 68 -43 88Q-26 101 -19 86', ink, 10);
    line(c, 'M0 89C-26 49 -59 68 -43 88Q-26 101 -19 86', edge, 2.6);
    hoop(c, 7, 114, 6.8);
  });
}

export function gardeners(plant) {
  const person = print(291, 363, (c) => casing(c, plant), 1.31);
  const dog = print(291, 363, (c) => hound(c, plant), 1.21);
  const ear = print(173, 289, flap, 1.19);
  const spout = print(442, 270, wateringCan, 1.12);
  let fizz;
  const tear = print(
    51,
    56,
    (p) => {
      oval(p, 0, 0, 18, 21, '#63beca', 0, '#114e53', 2.4);
      drop(p, 0, 0, 19, 0);
    },
    1.21,
  );
  const table = print(1020, 200, (c) => {
    c.translate(0, -232);
    bracket(c, 1);
    bracket(c, -1);
    box(
      c,
      -495,
      142,
      990,
      63,
      11,
      wash(c, -118, 143, -116, 203, '#8b4c18', '#bf8041', '#8a4716', '#563113'),
      ink,
      6,
    );
    dash(c, -473, 154, 477, 154, '#edbe7d', 4.3);
    dash(c, -475, 193, 477, 193, '#6d3212', 3.6);
    for (let j = 0; j < 18; j++) {
      const x = -462 + j * 48,
        y = 162 + 7.5 * (cos(j * 5) + 1);
      const w = 37 + 27 * sin(j * 8);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 21, y + 4.4, x + w, y + 1.8);
      c.lineWidth = 2;
      c.strokeStyle = j % 2 ? '#773611ab' : '#f6b5679b';
      c.stroke();
    }
    for (const d of [-1, 1]) {
      box(
        c,
        d * 467 - 14,
        143,
        28,
        59,
        7,
        wash(c, 0, 141, 0, 207, '#437050', '#183525', '#105144'),
        ink,
        3.3,
      );
      hoop(c, d * 467, 170, 7.7);
    }
    for (let j = -6; j <= 6; j++) hoop(c, 73 * j, 176, 8.7);
  });
  const pots = print(
    1020,
    108,
    (p) => {
      p.translate(0, -95);
      clay(p, -337, 77, 184, 1);
      clay(p, 0, 98, 247, 0);
      clay(p, 338, 89, 163, 1);
    },
    0.85,
  );
  return {
    pots(c) {
      pots(c, 0, 95);
    },
    bench(c) {
      table(c, 0, 232);
    },
    tend(c, t, lift, pour, guest) {
      if (guest) {
        fizz ??= print(151, 188, (p) => helper(p, plant), 1.26);
        place(c, 165, 89 - 26 * lift - 4 * cos(t * 2.44), 0.037 * sin(2 * t) - 0.19 * lift, 0.98, () => {
          for (const d of [-1, 1]) oval(c, d * 43, 5, 13, 32, glass, d * (0.44 + 0.3 * sin(4 * t) + lift));
          fizz(c);
        });
      }
      const a = 0.13 + 0.65 * pour + 0.029 * sin(1.82 * t);
      const x = 92 + 42 * lift,
        y = 135 - 145 * lift;
      const ux = 0.81 * cos(a),
        uy = 0.81 * sin(a);
      place(c, -349, -38, 0, 1, () => {
        overalls(c, false);
        place(c, -66, -54, 0.13 * sin(t * 2.47) - 0.31 * lift, 1, () => {
          line(c, 'M0 0L-41 -74L-25 -105L-49 -148', ink, 11);
          line(c, 'M0 0L-41 -74L-25 -105L-49 -148', '#d8ba67', 4);
          spot(c, -49, -148, 17, bloom(c, -55, -151, 22, '#fff984', orange, '#c73408'), ink, 4.1);
        });
        place(c, 0, -23 * lift, 0.039 * sin(t * 1.74) + 0.11 * lift, 1, () => {
          person(c);
          eyes(c, 15 + 8 * cos(t * 1.77), -2, 1, t, lift);
        });
        arm(c, 63, 112, x + 84 * uy, y - 84 * ux);
        place(c, x, y, a, 0.81, () => spout(c));
        arm(c, -63, 117, x - 78 * ux - 49 * uy, y - 78 * uy + 49 * ux);
      });
      // Work in the bench's coordinates once both of the can's
      // transforms have been accounted for.
      if (pour > 0.041) stream(tear, c, t, x + 190 * ux + 85 * uy - 349, y + 190 * uy - 85 * ux - 38, pour);
      place(c, 350, -23, 0, 0.91, () => {
        place(c, 47, 136, 0.18 * sin(t * 4.31) + 0.32 * lift, 1, () => {
          line(c, 'M0 0Q60 3 92 -38L55 -71Q93 -137 116 -96', ink, 12);
          line(c, 'M0 0Q60 3 92 -38L55 -71Q93 -137 116 -96', cream, 4.8);
          plant.flower(c, 115, -95, 26, 0.62);
        });
        overalls(c, true);
        place(c, -9, -21 * lift, 0.066 * sin(t * 2.1) - 0.14 * lift, 1, () => {
          dog(c);
          eyes(c, -35 - 4 * sin(t * 1.7), -4, 0.76, t + 1.13, lift);
          place(c, 46, -32, -0.168 + 0.15 * cos(2.48 * t) - 0.77 * lift, 0.98, () => ear(c));
        });
        const paw = 136 - 81 * lift + 7 * sin(t * 2.89);
        arm(c, -59, 114, -109, paw);
        arm(c, 48, 114, 31, 147 - 8 * lift);
        plant.leaf(c, -113, paw - 11, -2.61 + 0.17 * sin(t * 3.4) - 0.29 * lift, 73, 4);
        if (pour > 0.03) place(c, -149, paw - 48 + 0.91 * sin(2.9 * t), 0.16, 0.73 * pour, () => tear(c));
      });
    },
  };
}
