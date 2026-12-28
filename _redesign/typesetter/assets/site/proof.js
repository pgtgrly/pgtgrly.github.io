/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of inking rollers travels across the locked forme. Each pass lays down another impression.
import { cycle } from './cycle.js';
import { place, ease, wash, oval, line, shadow, max, min, sin, TAU } from './paintbox.js';
import { poster, ink } from './poster.js';
import { casting } from './shop.js';
import { seat, block, rod, screw, nut, ticks, scratch, gold, black, nickel, NIGHT } from './iron.js';

const COLOURS = [
  ['#3b0c07', '#ac240e', '#f55219', '#d0270b', '#72170a', '#390d07'],
  ['#051316', '#134b51', '#3f8995', '#1a5d66', '#10272a', '#0a181c'],
  ['#0e081b', '#3c2150', '#8c4a92', '#51275e', '#2d153d', '#100917'],
];
function bed(c, w, h, r, gap, stock) {
  const edge = w * 0.5;
  seat(c, -edge - gap * 0.87, -r * 1.96, w + 1.74 * gap, h + 3.54 * r, 13, '#49756b', '#142c25', 7);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    rod(c, edge + 0.13 * gap, -1.78 * r, gap * 0.63, h + 3.23 * r, black, true);
    rod(c, edge + 0.25 * gap, -1.59 * r, gap * 0.44, h + 2.95 * r, nickel, true);
    rod(c, edge + 0.07 * gap, 0, gap * 0.145, h, gold, true);
    ticks(c, edge + 0.18 * gap, 1, Math.floor(h / 4.9), 4.9, '#26180c', true);
    for (let i = 0; i < 4; i++) {
      const y = ((h + 1.92 * r) * i) / 3 - r;
      screw(c, edge + gap * 0.79, y, Math.min(gap * 0.082, 6.5), i * 1.7);
    }
    c.restore();
  }
  c.save();
  shadow(c, min(21, r * 0.4), 4, 8, '#010705c7');
  c.fillStyle = '#c8b083';
  c.fillRect(-edge - 3, -1, w + 6, h + 9);
  c.restore();
  for (let j = 0; j < 3; j++) {
    c.fillStyle = ['#66412c', '#fbdfac', '#936e45'][j];
    c.fillRect(-edge - 1, h + j * 1.8, w + 1, 1.8);
  }
  c.drawImage(stock, -edge, 0, w, h);
  const rim = min(w * 0.042, h * 0.054);
  // Black registration targets in the gutters.
  for (let side of [-1, 1])
    for (let end of [0, 1]) {
      const x = side * (edge - rim * 0.49),
        y = end ? h - rim * 0.54 : rim * 0.54;
      c.save();
      c.translate(x, y);
      c.scale(rim / 24, rim / 24);
      oval(c, 0, 0, 5.4, 5.4, null, 0, '#2c291cce', 0.79);
      line(c, 'M-9 0H9M0 -9V9', '#2a271dd4', 1);
      c.restore();
    }
  const rail = min(r * 0.365, gap * 0.31);
  rod(c, -edge - 1, h + 0.43 * r, w + 2, rail, gold);
  rod(c, -edge - 1, h + 0.84 * r, w + 2, rail * 0.47, black);
  ticks(c, -edge + 1, h + 0.43 * r, Math.ceil((w - 2) / 4.6), 4.6, '#3a260fd4');
  for (const side of [-1, 1]) {
    const x = edge * side;
    block(
      c,
      x - 0.4 * gap,
      h - 0.42 * r,
      0.8 * gap,
      1.36 * r,
      4,
      wash(c, x, h - 0.42 * r, x, h + 0.84 * r, ...gold),
      NIGHT,
    );
    block(c, x - 0.35 * gap, h - 0.38 * r, 0.7 * gap, 0.32 * r, 2, '#ecac53', '#583316');
    screw(c, x, h + 0.34 * r, r * 0.19, -0.4, black);
    scratch(c, x - 0.32 * gap, h - 0.3 * r, 0.58 * gap, 1.09 * r, 52, 71);
  }
}
function hub(c, x, y, r, a) {
  place(c, x, y, a, r, () => {
    oval(c, 0.04, 0.09, 0.92, 0.92, NIGHT);
    oval(c, 0, 0, 0.89, 0.89, wash(c, -0.4, -0.81, 0.3, 0.8, ...gold));
    oval(c, 0, 0, 0.7, 0.7, wash(c, -0.44, -0.6, 0.41, 0.72, ...black), 0, '#201614', 0.046);
    nut(c, 0, 0, 0.49, nickel, 0.21);
    oval(c, -0.18, -0.76, 0.065, 0.065, '#351e12');
  });
}
// A quarter turn of ink is visible across the front of the cylinder.
// Its mirrored letters roll at exactly the speed of the brass hub.
function printAround(c, w, r, angle, ink) {
  const STRIPS = 8,
    arc = 1.81 / STRIPS;
  const span = (arc * ink.height) / TAU;
  const stripe = (src, len, y, h) =>
    c.drawImage(ink, 0, src, ink.width, len, -w * 0.45, y, w * 0.9, h + 0.16);
  c.save();
  c.globalAlpha = 0.265;
  c.translate(0, 0.04 * r);
  c.scale(-1, 1);
  for (let i = 0; i < STRIPS; i++) {
    const u = (i - STRIPS * 0.5) * arc;
    const y = r * sin(u),
      h = r * sin(u + arc) - y;
    const start = ((angle + u) / TAU + 0.22) % 1;
    const src = start * ink.height;
    const n = min(span, ink.height - src);
    stripe(src, n, y, (h * n) / span);
    if (n < span) stripe(0, span - n, y + (h * n) / span, (h * (span - n)) / span);
  }
  c.restore();
}
function roller(c, w, r, gap, t, ink, edition) {
  const end = w * 0.5 + gap * 0.42;
  const width = w + gap * 0.48;
  // The cast shadow follows the straight lower edge of the moving roller.
  c.fillStyle = wash(c, 0, 0.78 * r, 0, 1.9 * r, '#070603a8', '#07060384', '#07060324', '#07060300');
  c.fillRect(-end, 0.78 * r, 2 * end, 1.15 * r);
  rod(c, -end, -1.61 * r, 2 * end, r * 0.86, black);
  rod(c, -end, -1.85 * r, 2 * end, r * 0.26, nickel);
  for (const side of [-1, 1]) {
    const x = side * (end + gap * 0.06);
    seat(c, x - gap * 0.49, -r * 1.78, gap * 0.98, r * 2.91, r * 0.22, '#49867b', '#12332c', r * 0.12);
    screw(c, x, -r * 1.41, r * 0.133, side * 0.66, gold);
  }
  const fill = COLOURS[edition];
  block(c, -width * 0.5, -r, width, 2 * r, r * 0.17, wash(c, 0, -r, 0, r, ...fill), NIGHT, 1.22);
  printAround(c, w, r, t, ink);
  c.fillStyle = wash(
    c,
    0,
    -r,
    0,
    r,
    '#faf1cc42',
    '#ffe8c49c',
    '#faeed205',
    '#311b0b26',
    '#1e0b0660',
    '#f0c27343',
  );
  c.fillRect(-width * 0.5, -r, width, r * 2);
  c.fillStyle = '#fff5c856';
  c.fillRect(-width * 0.49, -r * 0.61, width * 0.98, Math.max(1, r * 0.036));
  for (let i = 0; i < 7; i++) {
    const x = (((i * 1.233) % 1) - 0.5) * w * 0.83;
    c.fillStyle = '#360a0750';
    c.fillRect(x, -r * 0.99, 0.48, r * 1.97);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    rod(c, width * 0.5 - r * 0.39, -1.01 * r, r * 0.39, 2.02 * r, nickel);
    rod(c, width * 0.5 - r * 0.47, -1.01 * r, r * 0.09, 2.02 * r, black);
    rod(c, width * 0.5 - r * 0.24, -r, r * 0.035, r * 2, gold);
    hub(c, end + gap * 0.19, -r * 0.13, min(gap * 0.58, r * 0.9), t);
    c.restore();
  }
}
function drawSides(c, w, h, r, gap, t, wheel) {
  for (let d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    const x = w * 0.5 + gap,
      y = h * 0.51,
      g = min(h * 0.33, w * 0.239);
    seat(c, x - 0.51 * gap, -r * 1.06, g * 0.8, h + r * 2, g * 0.18, '#205344', '#0a251e', g * 0.07);
    rod(c, x + 0.2 * gap, -r * 0.7, gap * 0.21, h + r * 1.5, gold, true);
    wheel(c, 2, x + g * 0.54, y - g * 0.98, g * 0.63, t * 1.52);
    wheel(c, 1, x + g * 0.18, y + g * 1.36, g * 0.49, -t * 2.1);
    if (d < 0) {
      wheel(c, 0, x + g * 0.66, y + g * 0.45, g * 0.862, t);
      wheel(c, 1, x + g * 0.28, y - g * 0.72, g * 0.456, -t * 1.75);
    } else wheel(c, 3, x + g * 0.48, y + g * 0.28, g * 1.042, t);
    c.restore();
  }
}
// A compact platen puts its transmission above and below the bed.
function feed(c, w, h, r, t, head, tail, wheel) {
  if (head > 23) {
    const size = min(w * 0.104, head * 0.86);
    const y = -r * 2.38;
    seat(c, -w * 0.4, y - 0.63 * size, w * 0.8, 72, 10, '#356353', '#0a211b');
    wheel(c, 0, -w * 0.29, y, size, t * 1.36);
    wheel(c, 1, -w * 0.29 + size * 1.48, y - 0.18 * size, size * 0.55, -t * 2.1);
    wheel(c, 2, w * 0.27, y, size * 0.85, -t * 1.55);
    rod(c, -w * 0.15, y - size * 0.48, w * 0.33, 0.32 * size, gold);
    for (let i = -2; i <= 2; i++) screw(c, i * w * 0.061, y - size * 0.29, 3, 0.4 * i);
  }
  if (tail > 40) {
    const size = min(w * 0.17, tail * 0.49);
    const y = h + r * 1.23 + size * 0.57;
    seat(c, -w * 0.42, y - size * 1.28, w * 0.84, size * 1.89, size * 0.32, '#41705e', '#0a211b');
    rod(c, -w * 0.35, y - 0.18 * size, w * 0.68, size * 0.43, black);
    rod(c, -w * 0.31, y - 0.13 * size, w * 0.63, size * 0.16, nickel);
    const x = -0.265 * w;
    wheel(c, 2, x, y, size * 0.78, -t * 1.17);
    wheel(c, 1, x + size * 1.121, y + size * 0.24, size * 0.44, t * 2.44);
    wheel(c, 0, x + size * 2.04, y - size * 0.13, size * 0.57, -t * 1.54);
    wheel(c, 3, w * 0.267, y, size * 1.06, t + 0.63);
  }
}
export function proof(stock, wheel) {
  const editions = [poster(0)];
  const title = document.querySelector('h1');
  const platen = casting();
  const print = (i) => (editions[i] ??= poster(i));
  let last, geometry;
  const carriage = cycle(ink.length, 1.36);
  function fit(s, b) {
    const w = b.w,
      h = b.h;
    // The title reserves its own line box. No ruler depends on the length of the bio.
    const box = title.getBoundingClientRect();
    const top = box.top + s.scroll - (b.y - h * 0.5);
    const r = min(w * 0.077, h * 0.078, s.H * 0.055);
    const gap = min(s.W * 0.059, w * 0.104);
    if (
      geometry &&
      w === geometry.w &&
      h === geometry.h &&
      r === geometry.r &&
      gap === geometry.gap &&
      geometry.sharp === s.sharp
    ) {
      geometry.top = top;
      geometry.height = box.height;
      geometry.width = box.width;
      return;
    }
    geometry = { w, h, r, gap, top, height: box.height, width: box.width, sharp: s.sharp };
    const pw = w + 2 * gap,
      ph = h + 4 * r;
    platen.cut(
      pw,
      ph,
      (c) => {
        c.translate(w * 0.5 + gap, 2 * r);
        bed(c, w, h, r, gap, stock);
      },
      min(1.57, s.sharp, Math.sqrt(1130000 / (pw * ph))),
    );
  }
  function draw(s) {
    const { c } = s;
    const b = s.frame(0);
    if (last !== b) {
      fit(s, b);
      last = b;
    }
    const { w, h, r, gap, top, height, width } = geometry;
    const y = b.y - s.scroll - h * 0.5;
    if (y + h + 7 * r < 0) return;
    const age = carriage.progress(s) * 2;
    const { current: edition, previous: from } = carriage;
    const pass = ease(min(age, 2 - age)),
      pull = age < 1;
    // The carriage reaches the lower rule with its leading edge. Leave the
    // sentence beneath it on bare paper, including at the reversal point.
    const travel = top + height - 1.23 * r;
    const d = pass * (travel + 0.92 * r);
    const spin = s.calm ? 0 : s.t * 0.12 + s.scroll * 0.004 + d * 0.007;
    const cy = -r * 0.92 + d;
    const now = print(edition);
    c.save();
    c.translate(b.x, y);
    if (w > s.W * 0.76) {
      const head = b.y - h * 0.5 - 2.8 * r - 103;
      const tail = s.H - b.y - h * 0.5 - 1.14 * r;
      feed(c, w, h, r, spin, head, tail, wheel);
    } else drawSides(c, w, h, r, gap, spin, wheel);
    c.drawImage(platen.tile, -w * 0.5 - gap, -2 * r, w + 2 * gap, h + 4 * r);
    const scale = now.height / height;
    if (pull && from !== edition) {
      const fresh = min(height, max(0, cy - top + 1.12 * r));
      const row = fresh * scale;
      if (fresh) c.drawImage(now, 0, 0, now.width, row, -width * 0.5, top, width, fresh);
      if (fresh < height) {
        c.drawImage(
          print(from),
          0,
          row,
          now.width,
          now.height - row,
          -width * 0.5,
          top + fresh,
          width,
          height - fresh,
        );
      }
    } else c.drawImage(now, -width * 0.5, top, width, height);
    const angle = d / r + sin(spin * 3) * 0.13;
    c.translate(0, cy);
    roller(c, w, r, gap, angle, now, edition);
    c.restore();
  }
  return { tap: carriage.tap, draw, prepare: () => print(1) };
}
