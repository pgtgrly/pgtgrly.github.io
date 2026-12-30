/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small world with a talk on it: a stage on top, a screen, somebody waving at it, and everyone who came standing round the bend.
import {
  TAU,
  between,
  bend,
  clamp,
  dice,
  disc,
  eyes,
  line,
  lump,
  mix,
  oval,
  shaded,
  slab,
  soft,
  thin,
} from './draw.js';
import { SPACE as K } from './colours.js';

// `cheer` is how many seconds ago everybody on it began to clap. Its moon goes round it, unless it is `still`
export function globe(c, x, high, r, i, time, cheer = 0, still = false) {
  const y = high - Math.abs(Math.sin(cheer * 5)) * Math.exp(-cheer * 1.3) * r * 0.3, // it jumps as well
    [base, dark, bright, extra] = K.worlds[i % K.worlds.length],
    spin = time * (i % 2 ? 0.05 : -0.06) + i;
  disc(c, x, y, r * 1.28, thin(bright, 0.09));
  disc(c, x, y, r * 1.14, thin(bright, 0.14));
  if (i % 3 === 0) hoop(c, x, y, r, i, true);
  under(c, x, y, r, i, time);
  shaded(c, x, y, r, base, base, null);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  face(c, x, y, r, i, spin, extra, dark);
  // the side away from the Sun
  c.fillStyle = thin(dark, 0.72);
  c.beginPath();
  c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
  c.arc(x - r * 0.24, y - r * 0.2, r * 1.03, 0, TAU, true);
  c.fill('evenodd');
  oval(c, x - r * 0.5, y - r * 0.48, r * 0.2, r * 0.1, thin(bright, 0.75), -0.75);
  c.restore();
  if (i % 3 === 0) hoop(c, x, y, r, i, false);
  crowd(c, x, y, r, i, time, cheer);
  stage(c, x, y - r, r, i, time, cheer);
  if (!still) moon(c, x, y, r, i, time);
  if (cheer > 0) paper(c, x, y, r, i, cheer);
}
// what goes up when they clap, on both `sheets`. Gives the place of the newest bang and how bright it still is
const SHOTS = 6;
export function fireworks(sheets, x, y, r, i, k) {
  let last = null;
  for (let n = 0; n < SHOTS; n++) {
    const t = k - n * 0.24,
      bx = x + between(n * 3 + i, -1.15, 1.15) * r,
      by = y - r * between(n * 5 + i, 1.9, 2.7),
      up = clamp(t / 0.4),
      colour = K.folk[(n + i) % K.folk.length];
    if (t < 0) break;
    for (const c of sheets) {
      if (up < 1)
        line(
          c,
          [
            [mix(x, bx, up * 0.8), mix(y - r, by, up * 0.8)],
            [mix(x, bx, up), mix(y - r, by, up)],
          ],
          r * 0.03,
          '#fff3a6',
        );
      const f = clamp((t - 0.4) / 0.9);
      if (up < 1 || f >= 1) continue;
      for (let ring = 0; ring < 2; ring++)
        for (let q = 0; q < 14; q++) {
          const a = (q / 14) * TAU + ring * 0.2,
            far = r * (0.85 - ring * 0.35) * (1 - (1 - f) ** 3);
          disc(
            c,
            bx + Math.cos(a) * far,
            by + Math.sin(a) * far + f * f * r * 0.3,
            r * 0.085 * (1 - f),
            ring ? '#fffbe0' : colour,
          );
        }
    }
    if (up >= 1) last = [bx, by, 1.5 * Math.exp(-(t - 0.4) * 5)];
  }
  return last;
}

