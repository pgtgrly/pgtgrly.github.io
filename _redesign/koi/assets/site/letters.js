/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One little boat for each piece of writing. A pilgrim on four wings keeps them company.
import { sin, cos, min, PI, brush, oval, wash, line, bloom, place, spray, random, ease } from './paintbox.js';
import { block } from './stock.js';

const edge = '#141827',
  gold = '#eaba6a',
  tip = '#fffae4';
const tints = [
  ['#519dba', '#29518b', '#0a2949'],
  ['#f87243', '#bf3420', '#621616'],
  ['#e495ae', '#a0476c', '#4e143c'],
  ['#3da78d', '#1a7b71', '#104553'],
  ['#efb849', '#c47226', '#864019'],
];
function shell(c, swatch) {
  const [hi, ink, base] = swatch;
  c.translate(156, 124);
  const back = 'M-149 -31L6 -60L147 -30L11 53Z';
  const peak = 'M-65 20L-8 -111L97 21Z';
  const left = 'M-149 -31L36 3L-7 57L-88 43Z';
  const right = 'M-7 57L-40 10L147 -30L94 44Z';
  brush(c, back, wash(c, 0, -55, 0, 0, tip, '#b3a18a', '#604738'), edge, 2.2);
  brush(c, peak, wash(c, -50, -58, 73, -52, '#eed0a1', tip, '#a9998d', tip), edge, 2);
  brush(c, 'M-8 -111L22 17L97 21Z', wash(c, 4, -96, 44, 13, '#ffeaad', '#dfc074', '#c5944c'));
  line(c, 'M-8 -111L22 17', '#fff6cd', 2);
  brush(c, left, wash(c, -134, 16, 4, -9, ink, base, ink, hi), edge, 2.3);
  brush(c, right, wash(c, -7, 57, 73, -60, base, ink, hi), edge, 2.5);
  const rnd = random(2);
  for (const side of [left, right]) {
    c.save();
    c.clip(new Path2D(side));
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 11; i++) {
        const x = -162 + 32 * i + (j % 2) * 16,
          y = -35 + j * 15;
        for (let z = 1; z < 5; z++) {
          const path = new Path2D();
          path.arc(x, y, 3.9 * z, PI, PI * 2);
          line(c, path, z === 4 ? '#ffe198d1' : '#f6e3a68a', 1.15);
        }
      }
    spray(c, rnd, 200, -140, -22, 276, 82, '#ffe395dc', 1.35);
    c.restore();
  }
  line(c, 'M-147 -30L-7 0M-7 54L-38 11L146 -30', tip, 3);
  line(c, 'M-143 -24L-20 3M-32 15L140 -23', gold, 1.6);
  line(c, 'M-81 43L-7 55L94 43', '#642a1e', 2.4);
  oval(c, 49, 15, 13, 13, base, 0, gold, 2.4);
  for (let i = 0; i < 6; i++)
    oval(c, 49 + cos((i * PI) / 3) * 4, 15 + sin((i * PI) / 3) * 4, 4.5, 2.5, tip, (i * PI) / 3);
  oval(c, 49, 15, 3, 3, gold);
}

