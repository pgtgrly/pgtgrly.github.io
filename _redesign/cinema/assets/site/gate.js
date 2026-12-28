/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A continuous strip of acetate through a brass projector gate. As
// the sprockets turn, the next scene enters through the lower edge.
import { TAU, cos, sin, abs, line, oval, wash, bloom } from './paintbox.js';
import {
  soot,
  ivory,
  brass,
  copper,
  rod,
  panel,
  shine,
  screw,
  stamp,
  pair,
  dust,
  cut,
  gold,
  nickel,
  enamel,
} from './prop.js';

function wheel(c) {
  c.beginPath();
  for (let i = 0; i < 96; i++) {
    const a = (TAU * i) / 96;
    const r = i % 4 > 1 ? 64 : 76;
    c.lineTo(r * cos(a), r * sin(a));
  }
  c.closePath();
  c.lineWidth = 6;
  c.strokeStyle = soot;
  c.stroke();
  c.fillStyle = nickel(c, -65, 0, 66, 0);
  c.fill();
  oval(c, 0, 0, 60, 60, enamel(c, 0, -57, 0, 57), 0, soot, 5);
  for (let j = 0; j < 8; j++) {
    c.rotate(TAU / 8);
    oval(c, 0, -39, 9, 13, soot, 0, brass, 2);
  }
  screw(c, 0, 0, 23, 0.82);
}
function flange(c) {
  panel(c, -676, -431, 1352, 862, 38, soot, '#9b4622', 6);
  panel(c, -659, -413, 1318, 826, 33, gold(c, -692, 0, 698, 0), soot, 6);
  panel(c, -647, -402, 1294, 804, 19, enamel(c, 0, -411, 0, 413), ivory, 3);
  panel(c, -595, -357, 1190, 716, 4, soot, '#1c1420', 11);
  {
    c.save();
    panel(c, 590, -276, 76, 552, 18, enamel(c, 589, 0, 667, 0), soot, 6);
    panel(c, 602, -245, 53, 490, 9, gold(c, 599, 0, 658, 0), soot, 4);
    for (let j = -6; j <= 6; j++) panel(c, 608, j * 33 - 6, 41, 12, 5, soot);
    for (const top of [-1, 1]) {
      c.save();
      c.scale(1, top);
      panel(c, 573, 221, 124, 91, 23, nickel(c, 0, 217, 0, 310), soot, 7);
      screw(c, 635, 267, 19);
      screw(c, 621, 367, 18, 1.21);
      screw(c, 552, 380, 12, 0);
      c.restore();
    }
    c.restore();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    panel(c, -470, 341, 940, 88, 13, enamel(c, 0, 341, 0, 419), soot, 6);
    panel(c, -459, 345, 920, 18, 8, gold(c, 0, 345, 0, 365), soot, 4);
    for (let j = -11; j <= 11; j++) {
      const u = j * 37;
      rod(c, u, 384, u, 397 + (j % 2 ? 0 : 7), j % 2 ? brass : ivory, 5);
    }
    c.restore();
  }
  dust(c, 406, -2, -430, 679, 860, 2150, '#a25c2726');
}
function emulsion(c) {
  c.fillStyle = wash(c, 0, 0, 584, 0, '#2e1013', '#25111b', '#38151a', '#562717');
  c.fillRect(-584, 0, 1168, 710);
  {
    c.save();
    rod(c, 521, 0, 521, 710, '#ad582e', 2);
    rod(c, 577, 0, 577, 710, '#faa14a', 3);
    for (let j = 0; j < 8; j++) {
      const y = 17 + j * 88.75;
      panel(c, 532, y, 39, 53, 9, '#fff1c4', soot, 5.3);
      rod(c, 537, y + 4, 564, y + 4, brass, 5);
      rod(c, 536, y + 7, 536, y + 41, copper, 4);
    }
    c.restore();
  }
  dust(c, 255, -2, 0, 580, 705, 1350, '#ffb95926');
}
export function gate(rate) {
  return {
    rails: cut(-2, -449, 720, 892, rate, flange),
    stock: cut(-2, 0, 594, 710, rate, emulsion),
    cog: cut(-84, -84, 168, 168, rate, wheel),
  };
}
// The two sets of gold lines are stamped six times on the wall.
const filigree = [new Path2D(), new Path2D()];
for (let i = 0; i < 13; i++) {
  const h = i * 24;
  const p = filigree[i % 3 ? 0 : 1];
  p.moveTo(96, -h - 404);
  p.lineTo(692, -h - 404);
  p.lineTo(1151, h - 711);
  p.lineTo(1937, h - 722);
}
export function booth(c, W, H, x, y, k, u) {
  c.fillStyle = '#130814';
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const left = -x / k,
    top = -y / k;
  c.fillStyle = bloom(c, 0, 0, 1520, '#ffb564', '#8b301c', '#380b20', '#130814');
  c.fillRect(left - 2, top - 2, W / k + 4, H / k + 4);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const lift = 355 * sin(u + side * 0.46);
    for (let j = -1; j <= 1; j++) {
      c.save();
      c.translate(-165, 1209 * j + lift);
      line(c, filigree[0], '#e6963240', 5);
      line(c, filigree[1], '#ff904620', 5);
      c.restore();
    }
    c.restore();
  }
  c.restore();
}

function flecks(c, t, i) {
  const at = Math.floor(t * 14) + i * 37;
  c.fillStyle = '#fff2c762';
  for (let j = 0; j < 15; j++) {
    c.fillRect(484 * sin(j * 12.6 + at), 327 * cos(j * 3.42 + at * 0.73), 2.4, 3);
  }
  if (at % 37 < 14) {
    const x = -383 + i * 221 + 2.3 * sin(0.29 * t);
    rod(c, x, -330, x + 1.9, 331, '#ffce8a3e', 1.4);
  }
  c.fillStyle = wash(c, -497, 0, 496, 0, '#13061c6f', '#1e091801', '#280b1610', '#14091701', '#1109177b');
  c.fillRect(-497, -333, 994, 666);
}

export function project(c, b, expose, d, v, t) {
  pair(c, b.rails);
  const tick = Math.floor(t * 12);
  const jitter = 0.49 * sin(tick * 1.93);
  c.save();
  c.beginPath();
  c.roundRect(-584, -357, 1168, 714, 6);
  c.clip();
  for (let i = 1; i <= 3; i++) {
    const y = 710 * (i - v) + jitter;
    if (abs(y) > 713) continue;
    pair(c, b.stock, y - 355);
    // Bare acetate overlaps the window before the next picture can enter.
    if (abs(y) >= 357 + 329) continue;
    c.save();
    c.translate(0.61 * jitter, y);
    c.beginPath();
    c.roundRect(-494, -329, 988, 658, 8);
    c.clip();
    expose(c, d, i);
    flecks(c, t, i);
    c.restore();
  }
  c.restore();
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const a = side * (8.94 * v + 0.27 * Math.floor(t * 5));
      stamp(c, b.cog, side * 651, end * 253, a, 0.96);
    }
  shine(c, -593, 174, 12 + 7 * cos(t * 3));
  shine(c, 431, -351, 12 + 5 * sin(t * 2.43));
}
