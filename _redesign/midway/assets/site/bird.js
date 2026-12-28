/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of enamel birds ride the flanks of the organ. Their brass
// hinges turn at the shoulder and at the base of the bill.
import { paper, bloom, brush, oval, line, place, sin, cos, TAU } from './paintbox.js';
import { gold, teal, velvet, brass, ivory, oak, ink, jewel, flare, stake } from './gilt.js';

function feathers(c, red) {
  const fill = red ? velvet : teal;
  for (let i = 0; i < 3; i++) {
    place(c, -11, 6, 0.44 - i * 0.23, 1 - i * 0.1, () => {
      brush(c, 'M0 -9C-24 -15 -58 17 -55 98Q-32 87 -28 47Q-20 19 2 8Z', fill(c, -10, 101), oak, 2);
      line(c, 'M-4 0Q-39 7 -47 79', brass, 2.8);
      line(c, 'M-10 2Q-27 10 -34 29', ivory, 1.2);
      jewel(c, -46, 74, 7, red ? '#117f90' : '#ac2243');
    });
  }
}
export function bird(sharp, red) {
  const wing = paper(
    106,
    103,
    (c) => {
      c.translate(89, 80);
      const under = red ? teal : velvet;
      brush(
        c,
        'M12 -9Q-3 -28 -30 -35Q-58 -40 -83 -73Q-87 -43 -57 -29Q-78 -32 -79 -40Q-74 -14 -52 -14Q-68 -12 -70 -17Q-53 15 -32 11Q2 21 12 -9Z',
        under(c, -69, 90),
        ink,
        1.8,
      );
      line(c, 'M5 -4Q-4 -18 -35 -23Q-65 -33 -76 -55M-44 -18L-56 -24M-59 -5Q-38 1 -27 -4', brass, 2.4);
      brush(
        c,
        'M-2 -4Q-15 -18 -57 -25Q-34 -8 -2 -4M-2 1Q-36 9 -52 0Q-12 -6 -2 1Z',
        gold(c, -23, 25),
        oak,
        1.6,
      );
      jewel(c, 0, -2, 8, '#1f8c8d');
    },
    sharp,
  );
  const torso = paper(
    146,
    222,
    (c) => {
      c.translate(80, 93);
      for (const x of [-7, 7]) {
        line(c, 'M' + x + ' 16l-2 17 7 3', oak, 6);
        line(c, 'M' + x + ' 16l-2 17 7 3', ivory, 2);
      }
      const fill = red ? velvet : teal;
      feathers(c, red);
      const body =
        'M-35 5Q-30 -8 -18 -16Q-10 -22 -17 -39C-27 -74 26 -77 38 -49Q39 -30 27 -24C49 21 4 47 -35 5Z';
      brush(c, body, fill(c, -68, 96), ink, 2.5);
      brush(
        c,
        'M-18 -46Q2 -80 29 -52Q20 -53 2 -44Q-5 -41 -18 -46M26 -21C48 22 -4 38 -24 9Q18 14 26 -21Z',
        gold(c, -18, 52),
        oak,
        1.4,
      );
      brush(c, 'M26 -40Q40 -49 59 -34Q42 -37 31 -30Z', gold(c, -44, 13), oak, 1.5);
      line(c, 'M37 -41Q45 -43 53 -38', ivory, 1.6);
      oval(c, 13, -42, 13, 14, ivory, 0.1, oak, 1.6);
      oval(c, 16, -42, 8, 10, bloom(c, 11, -45, 13, '#614875', ink), 0.1, ink, 1);
      oval(c, 18, -46, 3.8, 3.8, 'white');
      for (let i = -1; i <= 1; i++) {
        line(c, 'M0 -60Q-13 -80 ' + (-24 + i * 5) + ' ' + (-79 + i * 5), brass, 2.6);
        jewel(c, -24 + i * 5, -79 + i * 5, 5.5, red ? '#0c8691' : '#d22851');
      }
      line(c, 'M-17 -23Q1 -13 28 -26', brass, 4.2);
      line(c, 'M-13 -23Q3 -15 25 -25', ivory, 1);
      jewel(c, 11, -18, 7, red ? '#0b7288' : '#e03b5d');
      flare(c, 12, -18, 3.6);
    },
    sharp,
  );
  return { wing, torso };
}
export function sing(c, b, pulse, t) {
  c.drawImage(b.torso, -80, -93, 146, 222);
  c.save();
  c.translate(30, -32);
  c.rotate(pulse * 0.51);
  brush(c, 'M-3 -1L23 -4Q17 4 -1 7Z', brass, oak, 1.6);
  c.restore();
  c.save();
  c.translate(-5, 1);
  c.rotate(-0.31 + 0.46 * pulse + 0.095 * sin(4 * t));
  c.drawImage(b.wing, -89, -80, 106, 103);
  c.restore();
}

export function perch(sharp) {
  return paper(
    128,
    342,
    (c) => {
      c.translate(14, 22);
      stake(c, 56, 0, 9, 268);
      stake(c, 14, 10, 16, 300);
      brush(c, 'M-9 -1Q38 9 87 -9Q83 12 63 12L64 23Q39 22 31 38L0 45Z', gold(c, -9, 50), oak, 2);
      line(c, 'M2 4Q54 2 75 -4', ivory, 2);
      brush(c, 'M0 256Q59 259 61 237Q77 289 0 298Z', teal(c, 237, 58), brass, 4);
      for (let i = 0; i < 5; i++) {
        const a = (TAU * (i - 2)) / 14;
        jewel(c, 32 + 18 * sin(a), 257 + 14 * cos(a), 4, '#bc2344');
      }
      jewel(c, 58, 4, 9);
      jewel(c, 12, 30, 11, '#166c78');
    },
    sharp,
  );
}
