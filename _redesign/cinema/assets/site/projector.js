/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two perforated spools, the film loop, shutter shaft and crank. The
// projection head sits just beyond the aperture, at the left of the case.
import { PI, TAU, cos, sin, brush, oval, line, bloom } from './paintbox.js';
import {
  soot,
  ivory,
  brass,
  copper,
  wine,
  red,
  gleam,
  cyan,
  lake,
  steel,
  rod,
  star,
  panel,
  shine,
  screw,
  stamp,
  dust,
  cut,
  enamel,
  gold,
  nickel,
} from './prop.js';

function spool(c) {
  const disk = new Path2D();
  disk.arc(0, 0, 93, 0, TAU);
  const ring = new Path2D();
  ring.arc(0, 0, 84, 0, TAU);
  for (let j = 0; j < 8; j++) {
    const x = 55 * cos((j * PI) / 4),
      y = 55 * sin((j * PI) / 4);
    disk.moveTo(x + 17.4, y);
    disk.arc(x, y, 17.4, 0, TAU);
    ring.moveTo(x + 19, y);
    ring.arc(x, y, 19, 0, TAU);
  }
  c.fillStyle = nickel(c, -21, -95, 34, 96);
  c.fill(disk, 'evenodd');
  c.fillStyle = gold(c, 73, -95, -81, 52);
  c.fill(ring, 'evenodd');
  c.save();
  c.clip(ring, 'evenodd');
  for (let i = 0; i < 64; i++) {
    c.save();
    c.rotate((i * PI) / 32);
    brush(c, 'M0 0L-3 -89H7Z', i % 3 ? '#310e0424' : '#fffbe02c');
    c.restore();
  }
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * PI) / 4;
    c.save();
    c.rotate(a);
    panel(c, -6, -80, 12, 52, 6, '#72371595', gleam, 0.82);
    screw(c, 0, -72, 3);
    c.restore();
  }
  c.restore();
  line(c, ring, '#854f27', 1.5);
  line(c, disk, gleam, 1.5);
  oval(c, 0, 0, 25, 25, gold(c, -20, -20, 20, 20), 0, soot, 3);
  oval(c, 0, 0, 20, 20, enamel(c, 12, -21, -12, 17), 0, ivory, 2);
  screw(c, 0, 0, 10);
}

function belt(c, x, y, X, Y, offset) {
  const len = Math.hypot(X - x, Y - y);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(Y - y, X - x));
  panel(c, 0, -7, len, 14, 1, soot, '#bf6935', 0.9);
  c.save();
  c.beginPath();
  c.rect(1, -7, len - 1, 14);
  c.clip();
  for (let i = -25 + offset; i < len; i += 23) {
    c.fillStyle = '#bf8e61';
    for (let j = 0; j < 4; j++) for (const k of [-1, 1]) c.fillRect(i + j * 6, k * 4.9 - 1, 2.9, 1.8);
    c.fillStyle = '#724022';
    c.fillRect(i, -2.5, 20, 5);
  }
  c.restore();
  c.restore();
}

