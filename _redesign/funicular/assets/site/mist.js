/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Words lie on banks of mist that go with the page: dark blue in the valley and at night, bright on the lit snow. So they can be
// read whatever is behind them. One bank is painted once, in flat steps like everything else here, and stretched.
import { random, sin, PI } from './paintbox.js';

const W = 400,
  H = 640,
  EDGE = 74; // px of puffs around the solid part

function bank(c) {
  // three flat layers, each a little smaller and thicker
  [0.42, 0.62, 0.82].forEach((alpha, k) => {
    const r = random(31 + k),
      inset = 12 + k * 22,
      x0 = -W / 2 + inset,
      x1 = W / 2 - inset,
      y0 = -H / 2 + inset * 0.9,
      y1 = H / 2 - inset * 0.9;
    c.fillStyle = `rgb(255 255 255 / ${alpha})`;
    c.beginPath();
    const puffs = (from, to, n, put) => {
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          q = ((to - from) / n) * (0.62 + 0.3 * r());
        put(from + (to - from) * t, q, 5 * sin(t * PI * 3 + k));
      }
    };
    const round = (x, y, rx, ry) => {
      c.moveTo(x + rx, y);
      c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    };
    puffs(x0 + 20, x1 - 20, 6, (x, q, w) => round(x, y0 + 24 + w, q, 22 + 8 * r()));
    puffs(x0 + 20, x1 - 20, 6, (x, q, w) => round(x, y1 - 24 - w, q, 22 + 8 * r()));
    puffs(y0 + 30, y1 - 30, 9, (y, q, w) => round(x0 + 22 + w, y, 20 + 10 * r(), q));
    puffs(y0 + 30, y1 - 30, 9, (y, q, w) => round(x1 - 22 - w, y, 20 + 10 * r(), q));
    c.roundRect(x0 + 16, y0 + 20, x1 - x0 - 32, y1 - y0 - 40, 24);
    c.fill('nonzero');
  });
}

export function mist(sheet) {
  let q;
  return {
    build() {
      q = sheet.paint(W, H, bank, { fine: 0.75 });
    },
    // behind a rectangle of words
    put({ x, y, w, h }, colour, t, alpha = 1, W0 = 1e4) {
      const wide = w >= W0 * 0.8, // on a phone the sides of a bank are outside
        sx = wide ? 60 : EDGE * 0.9,
        sy = EDGE * 0.62,
        a = w + sx * 2,
        b = h + sy * 2;
      sheet.put(q, x + w / 2 + (wide ? 5 : 3) * sin(t * 0.23 + y * 0), y + h / 2, {
        wide: a / W,
        tall: b / H,
        tint: colour,
        alpha,
      });
    },
  };
}
