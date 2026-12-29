/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water in each strip reflects the colour just above it. Cut a long
// contour across all its neighbours, then put the rice and the
// footpath on the lower bank. Print the hillside once per size.
import {
  backedBy,
  random,
  sin,
  cos,
  TAU,
  max,
  min,
  oval,
  brush,
  line,
  paper,
  bloom,
  wash,
  place,
} from './paintbox.js';
export const deep = '#051a2a',
  shell = '#fff7ad',
  gold = '#ffd86d';
export function lamp(c, x, y, r, tint = '#f8fd58', lum = 1) {
  c.save();
  c.globalAlpha *= lum;
  c.fillStyle = bloom(c, x, y, r, tint + 'ca', tint + '4a', tint + '17', tint + '00');
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  oval(c, x, y, max(0.53, r * 0.094), max(0.53, r * 0.094), shell);
  c.restore();
}
function lane(c, roll, w, h, i) {
  const z = i / 10;
  const start = (0.6 + z * 0.36) * h;
  const step = h * (0.02 + z * 0.068);
  const phase = i * 0.63 + 0.38;
  const y = (x) => {
    const u = x / w;
    return (
      start +
      step * (sin(phase + u * 6.2) + 0.54 * cos(u * 13 + phase * 1.25) - 0.17 * sin(34 * u - 2) * z) +
      h * z * 0.021 * sin(20 * u + 3)
    );
  };
  const trace = (offset) => {
    c.beginPath();
    c.moveTo(-4, y(0) + offset);
    for (let j = 0; j <= 180; j++) {
      const x = (w * j) / 180;
      c.lineTo(x, y(x) + offset);
    }
    c.lineTo(w + 1, h + 5);
    c.lineTo(-4, h + 5);
    c.closePath();
  };
  const k = max(0.5, min(w, h) / 780);
  trace(0);
  c.fillStyle = wash(
    c,
    0,
    start - step,
    w,
    start + step,
    '#104260',
    '#3b8190',
    '#25586b',
    '#155270',
    '#306d77',
  );
  c.fill();
  trace(step * 0.46 + 1);
  c.fillStyle = wash(c, 0, start, 0, start + step, '#1b7066', '#0d584c', '#092c42');
  c.fill();
  const ink = ['#f2d6917f', '#a3f2ea5c', '#5498a4ab', '#b9ef928b'];
  for (let j = 0; j < w * 0.38; j++) {
    const x = roll() * w;
    const a = y(x);
    const b = roll() * 0.58;
    c.fillStyle = ink[j % 4];
    c.fillRect(x, a + b * step, roll() * 11 * k, 0.26 + roll() * 1.05 * k);
  }
  // The thin, dark paths link the terraces even at a small scale.
  c.strokeStyle = '#0c4650';
  c.lineWidth = max(1.2, 2.15 * k);
  trace(step * 0.45);
  c.stroke();
  c.strokeStyle = '#d7eb8899';
  c.lineWidth = 0.86 * k;
  trace(step * 0.38);
  c.stroke();
  const rice = 1 + z * 5;
  c.strokeStyle = i % 2 ? '#7cc579' : '#8da468';
  c.lineWidth = max(0.63, 0.95 * k);
  c.beginPath();
  for (let j = 0; j < w / k / 2; j++) {
    const x = roll() * w,
      t = y(x) + step * 0.53;
    c.moveTo(x, t);
    c.lineTo(x + k * (roll() - 0.54) * 3.4, t - k * rice * (0.4 + roll()));
  }
  c.stroke();
}

function house(c, x, y, k, roll) {
  place(c, x, y, 0, k, () => {
    for (const i of [-1, 0, 1]) c.fillRect(i * 14 - 1, 0, 2.2, 10 + roll() * 6);
    c.fillStyle = '#27375d';
    c.fillRect(-17, -21, 34, 22);
    c.fillStyle = '#191e42';
    c.fillRect(-19, -4, 38, 6);
    c.fillStyle = '#fea35a';
    c.fillRect(-14, -13, 12, 9);
    c.fillRect(7, -14, 3, 8);
    c.fillStyle = '#432c3a';
    c.fillRect(-9, -14, 1.5, 11);
    brush(c, 'M-25 -17Q-19 -17 -4 -32L16 -30L25 -16Z', '#162d48', deep, 1.8);
    line(c, 'M-24 -17Q-12 -18 -4 -32L16 -30', '#7ad7cd', 1.4);
    lamp(c, -9, -11, 19, '#ff9a28', 0.62);
  });
}

