/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A brass beam and two suspended pans. The measured sugar falls on the left.
   A pendulum, a vial of syrup and a bob clipped to the right show its weight. */
import {
  PI,
  sin,
  cos,
  min,
  max,
  ease,
  place,
  random,
  wash,
  brush,
  line,
  oval,
  mix,
  spray,
} from './paintbox.js';
import {
  candy,
  vanilla,
  milk,
  plum,
  pink,
  mint,
  pearl,
  glint,
  blossom,
  satin,
  boiled,
  gold,
  silk,
  print,
  drop,
} from './glaze.js';
const peachGlass = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#f78b58', '#ffe2bb', '#fff678', '#fec694', '#ef8180', '#79133a');
const porcelain = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#2c6062', '#4abab5', '#c8ffdd', '#a1e2c8', '#428e90', '#256573');
function rod(c, shape, size, ink) {
  line(c, shape, plum, size + 7);
  line(c, shape, ink, size);
  line(c, shape, '#fff1ac9b', size * 0.28);
}
function gasket(c, y, w) {
  const shape = `M-${w} ${y - 10}q${w} 14 ${w * 2} 0v18q-${w} 24 -${w * 2} 0Z`;
  brush(c, shape, gold(c, -w, 0, w, 0), plum, 4);
}
function sugar(c) {
  brush(c, 'M-29-27L11-37L32-14L29 26L-9 38L-31 17Z', silk(c, -31, -38, 16, 36), plum, 4);
  brush(c, 'M-29-27L-7-4L32-14L11-37Z', milk);
  brush(c, 'M-8-4L32-14L30 25L-9 37Z', '#e6aa84');
  line(c, 'M-28-24L-7-4L30-13M-7-4L-9 33', '#cb7568', 2);
  spray(c, random(87), 45, -26, -24, 52, 45, '#9d575549', 2);
}
function beam(c) {
  const enamel = wash(c, 0, -28, 0, 23, '#ffdaaf', '#ef6481', '#b71249', '#851638');
  brush(
    c,
    'M-308-20Q-168-4-78-38Q0-64 98-32Q167-2 308-22L316-3C208 44 100 11 0 81C-134 15-198 41-316-3Z',
    enamel,
    plum,
    7,
  );
  line(c, 'M-297-7Q-149 13-64-19Q0-45 80-17Q180 9 301-7', vanilla, 5);
  for (let sign = -1; sign <= 1; sign += 2) {
    c.save();
    c.scale(sign, 1);
    const shape = 'M120-12Q97-121 171-86Q214-58 143-51M163-17Q262-95 311-12';
    rod(c, shape, 9, gold(c, 165, -83, 208, 9));
    pearl(c, 152, -52, 12, pink);
    drop(c, 313, -7, 33, gold(c, 298, -21, 334, 11), plum, 5);
    drop(c, 313, -7, 18, plum);
    for (let j = 0; j < 5; j++) pearl(c, 81 + 39 * j, 11 - j * 2, 6);
    c.restore();
  }
}
function pedestal(c) {
  oval(c, 0, 349, 470, 67, '#1964644a');
  oval(c, 0, 358, 349, 32, '#29524f58');
  oval(c, 0, 330, 274, 42, gold(c, -298, 301, 266, 337), 0, plum, 5);
  brush(
    c,
    'M-250 331Q-84 282-48 196L-56 41H53L58 190Q94 282 250 331Q0 373-250 331Z',
    porcelain(c, -204, 117, 191, 188),
    plum,
    7,
  );
  line(c, 'M-209 322Q4 346 221 321', milk, 5);
  line(c, 'M-224 317Q-126 286-74 222M227 313Q110 286 76 219', gold(c, -198, 276, 218, 256), 11);
  for (let j = 0; j < 9; j++)
    pearl(c, -146 + 36 * j, 291 + 7 * sin((PI * j) / 8), 10, j % 2 ? pink : vanilla);
  // Adjustment screw and sliding counterpoise behind the balance.
  rod(c, 'M0-63V237', 51, gold(c, -29, 0, 23, 0));
  for (let i = 0; i < 9; i++) line(c, `M-22 ${i * 16 + 56}l44-7`, '#853b3b', 5);
  for (const y of [64, 185, 222]) gasket(c, y, 47);
  blossom(c, 0, 267, 38);
}
function dial(c) {
  drop(c, 0, 0, 126, satin(c, -85, -133, 104, 124), plum, 7);
  drop(c, 0, 0, 111, gold(c, -99, -118, 96, 127), plum, 5);
  drop(c, 0, 0, 96, silk(c, -71, -75, 51, 107), plum, 5);
  drop(c, 0, 0, 81, null, '#b36335', 2);
  for (let j = 0; j <= 32; j++) {
    const a = -PI * 0.753 + (j * PI * 1.5) / 32;
    place(c, 0, 0, a, 1, () => {
      line(c, j % 4 ? 'M0-76V-86' : 'M0-67V-86', j === 16 ? candy : plum, j % 4 ? 2.5 : 5.3);
    });
  }
  drop(c, 0, 0, 12, plum);
  oval(c, -34, -52, 32, 8, '#ffffffff', -0.74);
}
function cup(c) {
  oval(c, 0, 41, 168, 51, gold(c, -166, 36, 166, 63), 0, plum, 6);
  brush(c, 'M-161 43Q-122 124 0 127Q117 127 161 43Q10 97-161 43Z', porcelain(c, -132, 88, 168, 62), plum, 5);
  line(c, 'M-146 57Q-18 113 151 57', gold(c, -133, 45, 170, 83), 7);
  for (let i = -3; i <= 3; i++) drop(c, i * 28, 109 - 2 * i * i, 4, vanilla, plum, 1.7);
  oval(c, 0, 37, 146, 34, '#6c2034');
}
function syrup(c) {
  const body = 'M-52-135V-87Q-140 9-81 39Q-8 64 88 39Q142 1 54-86V-135Z';
  brush(c, body, wash(c, -88, 0, 108, 8, '#4f9e99', '#baf1d0', '#fff6d7', '#b6f5d9', '#4a8d81'), plum, 6);
  c.save();
  c.clip(new Path2D(body));
  brush(c, 'M-140-32Q-13-51 138-32V96H-144Z', satin(c, -95, -25, 107, 25));
  oval(c, 0, -33, 104, 12, '#ff718d', 0, '#ffe4b1', 3.5);
  for (let i = 0; i < 14; i++)
    drop(c, 59 * cos(i * 2.41), -23 + 51 * sin(i * 1.36) ** 2, 2 + (i % 4), '#fff1b691');
  c.restore();
  line(c, 'M-56-74Q-111-5-77 21', milk, 11);
  line(c, 'M67-55Q96-13 77 31', '#ffc4aa', 5);
  brush(c, 'M-53-121L-67-157Q-3-182 61-154L51-119Z', peachGlass(c, -55, -136, 62, -142), plum, 5);
  gasket(c, -132, 65);
  gasket(c, -105, 52);
  blossom(c, 7, -28, 33);
}
function scoop(c) {
  const path = 'M-112-48Q-106-4-37 63L-25 95H25L38 63Q105 12 112-48Z';
  brush(c, path, porcelain(c, -96, -7, 92, 41), plum, 6);
  line(c, 'M-74-6Q0 22 74-6', vanilla, 5);
  line(c, 'M-46 33Q0 62 46 33', gold(c, -48, 11, 47, 32), 8);
  oval(c, 0, -48, 113, 34, gold(c, -92, -44, 74, -44), 0, plum, 5);
  oval(c, 0, -50, 89, 22, '#ae4343');
  for (let i = 0; i < 5; i++) place(c, -58 + i * 28, -55 - 13 * (i % 3), i * 0.23, 0.782, () => sugar(c));
  gasket(c, 78, 41);
  glint(c, -74, -33, 17);
}
function chains(c, front) {
  const brass = gold(c, -94, -38, 112, -59);
  for (let sign = -1; sign <= 1; sign += 2) {
    const x = 151 * sign;
    const p = front ? `M0-238Q${x * 0.78}-86 ${x} 30` : `M0-238L${x * 0.71} 13`;
    rod(c, p, front ? 6 : 4, front ? brass : '#8f6139');
    if (front) {
      pearl(c, x, 34, 13);
      pearl(c, x * 0.49, -128, 9, pink);
    }
  }
}
export function balance(d) {
  const base = print(972, 875, d, pedestal);
  const beamPlate = print(737, 228, d, beam);
  const reading = print(268, 268, d, dial);
  const plate = print(375, 302, d, cup);
  const flask = print(251, 371, d, syrup);
  const hopper = print(262, 251, d, scoop);
  const cube = print(82, 86, d, sugar);
  const back = print(359, 518, d, (c) => chains(c, false));
  const front = print(359, 518, d, (c) => chains(c, true));
  const pieces = [
    [-75, 22, -0.35],
    [64, 26, 0.18],
    [6, 25, 0.15],
    [-35, -23, -0.31],
    [34, -15, 0.17],
    [1, -67, 0.36],
  ];
  return function weigh(c, t, age, on, still) {
    const rise = age < 0 ? 0 : still ? 1 : ease((age - 0.27) / 0.96);
    const load = age < 0 ? 0 : on ? rise : 1 - rise;
    const spring =
      still || age < 0 ? 0 : sin((age - 0.7) * 14) * Math.exp(-max(0, age - 0.72) * 3.2) * 0.09 * rise;
    const a = 0.191 - load * 0.349 + spring + 0.019 * sin(t * 1.4);
    const y = -91,
      h = 238;
    const rocking = 0.021 * sin(t * 2.7) + spring * 0.65;
    base(c);
    // The tap opens the sugar funnel. A little linkage carries its weight.
    const angle = -0.196 - 0.173 * load;
    const startX = -345,
      startY = -374;
    rod(c, 'M0-70L-120-310L-301-337', 17, gold(c, -301, -330, -59, -189));
    place(c, startX, startY, angle, 0.88, () => hopper(c));
    place(c, 0, y, a, 1, () => beamPlate(c));
    for (let sign = -1; sign <= 1; sign += 2) {
      const x = sign * 313 * cos(a) + 7 * sin(a);
      const top = y + sign * 313 * sin(a) - 7 * cos(a);
      const q = rocking * sign;
      place(c, x, top, q, 1, () => {
        c.translate(0, h);
        back(c);
        plate(c);
        if (sign === 1) flask(c);
        if (sign === -1) {
          for (let i = 0; i < pieces.length; i++) {
            const [X, Y, theta] = pieces[i];
            const d = age - 0.156 * i;
            if (age < 0 || (!on && still)) continue;
            const u = still ? 1 : on ? min(1, max(0, d * 1.39)) : 1 - ease(d * 1.39);
            if (!u) continue;
            const dx = startX + 86 * sin(-angle) - x;
            const dy = startY + 86 * cos(angle) - top - h;
            const reach = sin(PI * u);
            const puff = 1 - reach * 0.31;
            place(
              c,
              mix(dx, X, u) + reach * (i % 2 ? -76 : 94),
              mix(dy, Y, u * u),
              theta + (1 - u) * 3.4,
              puff * 0.89,
              () => cube(c),
            );
          }
        }
        front(c);
      });
      boiled(c, x, top, 19, sign > 0 ? pink : mint);
    }
    reading(c, 0, y);
    place(c, 0, y, a * 7.1, 1, () => {
      brush(c, 'M-9 27L0-73L11 27Z', candy, plum, 4);
      pearl(c, 0, 0, 12, mint);
    });
    glint(c, 87, y - 67, 12 + 6 * cos(t * 3.1));
    if (load > 0.5) glint(c, -340, 107, load * 23);
  };
}
