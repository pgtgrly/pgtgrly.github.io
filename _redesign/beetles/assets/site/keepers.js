/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two wind-up enamel figures tend the beetle. One lifts a tiny inspection light, the other follows it.
import { line, brush, oval, bloom, place, sin, cos, max, min } from './paintbox.js';
import { piece, dark, gold, curved, light, gilt } from './chitin.js';
import { sides, sparkle, rivet } from './cabinet.js';

const visor = 'M-48 28C-75 -17 -40 -47 3 -47C41 -47 75 -23 51 25C35 43 -31 41 -48 28Z';
const glass = (c, x, y, r) => bloom(c, x, y, r, '#304658', '#132336', '#020918', '#080414', '#263043');
const orange = (c, x, y, r) => bloom(c, x, y, r, '#fff2a0', '#ffbf45', '#ff7220', '#c33811', '#5a1c24');
const ivory = (c, x, y, r) => bloom(c, x, y, r, '#fffefb', '#fff3ce', '#f7ecc8', '#cc9565', '#8b4e4a');
const teal = (c, x, y, r) => bloom(c, x, y, r, '#8be8cf', '#21837b', '#07404a', '#10182c');
function screen(c) {
  brush(c, visor, gold(c, -48, 50, 64, -19), dark, 5.6);
  brush(c, visor, glass(c, -23, -33, 86), gold(c, -40, -36, 41, 32), 2.94);
  line(c, 'M-48 -22Q-34 -40 -4 -40', '#edfff080', 3.6);
  oval(c, 37, -23, 9, 3.4, '#86b6bf66', 0.73);
}
function face(c, x, y, t, bend, width) {
  const blink = max(0.096, min(1, 1.15 - 1.11 * max(0, cos(t * 1.72)) ** 112));
  for (const d of sides) {
    c.save();
    c.translate(x + d * width, y - bend * 4);
    c.scale(1, blink);
    oval(c, 0, 0, 17, 27, bloom(c, 0, 0, 22, '#fff5a052', '#eefff900'));
    oval(c, 0, 0, 6.8, 15.4, '#fff7ca', bend * 0.051);
    c.restore();
  }
}
function bead(c, x, y, k = 1) {
  place(c, x, y, 0.3, k, () => rivet(c));
}
export function attendants() {
  const globe = piece(-90, -85, 180, 164, (c) => {
    for (const d of sides) {
      oval(c, d * 72, 6, 13, 24, gold(c, 73 * d, -15, 71 * d, 21), 0, dark, 2.2);
      bead(c, d * 78, 5, 0.78);
    }
    oval(c, 0, 0, 77, 70, orange(c, -18, -44, 120), 0, dark, 4);
    oval(c, 0, 0, 74, 67, null, 0, gold(c, -43, -57, 52, 62), 1.8);
    line(c, 'M-70 -15Q-63 -42 -45 -47M17 -60Q50 -60 62 -29', '#fff4b4', 3.2);
    c.save();
    c.translate(8, 3);
    c.scale(1.08, 1.16);
    screen(c);
    c.restore();
    line(c, 'M-39 46Q-5 76 42 49', '#8e3617', 2.3);
    for (let i = 0; i < 5; i++) bead(c, -19 + i * 12, 54 + 3 * cos(i - 2), 0.32);
  });
  const body = piece(-68, -60, 136, 178, (c) => {
    for (const d of sides) {
      oval(c, d * 27, 79, 12, 25, gold(c, 13 * d, 68, 41 * d, 79), 0, dark, 2);
      const sole = 'M-17 105Q-18 89 -4 87L4 87Q25 87 29 104Q21 113 -17 108Z';
      c.save();
      c.translate(27 * d, 0);
      c.scale(d, 1);
      brush(c, sole, orange(c, 8, 89, 25), dark, 2);
      line(c, 'M-17 105Q-1 109 29 103', light, 2);
      c.restore();
    }
    brush(c, 'M-34 -24H39Q56 13 43 60Q-2 81 -44 60Q-50 17 -34 -24Z', orange(c, -20, -12, 90), dark, 3.4);
    line(c, 'M-42 53Q-1 72 41 53', gilt, 3.2);
    for (const y of [0, 5, 10]) line(c, 'M-19 ' + y + 'h38', gold(c, -20, 0, 23, 0), 4);
    curved(c, 1, 31, 20, 20, '#254051');
    oval(c, 0, 29, 15, 15, ivory(c, 8, 18, 28), 0, '#65351c', 1.7);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      oval(c, 11 * cos(a), 29 + 11 * sin(a), 1.32, 1.3, dark);
    }
    line(c, 'M-2 33L7 22', '#963717', 2);
  });
  const arm = piece(-19, -22, 127, 46, (c) => {
    line(c, 'M0 0H84', dark, 16);
    line(c, 'M0 0H84', gold(c, 10, -9, 12, 7), 11);
    for (let i = 1; i < 11; i++) line(c, 'M' + i * 7 + ' -6v12', '#40222b', 1.65);
    for (const x of [0, 84]) {
      curved(c, x, 0, 15, 15, '#f2761b');
      bead(c, x, 0, 0.89);
    }
  });
  const lamp = piece(-34, -108, 73, 134, (c) => {
    line(c, 'M0 14L0 -58', dark, 11);
    line(c, 'M0 14L0 -58', gold(c, -6, -16, 6, -16), 8);
    const base = 'M-15 -50L-8 -80L8 -80L16 -50Q0 -37 -15 -50Z';
    brush(c, base, orange(c, -9, -81, 36), dark, 3);
    oval(c, 0, -79, 27, 19, ivory(c, -12, -82, 50), 0, '#754625', 4);
    for (let j = -7; j < 10; j += 5) line(c, 'M-13 ' + (-55 + j) + 'H13', gold(c, -14, -55, 13, -65), 3.6);
  });
  function botch(c, t, bend) {
    body(c);
    place(c, -42, 3, 2.09, 0.62, () => arm(c));
    place(c, 42, 3, -0.58 + 0.34 * sin(t * 2.3) - 0.62 * bend, 0.97, () => {
      arm(c);
      c.translate(84, 0);
      c.rotate(0.92 + 0.54 * bend);
      lamp(c);
      sparkle(c, 0, -79, 25 + 14 * bend, 0.77);
    });
    place(c, -2, -40 + 2.1 * sin(2 * t) - 4 * bend, -0.084 + 0.049 * sin(1.89 * t) - 0.086 * bend, 1, () => {
      c.save();
      c.translate(-23, -57);
      c.rotate(0.098 * sin(t * 2.2));
      const wire = 'M0 3L-20 -37L-44 -29L-62 -55';
      line(c, wire, dark, 6.2);
      line(c, wire, gold(c, -61, -27, 5, -57), 3.4);
      curved(c, -62, -55, 11, 11, '#ff4b07');
      c.restore();
      globe(c);
      face(c, 17 + 4 * sin(t * 1.3), -1, t, bend, 21);
    });
  }
  const dogHead = piece(-91, -80, 180, 166, (c) => {
    const path = 'M-66 12Q-76 -30 -48 -51Q-7 -80 42 -54C73 -43 87 1 69 30Q46 67 -15 62Q-60 55 -66 12Z';
    brush(c, path, ivory(c, -21, -44, 119), dark, 3.8);
    c.save();
    c.clip(new Path2D(path));
    oval(c, 53, -31, 42, 41, teal(c, 36, -60, 75));
    c.restore();
    place(c, -16, 1, -0.035, 0.92, () => screen(c));
    line(c, 'M-21 46Q1 59 24 44', '#863f23', 2.3);
    line(c, 'M-50 -47Q-26 -63 -6 -59', '#fffef1', 3);
  });
  const ear = piece(-29, -31, 81, 129, (c) => {
    const shape = 'M-21 7C-13 -46 35 -23 40 24C55 113 -13 103 -13 63Q-9 20 -21 7Z';
    brush(c, shape, teal(c, 2, -20, 98), dark, 3.6);
    line(c, 'M-15 -1Q2 -34 24 -7Q36 10 36 31', '#a7dfb889', 2);
    bead(c, 0, 0, 0.85);
  });
  const hound = piece(-86, -50, 192, 159, (c) => {
    for (const d of sides) {
      oval(c, 54 * d + 8, 76, 16, 24, ivory(c, d * 54, 64, 25), 0, dark, 2.3);
      oval(c, 54 * d + 6, 90, 22, 11, teal(c, d * 54, 82, 26), 0, dark, 2.3);
    }
    oval(c, 16, 32, 77, 48, ivory(c, 1, 8, 100), 0, dark, 4);
    oval(c, 59, 34, 35, 36, teal(c, 39, 16, 63), 0, gilt, 1.8);
    bead(c, 58, 32, 1.48);
    line(c, 'M-52 19Q-9 31 25 11', dark, 19);
    line(c, 'M-52 19Q-9 31 25 11', orange(c, -10, 1, 46), 14);
    line(c, 'M-49 15Q-9 26 25 7', '#fff9b5', 2);
    curved(c, -25, 35, 11, 13, '#dfa038');
  });
  function fetch(c, t, bend) {
    place(c, 82, 25, 0.33 * sin(t * 4.64) + bend * 0.21, 1, () => {
      const tail = 'M0 0Q36 -19 14 -40T19 -89';
      line(c, tail, dark, 8.6);
      line(c, tail, gold(c, 0, -25, 32, -37), 4);
      curved(c, 20, -90, 9, 10, '#45b090');
    });
    hound(c);
    place(
      c,
      -19,
      -35 - 5 * bend + 1.4 * cos(2.25 * t),
      0.085 - 0.088 * cos(1.74 * t) + 0.15 * bend,
      1,
      () => {
        dogHead(c);
        face(c, -24 + 2.5 * cos(t * 1.5), -3, t + 1.31, bend, 18.4);
        oval(c, -58, 31, 27, 18, ivory(c, -66, 14, 40), -0.04, dark, 2.5);
        curved(c, -78, 20, 17, 13, '#182a42', -0.2);
        place(c, 53, -27, -0.13 + 0.16 * cos(t * 2.85) - 0.42 * bend, 1, () => ear(c));
      },
    );
  }
  return function keepers(c, t, bend) {
    place(c, -291, 137, 0, 1.1, () => botch(c, t, bend));
    place(c, 284, 148, 0, 1.105, () => fetch(c, t, bend));
  };
}
