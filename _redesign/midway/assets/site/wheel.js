/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A Ferris wheel on the pier. Each cabin is a pendulum. It feels the
// tangential and centripetal acceleration of its own moving suspension.
import { paper, oval, brush, place, wash, bloom, line, TAU, PI, sin, cos } from './paintbox.js';
import { gold, teal, ivory, oak, brass, ruby, ink, velvet, bar, jewel, bulb, flare, stake } from './gilt.js';
const CABINS = 12,
  REACH = 254,
  GRAVITY = 1460,
  LENGTH = 51,
  DRAG = 1.34;
const WHEEL = TAU / CABINS;
const hues = ['#ed2d5c', '#119898', '#ee8f2e', '#436dc2'];
const darks = ['#782345', '#0e314e', '#a33a27', '#1c285e'];

function basket(c, tone) {
  const colour = hues[tone],
    shade = darks[tone];
  c.translate(58, 12);
  for (const x of [-30, 30]) stake(c, x, 13, 5, 58);
  bar(c, -31, 21, 62, 43, bloom(c, 0, 30, 51, '#fff8af', '#ffb249', '#fc6434'), ink, 1.2, 8);
  for (const x of [-24, -12, 0, 12, 24]) bar(c, x - 1.3, 22, 2.6, 39, oak, null, 0);
  for (const x of [-12, 11]) {
    oval(c, x, 41, 6.2, 6.4, ink);
    oval(c, x, 55, 10, 10, ink);
    if (x === 11 && tone % 2 === 0) line(c, 'M16 50L23 42L22 33', ink, 4);
  }
  const hull = 'M-39 54H39L33 77Q0 94 -33 77Z';
  brush(c, hull, wash(c, -34, 54, 40, 69, shade, colour, colour, shade), ink, 2.4);
  line(c, 'M-35 73Q0 91 35 73', brass, 2.18);
  bar(c, -41, 52, 82, 9, gold(c, 52, 10), oak, 1.1, 4);
  const roof = 'M0 1Q24 6 45 27Q3 33 -45 27Q-24 6 0 1Z';
  brush(c, roof, wash(c, -31, 0, 31, 0, shade, colour, colour, shade), ink, 2.2);
  for (const x of [-25, 0, 25]) line(c, 'M0 5L' + x + ' 28', ivory, 1.35);
  bar(c, -46, 24, 92, 7, gold(c, 24, 7), ink, 0.96, 3);
  jewel(c, 0, 2, 9, shade);
  jewel(c, 0, 66, 13, shade);
  flare(c, 0, 66, 8);
  for (let i = -2; i <= 2; i++) bulb(c, i * 17, 29, 2.1);
}

function truss(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const d = 'M12 -5L230 325';
    line(c, d, ink, 46);
    line(c, d, brass, 37);
    line(c, d, teal(c, 0, 344), 31);
    for (let i = 0; i < 12; i++) {
      const y = 22 + i * 26;
      line(c, 'M' + y * 0.66 + ' ' + y + 'l32 -4l-15 29', ivory, 2);
    }
    bar(c, 189, 301, 83, 46, gold(c, 304, 47), ink, 3, 12);
    bar(c, 170, 336, 122, 36, velvet(c, 334, 38), ink, 2, 13);
    jewel(c, 233, 326, 22, '#166675');
    c.restore();
  }
}

function station(c) {
  bar(c, -322, 345, 644, 64, teal(c, 342, 72), ink, 4, 16);
  for (let i = -10; i <= 10; i++) bar(c, i * 29 - 2, 348, 4, 52, brass, oak, 1);
  for (const y of [350, 371, 398]) bar(c, -327, y, 654, 9, gold(c, y, 9), ink, 1.5, 5);
  for (let i = -6; i <= 6; i++) bulb(c, i * 49, 358, 5);
  for (const x of [-312, -248, 248, 312]) {
    stake(c, x, 286, 19, 116);
    jewel(c, x, 289, 16, ruby);
    bulb(c, x, 281, 5.4);
  }
}

