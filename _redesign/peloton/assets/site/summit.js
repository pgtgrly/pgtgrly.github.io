/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of cars counterbalance one another above a hairpin. In profile
// the floors form a staircase. The axles, traction line and rack sit on
// the gradient, while every window sill and footboard stays horizontal.
import {
  sin,
  cos,
  hypot,
  atan2,
  min,
  max,
  mix,
  ease,
  abs,
  clip,
  random,
  place,
  oval,
  line,
  brush,
  wash,
} from './paintbox.js';
import {
  rect,
  dot,
  ring,
  dash,
  graphic,
  banner,
  chevron,
  night,
  navy,
  ink,
  blue,
  white,
  chalk,
  straw,
  butter,
  flag,
  wine,
  sky,
  tour,
  steel,
  dust,
  forest,
  kits,
} from './paint.js';
import { cloud, peak, sun, fir, chalet } from './alps.js';

const rust = '#a73436',
  peach = '#ffc264',
  wineglass = '#4b2252',
  ruby = '#a5223b';
const path = [
  [-2110, 194],
  [-1263, 181],
  [-890, 214],
  [-541, 223],
  [-210, 195],
  [-73, 112],
  [-189, 49],
  [-438, 43],
  [-475, -19],
  [-344, -66],
  [-192, -93],
  [-121, -117],
  [-151, -149],
  [-302, -178],
  [-311, -215],
  [-216, -244],
  [97, -251],
  [386, -277],
];
// For the riders use the same centreline we printed on the road, sampled
// at equal distance along each bend to keep their speed even on the arcs.
function switches() {
  let length = 0;
  const samples = [];
  const asphalt = new Path2D();
  const cubic = (a, b, c, d, u) =>
    b +
    (c - a) * 0.5 * u +
    (a - 2.5 * b + 2 * c - 0.5 * d) * u * u +
    (-0.5 * a + 1.5 * b - 1.5 * c + 0.5 * d) * u ** 3;
  for (let j = 0; j < path.length - 1; j++) {
    const a = path[max(0, j - 1)],
      b = path[j],
      e = path[j + 1],
      f = path[min(path.length - 1, j + 2)];
    for (let i = 0; i < 14; i++) {
      const x = cubic(a[0], b[0], e[0], f[0], i / 14);
      const y = cubic(a[1], b[1], e[1], f[1], i / 14);
      const prev = samples.at(-1);
      if (prev) {
        length += hypot(x - prev.x, (y - prev.y) * 2.2);
        asphalt.lineTo(x, y);
      } else asphalt.moveTo(x, y);
      samples.push({ x, y, d: length });
    }
  }
  const sparse = [];
  let j = 1;
  for (let u = 0; u < length; u += 7) {
    while (samples[j].d < u && j < samples.length - 1) j++;
    const a = samples[j - 1],
      b = samples[j],
      w = (u - a.d) / (b.d - a.d);
    sparse.push([mix(a.x, b.x, w), mix(a.y, b.y, w), atan2(b.y - a.y, b.x - a.x)]);
  }
  return { asphalt, sparse };
}
function ridge(c, v) {
  const top = v.top - 13,
    left = v.left - 16,
    width = v.right - left + 12;
  rect(
    c,
    left,
    top,
    width,
    v.bottom - top + 19,
    wash(c, 0, top, 117, 96, '#ef3e51', '#ff8150', peach, '#ffffb4'),
  );
  const r = random(1388);
  sun(c, 21, -239, 158, '#fffbb9');
  cloud(c, -338, -321, 0.64, chalk, '#fea76e');
  cloud(c, 321, -202, 0.92, straw, peach);
  cloud(c, -721, -266, 1.19, chalk, peach);
  for (let j = 0; j < 13; j++) {
    const x = r() * 1861 - 922,
      y = -556 + r() * 360;
    line(c, `M${x} ${y}l206-4`, '#fffbab65', 1.43 + r() * 5.74);
  }
  peak(c, -707, -374, 1.31, true);
  peak(c, 666, -269, 1.3, true);
  peak(c, -345, -398, 1.12, true);
  peak(c, 252, -346, 0.89, true);
  peak(c, 419, -283, 0.86, true);
  const cliff = `M${left}-141L-641-238L-533-213L-309-271L-114-303L76-264L396-307L622-185L${v.right + 24}-103V${v.bottom + 21}H${left}Z`;
  brush(c, cliff, wash(c, -272, -282, 63, 376, '#f68635', '#d22f36', '#832b48', '#3a2856'));
  brush(c, 'M-704-197L-378-258L-137-290L-202-216L-437-130L-188-174L-462-81L-701-18Z', peach);
  brush(
    c,
    'M-836-8L-526-96L-308-113L-132-173L-186-79L-317-6L-206-28L-247 16L-101 9L-29-81L43-133L-12-89L11-37L-126 51L-148 101L-344 152L-774 132Z',
    rust,
  );
  brush(
    c,
    'M-73 264L168-245L135-142L196-219L183-118L229-130L233-226L266-164L343-156L249-98L221 66Z',
    wineglass,
  );
  brush(c, 'M105 51L357-264L382-263L349-97L420-174L508-252L509-69L577-141L816-233L818 216Z', rust);
  for (let i = 0; i < 40; i++) {
    const x = -786 + 1413 * r();
    const y = -222 - abs(x) * 0.036;
    fir(c, x, y, 0.28 + 0.44 * r(), ruby, wineglass);
  }

  const orange = wash(c, -448, -71, 47, 304, '#ffc146', '#f77e34', '#c43a28');
  brush(c, 'M-1922 54Q-390-263 91-243L10-90Q142-17-31 138L-208 382L-1992 414Z', orange);
  brush(
    c,
    'M-1084 115L-654-11L-238-130L-358-76L-522 33L-298-18L-302 1L-354 47L-181 93L-344 132L-228 147L-347 235Z',
    '#be422c',
  );
  chalet(c, -147, -296, 0.78, wineglass);
  chalet(c, -39, -302, 0.6, rust);
  brush(c, 'M-343-261Q-78-347 118-290L38-215H-294Z', peach);
  line(c, 'M-121-292Q8-288 94-264', chalk, 5);
  for (let j = 0; j < 50; j++) {
    const x = left + r() * width,
      y = 149 + 2 * r() * 301;
    brush(c, `M${x} ${y}l97-58-48 47 56-26-57 51Z`, '#ff99521f');
  }
}
function mountainRoad(c, shape) {
  line(c, shape, rust, 77);
  line(c, shape, straw, 62);
  line(c, shape, navy, 49);
  line(c, shape, '#5d4b74', 41);
  dash(c, shape, white, 3.74, [19, 17]);
  for (const [x, y, k] of [
    [-281, 125, 0.75],
    [-352, 133, 0.93],
    [-504, 161, 0.54],
    [-565, 123, 0.82],
    [-92, -177, 0.31],
    [19, -201, 0.48],
    [43, -17, 0.43],
    [-2, 63, 0.4],
  ])
    fir(c, x, y, k, rust, night);
  place(c, -560, 249, -0.14, 0.56, () => banner(c, -77, -21, 145, 39, 8));
  place(c, -259, 52, 0.09, 1.05, () => chevron(c, 0, 0, 23, 12, butter));
  place(c, -160, 172, -0.6, 0.92, () => chevron(c, 0, 0, 29, 9, butter));
  // Mountain terminal. The upper line reaches a little tunnel portal.
  graphic(c, 'M278-260V-356L315-395H397L430-370V-249Z', ruby);
  brush(c, 'M293-259V-322Q327-376 362-323V-266Z', night);
  line(c, 'M306-274V-311Q329-341 349-311V-276', straw, 6);
  brush(c, 'M269-349L302-389L422-400L445-361L301-358Z', wineglass);
  line(c, 'M274-354L310-390L420-394', straw, 6);
  rect(c, 375, -336, 34, 29, chalk);
  rect(c, 380, -331, 24, 19, steel);
  rect(c, 365, -454, 6, 73, navy);
  brush(c, 'M368-449Q326-472 291-425Q330-448 368-427Z', flag);
  dot(c, 368, -454, 6, straw);
}
const dx = 757,
  dy = -478,
  angle = atan2(dy, dx),
  span = hypot(dx, dy);
