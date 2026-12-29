/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One deep beat from the terrace and a brighter answer on the manjira.
import { PI, sin, cos, mix, oval, place, brush, line, paper, wash } from './paintbox.js';
import { gold, butter, red, jade, skin, oak, ink, black, ivory, pink, plum } from './terrace.js';
import { flower } from './paper.js';
import { pull } from './thread.js';
import { slab, ray } from './pol.js';
const palm = '#e18c4e',
  sea = '#11b4a4',
  cobalt = '#174977';
function face(c, second) {
  const cheeks = wash(c, -62, 50, 82, -60, skin, '#ed985c', '#ffb765', palm);
  for (const x of [-1, 1]) oval(c, x * 63, 5, 15, 20, palm, 0, ink, 4);
  brush(c, 'M-68-31Q-83-93 10-85Q80-79 67-19L60 27Q51 66 7 72Q-30 76-57 43Q-69 11-68-31Z', cheeks, ink, 5);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M12-23Q29-37 50-29Q34-27 12-17Z', black, ink, 2);
    oval(c, 32, 15, 17, 8, '#e966488a');
    brush(c, 'M14-7Q26-24 47-12L54-14Q38 7 14-7Z', ivory, ink, 2.4);
    const sx = 30 + (second ? -1 : 1) * side * 3;
    oval(c, sx, -10, 7.5, 7.4, black, 0, ink, 1);
    oval(c, sx - 1, -12, 2.1, 2.1, ivory);
    if (second) {
      oval(c, 67, 21, 7, 7, gold, 0, ink, 2.2);
      brush(c, 'M67 29Q51 41 52 50L81 50Q78 35 67 29', butter, ink, 2);
      oval(c, 66, 43, 5, 5, jade);
      for (let j = 0; j < 3; j++) oval(c, 56 + 11 * j, 52, 4, 4, ivory, 0, oak, 1.4);
    }
    c.restore();
  }
  line(c, second ? 'M-2-10L-11 9Q-11 15-1 14' : 'M3-9L10 10Q10 16 0 14', oak, 3.1);
  brush(c, 'M-16 32Q-1 36 16 31Q2 54-16 32Z', second ? red : ink, oak, 1.8);
  if (second) {
    oval(c, 0, -29, 5.7, 5.7, red, 0, oak, 1.4);
    oval(c, 8, 12, 4.2, 4.2, ivory, 0, gold, 2.5);
  } else {
    for (let k = 0; k < 2; k++) {
      c.save();
      c.scale(k ? -1 : 1, 1);
      brush(c, 'M-1 24Q8 10 22 17Q34 24 47 8Q42 33 23 34Q7 34-1 24Z', black);
      c.restore();
    }
    brush(c, 'M-3-48L2-48L2-24L-2-23Z', red);
  }
}
function drummer(c) {
  // Checked pag and short, flared jacket.
  for (let j = 0; j < 2; j++) {
    c.save();
    c.scale(j ? -1 : 1, 1);
    brush(c, 'M4 85L56 62Q102 125 76 154Q72 184 95 217L61 221Q20 174 29 142Q9 126 4 85Z', ivory, ink, 5);
    line(c, 'M31 139Q47 151 78 144M38 166Q60 177 76 164', '#da873e', 3.3);
    brush(c, 'M53 201L79 196Q99 217 130 205Q140 228 91 230L60 228Z', red, ink, 4);
    line(c, 'M72 203Q89 222 117 216', gold, 6);
    c.restore();
  }
  brush(
    c,
    'M-14-84Q-61-89-87-51Q-102-19-66 19L-118 109Q-26 148 101 109L66 3Q87-10 94-54Q70-84 23-86Z',
    wash(c, -91, -107, 87, 86, '#ffe0a6', '#fff5d2', '#e4af78'),
    ink,
    5,
  );
  brush(c, 'M-16-74L44-80Q58-73 77-48L28 15L7-38Z', red, ink, 4);
  line(c, 'M-72-67L-12-6L14-66M17-54L31 2L-21 24', jade, 5);
  brush(c, 'M-91-33Q-109-124-56-153L12-90L-19-51Z', red, ink, 6);
  slab(c, -25, -111, 51, 47, skin);
  ray(c, -65, -45, 18, 29, ink, 15);
  ray(c, -65, -44, 18, 29, '#b6502f', 9);
  c.save();
  c.translate(0, -145);
  c.rotate(-0.045);
  oval(c, 0, -21, 76, 68, black);
  face(c, false);
  brush(
    c,
    'M-80-16Q-118-104-28-122Q-7-140 28-130Q108-119 76-29Q58-57 4-62Q-26-38-80-16Z',
    wash(c, -92, -89, 91, -33, '#ff4533', '#c5142d', '#ff9620', '#d8242b'),
    ink,
    5,
  );
  line(c, 'M-84-84Q-12-118 76-62M-84-34Q-35-86 55-117', gold, 9);
  line(c, 'M-79-25Q-31-66 6-76M-80-91Q-18-128 56-85', ivory, 3);
  for (let i = 0; i < 7; i++) oval(c, -64 + 15 * i, -51 - 9 * i, 2.4, 2.4, ivory);
  flower(c, 52, -83, 0.52, true);
  c.restore();
}
function cymbals(c) {
  // Mirror dots cross the embroidered hem. A red odhni falls behind it.
  brush(
    c,
    'M-88-55C-134-214-29-279 47-222C137-155 63-19 132 101L14 106L-86 11Z',
    wash(c, 10, -210, 99, -38, red, '#df3852', plum),
    ink,
    5,
  );
  line(c, 'M66-205Q99-174 97-94L123 84', gold, 8);
  brush(
    c,
    'M-21-91L29-82Q75-82 75-36Q47-8 52 35L-52 39Q-48-1-87-35Q-74-84-21-91Z',
    wash(c, -43, 0, 30, -64, cobalt, jade, sea),
    ink,
    5,
  );
  slab(c, -22, -128, 47, 66, skin);
  line(c, 'M-46-68Q4 17 44-68', gold, 7);
  for (let j = -4; j <= 4; j++) oval(c, 10 * j, -21 - 1.8 * j * j, 5, 5, ivory, 0, oak, 1.3);
  oval(c, 0, -16, 12, 12, gold, 0, red, 5);
  brush(
    c,
    'M-58 11L50 13Q92 111 167 189Q6 262-162 195Q-76 98-58 11Z',
    wash(c, -140, 59, 100, 230, sea, jade, cobalt),
    ink,
    5,
  );
  for (let j = -3; j <= 3; j++) {
    const x = 12 * j,
      y = 39 * j;
    c.beginPath();
    c.moveTo(x, 32);
    c.lineTo(y, 204);
    c.lineTo(y + 20, 207);
    c.closePath();
    c.fillStyle = '#1b315b8f';
    c.fill();
    flower(c, y, 176 - j * j * 2, 0.43);
    for (let i = 0; i < 4; i++) {
      const z = 66 + 23 * i;
      oval(c, mix(x, y, z / 224), z, 5.3, 6, ivory, 0, gold, 2);
    }
  }
  line(c, 'M-151 180Q19 240 149 172', red, 14);
  line(c, 'M-154 187Q15 249 155 180', butter, 5);
  line(c, 'M-116 137Q2 179 112 125', gold, 7);
  brush(c, 'M-76-58L61 15L47 42L-60-6Z', pink, ink, 3);
  line(c, 'M-72-45L52 22', butter, 5);
  c.save();
  c.translate(-4, -132);
  c.rotate(0.045);
  oval(c, 0, -37, 81, 74, black);
  face(c, true);
  brush(c, 'M-72-4Q-90-102-7-93Q65-111 69-13Q5-40-8-67Q-44-25-72-4Z', black);
  line(c, 'M-71-38Q-47-67-7-70Q20-67 58-50', gold, 4);
  ray(c, -7, -91, -7, -51, gold, 3);
  oval(c, -7, -48, 7, 12, gold, 0, oak, 1.5);
  oval(c, -7, -48, 4, 6, ivory);
  flower(c, 64, -55, 0.43);
  c.restore();
}
function leather(c) {
  // Shell, hoops, V-shaped cords and the sunken centre of the drumhead.
  oval(c, 113, 0, 41, 81, plum, 0, ink, 5);
  brush(
    c,
    'M-113-71Q-18-108 113-77Q158 7 113 79Q-16 108-113 71Z',
    wash(c, 0, -93, 0, 86, plum, red, '#ea7a26', '#8f283b', plum),
    ink,
    5,
  );
  for (let i = -5; i <= 4; i++) {
    const y = i * 13;
    ray(c, -118, y, 110, y * 1.05, oak, 2.7);
  }
  for (const x of [-22, 0, 22]) ray(c, x, -86, x, 86, x === 0 ? jade : gold, 9);
  for (let j = 0; j < 5; j++) {
    ray(c, -101, -72 + j * 30, 116, -61 + j * 30, ink, 6);
    ray(c, -101, -72 + j * 30, 116, -61 + j * 30, ivory, 3.4);
    ray(c, 116, -61 + j * 30, -101, -44 + j * 30, ivory, 2.9);
    slab(c, 47, -68 + 30 * j, 11, 12, jade);
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 118 : -106;
    oval(c, x, 0, i ? 17 : 47, 81, gold, 0, ink, 4);
    oval(c, x - 5, 0, i ? 10 : 40, 75, ivory, 0, plum, 4);
  }
  oval(c, -125, 0, 19, 43, '#bf6b36');
  oval(c, -128, 0, 16, 34, ink);
  flower(c, 0, 2, 0.82, true);
  for (let j = -1; j <= 1; j++) {
    const x = 69 * j;
    ray(c, x, 71, x - 8, 106, ink, 4);
    brush(c, 'M' + (x - 8) + ' 95l-19 26l28 6Z', j === 0 ? jade : red, ink, 3);
    oval(c, x - 8, 95, 7, 7, gold);
  }
}
function arm(c, x, y, u, v, X, Y, dye) {
  for (const [stroke, w] of [
    [ink, 37],
    [dye, 28],
  ]) {
    ray(c, x, y, u, v, stroke, w);
    ray(c, u, v, X, Y, stroke, w);
  }
  oval(c, X, Y, 24, 19, palm, 0.19, ink, 4);
  for (let j = 0; j < 3; j++) ray(c, X - 10 + 6 * j, Y + 5, X - 11 + 6 * j, Y + 11, oak, 1.7);
}
let forms;
function prepare(s) {
  const d = s.low ? 0.82 : 1.29;
  forms ??= [drummer, cymbals, leather].map((paint, i) =>
    paper(
      384,
      i === 2 ? 252 : 540,
      (c) => {
        c.translate(192, i === 2 ? 109 : 292);
        paint(c);
      },
      d,
    ),
  );
}
const beat = pull(0.51);
export const drum = {
  prepare,
  tap: beat.tap,
  draw(s) {
    const { c, t } = s;
    prepare(s);
    const j = beat.at(s),
      k = beat.impulse(s);
    const p = beat.phase(s),
      bounce = s.calm ? 0 : sin(p * PI * 6) * sin(p * PI);
    const step = 6 * sin(t * 3) + k * 23;
    place(c, 0, 223, 0, 1, () => {
      brush(c, 'M-384 12L-305-23L321-27L386 12V53H-384Z', wash(c, 0, -22, 0, 39, ivory, '#ed7947'), ink, 5);
      slab(c, -384, 16, 771, 12, plum);
      slab(c, -384, 50, 773, 8, ink);
      for (let i = -19; i <= 19; i++) slab(c, 19.5 * i, 29, 11, 16, red);
    });
    oval(c, -137, 225, 175, 17, '#8a26375f');
    oval(c, 158, 222, 171, 18, '#8a26375f');
    place(c, 168, 6 - 0.24 * step, 0.035 * cos(t * 2.73) + 0.03 * bounce, 1, () => {
      c.drawImage(forms[1], -192, -292, 384, 540);
      const distance = 77 - 13 * j + 30 * bounce - 36 * k;
      for (const z of [-1, 1]) {
        const x = z * distance,
          y = -27 + z * 12 - 24 * j + 5 * step * 0.12;
        arm(c, 64 * z, -55, 87 * z, 12, x, y, sea);
        oval(c, x - 20 * z, y, 14, 39, gold, z * 0.17, ink, 5);
        oval(c, x - 19 * z, y, 10, 33, butter, z * 0.17, oak, 3);
        oval(c, x - 16 * z, y, 7, 15, ivory, z * 0.17);
      }
    });
    place(c, -167, -6 - 0.23 * step, -0.061 + 0.036 * sin(t * 2.2), 1, () => {
      c.drawImage(forms[0], -192, -292, 384, 540);
      place(c, -11, 45 + 0.4 * step, 0.21 + 0.083 * bounce, 0.97, () =>
        c.drawImage(forms[2], -192, -109, 384, 252),
      );
      for (let z of [-1, 1]) {
        const d = z * bounce;
        const X = z * (159 + 21 * d),
          Y = -47 + z * 21 - j * 44 + 32 * d;
        arm(c, 73 * z, -53, 106 * z, 15, X, Y, ivory);
        ray(c, X - 3 * z, Y - 6, X - 26 * z, Y + 67, ink, 11);
        ray(c, X - 3 * z, Y - 6, X - 26 * z, Y + 67, '#efaa51', 5.4);
        oval(c, X - 27 * z, Y + 68, 8, 10, ink);
      }
    });
  },
};
