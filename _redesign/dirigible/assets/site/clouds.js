/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sunlit banks of cloud, made as separate lithographic impressions for dusk and day.
import { wash, sin, random, oval, paper, line, clip, ease, min, max } from './paintbox.js';

import { grain } from './foundry.js';

const W = 832,
  H = 268;
const day = ['#fff8d3', '#ffeba9', '#f6b271', '#ed8c5c', '#8b9eb0'];
const night = ['#e48473', '#826685', '#525178', '#353c68', '#263250'];

// Each bank has a different arrangement of cauliflower heads with little
// shelves of light breaking along their edges.
function bank(seed, inks) {
  return paper(W, H, (c) => {
    const r = random(seed);
    const shape = new Path2D();
    const top = new Path2D();
    const runs = [
      [235, 157, 82],
      [390, 130, 128],
      [550, 144, 94],
      [120, 207, 58],
      [615, 187, 73],
      [704, 205, 57],
    ];
    const parts = [];
    for (const [u, v, b] of runs) {
      for (let i = 0; i < 14; i++) {
        const x = u + r() * b * 1.57 - 0.83 * b;
        const h = b * (0.19 + 0.52 * r());
        const y = v + 0.76 * (b - h) + r() * b * 0.24;
        const k = 1 + r() * 0.46;
        parts.push([x, y, h, k]);
        shape.moveTo(x + k * h, y);
        shape.ellipse(x, y, k * h, h, 0, 0, 6.284);
        top.moveTo(x + k * h * 0.92, y + 10);
        top.ellipse(x, y + 10, k * h * 0.92, h, 0, 0, 6.284);
      }
    }
    shape.moveTo(4, H - 42);
    shape.quadraticCurveTo(W * 0.25, H - 73, W * 0.5, H - 76);
    shape.quadraticCurveTo(W * 0.76, H - 68, W - 4, H - 46);
    shape.quadraticCurveTo(W * 1.05, H - 26, 500, H - 13);
    shape.quadraticCurveTo(130, H - 14, 4, H - 42);
    // A tiny detached wisp.
    for (let i = 0; i < 7; i++) {
      const x = 75 + i * 11,
        y = 124 + Math.abs(i - 3) * 2 + 5 * r(),
        h = 4 + r() * 9;
      shape.moveTo(x + 2 * h, y);
      shape.ellipse(x, y, 2 * h, h, 0, 0, 6.284);
    }
    c.fillStyle = wash(c, 0, 37, 0, H - 11, inks[0], inks[0], inks[1], inks[2], inks[3]);
    c.fill(shape);
    c.save();
    c.clip(shape);
    c.fillStyle = wash(c, 0, 53, 0, H, inks[1], inks[1], inks[2], inks[2], inks[4]);
    c.fill(top);
    c.globalAlpha = 0.47;
    for (const [x, y, h, k] of parts) {
      if (r() > 0.39) {
        const offset = h * (r() * 0.6 - 0.2);
        oval(c, x + offset, y + 0.32 * h, k * h * 0.89, h * 0.65, inks[2]);
        if (r() > 0.55) oval(c, x - k * h * 0.36, y - 0.66 * h, 0.38 * k * h, 0.23 * h, inks[0]);
      }
    }
    c.globalAlpha = 0.44;
    for (let i = 0; i < 75; i++) {
      const x = 40 + r() * (W - 80),
        y = 130 + r() * 129;
      const l = 5 + r() ** 2 * 105;
      const ink = r() > 0.49 ? inks[1] : inks[4];
      line(c, 'M' + x + ' ' + y + 'q' + l * 0.5 + ' -2 ' + l + ' 0', ink, 0.5 + 2 * r());
    }
    c.globalAlpha = 0.65;
    grain(c, 20, 28, W - 40, H - 36, 1);
    c.restore();
    for (let i = 0; i < 15; i++) {
      const y = 224 + r() * 39,
        x = 135 + r() * 563;
      oval(c, x, y, 28 + r() * 96, 0.45 + 1.7 * r(), r() > 0.41 ? inks[2] : inks[4]);
    }
  });
}
const drifts = [
  // left fraction, height fraction, scale, speed, phase, mirror
  [-0.015, 0.19, 0.51, 0.011, 1, 1],
  [0.88, 0.29, 0.44, 0.007, 2, -1],
  [0.36, 0.52, 0.6, 0.013, 3, 1],
  [0.16, 0.64, 0.78, 0.014, 4, -1],
  [0.75, 0.51, 0.91, 0.009, 5, -1],
  [0.48, 0.72, 0.63, 0.012, 6, 1],
  [0.03, 0.82, 1.35, 0.012, 7, 1],
  [0.97, 0.77, 1.24, 0.014, 8, -1],
];
export function weather() {
  const bright = bank(144, day);
  let dark;
  const duskPrint = () => (dark ??= bank(79, night));
  function layers(s, front = false) {
    const { c, W: w, H: h, t, u } = s;
    const unit = Math.min(max(w, h * 0.76) / 1370, 2);
    const dusk = ease((u - 2.28) * 0.86);
    if (dusk) duskPrint();
    c.save();
    for (let i = front ? 6 : 0; i < (front ? 8 : 6); i++) {
      const [xf, yf, size, rate, phase, d] = drifts[i];
      const k = size * unit;
      const x = w * (xf + sin(t * rate + phase + u * 0.6) * 0.12);
      const y =
        h * (yf + 0.02 * sin(t * 0.11 + phase) + sin(u * 0.85 + phase) * 0.085) +
        s.H * min(1, u) * (0.08 + 0.01 * i);
      if (x + k * W * 0.5 < 0 || x - k * W * 0.5 > w || y - k * H * 0.5 > h) continue;
      const opacity = clip((front ? 1 : 0.66) + 0.32 * k);
      c.save();
      c.translate(x, y);
      c.scale(k * d, k);
      if (dusk < 1) {
        c.globalAlpha = (1 - dusk) * opacity;
        c.drawImage(bright, -W * 0.5, -H * 0.5);
      }
      if (dusk) {
        c.globalAlpha = dusk * opacity;
        c.drawImage(dark, -W * 0.5, -H * 0.5);
      }
      c.restore();
    }
    c.restore();
  }
  // One closer cloud crosses the keel on the way between levels.
  // Leave the centre and all of the type clear, even in portrait.
  layers.passing = ({ c, W: w, H: h, u, calm }) => {
    if (calm || u % 1 === 0) return;
    const up = u % 1;
    const side = Math.floor(u) % 2 ? 1 : -1;
    const strength = sin(Math.PI * up) ** 2;
    const k = min(w / 1040, h / 730, 1.41);
    const x = w * (0.5 + side * (0.76 - strength * 0.32));
    const y = h * (0.29 + 0.72 * up);
    c.save();
    c.translate(x, y);
    c.scale(side * k, k);
    const dusk = ease((u - 2.28) * 0.86);
    if (dusk < 1) {
      c.globalAlpha = 0.74 * strength * (1 - dusk);
      c.drawImage(bright, -W / 2, -H / 2);
    }
    if (dusk > 0) {
      c.globalAlpha = 0.74 * strength * dusk;
      c.drawImage(duskPrint(), -W / 2, -H / 2);
    }
    c.restore();
  };
  layers.night = duskPrint;
  return layers;
}
