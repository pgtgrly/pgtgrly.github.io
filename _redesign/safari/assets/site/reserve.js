/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few layers of ink, printed from the far hills towards the reader.
// Reuse the impressions. Only the birds, the herd and the light move.
import { oval, brush, place, random, cos, sin, PI, TAU, min, max, wash, bloom, paper } from './paintbox.js';

export const dark = '#112330',
  moon = '#ffefbc',
  night = '#1c2138',
  blue = '#216779',
  peat = '#642c35',
  sienna = '#9b3933',
  coral = '#ed5b37',
  ochre = '#ffa347',
  jade = '#4ac4ae';
export const sky = (c, y, h) =>
  wash(c, 0, y, 0, y + h, '#9b2e47', '#ec4e3c', '#f77038', '#ffab43', '#ffda68', '#ff8244');

export function acacia(c, x, y, k, colour, seed, full = true) {
  const r = random(seed);
  place(c, x, y, 0, k, () => {
    const trunk =
      'M-13 4Q-1-51-16-83L-101-158L-78-150L-23-110L-41-160L-21-131L-4-100L-12-154L-38-179L4-152L4-114L32-155L49-166L24-129L79-153L53-136L8-104L5-91L108-144L54-103L9-81L2-46L14 6Z';
    brush(c, trunk, colour);
    for (let i = -4; i < 5; i++) {
      const dx = i * 34 + (r() - 0.6) * 26,
        dy = -180 + i * i * 2 + (r() - 0.5) * 18;
      const wid = 32 + r() * 23;
      const x = i * 7,
        y = -99 - Math.abs(i) * 4;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(dx * 0.81, dy + 22);
      c.lineTo(dx, dy + 4);
      c.lineTo(dx * 0.8 - 7, dy + 23);
      c.closePath();
      c.fillStyle = colour;
      c.fill();
      oval(c, dx, dy, wid, 10 + r() * 7, colour, i * 0.032);
      for (let j = 0; j < (full ? 53 : 11); j++) {
        const a = r() * PI,
          rr = 0.7 + r() * 0.44;
        const x = dx + cos(a) * rr * wid,
          y = dy - rr * sin(a) * 18 - 3;
        const rad = 3 + r() ** 2 * 9;
        oval(c, x, y, rad * 1.47, rad, colour, a * 0.24);
        if (full && j % 2) oval(c, x + r() * 9, y + r() * 19, 2 + r() * 3, 1 + r() * 5, colour);
      }
    }
  });
}
export function grasses(c, x0, x1, y, h, colour, count, seed) {
  const r = random(seed);
  c.fillStyle = colour;
  c.beginPath();
  for (let j = 0; j < count; j++) {
    const x = x0 + r() * (x1 - x0),
      l = h * (0.38 + 0.62 * r()),
      dir = r() * 1.3 - 0.44,
      b = l * (0.02 + r() * 0.041);
    const yy = y + 2 + r() * h * 0.23;
    c.moveTo(x - b, yy);
    c.quadraticCurveTo(x - b, yy - l * 0.63, x + l * dir, yy - l);
    c.quadraticCurveTo(x + b, yy - l * 0.62, x + b, yy);
  }
  c.fill();
}
export function flocks(c, t, x, y, k, air, colour, count) {
  for (let i = 0; i < count; i++) {
    const dx = 17 * i + 9 * sin(0.68 * (i + t));
    const dy = (i % 2 === 0 ? -1 : 1) * (0.43 * dx) + 12 * cos(0.83 * (i + t));
    const beat = sin(t * (3.96 + 0.31 * sin(i * 3)) + 2.62 * i - 0.31 * dx);
    place(c, x + dx * k, y + dy * k, -0.31 + sin(t + i) * 0.21, k * (1 + 0.31 * sin(i * 1.28)), () => {
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 0.33 + 0.63 * beat);
        brush(c, 'M-1 0Q6-17 18-8Q8-12 0 6Z', colour);
        c.restore();
      }
      oval(c, 0, 0, 1.88, 3.2 + air, colour);
    });
  }
}
export function teeth(c, x, y, r, fill, count, seed) {
  const rng = random(seed);
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count,
      q = (0.938 + rng() * 0.077) * r;
    c.lineTo(x + cos(a) * q, y + sin(a) * q);
  }
  c.closePath();
  c.fill();
}
export function print(c, w, h, n, seed) {
  // Random inks are stamped once on the saved plate.
  const r = random(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 3 ? '#240d241b' : '#ffe8b023';
    c.fillRect(w * r(), h * r(), 0.44 + r() ** 3 * 1.69, 0.64 + r() * 1.6);
  }
}
function hills(c, w, v, r, col, variation, slope, seed) {
  const rand = random(seed),
    d = min(w, v);
  c.beginPath();
  c.moveTo(-2, v + r + 1);
  for (let i = -3; i <= 150; i++) {
    const u = i / 144,
      a = TAU * u;
    const ridge =
      0.23 * sin(a * 2.1 + seed) +
      0.26 * sin(a * 3.1 + seed * 0.72) +
      0.13 * sin(a * 6.1) +
      0.071 * sin(a * 13.6) +
      0.042 * rand();
    c.lineTo(u * w, v - (ridge * variation + slope * (u - 0.5)) * d);
  }
  c.lineTo(w + 3, v + r);
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function pool(c, w, y, h) {
  c.fillStyle = wash(c, 0, y, 0, h, '#f9843b', '#ee5834', '#993241', '#552640');
  c.fillRect(0, y, w, h - y);
  const r = random(771);
  for (let i = 0; i < 315; i++) {
    const a = r(),
      crown = w * (0.34 + 0.32 * r());
    c.fillStyle = i % 3 ? '#ffcc5896' : '#ffdf8a9e';
    c.fillRect(
      crown - w * 0.092 * r(),
      y + (h - y) * a,
      w * (0.01 + r() * 0.111) * (1 - a * 0.42),
      0.38 + r() * 2,
    );
  }
  for (let i = 0; i < 188; i++) {
    const x = r() * w;
    c.fillStyle = i % 2 ? '#6e243b63' : '#ed7058b2';
    c.fillRect(x, y + (h - y) * r(), w * r() * 0.063, 0.47 + r() * 1.8);
  }
}
export function grassland(s, w, h) {
  const upright = h > w * 0.875;
  const sunY = h * (upright ? 0.396 : 0.38),
    rad = upright ? min(w * 0.63, h * 0.43) : min(w * 0.382, h * 0.538);
  const rim = h * (upright ? 0.702 : 0.727),
    ground = h * 0.892,
    scale = min(w * 0.00186, h * 0.00191);
  const d = min(s.sharp, Math.sqrt((s.low ? 385000 : 1310000) / (w * h)));
  const p = paper(
    w,
    h,
    (ctx) => {
      const c = ctx,
        r = random(47);
      c.fillStyle = sky(c, 0, h);
      c.fillRect(0, 0, w, h);
      c.fillStyle = bloom(c, w * 0.5, sunY, rad * 1.46, '#fff480', '#ffb43e99', '#ff774a00');
      c.fillRect(0, 0, w, h);
      const x = w * 0.5;
      oval(
        c,
        x,
        sunY,
        rad,
        rad,
        wash(c, 0, sunY - rad, 0, sunY + rad, '#ffedaa', '#ffe88a', '#ffd45e', '#ffbc3d'),
      );
      for (let i = 1; i <= 3; i++) {
        const size = rad + i * 4;
        oval(c, x, sunY, size, size, null, 0, '#ffe18a46', 1.16);
      }
      for (let i = 0; i < 41; i++) {
        const y = r() * rim * 0.91;
        const q = r();
        c.fillStyle = y > sunY ? '#e8493129' : '#ffe07c3b';
        const a = w * (q - 0.13);
        c.fillRect(a, y, w * (0.045 + r() ** 2 * 0.28), 0.51 + r() * 1.4);
      }
      hills(c, w, rim - h * 0.056, h, '#f48639', 0.21, 0.035, 77);
      hills(c, w, rim - h * 0.024, h, '#db5238', 0.153, -0.093, 79);
      hills(c, w, rim + h * 0.02, h, '#a13334', 0.117, 0.086, 76);
      for (let i = 0; i < (upright ? 6 : 14); i++) {
        const xx = r() * w;
        acacia(c, xx, rim + h * 0.05, scale * (0.068 + r() * 0.14), '#a13434', 321 * i + 32, false);
      }
      hills(c, w, rim + h * 0.065, h, '#79303a', 0.073, 0, 777);
      pool(c, w, rim + h * 0.053, h);
      // Pools under the elephants and thorn trees at the edge of the frame.
      const off = h * 0.016,
        y = ground - off;
      for (const side of [-1, 1])
        place(c, w * 0.5 + side * w * 0.5, 0, 0, 1, () => {
          c.scale(-side, 1);
          brush(
            c,
            `M-8 ${rim - h * 0.08}L${0.19 * w} ${rim + h * 0.055}L${0.02 * w} ${rim + h * 0.062}L${0.264 * w} ${rim + h * 0.079}L0 ${rim + h * 0.14}Z`,
            '#5a2839',
          );
          const k = (side > 0 ? 0.928 : 1.086) * scale;
          const X = w * (upright ? 0.037 : 0.098);
          acacia(c, X, y, k * (upright ? 0.96 : 1.15), night, side > 0 ? 569 : 993);
          acacia(c, X + w * 0.074, y, 0.42 * k, night, 875 + side);
          c.fillStyle = night;
          c.fillRect(0, y - 7, w * 0.12, 36);
        });
      hills(c, w, ground + 2, h, '#251f34', 0.078, 0.015, 555);
      grasses(c, 0, w, ground + h * 0.016, max(9, 23 * scale), night, 595, 114);
      const high = min(h * 0.133, 89 * scale);
      grasses(c, 0, w * 0.257, ground + 9, high, night, 284, 133);
      grasses(c, w * 0.79, w, ground + 14, high, night, 225, 823);
      grasses(c, 0, w, h * 0.962, high * 0.64, dark, 313, 741);
      c.fillStyle = wash(c, 0, ground, 0, h, '#11233000', dark, dark);
      c.fillRect(0, ground, w, h - ground);
      print(c, w, h, s.low ? 2870 : 14700, 1131);
    },
    d,
  );
  return { plate: p, rim, ground, rad, sunY, upright };
}
