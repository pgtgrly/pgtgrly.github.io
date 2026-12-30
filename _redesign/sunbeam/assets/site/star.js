/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The Sun from outside, cut open like a fruit: the core, the crush around it, the rolling heat, the skin.
import { TAU, between, dice, disc, thin } from './draw.js';
import { halo, radial } from './finish.js';

// from the outside in: how far out it goes, its colour at that edge, and its colour further in
const LAYERS = [
  [1, '#ffcf5a', '#ffb032'],
  [0.955, '#f9742f', '#ff9a2e'],
  [0.72, '#c22d50', '#ee5a3c'],
  [0.6, '#a3204f', '#d23c49'],
  [0.45, '#8c1a50', '#b92a4e'],
  [0.31, '#ff8a2c', '#ffb23c'],
  [0.23, '#ffc244', '#ffe27a'],
  [0.15, '#ffeeb0', '#ffffff'],
];

// `r` is its size on the screen, `inside` how much of the inside can be seen
export function star(c, x, y, r, time, inside = 1) {
  // light around it: smooth, with two soft steps in it, and rays that come and go
  halo(c, x, y, r, r * 2.5, '#ff7a4a', 0.62, '#b0307f');
  for (let i = 2; i > 0; i--)
    disc(
      c,
      x,
      y,
      r * (1 + i * 0.13 + 0.012 * Math.sin(time * 1.3 + i)),
      thin(['#ffb35c', '#ff6a5a'][i - 1], 0.16),
    );
  rays(c, x, y, r, time);
  arches(c, x, y, r, time);
  LAYERS.forEach(([k, edge, colour], i) => {
    if (i > 1 && inside <= 0) return;
    const far = r * k * (1 + 0.006 * Math.sin(time * 2 + i)),
      seen = i > 1 ? inside : 1,
      [a, b] = [thin(edge, seen), thin(colour, seen)];
    // each layer is darkest right at its edge, as if the next one lay on top of it
    disc(c, x, y, far, radial(c, x, y, 0, far, [0, b], [0.8, b], [1, a]));
    if (r > 90 && i > 1) {
      c.strokeStyle = thin('#ffe0a0', 0.28 * inside);
      c.lineWidth = r * 0.006;
      c.beginPath();
      c.arc(x, y, far - r * 0.003, 0, TAU);
      c.stroke();
    }
  });
  if (r < 60 || inside <= 0) return;
  c.save();
  c.globalAlpha = inside;
  rolling(c, x, y, r, time);
  crush(c, x, y, r, time);
  c.restore();
}

