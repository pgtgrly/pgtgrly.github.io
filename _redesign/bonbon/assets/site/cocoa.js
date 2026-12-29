/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The pull-tab opens a pressed heart. Each chocolate stands on a folded
   paper cup. Spiral moulds, cocoa blooms and broken flakes decorate it. */
import { PI, TAU, sin, cos, random, place, brush, line, oval, wash, bloom, spray } from './paintbox.js';
import {
  plum,
  berry,
  vanilla,
  milk,
  peach,
  pink,
  gold,
  silk,
  satin,
  drop,
  pearl,
  glint,
  sprinkles,
  blossom,
} from './glaze.js';
const bittersweet = '#381527',
  cocoa = '#63243a';
const heart =
  'M0-56C-163-209-491-204-520-46C-568 175-247 273-38 403Q0 425 38 403C247 273 568 175 520-46C491-204 163-209 0-56Z';
const fold = 'M0-48L99 80L314-61L272 130L392 299L185 254L42 323L-45 311L-149 215L-325 211L-249 42L-316-49Z';
export const caramel = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#ffd475', '#d87f37', '#964427', '#7f361c', '#ce6932');
export const syrup = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#bc7341', '#7b351e', '#52161c', '#371321', '#863822');
function vessel(c) {
  oval(c, 5, 232, 412, 108, '#40032630');
  oval(c, 17, 319, 298, 77, '#31041e35', -0.08);
  place(c, 0, 41, 0, 1, () =>
    brush(
      c,
      heart,
      wash(c, -486, -60, 462, 200, '#a92151', '#7f1036', '#cc3c50', '#621639', '#ec5176', '#8a1336'),
      plum,
      7,
    ),
  );
  place(c, 0, 28, 0, 1, () => line(c, heart, gold(c, -495, 0, 500, 0), 11));
  const lacquer = wash(c, -427, -121, 494, 335, '#fc8a7a', '#bc1446', '#821237', '#ba1343', '#f9647d');
  brush(c, heart, lacquer, plum, 7);
  line(c, heart, gold(c, -253, -198, 195, 355), 6);
  place(c, 0, 1, 0, 0.965, () => line(c, heart, vanilla, 4));
  place(c, 0, 2, 0, 0.927, () => {
    brush(c, heart, gold(c, -461, -117, 350, 269), plum, 7);
  });
  place(c, 0, 5, 0, 0.89, () => {
    brush(c, heart, wash(c, 0, -193, 0, 394, '#9a4220', '#6a1a25', '#ce6c2e', '#f5b943', '#803224'), plum, 5);
    c.clip(new Path2D(heart));
    brush(c, fold, '#e88e32a8');
    line(c, fold, '#fce491ac', 9);
    spray(c, random(764), 686, -510, -193, 1020, 585, '#ffee9d74', 2.88);
  });
  const cherry = [
    [-409, -80],
    [-473, 13],
    [-392, 130],
    [-179, 300],
  ];
  for (const sign of [-1, 1]) {
    for (const [x, y] of cherry) pearl(c, x * sign, y, 8, pink);
  }
}
export function cup(c, r, teeth, deep) {
  const paper = deep ? bittersweet : '#ad5635';
  const edge = deep ? cocoa : '#e08f41';
  const shine = deep ? '#a66444' : '#ffdb85';
  drop(c, 3, 7, r * 1.025, '#3a142665');
  const star = new Path2D();
  const flutes = new Path2D();
  const rims = new Path2D();
  const pitch = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    const x = r * cos(a),
      y = r * sin(a);
    const X = r * 0.91 * cos(a + pitch * 0.5),
      Y = r * 0.91 * sin(a + pitch * 0.5);
    star.lineTo(x, y);
    star.lineTo(X, Y);
    flutes.moveTo(x, y);
    flutes.lineTo(X, Y);
    flutes.lineTo(x * 0.61, y * 0.61);
    flutes.closePath();
    rims.moveTo(X, Y);
    rims.lineTo(r * cos(a + pitch), r * sin(a + pitch));
  }
  star.closePath();
  brush(c, star, paper, plum, r * 0.029);
  brush(c, flutes, edge);
  line(c, rims, shine, r * 0.024);
  drop(c, -r * 0.017, r * 0.008, r * 0.831, '#2618249a');
}
function mould(c, tone, coils) {
  const colours =
    tone === 0
      ? ['#d47a53', '#7e2d1c', '#4c1321', '#28121e']
      : tone === 1
        ? ['#fffdad', '#ffc470', '#a44728', '#541625']
        : ['#ffd2b2', '#f68e96', '#bf2558', '#571638'];
  cup(c, 92, 25, tone === 1);
  drop(c, 0, -5, 73, bloom(c, -31, -39, 112, ...colours), plum, 4);
  drop(c, 0, -6, 65, null, '#fff6c653', 3);
  if (coils) {
    const path = new Path2D();
    for (let i = 0; i <= 76; i++) {
      const u = i / 76;
      const a = -4 * PI * u + 0.947;
      path.lineTo(56 * u * cos(a), 54 * u * sin(a) - 9);
    }
    line(c, path, bittersweet, 15);
    line(c, path, tone === 1 ? cocoa : vanilla, 11);
    line(c, path, tone === 1 ? '#b65c32' : milk, 4);
  } else {
    blossom(c, 0, -12, 44, tone === 1 ? pink : vanilla);
    sprinkles(c, 14, 85, 81, random(47));
  }
  oval(c, -36, -49, 21, 7, '#fff7c591', -0.58);
  oval(c, 31, 41, 17, 3, '#ffd891a7', -0.3);
}
export function tin(c) {
  vessel(c);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    place(c, 366, 14, -0.33, 0.89, () => mould(c, 0, sign === 1));
    place(c, 255, 79, 0.08, 0.7, () => mould(c, 1, sign !== 1));
    place(c, 302, 151, 0.61, 0.57, () => mould(c, 2, true));
    c.restore();
  }
  place(c, 0, 293, 0, 0.965, () => mould(c, 0, true));
  for (const sign of [-1, 1]) place(c, 116 * sign, 252, 0.28 * sign, 0.69, () => mould(c, 1, false));
  glint(c, -422, 49, 14);
  glint(c, 118, 254, 21);
}
export function heartBadge(c) {
  const icon = 'M0-28C-29-69-97-62-95-8Q-87 37 0 84Q81 31 91-4C104-51 42-77 0-28Z';
  brush(c, icon, satin(c, -79, -58, 85, 46), plum, 6);
  line(c, 'M-72-11Q-70-63-13-26', milk, 7);
  place(c, 0, 8, 0, 0.73, () => line(c, icon, vanilla, 4.5));
  blossom(c, 3, 7, 29, milk);
}
export function wafer(c, letter, late) {
  // The upper shortbread is glazed first, then pressed with a steel die.
  const face = 'M-52-34Q-52-53-32-53H34Q53-53 53-36L51 32Q51 47 29 48H-34Q-54 48-53 33Z';
  place(c, 0, 10, 0, 1, () => brush(c, face, caramel(c, -37, -34, 11, 28), plum, 5));
  brush(c, face, late ? wash(c, -37, -35, 18, 39, milk, peach, pink) : silk(c, -56, -49, 58, 49), plum, 4.4);
  place(c, 0, -1, 0, 0.88, () => line(c, face, late ? berry : '#c37438', 3));
  const ramp = late ? wash(c, 0, -40, 0, 38, '#9a1c42', '#4b102f', '#7b1544') : syrup(c, -24, -39, 27, 31);
  c.font = '400 100px Shrikhand,serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const met = c.measureText(letter);
  const h = met.actualBoundingBoxAscent + met.actualBoundingBoxDescent;
  const k = Math.min(
    0.886,
    69 / (met.actualBoundingBoxRight + met.actualBoundingBoxLeft || 1),
    67 / (h || 1),
  );
  c.scale(k, k);
  const y = (met.actualBoundingBoxAscent - met.actualBoundingBoxDescent) / 2 - 3;
  c.fillStyle = '#fffde1';
  c.fillText(letter, 0, y + 4);
  c.fillStyle = ramp;
  c.fillText(letter, 0, y);
}
