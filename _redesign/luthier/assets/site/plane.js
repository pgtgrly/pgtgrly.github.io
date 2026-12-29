/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass shoulder plane, hornbeam tote, ruler and a clock gauge.
// The bed of the iron slopes down through the mouth in the sole. The
// shaving which comes through it is a ribbon of constant width.
import {
  PI,
  TAU,
  sin,
  cos,
  mix,
  ease,
  clip,
  random,
  place,
  line,
  brush,
  oval,
  wash,
  spray,
} from './paintbox.js';
import {
  wood,
  ray,
  reed,
  beads,
  fill,
  screw,
  bright,
  black,
  pearl,
  metal,
  ink,
  bark,
  ebony,
  wine,
  flax,
  milk,
  silk,
  gold,
} from './tonewood.js';
import { circles, motif } from './marquetry.js';

function beam(c) {
  const light = 'M-609 146H486L588 245H-533Z';
  const side = 'M-609 146L-533 245V427L-609 346Z';
  const front = 'M-533 245H588V427H-533Z';
  for (const [shape, x, w, y, h, kind] of [
    [side, -617, 149, 131, 301, 'rose'],
    [front, -557, 1161, 230, 210, 'maple'],
    [light, -623, 1212, 138, 129, 'spruce'],
  ]) {
    wood(c, shape, x, y, w, h, kind, 0.9);
    line(c, shape, ink, 6);
  }
  line(c, 'M-525 251H581V379', milk, 4.5);
  line(c, 'M-602 152H490L562 221', flax, 6.3);
  for (let j = 0; j < 26; j++) {
    const x = -612 + j * 3.1;
    line(c, `M${x} ${149 + j * 3.2}q${j * 1.7} ${33 + j} 0 174`, '#61242174', 2.2);
  }
  line(c, 'M-588 189H524M-582 201H543', '#b56b316f', 2.4);
  fill(c, -543, 421, 1134, 7, bark);
}
function rule(c) {
  const brass = 'M-402-39H422V58H-410L-439 31V-12Z';
  place(c, 0, 6, 0, 1, () => brush(c, brass, '#490f05ab', ink, 6));
  brush(
    c,
    brass,
    wash(c, -9, -39, 12, 57, '#7b351e', '#ffd262', '#ffffb9', '#f7c264', '#b87539', '#ebbb70'),
    ebony,
    6,
  );
  line(c, 'M-404-31H417M-411 46H417', milk, 3.1);
  screw(c, -397, 8, 19);
  screw(c, 378, 8, 19);
  for (let j = 0; j < 101; j++) {
    const x = -348 + j * 6.78;
    const h = j % 10 === 0 ? 45 : j % 5 === 0 ? 32 : 17;
    fill(c, x, -38, j % 5 === 0 ? 3.6 : 2.1, h, bark);
    if (j % 10 === 0) {
      c.font = '700 36px Martel';
      c.fillStyle = bark;
      c.fillText(j / 10, x - 7, 41);
    }
  }
}
function dial(c) {
  place(c, 0, 16, 0, 1, () => {
    reed(c, 0, 0, 124, '#261014ae');
    brush(c, 'M-148-46H-45L124 61Q159 78 169 119H-128L-169 98Z', black(c, -122, 0, 251, 49), ink, 6);
  });
  reed(c, 0, 0, 117, black(c, -99, -68, 171, 151));
  circles(c, 0, 0, 114, [
    [3, milk],
    [8, ebony],
    [14, metal(c, -77, -41, 128, 133)],
    [4, bark],
    [1, flax],
    [3, ink],
  ]);
  reed(c, 0, 0, 79, pearl(c, -65, -66, 111, 114));
  c.save();
  for (let j = 0; j < 40; j++) {
    fill(c, -1, -78, j % 5 ? 2.5 : 5, j % 5 ? 12 : 23, ink);
    c.rotate(TAU / 40);
  }
  c.restore();
  line(c, 'M0 0L-47-34', ebony, 7);
  reed(c, 0, 0, 12, metal(c, -9, -10, 24, 23));
  ray(c, 9, 1, 48, 122, -0.52, 0.69);
}
function table(c) {
  c.save();
  c.translate(0, 13);
  brush(c, 'M-603 207L-512 436H592L560 222Z', '#100a0f90', ebony, 11);
  c.restore();
  beam(c);
  place(c, -22, 329, 0.008, 1, () => rule(c));
  place(c, -444, 298, -0.28, 0.97, () => dial(c));
  const hold = 'M428 206H541V381Q544 414 502 413H429L408 332Z';
  wood(c, hold, 404, 206, 147, 211, 'rose', 0.5);
  line(c, hold, ink, 7);
  brush(c, 'M427 209L403 174H490L541 209Z', metal(c, 411, 177, 136, 23), ink, 4);
  screw(c, 475, 313, 34);
  beads(c, 438, 380, 29, 3, 5, milk);
  beads(c, 432, 238, 30, 3, 5, gold);
  const r = random(8823);
  spray(c, r, 610, -551, 145, 1057, 80, '#a0472891', 2);
  ray(c, 305, 301, 97, 201, 0.08, 0.61);
}
function horn(c) {
  // An open grip cut in one piece from the cheek of a plank.
  const loop =
    'M-322 132Q-354 113-312 76C-285 48-289-66-335-100C-376-140-332-178-278-164C-224-153-208-164-182-164Q-133-166-141-118Q-142-95-174-88C-200-57-204 19-174 34Q-136 54-116 100L-137 136Z';
  place(c, -19, -22, 0, 1, () => {
    brush(c, loop, black(c, -228, -186, 43, 319), ink, 6);
    line(c, 'M-335-100Q-377-145-331-161M-228-163Q-196-171-161-160', flax, 6);
  });
  wood(c, loop, -362, -178, 252, 318, 'rose', 0.69);
  line(c, loop, ebony, 8);
  line(c, loop, '#ad5931', 3);
  line(c, 'M-314 77C-268 16-283-80-324-103Q-341-120-332-132', '#fed28e96', 7);
  line(c, 'M-327 86C-264 49-284-58-310-91Q-332-114-298-124Q-269-129-218-121', '#fe97487d', 7);
  line(c, 'M-183 48Q-228 8-193-74', '#fff3c96d', 4);
  const collar = 'M-289-163Q-288-138-265-126L-216-122Q-246-139-245-160Z';
  brush(c, collar, metal(c, -282, -153, 53, 43), bark, 4);
  screw(c, -237, 37, 16);
}
function fore(c) {
  brush(c, 'M-57 153L-37 85H40L72 149Z', metal(c, -39, 85, 65, 0), bark, 5);
  const top = 'M-36 87Q-49 62-64 27C-89-43 12-102 57-31Q89 11 48 69L41 91Z';
  wood(c, top, -83, -65, 160, 159, 'nut');
  line(c, top, ink, 6);
  brush(c, 'M-58 26Q-56-39-4-46Q-39-38-45 20Q-50 44-58 26Z', '#ffefa493');
  line(c, 'M0-42Q39-39 52-14', '#ed945aa1', 3.3);
  oval(c, -4, -45, 37, 14, metal(c, -34, -51, 61, 16), -0.11, wine, 3.4);
  oval(c, -11, -47, 19, 8, ebony, -0.11, milk, 2.3);
  line(c, 'M-48 86Q4 99 42 87', gold, 11);
  line(c, 'M-47 83Q-9 95 34 86', milk, 3.7);
}
function iron(c) {
  const back = 'M-61 92L-201-110L-161-158L44 106Z';
  const bent = 'M-175-215L-123-254L82 107L36 137Z';
  const edge = 'M-123-254L-112-249L94 110L72 139L54 110Z';
  brush(c, back, black(c, -148, -99, 111, 34), ink, 4);
  brush(c, bent, bright(c, -148, -142, 92, 186), ink, 6);
  line(c, 'M-138-196L36 106', ebony, 12);
  line(c, 'M-122-242L62 97', silk, 4);
  brush(c, edge, bright(c, -149, -116, 120, 66), bark, 5);
  // Lever cap, adjusting nut and the little brass thumbscrew.
  const cap = 'M-46 53L-116-84Q-132-129-93-151L-44-159L76 50Z';
  wood(c, cap, -138, -165, 222, 242, 'ebony', 0.36);
  line(c, cap, ink, 8);
  line(c, 'M-43 42L-113-91Q-119-122-89-136L-53-145', metal(c, -98, -133, 166, 172), 6);
  brush(c, 'M-107-105L-60-143Q-33-155-25-122L32 8L-22 46Z', metal(c, -74, -139, 86, 172), wine, 5);
  oval(c, -50, -65, 36, 30, metal(c, -76, -74, 45, 23), -0.21, bark, 3);
  screw(c, -49, -69, 22);
  place(c, -73, -169, -0.58, 1, () => {
    fill(c, -11, -46, 23, 73, bright(c, -9, 0, 19, 0));
    fill(c, -42, -49, 83, 26, ink);
    fill(c, -39, -46, 78, 23, metal(c, -39, 0, 79, 1));
    for (let j = 0; j < 9; j++) fill(c, -34 + 8 * j, -42, 3, 21, '#81402191');
    oval(c, 0, -46, 39, 15, metal(c, -22, -57, 34, 10), 0, ebony, 6);
    screw(c, 0, -47, 11);
  });
}
function plane(c) {
  const bed = 'M-402 63H286L352 114L303 175H-375Z';
  const cheek =
    'M-359 117L-296 100Q-228 120-181 41C-112-95-71-35-4 31Q42 128 122 76C183 38 192 91 241 82Q318 84 363 129V181H-359Z';
  const lip = 'M-358 173H364V211H-358Z';
  brush(c, bed, black(c, -331, 63, 420, 30), ink, 7);
  place(c, -16, -31, 0, 1, () => {
    brush(c, cheek, metal(c, -305, 28, 592, 63), ebony, 8);
  });
  horn(c);
  iron(c);
  place(c, 249, -15, 0, 1, () => fore(c));
  brush(c, 'M-404 84L-353 132V210L-404 167Z', metal(c, -396, 115, 43, 19), bark, 8);
  brush(c, cheek, metal(c, -354, 49, 638, 252), ebony, 7);
  line(c, cheek, flax, 2.4);
  line(
    c,
    'M-345 131L-293 116Q-194 129-162 41Q-120-46-63-3L-8 57Q44 141 128 92Q180 68 223 100L263 101',
    bark,
    4.2,
  );
  line(c, 'M-351 158H355', wine, 6);
  line(c, 'M-350 154H354', milk, 4);
  brush(c, lip, bright(c, -302, 170, 664, 74), ebony, 7);
  line(c, 'M-353 184H361', silk, 4.4);
  line(c, 'M-350 203H360', '#636677', 3.4);
  for (const x of [-318, -231, 193, 304]) screw(c, x, 134, 14);
  place(c, -103, 56, -0.5, 0.48, () => {
    motif(c, 3, 58, 0.92);
  });
  oval(c, -114, 50, 52, 49, black(c, -134, 21, 52, 59), -0.44, bark, 5);
  circles(c, -114, 50, 46, [
    [7, metal(c, -144, 11, 60, 67)],
    [3, wine],
    [2, flax],
    [4, ebony],
  ]);
  screw(c, -115, 48, 30);
  ray(c, 269, 134, 83, 112, 0.22, 0.74);
}
// Cut a flattened spiral in depth. The near edge of the paper is always
// 44 units nearer the viewer. A highlight travels along each turn.
function curve(steps) {
  const ring = [];
  for (let n = 0; n <= steps; n++) {
    const p = n / steps;
    const a = p * PI * 3.65 + 0.45,
      r = 135 - 99 * p;
    const x = 199 - r * cos(a),
      y = -126 - r * sin(a);
    ring.push([x, y]);
  }
  const root = ring[0];
  for (let j = 16; j > 0; j--) {
    const f = j / 16;
    ring.unshift([root[0] + 47 * f * f - 48 * f, root[1] + (101 - root[1]) * f]);
  }
  return ring;
}
function shaving(c, path, u) {
  for (let j = 1; j < path.length * u; j++) {
    const [a, b] = path[j - 1],
      [x, y] = path[j];
    const r = Math.hypot(x - a, y - b);
    const k = (x - a - 0.4 * (y - b)) / r;
    const t = k > 0.79 ? 0 : k > 0.23 ? 1 : k > -0.23 ? 2 : k > -0.72 ? 3 : 4;
    const paint = ['#ffeead', '#ffe894', '#f3b158', '#a34b1b', '#7c3012'][t];
    const side = ['#fffde1', '#fff1bd', '#fadd91', '#efa960', '#e68740'][t];
    c.beginPath();
    c.moveTo(a - 31, b - 23);
    c.lineTo(a + 18, b + 24);
    c.lineTo(x + 18, y + 24);
    c.lineTo(x - 31, y - 23);
    c.closePath();
    c.fillStyle = c.strokeStyle = paint;
    c.lineWidth = 2;
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(a + 18, b + 24);
    c.lineTo(x + 18, y + 24);
    c.strokeStyle = side;
    c.lineWidth = 4.7;
    c.stroke();
    if (j % 5 === 1) {
      c.beginPath();
      c.moveTo(a - 9, b - 4);
      c.lineTo(x - 9, y - 4);
      c.strokeStyle = '#7a31144b';
      c.lineWidth = 2.1;
      c.stroke();
    }
  }
}
function pepper(c, chip, t, phase) {
  for (let j = 0; j < 9; j++) {
    const f = clip(phase * 1.26 - j * 0.064);
    if (f === 0 || f >= 1) continue;
    const y = 27 - f * (1 - f) * (741 + 251 * sin(j)) + f * 156;
    const x = 65 + f * (301 + j * 25);
    chip(c, x, y, t * 0.5 + f * TAU * 2 + j * 0.84, 0.37 + 0.22 * cos(j * 0.69));
  }
}
export function blade(stock, low) {
  const still = stock(1231, 370, table, 621, -98);
  const body = stock(829, 521, plane, 427, 277);
  const chip = stock(113, 66, (c) => {
    brush(
      c,
      'M-52 2Q-46-32-7-12Q38 3 45-18L51 3Q28 24-4 12Q-41-5-48 24Z',
      metal(c, -31, -11, 59, 21),
      wine,
      4,
    );
    line(c, 'M-48 4Q-43-22-6-6Q34 6 43-9', milk, 3);
  });
  const path = curve(low ? 46 : 84);
  const curl = stock(357, 424, (c) => shaving(c, path, 1), 15, 281);
  let last = -1,
    from = -119,
    x = -119,
    raised = 0,
    lift = 0;
  return (c, t, age, n, calm) => {
    c.save();
    c.translate(-3, -54);
    c.scale(0.93, 0.93);
    const state = n % 2 === 1;
    const u = age < 0 || calm ? 1 : ease(age / 1.31);
    if (last !== n) {
      from = last < 0 && !state ? 152 : x;
      raised = lift;
      last = n;
    }
    x = mix(from, state ? 152 : -119, u);
    lift = raised * (1 - u) + (state || n === 0 ? 0 : (1 - raised) * sin(PI * u));
    const y = -13 - 75 * lift;
    still(c);
    oval(c, x, 201, 374, 39, '#3615167a');
    place(c, x, y, 0.074 * lift, 1, () => {
      body(c);
      if (n === 0 || u === 1) {
        curl(c, 0, 0, 0.012 * sin(t * 2.27), state ? 1 : 0.79);
      } else if (state) {
        shaving(c, path, 0.35 + 0.65 * u);
        pepper(c, chip, t, u);
      } else {
        curl(c, 0, 0, -0.11 * u, 0.98 - 0.32 * u);
      }
    });
    c.restore();
  };
}
