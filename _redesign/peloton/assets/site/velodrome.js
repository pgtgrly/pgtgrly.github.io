/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// See the boards from high in the stands. A pursuit oval is a pair of
// straights and two banked turns, so distance (not polar angle) gives
// the bearing of a rider, the joints in the timber and the fire doors.
import { PI, TAU, sin, cos, random, place, ease, oval, brush, line, wash, bloom } from './paintbox.js';
import {
  kits,
  rect,
  dot,
  label,
  shine,
  graphic,
  chevron,
  banner,
  night,
  navy,
  ink,
  blue,
  sky,
  tour,
  steel,
  dust,
  white,
  chalk,
  straw,
  butter,
  flag,
  rose,
} from './paint.js';

const half = 195,
  turn = -0.123;
function stadium(r) {
  const d = new Path2D();
  d.moveTo(-half, r);
  d.lineTo(half, r);
  d.arc(half, 0, r, PI * 0.5, -PI * 0.5, true);
  d.lineTo(-half, -r);
  d.arc(-half, 0, r, -PI * 0.5, -PI * 1.5, true);
  d.closePath();
  return d;
}
function run(d, r) {
  const s = (d - Math.floor(d)) * (4 * half + TAU * r),
    a = 2 * half,
    b = PI * r;
  if (s < a) return [s - half, r, 0];
  if (s < a + b) {
    const z = (s - a) / r;
    return [half + r * sin(z), r * cos(z), -z];
  }
  if (s < 2 * a + b) return [half - s + a + b, -r, PI];
  const z = (s - 2 * a - b) / r;
  return [-half - r * sin(z), -r * cos(z), -PI - z];
}
function stands(c, low) {
  const rand = random(291);
  brush(c, stadium(694), bloom(c, 48, 121, 671, blue, steel, '#273a65', night), ink, 12);
  const colours = [white, sky, straw, rose, tour, ink, navy, navy, dust, '#485598'];
  for (let j = 0; j < 6; j++) {
    const n = low ? 93 : 168;
    const r = 426 + j * 31;
    line(c, stadium(r), '#1313398e', 25);
    for (let i = 0; i < n; i++) {
      if (i % 21 >= 19) continue;
      const [x, y] = run(i / n, r);
      const k = 7 + rand() * 3;
      dot(c, x, y + 2, k + 1.7, night);
      dot(c, x, y - 2, k, colours[Math.floor(rand() * 10)]);
      if (!low) dot(c, x - 1, y - 4, k * 0.51, colours[Math.floor(rand() * 6)]);
    }
  }
  // Light pockets recur between the concrete seating blocks.
  for (let j = 0; j < 10; j++) {
    const [x, y, u] = run((j + 0.62) / 10, 465);
    place(c, x, y, u, 1, () => {
      graphic(c, 'M-18-55H18L30 122H-30Z', steel, 4);
      for (let n = -36; n <= 114; n += 20) rect(c, -14, n, 28, 3, ink);
      graphic(c, 'M-59-51H59L70-11H-70Z', navy, 6);
      rect(c, -53, -43, 106, 22, sky);
      for (let k = 0; k < 5; k++) rect(c, k * 21 - 51, -41, 17, 18, white);
      shine(c, 0, -35, 134, '#80faff89');
    });
  }
  line(c, stadium(408), navy, 17);
  line(c, stadium(394), tour, 11);
  line(c, stadium(388), sky, 4);
}
function boards(c, low) {
  const panel = stadium(361);
  brush(
    c,
    panel,
    wash(
      c,
      -284,
      -476,
      268,
      431,
      '#843b23',
      '#df874d',
      '#fac168',
      '#ffe5aa',
      '#faa561',
      '#e58545',
      '#8c3d37',
    ),
    navy,
    54,
  );
  const rand = random(189);
  c.save();
  c.clip(panel);
  // The grain winds around the bends. Staggered joints keep the entire
  // apron clear of a dark seam across a racing line.
  for (let j = 0; j < 40; j++) {
    const r = 182 + j * 4.72;
    line(c, stadium(r), rand() < 0.55 ? '#97502752' : '#fff5b379', 0.77 + rand() * 0.88);
    if (low && j % 2) continue;
    for (let k = 0; k < 10; k++) {
      const [x, y, a] = run((rand() * 0.3 + k + j * 0.361) * 0.1, r);
      place(c, x, y, a, 1, () => {
        rect(c, 0, -2, 0.9, 4.7, '#692b2359');
        rect(c, 1, -2, rand() * 37, 1.04, '#fff1bb6c');
      });
    }
  }
  for (const j of [-1, 1]) {
    const x = j * -173;
    c.save();
    c.translate(x, 0);
    c.rotate(-0.28);
    rect(c, -41, -521, 212, 1052, wash(c, -41, 0, 171, 0, '#ffe7aa08', '#fff7cfab', '#f8f0c50d'));
    rect(c, 159, -521, 11, 1052, '#fffad63e');
    c.restore();
  }
  c.restore();
  line(c, panel, white, 6);
  line(c, stadium(374), rose, 4);
  // Measuring line, sprinters' line, stayers' line. White and blue
  // half-lap markings are on the straights.
  for (const [r, colour, w] of [
    [213, ink, 3.5],
    [241, flag, 5.7],
    [296, blue, 4.6],
  ])
    line(c, stadium(r), colour, w);
  rect(c, 59, 194, 33, 171, white);
  rect(c, 74, 194, 4, 171, night);
  rect(c, 71, -363, 9, 168, white);
  for (let j = 0; j < 18; j++) {
    const [x, y, a] = run((j + 0.32) / 18, 374);
    place(c, x, y, a, 1, () => {
      if (j % 3 === 1) banner(c, -48, -8, 94, 16, 12);
      else for (let i = 0; i < 5; i++) chevron(c, 17 * i - 39, 0, 13, 6, j % 2 ? butter : sky);
    });
  }
}
function field(c) {
  brush(c, stadium(194), wash(c, -311, -128, 351, 295, '#128d86', '#0c847c', '#11737e', '#11465c'), night, 8);
  line(c, stadium(192), tour, 31);
  line(c, stadium(184), sky, 9);
  line(c, stadium(161), chalk, 3);
  c.save();
  c.clip(stadium(155));
  c.rotate(-0.35);
  for (let i = -4; i < 4; i++) rect(c, i * 119, -258, 59, 510, '#13205228');
  c.restore();
  const block = 'M-156-79L-136-99H125L151-77V68L131 92H-134L-156 74Z';
  place(c, 5, 13, 0, 1, () => brush(c, block, '#13163c8f', night, 11));
  graphic(c, block, wash(c, -11, -104, 4, 86, dust, sky, steel, blue), 9);
  line(c, 'M-142-77L-129-88H122L135-76', white, 9);
  graphic(c, 'M-134-63H127V65H-134Z', night, 7);
  rect(c, -123, -53, 235, 111, ink);
  rect(c, -118, -49, 223, 100, night);
  label(c, 'LAP', -58, 23, 51, white);
  for (const s of [-1, 1]) {
    place(c, s * 248, 0, (s > 0 ? PI : 0) - 0.23, 1, () => {
      graphic(c, 'M31-33L69-33L44 40H-48L-68-32H-28L-9-69H10Z', chalk, 6);
      line(c, 'M-53-26L-24-26L-8-56H3L20-24H52', tour, 10);
      for (let j = 0; j < 6; j++) rect(c, j * 14 - 39, -11, 9, 45, j % 2 ? butter : flag);
      line(c, 'M-31 10H29', ink, 5);
      line(c, 'M-23 69H26', white, 3);
      dot(c, 0, 70, 7, chalk);
    });
  }
  for (const h of [-126, 123]) {
    for (let i = 0; i < 9; i++) chevron(c, i * 35 - 141, h, 27, 12, h < 0 ? sky : butter);
  }
}
const digits = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f];
const lights = [
  [0, 0, 34, 7],
  [0, 8, 7, 25],
  [27, 8, 7, 25],
  [0, 34, 34, 7],
  [0, 42, 7, 25],
  [27, 42, 7, 25],
  [0, 68, 34, 7],
];
function number(c, x, n) {
  const bits = digits[n];
  for (let j = 0; j < 7; j++) {
    const r = lights[j];
    rect(c, x + r[0], -35 + r[1], r[2], r[3], bits & (1 << j) ? butter : '#f8b22323');
  }
}
function racer(c, p) {
  // Looking straight down. The hands clasp the drops and the narrow
  // fork shows beyond the helmet. Three motion ticks trail each tire.
  for (let i = 0; i < 3; i++) rect(c, -117 + i * 3, i * 14 - 15, 26 - i * 5, 2.1, white);
  oval(c, -4, 5, 82, 22, '#1d0c2256', 0);
  rect(c, -76, -5, 155, 10, night);
  rect(c, -72, -2, 143, 4, dust);
  rect(c, -62, -4, 56, 8, p.bike);
  rect(c, 21, -5, 32, 10, p.bike);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    line(c, 'M34 2L40 23L49 24', night, 8.3);
    line(c, 'M36 3L40 23L49 24', dust, 3.2);
    const z = s * 0.5;
    oval(c, -29 + z * 32, 12, 22, 8, p.dark, -0.27, night, 4);
    oval(c, -14 + z * 33, 14, 9, 5, white, 0.06, night, 2.6);
    line(c, 'M15 18L32 27L47 22', night, 14.6);
    line(c, 'M15 18L32 27L47 22', p.skin, 8.6);
    dot(c, 47, 22, 7.1, night);
    dot(c, 47, 22, 4, white);
    c.restore();
  }
  graphic(
    c,
    'M-30-14Q-15-11 8-25Q18-32 29-25L26-14V14L29 25Q18 32 8 25Q-15 11-30 14Q-41 1-30-14Z',
    p.coat,
    4.3,
  );
  line(c, 'M-12-11L-12 11M-6-12L-6 12', p.mark, 3.1);
  oval(c, 26, 0, 20, 17, p.helmet, 0, night, 3.6);
  line(c, 'M31-11Q42-1 31 11', p.visor, 6);
  line(c, 'M12-5H27M12 5H27', p.dark, 3.1);
  line(c, 'M18-11H27', white, 2.5);
}
export function velodrome(stock, d, low, v) {
  const back = v.hold(
    stock,
    (c) => {
      const w = v.right - v.left,
        h = v.bottom - v.top;
      rect(
        c,
        v.left - 9,
        v.top - 9,
        w + 18,
        h + 18,
        wash(c, v.left, v.top, v.right, v.bottom, night, navy, ink),
      );
      c.rotate(turn);
      stands(c, low);
      boards(c, low);
      field(c);
    },
    true,
  );
  const pack = kits.map((p) => stock(209, 76, (c) => racer(c, p), 122, 38));
  return {
    back,
    floor: navy,
    live(c, t, { age, count: n, phase, flight, duration }, calm) {
      const u = t * 0.136 + 0.036;
      c.save();
      c.rotate(turn);
      const lap = 1 + (Math.floor(u + phase * 0.127) % 99);
      number(c, 10, Math.floor(lap / 10));
      number(c, 60, lap % 10);
      const s = age < 0 || calm ? 1 : ease(age / duration);
      if (n) {
        const chaser = 3;
        const r = 324 + 2 * (1 - s);
        // After release, another push accelerates the same rider past the pack.
        const [x, y, a] = run((calm ? 0 : flight * 0.249) + phase * 0.127 + 0.036, r);
        const zone = calm ? 0.16 : 0.73 * (1 - s);
        if (zone > 0)
          shine(
            c,
            x,
            y,
            104,
            `#fff287${Math.round(zone * 255)
              .toString(16)
              .padStart(2, '0')}`,
          );
        pack[chaser](c, x, y, a, 0.96);
      }
      for (let i = 0; i < 3; i++) {
        const r = 245 + 7 * sin(t * 0.97 + i * 4.91);
        const [x, y, a] = run(u + i * 0.32 + 0.045 * cos(t * 1.111 + i * 2.32), r);
        pack[i](c, x, y, a, 1.07);
      }
      c.restore();
    },
  };
}
