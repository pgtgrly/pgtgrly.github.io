/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The destination panel changes what travels, as well as the line colour.

import { PI, cos, sin, max, min, place, oval, brush, line, wash } from './paintbox.js';
import { gold, night, black, white, ivory, honey, blue, pink, point, box, rule, print } from './press.js';

// Two cars on opposite tracks, a pair of horseshoe couplers and a spark
// when the circuits close. The lever winds them back for the next run.
function cab(c, j) {
  const body = j ? pink : blue;
  const light = j ? '#ff5962' : '#48c3ee';
  box(c, -54, -29, 96, 49, 11, white, black, 4);
  box(c, -51, -27, 90, 22, 7, body);
  box(c, -51, 6, 90, 11, 1, body);
  for (let i = 0; i < 3; i++) box(c, -45 + 27 * i, -21, 20, 18, 3, j ? ivory : gold);
  for (const d of [-1, 1]) {
    point(c, d * 26, 22, 10, black);
    point(c, d * 26, 22, 5.5, ivory);
  }
  rule(c, 24, -5, 56, -5, body, 13);
  line(c, 'M68 -27H55Q34 -27 34 -6Q34 18 55 18H68', light, 15);
  for (const y of [-27, 18]) rule(c, 61, y, 70, y, white, 15);
}
function coupled() {
  const twin = print(174, 88, cab, 1.15, 2);
  return (c, t, open, wave) => {
    const phase = t * 1.28 + open * PI;
    const pull = 0.5 - 0.5 * cos(phase);
    const gap = 4 + 185 * (1 - pull) ** 1.47;
    rule(c, -355, 34, 355, 34, '#557fb5', 4);
    for (let i = -10; i <= 10; i++) rule(c, 33 * i, 35, 33 * i, 44, i % 2 ? ivory : gold, 5.6);
    const size = 0.87 + 0.071 * wave;
    for (let j = 0; j < 2; j++) {
      const d = j ? 1 : -1;
      const x = d * (gap + size * 76);
      place(c, x, 5, (1 - pull) * 0.03 * d, size, () => {
        c.scale(-d, 1);
        twin(c, 0, 0, j);
        for (let n = 0; n < 3; n++) {
          const k = (0.91 * t + 0.93 * open + 0.28 * n) % 1;
          c.globalAlpha *= 1 - 0.5 * k;
          box(c, -73 - 52 * k, 23 * n - 28, 7 + 29 * k, 6, 3, j ? pink : '#52cbff');
        }
      });
    }
    if (gap < 15) {
      const r = 1 - (gap - 4) / 11;
      place(c, 0, 0, 0.11 * sin(4 * t), r, () => {
        brush(c, 'M4 -47L-19 3L-5 1L-12 38L20 -12L5 -9L16 -47Z', gold, black, 4);
      });
    }
  };
}

// A tiny double-track planetarium, with the nearer and farther cars
// passing on opposite sides of the brass sun.
function sphere(c) {
  point(c, 0, 0, 36, wash(c, -20, -36, 28, 22, '#fff1ca', '#e48feb', '#944dd1', '#453698'), ivory, 3);
  oval(c, 0, 0, 51, 12, null, -0.29, gold, 5.6);
  point(c, -12, -17, 7.2, ivory);
  point(c, -20, -9, 3.8, ivory);
}
function satellite(c, j) {
  const hue = j ? '#f497dd' : '#cab7ff';
  box(c, -24, -14, 48, 29, 13, hue, black, 3.7);
  rule(c, -11, -1, 13, -1, night, 14);
  for (let i = -1; i <= 1; i++) point(c, 10 * i, -1, 3.5, white);
  point(c, 24, 0, 6, gold, black, 1.6);
}
function station() {
  const globe = print(116, 87, sphere, 1.17);
  const tram = print(74, 46, satellite, 1.19, 2);
  return (c, t, open, wave) => {
    const run = 1.34 * t + open * 2.81 + wave * 0.14;
    const inner = 157 + 51 * open;
    for (let j = 0; j < 39; j++) {
      const spin = j * 4.83;
      point(c, 338 * cos(spin), 48 * sin(7.11 * spin), 1.44 + 1.3 * cos(run + j), j % 3 === 0 ? gold : ivory);
    }
    oval(c, 0, 0, inner, 29, null, 0.058, '#f0a6d9', 4);
    oval(c, 0, 0, 307, 41, null, -0.04, '#9f91ff', 4);
    for (const layer of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const a = (j % 2 ? -run : run) + j * 1.57;
        const forward = sin(a);
        if (layer * forward < 0) continue;
        const tilt = j % 2 ? 0.041 : -0.058;
        const x = (j % 2 ? 307 : inner) * cos(a);
        const y = (j % 2 ? 41 : 29) * forward - x * tilt;
        const angle = Math.atan2(41 * cos(a), (j % 2 ? -307 : -inner) * forward);
        place(c, x, y, angle, 0.84 + 0.21 * forward, () => {
          if (j % 2) c.scale(-1, 1);
          tram(c, 0, 0, j % 2);
        });
      }
      if (layer < 0) place(c, 0, 0, 0.24 * sin(run), 1.02 + 0.15 * open, () => globe(c));
    }
  };
}

// Dry amber sand and a row of blue pressure tubes. Each tide sends a
// travelling wave across the enamel level indicators in front.
function sluice(c) {
  for (let i = -8; i <= 8; i++) {
    const x = 41 * i;
    box(c, x - 15, -47, 30, 94, 11, '#0e385c', '#1397aa', 3);
    rule(c, x - 9, 41, x - 9, -39, '#bafad9ac', 2.2);
  }
}
function tide() {
  const tank = print(714, 103, sluice, 0.91);
  return (c, t, open, wave) => {
    tank(c);
    for (let i = -8; i <= 8; i++) {
      const x = 41 * i;
      const band = t * 2.41 + 0.59 * i + open * 3.7;
      const h = 21 + 35 * (1.17 + 0.93 * sin(band) + 0.28 * sin(0.61 * band));
      const level = min(78, max(13, h * 0.71 + open * 19));
      const sand = 4 + max(0, 11 + 13 * cos(3 * i + open * 1.31 + t * 0.44));
      box(c, x - 11, 42 - level, 22, level, 5, '#11c5d4');
      box(c, x - 11, 42 - min(level, sand), 22, min(level, sand), 4, i % 3 ? gold : honey);
      rule(c, x - 7, 44 - level, x + 6, 44 - level, white, 4);
      const s = (0.29 * i + 3 + t * (0.99 + 0.06 * (i % 3)) + open * 0.34) % 1;
      const y = -52 + (86 - level) * s * s;
      point(c, x + 3 * cos(band), y, 3.6 + 1.6 * wave, i % 2 ? ivory : gold);
    }
  };
}

export function departures() {
  const channels = { attract: coupled, orbit: station, pour: tide };
  const made = {};
  return (c, motion, t, open, wave) => {
    if (!Object.hasOwn(channels, motion)) return false;
    const draw = (made[motion] ??= channels[motion]());
    c.save();
    c.beginPath();
    c.rect(-371, -57, 742, 114);
    c.clip();
    draw(c, t, open, wave);
    c.restore();
    return true;
  };
}
