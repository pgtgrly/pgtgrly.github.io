/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Behind the passing loop, the clock and the brass bell share a timber belfry.
import { random, paper, place, brush, line, wash, TAU, sin, cos, PI, oval, ease } from './paintbox.js';
import {
  fine,
  pen,
  box,
  circle,
  bolt,
  badge,
  polygon,
  navy,
  ivory,
  red,
  gold,
  black,
  lake,
} from './press.js';
import { grove } from './valley.js';
import { incline } from './incline.js';

function clock(c) {
  circle(c, 0, 0, 112, black, '#9c4521', 6);
  circle(c, 0, 0, 103, '#b55020', gold, 5);
  circle(c, 0, 0, 94, ivory, black, 5);
  for (let i = 0; i < 60; i++) {
    const a = (TAU * i) / 60;
    const d = i % 5 ? 82 : 68;
    const x = cos(a),
      y = sin(a);
    pen(c, navy, i % 5 ? 1.8 : 6, x * d, y * d, x * 88, y * 88);
  }
  badge(c, 0, 46, 14, '#b72d1e', ivory);
  circle(c, 0, 0, 59, null, '#a964411c', 1.2);
}
function hand(c, angle, length, width, ink) {
  place(c, 0, 0, angle, 1, () => {
    polygon(c, ink, [-width, 12, -width * 0.6, -length, width * 0.6, -length, width, 12]);
  });
}
function time(c, t, bell) {
  hand(c, -1.21 + t * 0.00035 + (bell * PI) / 6, 54, 5, navy);
  hand(c, 0.96 + t * 0.006 + TAU * bell, 78, 4, navy);
  const sec = t * 1.045 + 2.8;
  pen(c, red, 2, -24 * cos(sec), -24 * sin(sec), 84 * cos(sec), 84 * sin(sec));
  circle(c, 68 * cos(sec), 68 * sin(sec), 8, red);
  circle(c, 0, 0, 10, red);
  bolt(c, 0, 0, 3);
}
function brass(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    pen(c, navy, 6, 0, -6, 0, 55);
    circle(c, 0, 59, 9, '#8c481e', navy, 2.5);
    brush(
      c,
      'M-34 53C-19 35 -27 11 -6 8Q0 -7 7 8C27 10 19 35 34 53Z',
      wash(c, -29, 0, 30, 0, '#c85a13', '#ffbd35', '#fff1af', '#eda11e', '#b75415', '#ffd65b'),
      navy,
      3,
    );
    oval(c, 0, 53, 35, 5, '#7a351a', 0, gold, 2.4);
    pen(c, '#c27b17', 2, -26, 43, 26, 43);
    pen(c, ivory, 2, -26, 41, 22, 41);
    circle(c, 0, 0, 7, navy);
  });
}
function station(c) {
  const r = random(824);
  grove(c, -332, 139, r, 211, 19, 1);
  // Glazed station concourse and the shelter for travellers.
  box(c, 4, -31, 247, 136, '#ffda85');
  for (let x = 35; x < 248; x += 34) {
    box(c, x, -14, 26, 90, lake, 7, navy, 4);
    pen(c, ivory, 2, x + 4, -8, x + 4, 80);
    pen(c, navy, 3, x, -1, x + 26, -1);
    pen(c, navy, 4, x, 54, x + 26, 54);
  }
  polygon(c, navy, [-10, -101, 204, -101, 277, -47, 280, -33, 0, -30]);
  polygon(c, red, [-4, -94, 216, -94, 271, -46, 3, -46]);
  for (let i = 0; i < 14; i++) pen(c, '#852726', 3, 16 + i * 15, -93, 47 + i * 16, -47);
  pen(c, ivory, 6, -10, -100, 206, -100, 274, -47);
  // The arch and eaves of the clock house.
  box(c, -133, -159, 275, 500, '#81352a', 2);
  box(c, -132, -147, 232, 439, '#ffd581');
  for (let i = 0; i < 29; i++) box(c, -126 + 8 * i, -153, 3, 403, '#a848232e');
  for (let i = 0; i < 6; i++) box(c, 106 + 6 * i, -144, 2, 354, '#e95e348e');
  for (const x of [-121, -102, 98, 120]) box(c, x, -167, 12, 425, navy);
  for (let i = 0; i < 4; i++) {
    const y = 129 + i * 78;
    box(c, -131, y, 270, 9, navy);
    for (let j = 0; j < 2; j++) {
      pen(c, '#613527', 6, -92, y + 6 + j * 66, -3, y + 72 - j * 66, 92, y + 6 + j * 66);
    }
  }
  polygon(c, navy, [-174, -132, -12, -255, 158, -149, 166, -136, 113, -122, 4, -177, -162, -108]);
  polygon(c, '#f4ad4f', [-135, -126, -7, -219, 118, -125]);
  polygon(c, '#9f2725', [-171, -145, -14, -252, 159, -157, 168, -142, -11, -231, -172, -126]);
  pen(c, ivory, 8, -176, -144, -15, -255, 161, -159);
  pen(c, navy, 8, -12, -251, -12, -295);
  polygon(c, red, [-9, -294, 76, -291, -8, -263]);
  polygon(c, gold, [-9, -282, 38, -285, -8, -272]);
  circle(c, -12, -298, 6, gold, navy, 2);
  for (let j = 0; j < 3; j++) {
    pen(c, navy, 4, -35 + j * 23, -182, -35 + j * 23, -153);
    pen(c, navy, 4, -35 + j * 23, -152, -16 + j * 23, -152);
  }
  // Lanterns and the bell bracket.
  for (const y of [-108, -83]) pen(c, navy, 6, 142, y, 210, -136);
  pen(c, navy, 8, 118, -139, 250, -139);
  pen(c, gold, 3, 118, -143, 253, -143);
  circle(c, 250, -139, 6, navy);
  pen(c, navy, 7, -143, -130, -53, -188);
  box(c, -148, 92, 299, 16, navy);
  for (let i = 0; i < 18; i++) box(c, -142 + 16 * i, 108, 10, 10, '#ad3720');
  for (const x of [-122, 122]) for (const y of [-92, 0, 92, 152, 234]) bolt(c, x, y, 3.6);
  clock(c);
}
export function platform() {
  const building = paper(
    725,
    638,
    (c) => {
      c.translate(368, 309);
      station(c);
    },
    1.38 * fine,
  );
  const linework = incline();
  let count = 0,
    at = -30;
  function ring(s) {
    count++;
    at = s.t;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'chime' }));
  }
  function draw(s) {
    const { c, t, calm } = s;
    const sec = t - at;
    const anticipation = calm ? 1 : ease(sec / 1.72);
    const hit = count - 1 + anticipation;
    const swing = calm ? 0 : Math.exp(-1.13 * sec) * sin(11 * sec);
    place(c, -152, -17, 0, 0.952, () => {
      c.drawImage(building, -368, -309, 725, 638);
      time(c, t, hit);
      brass(c, 212, -135, swing);
      if ((sec < 1.37 && !calm) || (calm && count % 2 === 1)) {
        const r = calm ? 0 : (sec % 0.44) / 0.44;
        c.save();
        c.globalAlpha *= 1 - r;
        for (const d of [-1, 1]) {
          const p = new Path2D();
          p.arc(212, -96, 46 + 24 * r, PI * (d < 0 ? 0.84 : -0.16), PI * (d < 0 ? 1.15 : 0.16));
          line(c, p, ivory, 4);
        }
        c.restore();
      }
    });
    linework(s, hit);
  }
  return { ring, draw };
}
