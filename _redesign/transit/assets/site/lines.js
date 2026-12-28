/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The articulated train follows rounded tracks at measured intervals, from one station dot to the next.

import { hypot, atan2, min, max, ease, place, line, random, paper } from './paintbox.js';
import {
  black,
  night,
  ivory,
  white,
  navy,
  lime,
  pale,
  gold,
  pink,
  blue,
  leaf,
  orange,
  point,
  box,
  rule,
  print,
  river,
  grain,
} from './press.js';

function distance(a, b) {
  return hypot(a[0] - b[0], a[1] - b[1]);
}
function slide(a, b, u) {
  return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
}
// Keep a simple arc-length table. Every coach follows the same rails,
// including on tightly radiused curves and when the train reverses.
export function route(via, radius = 39) {
  const path = new Path2D(),
    points = [];
  let previous = via[0],
    total = 0;
  const add = (at) => {
    const d = distance(at, previous);
    if (d < 0.03) return;
    points.push({
      x: previous[0],
      y: previous[1],
      dx: (at[0] - previous[0]) / d,
      dy: (at[1] - previous[1]) / d,
      a: atan2(at[1] - previous[1], at[0] - previous[0]),
      start: total,
    });
    total += d;
    previous = at;
  };
  path.moveTo(...previous);
  for (let i = 1; i < via.length - 1; i++) {
    const source = via[i - 1],
      turn = via[i],
      dest = via[i + 1];
    const a = distance(source, turn),
      b = distance(turn, dest);
    const r = min(radius, a * 0.48, b * 0.48);
    const p = slide(turn, source, r / a),
      q = slide(turn, dest, r / b);
    path.lineTo(...p);
    path.quadraticCurveTo(...turn, ...q);
    add(p);
    const n = max(7, Math.ceil(r / 4));
    for (let j = 1; j <= n; j++) {
      const u = j / n;
      add(slide(slide(p, turn, u), slide(turn, q, u), u));
    }
  }
  const end = via.at(-1);
  path.lineTo(...end);
  add(end);
  return {
    path,
    total,
    at(d) {
      d = min(total, max(0, d));
      let i = 0,
        n = points.length;
      while (n > i + 1) {
        const k = (n + i) >> 1;
        if (points[k].start <= d) i = k;
        else n = k;
      }
      const p = points[i];
      return { x: p.x + (d - p.start) * p.dx, y: p.y + (d - p.start) * p.dy, a: p.a };
    },
  };
}
export function trace(c, r, colour, w, edge = ivory, border = 2) {
  if (edge) line(c, r.path, edge, w + border * 2);
  line(c, r.path, colour, w);
}
export function station(c, x, y, r, ink = night) {
  point(c, x, y, r, white, ink, 0.31 * r);
  point(c, x, y, r * 0.29, ink);
}
export function stops(c, r, steps, colour, w) {
  for (const f of steps) {
    const p = r.at(f * r.total);
    station(c, p.x, p.y, w, colour);
  }
}
function coach(c, fill, nose) {
  box(c, -30, -8, 60, 21, 9, '#15183a4d');
  box(c, -29, -10, 58, 19, nose ? [5, 9, 9, 5] : 5, fill, black, 2.6);
  rule(c, -25, -5, 21, -5, white, 2.25);
  box(c, -19, -2, 30, 6, 2, night);
  for (let j = 0; j < 3; j++) box(c, -11 + 7 * j, -3, 1.8, 8, 0, fill);
  if (nose) {
    box(c, 18, -6, 5.5, 12, 2.3, night);
    point(c, 25, 2.59, 1.55, gold);
    point(c, 25, -2.59, 1.55, gold);
  } else box(c, 17, -3, 5, 6, 0, pale);
}
let fleet;
const stock = [ivory, gold, white];
function rolling(c) {
  for (let index = 0; index < 6; index++) {
    place(c, 34 + index * 68, 17, 0, 1, () => coach(c, stock[index >> 1], !(index & 1)));
  }
}
export function run(c, r, d, k = 1, colour = white, cars = 3, direction = 1) {
  const sheet = (fleet ??= paper(408, 34, rolling, 1.5));
  const offset = 204 * stock.indexOf(colour);
  const length = 63 * k;
  for (let i = cars - 1; i >= 0; i--) {
    const dist = d - length * i * direction;
    if (dist < 0 || dist > r.total) continue;
    const { x, y, a } = r.at(dist);
    c.save();
    c.translate(x, y);
    c.rotate(a + (direction < 0 ? Math.PI : 0));
    c.drawImage(sheet, offset + (i ? 102 : 0), 0, 102, 51, -34 * k, -17 * k, 68 * k, 34 * k);
    c.restore();
  }
}
export function trip(t, seconds, hold = 0.08) {
  const u = t / seconds;
  return ease((u - Math.floor(u) - hold) / (1 - hold * 2));
}
const routes = [
  [
    [-988, -172],
    [-622, -172],
    [-360, 90],
    [230, 90],
    [492, 352],
    [769, 352],
    [948, 531],
  ],
  [
    [-980, 515],
    [-702, 237],
    [-341, 237],
    [204, -308],
    [560, -308],
    [904, -652],
  ],
  [
    [-374, -678],
    [-374, -342],
    [-54, -22],
    [-54, 276],
    [-447, 669],
  ],
  [
    [317, -712],
    [317, -386],
    [642, -61],
    [642, 246],
    [334, 554],
    [334, 720],
  ],
  [
    [-989, -518],
    [-590, -518],
    [-205, -133],
    [796, -133],
    [1003, 74],
  ],
  [
    [-954, 469],
    [-171, 469],
    [14, 284],
    [14, 65],
    [144, -65],
    [817, -65],
    [1009, -257],
  ],
];
const colours = [blue, pink, leaf, orange, navy, lime];
function blocks(c) {
  const r = random(529);
  for (let i = 0; i < 491; i++) {
    const x = 81 * Math.floor(r() * 24 - 12),
      y = 68 * Math.floor(r() * 20 - 10);
    box(c, x, y, 71, 58, 5, i % 3 ? '#f5d99766' : '#e2cfa474', '#cc9b7269', 1.25);
  }
  river(c, 'M-1085 182 C-423 468 -142 -444 235 80 S673 170 1021 226', 104);
  for (let i = 0; i < 4; i++) {
    const x = i * 367 - 674,
      y = i === 1 ? -70 : i === 2 ? -51 : 185;
    place(c, x, y, i === 0 ? 0.282 : -0.13, 1, () => {
      box(c, -16, -118, 32, 232, 0, ivory, night, 2);
      rule(c, 0, -118, 0, 114, night, 2.6);
    });
  }
}
export function map() {
  const lines = routes.map((via) => route(via, 65));
  const W = 1832,
    H = 1157;
  function draw(c) {
    box(c, -W / 2, -H / 2, W, H, 0, '#f7ebd0');
    blocks(c);
    lines.forEach((r, i) => {
      trace(c, r, colours[i], 29, ivory, 5.3);
      for (let j = 1; j < 17; j++) {
        const at = r.at((r.total * j) / 17);
        station(c, at.x, at.y, 10.9, colours[i]);
      }
    });
    grain(c, -W / 2, -H / 2, W, H, random(5289), 56090, 0.112);
  }
  // Only the middle of the street plan appears on a tall phone. Reserve
  // enough on each side to allow the full pan. Switching paper sizes
  // hands back the previous bitmap rather than keeping both in memory.
  const narrow = 832;
  let folded, open, stock;
  return (s) => {
    const { W: w, H: h, c } = s;
    const k = max(w / (W - 188), h / (H - 189));
    const width = w / k + 118;
    if (width <= narrow && (!stock || stock !== folded)) {
      stock?.release();
      stock = folded ??= print(narrow, H, draw, 0.706, 1, 5);
    } else if (width > narrow && (!stock || stock !== open)) {
      stock?.release();
      stock = open ??= print(W, H, draw, 0.706, 1, 5);
    }
    const t = s.calm ? 0 : s.t;
    place(c, w * 0.5, h * 0.5, 0, k, () => {
      const u = s.calm ? 0 : (s.u - 2) * 0.5;
      c.translate(-55 * u, -67 * u);
      stock(c);
      // The train arrives on the route that enters the page next.
      for (let i = 0; i < lines.length; i++) {
        const q = lines[i],
          v = (i * 0.19 + t / (14 + 1.3 * i)) % 1;
        const d = i % 2 ? -1 : 1;
        run(c, q, q.total * (d > 0 ? v : 1 - v), 1.17, i % 3 ? ivory : gold, 4, d);
      }
      c.fillStyle = 'rgba(255,250,225,' + (0.298 + 0.25 * min(1, s.u)) + ')';
      c.fillRect(-W / 2, -H / 2, W, H);
    });
  };
}
