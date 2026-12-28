/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The copper bird is cut from a double sheet of metal. Its comb of
// flight feathers sits on a separate pin, in relief against the sky.
import { paper, oval, line, brush, sin, cos, wash } from './paintbox.js';
import {
  brass,
  copper,
  enamel,
  plate,
  rail,
  bolt,
  letter,
  night,
  petrol,
  rust,
  ivory,
  jade,
} from './metal.js';

function legs(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 47, 0);
    c.scale(side, 1);
    brush(c, 'M-18 -61L17 -61L9 15L50 100H34L-6 19Z', copper(c, -6, -38, 36, 11), night, 2);
    plate(c, 19, 89, 59, 16, brass(c, 12, 89, 2, 16), 7, night, 2);
    oval(c, 0, 18, 16, 16, brass(c, -9, 3, 15, 30), 0, rust, 2);
    bolt(c, 0, 18, 8.5);
    c.restore();
  }
}
function body(c) {
  legs(c);
  const shape =
    'M-212 -65L-126 -121C-92 -177,-20 -199,44 -142C63 -126,105 -133,80 -181C30 -259,83 -328,166 -294C218 -278,218 -222,156 -228C122 -226,124 -194,159 -145C219 -58,48 -1,-53 -25C-113 -39,-120 -60,-133 -65L-202 -34L-173 -65Z';
  const feather = wash(
    c,
    -39,
    -294,
    129,
    -23,
    '#5e352b',
    '#ffd887',
    '#fff8bb',
    '#ffb54e',
    '#df7748',
    '#712e28',
    '#ffeaa1',
    '#a74f3c',
  );
  brush(c, shape, feather, night, 4);
  line(c, 'M76 -234C66 -287,137 -317,189 -265', ivory, 4.3);
  brush(
    c,
    'M88 -249Q55 -212 97 -150Q121 -107 74 -100Q110 -70 130 -119Q134 -130 109 -172Q75 -213 88 -249Z',
    petrol,
  );
  line(c, 'M157 -228Q96 -234 142 -151Q201 -51 41 -34', rust, 2.4);
  line(c, 'M153 -238Q83 -239 133 -148Q175 -68 53 -48', ivory, 3.2);
  oval(c, 154, -261, 20, 20, enamel(c, 130, -269, 48, 16), 0, rust, 2);
  oval(c, 154, -260, 12, 12, night);
  oval(c, 161, -266, 5, 5, ivory);
  brush(c, 'M181 -273L360 -207L176 -230Z', copper(c, 217, -267, -11, 48), night, 3);
  line(c, 'M180 -248L353 -208', night, 2.2);
  brush(c, 'M-110 -94Q-4 18 102 -88Q70 -33 -8 -38Q-84 -51 -110 -94Z', jade);
  line(c, 'M-100 -85Q-7 19 107 -94', petrol, 2);
  // Counterweight and feathered point of the compass arm.
  brush(c, 'M-416 44H-263L-209 103L-263 162H-416L-361 103Z', copper(c, 0, 43, 0, 119), night, 3.2);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-393 + i * 32, 103);
    c.scale(0.78, 0.78);
    brush(c, 'M0 -63H30L81 0L30 63H0L52 0Z', brass(c, 0, -44, 0, 94), rust, 2);
    c.restore();
  }
  rail(c, -387, 91, 727, 24);
  brush(c, 'M424 103L236 34L285 103L236 172Z', brass(c, 0, 40, 0, 123), night, 3);
  brush(c, 'M424 103L284 103L236 172Z', rust);
  line(c, 'M269 58L386 99', ivory, 6);
  plate(c, -44, 75, 88, 62, enamel(c, -44, 3, 88, 0), 12, night, 3);
  for (const x of [-24, 24]) bolt(c, x, 104, 9);
}
function plumage(c) {
  const back = 'M0 0Q-49 60 -195 -56L-310 -219Q-234 -180 -141 -156Q-20 -122 0 0Z';
  brush(c, back, enamel(c, -41, -133, -81, 92), night, 4.1);
  for (let j = 0; j < 6; j++) {
    c.save();
    c.translate(-14, -5);
    c.rotate(-0.081 * j);
    c.scale((326 - j * 14) / 330, 1);
    brush(
      c,
      'M0 0Q-108 4 -221 -87Q-298 -149 -321 -215Q-224 -169 -134 -141Q-69 -96 0 0Z',
      wash(c, -156, -151, -188, -73, '#b4572e', '#ffce65', '#ffed9d', '#ef9c3e', '#8f3526'),
      night,
      1.9,
    );
    brush(
      c,
      'M-137 -87Q-262 -121 -302 -196Q-259 -173 -199 -163Z',
      enamel(c, -221, -147, -25, 30),
      night,
      1.95,
    );
    line(c, 'M-242 -156L-152 -113L-40 -34', '#ffeca5', 2.8);
    c.restore();
  }
  oval(c, -25, -15, 87, 46, brass(c, -28, -84, -31, 95), 0.39, night, 2);
  oval(c, 0, 0, 44, 44, enamel(c, -26, -47, 84, 76), 0, rust, 2.65);
  oval(c, 0, 0, 27, 27, brass(c, -33, -31, 58, 62), 0, rust, 2);
  bolt(c, 0, 0, 14);
}
function bundle(c) {
  c.translate(0, 109);
  letter(c, 155);
  line(c, 'M-1 -78Q-5 -70 -22 -59Q-36 -49 -36 -47M-1 -78Q6 -72 20 -60Q36 -52 36 -46', rust, 3.5);
  line(c, 'M-1 -80V-105', night, 4);
  oval(c, -1, -81, 8, 7, brass(c, -9, -83, 17, 11), 0, rust, 1.2);
}
const cut = (w, h, x, y, d, fn) =>
  paper(
    w,
    h,
    (c) => {
      c.translate(x, y);
      fn(c);
    },
    d,
  );
export function bird(d) {
  return {
    copper: cut(870, 499, 435, 312, d, body),
    wing: cut(501, 355, 413, 243, d, plumage),
    mail: cut(168, 169, 84, 1, d, bundle),
  };
}
export function wingbeat(c, b, t, air) {
  c.drawImage(b.copper, -435, -312, 870, 499);
  c.save();
  c.translate(-3, -96);
  c.rotate(-0.18 + 0.039 * sin(t * 2.2) + air * 0.129 * sin(t * 14));
  c.drawImage(b.wing, -413, -243, 501, 355);
  c.restore();
  c.save();
  c.translate(312, -218);
  c.rotate(0.084 + 0.08 * cos(t * 2.2) + 0.27 * air * cos(t * 8.6));
  c.drawImage(b.mail, -84, -1, 168, 169);
  c.restore();
}
