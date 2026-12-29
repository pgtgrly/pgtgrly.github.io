/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A peacock quill dipped into the blue well. Its point draws the spine
// of a plant and the twigs unfold from those wet lines.
import { sin, cos, oval, line, brush, wash, paper, place, ease, random } from './paintbox.js';
import { deep, night, ilex, meadow, cherry, scarlet, chalk, gold, brass, gilt, grain } from './petals.js';
import { blossom } from './stems.js';
import { action, small } from './turning.js';
import { shade, cloth } from './shelf.js';
const ink = '#203f74';
const peacock = '#0c5e61',
  emerald = '#17a08d';
function flyleaves(c) {
  c.translate(342, 135);
  brush(
    c,
    'M-277-93Q-87-149 0-80Q106-144 278-88L333 108Q167 120 36 91L23 110Q1 127-27 110L-35 91Q-205 119-333 108Z',
    wash(c, -187, -86, 205, 63, deep, scarlet, cherry, deep),
    deep,
    7,
  );
  line(c, 'M-311 101Q-198 116-36 84 M35 84Q164 111 310 98', gold, 7);
  const cover = 'M1-70Q76-132 251-104L312 81Q119 62 0 100Z';
  const paper = 'M0-77Q94-147 260-99L307 63Q126 32 0 92Z';
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, cover, wash(c, 33, -110, 215, 103, brass, gold, chalk, gold, brass), deep, 4);
    line(c, 'M8 91Q104 52 309 73', deep, 2.8);
    brush(
      c,
      paper,
      wash(c, 0, -40, 291, -72, '#ab5730', '#ffe6ab', '#fff5d2', '#fff2ca', '#dfb064'),
      deep,
      4,
    );
    line(c, 'M22-68Q89-111 240-87L274 41Q141 19 25 64Z', brass, 2.5);
    c.save();
    c.clip(new Path2D(paper));
    grain(c, -2, -124, 321, 227);
    c.restore();
    c.restore();
  }
  // Deliberately painterly, wordless music rather than tiny fake copy.
  const r = random(8474);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(-206, -54 + i * 18);
    c.rotate(0.051);
    line(c, 'M-19 0Q59-21 161 10', '#62445d', 1.8);
    c.restore();
  }
  for (let i = 0; i < 9; i++) {
    const x = -212 + 18 * i,
      y = -39 + r() * 47;
    oval(c, x, y, 8, 5, ink, -0.36);
    line(c, 'M' + (x + 6) + ' ' + y + 'v-28', ink, 3.2);
  }
  brush(c, 'M-12-67L-73 127L-47 116L-29 128L11-62Z', cherry, deep, 3);
  line(c, 'M-1-49L-54 99', gold, 3);
  blossom(c, -48, 83, 0.36, 0.1, 2);
}
function well(c) {
  c.translate(74, 98);
  const glass = 'M-36-48Q-91 35-44 54Q0 71 47 54Q85 27 34-47Z';
  brush(c, glass, wash(c, -43, -81, 67, 38, '#2282aa', ink, night, '#08406a'), deep, 6);
  c.save();
  c.clip(new Path2D(glass));
  oval(c, 0, 14, 68, 23, '#0a203e', 0, '#2c6894', 5);
  oval(c, -38, -9, 9, 24, '#81caeb', 0.35);
  oval(c, -23, 36, 31, 8, '#437297', 0.28);
  c.restore();
  oval(c, 0, -46, 44, 25, brass, 0, deep, 6);
  oval(c, 0, -58, 46, 22, gilt(c, -37, -65, 34, -45), 0, deep, 5);
  oval(c, 0, -59, 33, 13, night, 0, chalk, 3);
  blossom(c, 5, 19, 0.43, 0.51, 3);
}
function feather(c) {
  c.translate(55, 488);
  const plume =
    'M57-122Q-33-251 41-323L36-288Q50-333 103-386L98-350Q138-421 229-451Q217-358 188-309L154-286L186-293Q178-213 112-192L154-198Q109-124 57-122Z';
  brush(c, plume, wash(c, 54, -422, 181, -157, night, emerald, peacock, night, peacock), deep, 7);
  c.save();
  c.clip(new Path2D(plume));
  for (let j = 0; j <= 37; j++) {
    const q = j / 37;
    const x = 50 + 108 * q * q + 38 * q,
      y = -113 - 307 * q;
    const arc = new Path2D();
    arc.moveTo(x, y + 6);
    arc.quadraticCurveTo(x - 14, y - 59, x - 75, y - 97);
    line(c, arc, j % 6 ? '#95ecbb' : gold, j % 6 ? 1.9 : 4.1);
    const edge = new Path2D();
    edge.moveTo(x + 6, y);
    edge.quadraticCurveTo(x + 53, y - 33, x + 144, y - 29);
    line(c, edge, j % 6 ? '#279d94' : gold, j % 6 ? 2.8 : 4.1);
  }
  grain(c, -20, -463, 309, 377, 0.7);
  c.restore();
  oval(c, 147, -358, 45, 78, gilt(c, 116, -419, 174, -330), 0.68, deep, 3.8);
  oval(c, 147, -355, 37, 66, peacock, 0.68, night, 4);
  oval(c, 144, -353, 29, 52, '#3bb5ae', 0.67, chalk, 3.6);
  oval(c, 136, -343, 25, 35, ink, 0.69, night, 4);
  oval(c, 142, -341, 15, 20, night, 0.62);
  oval(c, 134, -358, 8, 6, chalk);
  const shaft = 'M0 0Q52-101 55-185Q59-245 99-298';
  line(c, shaft, deep, 12);
  line(c, shaft, gold, 7);
  brush(c, 'M-2 1Q-12-21 9-42L25-35Q20-7-2 1Z', gilt(c, 4, -42, 16, -18), deep, 4);
  line(c, 'M0 0L11-26', ink, 3.1);
}
const flourish = action(1.26);
let volume, pot, pen, doll, board, flower;
function prepare(s) {
  if (pen) return;
  const d = s.low ? 0.66 : 1.03;
  board = paper(
    855,
    159,
    (c) => {
      c.translate(427, 48);
      cloth(c, 836, 0);
    },
    d,
  );
  doll = small(4, s.low ? 0.4 : 0.67);
  volume = paper(684, 277, flyleaves, d);
  pot = paper(149, 172, well, d);
  flower = paper(167, 164, (c) => blossom(c, 82, 81, 0.98, 0, 4), d);
  pen = paper(315, 515, feather, d);
}
const X = (t) => 32 + 167 * t;
const Y = (t) => 18 - 57 * t + 14 * sin(7.3 * t);
function scroll(c, k) {
  const stem = new Path2D();
  stem.moveTo(X(0), Y(0));
  for (let i = 1; i <= 28; i++) {
    const t = (k * i) / 28;
    stem.lineTo(X(t), Y(t));
  }
  line(c, stem, ink, 4);
  if (k < 0.15) return;
  for (let j = 0; j < 5; j++) {
    const t = 0.12 + j * 0.149;
    if (k < t) break;
    const size = ease((k - t) * 8);
    place(c, X(t), Y(t), 0.53 + 0.77 * sin(t * 5.6), size, () => {
      c.save();
      if (j % 2) c.scale(1, -1);
      brush(c, 'M0 0Q-14-17 7-52Q37-18 0 0Z', ilex, ink, 1.8);
      brush(c, 'M0-2Q11-8 6-51Q37-17 0-2Z', meadow);
      line(c, 'M0-6L6-47', gold, 1.8);
      c.restore();
    });
  }
  if (k > 0.75) {
    const size = 0.53 * ease((k - 0.75) * 4);
    place(c, X(1), Y(1), k * 0.36, size, () => c.drawImage(flower, -82, -81, 167, 164));
  }
}
export const folio = {
  prepare,
  tap(s) {
    flourish.turn(s);
  },
  draw(s) {
    const c = s.c,
      k = flourish.at(s),
      progress = 0.13 + 0.87 * k;
    const time = s.calm ? 0 : s.t;
    prepare(s);
    c.drawImage(board, -427, 135, 855, 159);
    shade(c, -36, 197, 399, 75);
    doll(c, -172, 185, 0.484, -0.045 + 0.05 * k + 0.025 * sin(time * 1.6));
    c.save();
    c.translate(-62, 139);
    c.drawImage(volume, -342, -135, 684, 277);
    scroll(c, progress);
    c.translate(X(progress), Y(progress));
    c.rotate(0.058 + 0.06 * cos(time * 1.41) - 0.14 * k);
    c.scale(0.88, 0.88);
    c.drawImage(pen, -55, -488, 315, 515);
    c.restore();
    shade(c, 305, 209, 93, 28);
    c.drawImage(pot, 231, 62, 149, 172);
  },
};
