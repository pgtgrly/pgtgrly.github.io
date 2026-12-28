/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A shallow wash tray. Moving glints trace the crests and a clear drop copies the colour beneath it.
import {
  random,
  cos,
  sin,
  TAU,
  oval,
  clip,
  place,
  brush,
  line,
  bloom,
  wash,
  paper,
  min,
  max,
} from './paintbox.js';

// A seven-lobed ripple and a four-lobed one travel in opposite directions.
// The glints and the trough share the same unit contour.
const SAMPLES = 100;
const contour = Array.from({ length: SAMPLES }, (_, i) => {
  const phi = (TAU * i) / SAMPLES;
  return {
    x: cos(phi),
    y: 0.98 * sin(phi),
    a: 0.014 * sin(7 * phi) + 0.01 * cos(4 * phi),
    b: 0.014 * cos(7 * phi) + 0.01 * sin(4 * phi),
  };
});

function lens() {
  return paper(66, 66, (c) => {
    c.translate(33, 33);
    oval(c, 0, 0, 29, 29, bloom(c, -8, -11, 46, '#80a7b000', '#81bfd418', '#e4fff8aa'), 0, '#03264e71', 1.5);
    brush(c, 'M-23 -7Q-18 -27 6 -24C-2 -19 -8 -16 -23 -7Z', '#f9ffffaf');
    line(c, 'M3 27Q18 25 26 7', '#edfff6a9', 2);
    oval(c, -11, -16, 3.2, 2, '#f9fff7', -0.77);
    oval(c, 19, -4, 1.9, 1.9, '#fbfeffd0');
  });
}
export function rinse() {
  const glass = lens(),
    r = random(501);
  const bubbles = Array.from({ length: 45 }, () => ({
    x: r(),
    y: r(),
    radius: 1.7 + 9 * r() ** 4,
    seed: r() * TAU,
    speed: r() * 0.005 + 0.003,
  }));
  const rings = [];
  function drop(s, x, y) {
    if (s.calm) return;
    if (rings.length >= 6) rings.shift();
    rings.push({ x, y, time: s.t });
  }
  function draw(s) {
    const { c, W, H } = s,
      t = s.calm ? 0 : s.t;
    // Long, low irregular glints where the light grazes the glass.
    const phase = t * 0.72 + s.u * 2;
    const height = H * 1.17,
      along = (0.48 + 0.44 * sin(phase * 0.32)) * W;
    c.save();
    c.translate(along, 0);
    c.transform(1, 0, -0.28, 1, 0, 0);
    c.fillStyle = wash(
      c,
      -W * 0.08,
      0,
      W * 0.33,
      0,
      '#e8fff900',
      '#ccfcfe10',
      '#dfffff03',
      '#c1dce500',
      '#dcfff50d',
      '#fffced00',
    );
    c.fillRect(-W * 0.08, 0, W * 0.41, height);
    c.restore();
    for (const b of bubbles) {
      const x = b.x * W + sin(t * 0.39 + b.seed) * 7,
        y = ((b.y + t * b.speed + s.u * 0.098) % 1) * H;
      const n = b.radius;
      if (x > W * 0.16 && x < W * 0.84 && y > H * 0.12 && y < H * 0.85 && s.u < 0.6) continue;
      c.drawImage(glass, x - n, y - n, n * 2, n * 2);
    }
    if (!s.calm)
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i],
          age = s.t - r.time;
        if (age > 2) {
          rings.splice(i, 1);
          continue;
        }
        const d = Math.sqrt(age) * min(H, W) * 0.51;
        const w = 1.5 + (1 - clip(age * 0.75)) * 5;
        c.save();
        c.globalAlpha = clip((2 - age) * 0.72);
        const u = cos(age * 3),
          v = sin(age * 3);
        for (let j = 0; j < 3; j++) {
          const a = max(0, d - j * (w + 4));
          if (!a) break;
          c.beginPath();
          for (const point of contour) {
            const k = a * (1 + point.a * u + point.b * v);
            c.lineTo(r.x + point.x * k, r.y + point.y * k);
          }
          c.closePath();
          c.strokeStyle = j === 0 ? '#e7fff298' : j === 1 ? '#062f629a' : '#c1e9ddad';
          c.lineWidth = j === 0 ? w : w * 0.38;
          c.stroke();
        }
        for (let j = 0; j < 8; j++) {
          const phi = (TAU * j) / 8,
            radius = d * (1 + 0.07 * sin(phi * 4.5));
          place(c, r.x + cos(phi) * radius, r.y + sin(phi) * radius, phi, clip(1 - age * 0.57), () =>
            c.drawImage(glass, -6, -6, 12, 12),
          );
        }
        c.restore();
      }
  }
  return { draw, drop };
}
