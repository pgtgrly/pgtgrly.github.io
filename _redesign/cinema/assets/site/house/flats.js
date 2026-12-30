/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scenery of the film, painted on boards as it was done: a sky, two rows of a city, a viaduct, the moon and some clouds.
// On the cloth it is only blue. Behind the cloth it has all its colours.
import { BOARDS, CITY, FRAMES, MOON, NEAR, SIDE, SKY } from './layers.js';
import { TAU, luck, mix } from './sums.js';

const S = SIDE;
function run(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  return g;
}
// a brush goes over it once more
function brushed(c, much, seed = 1) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 420; i++) {
    const x = S * luck(i + seed),
      y = S * luck(i + seed + 71),
      l = 20 + 60 * luck(i + seed + 3);
    c.strokeStyle = `rgba(${luck(i + 5) > 0.5 ? '255,240,210' : '20,10,40'},${much * luck(i + 11)})`;
    c.lineWidth = 2 + 7 * luck(i + 17);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + l * 0.5, y + 5 * (luck(i) - 0.5), x + l, y + 8 * (luck(i + 9) - 0.5));
    c.stroke();
  }
  c.restore();
}
function sky(c) {
  c.fillStyle = run(c, 0, 0, 0, S, [
    [0, '#0d1c4a'],
    [0.34, '#1f4f8c'],
    [0.58, '#4f8fae'],
    [0.74, '#f0b887'],
    [0.86, '#f27a4c'],
    [1, '#a63a4a'],
  ]);
  c.fillRect(0, 0, S, S);
  // long flat clouds, rolled at their ends
  for (let i = 0; i < 13; i++) {
    const y = 60 + i * 30 + 12 * luck(i),
      x = S * luck(i * 3 + 1),
      l = 90 + 170 * luck(i + 5),
      k = y / S;
    c.lineCap = 'round';
    for (const [w, a, dy] of [
      [18, 0.35, 5],
      [13, 0.8, 0],
      [5, 0.9, -4],
    ]) {
      c.strokeStyle =
        dy < 0
          ? `rgba(255,${mix(236, 220, k)},${mix(220, 170, k)},${a})`
          : dy
            ? `rgba(20,20,70,${a})`
            : `rgba(${mix(90, 250, k)},${mix(130, 160, k)},${mix(180, 130, k)},${a})`;
      c.lineWidth = w * (0.6 + k * 0.6);
      for (const off of [-S, 0, S]) {
        c.beginPath();
        c.moveTo(x + off - l / 2, y + dy);
        c.bezierCurveTo(x + off - l / 4, y + dy - 7, x + off + l / 4, y + dy + 6, x + off + l / 2, y + dy);
        c.stroke();
      }
    }
  }
  for (let i = 0; i < 46; i++) {
    c.fillStyle = `rgba(255,246,214,${0.5 + 0.5 * luck(i)})`;
    const x = S * luck(i + 21),
      y = 200 * luck(i + 33) ** 1.4,
      r = 0.9 + 1.7 * luck(i + 2);
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const q = k % 2 ? r * 0.45 : r * 1.7;
      c.lineTo(x + Math.cos((k * TAU) / 8) * q, y + Math.sin((k * TAU) / 8) * q);
    }
    c.fill();
  }
  brushed(c, 0.1);
}
// a row of houses with towers and lit windows. Everything under it is solid
function city(c, { base, tall, seed, wall, shade, roof, lit, wide }) {
  let x = -10,
    i = 0;
  while (x < S + 10) {
    const r = (k) => luck(seed + i * 7 + k),
      w = wide * (0.55 + 0.8 * r(1)),
      h = tall * (0.45 + 0.6 * r(2) ** 1.4),
      y = base - h,
      kind = Math.floor(r(3) * 6);
    c.fillStyle = run(c, x, 0, x + w, 0, [
      [0, wall[1]],
      [0.35, wall[0]],
      [1, shade],
    ]);
    c.fillRect(x, y, w, S - y);
    c.fillStyle = roof;
    c.beginPath();
    if (kind === 0) {
      c.moveTo(x - 4, y);
      c.lineTo(x + w / 2, y - w * 0.8);
      c.lineTo(x + w + 4, y);
    } else if (kind === 1) {
      c.ellipse(x + w / 2, y, w * 0.48, w * 0.55, 0, Math.PI, TAU);
      c.rect(x + w / 2 - 1.6, y - w * 0.85, 3.2, w * 0.4);
    } else if (kind === 2) {
      for (let k = 0; k < 4; k++) c.rect(x + (k * w) / 4 + 1, y - 9, w / 6, 10);
    } else if (kind === 3) {
      c.rect(x + w * 0.2, y - 24, w * 0.6, 25);
      c.moveTo(x + w * 0.14, y - 24);
      c.lineTo(x + w * 0.5, y - 70);
      c.lineTo(x + w * 0.86, y - 24);
    } else if (kind === 4) {
      c.rect(x - 3, y - 5, w + 6, 8);
      c.rect(x + w * 0.62, y - 26, w * 0.16, 24);
    } else {
      c.moveTo(x - 3, y);
      c.quadraticCurveTo(x + w / 2, y - 34, x + w + 3, y);
    }
    c.fill();
    const step = wide * 0.24;
    for (let yy = y + step * 0.6; yy < base + 60; yy += step * 1.35)
      for (let xx = x + step * 0.5; xx < x + w - step * 0.6; xx += step) {
        const on = luck(xx * 3.1 + yy * 1.7 + seed) > 0.52;
        c.fillStyle = on ? lit : 'rgba(18,14,44,.55)';
        c.beginPath();
        c.roundRect(xx, yy, step * 0.42, step * 0.72, [step * 0.2, step * 0.2, 0, 0]);
        c.fill();
      }
    x += w - 1;
    i++;
  }
}
function far(c) {
  city(c, {
    base: 420,
    tall: 190,
    seed: 3,
    wall: ['#7d8fc0', '#a9b2d2'],
    shade: '#4f5f9c',
    roof: '#3d4a86',
    lit: '#ffdf90',
    wide: 48,
  });
  brushed(c, 0.12, 5);
}
function near(c) {
  city(c, {
    base: 330,
    tall: 250,
    seed: 47,
    wall: ['#b8564c', '#e59a72'],
    shade: '#6b2c50',
    roof: '#3a2358',
    lit: '#ffd46c',
    wide: 82,
  });
  // arches of a viaduct before them
  c.fillStyle = run(c, 0, 330, 0, S, [
    [0, '#e0a878'],
    [0.2, '#a8605a'],
    [1, '#4b2448'],
  ]);
  c.fillRect(0, 336, S, S - 336);
  c.fillStyle = '#f3c48e';
  c.fillRect(0, 330, S, 9);
  c.fillStyle = '#5e2c4c';
  c.fillRect(0, 346, S, 5);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.roundRect(i * 128 + 18, 372, 92, 220, [46, 46, 0, 0]);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  c.strokeStyle = 'rgba(70,30,60,.6)';
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++)
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI + (k / 10) * Math.PI,
        x = i * 128 + 64;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * 46, 418 + Math.sin(a) * 46);
      c.lineTo(x + Math.cos(a) * 60, 418 + Math.sin(a) * 60);
      c.stroke();
    }
  brushed(c, 0.14, 9);
}
function moon(c) {
  // the moon in the left upper quarter, clouds in the others
  const g = c.createRadialGradient(108, 104, 8, 128, 128, 122);
  g.addColorStop(0, '#fffbe2');
  g.addColorStop(0.7, '#ffe49a');
  g.addColorStop(1, '#eeb45a');
  c.fillStyle = g;
  c.beginPath();
  c.arc(128, 128, 120, 0, 7);
  c.fill();
  for (const [x, y, r] of [
    [86, 92, 21],
    [160, 80, 13],
    [172, 148, 27],
    [104, 168, 17],
    [66, 142, 9],
    [136, 206, 12],
  ]) {
    // prettier-ignore
    c.fillStyle = 'rgba(206,140,66,.4)';
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,250,220,.7)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(x, y, r, 0.4, 2.6);
    c.stroke();
  }
  const cloud = (x, y, k) => {
    const puffs = [[-74, 12, 34], [-38, -14, 42], [6, -30, 50], [52, -10, 42], [84, 14, 30], [0, 16, 46]]; // prettier-ignore
    for (const [dy, colour, less] of [
      [7, '#7a5a94', 0],
      [0, '#e8d3df', 3],
      [-6, '#fff4ea', 12],
    ]) {
      c.fillStyle = colour;
      c.beginPath();
      for (const [a, b, r] of puffs) {
        c.moveTo(x + a * k + r * k, y + (b + dy) * k);
        c.arc(x + a * k, y + (b + dy) * k, Math.max(1, (r - less) * k), 0, 7);
      }
      c.fill();
    }
  };
  cloud(384, 128, 1);
  cloud(128, 390, 0.95);
  cloud(388, 390, 0.8);
}
// four pictures on a strip, one above the other, each with four holes on either side. They have no colour: the dye gives it
function frames(c) {
  c.fillStyle = '#0a0708';
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 4; i++) {
    const y = i * 128 + 6,
      x = 72,
      w = S - 144,
      h = 116,
      disc = (px, py, r, colour) => {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x + w * px, y + h * py, r * 2.42, r, 0, 0, 7); // the strip is narrower than the tile
        c.fill();
      };
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 9);
    c.clip();
    c.fillStyle = run(c, 0, y, 0, y + h, [
      [0, '#8d8780'],
      [0.62, '#ffffff'],
      [1, '#a39a90'],
    ]);
    c.fillRect(x, y, w, h);
    const black = '#17100f';
    if (i === 3) {
      // a face with a tall hat
      disc(0.5, 0.62, 30, black);
      c.fillRect(x + w * 0.32, y + 12, w * 0.36, 44);
      c.fillRect(x + w * 0.22, y + 48, w * 0.56, 8);
      disc(0.43, 0.6, 7, '#fff');
      disc(0.57, 0.6, 7, '#fff');
      c.fillRect(x + w * 0.2, y + 98, w * 0.6, 20);
    } else {
      disc(0.8, 0.24, 13, '#fff');
      c.fillStyle = '#4c4340';
      for (let k = 0; k < 7; k++) c.fillRect(x + k * 54, y + 56 - 30 * luck(k + 2), 44, 90);
      const r = [13, 22, 34][i];
      disc(0.42, 0.66, r, black);
      c.fillRect(x + w * 0.42 - r * 0.7, y + 74 - r * 1.75, r * 1.4, r);
      c.fillRect(x + w * 0.42 - r * 2.7, y + 84, r * 5.4, 40);
      disc(0.42, 0.66, r * 0.42, '#fff');
    }
    c.restore();
  }
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 16; i++)
    for (const x of [18, S - 54]) {
      c.beginPath();
      c.roundRect(x, i * 32 + 8, 36, 16, 5);
      c.fill();
    }
  c.globalCompositeOperation = 'source-over';
}
// the backs of the boards: laths, nails, and what somebody wrote there
function boards(c) {
  c.fillStyle = '#c99b62';
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    c.strokeStyle = `rgba(90,46,16,${0.08 + 0.18 * luck(i)})`;
    c.lineWidth = 1 + 2 * luck(i + 4);
    c.beginPath();
    const y = S * luck(i + 8);
    c.moveTo(0, y);
    c.bezierCurveTo(S / 3, y + 12 * (luck(i) - 0.5), S / 1.5, y - 10 * luck(i + 1), S, y);
    c.stroke();
  }
  for (const [x, y, w, h] of [
    [0, 0, S, 46],
    [0, S - 46, S, 46],
    [0, 0, 46, S],
    [S - 46, 0, 46, S],
    [233, 0, 46, S],
  ]) {
    // prettier-ignore
    c.fillStyle = 'rgba(40,16,8,.4)';
    c.fillRect(x + 5, y + 6, w, h);
    c.fillStyle = run(c, x, y, w > h ? x : x + w, w > h ? y + h : y, [
      [0, '#e6bd82'],
      [1, '#b07d46'],
    ]);
    c.fillRect(x, y, w, h);
  }
  c.fillStyle = '#4a4650';
  for (const x of [23, 256, S - 23]) for (const y of [23, S - 23]) for (const d of [-9, 9]) (c.beginPath(), c.arc(x + d, y + d * 0.6, 3.4, 0, 7), c.fill()); // prettier-ignore
}
export const flats = [
  [SKY, sky],
  [CITY, far],
  [NEAR, near],
  [MOON, moon],
  [FRAMES, frames],
  [BOARDS, boards],
];
