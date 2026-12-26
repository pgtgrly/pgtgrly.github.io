/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tower in the middle. Its front is cut open: the display is a room.
import { K } from './stuff.js';
import { AD } from './ads.js';
import { Z0 } from './place.js';

export function* tower({ w, b, y, narrow, P, SC, SN, SG, panel, neon }) {
  b.to(0, 0, Z0);
  const { X, lo, hi, deep, tw } = P,
    dark = '#17161c';
  b.wall(-X, 0, X, 4.8, 0, dark, K.metal);
  const n = Math.round((X * 2) / 4.2);
  for (let i = 0; i < n; i++) {
    const a = -X + 0.4 + ((X * 2 - 0.8) * i) / n,
      e = -X + 0.4 + ((X * 2 - 0.8) * (i + 1)) / n;
    b.wall(a + 0.08, 0.5, e - 0.08, 4.3, 0.03, '#1b1c20', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: 40 + i * 5,
      a: Math.round(((e - a) / 8) * 255),
      b: Math.round((3.8 / 8) * 255),
    });
    y.lamp((a + e) / 2, 2.4, 0.6, [26, 21, 15], 1.4, 17, [0, -0.1, 1]);
  }
  b.box(0, 4.8, 0.5, X * 2 + 0.6, lo - 5.2, 1.2, '#0b0a0d', K.metal, { no: 'b' });
  for (const h of [4.86, lo - 0.5])
    b.box(0, h, 1.12, X * 2 + 0.6, 0.07, 0.05, '#ffe7c4', K.lamp, { seed: 40, b: 255 });
  w.zip = { at: [0, lo - 0.62, Z0 + 1.14], width: X * 2 - 0.6, high: lo - 5.7 };
  // the frame round the opening: a thin line of white light, so that things can be seen to cross it
  const fr = 0.34;
  for (const [x, yy, ww, hh] of [
    [0, lo - fr, X * 2 + fr * 2, fr],
    [0, hi, X * 2 + fr * 2, fr],
    [-X - fr / 2, lo, fr, hi - lo],
    [X + fr / 2, lo, fr, hi - lo],
  ]) {
    b.box(x, yy, 0, ww, hh, 0.5, '#0a0a0d', K.metal);
    b.wall(x - ww / 2 + 0.06, yy + 0.06, x + ww / 2 - 0.06, yy + hh - 0.06, 0.27, '#fffaf2', K.lamp, {
      seed: 44,
      b: 255,
    });
  }
  b.box(0, hi + fr, -deep / 2, X * 2 + 1, 1.2, deep + 1, dark, K.metal);
  b.box(0, 0, -deep - 12, X * 2, hi + 1.4, 24, dark, K.metal, { no: 'bu' });
  for (const s of [-1, 1]) {
    b.face(
      ((q) => (s > 0 ? q : q.reverse()))([
        [s * (X + fr), 0, 0],
        [s * (X + fr), 0, -deep],
        [s * (X + fr), hi + 1.4, -deep],
        [s * (X + fr), hi + 1.4, 0],
      ]),
      [s, 0, 0],
      dark,
      K.metal,
    );
  }
  SC[0].set(0, (lo + hi) / 2, Z0 + 0.3, X);
  SN[0].set(0, 1, (hi - lo) / 2, AD.cove);
  SG[0] = 1.25;
  // above it: two more screens, the year, and the pole
  const t0 = hi + 1.5,
    tall = 27;
  b.to(-tw, t0, Z0 - 2);
  b.box(tw, 0, -11, tw * 2, tall, 22, '#1a1920', K.metal, { no: 'bu' });
  b.to(0, 0, Z0 - 2);

  if (!narrow) {
    panel(3, 0, t0 + 1.2, tw * 2 - 2.4, 8, { film: AD.smoke, gain: 1.2, light: true });
    panel(4, 0, t0 + 10.8, tw * 2 - 5, 3.2, { film: AD.gem, gain: 1, light: true });
  } else {
    panel(3, 0, t0 + 1.2, tw * 2 - 2.4, 9, { film: AD.smoke, gain: 1.2, light: true });
    SN[4].set(0, 1, 1, AD.gem);
  }
  const roof = t0 + tall;
  w.last = { at: [0, roof - 1, Z0 - 1.1], width: narrow ? 14.4 : 21.6 };
  for (const x of [-tw, tw])
    for (const zz of [0, -4]) b.box(x, t0, zz, 0.5, tall + 0.6, 0.5, '#3a3a44', K.metal);
  b.box(0, roof, -6, tw * 2 + 0.8, 0.5, 13, '#2b2b33', K.metal);
  w.roof = roof;
  w.neon = neon;
  for (let i = -3; i <= 3; i++) y.lamp((i * tw) / 3, roof + 1, 0, [30, 25, 22], 1, 18, [0, 1, 0.4]);
  yield;
  // the sides of the tower, and the rest of it going back
  for (const s of [-1, 1]) {
    b.to(s * (X + fr), 0, s > 0 ? Z0 : Z0 - 24, (s * Math.PI) / 2);
    for (let i = 0; i < 2; i++)
      panel(s > 0 ? 7 : 8, s > 0 ? 4.4 + i * 11 : 19.4 - i * 11, 10, 8.6, 15, {
        px: 120,
        gain: 1,
        glow: 0.8,
        z: 0.5,
      });
  }
  b.to(-X, 0, Z0 - 24);
  y.tower(X * 2, {
    depth: 60,
    h: 66,
    col: '#6b5f58',
    trim: '#7d7068',
    ground: 'none',
    gh: 6,
    steps: 1,
    side: true,
  });
  return { dark, fr };
}