function struts(c) {
  c.translate(270, 270);
  const depth = wash(c, 0, -232, 0, 232, '#1e1341', '#4c203e', '#110f27');
  oval(c, 0, 0, 249, 249, '#34326040', 0, depth, 9);
  for (let i = 0; i < CABINS; i++) {
    place(c, 0, 0, i * WHEEL, 1, () => {
      line(c, 'M15 0L234 -60L253 0L234 60Z', oak, 5);
      line(c, 'M15 0L234 -60L253 0L234 60Z', brass, 2.2);
      line(c, 'M36 -6L183 49L145 -40L36 6', ivory, 2.1);
      const d = 'M1 -6L240 -6L260 0L240 6H0Z';
      brush(c, d, teal(c, -6, 14), ink, 1.9);
      line(c, 'M45 0H240', ivory, 1.7);
      for (let j = 2; j < 6; j++) {
        const x = j * 39;
        oval(c, x, 0, 4, 4, ruby, 0, brass, 1.28);
      }
      jewel(c, 251, 0, 12, ruby);
    });
  }
  for (const [r, n, v] of [
    [115, 9, ivory],
    [154, 7, brass],
    [201, 11, ruby],
    [229, 8, brass],
  ]) {
    oval(c, 0, 0, r, r, null, 0, ink, n + 4);
    oval(c, 0, 0, r, r, null, 0, v, n);
    oval(c, 0, 0, r - 2, r - 2, null, 0, ivory, 1.35);
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * TAU) / 72;
    oval(c, 201 * cos(a), 201 * sin(a), 4, 4, ivory);
    oval(c, 229 * cos(a), 229 * sin(a), 3, 3, ruby);
  }
}

function boss(c, letters) {
  c.translate(114, 114);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    oval(c, 80 * cos(a), 80 * sin(a), 23, 12, brass, a, oak, 1.6);
    jewel(c, 93 * cos(a), 93 * sin(a), 7, ruby);
  }
  oval(c, 0, 0, 85, 85, gold(c, -83, 173), 0, ink, 3);
  oval(c, 0, 0, 72, 72, velvet(c, -73, 150), 0, oak, 3);
  oval(c, 0, 0, 62, 62, bloom(c, 0, -35, 121, '#0d6475', '#17395c', ink), 0, ivory, 2);
  c.font = '900 67px Fraunces, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = ink;
  c.fillText(letters, 0, 9, 105);
  c.fillStyle = gold(c, -27, 57);
  c.fillText(letters, 0, 4, 105);
  for (const y of [-44, 44]) flare(c, 0, y, 10);
}

export function wheel(sharp, name) {
  const letters = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  return {
    struts: paper(540, 540, struts, sharp),
    boss: paper(228, 228, (c) => boss(c, letters), sharp),
    stand: paper(
      690,
      462,
      (c) => {
        c.translate(345, 42);
        truss(c);
      },
      sharp,
    ),
    landing: paper(
      690,
      165,
      (c) => {
        c.translate(345, -257);
        station(c);
      },
      sharp,
    ),
    cabins: hues.map((_, i) => paper(116, 106, (c) => basket(c, i), sharp)),
  };
}
export function pendulums() {
  return Array.from({ length: CABINS }, (_, i) => ({ a: i * WHEEL, tilt: 0, v: 0 }));
}
export function swing(group, a, w, alpha, dt) {
  for (const cabin of group) {
    const phi = a + cabin.a;
    const ax = -REACH * (cos(phi) * w * w + sin(phi) * alpha);
    const ay = REACH * (cos(phi) * alpha - sin(phi) * w * w);
    const force = (ax * cos(cabin.tilt) - (GRAVITY - ay) * sin(cabin.tilt)) / LENGTH;
    cabin.v += (force - DRAG * cabin.v) * dt;
    cabin.tilt += cabin.v * dt;
  }
}
export function turn(c, b, group, a, surge, t) {
  c.save();
  c.translate(0, -72);
  oval(c, 0, 387, 367, 39, '#1a0e3088');
  c.drawImage(b.stand, -345, -42, 690, 462);
  c.save();
  c.rotate(a);
  c.drawImage(b.struts, -270, -270, 540, 540);
  for (let i = 0; i < 72; i++) {
    const r = 201,
      phi = (i * TAU) / 72;
    const pulse = 0.57 + 0.43 * cos((i * PI) / 6 + t * 4);
    bulb(c, r * cos(phi), r * sin(phi), 4.1 + surge * 1.6, pulse);
  }
  for (let i = 0; i < CABINS; i++) {
    const phi = i * WHEEL;
    const power = 0.69 + 0.31 * sin(t * 3 + i);
    for (const r of [115, 154, 229]) bulb(c, r * cos(phi), r * sin(phi), 5, power);
  }
  c.restore();
  c.drawImage(b.boss, -114, -114, 228, 228);
  for (let i = 0; i < CABINS; i++) {
    const e = group[i];
    const x = REACH * cos(e.a + a),
      y = REACH * sin(e.a + a);
    c.save();
    c.translate(x, y);
    c.rotate(e.tilt);
    c.drawImage(b.cabins[i % 4], -58, -12, 116, 106);
    bulb(c, 0, 38, 6.4, 0.56 + 0.26 * sin(3.1 * t + i * 0.81));
    c.restore();
  }
  c.drawImage(b.landing, -345, 257, 690, 165);
  c.restore();
}
