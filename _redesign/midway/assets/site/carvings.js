/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two little conductors, carved like the carousel horses. Bodies,
// heads and the dog's ear have their own pins and can turn independently.
import { paper, wash, bloom, oval, line, brush, sin, cos } from './paintbox.js';
import { bar, gold, brass, ivory, teal, oak, ink, ruby, velvet, shaft, jewel, flare, bulb } from './gilt.js';

const porcelain = '#fff7dd',
  blue = '#0e5268',
  orange = '#eb611c';
function amber(c, x, y, r) {
  return bloom(c, x - r * 0.3, y - r * 0.47, r * 1.57, '#ffec96', '#ffae29', orange, '#b8321e', oak);
}
function china(c, y, h) {
  return wash(c, 0, y, 0, y + h, '#fffbe9', porcelain, '#fae0ad', '#dca56b', '#926055');
}
function glass(c, x, y, w, h, r) {
  c.save();
  c.translate(x, y);
  bar(c, 0, 0, w, h, teal(c, -5, h + 8), oak, 3, r);
  bar(
    c,
    5,
    6,
    w - 10,
    h - 12,
    wash(c, 0, 6, 0, h - 6, '#1e3251', '#09152c', '#110f24', '#302239'),
    ink,
    2,
    r - 3,
  );
  brush(c, 'M14 29Q13 9 39 10L80 11L63 22Q27 19 14 36Z', '#f6faf82f');
  line(c, 'M20 23Q23 16 42 15', '#fef5fff7', 1.45);
  c.restore();
}
function crown(c) {
  // A single bent antenna with a cherry-red cap.
  const d = 'M-12 -71L-19 -115L-52 -134';
  line(c, d, ink, 12);
  line(c, d, brass, 7);
  line(c, d, ivory, 1.7);
  jewel(c, -52, -134, 15, ruby);
  for (const x of [-98, 98]) {
    bar(c, x - 16, -24, 32, 54, teal(c, -24, 60), ink, 3, 11);
    bar(c, x - 13, -14, 26, 35, shaft(c, x - 12, 24), oak, 2, 10);
    oval(c, x, -1, 6, 9, oak);
  }
  bar(c, -100, -78, 200, 151, amber(c, -24, -19, 87), ink, 3.5, 60);
  bar(c, -91, -62, 182, 122, amber(c, 15, 11, 85), oak, 2, 53);
  glass(c, -87, -57, 174, 111, 50);
  line(c, 'M-70 -56Q-61 -71 -18 -71', porcelain, 4);
  bar(c, -29, 60, 58, 8, oak, null, 1, 3);
  for (let i = -3; i <= 3; i++) bar(c, -2 + i * 7, 61, 4, 7, brass, null, 1, 2);
}
function jacket(c) {
  for (const x of [-38, 38]) bar(c, x - 19, 53, 38, 106, shaft(c, x - 23, 49), ink, 2, 12);
  bar(c, -63, 5, 126, 132, amber(c, -17, 20, 88), ink, 3.4, 37);
  bar(c, -56, -7, 112, 26, gold(c, -6, 26), oak, 2, 9);
  brush(c, 'M-55 25Q0 83 55 25L65 88Q51 132 0 124Q-51 132 -65 88Z', teal(c, 34, 90), ink, 3);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    brush(c, 'M0 30L42 5L27 36L43 45L3 77Z', velvet(c, 24, 45), brass, 2);
    brush(c, 'M0 33L25 18Q35 34 27 52Z', velvet(c, 18, 34), oak, 1.6);
    jewel(c, 20, 86, 5, ruby);
    c.restore();
  }
  jewel(c, 0, 33, 10, blue);
}
function puppy(c) {
  // Head facing left, one ear turned over.
  brush(c, 'M-55 -48Q-73 -90 -51 -107Q-18 -99 -14 -49Z', teal(c, -109, 63), ink, 3);
  bar(c, -83, -70, 166, 126, china(c, -65, 140), ink, 3.5, 50);
  brush(c, 'M39 -68C74 -67 91 -39 81 30Q48 36 23 12Q-6 -21 39 -68Z', teal(c, -73, 107), blue, 2);
  glass(c, -86, -50, 144, 88, 37);
  brush(
    c,
    'M-56 15Q-28 15 -18 28Q11 29 16 45Q16 65 -14 65Q-21 62 -28 60Q-36 67 -58 61Q-75 42 -56 15Z',
    china(c, 21, 43),
    oak,
    2,
  );
  oval(c, -39, 29, 14, 10, blue, -0.1, ink, 2);
  oval(c, -44, 24, 5, 2.6, '#adffff');
  line(c, 'M-39 37Q-46 50 -54 43M-39 37Q-32 50 -19 45', ink, 2.25);
}
function ear(c) {
  brush(
    c,
    'M-8 4Q6 -20 28 -7C54 1 68 33 54 87Q43 117 18 85C-4 47 9 19 -8 4Z',
    wash(c, 0, 0, 56, 42, '#12304a', '#228694', '#096073', '#102945'),
    ink,
    3,
  );
  line(c, 'M14 10C37 23 14 49 37 77', '#5ec3c4', 4);
  jewel(c, 5, 3, 11, ruby);
}
function collar(c) {
  bar(c, -57, -6, 125, 125, china(c, 0, 116), ink, 3, 49);
  brush(c, 'M28 24Q74 6 77 87L50 116Q12 79 28 24Z', teal(c, 19, 93), ink, 2);
  for (const x of [-39, 27]) {
    bar(c, x - 21, 37, 39, 101, china(c, 64, 68), oak, 2, 18);
    bar(c, x - 22, 74, 43, 12, gold(c, 74, 12), oak, 2, 4);
  }
  bar(c, -64, -9, 128, 31, amber(c, 12, 0, 38), oak, 3, 10);
  for (const x of [-49, -31, 21, 43]) jewel(c, x, 5, 5, blue);
  jewel(c, -7, 20, 21, brass);
  flare(c, -7, 19, 9);
}

