/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People, animals and boats the way they were drawn here: heads from the side, an eye from the front, shoulders from the front, legs from the side, everybody the same number of squares tall.
// Every figure is a list of parts for Wall.figure(): 100 units from the sole to the hairline, facing right, x = 0 in the middle.

const n = (v) => +v.toFixed(2);
/* a limb through points [x, y, width], as one smooth outline */
export function limb(points) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const spine = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let s = 0; s < 8; s++) {
      const t = s / 8;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      spine.push(
        [0, 1, 2].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  spine.push(at(points.length - 1));
  const side = (q) =>
    spine.map(([x, y, w], i) => {
      const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(spine.length - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return `${n(x - ((b[1] - a[1]) / l) * w * 0.5 * q)},${n(y + ((b[0] - a[0]) / l) * w * 0.5 * q)}`;
    });
  return `M${side(1).join('L')}L${side(-1).reverse().join('L')}Z`;
}
export const oval = (x, y, a, b = a) =>
  `M${n(x - a)},${n(y)}a${a},${b} 0 1 0 ${n(2 * a)},0a${a},${b} 0 1 0 ${n(-2 * a)},0Z`;
export const box = (x, y, w, h, r = 0) =>
  `M${n(x + r)},${n(y)}h${n(w - 2 * r)}a${r},${r} 0 0 1 ${r},${r}v${n(h - 2 * r)}a${r},${r} 0 0 1 ${-r},${r}h${n(2 * r - w)}a${r},${r} 0 0 1 ${-r},${-r}v${n(2 * r - h)}a${r},${r} 0 0 1 ${r},${-r}Z`;
export const move = (parts, dx, dy = 0, k = 1) =>
  parts.map((p) => ({ ...p, d: shift(p.d, dx, dy, k), line: p.line && p.line * k }));
// paths here only use absolute M L C Z and relative a h v, so moving them is easy
function shift(d, dx, dy, k) {
  return d.replace(/([MLCahv])([^MLCahvZ]*)/g, (_, c, rest) => {
    const v = rest
      .trim()
      .split(/[ ,]+|(?<=\d)(?=-)/)
      .filter(Boolean)
      .map(Number);
    if (c === 'a') return `a${n(v[0] * k)},${n(v[1] * k)} 0 ${v[3]} ${v[4]} ${n(v[5] * k)},${n(v[6] * k)}`;
    if (c === 'h' || c === 'v') return c + n(v[0] * k);
    return c + v.map((a, i) => n(i % 2 ? a * k + dy : a * k + dx)).join(' ');
  });
}
const FOOT = (x, y) =>
  `M${x - 2},${y - 6.5}C${x - 3.8},${y - 3} ${x - 4},${y} ${x - 2.5},${y}L${x + 11},${y}C${x + 11.5},${y - 1.6} ${x + 7},${y - 2} ${x + 4.4},${y - 3.6}L${x + 2},${y - 6.5}Z`;

const FACE =
  'M-4,-1C-3,-3.5 3,-4 4.6,-1.8C5.4,-0.6 5.1,0.6 5.2,1.6L7.3,4.3C7.4,5.2 6.4,5.2 5.9,5.3L6.6,6.2L5.9,6.8L6.3,7.6C6.2,8.4 5.4,8.4 5.3,9C5.2,10.4 3.6,10.9 2,10.6L2.6,14L-4,14Z';
const WIG =
  'M5,-2.6C3,-6.4 -5,-6.6 -7.8,-2.4C-9.8,1 -9.6,7 -9.4,11L-1.6,11.4C-1.4,8 -1.5,5 -0.6,3.2C0.6,1 3,-0.4 5,-2.6Z';
const LONG_WIG =
  'M5,-2.6C3,-6.4 -5,-6.6 -7.8,-2.4C-10,1 -11,14 -11,25L-1.6,24C-2,14 -1.5,6 -0.6,3.2C0.6,1 3,-0.4 5,-2.6Z';
const SCARF =
  'M5.2,-2.2C3.4,-6 -4.6,-6.6 -7.8,-2.4C-9.6,0.4 -9.4,5 -11,10L-16,19L-9,17.5L-3.4,13C-1.4,8 -1.5,5 -0.6,3.2C0.6,1 3.2,0 5.2,-2.2Z';
const HAT =
  'M-15,-2C-10,-3.4 -7.4,-3.6 -6.4,-4.4C-6.8,-11 -3.4,-12.4 0,-10.8C3.4,-12.4 6.2,-11 5.8,-4.4C6.8,-3.6 9.6,-3.4 14.5,-2C8,0.6 -8,0.6 -15,-2Z';
const eye = [
  { d: 'M1,2.6C2,1.2 4.2,1.2 5,2.4C4,3.4 2,3.4 1,2.6Z', tone: 'white' },
  { d: oval(3.2, 2.3, 0.85), tone: 'black' },
  { d: 'M5.1,2.4C4,1 2,1 0.8,2.5L-1.6,2.9', fine: 0.5 },
  { d: 'M5,0.4C3.6,-0.6 1.5,-0.6 -1,0.9', fine: 0.6 },
];

/* arm: [elbow x, y, hand x, y]. hair: 'short', 'long', 'scarf', 'hat'. dress: 'kilt', 'long', 'coat'. stride: how far apart the feet are. */
export function person({
  skin = 'man',
  hair = 'short',
  dress = 'kilt',
  near = [-17, 32, -11, 46],
  far = [18, 31, 20, 46],
  stride = 1,
  collar = true,
  behind = [],
  held = [],
} = {}) {
  const s = stride;
  const arm = (x, [ex, ey, hx, hy]) => [
    {
      d: limb([
        [x * 0.93, 13.2, 1.5],
        [x, 15.6, 5.4],
        [(x + ex) / 2, (16.5 + ey) / 2, 5],
        [ex, ey, 4.2],
        [hx, hy, 3],
      ]),
      tone: skin,
    },
    { d: oval(hx, hy, 2.3, 2.1), tone: skin },
  ];
  const legs = [
    {
      d: limb([
        [2.5, 46, 10],
        [3 + 5 * s, 69, 6.8],
        [3.5 + 5.5 * s, 78, 7.2],
        [2 + 9.5 * s, 95, 3.9],
      ]),
      tone: skin,
    },
    { d: FOOT(2 + 9.5 * s, 100), tone: skin },
    {
      d: limb([
        [-1.5, 46, 11],
        [-1 - 3 * s, 69, 7],
        [-1.5 - 4.5 * s, 78, 7.4],
        [-1 - 7 * s, 95, 4],
      ]),
      tone: skin,
    },
    { d: FOOT(-1 - 7 * s, 100), tone: skin },
  ];
  const cloth = {
    kilt: [
      { d: 'M-6.4,37L7.4,36C9.4,42 12.4,52 16,67L-9.6,65C-9.6,54 -8.2,44 -6.4,37Z', tone: 'white' },
      { d: 'M7,37L4,66M3,37L-2,65.6M-3,37.4L-7,65', fine: 0.4, tone: 'red' },
      { d: 'M-6.4,38.4L7.6,37.4', fine: 1.8, tone: 'blue' },
    ],
    long: [
      {
        d: 'M-8.6,20L8.4,20C8,30 7,36 9,46L12.6,88L-9.4,88C-9,70 -9,56 -7.4,46C-6,38 -7.6,28 -8.6,20Z',
        tone: 'white',
      },
      { d: 'M-7,48L-8,86M-1,40L-1,87M5,44L7,87', fine: 0.4, tone: 'red' },
    ],
    coat: [
      {
        d: 'M-13.500,17L13.500,17C11.500,24 9,32 9,40L15.500,82L-11.500,82C-11,66 -8.500,50 -7.500,40C-8,32 -11,24 -13.500,17Z',
        tone: 'ochre',
      },
      { d: 'M4,18L6,81M-7.5,40L9,39.5', fine: 0.7 },
    ],
  }[dress];
  return [
    ...behind,
    ...arm(14.5, far),
    ...(dress === 'kilt' ? [] : legs),
    ...(dress === 'kilt' ? legs : []),
    {
      d: 'M-15.5,16.5C-16,13.5 -12,13 -8,12.6L-3,10.6L3.5,10.6L8,12.6C12,13 16,13.5 15.5,16.5C14.5,19 12.5,20 11.5,23C10.5,29 7.5,33 6.8,38L8,48L-7.5,48L-5.5,38C-7,31 -11,25 -12,21C-13.5,19 -15,18.5 -15.5,16.5Z',
      tone: skin,
    },
    ...cloth,
    { d: FACE, tone: skin },
    {
      d: hair === 'long' ? LONG_WIG : hair === 'scarf' ? SCARF : WIG,
      tone: hair === 'scarf' ? 'red' : 'black',
    },
    ...(hair === 'hat'
      ? [
          { d: HAT, tone: 'ochre' },
          { d: 'M-6.4,-5L5.8,-5', fine: 1.4 },
        ]
      : []),
    ...(hair === 'short' || hair === 'long' ? [{ d: oval(-1.3, 4, 1.1, 1.8), tone: skin }] : []),
    ...eye,
    ...(collar && dress !== 'coat'
      ? [
          { d: 'M-8,12.6C-7,20 7.5,20 8,12.6L4.5,11.4C4,15 -3.6,15 -4,11.6Z', tone: 'blue' },
          { d: 'M-6.4,12.4C-5,17.8 5.6,17.8 6.6,12.4', fine: 0.9, tone: 'yellow' },
        ]
      : []),
    ...held,
    ...arm(-14.5, near),
  ];
}

/* ---- what they carry, tend and sail ---- */
export const FLAME = (x, y) => [
  {
    d: limb([
      [x - 2, y + 26, 1.6],
      [x, y, 2.6],
    ]),
    tone: 'ochre',
  },
  {
    d: `M${x - 3},${y}C${x - 5},${y - 6} ${x - 1},${y - 8} ${x + 1},${y - 16}C${x + 4},${y - 10} ${x + 5.5},${y - 5} ${x + 3},${y}Z`,
    tone: 'red',
  },
  {
    d: `M${x - 1.4},${y}C${x - 2.4},${y - 3} ${x},${y - 5} ${x + 0.8},${y - 9}C${x + 2.4},${y - 5} ${x + 2.6},${y - 2} ${x + 1.6},${y}Z`,
    tone: 'yellow',
  },
];
export const STAFF = (x) => [
  { d: `M${x},-14L${x},100`, line: 1.7, tone: 'ochre' },
  {
    d: `M${x - 1},0L${x + 1},0M${x - 1},14L${x + 1},14M${x - 1},28L${x + 1},28M${x - 1},42L${x + 1},42M${x - 1},56L${x + 1},56M${x - 1},70L${x + 1},70M${x - 1},84L${x + 1},84`,
    fine: 0.7,
  },
];
export const PACK = [
  { d: box(-29, 7, 17, 40, 5), tone: 'green' },
  { d: box(-31, 0, 21, 9, 4), tone: 'red' },
  { d: 'M-28,20L-13,20M-28,33L-13,33M-20.5,8L-20.5,47', fine: 0.9 },
];
export const TRAY = (x, y) => [
  { d: box(x - 12, y - 2, 24, 3), tone: 'yellow' },
  { d: oval(x - 6, y - 5.5, 4.5, 3.6), tone: 'red' },
  { d: oval(x + 5, y - 6, 3.6, 4.2), tone: 'green' },
  {
    d: `M${x - 1},${y - 2}L${x - 1},${y - 14}M${x - 1},${y - 14}L${x - 4},${y - 18}M${x - 1},${y - 14}L${x + 2},${y - 18}`,
    line: 1,
    tone: 'green',
  },
];
export const JAR = (x, y) => [
  {
    d: `M${x - 3},${y - 16}L${x + 3},${y - 16}C${x + 2.4},${y - 13} ${x + 6},${y - 11} ${x + 5.5},${y - 6}C${x + 5},${y - 2} ${x + 2},${y} ${x},${y}C${x - 2},${y} ${x - 5},${y - 2} ${x - 5.5},${y - 6}C${x - 6},${y - 11} ${x - 2.4},${y - 13} ${x - 3},${y - 16}Z`,
    tone: 'ochre',
  },
  { d: `M${x - 5.4},${y - 8}L${x + 5.4},${y - 8}`, fine: 0.9, tone: 'blue' },
];

export const ox = (tone = 'red', spots = false) => [
  {
    d: limb([
      [42, 48, 9],
      [44, 72, 5],
      [43, 96, 3.6],
    ]),
    tone,
  },
  {
    d: limb([
      [-34, 48, 12],
      [-30, 72, 5.5],
      [-33, 96, 3.6],
    ]),
    tone,
  },
  {
    d: 'M-46,22C-30,15 10,20 34,17C44,15 50,10 56,12L60,24C56,34 52,40 50,50C44,60 20,58 -8,60C-26,60 -40,58 -44,48C-50,40 -50,28 -46,22Z',
    tone,
  },
  { d: 'M50,12C56,4 64,3 69,7L82,20C85,24 82,28 78,28L66,26C58,28 52,22 50,12Z', tone },
  { d: 'M60,5C56,-8 62,-18 72,-20C66,-12 64,-4 66,5Z', tone: 'white' },
  {
    d: limb([
      [34, 48, 10],
      [31, 72, 5.4],
      [35, 96, 3.8],
    ]),
    tone,
  },
  {
    d: limb([
      [-40, 46, 14],
      [-44, 72, 6],
      [-41, 96, 3.8],
    ]),
    tone,
  },
  {
    d: 'M37,94L46,94L47,100L36,100ZM28,94L38,94L39,100L27,100ZM-48,94L-38,94L-37,100L-49,100ZM-38,94L-29,94L-28,100L-39,100Z',
    tone: 'black',
  },
  { d: 'M-47,26C-54,36 -54,56 -52,74', line: 1.8, tone },
  { d: oval(-52, 77, 2, 4), tone: 'black' },
  ...(spots
    ? [
        {
          d: 'M-20,20C-8,16 0,24 -4,34C-10,44 -26,40 -28,30C-28,24 -26,22 -20,20ZM16,20C26,18 30,28 24,36C18,42 8,36 10,28Z',
          tone: 'white',
        },
      ]
    : []),
  { d: oval(68, 13, 1.7, 1.3), tone: 'black' },
  { d: 'M54,8L48,6L52,13Z', tone },
];
export const plough = [
  { d: 'M-40,36L-26,66L-10,92L-2,98L-14,98L-30,70L-46,38Z', tone: 'ochre' },
  { d: 'M-24,74L70,24', line: 2.4, tone: 'ochre' },
];
export const tree = (tone = 'green') => [
  {
    d: limb([
      [0, 100, 6],
      [-2, 70, 4.4],
      [1, 42, 4],
    ]),
    tone: 'red',
  },
  { d: 'M0,2C16,0 27,14 26,30C27,46 14,56 0,54C-14,56 -27,46 -26,30C-27,14 -16,0 0,2Z', tone },
  { d: 'M0,52L0,12M0,44L-14,30M0,44L14,30M0,32L-12,18M0,32L12,18', fine: 1 },
  {
    d: `${oval(-10, 36, 2)}${oval(9, 40, 2)}${oval(14, 24, 2)}${oval(-15, 24, 2)}${oval(3, 16, 2)}`,
    tone: 'red',
  },
];
export const palm = [
  {
    d: limb([
      [0, 100, 5],
      [1, 70, 4],
      [0, 34, 3.4],
    ]),
    tone: 'red',
  },
  ...[-1, 1].flatMap((q) =>
    [
      [26, 38, 12],
      [30, 22, 6],
      [22, 8, 0],
      [9, 0, -4],
    ].map(([x, y, b]) => ({
      d: `M0,34C${q * x * 0.4},${b} ${q * x * 0.8},${b + 4} ${q * x},${y}C${q * x * 0.7},${b + 12} ${q * x * 0.4},${b + 14} 0,38Z`,
      tone: 'green',
    })),
  ),
];
export const boat = (crew = 5) => [
  { d: 'M46,-58L46,72', line: 3.4, tone: 'ochre' },
  { d: 'M50,-54C82,-50 104,-30 104,0C104,26 88,44 50,50Z', tone: 'white' },
  { d: 'M50,-54L104,2M50,50L104,2', fine: 0.7, tone: 'red' },
  {
    d: 'M-118,40C-104,46 -108,64 -92,72L96,72C112,64 112,44 128,30C132,52 118,86 96,96L-84,96C-108,92 -124,64 -118,40Z',
    tone: 'yellow',
  },
  { d: 'M-100,78L104,78M-92,87L98,87', fine: 1.4, tone: 'green' },
  { d: 'M-116,42C-126,32 -122,24 -112,22', line: 4, tone: 'green' },
  { d: box(-62, 34, 34, 38, 3), tone: 'red' },
  { d: 'M-54,34L-54,72M-45,34L-45,72M-36,34L-36,72M-62,53L-28,53', fine: 1, tone: 'yellow' },
  ...Array.from({ length: crew }, (_, i) => {
    const x = -14 + i * 22;
    return [
      { d: `M${x + 6},58L${x - 12},112`, line: 1.9, tone: 'ochre' },
      { d: `M${x - 10},104L${x - 16},118L${x - 11},120L${x - 7},106Z`, tone: 'ochre' },
      { d: `M${x - 6},44L${x + 6},44L${x + 4},72L${x - 5},72Z`, tone: 'man' },
      {
        d: limb([
          [x - 5, 46, 4],
          [x + 2, 56, 3.4],
          [x + 8, 58, 2.6],
        ]),
        tone: 'man',
      },
      ...move(
        [
          { d: FACE, tone: 'man' },
          { d: WIG, tone: 'black' },
        ],
        x,
        32,
      ),
    ];
  }).flat(),
];
export const duck = (tone = 'blue') => [
  { d: 'M-4,96L-6,100L4,100M8,96L6,100L16,100', line: 1.6, tone: 'red' },
  {
    d: 'M-30,78C-20,70 -6,68 8,72C18,74 22,66 21,58C20,50 26,46 32,49L42,54L32,57C33,68 32,80 24,88C12,98 -10,96 -18,88Z',
    tone,
  },
  { d: 'M-22,82C-8,76 8,78 16,86', fine: 1.2 },
  { d: oval(29, 52, 1.3), tone: 'black' },
];
export const reed = [
  { d: 'M0,100C1,70 -1,40 0,12', line: 2, tone: 'green' },
  { d: 'M0,14C-10,8 -14,0 -15,-8C-6,-2 6,-2 15,-8C14,0 10,8 0,14Z', tone: 'green' },
  { d: 'M0,12L-8,-2M0,12L0,-3M0,12L8,-2', fine: 0.8, tone: 'yellow' },
];
/* a scribe on the ground, one knee up, writing on a sheet he holds */
export const writer = (skin = 'man') => [
  { d: 'M-14,100C-18,92 -14,82 -4,80L12,74C18,76 18,84 14,88L4,96L22,96L22,100Z', tone: 'white' },
  {
    d: limb([
      [4, 84, 9],
      [15, 66, 7],
      [17, 82, 5.4],
      [15, 96, 3.6],
    ]),
    tone: skin,
  },
  { d: FOOT(15, 100), tone: skin },
  ...move(
    [
      {
        d: 'M-15.5,16.5C-16,13.5 -12,13 -8,12.6L-3,10.6L3.5,10.6L8,12.6C12,13 16,13.5 15.5,16.5C14.5,19 12.5,20 11.5,23C10.5,29 7.5,33 6.8,40L8,52L-7.5,52L-5.5,38C-7,31 -11,25 -12,21C-13.5,19 -15,18.5 -15.5,16.5Z',
        tone: skin,
      },
      { d: FACE, tone: skin },
      { d: WIG, tone: 'black' },
      { d: oval(-1.3, 4, 1.1, 1.8), tone: skin },
      ...eye,
    ],
    -4,
    38,
  ),
  { d: 'M14,64L34,58L36,74L16,78Z', tone: 'white' },
  { d: 'M18,67L32,63M19,71L30,68', fine: 0.7 },
  {
    d: limb([
      [-18, 54, 5.4],
      [-8, 72, 4.2],
      [18, 70, 3],
    ]),
    tone: skin,
  },
  { d: 'M19,69L27,60', fine: 1.1 },
];
export const harp = [
  { d: 'M-6,100C-22,86 -20,50 10,30L14,34C-6,52 -8,80 6,100Z', tone: 'ochre' },
  { d: 'M12,33L34,96M7,38L28,97M2,44L22,98M-3,53L16,99M-6,63L11,100', fine: 0.7, tone: 'white' },
  { d: 'M0,97L38,95L38,100L0,100Z', tone: 'red' },
];