// what is drawn on the ball, and goes round with it
function face(c, x, y, r, i, spin, extra, dark) {
  if (i % 3 === 1) {
    c.fillStyle = extra;
    for (let k = 0; k < 6; k++) {
      const a = ((spin + (k / 6) * TAU) % TAU) - Math.PI,
        px = x + Math.sin(a) * r;
      if (Math.cos(a) < -0.1) continue;
      soft(
        c,
        lump(px, y + between(k + i, -0.5, 0.6) * r, r * between(k * 3, 0.16, 0.33), k + i, {
          wild: 0.28,
          flat: 0.8,
        }).map(([u, v]) => [
          x + (u - x) * (0.55 + 0.45 * Math.cos(a)) + (px - x) * (0.45 - 0.45 * Math.cos(a)),
          v,
        ]),
      );
      c.fill();
    }
  } else if (i % 3 === 2) {
    for (let k = 0; k < 9; k++) {
      const a = ((spin + dice(k * 3 + i) * TAU) % TAU) - Math.PI,
        z = Math.cos(a);
      if (z < 0) continue;
      const w = r * between(k * 5, 0.07, 0.17);
      oval(c, x + Math.sin(a) * r, y + between(k * 7, -0.6, 0.8) * r, w * (0.35 + 0.65 * z), w, extra);
      oval(
        c,
        x + Math.sin(a) * r + w * 0.14,
        y + between(k * 7, -0.6, 0.8) * r + w * 0.16,
        w * (0.35 + 0.65 * z) * 0.72,
        w * 0.72,
        thin(dark, 0.5),
      );
    }
  } else
    for (let k = 0; k < 4; k++) {
      const w = r * between(k + i * 3, 0.09, 0.17),
        at = y + (k - 1.4) * r * 0.42 + Math.sin(spin * 2 + k) * r * 0.02;
      c.fillStyle = k % 2 ? extra : thin('#ffffff', 0.22);
      c.beginPath();
      c.moveTo(x - r, at);
      c.quadraticCurveTo(x, at + r * 0.2, x + r, at);
      c.lineTo(x + r, at + w);
      c.quadraticCurveTo(x, at + w + r * 0.2, x - r, at + w);
      c.fill();
    }
}
function hoop(c, x, y, r, i, back) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.32);
  for (const [k, w, colour] of [
    [1.62, 0.1, '#ffd9a0'],
    [1.42, 0.06, '#ffb27a'],
  ]) {
    c.strokeStyle = back ? thin(colour, 0.55) : colour;
    c.lineWidth = r * w;
    c.lineCap = 'butt';
    c.beginPath();
    c.ellipse(0, r * 0.12, r * k, r * k * 0.2, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    c.stroke();
  }
  c.restore();
}

// somebody lives on the underside too
function under(c, x, y, r, i, time) {
  for (let k = 0; k < 9; k++) {
    const a = between(k * 3 + i * 11, 0.12, Math.PI - 0.12);
    c.save();
    c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.rotate(a + Math.PI / 2);
    if (k % 3 === 0) {
      const w = r * 0.13,
        h = r * between(k + i, 0.12, 0.24);
      slab(c, -w / 2, -h, w, h * 1.3, r * 0.02, k % 2 ? '#fff0cf' : '#ffb59a');
      c.fillStyle = '#e2555a';
      c.beginPath();
      c.moveTo(-w * 0.7, -h);
      c.lineTo(0, -h - w * 0.6);
      c.lineTo(w * 0.7, -h);
      c.fill();
      slab(
        c,
        -w * 0.2,
        -h * 0.75,
        w * 0.4,
        w * 0.4,
        r * 0.01,
        (time * 0.3 + k) % 3 > 1 ? '#ffd257' : '#5a37c9',
      );
    } else {
      slab(c, -r * 0.012, -r * 0.1, r * 0.024, r * 0.12, r * 0.01, '#6a2c55');
      disc(c, 0, -r * 0.13, r * 0.06, k % 2 ? '#38c9a0' : '#7bd65a');
      disc(c, -r * 0.015, -r * 0.145, r * 0.03, thin('#ffffff', 0.3));
    }
    c.restore();
  }
}

function crowd(c, x, y, r, i, time, cheer) {
  const n = 2 * Math.round(clamp(r / 11, 5, 9));
  for (let row = 1; row >= 0; row--)
    for (let k = 0; k < n; k++) {
      if (dice(k * 5 + row * 3 + i) < 0.12) continue;
      const side = k < n / 2 ? -1 : 1,
        along = ((k % (n / 2)) + 0.5 + row * 0.5) / (n / 2),
        a = -Math.PI / 2 + side * (0.46 + along * 1.06),
        h = r * between(k * 7 + i, 0.13, 0.19),
        hop =
          cheer > 0
            ? Math.abs(Math.sin(cheer * 9 + k)) * r * 0.13 * Math.min(1, cheer)
            : Math.max(0, Math.sin(time * 2.4 + k * 1.7 + i)) * r * 0.012,
        colour = K.folk[(k * 7 + i + row) % K.folk.length];
      c.save();
      c.translate(
        x + Math.cos(a) * (r * (0.985 + row * 0.03) + hop),
        y + Math.sin(a) * (r * (0.985 + row * 0.03) + hop),
      );
      c.rotate(a + Math.PI / 2);
      if (cheer > 0 || dice(k * 3 + Math.floor(time * 0.35 + dice(k))) > 0.86)
        for (const s of cheer > 0 ? [-1, 1] : [1])
          line(
            c,
            [
              [s * h * 0.2, -h * 0.6],
              [s * h * 0.42, -h * 1.2],
            ],
            h * 0.13,
            colour,
          );
      slab(c, -h * 0.29, -h, h * 0.58, h * 1.1, h * 0.29, colour);
      if (r > 34) eyes(c, -side * h * 0.07, -h * 0.7, h * 0.055, h * 0.12, '#3a1450', time + k);
      c.restore();
    }
}

