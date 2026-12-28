/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pneumatic draughtsman. The writing point is constrained to
// the card, the elbow and shoulder solved from the two fixed lengths.
import { paper, oval, place, brush, line, wash, atan2, sin, cos, TAU, min, max, hypot } from './paintbox.js';
import { Duct } from './duct.js';
import { tube, shine, slide } from './glass.js';
import {
  brass,
  copper,
  enamel,
  plate,
  bolt,
  reed,
  rail,
  gauge,
  needle,
  night,
  petrol,
  amber,
  jade,
  ivory,
  rust,
} from './metal.js';
import { pipe, press, steam } from './plumbing.js';
import { stroke } from './inkpaths.js';

const tilt = 0.371,
  grip = 145,
  A = 338,
  B = 327;
const AX = -293,
  AY = -6;
const POST = new Duct(
  [
    [-388, 160],
    [-388, 307],
    [385, 307],
    [385, 116],
  ],
  49,
  101,
);
const inks = ['#10484f', '#9a2523', '#253571'];

function airmail(c) {
  c.fillStyle = '#351f2962';
  c.fillRect(-263, -117, 539, 366);
  plate(c, -270, -127, 540, 365, wash(c, 0, -124, 0, 242, '#fff7dc', '#ffefbc', '#ffe4ae'), 2, rust, 2.4);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, 54);
    c.scale(side, side);
    for (let j = -8; j <= 8; j++) {
      c.fillStyle = j % 2 ? '#12818a' : '#e25436';
      c.save();
      c.translate(j * 30, 164);
      c.transform(1, 0, -0.68, 1, 0, 0);
      c.fillRect(-9, -7, 18, 14);
      c.restore();
    }
    for (let j = -5; j <= 5; j++) {
      c.fillStyle = j % 2 ? '#12818a' : '#e25436';
      c.save();
      c.translate(-254, j * 28);
      c.transform(1, 0.7, 0, 1, 0, 0);
      c.fillRect(-6, -8, 12, 16);
      c.restore();
    }
    c.restore();
  }
  for (const y of [28, 86, 145]) plate(c, -229, y, 458, 1.6, '#474f6538');
  oval(c, 189, 169, 26, 26, null, 0.42, '#8c432d7f', 1.5);
  oval(c, 189, 169, 20, 20, null, 0.42, '#8c432d7f', 1.5);
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    const y = 145 + j * 10;
    c.moveTo(117, y);
    c.bezierCurveTo(132, y + 34, 148, y - 8, 163, y + 14);
    c.strokeStyle = '#a04b3884';
    c.lineWidth = 1.6;
    c.stroke();
  }
}

function bed(c) {
  plate(c, -369, -163, 726, 441, enamel(c, -301, -132, 296, 363), 37, night, 3.4);
  plate(c, -292, -150, 584, 411, '#092c3b', 15, amber, 1.7);
  pipe(
    c,
    [
      [-390, 147],
      [-390, -196],
      [382, -196],
      [382, 138],
    ],
    48,
    93,
    true,
  );
  pipe(
    c,
    [
      [36, -154],
      [36, -278],
      [247, -278],
      [247, -134],
    ],
    24,
    64,
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    press(c, 378, -133, 323, 100);
    reed(c, 278, -155, 35, 437, brass);
    for (let j = 0; j < 4; j++) {
      plate(c, 267, -134 + j * 117, 55, 52, copper(c, 0, -134 + j * 117, 0, 52), 5, rust);
      bolt(c, 295, -110 + j * 117, 8);
    }
    reed(c, 245, 291, 48, 62, brass);
    rail(c, 208, 336, 121, 27, true);
    c.restore();
  }
  rail(c, -318, -161, 636, 38);
  plate(c, 36, -241, 191, 61, enamel(c, 36, -241, 190, 0), 17, night, 2);
  gauge(c, 132, -216, 45);
  airmail(c);
  rail(c, -329, 226, 656, 26);
  rail(c, -361, 249, 722, 23, true);
  for (let j = 0; j < 3; j++) bolt(c, 187 + j * 29, 236, 5);
  tube(c, POST);
}