function rays(c, x, y, r, time) {
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + dice(i * 3) * 0.16 + time * 0.006,
      up = 0.5 + 0.5 * Math.sin(time * between(i, 0.2, 0.5) + i * 2),
      far = r * (1.25 + (0.25 + dice(i * 7) * 0.75) * (0.5 + 0.5 * up)),
      wide = between(i * 5, 0.018, 0.05);
    c.fillStyle = radial(
      c,
      x,
      y,
      r * 0.98,
      far,
      [0, '#ffd08a', 0.3],
      [0.4, '#ff8a5a', 0.13],
      [1, '#e0508a', 0],
    );
    c.beginPath();
    c.moveTo(x + Math.cos(a - wide) * r * 0.98, y + Math.sin(a - wide) * r * 0.98);
    c.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    c.lineTo(x + Math.cos(a + wide) * r * 0.98, y + Math.sin(a + wide) * r * 0.98);
    c.fill();
  }
}
// heat that rises in columns, spreads out under the skin, cools and sinks again between them
function rolling(c, x, y, r, time) {
  const n = 20,
    at = (a, k) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + time * 0.012,
      beat = 0.5 + 0.5 * Math.sin(time * 0.9 + i * 2.4),
      top = 0.915 + 0.012 * beat,
      wide = (TAU / n) * 0.42;
    for (const [w, low, colour, alpha] of [
      [1, 0.725, '#ffb93e', 0.55],
      [0.66, 0.74, '#ffd766', 0.75],
      [0.3, 0.76, '#fff3b8', 0.9],
    ]) {
      const q = wide * w,
        up = top - (1 - w) * 0.028;
      c.fillStyle = radial(
        c,
        x,
        y,
        r * 0.72,
        r * 0.93,
        [0, colour, 0],
        [0.45, colour, alpha * 0.6],
        [1, colour, alpha],
      );
      c.beginPath();
      c.moveTo(...at(a - q * 0.2, low));
      c.quadraticCurveTo(...at(a - q * 0.26, up - 0.09), ...at(a - q * 0.8, up - 0.05));
      c.bezierCurveTo(...at(a - q * 1.25, up - 0.02), ...at(a - q * 0.9, up + 0.015), ...at(a, up + 0.012));
      c.bezierCurveTo(
        ...at(a + q * 0.9, up + 0.015),
        ...at(a + q * 1.25, up - 0.02),
        ...at(a + q * 0.8, up - 0.05),
      );
      c.quadraticCurveTo(...at(a + q * 0.26, up - 0.09), ...at(a + q * 0.2, low));
      c.fill();
    }
    // bits that go up with it
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.13 + dice(i * 3 + k * 7)) % 1;
      disc(
        c,
        ...at(a + (dice(i + k * 5) - 0.5) * wide * 0.5, 0.74 + u * 0.16),
        r * 0.0065 * (1 + k * 0.3),
        thin('#fffbe0', Math.sin(u * Math.PI)),
      );
    }
  }
}
// so dense that light only gets a hair further before it hits something
function crush(c, x, y, r, time) {
  c.lineCap = c.lineJoin = 'round';
  for (const [n, from, colour, w] of [
    [90, 0, '#ff7a5c', 0.006],
    [60, 500, '#ffc48a', 0.004],
  ]) {
    c.strokeStyle = thin(colour, 0.62);
    c.lineWidth = r * w;
    c.beginPath();
    for (let i = from; i < from + n; i++) {
      const a = dice(i) * TAU,
        k = between(i * 3, 0.35, 0.69) * r;
      let [px, py] = [x + Math.cos(a) * k, y + Math.sin(a) * k];
      c.moveTo(px, py);
      for (let j = 0; j < 4; j++) {
        const b = dice(i * 7 + j * 3 + Math.floor(time * 3 + dice(i)) * 0.37) * TAU;
        px += Math.cos(b) * r * 0.02;
        py += Math.sin(b) * r * 0.02;
        c.lineTo(px, py);
      }
    }
    c.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const a = dice(i * 9 + 2) * TAU,
      k = between(i * 4, 0.34, 0.69) * r,
      on = 0.5 + 0.5 * Math.sin(time * between(i, 1, 4) + i);
    disc(c, x + Math.cos(a) * k, y + Math.sin(a) * k, r * between(i * 6, 0.003, 0.008), thin('#ffe9b0', on));
  }
}
// loops of fire on the skin
function arches(c, x, y, r, time) {
  for (let i = 0; i < 13; i++) {
    const life = (time * between(i, 0.05, 0.09) + dice(i * 5)) % 1,
      up = Math.sin(life * Math.PI),
      a = (i / 13) * TAU + dice(i * 3) * 0.3,
      wide = between(i * 7, 0.05, 0.1),
      high = r * (1 + between(i * 9, 0.1, 0.26) * up);
    if (up < 0.08) continue;
    for (const [w, colour, alpha] of [
      [0.075, '#ff5a4a', 0.22],
      [0.036, '#ff7a3c', 0.9],
      [0.016, '#ffe07a', 1],
    ]) {
      const at = (k, far) => [x + Math.cos(a + k) * far, y + Math.sin(a + k) * far];
      c.strokeStyle = thin(colour, alpha);
      c.lineWidth = r * w * (0.4 + 0.6 * up);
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