function stage(c, x, y, r, i, time, cheer) {
  const w = r * 0.62,
    h = r * 0.42;
  // two lamps, looking about
  for (const s of [-1, 1]) {
    const a = s * (0.32 + 0.16 * Math.sin(time * 1.1 + s + i));
    c.save();
    c.translate(x + s * w * 0.62, y - r * 0.02);
    c.rotate(-a);
    c.fillStyle = 'rgba(255,240,170,.24)';
    c.beginPath();
    c.moveTo(-r * 0.03, -r * 0.05);
    c.lineTo(-r * 0.17, -r * 0.95);
    c.lineTo(r * 0.17, -r * 0.95);
    c.lineTo(r * 0.03, -r * 0.05);
    c.fill();
    slab(c, -r * 0.045, -r * 0.08, r * 0.09, r * 0.1, r * 0.03, '#2b176f');
    c.restore();
  }
  for (const s of [-1, 1])
    slab(c, x + s * w * 0.36 - r * 0.012, y - h * 1.1, r * 0.024, h * 1.1, r * 0.01, '#4a2391');
  slab(c, x - w / 2, y - h * 1.42, w, h * 0.98, r * 0.05, '#4a2391');
  slab(
    c,
    x - w / 2 + r * 0.03,
    y - h * 1.42 + r * 0.03,
    w - r * 0.06,
    h * 0.98 - r * 0.06,
    r * 0.03,
    '#eafcff',
  );
  // what is on the screen
  const page = Math.floor(time * 0.28 + i) % 3,
    [lx, ly, lw] = [x - w * 0.36, y - h * 1.24, w * 0.72];
  if (page === 0)
    for (let k = 0; k < 5; k++)
      slab(
        c,
        lx + k * lw * 0.21,
        ly + h * (0.6 - 0.12 * (k + 1)),
        lw * 0.13,
        h * 0.12 * (k + 1),
        r * 0.01,
        ['#ff7aa2', '#ffb52e', '#38c9b0', '#5f8bff', '#8f6bff'][k],
      );
  else if (page === 1) {
    disc(c, x, ly + h * 0.28, h * 0.29, '#5f8bff');
    c.fillStyle = '#ffd257';
    c.beginPath();
    c.moveTo(x, ly + h * 0.28);
    c.arc(x, ly + h * 0.28, h * 0.29, -1.57, 0.5);
    c.fill();
  } else
    for (let k = 0; k < 4; k++)
      slab(
        c,
        lx + (k % 2) * lw * 0.12,
        ly + k * h * 0.16,
        lw * between(k + i, 0.4, 0.8),
        h * 0.07,
        r * 0.02,
        k % 2 ? '#38c9b0' : '#8f6bff',
      );
  // whoever is up there
  const px = x + w * 0.44,
    wave = Math.sin(time * 5 + i) * 0.4;
  slab(c, x - w * 0.8, y - r * 0.045, w * 1.6, r * 0.1, r * 0.04, '#ffcf8a');
  slab(c, x - w * 0.8, y + r * 0.015, w * 1.6, r * 0.05, r * 0.03, '#d9824f');
  const hop = cheer > 0 ? Math.abs(Math.sin(cheer * 7)) * r * 0.06 : 0;
  line(
    c,
    [
      [px, y - r * 0.2 - hop],
      [px - r * 0.13, y - r * (0.3 + wave * 0.12) - hop],
    ],
    r * 0.035,
    '#ff8a34',
  );
  slab(c, px - r * 0.055, y - r * 0.24 - hop, r * 0.11, r * 0.2, r * 0.05, '#ff8a34');
  disc(c, px, y - r * 0.29 - hop, r * 0.075, '#fff0cf');
  bend(
    c,
    [px - r * 0.06, y - r * 0.32 - hop],
    [px, y - r * 0.41 - hop],
    [px + r * 0.065, y - r * 0.3 - hop],
    r * 0.045,
    '#4a1b46',
  );
  eyes(c, px - r * 0.02, y - r * 0.285 - hop, r * 0.012, r * 0.025, '#3a1450', time + i);
}

export function moon(c, x, y, r, i, time) {
  const a = time * 0.35 + i * 2,
    px = x + Math.cos(a) * r * 1.72,
    py = y + Math.sin(a) * r * 0.42 + r * 0.35;
  if (Math.sin(a) < 0) return;
  shaded(c, px, py, r * 0.12, '#fff0cf', '#d9a98a', null);
  disc(c, px - r * 0.03, py + r * 0.02, r * 0.025, '#e6c39c');
}
function paper(c, x, y, r, i, k) {
  for (let n = 0; n < 70; n++) {
    const a = between(n + i, -2.6, -0.55),
      v = between(n * 3, 0.9, 2) * r,
      px = x + Math.cos(a) * v * k * 1.2,
      py = y - r * 1.1 + Math.sin(a) * v * k * 1.2 + r * 0.95 * k * k;
    c.save();
    c.translate(px, py);
    c.rotate(k * between(n * 5, -8, 8));
    c.globalAlpha = clamp(2.4 - k);
    slab(c, -r * 0.03, -r * 0.017, r * 0.06, r * 0.034, 1, K.folk[n % 6]);
    c.restore();
  }
}
