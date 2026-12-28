/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot works the hauling line. The dog balances beside the mast and wags in answer.
import { ease, paper, oval, brush, bloom, place, line, wash, sin, cos, max, abs } from './paintbox.js';
import { light } from './silk.js';
const deep = '#241633',
  shade = '#5c1232',
  brass = '#ffd45b',
  pearl = '#fffdcb',
  red = '#fd4d24',
  ink = '#064758';
function joint(c, x, y, r = 12) {
  oval(c, x, y, r, r, bloom(c, x - 2, y - 4, r * 1.45, pearl, '#ffc327', '#ed291f', shade), 0, deep, 3);
}
function leg(c, x, foot) {
  place(c, x, -16, 0, 1, () => {
    line(c, 'M0 -35V8', deep, 19);
    line(c, 'M0 -35V8', brass, 3.8);
    joint(c, 0, -19, 9);
    oval(c, 0, 7, 22, 13, foot, 0, deep, 3.4);
    line(c, 'M-14 5H15', pearl, 2.4);
  });
}
function faceplate(c, w, h) {
  const plate = new Path2D();
  plate.roundRect(-w / 2, -h / 2, w, h, [h * 0.4]);
  brush(c, plate, wash(c, -13, -57, 29, 58, ink, deep, '#182448'), brass, 3.6);
  line(c, 'M' + -w * 0.37 + ' ' + -h * 0.26 + 'q19 -9 50 -8', '#ddfff07f', 3.6);
}
function eyes(c, x, size, open, t, id) {
  const blink = 1 - max(0, 1 - abs(((t + id * 2.37) % 5.05) - 0.14) / 0.14) ** 2 * 0.92;
  place(c, x, 0, 0, size, () => {
    for (const side of [-1, 1]) {
      light(c, side * 22, 0, 34, 3, 0.72);
      const y = 0.5 + blink * (1 - open * 0.7) * 19;
      oval(c, side * 22, -open * 4, 7.7, y, pearl);
      if (open > 0.2) line(c, 'M' + (side * 22 - 8) + ' 3q7 -15 17 0', pearl, 6.8 * open);
    }
  });
}
function robotHead(c) {
  c.translate(121, 143);
  const dome = 'M-84 -22Q-80 -62 -34 -66Q27 -74 64 -53Q96 -37 89 17Q86 59 45 64Q1 69 -49 58Q-94 53 -84 -22';
  const b = bloom(c, 12, -17, 101, '#fff486', '#ff981e', '#f0441f', shade);
  brush(c, dome, b, deep, 5.1);
  line(c, dome, brass, 2);
  for (const d of [-1, 1]) {
    joint(c, d * 85, 3, 16);
    line(c, 'M' + d * 72 + ' -42q' + -d * 23 + ' 56 -3 83', '#9b1c2b', 2.8);
  }
  line(c, 'M-71 -42Q-12 -68 62 -45 M-63 39Q-22 73 64 42', pearl, 2.1);
  line(c, 'M-24 -62l11 -21 -28 -18 -1 -13', deep, 9.8);
  line(c, 'M-24 -62l11 -21 -28 -18 -1 -13', brass, 3.2);
  joint(c, -42, -114, 11.4);
  light(c, -42, -114, 35, 1, 0.66);
  c.translate(11, -1);
  faceplate(c, 131, 87);
}
function boiler(c) {
  c.translate(92, 151);
  for (const d of [-1, 1]) leg(c, d * 29, red);
  brush(
    c,
    'M-44 -118Q0 -140 43 -118Q64 -79 43 -29Q0 -14 -44 -29Q-62 -84 -44 -118',
    bloom(c, -2, -88, 71, pearl, brass, '#ff5e1b', '#b71d24'),
    deep,
    4,
  );
  for (const y of [-93, -73, -53, -33]) line(c, 'M-49 ' + y + 'q55 8 98 0', shade, 2.7);
  oval(c, 0, -74, 34, 34, red, 0, brass, 3);
  oval(c, 0, -74, 28, 28, bloom(c, 3, -78, 39, '#f1ffff', pearl, brass), 0, deep, 3.4);
  line(c, 'M-2 -96v22l13 9', deep, 4.8);
  joint(c, 0, -74, 4.9);
}
let brassHead;
let torso;
function pull(c, d, t, open) {
  place(c, d * 43, -109, d < 0 ? 0.84 + open * 0.36 : -0.04, 1, () => {
    c.scale(d, 1);
    const yy = 14 - 34 * open + sin(t * 1.82) * 8;
    const hinge = 14 + open * 16;
    const bone = new Path2D();
    bone.moveTo(-4, 5);
    bone.quadraticCurveTo(43, 3, 48, hinge);
    bone.lineTo(78, yy);
    line(c, bone, deep, 24);
    line(c, bone, red, 17);
    line(c, bone, brass, 3.7);
    joint(c, 0, 0, 15);
    joint(c, 48, hinge, 12);
    joint(c, 78, yy, 16);
  });
}
export function robot(c, t, open, lean) {
  const x = -292,
    arm = sin(t * 1.82) * 8;
  const cord = new Path2D();
  cord.moveTo(-191, -271);
  cord.lineTo(-201, 17);
  cord.lineTo(-170, 11 + arm - 32 * open);
  line(c, cord, deep, 7);
  line(c, cord, brass, 3.2);
  place(c, x, 111, 0.028 * cos(t * 1.46) - 0.087 * open, 1, () => {
    pull(c, 1, t, open);
    c.drawImage((torso ??= paper(184, 171, boiler, 1.42)), -92, -151, 184, 171);
    pull(c, -1, t, open);
    place(c, 0, -176, -0.071 + sin(t * 1.17) * 0.093 + 0.23 * lean, 1, () => {
      c.drawImage((brassHead ??= paper(241, 231, robotHead, 1.46)), -121, -143, 241, 231);
      eyes(c, 19, 1, open, t, 0);
    });
  });
}
function pup(c) {
  c.translate(129, 157);
  const shell = 'M-89 5Q-92 -51 -58 -66Q15 -86 69 -48Q97 -16 74 39Q58 66 -16 67Q-91 68 -89 5';
  const coat = bloom(c, 11, -17, 112, '#fffbe7', '#fff2a8', '#f09940', '#7a2931');
  brush(c, shell, coat, deep, 4);
  line(c, 'M-61 -46Q2 -73 67 -33 M-64 43Q7 63 52 33', '#bf6747', 2.4);
  line(c, shell, brass, 2.2);
  c.save();
  c.translate(-15, 0);
  faceplate(c, 122, 82);
  c.restore();
  oval(c, -29, 44, 33, 18, pearl, 0, shade, 3);
  oval(c, -29, 39, 15, 8, ink);
  line(c, 'M-30 43V49M-42 48Q-29 60 -16 48', deep, 3);
}
let ivoryHead;
function ear(c, t, open) {
  place(c, 42, -43, -0.06 - 0.33 * open + 0.131 * sin(t * 2.14), 1, () => {
    const leather = 'M-5 -8Q31 -28 45 16Q54 32 68 61C83 103 29 114 10 84Q-5 59 2 26L-6 0';
    brush(c, leather, wash(c, 4, -15, 48, 91, '#21898b', '#064958', '#191e41'), deep, 3.6);
    line(c, 'M3 1Q24 -15 30 14 M43 31Q60 56 57 77', '#7cccb3', 2.5);
  });
}
export function fetch(c, t, open, lean) {
  place(c, 282, 117, 0.036 * cos(t * 2.12) + 0.076 * open, 1, () => {
    const y = 21 * open;
    place(c, 54, -66, -0.41 + (0.16 + open * 0.33) * sin(t * 5.6), 1, () => {
      line(c, 'M1 0L36 -12L27 -46L65 -59L49 -86', deep, 13);
      line(c, 'M1 0L36 -12L27 -46L65 -59L49 -86', brass, 4.5);
      joint(c, 49, -86, 9);
    });
    oval(c, 8, -65, 68, 46, bloom(c, -1, -62, 71, pearl, '#ffd369', '#9f4131'), 0, deep, 4);
    for (let i = -1; i <= 1; i++) line(c, 'M' + i * 28 + ' -99q-7 37 7 60', '#bb714f', 2.7);
    for (const d of [-1, 1]) leg(c, d * 41, pearl);
    place(c, -23, -109, 0.17 + lean * 0.19, 1, () => {
      brush(c, 'M-51 -3Q0 9 51 -3L49 13Q0 29 -49 13Z', red, brass, 3);
      joint(c, -18, 23);
    });
    place(c, -32, -166 + y * 0.32, 0.073 - 0.22 * open + 0.12 * cos(t * 1.67), 0.91, () => {
      c.drawImage((ivoryHead ??= paper(251, 255, pup, 1.36)), -129, -157, 251, 255);
      eyes(c, -24, 0.87, open, t, 1);
      ear(c, t, open);
    });
  });
}