function lunar(c, rad) {
  const roll = random(851);
  const moon = rad * 3.2;
  const my = moon;
  lamp(c, moon, my, rad * 3.2, '#a2e8db', 0.17);
  oval(c, moon, my, rad, rad, wash(c, moon, my - rad, moon, my + rad, '#efffcf', '#97d2be'));
  for (let j = 0; j < 73; j++) {
    const a = roll() * TAU,
      r = rad * 0.88 * roll();
    oval(c, moon + cos(a) * r, my + sin(a) * r, roll() * rad * 0.12, roll() * rad * 0.11, '#5ca8a515');
  }
}
function ridge(c, w, h, roll) {
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    c.beginPath();
    c.moveTo(0, h);
    for (let j = 0; j <= 250; j++) {
      const u = j / 250;
      const y =
        h *
        (0.352 +
          0.22 * k +
          0.068 * sin(u * 11 + i * 2) +
          0.033 * sin(u * 21 + i * 1.42) +
          0.028 * cos(u * 40 + i * 6.95) +
          0.007 * roll());
      c.lineTo(w * u, y);
    }
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = wash(
      c,
      0,
      h * (0.237 + 0.21 * k),
      0,
      0.73 * h,
      i > 4 ? '#112846' : '#1e4670',
      i > 4 ? '#116160' : '#289798',
    );
    c.fill();
  }
  for (let j = 0; j < 37; j++) {
    c.fillStyle = '#a9ffde12';
    c.beginPath();
    const x = roll() * w,
      y = (0.2 + roll() * 0.345) * h;
    c.ellipse(x, y, w * (roll() * 0.25 + 0.032), h * (0.002 + 0.004 * roll()), -0.06, 0, TAU);
    c.fill();
  }
}
// The tapered blade curves back along a finer inner rib.
export function blade(c, x, y, a, k, dark, side = 1) {
  place(c, x, y, a, k, () => {
    c.scale(side, 1);
    brush(c, 'M-5 5Q-11 -114 67 -194Q16 -102 5 2Z', dark);
    line(c, 'M-1 -4Q-4 -110 66 -194', '#89e9aa3d', 1.6);
  });
}

export function terraces(s) {
  const { W: w, H: h } = s;
  const roll = random(792),
    k = min(w, h) / 760;
  // The edition for small GPUs has a single, capped background plate.
  const rad = min(w, h) * 0.061;
  const width = rad * 6.4;
  const moon = paper(width, width, (c) => lunar(c, rad), min(1.4, s.sharp));
  const tile = paper(
    w,
    h,
    (c) => {
      c.fillStyle = wash(c, 0, 0, 0, h, '#04122c', '#104474', '#67cab0', '#21385d', '#062335');
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 420; j++) {
        const x = roll() * w,
          y = roll() * 0.37 * h;
        const r = roll();
        if (r > 0.968) lamp(c, x, y, 6 * k + 3, '#b1daf9', 0.57);
        else oval(c, x, y, 0.3 + r * k, 0.3 + r * k, '#f5ffd592');
      }
      ridge(c, w, h, roll);
      for (let i = 0; i < 11; i++) {
        lane(c, roll, w, h, i);
        if (i === 1 || i === 3) {
          for (let j = 0; j < (i === 1 ? 7 : 4); j++) {
            const x = w * ((i === 1 ? 0.25 : 0.8) + 0.145 * (roll() - 0.5));
            const y = h * (0.577 + i * 0.027 + roll() * 0.02);
            c.fillStyle = deep;
            house(c, x, y, (0.46 + i * 0.109 + roll() * 0.43) * k, roll);
          }
        }
      }
      c.fillStyle = wash(c, 0, 0.64 * h, 0, h, '#01183600', '#04172f87', '#051829');
      c.fillRect(0, 0.64 * h, w, 0.36 * h);
      // Dark banks frame the open valley, with a few shoots catching the light.
      for (const side of [-1, 1]) {
        for (let j = 0; j < 158; j++) {
          const u = roll() ** 1.86;
          const x = w * (side < 0 ? 0.43 * u : 1 - 0.43 * u);
          const a = (0.66 * roll() - 0.48) * -side;
          const z = (min(h, w * 1.34) / 755) * (0.28 + roll() * (1.86 - 1.69 * u));
          blade(c, x, h * 1.03, a, z, j % 6 === 0 ? '#0b5250' : j > 41 ? '#031a29' : '#062d3d', -side);
        }
      }
      c.fillStyle = bloom(c, w * 0.5, h * 0.42, max(w, h) * 0.73, '#03071908', '#00163016', '#020b24a6');
      c.fillRect(0, 0, w, h);
      // A very fine two-colour grain without per-pixel work.
      for (let i = 0; i < min(44000, w * h * (s.low ? 0.011 : 0.034)); i++) {
        c.fillStyle = i & 1 ? '#ebfcd915' : '#050c2921';
        c.fillRect(roll() * w, roll() * h, 0.63 + roll(), 0.47 + roll() * 0.46);
      }
    },
    min(s.sharp, s.low ? 0.93 : 1.57),
  );
  function draw(c, shade) {
    c.drawImage(tile, 0, 0, w, h);
    if (shade < 1) {
      c.save();
      c.globalAlpha = 1 - shade;
      c.drawImage(moon, w * 0.78 - width / 2, h * 0.196 - width / 2, width, width);
      c.restore();
    }
    if (shade > 0) {
      c.fillStyle = 'rgba(1,11,35,' + shade * 0.61 + ')';
      c.fillRect(0, 0, w, h);
    }
  }
  return backedBy(draw, moon, tile);
}
