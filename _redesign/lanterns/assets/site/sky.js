/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The distant lamps rise slowly. A tap below lights a nearer flight and a shower of burning paper.
import { paper, random, sin, cos, place, brush, line, oval, bloom, ease, clip, min } from './paintbox.js';
import { light } from './silk.js';
const r = random(578);
const sky = Array.from({ length: 26 }, (_, i) => [r(), r(), r(), r(), i % 2]);
const seeds = Array.from({ length: 54 }, () => [r(), r(), r(), r()]);
function envelope(orange) {
  return paper(
    58,
    78,
    (c) => {
      c.translate(29, 37);
      const body = 'M-16 31L-25 -18Q-25 -34 0 -35Q25 -34 25 -18L16 31Q0 35 -16 31';
      const glow = orange
        ? ['#fffcc7', '#ffed99', '#ff9527', '#da3238']
        : ['#fff887', '#ffa536', '#ff5231', '#cb1642'];
      brush(c, body, bloom(c, -3, 13, 53, ...glow), '#fc7239', 2.1);
      line(c, 'M-14 -32L-8 32M10 32L15 -32M-21 -3Q0 3 21 -3', '#a1202c67', 1.67);
      brush(c, 'M-22 -21Q1 -25 0 12L-10 26Z', '#fffcc042');
      oval(c, 0, 31, 16, 2.5, '#ffbf33', 0, '#bf2336', 2);
      oval(c, 0, 30, 6, 3, '#fffcaf');
    },
    1.16,
  );
}
const flying = [envelope(false), envelope(true)];
export function fly(c, x, y, k, tone, a) {
  light(c, x, y + 6 * k, 78 * k, tone, 0.73);
  place(c, x, y, a, k, () => c.drawImage(flying[tone], -29, -37, 58, 78));
}
// The drifting lights disappear into the high clouds underneath the navigation.
function mist(s, y) {
  const edge = s.narrow ? 88 : 58;
  return ease((y + s.scroll - edge + 10) / 60);
}
export function lamps(s, water, t) {
  const { c, W } = s;
  const k = min(W * 0.00158, s.H * 0.00147);
  c.save();
  for (const [a, b, g, v, j] of sky) {
    const phase = (b + t * (0.021 + 0.03 * v)) % 1;
    const x = W * ((a + sin(t * 0.44 + 7 * g) * 0.023 + 4 - 0.079 * s.u) % 1);
    const y = water * (0.89 - phase * 1.03);
    const strength = mist(s, y);
    if (!strength) continue;
    c.globalAlpha = strength * ease(phase * 7) * (0.54 + 0.45 * v);
    fly(c, x, y, k * (0.061 + 0.25 * g ** 3), j, 0.143 * cos(4.14 * g + 0.73 * t));
  }
  c.restore();
}
export function festival(n = 54) {
  let born = -12,
    x0,
    y0,
    answer = false,
    stop;
  return {
    light(s, x, y, i) {
      answer = stop !== i || !answer;
      stop = i;
      x0 = x;
      y0 = y;
      born = s.t;
    },
    clear(i) {
      if (stop === i) {
        answer = false;
        born = -12;
      }
    },
    draw(s, t) {
      const age = s.calm ? (answer ? 0.91 : 15) : s.t - born;
      if (age >= 5 || s.i !== stop) return;
      const { c, W, H } = s;
      const k = min(W * 0.0023, H * 0.00146);
      c.save();
      for (let i = 0; i < n; i++) {
        const [a, b, g, d] = seeds[i];
        const root = age - (i % 10 === 0 ? b * 0.71 : b * 0.16);
        if (root <= 0) continue;
        const lighted = i % 10 === 0;
        const u = clip(root / (lighted ? 4.21 : 0.81 + d * 1.58));
        if (u >= 1) continue;
        const x =
          x0 + (a - 0.5) * k * (lighted ? 510 : 610) * Math.sqrt(u) + sin(root * 3.2 + 4 * g) * k * 12;
        const y = y0 - k * u * (lighted ? 874 : 324) * (1 + b * 0.78) + (lighted ? 0 : 317 * k * u * u);
        const strength = mist(s, y);
        if (!strength) continue;
        c.globalAlpha = strength * ease(u * 18) * ease((1 - u) * 5);
        if (lighted) fly(c, x, y, k * (0.21 + d * 0.26), i % 20 ? 0 : 1, 0.16 * sin(t * 3.1 + i));
        else {
          light(c, x, y, (8 + 14 * g) * k, 0, 0.5);
          oval(c, x, y, k * (2.9 * g + 0.81), k * 1.19, '#ffe779', t * 4 + d * 7);
        }
      }
      c.restore();
    },
  };
}
