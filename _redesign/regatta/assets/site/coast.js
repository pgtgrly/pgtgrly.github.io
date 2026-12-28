/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Distant hills, white roofs, and a long golden reflection on the last crossing.
import { random, TAU, PI, sin, cos, min, max, place, wash, oval, line, brush, ease } from './paintbox.js';
import {
  print,
  dash,
  patch,
  knot,
  gleam,
  ink,
  dark,
  blue,
  sail,
  wake,
  vermillion,
  lemon,
  sun,
  gold,
  plum,
} from './ink.js';
import { gull } from './lagoon.js';
import { point, sweep } from './point.js';
import { show } from './finish.js';

// Long banks of land in three inks. Small roofs cluster around a bell tower.
function cliff(afternoon) {
  const shades = afternoon ? ['#7abdc5', '#1296a6', '#0d6891'] : ['#dc675d', '#863b58', '#29244d'];
  return print(584, 298, (c) => {
    const r = random(afternoon ? 399 : 791);
    c.translate(-291, 121);
    for (let j = 0; j < 3; j++) {
      const far = 578 - 104 * j;
      const p = new Path2D();
      p.moveTo(0, 0);
      for (let i = 0; i <= 29; i++) {
        const a = i / 29;
        const y = (1 - 0.67 * a - 0.33 * a ** 2) * (218 - 74 * j - 31 * r() + 41 * sin(15 * a + 4 * j));
        p.lineTo(a * far, -y);
      }
      p.closePath();
      brush(c, p, shades[j]);
    }
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 10; j++) {
        const x = 24 + j * 33 + i * 18;
        const y = -35 + 19 * i - 98 * (1 - j / 10) + 16 * r();
        const h = 33 + r() * 29,
          w = 23 + r() * 24;
        if (y > -h * 0.68) continue;
        patch(c, x, y, w, Math.min(h, -y), 1, afternoon ? sail : i === 3 ? plum : '#d87662', shades[2], 1.8);
        patch(c, x, y, w * 0.34, Math.min(h, -y), 0, shades[1]);
        patch(c, x + w * 0.46, y + 11, 7, 9, 1, afternoon ? dark : sun);
        brush(
          c,
          'M' + (x - 3) + ' ' + y + 'l' + (w * 0.5 + 3) + ' -12l' + (w * 0.5 + 3) + ' 12Z',
          afternoon ? vermillion : plum,
        );
      }
    }
    const clock = afternoon ? gold : lemon;
    patch(c, 184, -147, 41, 132, 2, sail, shades[2], 2);
    patch(c, 183, -147, 14, 132, 1, shades[1]);
    patch(c, 177, -151, 54, 8, 2, shades[2]);
    brush(c, 'M181 -152Q183 -187 204 -187Q224 -187 227 -152Z', afternoon ? blue : plum);
    dash(c, 204, -186, 204, -200, shades[2], 3);
    oval(c, 208, -114, 11, 11, clock, 0, shades[2], 3);
    line(c, 'M208 -121V-114L214 -110', ink, 2);
    for (let i = 0; i < 165; i++) {
      const x = r() * 350,
        y = -r() * 28;
      oval(c, x, y, 2 + r() * 20, 4 + r() * 13, shades[2]);
    }
    dash(c, 0, 1, 566, 1, afternoon ? wake : sun, 4);
  });
}
export function coast(afternoon) {
  const vista = cliff(afternoon);
  const groyne = point(afternoon);
  const r = random(1941);
  const lights = Array.from({ length: 103 }, () => [r(), r(), r(), TAU * r()]);
  const cloud = print(412, 96, (c) => {
    const r = random(9814);
    for (let i = 0; i < 65; i++) {
      const x = r() * 312 - 156;
      const y = -27 * cos(x * 0.01) + r() * 42;
      oval(c, x, y, r() * 43 + 6, 9 + r() * 9, afternoon ? '#fff5d39d' : '#ffaa4a8c');
    }
  });
  return (s, x, y, w, h) => {
    const { c, t } = s;
    const horizon = y + (afternoon ? 0.074 : 0.097) * h;
    const top = y - 0.5 * h;
    const k = min(w / 1130, h / 604);
    const far = max(1, k);
    const rad = min(w * 0.201, h * (afternoon ? 0.204 : 0.224));
    const sx = x + w * (afternoon ? 0.277 : 0.017);
    const sy = horizon - rad * (afternoon ? 1.54 : 0.79);
    const sky = afternoon
      ? wash(c, 0, top - 0.09 * h, 0, horizon, '#0ec3cc00', '#139ce5', '#88e2e3', '#ffdc83')
      : wash(c, 0, top - 0.24 * h, 0, horizon, '#05488700', '#243b80', '#c24c6a', '#ff7541', '#ffb839');
    c.save();
    c.fillStyle = sky;
    c.fillRect(x - w * 0.52, top - h * 0.33, w * 1.04, horizon - top + h * 0.33);
    oval(c, sx, sy, rad, rad, afternoon ? lemon : '#fff1a0');
    if (!afternoon) {
      oval(c, sx, sy, rad * 1.1, rad * 1.1, null, 0, '#fff1a064', 2.1);
      oval(c, sx, sy, rad * 1.17, rad * 1.17, null, 0, '#fff1a047', 1.7);
      for (let i = 0; i < 7; i++) {
        const y = sy + rad * (0.14 + i * 0.113);
        dash(c, sx - rad * 1.07, y, sx + rad * 1.07, y, '#ff894eab', rad * 0.019);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x1 = x + w * (((t * 0.005 + 1.53 + i * 0.554) % 1.69) - 0.81);
      const y1 = horizon - h * (0.1 + 0.41 * ((0.32 + i * 0.289) % 1));
      c.globalAlpha = 0.71 + i * 0.029;
      place(c, x1, y1, -0.028, max(0.53, k) * (0.82 + 0.51 * sin(i)), () => cloud(c));
    }
    c.globalAlpha = 1;
    const left = x - w * 0.5;
    const water = afternoon
      ? wash(c, 0, horizon, 0, y + 0.58 * h, '#058abf', '#23cccd66', '#28f7bc00')
      : wash(c, 0, horizon, 0, y + 0.57 * h, '#f46c49', '#983c62', '#583465', '#1d3562', '#11274c');
    c.fillStyle = water;
    c.fillRect(left - 2, horizon, w + 4, h * 0.66);
    for (const side of [-1, 1]) {
      const scale = min(w / 1074, h / 476) * (side === 1 ? 0.77 : 1.03);
      const foot = x + w * 0.503 * side;
      place(c, foot, horizon, 0, scale, () => {
        c.scale(-side, 1);
        const east = side > 0;
        place(c, 291, -121, 0, 1, () => (east ? groyne(c) : vista(c)));
        if (east) sweep(c, t, afternoon);
      });
    }
    for (let i = 0; i < lights.length; i++) {
      const [a, b, d, z] = lights[i];
      const x1 = i % 2 ? sx + rad * (a - 0.5) * (1.34 + b * 0.8) : left + w * a;
      const y1 = horizon + max(1, b * h * 0.423);
      const len = (5 + 44 * d) * (1 + 0.44 * sin(t * 2.4 + z)) * far;
      const colour = i % 2 ? (d > 0.35 ? lemon : sun) : afternoon ? wake : '#9b81a6';
      c.globalAlpha = 0.21 + (0.57 + 0.19 * cos(t * 2.99 + z)) * d;
      dash(c, x1 - len * 0.5, y1, x1 + len * 0.5, y1, colour, 1.5 + 4 * b * k);
      if (i % 2 && d > 0.81) gleam(c, x1, y1, (3.9 + 4.9 * sin(t * 1.9 + z)) * k + 3, sail);
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 5; j++) {
      const x1 = sx + w * (0.141 * cos(t * 0.28 + j) + 0.083);
      const y1 = sy - rad * (0.76 + 0.54 * sin(j * 2.8 + t * 0.59));
      gull(c, x1, y1, max(0.5, k) * (0.6 + 0.17 * cos(j * 4)), 0.22 * sin(t + j), t * 4.2 + j * 1.36, ink);
    }
    c.restore();
    return horizon;
  };
}

function cutter(c, light) {
  const cloth = light ? sail : plum;
  const edge = light ? vermillion : ink;
  brush(c, 'M-132 0Q-64 12 145 -16L101 26L-78 28Q-123 22 -132 0Z', edge, ink, 3.7);
  line(c, 'M-124 4Q-36 18 134 -10', sun, 5.2);
  line(c, 'M-126 2L-34-294L136-6', light ? ink : gold, 1.8);
  line(c, 'M-34 4V-299', ink, 7.6);
  brush(c, 'M-36 -242L-149 -22L-49 -28Z', cloth, edge, 2);
  brush(c, 'M-24 -287L-22 -31L109 -47Q89 -235 -24 -287Z', cloth, edge, 3.7);
  brush(c, 'M-24 -241Q61 -216 85 -145L-24 -191ZM-21 -68L83 -116L93 -86L-22 -57Z', light ? vermillion : gold);
  brush(c, 'M-34 -291L-92 -306L-75 -282L-96 -266L-34 -260Z', sun, edge, 2.3);
  line(c, 'M-8 -259L90 -63M-9 -241L54 -48M-42 -261L-114 -12', light ? '#ef772a' : '#b74d4b', 1.8);
  line(c, 'M-20 -270L-17 -41L99 -54', light ? gold : vermillion, 3.6);
  for (let i = 0; i < 7; i++) knot(c, -32, -56 - i * 31, 3.8);
  knot(c, -34, -289, 6);
  for (let j = 0; j < 3; j++) oval(c, 16 + 26 * j, 11, 5.5, 5.5, lemon);
}
export function landfall() {
  const bay = coast(false);
  const boats = [false, true].map((lit) => print(314, 365, (c) => cutter(c, lit), 1.23, -132));
  let stamp = -23,
    count = 0,
    previous = 0;
  function arrival(s) {
    return s.calm ? count % 2 : mixPosition(previous, count % 2, s.t - stamp);
  }
  return {
    dock(s) {
      previous = arrival(s);
      stamp = s.t;
      count++;
    },
    draw(s, x, y, w, h) {
      const base = bay(s, x, y, w, h);
      const dt = s.t - stamp;
      const { c, t, calm } = s;
      const swing = arrival(s);
      const blast = calm ? (count % 2 ? 1.58 : 10) : dt;
      show(s, x, y, w, h, base, blast);
      const k = min(w / 1086, h / 585);
      const gleamingX = x + 0.017 * w;
      for (let j = 0; j < 8; j++) {
        const big = j > 5;
        const side = j % 2 ? 1 : -1;
        const n = j % 2;
        const a = big ? 0.248 : 0.352 * cos(j * 3.91);
        const offset = side * (a - (big ? 0.114 : 0.149) * swing) + 0.016 * sin(t * 0.31 + j * 7.6);
        const yy = big ? 0.187 + 0.05 * n - 0.032 * swing : 0.024 + 0.043 * (j % 3);
        const size = k * (big ? 0.81 + 0.25 * n : 0.15 + 0.092 * n + 0.074 * (j % 3));
        const xx = gleamingX + offset * w;
        const bob = base + h * yy + size * 4 * cos(t * 1.7 + j);
        const heel = 0.04 * cos(t * 1.41 + j) - 0.11 * side * (1 - swing);
        place(c, xx, bob, heel, size, () => {
          c.scale(-side, 1);
          for (let q = 0; q < 8; q++) {
            const len = 281 - 22 * q;
            dash(
              c,
              -len * 0.49,
              28 + q * 13,
              len * 0.51 + 9 * sin(3.33 * t + q),
              28 + q * 13,
              q % 2 ? '#1a2744a8' : '#f6a7608e',
              5.6,
            );
          }
          if (big) {
            for (let j = 0; j < 11; j++) {
              const h = 51 + 8.2 * j;
              const q = sin(t * 2.61 + j * 2.5);
              const x = -37 + q * 12;
              const w = 68 - 4.9 * j;
              dash(c, x - w, h, x + w, h, n ? '#ffe59682' : '#2116429e', 6);
              dash(c, x + 18, h + 3, x + w + 11, h + 3, j % 3 === 0 ? '#ff736cb0' : '#ffe48887', 2.6);
            }
          }
          boats[n](c);
          if (big) {
            for (let i = 0; i < 10; i++) {
              const phase = (t * 0.43 + i * 0.153) % 1;
              const d = phase * 244;
              const x = 102 - d;
              const y = 27 + 23 * phase + 5 * sin(t * 2 + i);
              dash(c, x - 13, y, x + 24 * (1 - phase), y, n ? '#ffd891da' : '#e08454a0', 3.7);
            }
          }
          if (swing > 0.4) {
            gleam(c, -34, -294, 18 + 9 * cos(t * 2.1), lemon);
            for (let i = 0; i < 4; i++) gleam(c, -60 + i * 31, 14, 9, sun);
          }
        });
      }
    },
  };
}
function mixPosition(from, to, age) {
  const u = ease(age / 2.18);
  return from + (to - from) * (u + 0.052 * sin(PI * u));
}
