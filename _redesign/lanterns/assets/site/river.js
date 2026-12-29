/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One small mirror of the riverbank. Each wave reflects a different slice of the lights above it.
import { max, min, sin, cos, random, wash } from './paintbox.js';
import { low } from './silk.js';
// The reflection is broken into ribbons and shaded before presentation.
// On small budgets, spend the pixels on the procession above the river.
const STEPS = low ? 32 : 53;
const COLUMNS = low ? 424 : 604,
  ROWS = low ? 124 : 173;
export function river() {
  const mirror = document.createElement('canvas');
  mirror.width = COLUMNS;
  mirror.height = ROWS;
  const crop = mirror.getContext('2d', { alpha: false });
  const r = random(967);
  const gleams = Array.from({ length: low ? 76 : 118 }, () => [r(), r(), r(), r()]);
  // On a moving page use the picture the browser has already presented.
  // Sampling the new bank halfway through painting it would force the canvas
  // to finish every drawing command before JS could return to the browser.
  let last = -1,
    level = 0,
    scroll,
    app,
    width,
    height,
    ratio;
  function copy(s, y, t) {
    const { W, H, sharp, c } = s;
    const h = min((H - y) * 1.36, y);
    crop.drawImage(c.canvas, 0, (y - h) * sharp, W * sharp, h * sharp, 0, 0, COLUMNS, ROWS);
    last = t;
    scroll = s.scroll;
    app = s.app;
    width = W;
    height = H;
    ratio = sharp;
  }
  function sample(s, y, t) {
    const fresh =
      s.held ||
      s.calm ||
      s.W !== width ||
      s.H !== height ||
      s.sharp !== ratio ||
      s.app !== app ||
      Math.abs(s.scroll - scroll) > s.H * 0.19;
    if (fresh) last = -1;
    else if (t - last > 0.032) copy(s, level, t);
    level = y;
  }
  function draw(s, y, t) {
    const { c, W, H, narrow } = s;
    const high = H - y;
    if (high < 1 || y < 1) return;
    // Always take a fresh reflection on arrival, at a new size, for a still,
    // and whenever the app changes. The ripples themselves move every frame.
    if (last < 0) copy(s, y, t);
    c.fillStyle = '#171231';
    c.fillRect(0, y, W, H - y + 1);
    c.save();
    c.translate(0, y);
    c.scale(1, -1);
    const fade = wash(c, 0, 0, 0, -high, '#2d144737', '#340f444c', '#15102ad6', '#0d102afa');
    const motion = min(W / 1000, 1.27);
    for (let i = 0; i < STEPS; i++) {
      const a = i / STEPS,
        b = (i + 1) / STEPS;
      const start = -a * a * high,
        end = -b * b * high;
      const v = max(1, (b * b - a * a) * ROWS);
      const surge = sin(i * 3.57 + t * 1.8) * 0.58 + sin(0.79 * i + t * 3.8) * 0.36;
      const dx = surge * (4 + 28 * a) * motion;
      const sy = min(ROWS - 1, max(0, ROWS * (1 - b * b) + surge * 4.6));
      c.drawImage(
        mirror,
        0,
        sy,
        COLUMNS,
        min(v, ROWS - sy),
        dx - 32 * motion,
        end,
        W + 64 * motion,
        start - end + 0.37,
      );
    }
    c.fillStyle = fade;
    c.fillRect(0, -high, W, high);
    c.restore();
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      for (let i = j; i < gleams.length; i += 2) {
        const [a, b, k, p] = gleams[i];
        const x = W * a + sin(p * 18 + t * 1.62) * motion * 13;
        const yy = y + b * b * high * 0.85 + sin(t * 1.18 + 7 * a) * 0.85;
        const len = (4 + 34 * k) * motion * (1.1 + cos(p * 23 + 2.1 * t) * 0.56);
        c.moveTo(x - len * 0.5, yy);
        c.lineTo(x + len * 0.5, yy);
      }
      c.strokeStyle = j ? '#ffb5785c' : '#c9557f52';
      c.lineWidth = narrow ? 0.67 : 1.04;
      c.stroke();
    }
  }
  draw.sample = sample;
  return draw;
}
