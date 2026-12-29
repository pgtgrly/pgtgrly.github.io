/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A saddle tank engine on the exchange siding. The piston crosshead,
// the common coupling rod and the sleepers all take their position from
// the same wheel angle. A second tap applies the brake.
import { sin, cos, clip, place, line, brush, oval, wash, bloom, random } from './paintbox.js';
import {
  coal,
  slab,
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
  band,
  returnLip,
  plate,
  bolt,
  studs,
  strip,
  lamp,
  halo,
  spoke,
  joint,
  strut,
  sparker,
} from './shop.js';
const red = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#fc8b47', '#bc3321', '#76172b', '#481528', '#932529');
const emerald = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#8eb393', '#36705e', '#074852', '#171b2d', '#075259');
const pitch = 79;
const panel = 12 * pitch;
function rails(c) {
  for (let j = 0; j < 12; j++) {
    const x = j * pitch + 18;
    returnLip(c, x, 292, 43, 111, iron(c, x, 0, 41, 0));
  }
  for (const y of [317, 348]) {
    returnLip(c, -6, y, panel + 14, 31, iron(c, 0, y, 0, 30));
    band(c, -6, y + 4, panel + 14, 6, y === 317 ? orange : cold);
  }
}
function station(c) {
  plate(c, -31, -222, 61, 572, iron(c, -34, 0, 63, 0), coal, 6, 13);
  strip(c, -24, -126, 49, 173);
  plate(c, -53, -293, 106, 174, iron(c, -51, 0, 98, 0), coal, 6, 16);
  joint(c, 0, -177, 37, nickel(c, -37, 0, 75, 0));
  plate(c, -41, -276, 82, 80, coal, steel, 4, 11);
  for (let i = 0; i < 13; i++) {
    const y = -102 + i * 33;
    returnLip(c, -55, y, 51, 13, nickel(c, -60, 0, 53, 0));
  }
}
function semaphore(c) {
  plate(c, -21, -29, 218, 58, red(c, 0, -29, 0, 57), coal, 7, 9);
  band(c, 101, -25, 45, 49, arc);
  joint(c, 0, 0, 33);
  lamp(c, 165, 0, 14);
}
function bogie(c) {
  oval(c, 0, 0, 89, 89, nickel(c, -58, -60, 125, 140), 0, coal, 7);
  oval(c, 0, 0, 78, 78, red(c, -59, 0, 119, 0), 0, coal, 5);
  oval(c, 0, 0, 65, 65, coal, 0, brass, 3);
  spoke(c, 0, 0, 10, (d) => {
    brush(d, 'M-5-69H5L11-12H-11Z', red(d, -11, -25, 17, 0));
    line(d, 'M-3-59V-24', brass, 3);
  });
  joint(c, 0, 0, 27);
  bolt(c, 0, -42, 12);
  brush(c, 'M23 26L43 45Q0 83-43 45L-23 26Z', copper(c, -43, 42, 83, 0), coal, 4);
  studs(c, -21, 44, 42, 0, 2, 7);
}
function brake(c) {
  plate(c, -61, 30, 178, 111, iron(c, -52, 35, 144, 84), coal, 6, 9);
  strip(c, -43, 46, 134, 31);
  for (let j = 0; j < 3; j++) returnLip(c, -43, 83 + 13 * j, 131, 10, steel);
  for (const path of ['M-26 136V180H74L108 136', 'M-48 134L-84 207H101L119 147']) {
    line(c, path, coal, 17);
    line(c, path, brass, 8);
  }
  plate(c, -76, 126, 213, 32, red(c, 0, 130, 0, 25), coal, 5, 7);
  studs(c, -54, 141, 52, 0, 4, 7);
}
function glass(c) {
  const wall = 'M-271 42V-194H24L44 10Z';
  brush(c, wall, emerald(c, -274, -72, 317, 0), coal, 8);
  plate(c, -249, -164, 257, 149, '#282737', coal, 6, 22);
  for (let j = 0; j < 2; j++) {
    const x = -235 + j * 123;
    plate(c, x, -150, 97, 119, wash(c, 0, -150, 0, 119, '#fff690', '#ffc24d', '#ff681f'), coal, 6, 14);
    brush(c, `M${x + 8}-60l48-85h21l-46 88Z`, '#fffcb272');
    returnLip(c, x - 6, -37, 115, 17, copper(c, 0, -36, 0, 14));
  }
  brush(c, 'M-313-168Q-299-232-147-236H12Q61-227 53-181Z', red(c, 0, -241, 0, 71), coal, 8);
  line(c, 'M-299-170L52-177', brass, 6);
  studs(c, -246, -191, 50, 0, 6, 8);
  for (const x of [-255, -32]) returnLip(c, x, 0, 12, 103, nickel(c, x, 0, 12, 0));
  plate(c, -234, 16, 186, 72, red(c, -236, 5, 187, 69), coal, 5, 16);
  line(c, 'M-207 29H-70V76H-206Z', brass, 4);
  strip(c, -184, 45, 82, 19);
}
function engineer(c) {
  brush(c, 'M-33 17L-38-6L-23-13L-19-22L-25-49L-8-73L14-66L21-49L27-36L19-35L15-21L8-16L19-7L25 12Z', coal);
  brush(c, 'M-32-53Q4-64 29-57L17-64Q-5-93-33-64Z', coal);
  line(c, 'M-23-9L-2 13M0-11L17 11', orange, 5);
}
function stack(c) {
  brush(c, 'M-59 27L-46-7L-37-105L-63-162H61L38-105L43-5L69 27Z', iron(c, -61, 0, 122, 0), coal, 8);
  plate(c, -69, -174, 138, 31, copper(c, -67, 0, 133, 0), coal, 5, 9);
  returnLip(c, -40, -82, 82, 21, copper(c, -38, 0, 73, 0));
  studs(c, -30, -159, 60, 0, 2, 9);
  returnLip(c, -61, 3, 126, 28, copper(c, -64, 0, 129, 0));
}
function steamPipe(c) {
  for (const x of [86, 186]) {
    plate(c, x - 47, -155, 94, 131, copper(c, x - 51, -114, 101, 0), coal, 6, 34);
    plate(c, x - 41, -167, 82, 31, iron(c, 0, -167, 0, 31), coal, 6, 9);
    returnLip(c, x - 49, -121, 98, 18, iron(c, 0, -121, 0, 18));
  }
  plate(c, -12, -95, 388, 208, red(c, 0, -97, 0, 216), coal, 9, 44);
  returnLip(c, 18, -73, 321, 15, brass);
  band(c, 17, 62, 328, 5, brass);
  for (const x of [62, 250]) plate(c, x, -94, 26, 201, copper(c, x, 0, 31, 0), coal, 4, 7);
  plate(c, 297, -83, 153, 185, iron(c, 0, -81, 0, 182), coal, 7, 29);
  for (let i = 0; i < 5; i++) returnLip(c, 342, -46 + i * 23, 72, 13, coal);
  plate(c, 398, -93, 53, 194, copper(c, 396, 0, 56, 0), coal, 7, 17);
  studs(c, 420, -54, 0, 37, 4, 10);
  plate(c, 96, -37, 140, 78, slab, brass, 4, 17);
  strip(c, 111, -21, 111, 46);
  place(c, 323, -103, 0, 1, () => stack(c));
  lamp(c, 461, -25, 33, brass);
  lamp(c, 456, 69, 18, orange);
}
function tender(c) {
  plate(c, -553, -25, 252, 162, red(c, 0, -25, 0, 157), coal, 6, 13);
  plate(c, -574, 97, 312, 64, iron(c, -551, 104, 306, 55), coal, 8, 13);
  strip(c, -539, 111, 230, 32);
  for (let j = 0; j < 4; j++) {
    const y = -78 + 35 * j;
    plate(c, -517, y, 188, 34, wash(c, 0, y, 0, y + 32, flame, flame, orange, '#c43219'), coals, 3, 5);
  }
  for (const x of [-541, -436, -341]) {
    plate(c, x - 19, -62, 42, 153, iron(c, x - 19, 0, 37, 0), coal, 5, 8);
    studs(c, x, -42, 0, 106, 2, 11);
  }
  returnLip(c, -557, 73, 256, 19, copper(c, 0, 71, 0, 18));
  halo(c, -441, -42, 147, '#ff491f63');
}
function engine(c) {
  tender(c);
  glass(c);
  steamPipe(c);
  plate(c, -293, 92, 831, 91, iron(c, 0, 88, 0, 92), coal, 8, 17);
  plate(c, -278, 101, 791, 45, red(c, 0, 102, 0, 36), coal, 5, 11);
  studs(c, -244, 121, 48, 0, 16, 9);
  returnLip(c, -228, 154, 677, 18, nickel(c, 0, 152, 0, 24));
  place(c, 422, 94, 0, 0.96, () => brake(c));
  for (const x of [-239, 21, 289]) {
    const p = `M${x} 108q0-68 55-68h69q62 0 62 67`;
    line(c, p, coal, 30);
    line(c, p, copper(c, 0, 43, 0, 71), 15);
  }
  line(c, 'M-293 33H-254M-292 66H-251M-295 95H-252', steel, 11);
}
function cylinders(c) {
  plate(c, -77, -31, 155, 62, iron(c, 0, -31, 0, 62), coal, 7, 13);
  for (const j of [-1, 1]) {
    plate(c, j * 52 - 7, -36, 16, 72, copper(c, 0, -33, 0, 61), coal, 3, 4);
  }
  studs(c, -31, -2, 31, 0, 3, 8);
}
function plume(stock, low) {
  const r = random(860);
  const body = stock(173, 173, (c) => {
    for (let j = 0; j < 9; j++) {
      const x = r() * 47 - 28,
        y = r() * 53 - 26;
      const radius = r() * 34 + 18;
      oval(c, x, y, radius, radius * 0.77, bloom(c, x, y, radius, '#ffe1b5bf', '#f39d816c', '#87295600'));
    }
  });
  const puff = Array.from({ length: low ? 8 : 17 }, () => [r(), 0.51 + r() * 0.8]);
  return (c, t, speed) => {
    c.save();
    for (const [u, d] of puff) {
      const a = (u + t * 0.28 + speed * 0.03) % 1;
      c.globalAlpha = (1 - a ** 2) * 0.71;
      body(
        c,
        300 - a * (533 + speed * 336),
        -278 - 109 * sin(a * 2.75) - 20 * d,
        a * 3,
        d * (0.39 + a * 1.64),
      );
    }
    c.restore();
  };
}
export function train(stock, low) {
  const bed = stock(panel + 8, 126, rails, 4, -285);
  const post = stock(129, 683, station, 64, 322);
  const arm = stock(245, 91, semaphore, 42, 46);
  const tender = stock(1170, 615, engine, 592, 300);
  const man = stock(89, 112, engineer, 45, 91);
  const disc = stock(194, 194, bogie);
  // All three driving wheels turn in phase. Their coupling rod moves
  // on one circle without turning, so its pins can be engraved just once.
  const rod = stock(
    454,
    58,
    (c) => {
      strut(c, 0, 0, 402, 0, 13);
      for (let i = 0; i < 3; i++) joint(c, 201 * i, 0, 19);
    },
    26,
    29,
  );
  const cylinder = stock(186, 98, cylinders);
  const cloud = plume(stock, low);
  const sparks = sparker(low, 991, 29);
  let roll = 0,
    start = 0,
    speed = 0,
    first = 0,
    prior = 0;
  return (c, t, age, count, calm, _app, _direction, span = 2050) => {
    const active = count % 2 === 1;
    if (prior !== count) {
      start = roll;
      first = speed;
      prior = count;
    }
    if (calm) {
      roll = active ? 3.1 : 0;
      speed = active ? 1 : 0;
    } else if (count) {
      // Integrate the speed ramp. The brake can be applied at any point
      // while accelerating, including halfway between two sleepers.
      const ramp = 0.65;
      const elapsed = Math.min(age, (active ? 1 - first : first) * ramp);
      speed = clip(first + (active ? elapsed : -elapsed) / ramp);
      roll = start + ((first + speed) * elapsed * 0.5 + speed * (age - elapsed)) * 8.73;
    }
    // The track continues into each margin as the engine gathers speed.
    c.save();
    c.transform(1, -0.027, 0, 1, 0, -10);
    const track = roll * 89 * 0.954;
    const extent = Math.min(span, 16000);
    for (let x = -Math.ceil(extent / panel) * panel - (track % pitch); x < extent; x += panel) bed(c, x);
    post(c, -521, 0);
    arm(c, -521, -177, -speed * 0.9);
    lamp(c, -521, -236, 31, speed > 0.54 ? '#63ed91' : orange);
    halo(c, -521, -235, 87, speed > 0.54 ? '#33ffa67c' : '#ff6a1c81');
    place(c, -45 + speed * 67, 2 * sin(t * 5), 0, 0.954, () => {
      cloud(c, t, speed);
      const y = 241;
      for (let j = 0; j < 3; j++) disc(c, -163 + j * 201, y, roll);
      for (let j = 0; j < 2; j++) disc(c, -487 + j * 142, 265, roll / 0.72, 0.72);
      tender(c);
      const x = -163 + 42 * sin(roll),
        Y = y - 42 * cos(roll);
      const s = x + 402 + Math.sqrt(119 ** 2 - (y - Y) ** 2);
      strut(c, x + 402, Y, s, y, 14);
      rod(c, x, Y);
      cylinder(c, 409, y);
      place(c, -70, -58, 0, 1, () => man(c));
      brush(c, 'M483-39L913-123V98L482-13Z', wash(c, 479, 0, 795, 0, '#ffdf8394', '#ffffd300'));
      halo(c, 461, -25, 117, '#ffcd4d9e');
      if (speed > 0.37) sparks(c, -304, 302, t, (1 - speed * 0.4) * 0.7, 122);
    });
    c.restore();
  };
}