function wing(c, rear) {
  const rnd = random(14 + Number(rear));
  c.translate(5, 53);
  const outline = new Path2D(
    rear
      ? 'M0 2Q32 -21 81 -27C145 -37 209 -11 210 8Q211 33 137 34C96 39 62 82 0 2Z'
      : 'M0 2Q48 -38 174 -32C234 -29 259 -12 246 5Q224 36 126 29C50 25 42 33 0 2Z',
  );
  const paint = wash(
    c,
    39,
    -26,
    53,
    46,
    '#c8fff790',
    '#ecf5ffdd',
    '#7bdeed88',
    '#947ce582',
    '#70b5accd',
    '#fdf5c6',
  );
  brush(c, outline, paint, edge, 3.8);
  c.save();
  c.clip(outline);
  // Seven longitudinal veins. Short cross-veins end on the vein on either side.
  const h = rear ? 80 : 58;
  const cells = new Path2D();
  const ray = (x, j) => -32 + (j / 7) * h + 12 * cos(j * 0.72) * sin(x / 53) - 6 * sin(x / 21 + 0.21 * j);
  for (let j = 0; j <= 7; j++) {
    cells.moveTo(1, 0);
    for (let x = 7; x < 257; x += 7) {
      cells.lineTo(x, ray(x, j) * min(1, x / 81));
    }
    if (j > 0)
      for (let x = 25 + rnd() * 7; x < 254; x += 9 + rnd() * 7) {
        const u = x + 7 * sin(0.024 * x + 1.3 * j) + rnd() * 5;
        cells.moveTo(x, ray(x, j) * min(1, x / 81));
        cells.lineTo(u, ray(u, j - 1) * min(1, u / 81));
      }
  }
  line(c, cells, '#174654ac', 1.1);
  brush(
    c,
    'M0 -62H264V-17Q235 -35 167 -21L112 -12L71 -5L31 5L0 26Z',
    wash(c, 5, 0, 245, 0, '#b66414b3', '#f2953caa', '#feed83ae', '#d76c17af'),
  );
  brush(c, 'M158 -30Q187 -22 198 -28L220 -51L153 -42Z', '#3c2138eb');
  for (let i = 0; i < 5; i++)
    line(c, 'M2 1Q70 ' + (-27 + i * 11) + ' 200 ' + (-32 + i * 18), i < 3 ? '#042730bf' : '#406762', 1.5);
  line(c, outline, '#ffeba3e5', 4.5);
  spray(c, rnd, 300, 20, -37, 229, 77, '#f6ffd095', 1.45);
  c.restore();
}
function body(c) {
  c.translate(96, 76);
  const blue = ['#060d21', '#086487', '#43f7d0', '#38858f', '#0b3454', '#171327'];
  for (let i = 0; i < 11; i++) {
    const y = 32 + i * 18.1,
      w = 14 + (i > 7 ? 4 : 0) - i * 0.62;
    oval(c, 0, y, w, 17, wash(c, -w, 0, w, 0, ...blue), 0, edge, 2.5);
    line(c, 'M' + -w * 0.8 + ' ' + (y + 4) + 'q' + w * 0.9 + ' 8 ' + w * 1.64 + ' 0', gold, 2.4);
    oval(c, -4, y - 2, 2, 5, '#fff5ba');
  }
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    line(c, 'M11 215Q19 228 8 241', edge, 5);
    line(c, 'M19 -35L28 -52L36 -61', edge, 2.9);
    line(c, 'M15 -16L40 -28L49 -22M21 -2L54 12L63 28M15 16L45 45L46 68', edge, 4);
    line(c, 'M42 46L44 63M53 12L61 27', gold, 1.8);
    c.restore();
  }
  oval(c, 0, -4, 26, 44, wash(c, -22, 0, 23, 0, ...blue), 0, edge, 3);
  for (let i = 0; i < 3; i++) line(c, 'M-21 ' + (-13 + i * 12) + 'q23 26 42 0', i === 0 ? gold : edge, 2.4);
  oval(c, 0, -36, 28, 15, '#093647', 0, edge, 3);
  for (const d of [-1, 1]) {
    const x = 21 * d;
    oval(
      c,
      x,
      -44,
      20,
      20,
      bloom(c, x - 7, -52, 27, '#fffac3', '#f5b841', '#bc4623', '#49142b', '#17101b'),
      0,
      edge,
      3,
    );
    oval(c, x - 8, -50, 5, 8, '#fff0cf', 0.59);
  }
}
function dragon() {
  const blades = [0, 1].map((i) => block(268, 130, (c) => wing(c, i), 1.65));
  const thorax = block(192, 336, body, 1.7);
  return function (c, t) {
    const turn = 0.53 * sin(t * 19) + 0.11 * sin(t * 9);
    for (const d of [-1, 1])
      for (const rear of [1, 0]) {
        c.save();
        c.scale(d, 1);
        c.translate(5, rear ? 15 : -17);
        c.rotate((rear ? 0.26 : -0.34) + 0.066 * turn);
        c.scale(cos(turn + (rear ? 0.17 : 0)), 1);
        c.drawImage(blades[rear], -5, -53, 268, 130);
        c.restore();
      }
    c.drawImage(thorax, -96, -76, 192, 336);
  };
}
export function letters() {
  const sizes = [
    [-131, 191, 1.22, 0.035],
    [178, 97, 0.95, -0.13],
    [-234, -37, 0.68, 0.07],
    [251, -157, 0.57, 0.13],
    [-203, -228, 0.47, -0.06],
  ];
  const bug = dragon();
  const slips = [...document.querySelectorAll('[data-stop="writing"] li')].slice(0, 5).map((el, i) => {
    const tile = block(312, 188, (c) => shell(c, tints[i]), 1.75);
    return { tile, p: sizes[i] };
  });
  let last = -20,
    dir = -1;
  function launch(s) {
    last = s.t;
    dir *= -1;
  }
  function draw({ c, t, calm }) {
    const u = t - last,
      hit = calm ? 0 : ease(u / 0.36) * (1 - ease((u - 0.54) / 2.6));
    for (let i = slips.length - 1; i >= 0; i--) {
      const {
        tile,
        p: [x, y, k, a],
      } = slips[i];
      const wave = sin(t * 1.3 + i * 4.65);
      const X = x + sin(t * 0.5 + i * 0.7) * 21 + (calm ? dir : hit) * 57 * cos(i * 1.9);
      const Y = y + wave * 5 + hit * 26 * sin(i * 1.4);
      place(c, X, Y, a + 0.022 * wave + 0.07 * hit, k, () => {
        oval(c, -7, 55, 121, 16, '#09202797');
        for (let m = 0; m < 3; m++) {
          const f = (m / 3 + t * 0.29) % 1;
          oval(
            c,
            -14 * hit,
            50,
            103 + f * 70,
            12 + f * 17,
            null,
            0,
            'rgba(255,238,213,' + 0.5 * (1 - f) + ')',
            2,
          );
        }
        c.drawImage(tile, -156, -124, 312, 188);
        line(c, 'M-122 33L-69 44L-18 54M2 55L89 43L101 35', '#ffeab9b0', 2.4);
      });
    }
    const x = 18 + 30 * sin(t * 0.72) + 164 * hit * dir,
      y = -150 + 19 * cos(t * 0.81) - 72 * hit;
    oval(c, x - 8, y + 66, 129, 43, '#01263856', 0.54);
    place(c, x, y, 0.58 + 0.14 * sin(t * 0.74) + 0.5 * hit * dir, 0.99 - 0.12 * hit, () => bug(c, t));
  }
  return { draw, launch };
}
