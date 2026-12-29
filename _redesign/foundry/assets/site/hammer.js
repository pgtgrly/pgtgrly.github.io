/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slotted yoke on the big wheel drives a rocking beam. The pins in
// the two brass slides move exactly as far as a crank radius.
import { sin, cos, PI, min, max, ease, clip, wash, place, oval, brush, line } from './paintbox.js';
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
  band,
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
const paint = (c, x, y, w) =>
  wash(c, x, y, x + w, y + 42, '#163031', '#2f5445', '#779989', '#276456', '#1a4445', '#131d25');
function pedestal(c) {
  plate(c, -504, 364, 1017, 96, iron(c, 0, 362, 0, 101), coal, 6, 12);
  returnLip(c, -492, 435, 987, 24, iron(c, 0, 439, 0, 22));
  plate(c, -419, 312, 857, 103, paint(c, -400, 301, 810), coal, 9, 23);
  grime(c, -406, 324, 825, 71, 71);
  plate(c, -399, 368, 800, 59, paint(c, -372, 297, 754), coal, 5, 9);
  studs(c, -346, 396, 58, 0, 13, 13);
  for (const x of [-448, -126, 356]) {
    plate(c, x, 356, 95, 96, iron(c, x, 387, 91, 0), coal, 5, 11);
    strip(c, x + 11, 397, 74, 36, brass, 29);
    studs(c, x + 24, 377, 47, 0, 2, 13);
  }
}
function frame(c) {
  // C-frame with two machined reference faces and an oiler.
  brush(
    c,
    'M-428 348L-352 164L-333-221Q-311-305-213-313H-62L22-216V247L70 353Z',
    paint(c, -348, -29, 395),
    coal,
    9,
  );
  line(c, 'M-403 338L-309 220M-155 181L-200 334H-264M-15 325V226M-287-197L-237-265H-90', cold, 7);
  plate(c, -147, -315, 186, 220, iron(c, -148, -194, 200, 0), coal, 7, 28);
  brush(c, 'M-246 299L-197 214H-265L-313 297Z', coal, steel, 7);
  for (let j = 0; j < 4; j++) {
    const y = 240 + j * 29;
    returnLip(c, -161, y, 126, 16, coal);
  }
  for (let j = 0; j < 2; j++) {
    line(
      c,
      'M-161 311V-79Q-156-114-109-112H147Q178-113 182-158V-202',
      j ? copper(c, -147, 4, 289, 0) : coal,
      j ? 17 : 26,
    );
  }
  plate(c, -82, -198, 370, 99, paint(c, -78, -201, 365), coal, 8, 19);
  plate(c, -41, -173, 132, 49, coal, steel, 5, 11);
  studs(c, -48, -182, 115, 0, 2, 13);
  plate(c, 42, -221, 279, 148, iron(c, 49, -191, 264, 0), coal, 6, 23);
  band(c, 99, -216, 166, 138, coal);
  studs(c, 63, -181, 231, 0, 2, 12);
  studs(c, 63, -123, 231, 0, 2, 12);
  // A return spring, and the steam line running from the accumulator.
  plate(c, 257, -180, 57, 172, copper(c, 261, -132, 48, 0), coal, 5, 5);
  band(c, 268, -135, 34, 139, iron(c, 264, -121, 47, 0));
  for (let i = 0; i < 8; i++) returnLip(c, 263, -126 + 15 * i, 44, 11, nickel(c, 261, -106, 47, 0));
  plate(c, 260, -217, 55, 70, slab, coal, 4, 11);
  line(c, 'M304-173H369Q408-172 408-214V-255', coal, 34);
  line(c, 'M304-173H369Q408-172 408-214V-255', copper(c, 320, 0, 85, 0), 19);
  plate(c, 371, -269, 77, 28, iron(c, 375, 0, 69, 0), coal, 4, 7);
  plate(c, 368, -285, 82, 18, copper(c, 375, 0, 69, 0), coal, 4, 7);
}
function flywheel(c) {
  teeth(c, 0, 0, 235, 34, 17, iron(c, 0, -243, 0, 478));
  oval(c, 0, 0, 224, 224, paint(c, -221, -12, 444), 0, coal, 8);
  oval(c, 0, 0, 204, 204, coal, 0, cold, 4);
  spoke(c, 0, 0, 10, (d, i) => {
    brush(d, 'M-17-217L-42-86L-21-47H21L42-86L17-217Z', iron(d, -31, -178, 59, 0), coal, 5);
    line(d, 'M0-194V-120', i % 2 ? brass : cold, 5);
    bolt(d, 0, -215, 10);
  });
  brush(c, 'M-51-88L-123-162Q4-243 123-162L51-88Z', copper(c, -84, -150, 127, 0), coal, 6);
  line(c, 'M-91-151Q0-193 91-151', flame, 4);
  studs(c, -41, -130, 41, 0, 3, 13);
  oval(c, 0, 0, 109, 109, slab, 0, coal, 7);
  joint(c, 0, 0, 88, copper(c, -66, 0, 148, 0));
}
function rail(c) {
  // Beams and the guides on both sides of the central rocker.
  plate(c, -246, -33, 493, 66, paint(c, -83, -17, 298), coal, 7, 17);
  returnLip(c, -201, -18, 402, 24, slab);
  studs(c, -149, -5, 75, 0, 5, 9);
  plate(c, -262, -47, 79, 97, copper(c, -258, 0, 61, 0), coal, 7, 12);
  plate(c, 182, -47, 79, 97, copper(c, 189, 0, 67, 0), coal, 7, 12);
  joint(c, -224, 0, 38);
  joint(c, 224, 0, 38);
  joint(c, 0, 0, 59, copper(c, -31, 0, 64, 0));
}
function yoke(c) {
  strut(c, 0, 0, 0, -207, 26);
  plate(c, -152, -49, 304, 98, brasswork(c, -42, -41, 0, 85), coal, 6, 21);
  plate(c, -131, -27, 262, 54, coal, coal, 2, 12);
  plate(c, -56, -229, 125, 44, nickel(c, -37, -228, 0, 44), coal, 6, 14);
  strip(c, -123, 33, 246, 13);
  studs(c, -136, -20, 272, 0, 2, 8);
  studs(c, -136, 20, 272, 0, 2, 8);
}
function head(c) {
  strut(c, 0, 0, 0, 211, 66);
  plate(c, -60, -21, 116, 60, nickel(c, 0, -25, 0, 58), coal, 7, 7);
  plate(c, -98, 155, 196, 64, iron(c, -94, 173, 183, 0), coal, 6, 7);
  plate(c, -129, 192, 258, 64, paint(c, -110, 200, 222), coal, 7, 14);
  strip(c, -112, 201, 224, 34);
  plate(c, -104, 249, 208, 39, iron(c, -105, 240, 217, 0), coal, 7, 7);
  line(c, 'M-95 284H97', orange, 5);
}
function tools(c) {
  brush(
    c,
    'M32 357Q99 301 75 248L1 209L9 165H314L468 160Q435 214 337 227L285 241Q251 311 330 337L317 364Z',
    iron(c, 42, 280, 263, 0),
    coal,
    8,
  );
  line(c, 'M86 224L108 247Q114 311 75 337H279Q231 285 264 234L334 219', cold, 5);
  line(c, 'M15 201H299L422 184', orange, 7);
  returnLip(c, 2, 168, 359, 30, wash(c, 0, 169, 0, 197, brass, orange, coals));
  plate(c, 26, 328, 299, 47, nickel(c, 0, 328, 0, 48), coal, 4, 8);
  studs(c, 61, 352, 76, 0, 4, 13);
  strip(c, 101, 242, 128, 19);
  plate(c, 97, 267, 136, 31, iron(c, 126, 268, 0, 29), coal, 4, 7);
  lamp(c, 125, 282, 8);
  lamp(c, 161, 282, 8);
  lamp(c, 198, 282, 8);
  // The smith's tongs support the stock at the horn of the anvil.
  const steelbar = nickel(c, 0, 88, 0, 67);
  for (const path of ['M323 128L391 140L506 95', 'M321 159L387 143L529 183']) {
    line(c, path, coal, 20);
    line(c, path, steelbar, 11);
  }
  joint(c, 392, 141, 18);
}
function pressure(c) {
  oval(c, 0, 0, 83, 83, nickel(c, -68, 41, 119, 0), 0, coal, 7);
  oval(c, 0, 0, 66, 66, '#fff0c0', 0, coal, 6);
  brush(c, 'M32-48Q56-42 59-12L42-9L25-32Z', orange);
  for (let i = 0; i < 23; i++) {
    const d = i % 4 === 0;
    place(c, 0, 0, -2.2 + i * 0.2, 1, () => {
      line(c, d ? 'M0-38V-57' : 'M0-49V-57', coal, d ? 6 : 3);
    });
  }
  line(c, 'M-16 32H16', coals, 4);
}
export function stamp(stock, low) {
  const main = stock(
    1082,
    848,
    (c) => {
      frame(c);
      pedestal(c);
      tools(c);
    },
    526,
    352,
  );
  const fly = stock(537, 537, flywheel);
  const slide = stock(331, 302, yoke, 166, 239);
  const rock = stock(550, 143, rail);
  const ram = stock(291, 339, head, 145, 38);
  const pin = stock(80, 80, (c) => joint(c, 0, 0, 34, copper(c, -25, 0, 50, 0)));
  const dial = stock(194, 194, pressure);
  const burst = sparker(low, 747, 98);
  let previous = 0,
    last = PI * 0.5,
    initial = last;
  return (c, t, age, count, calm) => {
    const live = age >= 0 && !calm;
    if (previous !== count) {
      initial = last;
      previous = count;
    }
    const idle = PI * 0.5 + sin(t * 0.91) * 0.34;
    let turn = idle;
    if (live && age < 1.25) {
      if (age < 0.35) {
        turn = initial + (1.5 * PI - initial) * clip(age / 0.35) ** 2.1;
      } else {
        turn = 1.5 * PI + PI * ease((age - 0.35) / 0.9) + sin(t * 0.91) * 0.34 * ease((age - 0.45) / 0.8);
      }
    } else if (calm && count % 2) turn = PI * 1.5;
    last = turn % (PI * 2);
    const offset = 106 * sin(turn);
    const strike = live && age > 0.35 ? Math.exp(-6.91 * (age - 0.35)) : 0;
    const flat = calm
      ? count % 2
        ? 1
        : 0
      : live
        ? ease((age - 0.31) / 0.04) * (1 - ease((age - 0.86) / 0.39))
        : 0;
    c.save();
    if (strike > 0.01) c.translate(0, 6 * strike * sin((age - 0.35) * 88));
    main(c);
    fly(c, -266, -58, turn + PI * 0.5);
    slide(c, -266, -58 + offset);
    pin(c, -266 + 106 * cos(turn), -58 + offset);
    const neck = -265 - offset;
    ram(c, 182, neck);
    rock(c, -42, -265, -Math.asin(offset / 224));
    dial(c, 407, -294);
    place(c, 407, -294, -0.97 - offset * 0.008 + strike * 0.33, 1, () => {
      line(c, 'M0 18V-49', coals, 7);
      oval(c, 0, 0, 12, 12, coal);
    });
    const grow = min(1 - flat, max(0, (-neck - 159) / 12));
    const left = 35 - 19 * flat;
    const top = 128 - grow * 13;
    halo(c, 173, 143, 142 + 52 * strike, '#ff64127f');
    plate(
      c,
      left,
      top,
      326 - left,
      167 - top,
      wash(c, 0, top, 0, 168, orange, flame, '#ffb411', orange),
      coals,
      3,
      6,
    );
    band(c, left + 16, top + 9, 288, 4, '#fff989');
    if (strike > 0.009 || flat > 0.85) {
      halo(c, 184, 139, 169, '#ff6d1252');
      burst(c, 193, 137, t, max(strike, 0.17) * 1.16, 293);
    }
    c.restore();
  };
}
