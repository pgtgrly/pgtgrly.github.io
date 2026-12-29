/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Heat shields up. One machinist minds a tong, the other one a valve.
// A little penguin comes to help only when his own billet is on the line.
import { sin, cos, clip, brush, line, oval, wash, bloom, place } from './paintbox.js';
import {
  coal,
  steel,
  cold,
  arc,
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
  studs,
  strip,
  lamp,
  joint,
} from './shop.js';
const lathe = (c) => wash(c, -62, -72, 61, 85, '#6ec6b7', '#28767f', '#193446', '#0d252d', '#2b6d71');
const ember = (c) => bloom(c, -34, -64, 218, '#ffe495', '#ffaf29', '#f65b0c', '#9d3115', '#fd7334');
const tin = (c) => wash(c, -78, -64, 111, 27, '#eff3d8', '#fffcee', '#d6d3af', '#f7eeca', '#998574');
function segmented(c, shape, w, ink) {
  line(c, shape, coal, w + 7);
  line(c, shape, ink, w);
  line(c, shape, '#fffdda9e', w * 0.27);
}
function hat(c) {
  brush(
    c,
    'M-122 0Q-119-105 0-109Q106-106 119-2L135 13L128 35H-136L-144 14Z',
    brasswork(c, -111, 0, 221, 0),
    coal,
    7,
  );
  line(c, 'M-106-19Q-94-76-35-82', flame, 6);
  brush(c, 'M-18-115L18-114L25 4H-25Z', nickel(c, -20, 0, 48, 0), coal, 5);
  plate(c, -146, 0, 289, 33, copper(c, -128, 0, 277, 0), coal, 6, 6);
  plate(c, -36, -43, 72, 70, iron(c, -29, -12, 65, 0), coal, 6, 12);
  lamp(c, 0, -7, 21, brass);
  studs(c, -91, 14, 183, 0, 2, 9);
}
function android(c) {
  segmented(c, 'M-80-94L-133-142L-111-205', 9, wash(c, -130, 0, -95, 0, steel, arc, brass));
  joint(c, -114, -208, 20, copper(c, -132, 0, 38, 0));
  lamp(c, -114, -209, 8, orange);
  for (const x of [-133, 133]) {
    plate(c, x - 18, -48, 36, 92, iron(c, x - 18, 0, 36, 0), coal, 7, 11);
    joint(c, x, -6, 22, copper(c, x - 19, 0, 38, 0));
  }
  const head = 'M-132 33Q-146-117-13-126Q120-137 134-23Q154 118 22 127Q-122 138-132 33Z';
  brush(c, head, ember(c), coal, 8);
  line(c, 'M-124-27Q-115-91-43-98M89 92Q42 126-38 109', flame, 5);
  brush(
    c,
    'M-108 21Q-111-61-59-65L86-67Q130-64 115 20Q110 77 82 77H-50Q-101 76-108 21Z',
    wash(c, -97, -71, 83, 75, '#196978', '#102936', '#0a1d2a', '#204654'),
    coal,
    7,
  );
  line(c, 'M-93-10Q-93-58-32-53M92-43Q112 2 95 33', cold, 6);
  band(c, -13, 90, 67, 9, coal);
  for (const j of [-1, 1]) studs(c, 16 + 51 * j, 89, 10 * j, -4, 3, 4);
  place(c, 9, -83, 0.044, 0.91, () => hat(c));
}
function iris(c, x, y, w, h) {
  oval(c, x, y, w + 0.8, h + 2, '#16515a');
  oval(c, x, y, w, h, '#fff6cf');
  oval(c, x - w * 0.25, y - h * 0.25, w * 0.62, h * 0.5, arc);
}
function hound(c) {
  brush(
    c,
    'M-107-18Q-112-112-5-119Q109-118 123-20Q132 72 55 86Q-13 107-79 80Q-127 67-107-18Z',
    tin(c),
    coal,
    8,
  );
  brush(c, 'M-85-59Q30-81 53-54Q76-29 52 17Q27 49-84 29Q-117-20-85-59Z', lathe(c), coal, 6);
  line(c, 'M-78-39Q-67-55-18-53', arc, 5);
  brush(c, 'M-129 26Q-107 10-74 19L6 30Q31 52 11 83Q-12 106-44 98L-109 83Q-137 76-129 26Z', tin(c), coal, 6);
  brush(c, 'M-141 24Q-118 2-91 22Q-69 48-109 57Q-138 57-141 24Z', lathe(c), coal, 5);
  oval(c, -119, 26, 13, 5, arc, -0.11);
  line(c, 'M-109 58Q-99 78-83 68Q-63 84-43 61', coal, 4);
  for (const [x, y] of [
    [-62, 39],
    [-47, 49],
    [-28, 44],
  ])
    oval(c, x, y, 4, 4, '#85675a');
  place(c, 2, -89, 0.031, 0.87, () => hat(c));
}
function ear(c) {
  brush(c, 'M-28 4Q-20-34 19-24Q75-14 83 61Q93 131 42 141Q-33 142-28 4Z', lathe(c), coal, 7);
  line(c, 'M-6-1Q25-22 52 28', cold, 5);
  joint(c, -1, 1, 24, nickel(c, -19, 0, 40, 0));
  line(c, 'M16 93Q42 130 69 90', brass, 5);
}
function body(c, dog) {
  const overalls = dog ? lathe(c) : iron(c, -99, 0, 191, 10);
  brush(c, 'M-49-53Q-96-32-86 54L-68 110H72L93 42Q108-54 55-53Z', overalls, coal, 8);
  plate(c, -65, -64, 134, 51, dog ? ember(c) : steel, coal, 6, 14);
  if (dog) {
    joint(c, -42, -19, 31, copper(c, -60, 0, 45, 0));
  } else {
    plate(c, -42, 7, 96, 52, coal, steel, 5, 12);
    strip(c, -29, 13, 73, 33);
  }
  studs(c, -44, 86, 47, 0, 3, 9);
}
function gauntlet(c) {
  plate(c, -40, -35, 78, 78, copper(c, -39, 0, 77, 0), coal, 6, 11);
  returnLip(c, -47, 0, 91, 33, nickel(c, -44, 0, 83, 0));
  for (let i = 0; i < 3; i++)
    plate(c, -49 + i * 32, -32, 35, 47, iron(c, -45 + i * 32, -21, 32, 0), coal, 5, 10);
}
function penguin(c) {
  brush(c, 'M-58 42Q-67-53 0-52Q63-55 60 39Q55 87 0 85Q-47 88-58 42Z', lathe(c), coal, 6);
  brush(c, 'M-49 32Q-44-25-3-5Q40-34 48 27Q58 78 0 75Q-57 77-49 32Z', tin(c), coal, 4);
  oval(c, -21, 18, 7, 13, coal);
  oval(c, 20, 18, 7, 13, coal);
  brush(c, 'M-17 28H18L0 45Z', brass, coals, 3);
  place(c, 0, -23, 0.07, 0.47, () => hat(c));
  for (const x of [-33, 33]) oval(c, x, 81, 22, 12, brass, 0, coal, 4);
}
function wire(c) {
  segmented(c, 'M-22 38L26 4L12-49L59-98L80-84', 9, copper(c, -32, 0, 112, 0));
  joint(c, 83, -84, 14);
}
function tongs(c, x, y, flank) {
  const angle = Math.atan2(y, x),
    w = Math.hypot(x, y);
  place(c, 0, 0, angle, 1, () => {
    c.scale(w / 207, 1);
    for (const j of [-1, 1]) {
      c.save();
      c.scale(1, j);
      segmented(c, 'M-36-26L136 0L165 32H207', 12, steel);
      c.restore();
    }
    joint(c, 139, 0, 20);
  });
  flank(c);
}
export function crew(stock) {
  const lead = stock(354, 385, android, 178, 243);
  const puppy = stock(322, 331, hound, 155, 215);
  const flap = stock(153, 209, ear, 51, 44);
  const tail = stock(148, 198, wire, 46, 122);
  const boy = stock(189, 189, penguin, 94, 95);
  const apron = stock(226, 206, (c) => body(c, false), 110, 85);
  const dog = stock(226, 206, (c) => body(c, true), 110, 85);
  const hand = stock(127, 116, gauntlet);
  return (c, t, k, guest, jerk) => {
    const wave = sin(t * 2.73),
      look = 0.4 + 0.6 * sin(0.79 * t);
    const blink = 1 - 0.94 * clip((sin(t * 1.9) - 0.982) / 0.018);
    const x = -403,
      y = -158 + 13 * k - 9 * jerk;
    tail(c, 503, 3, cos(4 * t) * 0.23 + 0.32 * k, 0.89);
    apron(c, x, -11, 0.07);
    dog(c, 422, -17, -0.07);
    place(c, x, y, 0.07 + 0.098 * wave + 0.226 * k, 1, () => {
      lead(c);
      iris(c, -22 + 8 * look, 9, 19, 39 * blink);
      iris(c, 57 + 9 * look, 9, 19, 39 * blink);
    });
    place(c, 406, y - 0.7 * wave * 15, -0.11 + k * -0.17, 0.98, () => {
      puppy(c);
      flap(c, 73, -47, wave * 0.17 - k * 0.21, 0.96);
      const open = 1 - 0.84 * clip((sin(2.77 * t) - 0.944) / 0.056);
      iris(c, -66 + 4 * look, -13, 11, 21 * open);
      iris(c, 7 + 5 * look, -13, 11, 21 * open);
    });
    hand(c, -502, 35, 0.1 + 0.06 * wave);
    hand(c, 514, 41, -0.23 + 0.11 * wave);
    for (const side of [-1, 1]) {
      const x0 = 342 * side;
      place(c, x0, -14, 0, 1, () => {
        tongs(c, -side * 163, -61 + 63 * k, () => hand(c, 0, 0, side * 0.23));
      });
    }
    if (guest === 'fizz') boy(c, 227, -299 + wave * 7 + 18 * k, 0.11 + 0.14 * wave, 0.86);
  };
}
