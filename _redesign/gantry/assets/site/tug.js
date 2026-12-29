/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A little harbour tug, photographed almost level with its wheelhouse.
// Steam rises at the whistle and the longer waves leave it astern.
import { paper, oval, brush, line, wash, clip, cos, sin } from './paintbox.js';
import { bar, rect, block, ink, ice, paint, face } from './steel.js';
import { buoy } from './water.js';
const charcoal = '#0d2433',
  orange = '#fa4c27';
function funnel(c, x) {
  face(c, [x - 4, -36, x - 21, -203, x + 28, -203, x + 37, -39], ink, charcoal, 4);
  face(c, [x - 13, -127, x - 20, -173, x + 31, -173, x + 34, -127], '#fbb333');
  face(c, [x - 14, -143, x - 18, -164, x + 30, -164, x + 32, -143], orange);
  bar(c, x - 8, -196, x + 4, -97, 5, '#cde1c0aa');
  rect(c, x - 24, -213, 56, 19, charcoal, ink);
  rect(c, x - 24, -212, 56, 4, '#527b86');
  oval(c, x + 4, -214, 29, 8, '#426575', 0, charcoal, 3);
  oval(c, x + 4, -214, 21, 4, '#111f2c');
}
function fender(c, x, y, size) {
  c.save();
  c.translate(x, y);
  c.rotate(0.24);
  c.scale(size, size);
  bar(c, -8, -53, 4, -19, 7, charcoal);
  bar(c, -9, -48, 3, -26, 2.3, '#ffcf75');
  oval(c, 1, 2, 25, 36, charcoal);
  oval(c, -2, -3, 22, 32, '#3c5966');
  oval(c, 1, 4, 19, 28, '#1c303f');
  oval(c, -1, -3, 10, 16, ink, 0, charcoal, 4);
  oval(c, 1, 1, 7, 11, '#752d33');
  line(c, 'M-22 -17Q-14 -34 -3 -31', '#759792', 3.2);
  c.restore();
}
function hull(c) {
  const red = wash(c, 0, -38, 0, 86, '#e73627', '#ff8047', '#aa2430', '#4c2434');
  const side = 'M-294 -13Q-302 -9 -289 41Q-232 100 99 92Q261 85 312 -40Q211 -69 74 -30L-77 -3Z';
  brush(c, side, red, charcoal, 6);
  brush(c, 'M-295 12L-283 48Q-230 84 -119 81C73 87 126 91 221 53L287 0Q66 12 -219 22Z', '#a2262f');
  brush(
    c,
    'M-292 -4Q-311 36 -240 46Q-80 66 96 54Q232 42 292 -13L313 -43Q198 -26 133 -29L-188 -25Z',
    ink,
    charcoal,
    5,
  );
  line(c, 'M-285 16Q-261 44 -59 44Q184 45 262 -3', ice, 7.5);
  line(c, 'M-277 31Q-237 53 -86 55Q171 58 268 5', '#267080', 3);
  const roof =
    'M-293 -5Q-337 -47 -209 -67Q-28 -87 152 -85Q261 -88 307 -55Q340 -28 234 -16C97 9 -40 25 -242 10Q-276 5 -293 -5Z';
  brush(c, roof, '#ffbb4c', charcoal, 5.5);
  brush(c, 'M-298 -11Q-252 -33 -172 -37L267 -70L293 -53Q297 -44 228 -28Q-33 20 -238 1Z', '#c85a2b');
  line(c, 'M-287 -3Q-248 21 -83 10L132 -7Q264 -20 311 -48', ice, 6);
  for (let i = 0; i < 4; i++) {
    const x = [-209, -115, 91, 208][i];
    fender(c, x, i < 2 ? 52 : 45 - (i - 2) * 21, 1.08);
  }
  // A stout belt of black rubber takes the impact at the bow.
  for (let i = 0; i < 5; i++) {
    const x = 268 + 9 * i,
      y = -6 - i * 7;
    oval(c, x, y, 11, 28, i % 2 ? ink : charcoal, 0.48, charcoal, 2);
    bar(c, x - 4, y + 6, x + 6, y - 17, 3, '#42636a');
  }
}
function cabin(c) {
  block(c, -115, -21, 214, 111, 86, paint.pearl, 4);
  rect(c, -114, -75, 211, 13, orange);
  for (let i = 0; i < 4; i++) {
    const X = -98 + i * 41;
    oval(c, X, -88, 13, 14, '#156f8a', 0, ink, 5);
    oval(c, X - 3, -93, 6, 3, '#97deca', -0.5);
  }
  rect(c, 57, -92, 28, 60, paint.teal[0], ink, 4);
  rect(c, 61, -86, 19, 21, ink);
  block(c, -132, -120, 247, 16, 77, paint.dark);
  face(c, [-88, -133, -96, -204, 111, -214, 104, -133], ice, ink, 4);
  face(c, [111, -214, 146, -236, 140, -158, 104, -133], '#c69258', ink, 4);
  for (let i = 0; i < 4; i++) {
    const x = -80 + i * 47;
    face(
      c,
      [x, -147, x - 5, -194 - i * 2, x + 29, -196 - i * 2, x + 34, -147],
      wash(c, x, -198, x + 19, -150, '#19546f', '#3ba6ac', '#1e5974'),
      ink,
      3.7,
    );
    bar(c, x + 2, -157, x + 17, -189 - i * 1.6, 6, '#9be4cd');
  }
  face(c, [116, -202, 137, -218, 134, -170, 112, -154], '#114661', ink, 3);
  block(c, -129, -205, 246, 18, 64, paint.red, 4);
  rect(c, -118, -223, 229, 5, '#ffb368');
  for (let i = 0; i < 7; i++) bar(c, -119 + i * 37, -112, -119 + i * 37, -158, 3.2, ink);
  bar(c, -119, -158, 104, -158, 6, ink);
  bar(c, -119, -159, 104, -159, 2.3, ice);
  bar(c, 13, -219, 13, -313, 6, ink);
  bar(c, -27, -278, 65, -278, 6, ink);
  oval(c, 13, -313, 7, 7, '#ff7420', 0, ink, 2.7);
  for (let i = 0; i < 3; i++) {
    const X = 36 + i * 12;
    bar(c, X, -232, X, -251, 4, ink);
  }
  face(c, [25, -254, 101, -271, 101, -233, 25, -243], '#ffc62a', ink, 4);
  oval(c, 101, -252, 11, 21, '#813428', 0, ink, 4);
  oval(c, 104, -252, 6, 14, charcoal);
}
function kit(c) {
  c.translate(380, 358);
  c.transform(1, -0.044, 0, 1, 0, 0);
  c.lineJoin = c.lineCap = 'round';
  hull(c);
  funnel(c, -136);
  funnel(c, -194);
  block(c, -239, -22, 172, 48, 54, paint.red);
  cabin(c);
  block(c, -267, -16, 45, 19, 21, paint.dark);
  oval(c, -246, -38, 26, 16, ink, 0, charcoal, 3);
  oval(c, -246, -42, 23, 14, '#f5a838');
  for (let i = 0; i < 4; i++) oval(c, -246, -42 - i * 5, 19, 11, '#ffa627', 0, '#763927', 2.8);
  for (let q = 0; q < 2; q++) {
    const x = 170 + 59 * q;
    block(c, x, -38 - 7 * q, 22, 26, 14, paint.dark);
    rect(c, x - 8, -70 - 7 * q, 40, 8, ice, ink, 3);
  }
  const ringX = -25;
  oval(c, ringX, -25, 31, 31, orange, 0, ink, 3);
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * Math.PI * 0.5;
    bar(c, ringX + 17 * cos(a), -25 + 17 * sin(a), ringX + 29 * cos(a), -25 + 29 * sin(a), 9, ice);
  }
  oval(c, ringX, -25, 16, 16, ink);
}
let boat,
  sign = 1,
  last = -12;
