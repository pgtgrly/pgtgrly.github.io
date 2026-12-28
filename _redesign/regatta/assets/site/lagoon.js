/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shallow water, two currents of broken whitecaps, and schools of silver fish.
import {
  random,
  paper,
  clip,
  oval,
  wash,
  sin,
  cos,
  TAU,
  PI,
  max,
  min,
  place,
  line,
  ease,
} from './paintbox.js';
import { gleam, ripple, wake } from './ink.js';

const span = 619;
function swells(count, blades, d) {
  const r = random(count);
  return paper(
    span,
    span,
    (c) => {
      for (let i = 0; i < count; i++) {
        const x = r() * span,
          y = r() * span;
        const w = blades ? r() ** 2 * 58 + 3 : r() ** 2 * 93 + 6;
        const h = (blades ? 0.02 : 0.09) * w + r() * 2;
        const a = -0.55 + 0.25 * r();
        const col = blades ? (i % 5 === 2 ? '#baf5d46a' : '#f2ffe332') : i % 2 ? '#058eac38' : '#afffd32a';
        for (let dx = -span; dx <= span; dx += span)
          for (let dy = -span; dy <= span; dy += span) {
            if (x + dx < -w || x + dx > span + w || y + dy < -w || y + dy > span + w) continue;
            oval(c, x + dx, y + dy, w, h, col, a);
          }
      }
    },
    d,
  );
}
function flow(c, tile, x, y, run, w, h) {
  const ox = x > 0 ? x - run : x;
  const oy = y > 0 ? y - run : y;
  for (let Y = oy; Y < h; Y += run)
    for (let X = ox; X < w; X += run) c.drawImage(tile, X, Y, run + 0.32, run + 0.32);
}
function shoal(c, x, y, a, k, t, n) {
  place(c, x, y, a, k, () => {
    c.globalAlpha *= 0.55;
    for (let i = 0; i < n; i++) {
      const X = sin(11 * i) * i * 17,
        Y = (i - n * 0.5) * 18 + 9 * cos(i * 4 + t * 1.88);
      const bend = 0.44 * cos(i + t * 8);
      oval(c, X, Y, 14, 3.3, '#096988', bend * 0.24);
      oval(c, X + 4, Y - 1.8, 6, 1, '#61f6ce');
      oval(c, X - 13, Y, 3.6, 3.5, '#10749a', bend);
      oval(c, X - 15, Y + 4 * bend, 2.1, 6, '#09759b', bend);
    }
  });
}

export function lagoon() {
  const wash1 = swells(562, false, 0.89),
    wash2 = swells(382, true, 0.82);
  const r = random(7829);
  const flecks = Array.from({ length: 103 }, () => [r(), r(), TAU * r()]);
  let pool, previousW, previousH;
  const waves = Array.from({ length: 3 }, () => ({ start: -10, x: 0, y: 0 }));
  let last = -1;
  return {
    touch(s, x, y) {
      last = (last + 1) % waves.length;
      Object.assign(waves[last], { start: s.t, x, y: y + s.scroll });
    },
    fill(s) {
      const { c, W, H, u, t } = s;
      // Nothing behind the sunset moves once the quay fills the frame.
      if (s.scroll >= s.frame(4).top) {
        c.fillStyle = '#075988';
        c.fillRect(0, 0, W, H);
        return;
      }
      if (W !== previousW || H !== previousH) {
        previousW = W;
        previousH = H;
        pool = wash(
          c,
          -W * 0.05,
          H * 0.25,
          W,
          H * 0.68,
          '#007fa1',
          '#02adae',
          '#19cfb8',
          '#28ddb9',
          '#0ebcb8',
          '#047aa3',
        );
      }
      c.fillStyle = pool;
      c.fillRect(0, 0, W, H);
      const k = max(0.62, min(1.55, W / 940, H / 620));
      const run = span * k;
      flow(c, wash1, (t * 13) % run, (-s.scroll * 0.19 + 19 * t) % run, run, W, H);
      flow(c, wash2, (-t * 23) % run, (-s.scroll * 0.43 - 17 * t) % run, run, W, H);
      const high = 0.2 + 0.54 * ease((u - 0.35) * 1.4);
      shoal(
        c,
        W * (((t * 0.028 + 0.84) % 1.8) - 0.4),
        H * (high + 0.15 * sin(t * 0.19)),
        -0.46,
        k * 1.18,
        t,
        8,
      );
      shoal(
        c,
        W * (((t * 0.019 + 0.44) % 1.72) - 0.36),
        H * (0.77 + 0.09 * cos(t * 0.35)),
        0.27,
        k * 0.75,
        t * 1.2,
        6,
      );
      for (const [x, y, p] of flecks) {
        const z = sin(2.55 * t + p) * cos(p * 3.8 + t * 0.91);
        if (z < 0.18) continue;
        const X = (x * W + 9 * t) % W;
        const Y = (y * H + 3 * H - s.scroll * 0.21 + 16 * t) % H;
        if (z > 0.61) gleam(c, X, Y, 10 * k * z, wake);
        else oval(c, X, Y, (3 + 2 * z) * k, 0.95 * k, '#ffffffd0', -0.42);
      }
    },
    rings(s) {
      const { c, calm, scroll, t } = s;
      for (let i = 0; i < waves.length; i++) {
        const { start, x, y } = waves[i];
        if (calm && i !== last) continue;
        const a = calm ? 0.35 : (t - start) * 0.66;
        if (a < 0 || a >= 1) continue;
        c.save();
        c.globalAlpha = 1 - ease(a);
        for (let j = 0; j < 3; j++) {
          const f = clip((a - 0.077 * j) * 1.14);
          if (f > 0) ripple(c, x, y - scroll, (2 + 180 * Math.sqrt(f)) * (1 - 0.062 * j), 1.4 - 0.17 * j);
        }
        c.restore();
      }
    },
  };
}
const gullWing = new Path2D('M0 1Q7 -11 18 -7');
export function gull(c, x, y, k, a, phase, ink) {
  place(c, x, y, a, k, () => {
    for (const d of [1, -1]) {
      c.save();
      c.scale(d, 0.71 + 0.46 * sin(phase));
      line(c, gullWing, ink, 3.1);
      c.restore();
    }
    oval(c, 0, 1, 2.2, 5, ink, PI * 0.31);
  });
}
