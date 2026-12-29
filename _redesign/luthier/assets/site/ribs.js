/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The back is held upright in the cradle while the table comes away.
// The bass bar is glued to the inside of the table. The lining stays on
// the ribs. A seam and six small cleats are visible low in the hollow.
import { sin, cos, PI, ease, place, line, brush, wash, bloom, oval, spray, random } from './paintbox.js';
import {
  wood,
  ray,
  reed,
  fill,
  beads,
  screw,
  black,
  metal,
  ink,
  bark,
  ebony,
  wine,
  flax,
  milk,
  gold,
  honey,
} from './tonewood.js';
import { motif } from './marquetry.js';
const contour =
  'M-421-34Q-422-51-400-54C-374-173-241-224-160-165Q-114-143-95-169L-87-157C-146-69 56-44 118-169L132-161C111-107 148-174 206-197C325-241 410-144 420-44Q441-19 431 0Q441 19 420 44C410 144 325 241 206 197C148 174 111 107 132 161L118 169C56 44-146 69-87 157L-95 169Q-114 143-160 165C-241 224-374 173-400 54Q-422 51-421 34L-436 24V-24Z';
const f =
  'M-109-14C-143-6-130 38-92 31C-57 26-42 13-21 5L-31 19L-7 4C25-14 63-30 87-25C105-21 104-8 99-6C95-16 69-15 69 6C69 21 92 27 107 13C129-6 112-36 85-37C53-39 24-27 3-20L16-31L-12-15C-41 1-59 17-87 20C-112 24-123 1-113 0C-105 10-85 6-87-8C-89-18-99-19-109-14Z';
