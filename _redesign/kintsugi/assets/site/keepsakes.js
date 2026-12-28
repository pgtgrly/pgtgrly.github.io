/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things in the jar. Each set has its own motion. Only the
// spelling tiles need new glaze, and only while that app is in sight.
import { cos, sin, ease, TAU, PI, min, paper, wash } from './paintbox.js';
import { tilesFor } from './words.js';
import { pose } from './pose.js';
import { cushion } from './mould.js';
import { wheel, coil, brass, porcel, red } from './wheel.js';
import { clay } from './clay.js';
import { enamel } from './casket.js';

const china = [0.831, 0.933, 0.992],
  peach = [1, 0.626, 0.39],
  jade = [0.078, 0.415, 0.459];
function brush(letter, late) {
  return paper(108, 108, (c) => {
    c.fillStyle = late ? '#8b2f1b' : '#fcdf91';
    c.fillRect(0, 0, 108, 108);
    c.beginPath();
    c.roundRect(7, 7, 94, 94, 16);
    c.fillStyle = late
      ? wash(c, 0, 0, 0, 111, '#ffd76e', '#e67726')
      : wash(c, 0, 0, 0, 111, '#fffaef', '#f9e5c6');
    c.fill();
    c.strokeStyle = '#8f471e';
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = late ? '#5a1d1c' : '#0d2242';
    c.font = '700 76px "BIZ UDPMincho",serif';
    c.textAlign = 'center';
    c.fillText(letter, 54, 82, 79);
  });
}
function magnet() {
  const g = clay();
  g.grid(28, 14, (u, v) => {
    const a = u * PI,
      b = v * TAU;
    const x = -cos(a),
      y = -sin(a),
      r = 0.104 + 0.057 * cos(b);
    return [
      [x * r, y * r, 0.066 * sin(b)],
      [x * cos(b), y * cos(b), sin(b)],
      [u, v],
    ];
  });
  return g;
}
const drop = [
  [-0.081, 0],
  [-0.076, 0.027],
  [-0.062, 0.047],
  [-0.049, 0.058],
  [-0.027, 0.065],
  [-0.009, 0.06],
  [0.03, 0.045],
  [0.081, 0.015],
  [0.127, 0],
];
export function keepsakes(d, h) {
  const { round, soft } = h;
  let app,
    tiles = [];
  let die, magnetArc, washer, halo, rain;
  function spell(p, t, elapsed) {
    die ??= d.mesh(cushion(0.281, 8));
    const distance = min(0.238, 1.49 / tiles.length);
    for (const [i, piece] of tiles.entries()) {
      const a = piece.late ? ease((elapsed - 0.54 - 0.089 * i) / 0.31) : ease((elapsed - 0.079 * i) / 0.24);
      if (a < 0.001) continue;
      const x = (i - (tiles.length - 1) * 0.5) * distance;
      const y = 0.033 * cos(t * 3.15 - i * 0.8) - x * x * 0.107 - 0.16 * (1 - a);
      const k = distance * 0.471;
      d.piece(
        die,
        pose(
          p,
          x,
          y,
          0.646 - x * x * 0.26,
          [k, k * 1.15 * a, k * 0.62],
          -0.24,
          x * 0.35,
          0.12 * cos(t * 2 + i),
        ),
        porcel,
        0,
        piece.skin,
      );
    }
  }
  function attract(p, t, tint) {
    washer ??= coil(d, 0.072, 0.026, 28);
    magnetArc ??= d.mesh(magnet());
    const m = pose(p, 0, -0.009, 0.657, 1, -0.12, 0, 0.12 * sin(t * 4.1));
    d.piece(magnetArc, m, red);
    for (const sign of [-1, 1]) {
      soft(m, red, sign * 0.104, 0.036, 0, [0.058, 0.063, 0.068]);
      soft(m, porcel, sign * 0.104, 0.118, 0, [0.059, 0.038, 0.068]);
      for (let j = 0; j < 3; j++) {
        const a = t * 5 - j * 0.63 + sign;
        const x = 0.262 + j * 0.157 + 0.074 * (1 + cos(a));
        const g = pose(
          p,
          x * sign,
          0.063 * sin(a),
          0.486 + 0.034 * cos(t + j),
          1,
          1 + 0.74 * sin(a * 1.05),
          0.126 * sign,
          j * 0.93,
        );
        d.piece(washer, g, j === 1 ? tint : brass, j === 1 ? 0 : 1);
      }
    }
  }
  function orbit(p, t, tint) {
    halo ??= coil(d, 0.586, 0.012);
    const point = pose(p, 0, 0, 0.451, 1, -0.09 + 0.088 * cos(t * 1.64));
    soft(point, tint, 0, 0, 0, 0.139, 0, 0.116, 1.65 * t, 0.71);
    soft(point, brass, 0, 0.017, 0.135, 0.082, 1, 0, 1.73 * t, 0.78);
    for (let j = 0; j < 2; j++) {
      const ring = pose(
        point,
        0,
        0,
        0,
        j ? 0.76 : 1,
        0.175 + 0.065 * cos(j + t * 1.28),
        0,
        (j ? -0.205 : 0.174) * sin(t * 1.43),
      );
      d.piece(halo, ring, brass, 1);
      for (let i = 0; i < 3; i++) {
        const a = t * (j ? -2.5 : 1.85) + (i * TAU) / 3;
        round(
          ring,
          i === 1 ? peach : i === 2 ? china : tint,
          0.586 * cos(a),
          0,
          0.586 * sin(a),
          i ? 0.058 : 0.087,
        );
      }
    }
  }
  function pour(p, t, tint) {
    rain ??= d.mesh(wheel(drop, 23));
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 0.143;
      const v = (t * (0.88 + 0.13 * sin(7 * j)) + 0.461 * j) % 1;
      const k = 0.58 + 0.68 * sin(v * PI);
      const q = pose(
        p,
        x + 0.022 * cos(t * 3.43 + j),
        0.273 - 0.668 * v * v,
        0.489 + x * 0.093,
        [k, k * (0.85 + 0.696 * v), k],
        0,
        0,
        0.17 * sin(t * 2.84 + 5 * j),
      );
      d.piece(rain, q, j % 3 === 2 ? china : j % 3 === 1 ? tint : jade);
      for (let i = 0; i < 3; i++) {
        const b = (v + 0.261 * i) % 1;
        round(p, brass, x + 0.064, 0.243 - 0.49 * b * b, 0.537, 0.014 + 0.008 * i, 1);
      }
    }
  }
  function flowers(p, t, tint) {
    for (let j = -2; j < 3; j++) {
      const q = pose(p, j * 0.277, 0.04 * cos(t * 3.4 + j), 0.52, 0.97, 0, t * 0.312 + j, t * 0.974);
      for (let n = 0; n < 5; n++) {
        const a = (n * TAU) / 5;
        round(
          q,
          j % 2 === 0 ? tint : porcel,
          0.076 * cos(a),
          0.076 * sin(a),
          0,
          [0.058, 0.047, 0.026],
          0,
          0,
          0,
          a,
        );
      }
      round(q, brass, 0, 0, 0.022, 0.041, 1);
    }
  }
  return (s, base, a, age) => {
    const selected = s.app;
    if (app !== selected) {
      for (const tile of tiles) tile.skin.free();
      tiles = tilesFor(selected).map((tile) => ({
        late: tile.late,
        skin: d.texture(brush(tile.letter, tile.late)),
      }));
      app = selected;
    }
    if (a < 0.05) return;
    const rise = ease(a);
    const grouping = pose(base, 0, -0.495 + 0.484 * rise, 0, [0.84 + 0.16 * rise, 0.51 + 0.49 * rise, 0.92]);
    const tint = enamel(app);
    const t = s.t;
    if (tiles.length) spell(grouping, t, s.calm ? 10 : age);
    else if (app?.motion === 'attract') attract(grouping, t, tint);
    else if (app?.motion === 'orbit') orbit(grouping, t, tint);
    else if (app?.motion === 'pour') pour(grouping, t, tint);
    else flowers(grouping, t, tint);
  };
}
