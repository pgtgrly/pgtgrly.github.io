/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The closing apparatus. A key turns the spring at each beat. The brass
// tongue swings round the middle screw and meets the click at each end.
import {
  PI,
  TAU,
  sin,
  cos,
  abs,
  ease,
  place,
  brush,
  line,
  oval,
  wash,
  bloom,
  spray,
  random,
} from './paintbox.js';
import {
  wood,
  ray,
  reed,
  fill,
  beads,
  highlight,
  screw,
  bright,
  black,
  pearl,
  metal,
  ink,
  bark,
  ebony,
  wine,
  flax,
  milk,
  silk,
  gold,
  lake,
} from './tonewood.js';
import { circles, motif, shells } from './marquetry.js';

const crimson = '#c8291f';
function stitch(c, shape) {
  c.save();
  c.setLineDash([9, 8]);
  line(c, shape, flax, 3.2);
  c.restore();
}
function clasp(c) {
  const body = 'M-36-60Q-29-85 0-84Q38-84 39-51V64Q18 78-38 62Z';
  brush(c, body, metal(c, -41, -35, 79, 24), ink, 5);
  line(c, 'M-29-51V-74H29V-51', ebony, 4);
  for (let j = 0; j < 3; j++) fill(c, -47, j * 16 - 16, 94, 16, metal(c, 0, j * 16 - 16, 0, 16));
  screw(c, 0, -46, 15);
  screw(c, -1, 47, 13);
}
function tray(c) {
  const shape =
    'M-498-113C-511-257-435-328-278-318L273-320Q506-322 499-144L493 227Q492 349 347 361H-312Q-493 352-506 197Z';
  c.save();
  c.translate(2, 31);
  brush(c, shape, '#361118', ebony, 32);
  c.restore();
  wood(c, shape, -524, -352, 1059, 751, 'rose', 0.43);
  line(c, shape, bark, 50);
  line(c, shape, metal(c, -443, -260, 792, 497), 42);
  line(c, shape, ebony, 29);
  line(c, shape, '#7b2c18', 18);
  stitch(c, shape);
  c.save();
  c.scale(0.933, 0.923);
  brush(c, shape, bloom(c, -72, 48, 618, '#c33431', '#84212d', '#57122b', '#42111b', '#260710'), ink, 14);
  c.clip(new Path2D(shape));
  const r = random(1771);
  c.save();
  c.translate(0, 14);
  for (let j = 0; j < 29; j++) {
    const h = -318 + j * 22;
    brush(
      c,
      `M-573 ${h}Q-426 ${h + 33} 0 ${h - 4}Q273 ${h + 52} 576 ${h}L560 ${h + 21}Q394 ${h + 73} 2 ${h + 22}Q-446 ${h + 65}-570 ${h + 15}Z`,
      wash(c, -449, h, 364, h + 23, '#fc482621', '#1a071537', '#ff814129', '#ffb5520b'),
    );
  }
  c.restore();
  spray(c, r, 2632, -494, -320, 998, 674, '#ffcc8428', 2.1);
  for (const radius of [37, 21, 7]) line(c, shape, '#1a060e4a', radius);
  c.restore();
  for (const x of [-326, 298]) place(c, x, 356, 0.01, 1, () => clasp(c));
  for (const x of [-364, 366]) place(c, x, -321, PI, 0.75, () => clasp(c));
  // The leather handle has two brass loops and a stitched centre.
  line(c, 'M-183 366Q-176 444-97 440H95Q176 441 179 366', ink, 44);
  line(c, 'M-183 366Q-176 444-97 440H95Q176 441 179 366', metal(c, -171, 389, 336, 27), 29);
  line(c, 'M-114 436Q0 455 118 436', ink, 43);
  line(c, 'M-114 436Q0 455 118 436', wine, 35);
  stitch(c, 'M-114 429Q0 448 118 429');
}
function coils(c) {
  reed(c, 0, 0, 131, '#1a0f168f');
  for (let j = 0; j < 13; j++) {
    const x = 5 * sin(j * 1.66),
      y = 3.14 * cos(j * 2.12),
      r = 84 + 3.27 * j;
    const paint = j % 3 === 2 ? metal(c, x - r, 0, r * 2, 0) : bright(c, 0, y - r, 0, r * 2);
    oval(c, x, y, r, r, null, 0, ebony, 8);
    oval(c, x, y - 2, r, r, null, 0, paint, 4.9);
  }
  for (let j = 0; j < 3; j++) {
    const p = 'M-19-142Q3-148 16-140V-72L-20-73Z';
    brush(c, p, pearl(c, -8, -143, 21, 73), wine, 4);
    line(c, 'M-18-81H13M-18-127H13', lake, 3.61);
    c.rotate(TAU / 3);
  }
  const tip = 'M98 30Q65 136-24 145C-149 157-187 24-109-7Q-47-36-21 20';
  line(c, tip, ink, 7);
  line(c, tip, flax, 4.6);
  reed(c, -21, 20, 12, ebony);
  reed(c, -19, 18, 9, metal(c, -29, 7, 14, 21));
}
function pipe(c) {
  const holder = 'M-41-214L35-205L25 219H-41Z';
  brush(c, holder, black(c, -43, -104, 76, 9), ebony, 6);
  for (let j = -2; j <= 3; j++) {
    const y = j * 52 - 16,
      w = 135 - 7 * j;
    const stem = `M-46 ${y}v45h${w}l-7-41Z`;
    brush(c, stem, metal(c, 16, y, 0, 44), ebony, 4);
    fill(c, -34, y + 4, 13, 36, bright(c, -11, y + 4, 0, 36));
    oval(c, w - 47, y + 24, 14, 20, ebony, -0.08, flax, 3);
    oval(c, w - 49, y + 25, 5, 16, '#342122');
  }
  const bands = 'M-51-138H24V197H-51Z';
  wood(c, bands, -58, -141, 92, 341, 'rose', 0.51);
  line(c, bands, ebony, 5);
  line(c, 'M-40-128V180M15-128V181', gold, 3);
  screw(c, -16, -111, 16);
  screw(c, -13, 172, 16);
  // A tiny lattice of pearl petals along the lacquered edge.
  place(c, -14, 12, 0, 0.69, () => shells(c, 4, 0.34));
  beads(c, -30, 118, 13, 3, 5.1, flax);
}
function fork(c) {
  const fork = 'M-33-134V-19Q-33 15 0 15Q33 15 33-19V-134M0 17V109';
  line(c, fork, ink, 28);
  line(c, fork, bright(c, -37, -67, 72, 137), 19);
  line(c, 'M-36-127V-16M27-133V-24M-4 24V109', silk, 3.8);
  screw(c, 0, 112, 23);
}
function casework(c) {
  tray(c);
  place(c, -327, -87, -0.47, 0.98, () => coils(c));
  place(c, 340, -51, 0.12, 1, () => pipe(c));
  place(c, -340, 176, -1.02, 0.96, () => fork(c));
  const pad = 'M-189 222Q-168 141 0 163Q178 135 191 215L228 327H-243Z';
  brush(c, pad, '#160914c4', wine, 9);
}
function box(c) {
  const pyramid = 'M-74-334H74L226 284L189 340H-207L-237 277Z';
  const shaded = 'M76-334L158-284L273 232L237 285H217Z';
  const panel = 'M-51-302H51L165 149H-165Z';
  const foot = 'M-255 242H227L243 322L202 359H-215L-258 331Z';
  wood(c, shaded, 60, -347, 225, 641, 'nut', 0.6);
  line(c, shaded, bark, 7);
  line(c, 'M99-296L141-271L249 225L228 260', metal(c, 128, -311, 98, 533), 6);
  wood(c, pyramid, -247, -347, 514, 702, 'teal', 0.64, true);
  for (const [d, color] of [
    [15, ebony],
    [7, metal(c, -201, -190, 345, 414)],
    [3, ink],
  ])
    line(c, pyramid, color, d);
  wood(c, panel, -171, -312, 341, 479, 'ebony', 0.31);
  line(c, panel, metal(c, -138, -274, 239, 304), 13);
  line(c, panel, ebony, 6);
  line(c, panel, flax, 2.4);
  brush(c, 'M-48-316Q-62-369-35-378L29-378Q58-370 43-317Z', metal(c, -48, -372, 82, 9), ink, 5);
  screw(c, 0, -345, 17);
  brush(c, 'M-208 132L-201 115H210L214 132Z', black(c, -181, 119, 321, 7), ink, 5);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    line(c, 'M66-278L172 87M98-235L182 114', flax, 4.5);
    line(c, 'M115-126L164 58', milk, 3.5);
    screw(c, 145, 85, 14);
    screw(c, 91, -122, 10);
    c.restore();
  }
  // Mechanical metronome graduations with larger marks at phrase tempos.
  const strip = 'M-36-283H36L104 42H-104Z';
  brush(
    c,
    strip,
    wash(c, -78, -278, 49, 21, '#b7732f', '#fff0b9', '#e49a4d', '#ffc95f', '#b65d22'),
    ebony,
    7,
  );
  c.textAlign = 'center';
  c.font = '700 22px Martel';
  const marks = [
    52, 56, 60, 63, 66, 69, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 126, 132, 138, 144, 152,
    160,
  ];
  for (let j = 0; j < marks.length; j++) {
    const p = marks[j],
      y = -265 + j * 11.9,
      x = 36 + j * 2.4;
    const big = j % 3 === 0;
    fill(c, -x, y, 2 * x, big ? 3.2 : 1.5, p === 84 ? '#ab2a1e' : bark);
    if (big) {
      const a = j % 2 === 0 ? 1 : -1;
      c.strokeStyle = ebony;
      c.lineWidth = 4.2;
      c.strokeText(p, a * (x + 19), y + 8);
      c.fillStyle = p === 84 ? '#ff7b41' : milk;
      c.fillText(p, a * (x + 19), y + 8);
    }
  }
  fill(c, -7, -275, 14, 310, ink);
  wood(c, foot, -262, 207, 514, 165, 'rose', 0.52);
  line(c, foot, ebony, 9);
  line(c, 'M-248 259H219M-244 310H226', flax, 4.1);
  beads(c, -228, 327, 18, 25, 4.5, flax);
  for (const side of [-1, 1]) screw(c, side * 184, 284, 17);
  place(c, -3, 280, 0, 0.72, () => motif(c, 0, 0));
  const medallion = 'M-113 146Q-98 121 0 116Q97 121 110 147L120 211L81 233H-76L-112 202Z';
  brush(c, medallion, metal(c, -96, 114, 186, 115), ebony, 8);
  line(c, medallion, flax, 3.4);
  oval(c, 0, 183, 87, 46, black(c, -64, 178, 138, 32), 0, ebony, 5);
  c.font = '400 77px Oranienbaum';
  c.fillStyle = milk;
  c.fillText('84', 1, 209);
  ray(c, -114, -62, 65, 267, 0.25, 0.54);
}
function rod(c) {
  const needle = 'M-9-485L0-496L9-485V24L-9 24Z';
  place(c, 10, 9, 0, 1, () => brush(c, needle, '#24131871', ink, 4));
  brush(c, needle, bright(c, -9, -317, 19, 0), ebony, 5);
  line(c, 'M-3-477V23', milk, 2.4);
  c.save();
  c.translate(0, 55);
  const slider = 'M-46-308Q-36-319 0-321Q29-320 47-308L58-255Q2-231-57-255Z';
  brush(c, slider, metal(c, -51, -314, 103, 79), ebony, 6);
  line(c, 'M-42-300H43M-47-258H46', milk, 3.4);
  const face = 'M-49-291L44-293L49-261L-50-264Z';
  brush(c, face, wash(c, -46, -283, 48, -281, '#822125', '#d52522', '#fd6330', '#a51614'), wine, 3.7);
  screw(c, 0, -278, 17);
  c.restore();
  oval(c, 0, -466, 22, 37, metal(c, -21, -478, 33, 21), 0, ebony, 5);
  brush(c, 'M0-492L13-469L0-442L-13-468Z', crimson, wine, 3.9);
  line(c, 'M-12-466Q-11-476-3-480', milk, 3);
}
function key(c) {
  const twist = 'M-34-58Q1-34 34-57C60-17 61 27 30 54Q0 31-32 57C-62 35-59-30-34-58Z';
  brush(c, twist, metal(c, -39, -45, 89, 75), ebony, 4.8);
  for (const sign of [-1, 1]) {
    oval(c, sign * 31, 0, 12, 22, ebony, 0.27 * sign, wine, 2.7);
  }
  screw(c, 0, 0, 13);
}
export function tempo(stock) {
  const caseback = stock(1094, 902, casework, 547, 425);
  const clock = stock(578, 783, box, 282, 400);
  const needle = stock(157, 557, rod, 77, 511);
  const crank = stock(132, 153, key);
  const anchor = stock(126, 126, (c) => {
    reed(c, 0, 0, 57, black(c, -41, -41, 82, 82));
    circles(c, 0, 0, 56, [
      [7, metal(c, -43, -47, 91, 93)],
      [4, ebony],
      [3, gold],
    ]);
    screw(c, 0, 0, 37);
  });
  let last = -1,
    from = 0,
    angle = -0.318;
  return (c, t, age, count, calm) => {
    if (last !== count) {
      from = angle;
      last = count;
    }
    const run = count % 2 === 1;
    const u = calm || age < 0 ? 1 : ease(age / 0.319);
    const target = run ? (calm ? 0.47 : 0.481 * cos(age * PI * 1.4)) : -0.318;
    angle = from + (target - from) * u;
    caseback(c);
    clock(c, -6, -14);
    crank(c, 267, 115, run ? 1.72 + Math.floor(1.4 * age) * 0.37 : 0.413);
    needle(c, -6, 58, angle);
    anchor(c, -6, 58);
    if (run) {
      const swing = abs(angle) * 2;
      highlight(c, -6 + 463 * sin(angle), 58 - 463 * cos(angle), 49 + 13 * swing, '#fff29883');
    }
  };
}