export function carvings(sharp) {
  const make = (w, h, x, y, fn) =>
    paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        fn(c);
      },
      sharp,
    );
  return {
    conductor: make(240, 242, 120, 160, crown),
    jacket: make(150, 178, 75, 11, jacket),
    pup: make(185, 182, 93, 112, puppy),
    collar: make(167, 158, 78, 14, collar),
    ear: make(84, 119, 14, 15, ear),
  };
}

function eyes(c, gaze, wink, small) {
  const w = small ? 15 : 21,
    h = small ? 33 : 50;
  for (const side of [-1, 1]) {
    const x = side * (small ? 26 : 33) + gaze * 7;
    const open = 1 - wink;
    const height = 4 + (h - 4) * open;
    bulb(c, x, 0, w * 0.64, 0.12);
    bar(c, x - w / 2, -height / 2, w, height, '#cbffea', null, 1, w / 2);
    if (height > 15) oval(c, x - 3, 3 - height * 0.39, w * 0.2, w * 0.13, porcelain);
  }
}
function robotArm(c, far, pose) {
  const hand = far ? [-91, 121] : [103 + pose * 25, 29 - pose * 66];
  const x = far ? -64 : 64,
    y = far ? 67 : 60;
  const d = new Path2D();
  d.moveTo(x, y);
  d.quadraticCurveTo(x * 1.42, 117, hand[0], hand[1]);
  line(c, d, ink, 29);
  line(c, d, brass, 22);
  line(c, d, orange, 18);
  line(c, d, ivory, 4.6);
  jewel(c, x, y, 22, blue);
  c.save();
  c.translate(...hand);
  c.rotate(0.42 + pose * 0.18);
  if (!far) {
    line(c, 'M0 28V-89', oak, 10);
    line(c, 'M0 27V-88', brass, 6);
    line(c, 'M0 19V-88', ivory, 1.8);
    bulb(c, 0, -93, 7);
    flare(c, 0, -93, 23);
  }
  bar(c, -23, -19, 46, 45, amber(c, -5, 1, 27), ink, 2.6, 17);
  for (let i = -1; i <= 1; i++) bar(c, -6 + i * 13, -14, 12, 25, amber(c, -5, -6, 20), oak, 1.2, 5);
  c.restore();
}
export function robot(c, b, t, act, blink) {
  const lev = sin(2.2 * t);
  c.save();
  c.translate(0, -act * 19 - lev * 3);
  robotArm(c, true, act);
  c.drawImage(b.jacket, -75, 34, 150, 178);
  robotArm(c, false, 0.42 + 0.24 * sin(3.76 * t) + act * 0.34);
  c.translate(0, -4);
  c.rotate(-0.08 + 0.064 * sin(1.9 * t) + act * 0.18);
  c.drawImage(b.conductor, -120, -160, 240, 242);
  eyes(c, 0.76 * sin(t * 1.3), blink, false);
  bulb(c, -52, -134, 7, 0.45 + act * 0.55);
  c.restore();
}
export function dog(c, b, t, act, blink) {
  const wag = sin(t * 6.3);
  c.save();
  c.translate(0, -17 * act);
  c.save();
  c.translate(53, 104);
  c.rotate(0.28 * wag - 0.18 * act);
  line(c, 'M0 0Q53 6 58 -32L42 -55L68 -77', ink, 10);
  line(c, 'M0 0Q53 6 58 -32L42 -55L68 -77', brass, 5);
  jewel(c, 68, -77, 11, blue);
  c.restore();
  c.drawImage(b.collar, -78, 37, 167, 158);
  c.save();
  c.rotate(0.12 + 0.13 * cos(2.4 * t) - 0.37 * act);
  c.drawImage(b.pup, -93, -112, 185, 182);
  c.save();
  c.translate(-14, -13);
  eyes(c, -0.5 + 0.47 * sin(t), blink, true);
  c.restore();
  c.translate(61, -54);
  c.rotate(-0.21 + 0.21 * sin(t * 4) - 0.65 * act);
  c.drawImage(b.ear, -14, -15, 84, 119);
  c.restore();
  for (const x of [-44, 23]) {
    c.save();
    c.translate(x, 137 + (x < 0 ? sin(5 * t) * 6 - 25 * act : 0));
    bar(c, -24, -18, 48, 34, china(c, -17, 31), ink, 2.5, 17);
    for (const i of [-1, 1]) line(c, 'M' + 5 * i + ' 10v6', oak, 1.7);
    c.restore();
  }
  c.restore();
}
export function guest(c, t, high) {
  c.save();
  c.rotate(0.16 * sin(3.6 * t));
  oval(c, 0, 6, 40, 55, teal(c, -72, 112), 0, ink, 3);
  oval(c, 2, 23, 28, 32, porcelain);
  for (const s of [-1, 1]) {
    oval(c, s * 36, 9 - 17 * high, 10, 28, blue, s * (0.48 - high * 1.7), ink, 2);
    oval(c, s * 13, -15, 15, 20, porcelain);
    oval(c, s * 12, -15, 6, 10, ink);
    oval(c, s * 12 - 2, -19, 2, 3, 'white');
  }
  brush(c, 'M-14 2Q0 -8 14 2L0 13Z', brass, oak, 2);
  c.restore();
}
