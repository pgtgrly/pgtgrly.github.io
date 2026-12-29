/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small striking clock. A coupling rod ties the two outer wheels together.
import { PI, sin, cos, ease, paper, wash, bloom, place, brush, line, oval } from './paintbox.js';
import {
  dark,
  gleam,
  black,
  light,
  amber,
  tarnish,
  brass,
  steel,
  lacquer,
  disc,
  rim,
  screw,
  stone,
  rubbed,
  leaf,
  flower,
  shine,
} from './gild.js';
import { modulePitch, cog, knuckle } from './wheelwork.js';
function frame(c) {
  c.translate(425, 320);
  const g = brass(c, -172, -252, 187, 269);
  const arch =
    'M-360 171V-49Q-335-55-338-91C-301-195-211-226-93-234Q-30-238-22-292Q-12-249 62-238C184-232 287-191 333-91Q332-54 352-42V177Q321 187 321 217Q243 214 229 247H-242Q-251 218-317 213Q-319 182-360 171Z';
  rim(c, arch, lacquer(c, 0, -270, 53, 268), g, 22);
  const space = 'M-311 132L-310-52Q-242-208-21-209Q194-209 298-60V136L208 221H-208Z';
  rim(c, space, bloom(c, 0, -42, 352, '#236071', '#0d2c36', '#070e1a', '#010712'), g, 12);
  c.save();
  c.clip(new Path2D(arch));
  rubbed(c, -380, -274, 766, 526, 0.78);
  c.restore();
  for (const k of [-1, 1]) {
    c.save();
    c.scale(k, 1);
    leaf(c, 86, -225, 0.24, 0.94);
    leaf(c, 179, -218, 0.29, 0.73, -1);
    leaf(c, 208, -179, 0.54, 0.62);
    leaf(c, 184, -94, 0.45, 0.66);
    knuckle(c, 327, 40, 174, 35);
    screw(c, 300, -93, 15, k * 0.42);
    flower(c, 273, -121, 31);
    screw(c, 306, 168, 15, 0.18);
    screw(c, 91, -213, 13, 0.78);
    c.restore();
  }
  rim(c, 'M-89-218L-20-288L62-215L-19-164Z', g, g, 12);
  flower(c, -20, -222, 63, 10, false);
  rim(c, 'M-312 163L-307 128H278V163L-20 247Z', steel(c, 43, 97, -21, 202), g, 11);
  line(c, 'M-260 141H249', black, 3);
  for (const x of [-296, -111, 88, 260]) screw(c, x, 145, 10, 0.51);
}
function casting(c) {
  c.translate(200, 51);
  const g = brass(c, -172, -21, 178, 33);
  const bell =
    'M-154 224Q-99 178-94 94 Q-91 38-36 27L-37 14Q-31-10 0-10Q31-10 37 14L36 27Q91 38 94 94Q99 178 154 224Q180 229 177 265Q0 279-177 265Q-180 229-154 224Z';
  rim(c, bell, g, steel(c, -143, 100, 147, 173), 12);
  c.save();
  c.clip(new Path2D(bell));
  rubbed(c, -176, -24, 360, 311, 0.85);
  c.fillStyle = wash(c, 0, 21, 0, 238, '#2d110080', '#ffeed522', '#0f061000', '#2c051366', '#f8632215');
  c.fillRect(-180, -27, 360, 309);
  for (const y of [33, 56, 178, 213, 238]) {
    const band = new Path2D(`M-172 ${y}q172 8 344 0`);
    line(c, band, tarnish, 11);
    c.translate(0, 2);
    line(c, band, light, 3);
    c.translate(0, -2);
  }
  brush(c, 'M-170 75Q0 89 170 75V165Q0 173-170 165Z', lacquer(c, -75, 116, 94, 132), dark, 5);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    leaf(c, 21, 131, -0.35, 0.43);
    leaf(c, 21, 127, 0.12, 0.42);
    leaf(c, 8, 200, -0.03, 0.51);
    c.restore();
  }
  flower(c, 0, 128, 55, 10);
  c.restore();
  oval(c, 0, 264, 178, 15, black, 0, g, 6);
  oval(c, 0, 257, 112, 6, '#ffbc4c');
  disc(c, 22, g, dark, 4, 0, 0);
  screw(c, 0, 0, 13, -0.4);
}
function mallet(c) {
  c.translate(47, 256);
  const g = brass(c, -40, -128, 23, -137);
  rim(c, 'M-11-8L-7-176H7L11-8Z', g, g, 5);
  rim(c, 'M-31-166Q0-158 31-166L37-224Q0-241-37-224Z', steel(c, 0, -227, 0, -166), g, 8);
  knuckle(c, 0, -198, 70, 20);
  disc(c, 26, g, dark, 4);
  stone(c, 0, 0, 16);
}
const left = 18,
  middle = 20,
  right = 18;