function halves(c, fn) {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    fn();
    c.restore();
  }
}
function cleat(c, x, y) {
  place(c, x, y, 0.096 * sin(x), 1, () => {
    const shape = 'M-16 0L-2-24L17 0L0 23Z';
    brush(c, shape, wash(c, -11, -10, 12, 3, '#b76d28', '#fae7ac', '#ffcd77', '#a94621'), bark, 1.7);
    line(c, 'M-4-13L5-7M-9-7L11 4M-9 1L6 12', honey, 1.45);
  });
}
function block(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    const piece = 'M-37 2H39Q39 17 3 56Q-28 39-37 2Z';
    wood(c, piece, -43, 0, 92, 69, 'maple', 0.45);
    line(c, piece, bark, 3);
    line(c, 'M-28 8L28 6Q28 17 3 45', flax, 3.4);
  });
}
function heap(c) {
  const edge = new Path2D(contour);
  c.save();
  c.translate(0, 67);
  brush(c, edge, metal(c, -441, 0, 869, 0), ink, 18);
  line(c, edge, ebony, 11);
  line(c, edge, flax, 5);
  line(c, edge, '#84351c', 2);
  c.restore();
  for (let j = 7; j > 0; j--) {
    c.save();
    c.translate(0, j * 8);
    line(
      c,
      edge,
      wash(
        c,
        -424,
        0,
        431,
        0,
        '#713319',
        '#ad5822',
        '#6f2318',
        '#351415',
        '#8a3314',
        '#cb6013',
        '#7d2b0c',
        '#461318',
      ),
      11,
    );
    c.restore();
  }
  wood(c, edge, -442, -224, 881, 448, 'nut', 0.62, true);
  c.save();
  c.clip(edge);
  c.translate(0, 48);
  wood(c, edge, -451, -213, 897, 436, 'spruce', 0.81, true);
  line(c, edge, bark, 6);
  line(c, edge, '#8b4115', 3);
  fill(c, -466, -4, 894, 9, '#ab5323');
  fill(c, -449, 0, 885, 4, flax);
  for (let j = -3; j < 4; j++) cleat(c, j * 111, 0);
  halves(c, () => {
    block(c, 109, -143, 0.45);
    block(c, -99, -134, -0.41);
  });
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    brush(
      c,
      'M376-83Q392-107 435-92V100L389 92Q373 71 376-83Z',
      wash(c, 381, -39, 426, 20, '#fcb84e', '#c47323', '#542019'),
      wine,
      3.5,
    );
    c.restore();
  }
  for (let j = 0; j < 11; j++) line(c, edge, '#17090e1c', 135 - j * 11);
  spray(c, random(1333), 531, -438, -201, 887, 433, '#4d1a1962', 1.5);
  c.restore();
  line(c, edge, ebony, 15);
  line(c, edge, gold, 9);
  line(c, edge, milk, 4);
  line(c, 'M-388 73Q-355 154-283 168M224 200Q332 220 386 132', milk, 4);
}
function plate(c) {
  const shape = new Path2D(contour);
  place(c, 2, 8, 0, 1, () => brush(c, shape, wine, ebony, 9));
  wood(c, shape, -440, -225, 888, 450, 'maple', 0.75, true);
  c.save();
  c.clip(shape);
  c.scale(1.62, 0.79);
  reed(c, 20, 8, 406, bloom(c, 0, 0, 321, '#fff2c742', '#fb8d2d29', '#dc741437', '#92200aae', '#500d0ad2'));
  c.restore();
  for (const [d, color] of [
    [13, wine],
    [7, flax],
    [5.3, ebony],
    [1.4, '#ffdc8e'],
  ])
    line(c, shape, color, d);
  halves(c, () => {
    line(
      c,
      'M-403-57C-331-181-244-191-168-152Q-98-118-93-138C-127-56 67-35 119-144C113-114 154-153 210-185C302-223 391-143 407-49',
      '#75210a',
      3,
    );
  });
  c.save();
  c.clip(shape);
  const r = random(7133);
  c.strokeStyle = '#8c361447';
  c.lineWidth = 0.81;
  c.beginPath();
  for (let j = 0; j < 294; j++) {
    const y = r() * 432 - 216;
    c.moveTo(-439, y);
    c.lineTo(438, y + 0.31);
  }
  c.stroke();
  c.restore();
  // Two open f-holes. The nick marks the bridge position on either side.
  halves(c, () => {
    place(c, 60, -78, -0.147, 0.93, () => {
      line(c, f, flax, 6.6);
      line(c, f, '#351212', 4.6);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      brush(c, f, ink);
      c.restore();
      brush(c, f, '#1d0c0ce6');
    });
  });
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    line(c, 'M192-153C279-214 358-126 384-65', '#ffcf8290', 5.6);
    line(c, 'M236-157C300-178 356-125 379-70', '#ffffd172', 4.3);
    c.restore();
  }
  place(c, 362, 8, PI / 2, 0.58, () => motif(c, 0, 0));
  place(c, -361, 0, -PI / 2, 0.52, () => motif(c, 0, 0));
  ray(c, -242, -11, 84, 255, 0.37, 0.38);
  ray(c, -288, -39, 21, 175, 0.37, 0.49);
}
function bridge(c) {
  const body =
    'M-113-67Q5-115 113-67L76 25Q65 39 81 61H94V82H35V65Q63 52 40 25Q-1 11-40 25Q-63 52-35 65V82H-94V61Q-56 50-72 19Z';
  place(c, 9, 11, 0, 1, () => brush(c, body, '#19100e7e', ebony, 5));
  wood(c, body, -119, -97, 239, 186, 'spruce', 0.72);
  line(c, body, bark, 4.6);
  line(c, 'M-101-61Q-6-102 103-61', milk, 4);
  const heart = 'M0-11C-61-42-28-71 0-51C28-71 61-42 0-11Z';
  brush(c, heart, bark, wine, 4);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M69-43Q39-33 44-14Q47-3 66 1Q82 5 70 14Q33 12 21-2Q37-2 31-10C31-26 50-54 69-43Z', wine);
    line(c, 'M52-41L80-57', bark, 4.7);
    for (const x of [21, 59]) reed(c, x, -91 + 0.0021 * x * x, 5, ink);
    c.restore();
  }
}
function support(c) {
  const block = 'M-42 0L-41-54L-67-75Q-86-98-61-121H61Q88-109 65-78L43-54V42H-43Z';
  wood(c, block, -82, -129, 164, 176, 'ebony', 0.43);
  line(c, block, bark, 7.3);
  fill(c, -26, -74, 54, 124, metal(c, -26, -41, 54, 1));
  for (let i = 0; i < 8; i++) line(c, `M-25 ${i * 11 - 63}l50 3`, ebony, 3.7);
  oval(c, 0, 41, 78, 39, wine, 0, ebony, 6);
  oval(c, 0, 29, 78, 39, metal(c, -72, 16, 147, 17), 0, bark, 6);
  oval(c, 0, 27, 55, 28, black(c, -52, -11, 106, 15), 0, milk, 2.5);
  screw(c, 0, 25, 21);
  screw(c, 0, -95, 19);
}
function cradle(c) {
  const bar = 'M-467 41H467Q486 77 467 130H-467Q-483 87-467 41Z';
  wood(c, bar, -482, 31, 953, 131, 'rose', 0.63);
  line(c, bar, ebony, 5.6);
  line(c, 'M-456 55H459', flax, 4.6);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    screw(c, 441, 85, 19);
    wood(c, 'M392-117H481L512-72V113H412Z', 382, -120, 155, 261, 'nut', 0.73);
    line(c, 'M414 60V-79H506L478-111H394', milk, 5);
    screw(c, 470, -29, 18);
    fill(c, 419, 17, 89, 36, black(c, 431, 17, 69, 36));
    beads(c, 432, 35, 23, 3, 5, flax);
    c.restore();
  }
}
function compass(c) {
  const shape =
    'M-68-115L-31-151Q-11-167 19-147L64-112Q91-65 74 86L49 178H15L-3 115L-29 179H-54Q-81 93-83-45Q-83-86-68-115Z';
  wood(c, shape, -92, -166, 179, 347, 'nut', 0.6);
  line(c, shape, bark, 5);
  line(c, 'M-21-133Q0-94-3 105M-22 45Q-2 32 18 45', flax, 3.6);
  screw(c, -4, -115, 20);
}
export const opening = 1.21;
export function soundbox(stock) {
  const holder = stock(1054, 309, cradle, 527, 157);
  const back = stock(925, 536, heap, 460, 233);
  const face = stock(921, 489, plate, 460, 244);
  const clamp = stock(182, 225, support, 91, 144);
  const foot = stock(273, 243, bridge);
  const gauge = stock(210, 388, compass);
  const silhouette = new Path2D(contour);
  return (c, t, age, n, calm) => {
    const state = n % 2 === 1;
    const u = age < 0 || calm ? 1 : ease(age / opening);
    const lift = state ? u : 1 - u;
    const free = state ? ease(u * 5) : ease(5 - 5 * u);
    const y = 57 + 55 * lift;
    function shoulders() {
      for (const sign of [-1, 1])
        clamp(c, sign * (231 + 208 * free), y - 182 + 4 * free, -sign * free * 1.12, 0.73);
    }
    // Two little wedges on the bench have been removed from the plate.
    foot(c, 311 + 39 * free, -253 - 14 * free, 0.23, 1.03);
    gauge(c, -301 - 54 * free, -253, -1.17, 0.79);
    holder(c, 0, y + 32);
    back(c, 0, y);
    if (free === 1) shoulders();
    place(c, -63 * lift, y - 4 - 300 * lift, -0.171 * lift, 1, () => {
      c.scale(1, 1 - 0.24 * lift);
      c.save();
      c.translate(9 + 25 * lift, 9 + 58 * lift);
      brush(c, silhouette, '#160c1194');
      c.restore();
      face(c);
      if (!calm) ray(c, 152 + 24 * cos(0.61 * t), -21, 91, 194, 0.34, 0.39);
    });
    if (free !== 1) shoulders();
    for (const sign of [-1, 1]) {
      clamp(c, sign * (256 + 69 * free), y + 197 + 33 * free, PI - sign * free * 0.76, 0.79);
    }
  };
}
