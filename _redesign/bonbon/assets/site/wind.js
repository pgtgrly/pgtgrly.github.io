/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A boiled-sugar pinwheel stand. The outside sticks open like a fan.
   The ivory counterweight calls the centre wheel back at the end. */
import { TAU, PI, sin, cos, ease, place, line, oval, brush, wash } from './paintbox.js';
import {
  plum,
  berry,
  candy,
  pink,
  vanilla,
  milk,
  mint,
  pool,
  lilac,
  silk,
  satin,
  gold,
  pearl,
  print,
  boiled,
  drop,
  glint,
  candyWheel,
  blossom,
} from './glaze.js';

function axle(c, r, colour, n) {
  const teeth = new Path2D();
  const pitch = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * pitch;
    teeth.lineTo(r * 0.834 * cos(a - 0.34 * pitch), r * 0.834 * sin(a - 0.34 * pitch));
    teeth.lineTo(r * cos(a - 0.23 * pitch), r * sin(a - 0.23 * pitch));
    teeth.lineTo(r * cos(a + 0.2 * pitch), r * sin(a + 0.2 * pitch));
    teeth.lineTo(r * 0.832 * cos(a + 0.33 * pitch), r * 0.832 * sin(a + 0.33 * pitch));
  }
  teeth.closePath();
  brush(c, teeth, gold(c, -r, -r, r, r), plum, 5);
  drop(c, 0, 0, r * 0.71, plum, vanilla, 4);
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    oval(c, r * 0.48 * cos(a), r * 0.48 * sin(a), r * 0.149, r * 0.089, colour, a);
  }
  boiled(c, 0, 0, r * 0.26, colour);
}
function band(c, y) {
  const lip = gold(c, -36, 0, 41, 0);
  brush(c, `M-35 ${y - 14}Q0 ${y - 2} 37 ${y - 14}L31 ${y + 19}Q0 ${y + 29}-31 ${y + 17}Z`, lip, plum, 4);
  line(c, `M-23 ${y + 8}Q0 ${y + 18} 23 ${y + 8}`, milk, 3);
}
function cane(c, h, ink) {
  const shaft = `M-26 -${h}Q-6 -${h + 18} 25 -${h}L14 14Q0 21-15 13Z`;
  brush(c, shaft, silk(c, -22, 0, 26, 0), plum, 5);
  c.save();
  c.clip(new Path2D(shaft));
  for (let i = 0; i < 12; i++) line(c, `M-28 ${-11 - i * 54}l62-37`, ink, 19);
  c.fillStyle = wash(c, -26, 0, 22, 0, '#78334c98', '#fff4cd25', '#ffffbc58', '#3e131f71');
  c.fillRect(-31, -h - 23, 63, h + 42);
  c.restore();
  for (let j = 0; j <= 1; j++) band(c, j ? -h + 41 : -54);
}
function bow(c, dye) {
  const ribbon = wash(c, 0, -77, 0, 67, vanilla, dye, berry, dye, vanilla);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    brush(c, 'M0 0Q27 38 79 124L33 113L20 144Q10 70-5 0Z', ribbon, plum, 5);
    brush(c, 'M4 0C53-80 125-67 105 0Q106 69 12 21Z', ribbon, plum, 5);
    brush(c, 'M19-2Q131-65 95 1Q60 30 19-2Z', '#85153a');
    line(c, 'M26 5Q101 49 102-19', vanilla, 4);
    line(c, 'M35-37Q69-66 84-48', milk, 5);
    c.restore();
  }
  pearl(c, 0, 2, 27);
}
function stand(c) {
  oval(c, 0, 88, 371, 44, '#94194741');
  oval(c, 0, 51, 325, 57, gold(c, -333, 0, 321, 0), 0, plum, 6);
  brush(c, 'M-316 53L-247-39Q-1-104 255-39L314 52Q15 122-316 53Z', satin(c, -349, -17, 315, 61), plum, 6);
  line(c, 'M-267 46Q36 96 266 47', vanilla, 6);
  oval(c, 0, -37, 263, 53, plum, 0, vanilla, 5);
  oval(c, 0, -49, 261, 49, gold(c, -244, 0, 291, 0), 0, plum, 6);
  oval(c, 0, -51, 207, 29, berry, 0, plum, 5);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) boiled(c, side * (142 + i * 36), 39 - i * 4, 12, i % 2 ? mint : pink);
    blossom(c, 211 * side, -13, 36);
  }
}
function washer(c) {
  drop(c, 0, 0, 84, silk(c, -63, -68, 44, 31), plum, 6);
  drop(c, 0, 0, 67, satin(c, -75, -44, 58, 71), plum, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    drop(c, 72 * cos(a), 72 * sin(a), 5, '#a95f3a');
  }
}
function stalk(c, h, ink) {
  c.translate(0, h * 0.5 - 25);
  cane(c, h, ink);
  place(c, 0, -h + 64, -0.084, 0.77, () => bow(c, ink));
}
export function lollies(d) {
  const centre = candyWheel(d, 205, [candy, milk, pink, vanilla, berry, milk], 18, 4.61);
  const left = candyWheel(d, 151, [pool, milk, mint, vanilla], 16, -2.886);
  const right = candyWheel(d, 155, [lilac, vanilla, pink, milk], 20, -4.16);
  const side = print(202, 496, d, (c) => stalk(c, 433, pink));
  const middle = print(218, 603, d, (c) => stalk(c, 548, candy));
  const tray = print(790, 279, d, stand);
  const hub = print(181, 181, d, washer);
  const wheel = print(149, 149, d, (c) => axle(c, 69, mint, 14));
  const cog = print(102, 102, d, (c) => axle(c, 46, pink, 9));
  return (c, t, age, on, still) => {
    const entered = age >= 0 ? (still ? 1 : ease(age / 1.16)) : 0;
    const turn = age < 0 ? 0 : still ? Number(on) : on ? entered : 1 - entered;
    const sweep = age < 0 || still ? 0 : sin(PI * entered) * sin(11.41 * age) * 0.06;
    const spin = t * 0.34 + 2 * TAU * turn + sweep;
    const breath = 0.019 * sin(t * 1.6);
    const y = 245 - 32 * turn;
    tray(c, 0, 305);
    // Both coloured handles split away from the central spoke.
    for (let s = -1; s <= 1; s += 2) {
      const a = s * (0.644 + 0.329 * turn + sweep + breath);
      const x = s * 69;
      place(c, x, y, a, 1, () => side(c, 0, -191.5));
      const u = x + 474 * sin(a),
        v = y - 474 * cos(a);
      const paint = s < 0 ? left : right;
      place(c, u, v, 0, 1, () => {
        oval(c, 7, 19, 150, 153, '#a8375e42');
        paint(c, 0, 0, -spin * 1.5 + s * 1.7, 1);
        glint(c, -79, -86, 14 + 6 * sin(t * 2.67 + s));
      });
      place(c, s * 105, 258, (spin * -14) / 9, 1, () => cog(c));
    }
    const tilt = breath + 0.54 * sweep;
    const height = 546 - 68 * turn;
    // A taffy sleeve shortens the centre stick as the sides open.
    place(c, 0, y, tilt, 1, () => {
      c.scale(1, height / 546);
      middle(c, 0, -249);
    });
    const X = sin(tilt) * height,
      Y = y - height * cos(tilt);
    oval(c, X + 7, Y + 18, 206, 200, '#8a164743');
    centre(c, X, Y, spin);
    glint(c, X - 74, Y - 146, 31 + 6 * cos(t * 1.74));
    glint(c, X + 129, Y + 107, 14 + 5 * sin(t * 2.26));
    hub(c, 0, 259);
    place(c, 0, 259, spin, 1, () => wheel(c));
    const glitz = still ? turn : sin(PI * entered);
    if (glitz > 0.01) {
      for (let j = 0; j < 15; j++) {
        const a = j * 2.398 + t;
        glint(
          c,
          (421 + glitz * 79) * cos(a),
          47 + (311 + glitz * 72) * sin(a),
          glitz * (13 + sin(1.62 * j) * 8),
          j % 2 ? milk : vanilla,
        );
      }
    }
  };
}