function bar(c, len) {
  plate(c, -10, -28, len + 20, 56, brass(c, 0, -28, 0, 56), 21, night, 2.5);
  plate(c, 19, -18, len - 38, 35, petrol, 15, rust, 2);
  plate(c, 34, -11, len - 68, 22, night, 11);
  for (let j = 0; j < 3; j++) plate(c, 62 + 72 * j, -7, 55, 14, copper(c, 0, -7, 0, 14), 4);
  plate(c, 12, -22, len - 23, 2, ivory);
}
function hinge(c) {
  oval(c, 4, 7, 43, 43, '#0b263f69');
  oval(c, 0, 0, 42, 42, copper(c, -31, -27, 71, 63), 0, night, 2);
  oval(c, 0, 0, 31, 31, brass(c, -24, -36, 81, 61), 0, rust, 1.7);
  oval(c, 0, 0, 21, 21, enamel(c, -24, -29, 63, 52), 0, night, 1.6);
  bolt(c, 0, 0, 12);
  for (let j = 0; j < 8; j++) bolt(c, 36 * cos((j * TAU) / 8), 36 * sin((j * TAU) / 8), 3.7);
}

function pen(c) {
  // Split brass nib, ebony barrel, a line feeding ink from the top.
  brush(c, 'M-17 -83L-29 -39L0 0L29 -39L17 -83Z', brass(c, -29, 0, 58, 0), night, 2.6);
  line(c, 'M0 0V-42', night, 2);
  oval(c, 0, -45, 5.5, 6.5, night);
  line(c, 'M-17 -48L-10 -62H10L17 -48', rust, 2.4);
  plate(c, -26, -211, 52, 146, wash(c, -26, 0, 26, 0, night, jade, petrol, night, '#0a2030'), 17, night, 2.7);
  plate(c, -16, -201, 8, 112, ivory, 4);
  for (let j = 0; j < 3; j++) rail(c, -31 + j * 2, -97 + j * 12, 62 - j * 4, 11);
  rail(c, -29, -195, 58, 11);
  rail(c, -29, -186, 58, 7);
}

export function plotter(sharp) {
  const cut = (w, h, x, y, art) =>
    paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        art(c);
      },
      sharp,
    );
  return {
    base: cut(916, 691, 458, 316, bed),
    pipe: cut(902, 272, 451, -92, (c) => shine(c, POST, [0.07, 0.235, 0.46, 0.61, 0.812, 0.947])),
    arms: [A, B].map((n) => cut(n + 56, 82, 28, 41, (c) => bar(c, n))),
    bolt: cut(101, 101, 50, 50, hinge),
    nib: cut(84, 233, 42, 226, pen),
  };
}

function arm(c, b, p) {
  const x = p.x + grip * sin(tilt),
    y = p.y - grip * cos(tilt);
  const len = hypot(x - AX, y - AY);
  const a = atan2(y - AY, x - AX) - Math.acos(min(1, max(-1, (A * A + len * len - B * B) / (2 * A * len))));
  const u = AX + A * cos(a),
    v = AY + A * sin(a);
  const turn = atan2(y - v, x - u);
  const joint = (x, y, k) => place(c, x, y, k, 1, () => c.drawImage(b.bolt, -50, -50, 101, 101));
  place(c, AX, AY, a, 1, () => c.drawImage(b.arms[0], -28, -41, A + 56, 82));
  place(c, u, v, turn, 1, () => c.drawImage(b.arms[1], -28, -41, B + 56, 82));
  joint(AX, AY, a);
  joint(u, v, turn);
  place(c, p.x, p.y, tilt, 1, () => c.drawImage(b.nib, -42, -226, 84, 233));
  joint(x, y, a - turn);
}

export function write(c, b, t, act, mail) {
  c.drawImage(b.base, -458, -316, 916, 691);
  needle(c, 132, -216, 45, 0.15 + 0.81 * sin(3 * t) + act.air);
  const path = stroke(c, act.index, act.ink, inks[act.index]);
  const d = (t * 187 + act.air * 31 + 440) % POST.length;
  slide(c, POST, d, mail[0]);
  slide(c, POST, (d + 610) % POST.length, mail[1]);
  c.drawImage(b.pipe, -451, 92, 902, 272);
  steam(c, 392, -83, act.air * 0.72, t, 0.75);
  arm(c, b, path);
}
