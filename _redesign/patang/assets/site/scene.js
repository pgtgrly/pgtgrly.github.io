/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The string runs through the afternoon. Paper is backlit against the sky.
import { journey } from './journey.js';
import { min, max, cos, sin, place, ease, mix } from './paintbox.js';
import { skyline } from './heavens.js';
import { small, hero } from './paper.js';
import { lead, pull } from './thread.js';

import { flyers } from './flyers.js';
import { drum } from './dhol.js';
import { windowSeat } from './window.js';
import { night } from './tukkal.js';
const views = [null, flyers, drum, windowSeat, night];
const gust = pull(0.93);
const traffic = [
  [-0.471, 0.18, 0.065, -0.49],
  [-0.34, 0.42, 0.039, 0.44],
  [0.38, 0.33, 0.063, 0.46],
  [0.446, 0.6, 0.036, 0.29],
  [-0.356, 0.707, 0.088, -0.56],
  [0.448, 0.097, 0.035, 0.42],
  [-0.19, 0.12, 0.048, 0.27],
  [0.206, 0.376, 0.038, -0.33],
  [0.282, 0.662, 0.049, 0.38],
  [0.098, 0.807, 0.032, 0.42],
];
function above(s) {
  const { c, t, u, W, H } = s;
  const f = s.frame(0),
    width = min(W, H * 1.2);
  const top = f.y - f.h * 0.5;
  const loft = mix(f.h, H * 0.91, ease(u)) * 0.88;
  const wave = gust.impulse(s);
  for (let j = 0; j < traffic.length; j++) {
    const [X, Y, K, a] = traffic[j];
    const scale = min(1.35, max(0.6, (K * width) / 64));
    const x = W * 0.5 + X * W + scale * (8 * sin(0.79 * t + j) + 4 * wave) - 104 * u;
    const y = top + Y * loft + cos(0.61 * t + 23 * j) * 7 * scale;
    const k = K * width * 0.01;
    if (x < -k * 105 || x > W + k * 105) continue;
    if (j % 2 === 0) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x - 46, y + loft * 0.49, x + 101, y + loft);
      c.strokeStyle = '#3c283982';
      c.lineWidth = 0.62;
      c.stroke();
    }
    small(c, x, y, k, a + 0.13 * cos(0.77 * t + j), j, t);
  }
}
function first(s, b) {
  const { c, t, scroll, W, H } = s;
  const k = min(b.w / 904, b.h / 891);
  const v = gust.at(s),
    p = gust.impulse(s);
  const x = b.x + k * (9 * cos(t * 0.9) - 12 * v + 8 * p);
  const y = b.y + b.top - scroll + k * (-19 + 10 * cos(t * 0.7) - 39 * v - 10 * p);
  const a = -0.109 + 0.031 * sin(t * 0.86) + v * 0.16 + p * 0.068;
  lead(c, x, y + 201 * k, b.x + W * 0.36, H + 72 - scroll, k * (89 - 54 * v), t, min(2.8, k * 4.1));
  place(c, x, y, a, k, () => hero(c, s));
}
function draw(s) {
  const { c, W, H, scroll } = s;
  c.lineJoin = c.lineCap = 'round';
  skyline(s);
  above(s);
  const b = s.frame(0);
  if (b.y + b.h * 0.5 + b.top > scroll) first(s, b);
  for (let i = 1; i < views.length; i++) {
    const f = s.frame(i);
    const scale = min(f.w / 867, f.h / 663);
    const narrow = f.w > W * 0.7;
    const offset = f.top > scroll ? f.top - scroll : min(0, f.end - scroll);
    const y = narrow ? f.y + f.top - scroll : min(H * 0.54, f.y) + offset;
    if (y + scale * 360 < 0 || y - scale * 365 > H) continue;
    c.save();
    c.translate(f.x, y);
    c.scale(scale, scale);
    views[i].draw(s);
    c.restore();
  }
}
await document.fonts.load('140px "Kumar One"');
journey({
  topInset: 56,
  pixels: 2110000,
  draw,
  change: flyers.change,
  prepare(s, i) {
    views[i]?.prepare?.(s);
  },
  tap(s, x, y, i) {
    document.dispatchEvent(
      new CustomEvent('noise', { detail: ['gust', 'wind', 'call', 'string', 'lamp'][i] }),
    );
    if (i === 0) gust.tap(s);
    else views[i]?.tap(s, x, y);
  },
});
