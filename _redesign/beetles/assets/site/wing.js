/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The membranous wing folds in two across a bias before it tucks under the hard wing cover.
import { wash, bloom, line, brush, oval, sin, cos, PI, random, ease } from './paintbox.js';
import { piece, gold } from './chitin.js';
const margin =
  'M29 -37C89 -40 206 -20 297 33Q340 61 322 91C316 104 290 115 271 114Q253 137 226 133C202 157 152 161 130 148Q89 131 77 90Q62 40 29 -37Z';
const veins = [
  'M32 -34Q201 -15 315 61',
  'M29 -37C103 -31 200 -10 294 34Q315 44 325 64',
  'M39 -30Q97 5 157 17L220 34Q280 54 327 81',
  'M43 -26Q88 14 157 17L194 5M156 17L177 32Q244 55 278 86L313 102',
  'M41 -22Q91 33 154 52L177 32',
  'M48 -19Q89 29 154 52C208 62 253 113 271 114',
  'M47 -14Q78 36 142 80L154 52',
  'M49 -6Q83 58 142 80L176 94Q204 110 226 133',
  'M55 2Q91 80 136 109L142 80',
  'M57 10Q93 93 136 109Q163 128 192 151',
  'M60 21Q86 86 131 124L136 109M64 38Q104 118 152 155',
  'M68 54Q91 110 130 148M71 72Q95 122 119 141',
  'M220 34L230 54L208 74L197 72L176 94L163 101L155 123L131 124L130 148',
  'M260 79L253 99L229 107L220 126M278 86L294 70L311 59M171 7L177 32',
];
function membrane(c) {
  const shape = new Path2D(margin);
  brush(
    c,
    shape,
    wash(
      c,
      61,
      -36,
      275,
      138,
      '#845136af',
      '#d49e5cbc',
      '#fef9c385',
      '#ffa26e86',
      '#ad908573',
      '#ffe5bbae',
      '#e5b3668f',
    ),
    '#321a27',
    3.4,
  );
  line(c, shape, gold(c, 37, -35, 315, 102), 1.7);
  c.save();
  c.clip(shape);
  const r = random(272682);
  for (let i = 0; i < 94; i++) {
    const y = i * 1.8 - 37;
    line(
      c,
      'M30 -33Q' + (160 + 20 * r()) + ' ' + (y - 18) + ' 350 ' + (y + 89),
      i % 2 ? '#fff6d330' : '#48192b3b',
      0.3 + r() * 0.6,
    );
  }
  c.fillStyle = bloom(
    c,
    204,
    60,
    136,
    '#97ffc21d',
    '#ffb87916',
    '#ffeab41f',
    '#ffafda35',
    '#7dbbee36',
    '#ffcfb229',
    '#fff4c519',
    '#fffab862',
  );
  c.fillRect(20, -42, 340, 222);
  for (const path of veins) {
    line(c, path, '#47171e8c', 2.7);
    c.translate(-0.68, -0.56);
    line(c, path, '#fff2ae', 1);
    c.translate(0.68, 0.56);
  }
  line(c, 'M34 -35Q112 -40 218 -2T329 61', '#582936', 4.7);
  line(c, 'M34 -36Q112 -41 218 -3T329 60', '#ffec94', 2.5);
  for (let i = 0; i < 1840; i++) {
    const x = 33 + r() * 295,
      y = -31 + r() * 183;
    oval(c, x, y, 0.35 + r() * 0.81, 0.19 + r() * 0.37, i % 2 ? '#ffffdd7e' : '#6932267b', 0.51);
  }
  c.restore();
}
let lace;
const left = new Path2D('M14 -42H202L123 170H14Z'),
  right = new Path2D('M201 -42H352V170H122Z');
const axis = Math.atan2(212, -79);
function fold(c, wing, d) {
  if (d > 0.996) {
    wing(c);
    return;
  }
  c.save();
  c.clip(left);
  wing(c);
  c.restore();
  c.save();
  c.translate(176, 25);
  c.rotate(axis);
  c.scale(1, cos(PI * (1 - d)));
  c.rotate(-axis);
  c.translate(-176, -25);
  c.clip(right);
  wing(c);
  c.restore();
}
export function membraneAt(c, open, phase, burst) {
  const p = ease((open - 0.25) / 0.75);
  if (p < 0.025) return;
  const wing = (lace ??= piece(25, -43, 312, 206, membrane, 1.9));
  // Slow breathing in the case, quicker downstrokes on take-off.
  const beat = sin(phase * 7.46);
  const a = 0.067 * sin(phase) + 0.82 * burst * beat;
  c.save();
  c.translate(29, -36);
  c.rotate(0.91 * (1 - p) + 0.012 * sin(phase * 0.57) + 0.089 * burst * beat);
  c.scale((0.38 + 0.62 * p) * cos(a), 0.36 + 0.64 * p);
  c.translate(-29, 36);
  fold(c, wing, ease((p - 0.17) / 0.8));
  c.restore();
}
