/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The Sun from outside, cut open like a fruit: the core, the crush around it, the rolling heat, the skin.
import { TAU, between, dice, disc, thin } from './draw.js';

const LAYERS = [
  [1, '#ffb52e'],
  [0.955, '#ff8f2c'],
  [0.72, '#f2603a'],
  [0.6, '#dd4144'],
  [0.45, '#c4304e'],
  [0.31, '#ffa434'],
  [0.23, '#ffd257'],
  [0.15, '#fff3c2'],
];

// `r` is its size on the screen, `inside` how much of the inside can be seen
export function star(c, x, y, r, time, inside = 1) {
  // light around it, in steps
  for (let i = 5; i > 0; i--)
    disc(
      c,
      x,
      y,
      r * (1 + i * 0.13 + 0.012 * Math.sin(time * 1.3 + i)),
      thin(['#ff9d3c', '#ff7a3c', '#f0506a', '#b03a8a', '#7a36a8'][i - 1], 0.2),
    );
  arches(c, x, y, r, time);
  LAYERS.forEach(([k, colour], i) => {
    if (i > 1 && inside <= 0) return;
    disc(c, x, y, r * k * (1 + 0.006 * Math.sin(time * 2 + i)), i > 1 ? thin(colour, inside) : colour);
  });
  if (r < 60 || inside <= 0) return;
  c.save();
  c.globalAlpha = inside;
  rolling(c, x, y, r, time);
  crush(c, x, y, r, time);
  c.restore();
}

// heat that rises, cools and sinks: wheels side by side
function rolling(c, x, y, r, time) {
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + time * 0.015,
      [px, py] = [x + Math.cos(a) * r * 0.838, y + Math.sin(a) * r * 0.838],
      way = i % 2 ? 1 : -1;
    disc(c, px, py, r * 0.108, i % 2 ? '#ffa63a' : '#ff9a30');
    c.save();
    c.translate(px, py);
    c.rotate(time * 0.7 * way + i);
    c.strokeStyle = '#ffd66b';
    c.lineWidth = r * 0.016;
    c.lineCap = 'round';
    for (const k of [0.075, 0.042]) {
      c.beginPath();
      c.arc(0, 0, r * k, 0.4, way > 0 ? 4.4 : 3.2);
      c.stroke();
    }
    c.restore();
  }
}
// so dense that light only gets a hair further before it hits something
function crush(c, x, y, r, time) {
  c.strokeStyle = thin('#ff9b6a', 0.55);
  c.lineWidth = r * 0.006;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i < 150; i++) {
    const a = dice(i) * TAU,
      k = between(i * 3, 0.36, 0.68) * r;
    let [px, py] = [x + Math.cos(a) * k, y + Math.sin(a) * k];
    c.moveTo(px, py);
    for (let j = 0; j < 4; j++) {
      const b = dice(i * 7 + j * 3 + Math.floor(time * 3 + dice(i)) * 0.37) * TAU;
      px += Math.cos(b) * r * 0.022;
      py += Math.sin(b) * r * 0.022;
      c.lineTo(px, py);
    }
  }
  c.stroke();
}
// loops of fire on the skin
function arches(c, x, y, r, time) {
  for (let i = 0; i < 13; i++) {
    const life = (time * between(i, 0.05, 0.09) + dice(i * 5)) % 1,
      up = Math.sin(life * Math.PI),
      a = (i / 13) * TAU + dice(i * 3) * 0.3,
      wide = between(i * 7, 0.05, 0.1),
      high = r * (1 + between(i * 9, 0.1, 0.24) * up);
    if (up < 0.08) continue;
    for (const [w, colour] of [
      [0.03, '#ff6a3c'],
      [0.013, '#ffd257'],
    ]) {
      const at = (k, far) => [x + Math.cos(a + k) * far, y + Math.sin(a + k) * far];
      c.strokeStyle = colour;
      c.lineWidth = r * w;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(...at(-wide, r * 0.99));
      c.bezierCurveTo(...at(-wide * 1.7, high * 1.06), ...at(wide * 1.7, high * 1.06), ...at(wide, r * 0.99));
      c.stroke();
    }
  }
}

// How one piece of light gets out: a walk with no plan, worked out once. In units of the Sun's own size.
export function walkOut() {
  const HOP = 0.03,
    points = [[0, 0]];
  let [x, y, i] = [0, 0, 1];
  while (Math.hypot(x, y) < 0.7 && points.length < 420) {
    const out = Math.atan2(y, x || 1e-3),
      a = dice(i * 1.913) * TAU,
      drift = 0.16;
    x += (Math.cos(a) + Math.cos(out * 0.4 - 0.35) * drift) * HOP;
    y += (Math.sin(a) + Math.sin(out * 0.4 - 0.35) * drift) * HOP;
    points.push([x, y]);
    i++;
  }
  // carried up by the rolling heat, and out
  const a = Math.atan2(y, x);
  for (let k = 1; k <= 10; k++) {
    const far = 0.7 + k * 0.03,
      side = Math.sin((k / 10) * Math.PI) * 0.07;
    points.push([Math.cos(a + side) * far, Math.sin(a + side) * far]);
  }
  return points;
}
