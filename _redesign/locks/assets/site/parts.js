/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every side of the barrel is built with: screws, rubies, wheels, and the small star that a picked pin lets through.
import { sin, cos, TAU, PI } from './paintbox.js';

const ring = (r, a = 0) => {
  const p = new Path2D();
  p.arc(0, 0, r, a, a + TAU);
  return p;
};
// the rim of a wheel with `n` teeth
export function teeth(n, r, deep) {
  let d = '';
  for (let i = 0; i < n; i++)
    for (const [k, q] of [
      [0, r - deep],
      [0.16, r - deep * 0.3],
      [0.26, r],
      [0.44, r],
      [0.54, r - deep * 0.3],
      [0.7, r - deep],
    ]) {
      const a = ((i + k) / n) * TAU;
      d += `${d ? 'L' : 'M'}${(cos(a) * q).toFixed(2)} ${(sin(a) * q).toFixed(2)}`;
    }
  return `${d}Z`;
}
// a wheel with arms, cut from one sheet of brass
function wheel(t, n, r, deep, arms, ink, light) {
  const rim = teeth(n, r, deep);
  t.fill(rim, ink, 0.55, 0.8);
  t.disc(0, 0, r - deep - 1.5, light, 0.6, 0.86);
  // the arms are what is left when the windows are cut out
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * TAU,
      w = TAU / arms / 2 - 0.16,
      p = new Path2D(),
      R = r - deep - r * 0.13,
      q = r * 0.3;
    p.arc(0, 0, R, a - w, a + w);
    p.arc(0, 0, q, a + w * 0.5, a - w * 0.5, true);
    p.closePath();
    t.line(p, 3.4, '#fff0b8', 0.86, 0.98);
    t.hole(p);
  }
  t.disc(0, 0, r * 0.24, light, 0.8, 0.9);
  t.line(ring(r * 0.24), 1.6, '#fff0b8', 0.95, 0.98);
  t.line(ring(r - deep - 2.4), 1.2, '#8a4c20', 0.3, 0.6);
}

export function makeParts(book, fine) {
  const o = {};
  o.screw = book.make(
    34,
    34,
    (t) => {
      t.disc(0, 0, 16, '#e3b266', 0.3, 0.85);
      t.disc(0, 0, 13.4, '#241018', 0.05, 0.4);
      t.disc(0, 0, 12.4, '#4a80e8', t.dome(0, 0, 14, 0.8, 0.45, 0.97));
      t.fill('M-13 -1.9H13V1.9H-13Z', '#0d1230', 0.12, 0.3);
    },
    { fine: fine * 1.2, reach: 1.8, steep: 1.6, hollow: 4 },
  );
  // a ruby in its gold cup
  o.ruby = book.make(
    34,
    34,
    (t) => {
      t.disc(0, 0, 16, '#f0bd68', 0.5, 0.95);
      t.disc(0, 0, 12.4, '#8a4a22', 0.24, 0.7);
      const g = t.ink.createRadialGradient(3, 4, 1, 0, 0, 11);
      g.addColorStop(0, '#ff7a8a');
      g.addColorStop(0.5, '#e0174a');
      g.addColorStop(1, '#6a0628');
      t.disc(0, 0, 10.8, g, t.dome(0, 0, 11, 1, 0.5, -1));
      t.disc(0, 0, 3, '#3a0216', 0.4, -0.6);
    },
    { fine: fine * 1.2, reach: 1.8, steep: 1.6, hollow: 4 },
  );
  o.wheel = book.make(212, 212, (t) => wheel(t, 44, 104, 9, 5, '#d99a45', '#eab35c'), {
    fine,
    reach: 2.2,
    steep: 1.7,
    hollow: 5,
  });
  o.pinion = book.make(86, 86, (t) => wheel(t, 18, 41, 7, 4, '#b8c6d6', '#d3deea'), {
    fine,
    reach: 2,
    steep: 1.7,
    hollow: 4,
  });
  // a star punched through steel
  o.star = book.make(
    26,
    26,
    (t) => {
      let d = '';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - PI / 2,
          r = i % 2 ? 3 : 11;
        d += `${i ? 'L' : 'M'}${cos(a) * r} ${sin(a) * r}`;
      }
      t.line(`${d}Z`, 2.6, '#8fb4d8', 0.9, 0.95);
      t.fill(`${d}Z`, '#05040a', 0, 0.2);
    },
    { fine: fine * 1.3, reach: 1.6, steep: 1.8 },
  );
  return o;
}
