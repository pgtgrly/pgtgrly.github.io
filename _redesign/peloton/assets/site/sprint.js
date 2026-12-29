/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import words from './words.js';
import {
  TAU,
  PI,
  min,
  max,
  abs,
  sin,
  cos,
  clip,
  random,
  place,
  brush,
  line,
  wash,
  spray,
} from './paintbox.js';
import {
  rect,
  dot,
  banner,
  chevron,
  graphic,
  kits,
  night,
  navy,
  blue,
  white,
  chalk,
  straw,
  butter,
  gold,
  flag,
  wine,
  sky,
  tour,
  steel,
  dust,
  forest,
  grass,
  green,
  racing,
} from './paint.js';
import { peak, cloud, fir, chalet, sun, crowd } from './alps.js';
import { fittings, R, gearRatio } from './cycles.js';
import { runner } from './riders.js';

function hills(c, v) {
  const top = v.top - 21,
    left = v.left - 11,
    right = v.right + 11;
  const width = right - left;
  rect(c, left, top, width, v.bottom - top + 21, wash(c, 83, top, -32, 61, blue, tour, sky, chalk));
  sun(c, 336, -219, 204);
  cloud(c, -391, -251, 1.09, white, '#e3f7f9');
  cloud(c, 572, -182, 0.61);
  cloud(c, -817, -463, 1.24);
  const r = random(3181);
  for (let j = 0; j < 19; j++) {
    const x = left + width * r(),
      y = top + (4 - top) * r();
    brush(c, `M${x} ${y}q51-4 151-3l-83 4Z`, '#fff9de79');
  }
  peak(c, -877, -387, 1.41);
  peak(c, 730, -276, 1.4);
  peak(c, -257, -196, 1.089);
  peak(c, 221, -49, 0.94);
  peak(c, -541, -271, 1.19);
  peak(c, 518, -132, 1.03);
  const tone = wash(c, 0, -43, 0, 188, '#f0f6a2', '#c5de39', '#57a467');
  brush(c, `M${left}-145L-674-74Q-178 4 40 83Q192-93 513-70L${right}-219V311H${left}Z`, tone);
  brush(c, 'M-899-44L-568-28L-121 109Q-460 5-899-44M104 57Q442-140 886-11L421-49Z', green);
  for (let j = 0; j < 39; j++) {
    const x = left + r() * width;
    const y = 98 - abs(x) * 0.12;
    fir(c, x, y, 0.46 + r() * 0.62, grass, green);
  }
  chalet(c, -509, 24, 0.91);
  chalet(c, 332, 61, 0.81);
  chalet(c, 398, 24, 1.03);
  for (let j = 0; j < 64; j++) {
    const x = left + r() * width;
    fir(c, x, 115, (0.22 + r() * 0.63) * min(1.22, abs(x) * 0.003), green, forest);
  }
  const dark = '#5a6597';
  rect(c, left, 76, width, v.bottom - 55, wash(c, 0, 71, 0, 592, dark, dust, '#6c8eb5', steel, '#466492'));
  // The cheering crowd behind the barriers and a low horizon.
  crowd(c, 93, min(4050, width));
  rect(c, left, 102, width, 84, navy);
  rect(c, left, 107, width, 65, white);
  for (let j = 0; j < min(30, width / 136 + 1); j++) {
    const x = left + j * 144;
    const ink = j % 3 === 1 ? flag : j % 2 === 0 ? butter : tour;
    brush(c, `M${x} 110h113l-31 56h-111Z`, ink);
    chevron(c, x + 14, 139, 27, 16, navy);
    chevron(c, x + 61, 139, 27, 16, white);
  }
  rect(c, left, 182, width, 38, sky);
  rect(c, left, 215, width, 6, chalk);
  const colour = wash(c, 0, 89, 0, 581, '#40507a44', '#31436183', '#112f58cf');
  brush(c, `M-559 81L-339 82L872 ${v.bottom + 83}H535Z`, colour);
  brush(c, `M518 81L606 79L217 ${v.bottom + 83}H64Z`, colour);
  // Long, flattened streaks of reflected sunlight across the tarmac.
  for (let j = 0; j < 232; j++) {
    const y = 219 + (v.bottom - 201) * r(),
      x = left + r() * width;
    const w = 21 + r() * 201;
    rect(c, x, y, w, 1 + 2 * r(), j % 2 ? '#17305551' : '#d4e8ff72');
  }
  rect(c, left, 517, width, 9, '#ffc622');
  rect(c, left, 535, width, 4, white);
  spray(c, r, 1425, left, 231, width, max(1, v.bottom - 226), '#1210232e', 2.4);
}
function upright(c) {
  graphic(c, 'M-61-48H22L50 639H-48Z', navy);
  brush(c, 'M-42-4H13V551L-11 567L-29 529Z', blue);
  line(c, 'M-21 57L-25 511M14 33L26 612', sky, 4);
  for (let j = 0; j < 8; j++)
    place(c, -18, 33 + 67 * j, -PI / 2, 0.9, () => {
      chevron(c, 0, 0, 43, 26, j % 3 === 2 ? flag : butter);
    });
  rect(c, -85, 571, 156, 62, night);
  rect(c, -72, 581, 111, 8, white);
  banner(c, -83, 595, 144, 29, 8, white, night);
  rect(c, -92, 631, 173, 23, navy);
}
function arch(c) {
  const board = 'M-545-101L516-101L541 119H-518Z';
  // Enameled face and the bevel on the underside.
  brush(c, 'M-530 101H540L523 156H-499Z', navy, night, 7);
  brush(c, 'M-505 126H514L493 148H-472Z', wine);
  graphic(c, board, wash(c, 14, -121, -6, 177, '#ffc911', '#ffe626', '#ffda19', '#ffac27'), 8);
  line(c, 'M-521 108H520M-533-97H501', white, 6.2);
  brush(c, 'M-537-94L-193-95L-342 108H-510Z', '#ffed413f');
  brush(c, 'M-504-72L-423-83L-478 63L-502 107Z', straw);
  brush(c, 'M467-94L509-93L527 107L356 107Z', gold);
  for (let j = 0; j < 3; j++) {
    const x = 413 + j * 23,
      y = 97;
    brush(c, `M${x} ${y}l18-36h16l-18 36Z`, flag);
  }
  banner(c, -543, -111, 1057, 28, 60);
  banner(c, -518, 94, 1053, 27, 60);
  const name = words.name || '';
  c.save();
  c.font = `400 213px "${racing}",sans-serif`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  const m = c.measureText(name);
  const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const a = m.actualBoundingBoxAscent,
    b = m.actualBoundingBoxDescent;
  const k = min(1.23, 949 / max(1, w));
  const z = min(1.12, 143 / max(1, a + b));
  c.translate(2 + ((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * k) / 2, 7 + ((a - b) * z) / 2);
  c.scale(k, z);
  c.fillStyle = chalk;
  c.fillText(name, 5, 6);
  c.fillStyle = navy;
  c.fillText(name, 0, 0);
  c.restore();
  for (const [x, y] of [
    [-522, -62],
    [-491, 72],
    [494, -63],
    [515, 69],
  ]) {
    dot(c, x, y, 10, navy);
    dot(c, x - 2, y - 2, 6, white);
    dot(c, x, y, 4, steel);
  }
}
function gate(c) {
  const slope = -0.029;
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    line(c, 'M445-433L711 57M468-405L819 123', night, 6);
    line(c, 'M469-411L812 111', white, 2.3);
    place(c, 453, -443 - sign * 13, 0, 1, () => upright(c));
    c.restore();
  }
  place(c, 0, -393, slope, 1, () => arch(c));
}
function spark(c) {
  brush(
    c,
    'M0-81Q3-9 18-17Q11-3 76 0Q23 6 14 14Q8 12 0 63Q-4 8-18 14Q-9 4-77 0Q-13-6-21-17Q-6-9 0-81Z',
    white,
  );
}
function fast(c, w, left, road) {
  const stripe = 246;
  const y = 495;
  for (let x = left - (((road % stripe) + stripe) % stripe); x < w + left; x += stripe) {
    rect(c, x, y, 113, 6, chalk);
  }
}
function flags(c, t) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(398, -233);
    line(c, 'M0 0L41 178', night, 5.6);
    c.rotate(0.19 * sin(t * 5.66 + side));
    graphic(c, 'M0 0Q92-64 233-17Q125-23 66 37L11 56Z', side < 0 ? flag : tour);
    brush(c, 'M24-9Q94-40 143-30Q76-18 41 16Z', chalk);
    c.restore();
  }
}
function animate(c, t, wave, sweep, ribbons, camera, low) {
  const d = wave === 0 ? 0 : sin(PI * wave);
  if (d > 0.001) {
    for (const [x, y, a, colour] of ribbons) {
      const delay = (a / TAU) * 0.17;
      const f = (wave - delay) / (1 - delay);
      if (f <= 0) continue;
      const px = x * (1 - f * 1.24) + 0.47 * y * f;
      const py = -263 - (348 + y) * f + (1517 + y) * f * f;
      if (py < -523 || py > 503) continue;
      place(c, px, py, t * 11 + a, 1, () => {
        rect(c, -9, -14, 18 * abs(cos(t * 5.58 + a)), 27, colour);
      });
    }
  }
  if (low) return;
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 201 + 58;
    const flash = sin(3.26 * t + 0.91 * i + 6.24 * sweep);
    if (flash > 0.926) camera(c, x, 59 + 35 * cos(0.78 * i), flash * 2, (flash - 0.91) * 16);
  }
}
export function sprint(stock, d, low, v) {
  const back = v.hold(stock, (c) => hills(c, v));
  const show = stock(1686, 766, gate, 845, 534);
  const camera = low ? null : stock(183, 183, spark);
  const parts = fittings(stock, d, low);
  const player = runner(stock, kits[0], parts, d);
  const aqua = runner(stock, kits[1], parts, d * 0.767);
  const flame = low ? null : runner(stock, kits[2], parts, d * 0.694);
  const r = random(12721);
  const ribbons = Array.from({ length: low ? 17 : 59 }, () => [
    (r() > 0.5 ? 1 : -1) * (469 + 279 * r()),
    563 * r() - 191,
    TAU * r(),
    [sky, flag, butter, chalk][Math.floor(4 * r())],
  ]);
  // Keep the lane scales fixed as the yellow jersey crosses the line.
  const near = 0.936,
    middle = 0.77,
    far = 0.659;
  const travel = gearRatio * R;
  // Leave the far helmet inside the frame even on a narrow race card.
  const start = min(429, max(348, v.right - 219));
  const depth = clip((v.height - 1056) / 360);
  return {
    back,
    live(c, t, motion, calm) {
      const { age, count, duration, phase, position: ahead } = motion;
      const elapsed = age < 0 || calm ? 1 : clip(age / duration);
      const chase = count && !calm ? sin(ahead * PI) : 0;
      // Subtract the camera's advance from the road, then add the
      // projected travel of each rider. The red jersey drops back far
      // enough to be seen between the other two after the overtake.
      const wheel = 4.75 * t + 0.411 + TAU * 0.21 * phase;
      const lead = 101 * ahead + 8 * cos(0.77 * t);
      const blue = -101 * ahead + 38 * sin(1.12 * t);
      const red = -(start + 194) * ahead + 45 * cos(0.89 * t);
      const track = wheel - lead / (travel * near);
      const road = track * travel * near;
      animate(c, t, elapsed, ahead, ribbons, camera, low);
      show(c);
      flags(c, t);
      fast(c, v.right - v.left, v.left, road);
      if (flame) {
        place(c, start + red, 217 + 32 * depth, 0, far, () =>
          flame(c, track + red / (travel * far) + 1.83, 0.14),
        );
      }
      place(c, -437 + blue, 259 + 48 * depth, 0, middle, () =>
        aqua(c, track + blue / (travel * middle) + 2.7, 0.069),
      );
      place(c, 27 + lead, 324 + 69 * depth, 0, near, () => player(c, wheel, 0.58 * chase + 0.207 * ahead));
    },
  };
}
