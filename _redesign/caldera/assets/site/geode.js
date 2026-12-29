/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A broken nodule lined with olivine and tiny needles of copper. Every
// band and cut face belongs to the specimen, on either side of its crack.
import {
  paper,
  brush,
  line,
  oval,
  bloom,
  wash,
  place,
  random,
  sin,
  cos,
  PI,
  ease,
  clip,
} from './paintbox.js';
const ore = '#15101a';
const gold = '#ffb34f';
const glass = '#85ffca';
const copper = ['#561925', '#973927', '#f96f29', '#ffa02e', '#ffdc8b'];
const green = ['#031522', '#063539', '#0a7560', '#72e38a', '#f8ffa2'];
const blue = ['#051321', '#0d2c41', '#006d78', '#18dbaa', '#c5ffd8'];
function crystal(c, p, w, h, t) {
  const [deep, side, tone, gem, hot] = p;
  c.save();
  c.scale(w, h);
  // Three long faces under a four-sided crown.
  brush(c, 'M-1 0L-.98 -.72L-.21 -1.02L.56 -.92L1 -.66L.93 0Z', wash(c, -1, -0.69, 1, 0, side, tone, deep));
  brush(c, 'M-.98 -.72L-.21 -.53L-.18 0L-1 0Z', wash(c, -1, -0.72, -0.16, 0.15, gem, tone, deep));
  brush(c, 'M-.21 -.53L.51 -.68L.65 0H-.18Z', wash(c, 0.25, -0.68, 0.23, 0.09, tone, side, deep));
  brush(c, 'M.51 -.68L1 -.66L.93 0L.65 0Z', wash(c, 0.52, -0.67, 0.87, -0.01, gem, tone, deep));
  brush(c, 'M-.98 -.72L-.21 -1.02L-.21 -.53Z', gem);
  brush(c, 'M-.21 -1.02L.56 -.92L.51 -.68L-.21 -.53Z', t > 0.42 ? hot : gem);
  brush(c, 'M.56 -.92L1 -.66L.51 -.68Z', tone);
  brush(c, 'M-.94 -.68L-.81 -.61L-.92 -.23Z', hot + 'ad');
  brush(c, 'M-.9 -.74L-.22 -.99L-.48 -.78Z', hot + 'bc');
  brush(c, 'M-.16 -.52L.52 -.68L.16 -.51Z', hot + 'bb');
  line(c, 'M-.98 -.72L-.21 -.53L.51 -.68L1 -.66', hot, 0.016);
  line(c, 'M-.21 -.53L-.16 -.19M.52 -.68L.58 -.26', gem, 0.019);
  c.restore();
}
function tone(r, a, b, q) {
  const n = a.length;
  const p = new Path2D();
  for (let j = 0; j < n; j++) {
    const e = a[j],
      f = b[j],
      m = q + (r() - 0.5) * 0.017;
    p.lineTo(e[0] * (1 - m) + f[0] * m, e[1] * (1 - m) + f[1] * m);
  }
  p.closePath();
  return p;
}
function nodule(low) {
  return paper(
    680,
    614,
    (c) => {
      c.translate(340, 307);
      c.lineJoin = 'round';
      const r = random(374);
      const n = 63;
      const outside = [],
        inside = [];
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * PI) / n;
        const z = 0.89 + 0.09 * r() + 0.058 * cos(5 * a) + 0.047 * sin(a * 8);
        const k = 0.89 + 0.1 * r() - 0.04 * sin(3 * a) + 0.05 * cos(a * 8);
        outside.push([308 * z * cos(a), 272 * z * sin(a)]);
        inside.push([211 * k * cos(a) + 6, 183 * k * sin(a) - 13]);
      }
      const rim = tone(r, outside, inside, 0);
      c.save();
      c.translate(1, 22);
      brush(
        c,
        rim,
        wash(c, -301, 0, 309, 0, '#1a101a', '#9a4828', '#622625', '#321726', '#611e24', '#140e16'),
      );
      c.restore();
      brush(c, rim, wash(c, -92, -245, 151, 217, '#ff9745', '#652121', '#3c1721', '#501c21'), ore, 4);
      for (let i = 0; i < n; i++) {
        const u = outside[i],
          v = outside[(i + 1) % n],
          z = inside[i];
        const p = new Path2D();
        p.moveTo(...u);
        p.lineTo(...v);
        p.lineTo(...z);
        p.closePath();
        brush(c, p, ['#f9802766', '#ffb66877', '#230d1963', '#e8593460', '#43101b7a'][i % 5]);
      }
      for (let j = 1; j <= 16; j++) {
        const path = tone(r, outside, inside, j / 16);
        const first = [
          '#fd7232',
          '#782b1e',
          '#190e1c',
          '#922d1d',
          '#ee8b4b',
          '#712e22',
          '#4f1820',
          '#973e29',
          '#f8ae62',
          '#f9e497',
          '#784d34',
          '#92b671',
          '#477259',
          '#334e4d',
          '#0f232c',
          '#09232b',
        ][j - 1];
        brush(c, path, first, j % 4 ? '#eeb97850' : '#ee824981', 1.1);
      }
      brush(
        c,
        tone(r, outside, inside, 1),
        bloom(c, -32, -47, 242, '#08121c', '#003833', '#004d44', '#063337'),
      );
      // The crystal faces point to the centre. Avoid a wheel of equal spikes.
      for (let band = 0; band < 3; band++) {
        const n = band === 0 ? 37 : band === 1 ? 54 : 72;
        for (let j = 0; j < n; j++) {
          const a = ((j + r() * 0.29) * 2 * PI) / n;
          const q = 0.83 + band * 0.082 + 0.11 * r();
          const x = q * 214 * cos(a) + 7,
            y = q * 181 * sin(a) - 13;
          const h = (110 - 37 * band) * (0.4 + r() * 0.87);
          place(c, x, y, a - PI / 2 + (r() - 0.5) * 0.52, 1, () => {
            crystal(c, r() > 0.42 ? blue : green, h * (0.13 + r() * 0.22), h, r());
          });
        }
      }
      for (let i = 0; i < 215; i++) {
        const a = r() * PI * 2;
        const q = 0.82 + 0.36 * r();
        const w = 0.72 + 2.26 * r();
        oval(c, 213 * q * cos(a), 179 * q * sin(a) - 14, w, w, r() > 0.57 ? glass : '#cde58c');
      }
    },
    low ? 0.72 : 1.32,
  );
}
function core(low) {
  return paper(
    282,
    416,
    (c) => {
      c.translate(141, 263);
      const r = random(1252);
      oval(c, 0, -48, 132, 144, bloom(c, 0, -47, 147, '#eeffe1', '#fcea592b', '#ff881800'));
      place(c, 5, 43, 0.14, 1, () => crystal(c, copper, 55, 246, 0.9));
      place(c, -13, 38, -0.34, 1, () => crystal(c, green, 34, 157, 0.8));
      place(c, 19, 63, 0.42, 1, () => crystal(c, copper, 39, 159, 0.7));
      place(c, -49, 65, -0.73, 1, () => crystal(c, copper, 22, 94, 0.9));
      for (let i = 0; i < 22; i++) {
        place(c, 91 * (r() - 0.5), 57 + r() * 35, (r() - 0.5) * 1.8, 1, () =>
          crystal(c, i % 3 ? blue : green, 8 + 12 * r(), 35 + r() * 55, r()),
        );
      }
    },
    low ? 1 : 1.51,
  );
}
function cut(sign) {
  const p = new Path2D();
  p.moveTo(-6, -320);
  p.lineTo(11, -199);
  p.lineTo(-31, -168);
  p.lineTo(13, -113);
  p.lineTo(5, -51);
  p.lineTo(21, 0);
  p.lineTo(-16, 76);
  p.lineTo(23, 98);
  p.lineTo(-9, 182);
  p.lineTo(4, 223);
  p.lineTo(-4, 314);
  p.lineTo(sign * 350, 315);
  p.lineTo(sign * 350, -320);
  p.closePath();
  return p;
}
const parts = [cut(-1), cut(1)];
let rock,
  crystals,
  split = false,
  v = 0,
  change = -100;