const X0 = -(left + middle) * modulePitch,
  X1 = (middle + right) * modulePitch;
let parts,
  hit = -999,
  count = 0,
  from = 0;
function offset(age) {
  return from + (0.94 * count - from) * ease(age / 0.56);
}
function prepare(s) {
  if (parts) return;
  const d = s.low ? 0.76 : 1.16;
  parts = {
    frame: paper(850, 640, frame, d),
    bell: paper(400, 354, casting, d),
    hammer: paper(94, 294, mallet, d),
    driver: cog(left, d),
    idler: cog(middle, d, true),
    strike: cog(right, d),
  };
}
export const chime = {
  prepare,
  tap(s) {
    from = offset(s.t - hit);
    hit = s.t;
    count++;
  },
  draw(s) {
    prepare(s);
    const { c, t, calm } = s;
    c.drawImage(parts.frame, -425, -320, 850, 640);
    const age = t - hit;
    const swing = calm
      ? count % 2
        ? -0.16
        : 0
      : age > 0.19
        ? 0.245 * sin((age - 0.19) * 14.2) * Math.exp(-2.52 * (age - 0.19))
        : 0;
    const press = calm ? count % 2 : ease(age / 0.191) - ease((age - 0.191) / 0.48);
    const a = calm ? count * 0.46 : t * 0.29 + offset(age);
    // Neighbouring shafts always have equal, opposite tangential speeds.
    const b = (-a * left) / middle + PI / middle,
      angle = a;
    parts.driver(c, X0, 147, a);
    parts.idler(c, 0, 147, b);
    parts.strike(c, X1, 147, angle);
    const x = X0 + 76 * cos(a),
      y = 147 + 76 * sin(a);
    const pullX = X1 + 76 * cos(angle),
      pullY = y;
    const cord = new Path2D();
    cord.moveTo(x, y);
    cord.lineTo(pullX, pullY);
    line(c, cord, black, 16);
    line(c, cord, amber, 11);
    line(c, cord, gleam, 1.7);
    disc(c, 17, tarnish, black, 4, x, y);
    disc(c, 10, gleam, dark, 3, x, y);
    disc(c, 17, tarnish, black, 4, pullX, pullY);
    disc(c, 10, gleam, dark, 3, pullX, pullY);
    place(c, -20, -222, swing, 1, () => {
      place(c, 0, 220, -swing * 2.1, 1, () => {
        line(c, 'M0 0V63', dark, 19);
        disc(c, 26, amber, black, 5, 0, 69);
        disc(c, 7, light, null, 0, -8, 59);
      });
      c.drawImage(parts.bell, -200, -51, 400, 354);
    });
    const open = calm ? 0.7 : 0.67 + 0.04 * sin(t * 2);
    place(c, X1, 147, open - 1.12 * press, 1, () => c.drawImage(parts.hammer, -47, -256, 94, 294));
    shine(c, -70, -168, 33, calm ? 0.83 : 0.58 + 0.36 * cos(t * 2.35));
    if (press > 0.62) shine(c, 160, -50, 105, (press - 0.62) * 2.56);
    if (!calm && age > 0.2 && age < 1.1) {
      const k = ease((age - 0.2) / 0.9);
      c.save();
      c.globalAlpha = 1 - k;
      for (const r of [0, 27]) {
        c.beginPath();
        c.arc(147, -48, 43 + k * 146 + r, -1.22, 1.3);
        c.lineWidth = 6;
        c.strokeStyle = gleam;
        c.stroke();
      }
      c.restore();
    }
  },
};
