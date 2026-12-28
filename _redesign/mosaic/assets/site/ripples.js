/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rings and falling droplets from the last four taps.
import { sin, cos, TAU, oval, line } from './paintbox.js';

export function surface() {
  const waves = Array.from({ length: 4 }, () => ({ x: 0, y: 0, age: 10 }));
  let cursor = 0;
  return {
    drop(x, y, edge = 0) {
      // A new shield pushes water away from its rim. Keep the mosaic
      // visible even when the visitor flips rapidly through the apps.
      if (edge) for (const w of waves) w.age = 10;
      const wave = waves[cursor];
      wave.edge = edge;
      wave.x = x;
      wave.y = y;
      wave.age = 0;
      cursor = (cursor + 1) % waves.length;
    },
    ebb(dt) {
      for (const wave of waves) wave.age += dt;
    },
    draw(c, w, h) {
      const k = Math.min(w, h) * 0.51;
      for (const { x, y, age, edge } of waves) {
        if (age > 1.45) continue;
        for (let j = 0; j < (edge ? 1 : 3); j++) {
          const t = (age - 0.14 * j) / 1.1;
          if (t <= 0 || t >= 1) continue;
          const r = edge + (k - edge) * (1 - (1 - t) ** 1.77);
          c.save();
          c.translate(x, y);
          c.globalAlpha *= 0.94 * (1 - t) ** 1.4 * (1 - j * 0.16);
          const p = new Path2D();
          for (let i = 0; i <= 96; i++) {
            const a = (i * TAU) / 96;
            const X = r * (1 + 0.022 * sin(5 * a + t * 6) + 0.018 * cos(8 * a - t * 9));
            const u = X * cos(a),
              v = X * sin(a) * 0.97;
            if (!i) p.moveTo(u, v);
            else p.lineTo(u, v);
          }
          p.closePath();
          line(c, p, '#052f4955', 6 + 8 * t);
          c.translate(0, -2);
          line(c, p, '#a2ede3b0', 3.8);
          c.translate(-0.5, -0.5);
          line(c, p, '#f9ffde', 1.4);
          c.restore();
        }
        const t = age / 0.81;
        if (edge || t >= 1) continue;
        for (let i = 0; i < 20; i++) {
          const a = i * 2.38;
          const end = 0.68 + 0.32 * sin(i * 7) ** 2;
          const u = t / end;
          if (u > 1) continue;
          const span = (0.11 + 0.15 * cos(i * 3.2) ** 2) * k;
          const xx = x + u * span * cos(a),
            yy = y + u * span * sin(a);
          const lift = 4 * u * (1 - u) * span;
          const r = (2 + sin(i * 1.3)) * (1 - u * 0.6);
          oval(c, xx + 3, yy + 1, r * 1.3, r * 0.6, '#06273377');
          oval(c, xx, yy - lift, r, r * 1.45, '#c7fcf8cc', a, '#fff', 0.8);
        }
      }
    },
  };
}
