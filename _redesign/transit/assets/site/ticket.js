/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A punched day pass. The face is cut once, with the railway running behind the openings.

import words from './words.js';
import { PI, TAU, sin, cos, min, max, ease, random, place, line, wash } from './paintbox.js';
import {
  print,
  night,
  black,
  orange,
  white,
  gold,
  ivory,
  lime,
  blue,
  pink,
  copper,
  navy,
  silver,
  point,
  box,
  rule,
  roundel,
  arrow,
  orbit,
  stamp,
  grain,
  halftone,
  barcode,
  trainIcon,
  display,
} from './press.js';
import { route, run, trace, stops } from './lines.js';
import { express, trackScale } from './rolling.js';

const tickets = [
  { w: 1560, h: 514, stub: 209, count: 5 },
  { w: 856, h: 913, stub: 142, count: 9 },
];
const serial = Array.from(words.name || '')
  .reduce((a, b) => (a * 61 + b.codePointAt(0)) % 999983, 73)
  .toString()
  .padStart(6, '0');
function outline({ w, h }) {
  const shape = new Path2D();
  const repeat = Math.floor(h / 32),
    d = h / repeat;
  shape.moveTo(0, 0);
  shape.lineTo(w, 0);
  for (let i = 0; i < repeat; i++) shape.arc(w, d * (i + 0.5), d * 0.37, -PI / 2, PI / 2, true);
  shape.lineTo(w, h);
  shape.lineTo(0, h);
  for (let i = repeat - 1; i >= 0; i--) shape.arc(0, d * (i + 0.5), d * 0.37, PI / 2, -PI / 2, true);
  shape.closePath();
  return shape;
}
function borders(c, w, h, p, short) {
  box(c, 35, 29, p - 65, h - 58, 9, null, night, 4.8);
  box(c, 44, 38, p - 83, h - 76, 4, null, night, 1.57);
  halftone(c, 50, 41, p - 96, h - 79, '#f3be7e', 14, 0.32);
  for (let j = 0; j < 66; j++) {
    const path = new Path2D();
    for (let x = 47; x < p - 40; x += 6) {
      const y = 53 + (j * (h - 102)) / 66;
      path.lineTo(x, y + 7 * sin(x * 0.037 + j * 0.11) + 3.1 * sin(x * 0.075 - j * 0.17));
    }
    line(c, path, '#963f153b', 1.22);
  }
  const y = short ? 103 : 90;
  const emblem = short ? 32 : 30;
  roundel(c, 103, y, emblem, night, night);
  stamp(c, 'CITY LINE', 167, y, short ? 48 : 44, night, p * 0.34, 'left');
  stamp(c, serial, p - 70, y, short ? 48 : 39, night, p * 0.3, 'right', true);
  const to = short ? 339 : 390;
  rule(c, to, y, p - (short ? 271 : 304), y, night, 4.24);
  for (let j = 0; j < (short ? 2 : 3); j++) {
    arrow(c, p - (short ? 279 : 319) + j * 31, y, 12.76, 0, night);
  }
  const base = h - (short ? 88 : 79);
  stamp(c, 'DAY PASS', 69, base, short ? 44 : 41, night, p * 0.31, 'left');
  barcode(c, short ? 264 : 323, base - 21, p - (short ? 564 : 666), 43, 932);
  stamp(c, 'ALL STOPS', p - 77, base, short ? 40 : 41, night, p * 0.31, 'right');
  for (const Y of [short ? 157 : 133, h - (short ? 141 : 124)]) rule(c, 48, Y, p - 42, Y, night, 3.8);
}
function stub(c, { w, h, stub, count }, holes) {
  const x = w - stub;
  box(c, x + 12, 0, stub, h, 0, night);
  box(c, x + 23, 0, stub - 68, h, 0, copper, night, 1.72);
  const R = stub * 0.126;
  const ys = h / (count + 1);
  const X = x + stub * 0.395;
  for (let i = 0; i < count; i++) {
    const y = ys * (i + 1);
    point(c, X, y, R + 3, ivory, night, 2.3);
    point(c, X, y, R * 0.68, null, orange, 2);
    holes.push([X, y, R + 2.5]);
  }
  place(c, x + stub * 0.75, h * 0.5, PI / 2, 1, () => {
    stamp(c, 'TRANSFER', 0, 0, stub * 0.21, night, h * 0.52);
    for (const d of [-1, 1]) rule(c, h * 0.315 * d, 0, h * 0.465 * d, 0, night, 4);
  });
  for (let i = 0; i < Math.ceil(h / 20); i++) box(c, x - 2.4, 5 + i * 20, 5.8, 11, 2.9, night);
  for (const y of [0, h]) point(c, x, y, 33, night, night, 1.4);
}
function nameRows(thin) {
  const value = (words.name || '').trim().toUpperCase();
  const parts = value.split(/\s+/);
  if (!thin || parts.length < 2) return [value];
  const first = parts.slice(0, Math.ceil(parts.length / 2)).join(' ');
  return [first, parts.slice(Math.ceil(parts.length / 2)).join(' ')];
}
function name(c, { w, h, stub }, thin) {
  const p = w - stub;
  const rows = nameRows(thin);
  const y = thin ? 178 : 148,
    H = h - 2 * y + 12;
  const lineH = H / rows.length;
  const scales = [];
  c.font = '900 347px ' + display;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j],
      m = c.measureText(row);
    const sx = (p - 164) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    const sy = (lineH - (thin ? 35 : 20)) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    scales.push({ row, sx, sy, y: y + lineH * j + (thin ? 17 : 10), m });
  }
  for (const { row, sx, sy, y, m } of scales) {
    const x = 84 + sx * m.actualBoundingBoxLeft;
    c.save();
    c.translate(x, y + sy * m.actualBoundingBoxAscent);
    c.scale(sx, sy);
    c.textAlign = 'left';
    c.strokeStyle = '#ffe8b0';
    c.lineWidth = 24;
    c.strokeText(row, 0, 0);
    c.strokeStyle = '#81401c';
    c.lineWidth = 17;
    c.strokeText(row, 2, 6);
    c.strokeStyle = black;
    c.lineWidth = 12;
    c.strokeText(row, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    c.fillText(row, 0, 0);
    c.restore();
  }
}
function board(c, { w, h, stub }, thin) {
  const p = w - stub;
  box(c, 0, 0, p, h, 0, navy);
  halftone(c, 0, 0, p, h, '#000616cc', 10, 0.36);
  c.lineCap = 'round';
  for (let i = 0; i < p + h; i += 42) rule(c, 0, i, i, 0, '#15438e', 2.46);
  box(c, p, 0, stub, h, 0, night);
  for (let y = -stub; y < h; y += 19) rule(c, p, y, w, y + stub, dark, 6);
  if (thin) {
    trainIcon(c, 347, 468, 43, '#8298df', night);
  }
}
const dark = '#203059';
function steel({ w, h, stub }, thin) {
  const X = w - stub;
  const y = thin ? 289 : 236;
  const result = [
    route(
      [
        [-45, y - 18],
        [X * 0.273, y - 18],
        [X * 0.36, y + 51],
        [X * 0.72, y + 51],
        [X * 0.87, y - 44],
        [X - 9, y - 44],
      ],
      36,
    ),
    route(
      [
        [X + 3, y + 38],
        [X * 0.7, y + 38],
        [X * 0.57, y - 35],
        [X * 0.35, y - 35],
        [X * 0.19, y + 65],
        [-106, y + 65],
      ],
      31,
    ),
  ];
  if (thin)
    result.push(
      route(
        [
          [0, 579],
          [204, 579],
          [286, 661],
          [486, 661],
          [636, 527],
          [815, 527],
        ],
        42,
      ),
      route(
        [
          [789, 644],
          [486, 644],
          [376, 557],
          [296, 557],
          [155, 695],
          [0, 695],
        ],
        49,
      ),
    );
  return result;
}
function prepare(thin) {
  const size = tickets[+thin];
  const { w, h, stub: width } = size;
  const shape = outline(size);
  const holes = [];
  const rails = steel(size, thin);
  const front = print(
    w,
    h,
    (c) => {
      c.translate(-w * 0.5, -h * 0.5);
      c.save();
      c.clip(shape);
      box(c, 0, 0, w, h, 0, wash(c, 14, 0, w - 217, h, '#ffc977', '#ff9142', '#ffae53', '#f57633'));
      borders(c, w, h, w - width, thin);
      holes.length = 0;
      stub(c, size, holes);
      grain(c, 0, 0, w, h, random(22952), 54282, 0.21);
      name(c, size, thin);
      c.restore();
    },
    thin ? 1.12 : 1.07,
  );
  const back = print(
    w,
    h,
    (c) => {
      c.translate(-w * 0.5, -h * 0.5);
      c.clip(shape);
      board(c, size, thin);
      rails.forEach((r, i) => {
        trace(c, r, [pink, lime, blue, gold][i], thin ? 23 : 18, night, 3.01);
        stops(c, r, [0.13, 0.279, 0.39, 0.63, 0.788, 0.94], night, thin ? 12.5 : 10.1);
      });
    },
    0.76,
  );
  const masks = [shape];
  for (const [x, y, r] of holes) {
    const path = new Path2D(masks[masks.length - 1]);
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, TAU);
    masks.push(path);
  }
  return { size, rails, shape, front, back, holes, masks };
}
function punch(c, x, y, r, k, still) {
  place(c, x, y, 0, r / 23, () => {
    const Y = (1 - k) * -48;
    rule(c, 12, 15, 127, 15, night, 43);
    rule(c, 12, 15, 127, 15, blue, 32);
    box(c, -43, -16, 86, 57, 14, black);
    box(c, -30, -17, 60, 48, 8, gold, night, 3);
    rule(c, 33, 9, 112, 9, white, 4);
    box(c, 64, -89, 28, 104, 5, silver, night, 4);
    for (let i = 0; i < 6; i++) rule(c, 64, -62 + i * 10, 91, -55 + i * 10, night, 4.8);
    box(c, -23, Y - 43, 46, 59, 6, night);
    box(c, -16, Y - 53, 32, 58, 5, silver, black, 2);
    rule(c, -8, Y - 49, -8, Y - 6, white, 6);
    box(c, -44, Y - 76, 145, 39, 14, orange, black, 5.2);
    rule(c, -28, Y - 67, 53, Y - 67, ivory, 5);
    point(c, 78, Y - 56, 11.1, silver, night, 3.4);
    if (still) point(c, 78, Y - 56, 6, lime);
  });
}
function stampMark(c, x, y, k, a) {
  place(c, x, y, a, k, () => {
    c.globalAlpha *= 0.88;
    point(c, 0, 0, 70, '#ffb46a8f', pink, 7.76);
    orbit(c, 0, 0, 55, 37, pink, 2.8);
    point(c, 0, 0, 48, null, pink, 2.8);
    trainIcon(c, 0, 0, 41, pink, ivory);
  });
}
function drawTicket(c, item, t, n, dt, thin, still) {
  const {
    size: { w, h },
    rails,
    front,
    back,
    shape,
    holes,
  } = item;
  const count = n ? (n - 1) % holes.length : -1;
  const phase = 1 - ease(dt / 1.31);
  const squeeze = sin(PI * ease(dt / 0.37));

  // The shadow has the scalloped edges of the original die.
  c.save();
  c.translate(-w / 2, -h / 2);
  const mask = item.masks[count + 1];
  c.save();
  c.translate(26, 32);
  c.fillStyle = '#23142556';
  c.fill(mask, 'evenodd');
  c.translate(-18, -20);
  c.fillStyle = '#713010';
  c.fill(mask, 'evenodd');
  line(c, mask, black, 5);
  c.restore();
  c.save();
  c.clip(mask, 'evenodd');
  back(c, w * 0.5, h * 0.5);
  rails.forEach((r, i) => {
    const v = (t / 5.8 + 0.177 * i + 0.158 + 0.402 * n - 0.402 * phase) % 1;
    run(c, r, v * r.total, thin ? 0.95 : 0.823, i % 2 ? white : gold, 3);
  });
  front(c, w * 0.5, h * 0.5);
  if (n)
    stampMark(
      c,
      w - (thin ? 239 : 333),
      h - (thin ? 141 : 133),
      1 + 0.34 * squeeze,
      -0.35 + 0.08 * cos(n * 3),
    );
  c.restore();
  line(c, shape, night, 5);
  if (n) {
    for (let j = 0; j <= count; j++) {
      const [x, y, r] = holes[j];
      // The map is visible through the little crescent left by the die.
      point(c, x, y, r, null, black, 3.75);
      c.beginPath();
      c.arc(x, y, r + 3.62, 0.17, 2.67);
      c.strokeStyle = '#ffd99f';
      c.lineWidth = 3.79;
      c.stroke();
      c.beginPath();
      c.arc(x, y, r - 1.87, 3.17, 5.23);
      c.strokeStyle = '#843525';
      c.lineWidth = 3.33;
      c.stroke();
    }
    const [x, y, r] = holes[count];
    if (still || dt < 0.94) {
      const body = still ? 0.86 : ease(dt / 0.13) * (1 - ease((dt - 0.47) / 0.46));
      place(c, 0, (1 - body) * -63, 0, 1, () => {
        c.globalAlpha *= body;
        punch(c, x, y, r, still ? 1 : squeeze, still);
      });
    }
    if (!still && dt < 1.16) {
      const u = ease((dt - 0.12) / 1.04);
      if (u > 0) {
        c.globalAlpha *= 1 - ease((u - 0.72) / 0.27);
        place(c, x - 354 * u, y - 110 * sin(PI * u) + 236 * u * u, 11 * u, 1, () => {
          c.scale(1, max(0.08, Math.abs(cos(u * 9))));
          point(c, 0, 0, r, copper, night, 2);
          point(c, 0, 0, r * 0.73, ivory);
        });
      }
    }
  }
  c.restore();
}
export function ticketSize(w, h) {
  const thin = w < h * 1.21;
  const item = tickets[+thin];
  // Keep both tilted corners clear of the header and live wire. On
  // very short phones the latter sets the lower edge of the ticket.
  const turnout = thin ? 0.092 : 0.047;
  const air = h - 264 * trackScale(w, h) - 2 * max(8, min(0.032 * w, 0.032 * h, 21));
  return min(w / (item.w * (thin ? 1.165 : 1.138)), air / (item.h + turnout * item.w));
}
export function ticket() {
  let open;
  const types = [];
  const cars = express();
  let last = -14,
    count = 0;
  return {
    press(s) {
      last = s.t;
      count++;
    },
    draw(s, w, h) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const dt = s.calm ? 99 : s.t - last;
      const thin = w < h * 1.21;
      if (open !== undefined && open !== thin) {
        types[+open].back.release();
        types[+open].front.release();
      }
      open = thin;
      const item = (types[+thin] ??= prepare(thin));
      const k = ticketSize(w, h);
      const x = thin ? -0.006 * w : -0.024 * w,
        y = -132 * trackScale(w, h);
      const angle = (thin ? -0.068 : -0.028) + sin(t * 0.91) * 0.014;
      const press = sin(PI * ease(dt / 0.395));
      place(c, x, y + min(7.8, h * 0.015) * press, angle + press * 0.019, k, () =>
        drawTicket(c, item, t, count, dt, thin, s.calm),
      );
      cars(s, w, h, dt, count);
    },
  };
}
