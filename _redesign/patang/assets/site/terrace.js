/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The reel sits in the hands of the flyer while the wind takes the tail.
import { sin, cos, place, oval, brush, line, wash, paper } from './paintbox.js';
import { slab, ray, jali } from './pol.js';
import { flower } from './paper.js';
export const ink = '#321b35',
  black = '#111831',
  plum = '#832651',
  red = '#df1836',
  gold = '#ffae18',
  butter = '#ffdc68',
  pink = '#e83955',
  jade = '#087f83',
  ivory = '#fff2ce',
  skin = '#d7753c',
  oak = '#902932';
function machine(c) {
  const deep = wash(c, -85, 0, 80, 0, plum, red, '#ff6f10', gold, '#dd3014');
  for (let side of [-1, 1]) {
    place(c, side * 43, 94, 0, 1, () => {
      slab(c, -8, -33, 16, 57, black);
      slab(c, -13, -6, 26, 16, plum);
      oval(c, side * 3, 22, 33, 18, deep, 0, ink, 5);
      line(c, 'M-27 30H32', ink, 7);
      ray(c, -22, 32, 22, 32, gold, 2);
    });
  }
  brush(
    c,
    'M-47 38Q-69 61-56 92L58 92Q72 46 43 28Z',
    wash(c, -67, 0, 64, 8, '#0d5269', '#0b8b99', '#58bbab', jade),
    ink,
    5,
  );
  line(c, 'M-6 38L23 77L39 41M26 77V89', butter, 4);
  for (let i = 0; i < 4; i++) oval(c, 3 + 20 * i, 83, 4, 4, ivory);
  // A bandhani scarf crossing the chest.
  brush(c, 'M-62 31Q-35 73 72 50L77 29L-50 14Z', red, ink, 4);
  line(c, 'M-57 28Q-10 62 70 43', butter, 4);
  brush(c, 'M-62 34Q-88 54-64 106L-37 101Q-53 83-40 49Z', pink, ink, 4);
  for (let i = 0; i < 5; i++) oval(c, -58 + (i % 2) * 9, 56 + 10 * i, 3.2, 3.2, ivory);
  for (const side of [-1, 1]) oval(c, 80 * side, -28, 17, 29, gold, 0, ink, 4);
  oval(c, 0, -39, 82, 79, deep, 0, ink, 5);
  oval(c, 20, -29, 68, 62, ivory, 0, ink, 4);
  oval(c, 26, -30, 63, 58, wash(c, -13, -99, 12, 22, '#1d445d', black), 0, ink, 4);
  line(c, 'M-29-48Q-7-90 38-80', '#4a6c7d', 6.8);
  for (const x of [25, 64]) {
    oval(c, x, -37, x < 30 ? 10 : 8, 22, '#ffeea4', 0.19);
    oval(c, x - 2, -45, 5, 9, '#fffcec', 0.19);
  }
  brush(
    c,
    'M-88-51Q-113-98-40-126Q47-152 82-94Q58-116 8-83Q-48-56-88-51Z',
    wash(c, -101, -70, 57, -124, red, pink, '#ff9713'),
    ink,
    5,
  );
  line(c, 'M-80-57Q-65-99 2-97Q31-119 61-111', gold, 7);
  line(c, 'M-76-67Q-56-108 1-103', ivory, 3);
  ray(c, -59, -116, -69, -147, ink, 7);
  oval(c, -71, -151, 13, 13, gold, 0, ink, 5);
  oval(c, -74, -155, 4, 4, ivory);
  flower(c, -62, -73, 0.51, true);
}
function hound(c) {
  // Fetch waits for a piece of string to come down.
  brush(c, 'M-44 9Q-27 72-67 103Q17 117 57 82Q73 37 36-4Z', ivory, ink, 6);
  brush(c, 'M36 18Q72 57 42 89L16 90Z', '#db903f');
  for (let i = 0; i < 2; i++) {
    const x = i * 79 - 70;
    oval(c, x, 106, 31, 17, ivory, 0, ink, 5);
    ray(c, x - 12, 101, x - 15, 115, ink, 3);
    ray(c, x, 103, x - 1, 116, ink, 3);
  }
  brush(c, 'M-45 21L-53 41Q6 75 56 34L41 8Z', red, ink, 4);
  oval(c, -16, 57, 14, 14, gold, 0, ink, 3);
  line(c, 'M-18 50L-14 56L-20 63', ink, 3);
  oval(c, -62, -58, 38, 62, ink, 0.62, black, 5);
  oval(c, -8, -36, 79, 76, wash(c, 0, -118, 0, 31, '#fffce6', '#fde8c5', '#db995c'), 0, ink, 5);
  brush(c, 'M-75-78Q-62-118-11-107Q-34-83-30-41L-50-17Z', '#db8541');
  oval(c, 53, -40, 31, 57, ink, -0.39, black, 4);
  line(c, 'M47-82Q60-77 66-53', '#573b4a', 5);
  brush(c, 'M-60-39Q-111-62-127-47Q-144-21-109-2Q-58 31-16-3Q-2-32-60-39Z', ivory);
  line(c, 'M-91-49Q-133-67-130-34Q-131-9-104 1Q-59 22-31-9', ink, 5);
  oval(c, -17, -24, 13, 7, '#ec805979', 0.25);
  oval(c, -120, -55, 29, 22, black, -0.25, ink, 4);
  oval(c, -127, -63, 9, 5, '#567487', -0.35);
  oval(c, -37, -57, 22, 27, ivory, -0.2, ink, 4);
  oval(c, -45, -60, 15, 20, black, -0.22);
  oval(c, -49, -70, 5, 7, '#fff9cf');
  oval(c, -37, -54, 3, 3, '#76bebd');
  line(c, 'M-57-92Q-39-104-28-91', ink, 5);
  brush(c, 'M-89 0Q-98 33-69 28Q-54 25-62 1Z', pink, ink, 4);
  ray(c, -77, 7, -79, 17, plum, 2);
  line(c, 'M-108 1Q-63 6-38-10', ink, 5);
  for (const x of [-84, -100]) oval(c, x, -22 + x * 0.17, 2.5, 2.5, ink);
}
function penguin(c) {
  for (const side of [-1, 1]) {
    oval(c, side * 42, 9, 15, 35, black, side * 0.49, ink, 3.4);
    oval(c, side * 21, 61, 24, 8, gold, side * 0.12, ink, 4);
  }
  oval(c, 0, 2, 43, 60, black, 0, ink, 3);
  oval(c, 0, 22, 33, 36, ivory);
  for (const x of [-14, 14]) {
    oval(c, x, -17, 19, 25, ivory, x * 0.03);
    oval(c, x + 3, -21, 6, 9, ink);
    oval(c, x + 1, -24, 2.2, 2.2, ivory);
  }
  brush(c, 'M-12-6L2-16L25-8L4 3Z', gold, ink, 3);
  line(c, 'M-33 9Q-7 20 34 10', red, 12);
  ray(c, 18, 13, 32, 40, red, 9);
}
function tile(paint, w, h, x, y, d) {
  const a = paper(
    w,
    h,
    (g) => {
      g.translate(x, y);
      paint(g);
    },
    d,
  );
  return (c, X, Y, r, k = 1) => place(c, X, Y, r, k, () => c.drawImage(a, -x, -y, w, h));
}
let botch, fetch, fizz, ledge;
export function cast(c, s, guest, k, p) {
  const d = s.low ? 0.97 : 1.35,
    t = s.t;
  botch ??= tile(machine, 213, 315, 110, 169, d);
  fetch ??= tile(hound, 246, 258, 154, 130, d);
  place(c, -293, 15 - p * 15, -0.056 + k * 0.18, 1, () => {
    botch(c, 0, 0, 0);
    ray(c, -66, 67, 40, 89, ink, 34);
    ray(c, -64, 64, 35, 83, jade, 25);
    oval(c, 40, 88, 21, 21, gold, 0, ink, 5);
    ray(c, 64, 57, 104, 22, ink, 34);
    ray(c, 60, 57, 104, 22, jade, 23);
    oval(c, 108, 16, 18, 18, gold, 0, ink, 4);
  });
  place(c, 303, 31 + 4 * sin(t * 2), 0.05 - 0.06 * k, 0.96, () => {
    place(c, 42, 73, 0.41 * cos(t * 5) - 0.11, 0.9, () => {
      brush(c, 'M0 7Q53-2 54-53Q67-84 81-46Q88 2 0 24Z', ivory, ink, 5);
      brush(c, 'M10 8Q42-2 50-26Q58-18 75-21Q58 8 10 19Z', '#ed8e4b');
    });
    fetch(c, 0, 0, 0);
  });
  if (guest === 'fizz') {
    fizz ??= tile(penguin, 142, 139, 71, 64, d);
    fizz(c, 313, -137 - p * 55, 0.13 * sin(t * 2.7));
  }
}
export function stone(c, d) {
  ledge ??= paper(
    860,
    180,
    (g) => {
      slab(g, 22, 32, 816, 130, ink);
      slab(g, 27, 38, 806, 115, oak);
      for (let i = 0; i < 7; i++) jali(g, 44 + i * 111, 43, 105, 103);
      slab(g, 25, 146, 809, 9, gold);
      slab(g, 22, 157, 815, 9, plum);
      slab(g, 10, 163, 839, 8, ink);
      brush(g, 'M10 19L26 5H835L850 19V47H10Z', wash(g, 0, 10, 0, 42, ivory, '#ffa13e', '#cf4035'), ink, 5);
      slab(g, 11, 18, 838, 8, red);
      for (let j = 0; j < 42; j++) slab(g, 18 + 20 * j, 30, 12, 13, oak);
    },
    d,
  );
  c.drawImage(ledge, -430, 134, 860, 180);
}
export function firki(c, x, y, k, t, a) {
  place(c, x, y, a, k, () => {
    ray(c, -92, 0, 93, 0, ink, 22);
    ray(c, -90, 0, 92, 0, '#f19a33', 11);
    ray(c, -92, -4, 92, -4, ivory, 3);
    oval(c, 51, 0, 14, 62, oak, 0, ink, 6);
    slab(c, -55, -47, 104, 94, ink);
    slab(c, -55, -43, 103, 86, wash(c, 0, -46, 0, 46, red, ivory, '#ffc629', '#ee7130', plum));
    c.save();
    c.beginPath();
    c.rect(-50, -42, 100, 84);
    c.clip();
    for (let j = -2; j < 12; j++) {
      const h = ((t * 100) % 13) + 13 * j;
      ray(c, -67, h - 81, 66, h - 55, '#fff98d', 2.7);
      ray(c, -61, h - 93, 61, h - 52, '#b84226', 1.8);
    }
    c.restore();
    for (const i of [-1, 1]) {
      oval(c, 54 * i, 0, 18, 61, red, 0, ink, 6);
      oval(c, 56 * i, 0, 11, 51, ivory, 0, gold, 6);
      oval(c, 56 * i, 0, 7, 36, oak);
      oval(c, 56 * i + 6 * sin(t * 7), 37 * cos(t * 7), 2.5, 5, jade);
      ray(c, i * 57, 0, i * 91, 0, ink, 16);
      ray(c, i * 57, 0, i * 90, 0, gold, 8);
    }
  });
}
