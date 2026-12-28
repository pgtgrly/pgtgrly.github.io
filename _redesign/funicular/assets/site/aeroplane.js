/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A three-quarter view of a postal biplane. The propeller casts three moving crescents on the nacelle.
import { paper, brush, wash, line, place, oval, TAU, sin, cos } from './paintbox.js';
import { fine, pen, polygon, bolt, badge, red, ivory, navy, black, gold, circle, box } from './press.js';

const FIRE = '#eb471d',
  SHADE = '#973527';
function wing(c, above) {
  const base = above ? -98 : 38;
  c.save();
  c.translate(0, base);
  brush(c, 'M-268 30L-259 42Q-226 56 -170 43L161 -102Q187 -111 144 -114L62 -110Z', SHADE, navy, 4);
  brush(
    c,
    'M-264 31L76 -118L157 -112Q193 -105 156 -95L-154 43Q-213 56 -265 39Z',
    wash(c, -65, -59, -38, 26, above ? '#f35e22' : SHADE, FIRE, '#931e20'),
    black,
    3,
  );
  pen(c, '#ea9d35', 3, -202, 42, 140, -108);
  for (let j = 0; j < 15; j++) {
    const v = j / 14;
    pen(c, '#ffc0618a', 2, -238 + 303 * v, 21 - 134 * v, -165 + 306 * v, 44 - 136 * v);
  }
  polygon(c, ivory, [-241, 20, -220, 11, -129, 33, -155, 44]);
  polygon(c, ivory, [31, -98, 61, -111, 160, -98, 121, -80]);
  line(c, 'M-265 31L76 -115L148 -111', gold, 4);
  c.restore();
}
function gear(c, x, y) {
  pen(c, black, 8, x - 40, y - 65, x, y, x + 80, y - 70);
  pen(c, '#e29242', 4, x - 41, y - 65, x, y, x + 78, y - 69);
  oval(c, x, y, 21, 29, black, 0.17);
  oval(c, x + 8, y, 18, 28, navy, 0.13, black, 5);
  oval(c, x + 11, y, 13, 17, '#83775f', 0, gold, 2);
  bolt(c, x + 14, y, 6);
}
function shell(c) {
  // Far struts and the steering fin, then the canvas over the fuselage.
  wing(c, false);
  gear(c, -182, 68);
  for (const [x, y] of [
    [-121, -103],
    [-77, -123],
    [74, -164],
    [136, -188],
  ]) {
    pen(c, black, 6, x, y, x - 22, y + 124);
    pen(c, ivory, 1.4, x + 1, y, x - 21, y + 122);
  }
  polygon(c, navy, [192, -81, 265, -161, 304, -172, 308, -106, 294, -67]);
  brush(c, 'M207 -90Q217 -170 252 -184Q286 -193 304 -176L308 -80Z', red, navy, 4);
  polygon(c, ivory, [269, -182, 288, -181, 299, -173, 301, -95, 280, -99]);
  polygon(c, '#17738a', [259, -177, 271, -180, 284, -96, 267, -95]);
  brush(
    c,
    'M-174 -80L6 -87L158 -102L291 -110L320 -83Q321 -63 239 -50L-66 54Q-154 75 -207 32Z',
    wash(c, 0, -105, 19, 16, '#feaf40', FIRE, FIRE, SHADE),
    black,
    4,
  );
  brush(c, 'M-148 -47Q-22 -28 274 -87L284 -82Q170 -56 -115 1Z', ivory);
  polygon(c, '#a12b25', [265, -76, 321, -90, 354, -108, 293, -100]);
  brush(c, 'M186 -64L267 -90L342 -106Q357 -103 347 -89L226 -42Z', red, navy, 3);
  pen(c, ivory, 5, 201, -61, 339, -102);
  pen(c, gold, 2, -139, -68, -77, -63, 86, -75, 196, -91);
  // Inset access panel, airmail envelope, and the pilot.
  place(c, 92, -54, -0.207, 1, () => {
    box(c, -49, -25, 89, 65, '#ba331d', 9, navy, 2);
    for (const x of [-41, 32]) for (const y of [-17, 33]) bolt(c, x, y, 2.5);
    box(c, -31, -10, 55, 36, ivory, 4);
    pen(c, SHADE, 3, -30, -8, -4, 11, 24, -7);
    pen(c, SHADE, 2, -30, 25, -11, 7);
    pen(c, SHADE, 2, 24, 24, 3, 7);
  });
  oval(c, -1, -84, 48, 12, black, -0.075, '#eeaf57', 4);
  oval(c, -2, -105, 21, 24, '#763534', 0, navy, 3);
  box(c, -25, -108, 38, 8, navy, 4);
  circle(c, -17, -103, 8, '#8ad4d4', ivory, 2);
  pen(c, '#fac655', 7, -8, -86, 24, -93, 55, -116, 107, -110);
  pen(c, ivory, 3, 9, -86, 25, -91, 61, -111, 85, -96);
  brush(c, 'M-65 -77Q-71 -124 -33 -116L-29 -80Z', '#91c4ba', navy, 3);
  badge(c, -87, -31, 32, ivory, red);
  // Engine in a dark cowling with a polished brass ring.
  brush(c, 'M-211 -80L-162 -82Q-113 -56 -148 44L-202 43Z', navy, black, 5);
  oval(c, -208, -19, 46, 65, '#193d4b', -0.16, black, 6);
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12;
    oval(c, -210 + 29 * sin(a), -19 + 47 * cos(a), 10, 12, '#5e7879', 0, black, 3);
  }
  oval(c, -208, -19, 48, 69, null, -0.16, gold, 5);
  for (const y of [-45, -33, -21, -9, 3, 15]) pen(c, '#708c89', 4, -151, y, -136, y + 1);
  gear(c, -67, 94);
  wing(c, true);
  for (const x of [-208, -133]) {
    pen(c, navy, 7, x, -52, x - 12, 70);
    pen(c, gold, 2, x, -52, x - 12, 71);
    bolt(c, x, -52, 4);
    bolt(c, x - 12, 71, 4);
  }
  pen(c, navy, 2, -205, -55, -147, 67);
  pen(c, navy, 2, -132, -52, -221, 65);
}
export function aircraft() {
  const skin = paper(
    700,
    370,
    (c) => {
      c.translate(320, 217);
      shell(c);
    },
    1.3 * fine,
  );
  return (c, t) => {
    c.drawImage(skin, -320, -217, 700, 370);
    place(c, -242, -20, -0.145, 1, () => {
      oval(c, 0, 0, 58, 116, '#e1ffff18', 0, '#eef7df62', 2.4);
      c.save();
      c.scale(0.51, 1);
      c.rotate(t * 15);
      for (let j = 0; j < 3; j++) {
        c.rotate(TAU / 3);
        const p = new Path2D();
        p.arc(0, 0, 112, -1.16, -0.18);
        line(c, p, '#ffecca75', 3);
        const trail = new Path2D();
        trail.arc(0, 0, 97, -1.23, -0.38);
        line(c, trail, '#ffffed61', 2);
        brush(c, 'M0 0Q26 -126 3 -112Q-21 -118 -6 5Z', '#fff9da99', navy, 1.5);
        pen(c, gold, 6, 11, -95, -7, -95);
      }
      c.restore();
      oval(c, -7, 0, 21, 25, '#ea471e', 0, navy, 4);
      oval(c, -13, -4, 13, 17, '#fe9943');
      bolt(c, -22, 0, 6);
    });
  };
}