function prepare(s) {
  boat ??= paper(740, 485, kit, s.low ? 0.73 : 1.42);
}
function tap(s) {
  last = s.t;
  sign = -sign;
}
function froth(c, t, rush, n) {
  c.save();
  c.translate(10, 81);
  c.scale(1.08, 0.9);
  oval(c, -15, 9, 264, 48, '#0745688a', -0.034);
  brush(c, 'M297 -43Q221 41 88 38L-168 66L-483 55L-368 31L-541 28L-129 -12Z', '#cefff493');
  for (let i = 0; i < n; i++) {
    const a = (i * 0.367 + t * (0.27 + 0.04 * rush)) % 1;
    const y = ((i % 7) - 2) * 5.4 + a * (17 * sin(i * 4) - 17) + 12;
    const b = 1 - a;
    oval(c, 232 - 670 * a, y + (i % 2 ? 5 : 31) * a, 4 + 12 * b, 2 + b * 4, '#ecfff1bb', -0.09);
  }
  c.restore();
}
export function sailing(s, small = false) {
  prepare(s);
  const { c, t } = s;
  const rush = clip(1 - (t - last) / 1.7);
  const w = sin(t * 2.65) * 0.013;
  froth(c, t, rush, small ? 18 : 41);
  c.save();
  c.translate(rush * 22, sin(t * 2.16) * 5 - 4 * rush);
  c.rotate(w - rush * 0.04);
  c.drawImage(boat, -380, -358, 740, 485);
  if (!small) {
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.51) % 1;
      oval(c, -157 - 138 * u, -239 - 72 * u + 7 * sin(i * 4.6), 14 + u * 24, 16 + u * 13, '#faffda72');
    }
    for (let i = 0; i < 3; i++) {
      const p = (i * 0.34 + t * 1.17) % 1;
      const r = 15 + 32 * p + 45 * rush;
      c.beginPath();
      c.arc(119 + p * 61, -255, r, -0.89, 0.89);
      c.globalAlpha = clip(0.67 + rush) * (1 - p);
      c.strokeStyle = '#045d7e';
      c.lineWidth = 7.5 + 5 * rush;
      c.stroke();
      c.strokeStyle = ice;
      c.lineWidth = 4 + 5 * rush;
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  const edge = sin(t * 3.8) * 6;
  face(
    c,
    [7, -303, -49, -299 + edge, -81, -311 + edge, -61, -291 + edge, -81, -282 + edge, 7, -283],
    orange,
    ink,
    2.6,
  );
  c.restore();
}
function draw(s) {
  const { c, t } = s;
  c.save();
  c.translate(35 * sin(t * 0.3) + sign * 4, 69);
  c.rotate(-0.078);
  buoy(c, sign * 253, 211 + 5 * sin(t), sin(t) * 0.17, sign === 1);
  sailing(s);
  c.restore();
}
export const tug = { draw, prepare, tap };
