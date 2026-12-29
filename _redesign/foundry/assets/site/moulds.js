/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pattern shop's indexing table. Each tooth advances the small
// pinion, and a rack climbs one pitch for every job hung over the rail.
import { sin, cos, PI, TAU, ease, place, line, brush, oval, wash } from './paintbox.js';
import {
  coal,
  slab,
  steel,
  cold,
  brass,
  orange,
  coals,
  flame,
  nickel,
  copper,
  iron,
  brasswork,
  returnLip,
  plate,
  bolt,
  studs,
  strip,
  lamp,
  halo,
  grime,
  spoke,
  teeth,
  joint,
  strut,
  sparker,
} from './shop.js';
const N = 50,
  P = 11,
  radius = 398;
const roots = 5; // Five wooden patterns around a table. They turn clockwise.
function paper(c, x, y, w, h) {
  plate(c, x + 4, y + 5, w, h, coal, coal, 3, 7);
  plate(c, x, y, w, h, wash(c, x, y, x + w, y + h, '#fff0c3', '#ffc960', '#ff9545'), coals, 3, 7);
}
function pointer(c) {
  place(c, 0, -404, 0, 1, () => {
    plate(c, -125, -54, 250, 64, iron(c, 0, -54, 0, 63), coal, 9, 13);
    strip(c, -74, -40, 148, 31);
    studs(c, -99, -20, 198, 0, 2, 17);
    brush(c, 'M-40-2H40L21 49L0 81L-21 49Z', copper(c, -41, 0, 84, 0), coal, 6);
    lamp(c, 0, 25, 13);
  });
}
function mark(c, n) {
  const ironwash = copper(c, -69, -77, 115, 146);
  const mellow = brasswork(c, -57, -66, 119, 133);
  const ring = (x, y, r, ink) => oval(c, x, y, r, r, ink, 0, coal, 5);
  switch (n) {
    case 0:
      // A box wrench.
      brush(
        c,
        'M-74-30L-46-59L-35-27L-5-18L17-41L9-72Q46-61 44-29Q44-5 24 5L70 58L45 81L-3 18Q-62 24-74-30Z',
        mellow,
        coal,
        7,
      );
      line(c, 'M7 5L51 56M-53-28Q-35 5-4 1', flame, 7);
      ring(54, 60, 8, coals);
      break;
    case 1:
      // A return spring.
      for (let j = 0; j < 5; j++) {
        const y = -68 + 27 * j;
        const p = `M-39 ${y}Q49 ${y + 2} 51 ${y + 15}Q53 ${y + 22}-41 ${y + 31}`;
        line(c, p, coal, 20);
        line(c, p, mellow, 12);
        line(c, p, flame, 3);
      }
      break;
    case 2:
      // A con rod.
      brush(c, 'M-73-14L-14-76H46L-41 30L-9 75H-72Z', ironwash, coal, 6);
      ring(30, -38, 47, mellow);
      ring(30, -38, 22, slab);
      ring(-24, 37, 34, mellow);
      ring(-24, 37, 13, slab);
      line(c, 'M-38 1L-2-32', flame, 6);
      break;
    case 3:
      // A six-spoke wheel.
      ring(0, 0, 75, ironwash);
      ring(0, 0, 58, coal);
      spoke(c, 0, 0, 6, (d) => {
        brush(d, 'M-8-61L-14-12H14L8-61Z', mellow);
        line(d, 'M-5-21V-55', flame, 3);
      });
      ring(0, 0, 26, mellow);
      ring(0, 0, 11, coals);
      break;
    default:
      // A rivet and a threaded bolt.
      for (const shift of [-1, 1]) {
        place(c, shift * 31, 0, -0.22, 1, () => {
          plate(c, -18, -37, 36, 104, mellow, coal, 5, 6);
          if (shift === 1) for (let j = 0; j < 5; j++) line(c, `M-17 ${j * 16 - 13}l34-9`, coals, 5);
          plate(c, -32, -64, 64, 35, mellow, coal, 6, 11);
          line(c, 'M-20-55H20M-11-23V55', flame, 3);
        });
      }
  }
}
function box(c, n) {
  plate(c, -114, -108, 228, 216, iron(c, -62, -93, 148, 197), coal, 7, 18);
  plate(c, -97, -91, 194, 177, '#1c1719', steel, 4, 16);
  grime(c, -82, -83, 164, 166, 204 + n);
  halo(c, 0, 0, 104, '#ff400977');
  mark(c, n);
  for (const j of [-1, 1]) studs(c, -92, j * 90, 184, 0, 2, 10);
}
function carriage(c) {
  teeth(c, 0, 0, radius - 17, N, 32, iron(c, -412, -289, 624, 749));
  oval(c, 0, 0, 368, 368, copper(c, -231, -317, 433, 653), 0, coal, 7);
  oval(c, 0, 0, 354, 354, '#221c22', 0, flame, 3);
  oval(c, 0, 0, 344, 344, iron(c, 0, -326, 0, 643), 0, coal, 5);
  oval(c, 0, 0, 169, 169, slab, 0, coal, 7);
  spoke(c, 0, 0, roots, (d, n) => {
    brush(d, 'M-48-348Q-55-289-27-149L-48-97H48L27-149Q51-289 49-348Z', nickel(d, -37, 0, 74, 0), coal, 6);
    place(d, 0, -250, 0, 1, () => box(d, n));
    d.rotate(PI / roots);
    brush(d, 'M-26-155L-47-283L0-330L47-283L26-155Z', coal, cold, 4);
    strut(d, 0, -302, 0, -135, 12);
    joint(d, 0, -267, 31, copper(d, -23, -261, 46, 0));
    paper(d, -39, -333, 78, 48);
    d.fillStyle = coal;
    d.font = '400 38px "Black Ops One"';
    d.textAlign = 'center';
    d.fillText(String(n + 1).padStart(2, '0'), 0, -293);
    bolt(d, 0, -355, 9);
    d.rotate(-PI / roots);
  });
  joint(c, 0, 0, 113, copper(c, -104, -88, 202, 157));
  spoke(c, 0, 0, 10, (d) => bolt(d, 0, -99, 11));
}
function stand(c) {
  plate(c, -395, 374, 794, 83, nickel(c, 0, 373, 0, 78), coal, 7, 15);
  strip(c, -354, 403, 708, 33);
  for (const j of [-1, 1]) {
    c.save();
    c.scale(j, 1);
    brush(c, 'M118 109L278-311H429L408 281L481 410H191Z', iron(c, 218, -32, 196, 43), coal, 12);
    brush(c, 'M322-249H389L355 241H305Z', slab, coal, 5);
    line(c, 'M364-224V82', orange, 5);
    plate(c, 225, 357, 270, 100, iron(c, 0, 366, 0, 91), coal, 9, 15);
    studs(c, 254, 391, 68, 0, 4, 18);
    strip(c, 258, 419, 215, 19);
    plate(c, 341, -127, 127, 302, iron(c, 344, -119, 117, 0), coal, 7, 16);
    for (let i = 0; i < 9; i++) {
      const y = -92 + i * 26;
      returnLip(c, 372, y, 73, 17, j === -1 && i > 5 ? orange : coal);
    }
    bolt(c, 432, -104, 13);
    bolt(c, 432, 144, 13);
    c.restore();
  }
  plate(c, -492, 127, 985, 148, iron(c, 0, 127, 0, 153), coal, 5, 24);
  strip(c, -478, 218, 949, 28);
}
function axle(c) {
  plate(c, -55, 42, 110, 317, iron(c, -53, 0, 94, 0), coal, 8, 18);
  plate(c, -88, 56, 176, 49, nickel(c, 0, 54, 0, 49), coal, 5, 10);
  strip(c, -32, 123, 64, 191);
  joint(c, 0, 0, 79, copper(c, -77, 0, 154, 0));
  plate(c, -182, 310, 364, 128, iron(c, -113, 312, 252, 136), coal, 8, 19);
  strip(c, -159, 324, 318, 23, brass, 31);
  for (let j = -2; j <= 2; j++) lamp(c, j * 63, 391, 15, coals);
}
function idler(c) {
  teeth(c, 0, 0, (radius * P) / N - 16, P, 31, copper(c, -89, -84, 137, 188));
  joint(c, 0, 0, 60);
  spoke(c, 0, 0, 5, (d) => bolt(d, 0, -46, 8));
}
export function wheel(stock, low) {
  const base = stock(1043, 803, stand, 521, 331);
  const gear = stock(858, 858, carriage);
  const hub = stock(397, 548, axle, 198, 89);
  const small = stock(236, 236, idler);
  const top = stock(294, 174, pointer, 147, 472);
  const sparks = sparker(low, 35, 31);
  let old = 0,
    offset = 0,
    phase = 0;
  const distance = radius + (radius * P) / N;
  const theta = 0.427;
  const step = TAU / roots;
  return (c, t, age, count, calm) => {
    if (count !== old) {
      offset = phase;
      old = count;
    }
    const u = calm || age < 0 ? 1 : ease(age / 1.047);
    const goal = -count * step;
    phase = offset + (goal - offset) * u;
    const pulse = calm ? 0 : 0.014 * sin(7 * t) + 0.053 * sin(PI * u);
    const roll = phase + pulse;
    base(c);
    for (const x of [-1, 1]) {
      const contact = x > 0 ? theta : PI - theta;
      const orientation = PI + contact - (roll * N) / P + (contact * N) / P;
      small(c, x * distance * cos(theta), distance * sin(theta), orientation);
    }
    gear(c, 0, 0, roll);
    hub(c);
    top(c);
    halo(c, 0, -225, 160, '#ff6f123e');
    if (u < 1) sparks(c, 0, -334, t, sin(PI * u) * 0.85, 101);
    for (let j = 0; j < roots; j++) {
      if (j === count % roots) {
        const x = (j - 2) * 63;
        halo(c, x, 391, 56, '#ffa017b0');
        lamp(c, x, 391, 17, flame);
      }
    }
  };
}