function support(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M19 -32L85 -162L131 -138L76 -18Z', enamel(c, 61, -113, 118, -84), soot, 3);
    rod(c, 50, -51, 106, -147, brass, 5);
    c.save();
    c.translate(102, -139);
    oval(c, 3, 4, 96, 96, enamel(c, -80, -80, 60, 82), 0, soot, 3);
    oval(c, 1, 2, 79, 79, '#391414', 0, '#ad462c', 1);
    for (let j = 0; j < 12; j++)
      oval(c, 2, 2, 25 + j * 4.1, 25 + j * 4.1, null, 0, j % 3 ? '#541c0a' : '#b87749', 1);
    oval(c, 0, 0, 93, 93, null, 0, '#ffc261', 2.5);
    c.restore();
    c.restore();
  }
}
function casework(c) {
  const edge = 'M-124 97V-26L-98 -59H89L138 -27V100L117 119H-99Z';
  brush(c, 'M-146 -26L-121 -58H-87V105H-117L-146 85Z', nickel(c, -147, -36, -117, -38), soot, 5);
  brush(c, edge, enamel(c, -109, -64, 68, 111), soot, 6);
  line(c, edge, brass, 1.8);
  brush(c, 'M-114 94V-18L-92 -49H86L128 -23V92L108 109H-97Z', enamel(c, -59, -30, -59, 103), brass, 3);
  panel(c, -99, -29, 94, 119, 8, enamel(c, -76, -27, -37, 67), soot, 5);
  panel(c, -94, -23, 84, 107, 5, null, brass, 2.8);
  panel(c, -88, -17, 72, 95, 5, null, copper, 1.8);
  for (let j = 0; j < 6; j++) {
    panel(c, -82, 18 + j * 9, 61, 6, 3, soot, steel, 1);
    rod(c, -79, 20 + j * 9, -27, 20 + j * 9, soot, 3);
  }
  star(c, -52, 0, 17, 5, brass, soot, 1.8);
  for (const side of [-1, 1]) for (const y of [-35, 95]) screw(c, side * 88, y, 4.5);
  for (let i = 0; i < 3; i++) screw(c, 14 + i * 26, -33, 5);
  // Heat sink beneath the double winding shaft.
  for (let i = 0; i < 5; i++) panel(c, 13 + i * 9, 69, 6, 21, 3, soot, steel, 0.8);
  panel(c, 82, 78, 33, 11, 5, wine, soot, 3);
  panel(c, 85, 80, 26, 6, 3, red);
  oval(c, 113, -10, 7, 8, red, 0, brass, 3);
  oval(c, 112, -12, 4, 4, ivory);
  // Mount, rubber feet and rack-and-pinion focus assembly.
  panel(c, -86, 116, 199, 15, 3, gold(c, 0, 116, 0, 132), soot, 3);
  brush(c, 'M-49 130H71L94 158H-64Z', enamel(c, 0, 132, 0, 154), soot, 4);
  panel(c, -136, 152, 289, 17, 6, nickel(c, 0, 152, 0, 171), soot, 3);
  panel(c, -127, 169, 42, 9, 3, soot);
  panel(c, 105, 169, 42, 9, 3, soot);
  for (let i = 0; i < 2; i++) {
    const x = -96 + 186 * i;
    panel(c, x, 136, 23, 15, 5, gold(c, x, 143, x + 23, 143), soot, 1.8);
  }
  panel(c, -213, -2, 93, 56, 3, nickel(c, 0, -4, 0, 54), soot, 3);
  for (let i = 0; i < 4; i++) panel(c, -193 + i * 9, -11, 6.9, 72, 3, enamel(c, 0, -11, 0, 60), soot, 2);
  panel(c, -247, -17, 52, 83, 9, gold(c, 0, -19, 0, 73), soot, 3);
  panel(c, -242, -19, 10, 87, 4, nickel(c, 0, -19, 0, 72), soot, 2);
  oval(c, -245, 25, 14, 44, enamel(c, -230, -11, -218, 57), 0, brass, 3);
  oval(c, -246, 25, 9.4, 36, bloom(c, -255, 25, 40, ivory, cyan, lake), 0, soot, 3);
  dust(c, 272, -107, -22, 232, 115, 552);
}
function crank(c) {
  oval(c, 0, 0, 46, 46, soot, 0, copper, 4);
  for (let i = 0; i < 26; i++) {
    c.save();
    c.rotate((i * TAU) / 26);
    panel(c, -3, -47, 6, 10, 1.1, steel, soot, 1);
    c.restore();
  }
  oval(c, 0, 0, 39, 39, nickel(c, -37, -38, 20, 37), 0, soot, 3);
  oval(c, 0, 0, 32, 32, enamel(c, -20, -28, 9, 24), 0, copper, 2.3);
  brush(c, 'M-14 -14L79 -7L84 6L-13 14Q-31 0 -14 -14Z', gold(c, 0, -17, 0, 16), soot, 4);
  line(c, 'M8 -7L75 -3', ivory, 1.4);
  screw(c, -4, 0, 9.3);
  oval(c, 78, 0, 16, 16, gold(c, 65, -13, 93, 12), 0, soot, 4);
  panel(c, 77, -12, 30, 24, 8, enamel(c, 0, -13, 0, 14), soot, 2.1);
  oval(c, 104, 0, 10, 15, enamel(c, 102, -18, 105, 15), 0, brass, 2.1);
}

export function projector(rate) {
  return {
    back: cut(-205, -242, 410, 222, rate, support),
    case: cut(-266, -69, 428, 251, rate, casework),
    crank: cut(-51, -51, 171, 102, rate, crank),
    wheel: cut(-99, -99, 198, 198, rate, spool),
  };
}

export function wind(c, p, t, turn) {
  stamp(c, p.back);
  const angle = t * 1.26 + turn;
  const offset = (angle * 79) % 23;
  belt(c, -180, -135, -146, -15, offset);
  belt(c, 20, -145, 31, -23, -offset);
  for (const side of [-1, 1]) stamp(c, p.wheel, side * 102, -139, angle * (side > 0 ? 1.17 : 1) + side * 0.5);
  stamp(c, p.case);
  stamp(c, p.crank, 55, 24, 0.51 + t * 0.72 + turn * 1.22);
  shine(c, 108, -10, 7);
  shine(c, -171, -198, 9 + sin(angle) * 6);
}