function prepare(s) {
  rock ??= nodule(s.low);
  crystals ??= core(s.low);
}
function opened(s) {
  const t = s.calm ? 1 : ease((s.t - change) * 1.6);
  return v + ((split ? 1 : 0) - v) * t;
}
function tap(s) {
  v = opened(s);
  split = !split;
  change = s.t;
}
function draw(s) {
  prepare(s);
  const { c } = s;
  const t = s.t - change;
  const wind = s.calm ? 0 : sin(s.t * 0.7);
  const hit = s.calm ? 0 : clip(1 - 1.16 * t);
  const open = opened(s);
  c.save();
  c.translate(0, 5 + wind * 4);
  oval(c, 0, 4, 420, 317, bloom(c, 0, 33, 394, '#1b9368a3', '#09363280', '#0a483200'));
  oval(c, 0, 267, 296, 31, '#100c14');
  for (let i = 0; i < 18; i++) {
    const sign = i % 2 ? 1 : -1;
    place(
      c,
      sign * (178 + i * 9.2),
      181 + sin(i * 0.69) * 23,
      -sign * (0.7 + 0.44 * sin(i * 0.741)),
      1,
      () => {
        const k = 14 - 6 * sin(i * 2);
        brush(c, 'M-6 16L-24 -37L6 -57L22 -34L16 16Z', i % 3 ? '#173333' : '#0b624f', '#224343', 2);
        brush(c, 'M-6 16L-24 -37L6 -57Z', i % 3 ? '#1e624e' : '#5aae7b');
        line(c, 'M-18 -34L5 -51', green[(i % 3) + 1], k * 0.23);
      },
    );
  }

  if (open > 0.001) {
    c.save();
    c.globalAlpha = clip(open * 1.4);
    place(c, 0, 12, 0.039 * wind, 0.82 + open * 0.13, () => {
      c.drawImage(crystals, -141, -263, 282, 416);
    });
    c.restore();
  }
  for (let k = 0; k < 2; k++) {
    const sign = k ? 1 : -1;
    place(
      c,
      sign * (75 * open + 7 * hit * sin(t * 18)),
      13 * open,
      0.174 * open * sign,
      1 - open * 0.11,
      () => {
        c.save();
        c.clip(parts[k]);
        c.drawImage(rock, -340, -307, 680, 614);
        if (open > 0.01)
          line(c, 'M8 -224L11 -199L-31 -168L13 -113L5 -51L21 0L-16 76L23 98L-9 182L4 223', gold, 4);
        c.restore();
      },
    );
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.3915;
    const q = 137 + 45 * sin(i * 7.25);
    const bright = s.calm ? 0.5 : clip(sin(i * 129 + s.t * 2.1));
    const x = q * cos(a) + Math.sign(cos(a)) * 53 * open;
    place(c, x, q * 0.91 * sin(a) - 14, PI * 0.087, bright * 1.23 + hit + 0.18, () => {
      brush(c, 'M0 -15L2 -2L9 0L2 2L0 15L-1 2L-9 0L-2 -2Z', '#efffdd');
    });
  }
  c.restore();
}
export const geode = { prepare, tap, draw };