// A third passenger, hidden behind the rail until the tackle turns.
export function fizz(c, t, open) {
  const reveal = ease((open - 0.06) / 0.94);
  place(
    c,
    -117,
    139 - 76 * reveal + 3 * sin(3.14 * t),
    -0.1 + 0.16 * sin(t * 2.46),
    0.72 + 0.28 * reveal,
    () => {
      light(c, 0, -6, 81, 3, 0.79);
      for (const side of [-1, 1]) {
        place(c, side * 36, 41, side * (0.53 + 0.44 * sin(4.1 * t)), 1, () => {
          oval(c, 0, -22, 12, 33, ink, 0, brass, 3);
        });
      }
      oval(c, 0, 8, 43, 54, bloom(c, -7, -26, 73, '#13757b', ink, deep), 0, brass, 3.8);
      brush(c, 'M0 -14C-30 -48 -52 22 -4 32Q38 37 30 -8Q23 -35 0 -14', pearl);
      brush(c, 'M-37 21Q0 33 38 19L42 36Q8 54 -38 37Z', red, brass, 2);
      oval(c, -14, 0, 5, 8, deep);
      oval(c, 14, 0, 5, 8, deep);
      brush(c, 'M-9 9L0 5L10 9L0 19Z', '#ff9b12', shade, 1.8);
      joint(c, -22, 36, 8);
    },
  );
}