function trestles(c) {
  // Inverted arches and the stone abutment behind the rail.
  for (let j = 0; j < 6; j++) {
    const x = -373 + (dx * j) / 5,
      y = 305 + (dy * j) / 5;
    graphic(c, `M${x - 33} ${y}h74l22 691h-126Z`, ink, 5);
    brush(c, `M${x - 28} ${y + 8}h28l-8 679h-43Z`, '#57406a');
    brush(c, `M${x - 41} ${y + 27}h88l-13 75h-49Z`, navy);
    if (j < 5) {
      const arch = `M${x + 27} ${y + 270}Q${x + 57} ${y + 32} ${x + 119} ${y + 202}V${y - 31}L${x + 22} ${y + 13}Z`;
      brush(c, arch, navy);
    }
  }
  const base = 'M-447 377L-380 311L389-196L491-149L-286 386Z';
  brush(c, base, ink, navy, 9);
}
function rack(c) {
  const start = -57,
    w = span + 99;
  rect(c, start, -14, w, 67, navy);
  const blend = wash(c, 0, -6, 0, 43, flag, wine, ink);
  rect(c, start, -3, w, 44, blend);
  for (let j = 0; j < 24; j++) {
    const x = start + 41 * j;
    brush(c, `M${x} 6h36l-17 27Z`, night);
    rect(c, x, -19, 11, 19, steel);
  }
  rect(c, start, -19, w, 9, navy);
  rect(c, start, -22, w, 4.8, chalk);
  rect(c, start, 43, w, 5, butter);
  rect(c, start, 26, w, 3, peach);
  for (let j = 0; j < 7; j++) {
    const x = start + 21 + j * 149;
    dot(c, x, 22, 9, ink);
    dot(c, x - 1, 21, 5, straw);
  }
}
function cyclist(c, k) {
  oval(c, 0, 2, 29, 4, '#140e3856');
  for (const side of [-1, 1]) {
    ring(c, side * 14, -9, 10.4, 3.4, night);
    dot(c, side * 14, -9, 2.2, white);
  }
  line(c, 'M-14-8L-9-22L8-21L-4-7ZM8-22L14-9', k.bike, 3.4);
  line(c, 'M-7-25L-1-12L-5-5', night, 5);
  line(c, 'M10-34L16-18', night, 5.4);
  brush(c, 'M-14-21Q-11-38 8-39L13-31L-2-20Z', k.coat, night, 3.4);
  dot(c, 13, -36, 7, night);
  oval(c, 12, -40, 10, 6, chalk, 0, night, 1.8);
}
function conductor(c, j) {
  const hair = j % 2 === 0 ? navy : ink;
  oval(c, 0, -25, 8, 10, kits[j % 3].skin, 0.05, night, 2.9);
  brush(c, 'M-9-23L-12-34Q-3-42 4-35L11-28L1-28L-3-21Z', hair);
  brush(c, 'M-12-16Q-1-24 12-13L15 8H-17Z', kits[j % 3].coat, navy, 3);
}
function carriage(c, k) {
  // Stepped cabin and split windscreen, seen from just above the line.
  const side = 'M-90 36V-77H-24V-119H45V-162H111V-66L-65 47Z';
  const paint = k === 0 ? flag : tour;
  const shadow = k === 0 ? wine : blue;
  const base = 'M-99 21L97-103L128-71L-78 57Z';
  graphic(c, base, ink, 5.3);
  line(c, 'M-92 29L101-95', steel, 6.7);
  graphic(c, side, wash(c, -92, -156, 36, 66, paint, paint, shadow), 6);
  const lid = 'M-101-79L-94-106L-28-147L74-191L121-171L120-152H52V-109H-14V-68Z';
  graphic(c, lid, straw, 6);
  brush(c, 'M-98-82L-29-131L73-173L93-160L46-155L41-115L-24-107L-25-73Z', paint);
  brush(c, 'M-93 9L116-121V-92L-89 41Z', shadow);
  for (let j = 0; j < 3; j++) {
    const x = -80 + 64 * j,
      y = -58 - 42 * j;
    const glass = `M${x} ${y}h49v51h-49Z`;
    graphic(c, glass, wash(c, x, y, x - 11, y + 38, dust, sky, steel), 4.7);
    place(c, x + 27, y + 39, 0, 0.82, () => conductor(c, j));
    brush(c, `M${x + 3} ${y + 3}h26l-24 27Z`, '#fffad79c');
    line(c, `M${x + 27} ${y}v47`, white, 2.1);
    rect(c, x, y + 49, 48, 5, chalk);
    dot(c, x + 42, y + 63, 4, straw);
  }
  place(c, -39, 8, angle, 1, () => banner(c, -46, -8, 109, 17, 10));
  // The two pairs of steel wheels sit exactly on the upper lip.
  for (const x of [-59, 78]) {
    const y = (x * dy) / dx - 34;
    dot(c, x, y, 19, navy);
    ring(c, x, y, 13, 4, steel);
    dot(c, x, y, 7, chalk);
  }
}
function pylon(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    rect(c, -23, -74, 46, 89, navy);
    rect(c, -14, -72, 23, 84, blue);
    rect(c, -28, -77, 56, 18, night);
    dot(c, 0, -85, 23, ink);
    ring(c, 0, -85, 18, 5, peach);
    dot(c, 0, -85, 10, flag);
    dot(c, 1, -89, 4, white);
  });
}
function rocks(c, v) {
  const low = max(1063, 52 + v.bottom);
  brush(
    c,
    `M${min(-831, v.left) - 16} 326L-392 311L-149 444L-28 463L${max(884, v.right) + 15} 94V${low}H${min(v.left, -831) - 16}Z`,
    wineglass,
  );
  brush(c, `M108 483L288 296L352 287L403 199L${max(944, v.right) + 17} 27V${low}H-284Z`, ink);
  brush(c, 'M122 488L243 334L399 258L254 399L341 325L298 420L224 478Z', forest);
  rect(c, v.left - 5, 549, v.right - v.left + 12, max(0, v.bottom - 536), ink);
  brush(c, `M${v.left - 8} 577v-94Q-170 533 ${v.right + 7} 455V582Z`, ink);
  for (const [x, y, k] of [
    [-470, 400, 0.74],
    [-536, 397, 1.37],
    [-627, 392, 1.86],
    [277, 410, 1.92],
    [456, 247, 1.46],
    [383, 327, 1.91],
    [523, 246, 3.39],
    [144, 430, 0.77],
    [170, 434, 0.91],
  ])
    fir(c, x, y, k, forest, night);
}
export function summit(stock, d, low, v) {
  const road = switches();
  const start = -398,
    base = 239;
  const back = v.hold(
    stock,
    (c) => {
      ridge(c, v);
      mountainRoad(c, road.asphalt);
    },
    true,
  );
  const spanLayer = v.hold(
    stock,
    (c) => {
      trestles(c);
      for (let i = 0; i < 2; i++) {
        const x = start + i * 67,
          y = base + i * 114;
        place(c, x, y, angle, 1, () => rack(c));
        pylon(c, x + dx + 16, y + dy - 34, 0.92);
      }
      rocks(c, v);
    },
    true,
  );
  const near = stock(278, 276, (c) => carriage(c, 0), 130, 207);
  const far = stock(278, 276, (c) => carriage(c, 1), 130, 207);
  const group = kits.map((k) => stock(78, 71, (c) => cyclist(c, k), 39, 51));
  const enter = road.sparse.findIndex(([x]) => x > -658);
  const sector = road.sparse.length - enter - 14;
  const race = (c, t, turn) => {
    for (let i = 0; i < (low ? 9 : 16); i++) {
      const local = enter + ((t * 14 + turn * 34 + 84 + i * (low ? 31 : 18) + (i > 7 ? 58 : 0)) % sector);
      const p = road.sparse[Math.floor(local)],
        next = road.sparse[(Math.floor(local) + 1) % road.sparse.length];
      if (!p || !next || local < 3 || local > road.sparse.length - 7) continue;
      const w = local % 1;
      const x = mix(p[0], next[0], w),
        y = mix(p[1], next[1], w) + (i % 2 ? 9 : -8);
      if (x < -699 || x > 317) continue;
      c.save();
      c.translate(x, y);
      c.scale(cos(p[2]) < 0 ? -1 : 1, 1);
      const k = 0.74 + 0.17 * clip((y + 256) * 0.0024);
      group[i % 4](c, 0, 0, 0.35 * sin(p[2]), k);
      c.restore();
    }
  };
  return {
    back,
    floor: ink,
    live(c, t, age, n, calm) {
      const f = age < 0 || calm ? 1 : ease(age / 2.409);
      const high = n % 2 ? f : 1 - f;
      const step = 0.17 + 0.655 * high;
      race(c, t, high);
      spanLayer(c, -v.x / v.k, -v.y / v.k, 0, 1 / v.k);
      for (let i = 0; i < 2; i++) {
        const p = i === 0 ? 1 - step : step;
        const x = start + i * 67,
          y = base + i * 114;

        const car = i ? near : far;
        car(c, x + p * dx, y + p * dy, 0, i ? 1 : 0.88);
      }
    },
  };
}
