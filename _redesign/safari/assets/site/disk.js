/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three hours of dusk and the night sky. Only prepare the next
// print when idle. Keep at most the two views entering or leaving the eye.
import { place, oval, random, bloom, cos, sin, PI, TAU, min, max, wash, paper } from './paintbox.js';
import { acacia, grasses, moon, night, jade, print, dark } from './reserve.js';

export function star(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x, y - r);
  for (let i = 0; i < 4; i++) {
    const a = i * PI * 0.5;
    c.quadraticCurveTo(x, y, x + r * cos(a), y + r * sin(a));
  }
  c.fill();
}
export function pool(c, x, y, r, stroke, w = 2) {
  oval(c, x, y, r, r * 0.14, null, 0, stroke, w);
}

const colours = [
  null,
  ['#da4d39', '#ff8b40', '#ffdb77', '#f8873f', '#fa6240'],
  ['#b53443', '#e96033', '#ffb242', '#ff7837', '#713148'],
  ['#3d2360', '#773153', '#ea4b46', '#ffa35f', '#3d2355'],
  ['#13304b', '#1d4477', '#1f7e88', '#58bcab', '#ec865d'],
];
function horizon(c, i, r) {
  const day = i < 3;
  const dusk = i === 3;
  const y = [0, 97, 101, 146, 167][i];
  const x = day ? (i === 1 ? -127 : 115) : dusk ? -118 : 149;
  const sy = i === 4 ? -152 : dusk ? -116 : -82;
  const radius = i === 4 ? 62 : dusk ? 127 : 159;
  c.fillStyle = wash(c, 0, -307, 0, 313, ...colours[i]);
  c.fillRect(-316, -312, 632, 624);
  if (i > 2) {
    c.fillStyle = bloom(c, 0, -130, 310, '#bddbf842', '#83b9ca00');
    c.fillRect(-315, -310, 630, 620);
    for (let n = 0; n < (dusk ? 91 : 206); n++) {
      const X = r() * 620 - 310,
        Y = r() * 417 - 317;
      const colour = n % 8 === 0 ? '#ffb287' : '#fffbd2';
      if (n % 9 === 0) star(c, X, Y, r() * 5 + 1, colour);
      else oval(c, X, Y, r() + 0.44, r() + 0.39, colour);
    }
  }
  c.fillStyle = bloom(c, x, sy, radius * 1.41, day ? '#ffc455' : dusk ? '#ffaf6d' : '#fffeac93', '#ffcb8a00');
  c.fillRect(-316, -315, 632, 630);
  oval(
    c,
    x,
    sy,
    radius,
    radius,
    i === 4 ? moon : wash(c, 0, sy - radius, 0, sy + radius, moon, dusk ? '#ff9d61' : '#ffcc50'),
  );
  if (i === 4) {
    for (const [dx, dy, k] of [
      [18, -14, 16],
      [30, 9, 9],
      [-20, 18, 14],
      [-9, -34, 7],
      [-39, -9, 8],
      [-33, -22, 4],
    ])
      oval(c, x + dx, sy + dy, k, k, '#edac613f');
  } else {
    for (let n = 0; n < 18; n++) {
      const x = r() * 620 - 325,
        y = -231 + r() * 228;
      c.fillStyle = n % 2 ? '#ffded05e' : '#e856473d';
      c.fillRect(x, y, r() * 177 + 25, 1 + r() ** 2 * 4);
    }
  }
  // Flat-topped kopjes behind the water.
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.moveTo(-330, 360);
    const base = y + 37 * j - 109;
    for (let n = -35; n <= 35; n++) {
      let dy = 37 * sin(n * 0.133 + 2 * j + 2 * i) + 29 * cos(n * 0.29 + 3 * i) + r() * 3;
      if (dy < -18) dy = -18 + (dy + 18) * 0.21;
      c.lineTo(n * 10, base + dy);
    }
    c.lineTo(330, 358);
    c.closePath();
    c.fillStyle = (
      i === 4
        ? ['#218284', '#186372', '#154159']
        : day
          ? ['#e25c36', '#ba4233', '#77303c']
          : ['#b03d4a', '#723059', '#482342']
    )[j];
    c.fill();
  }
  for (let n = 0; n < 5; n++) {
    acacia(
      c,
      -268 + r() * 533,
      y + 19,
      0.093 + r() * 0.14,
      i === 4 ? '#164459' : day ? '#6a2a3a' : '#472147',
      536 + n * 13,
      false,
    );
  }
  acacia(
    c,
    i === 1 ? -247 : 221,
    y + 24,
    i === 1 ? 0.56 : 0.69,
    i === 4 ? '#152e43' : day ? '#562635' : '#43213b',
    1014,
  );
  if (i === 1) acacia(c, 271, y + 11, 0.85, '#612c36', 998);
  if (i === 3) {
    grasses(c, -314, 314, 196, 147, '#492339', 283, 118);
    grasses(c, -314, 314, 213, 119, night, 228, 947);
    grasses(c, -257, 237, 222, 49, night, 151, 779);
    grasses(c, -184, 121, 243, 39, '#532442', 97, 318);
  } else {
    const flat = i === 1;
    c.fillStyle = flat
      ? wash(c, 0, y, 0, 366, '#ffad3f', '#ff8646', '#c84740')
      : i === 4
        ? wash(c, 0, y, 0, 300, '#4ebfae', '#356481', dark)
        : wash(c, 0, y, 0, 310, '#ed7843', '#983944', '#59263c');
    c.fillRect(-310, y, 620, 329 - y);
    for (let l = 0; l < 148; l++) {
      const yy = y + 3 + (319 - y) * r();
      c.fillStyle = l % 6 === 0 ? '#14283a37' : i === 4 ? '#c2ebcb7c' : '#ffdb805e';
      const x = l % 2 === 0 ? -330 + r() * 646 : -152 + r() * 204;
      c.fillRect(x, yy, r() ** 2 * 124 + 19, 1 + r() * 1.94);
    }
  }
  if (i === 1) {
    // A spit of orange sand keeps the hooves out of the pool.
    oval(c, -224, 136, 292, 28, '#5a2633', -0.014);
    grasses(c, -317, 29, 139, 42, '#762837', 195, 619);
  }
  if (i === 4) {
    oval(c, -245, 191, 386, 29, '#17253a');
    grasses(c, -316, 128, 199, 41, night, 197, 134);
  }
  grasses(c, -320, 320, 322, 69, i === 4 ? dark : night, 159, 1003);
}

function disk(i, density, low) {
  return paper(
    650,
    650,
    (c) => {
      const r = random(33624 + i * 214);
      c.translate(325, 325);
      oval(c, 0, 0, 308, 308, null, 0, i === 4 ? jade : '#f6be74', 2.5);
      oval(c, 0, 0, 312, 312, null, 0, i === 4 ? '#226471' : '#823e3a', 1.4);
      c.save();
      c.beginPath();
      c.arc(0, 0, 299, 0, TAU);
      c.clip();
      horizon(c, i, r);
      place(c, -310, -310, 0, 1, () => print(c, 620, 620, low ? 1377 : 4096, 537 + i));
      c.restore();
    },
    density,
  );
}
export function plates(s) {
  const stored = new Map();
  function use(i) {
    const v = s.frame(i);
    if (!stored.has(i)) {
      if (stored.size > 1) stored.delete(stored.keys().next().value);
      const d = (min(v.w, v.h) * s.sharp) / 650;
      stored.set(i, disk(i, min(s.low ? 0.78 : 1.44, max(0.47, d)), s.low));
    }
    return stored.get(i);
  }
  return use;
}
