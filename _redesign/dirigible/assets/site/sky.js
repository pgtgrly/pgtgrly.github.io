/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The turn from a sunlit port to the night sky, with small travellers on the way up.
import {
  clip,
  ease,
  mix,
  random,
  oval,
  line,
  bloom,
  wash,
  sin,
  cos,
  TAU,
  min,
  max,
  place,
  brush,
} from './paintbox.js';
import { veil, flare, navy, ivory, brass, smoke, red, box, stud, gilt } from './foundry.js';
import { weather } from './clouds.js';

const air = [
  [0x398db3, 0x8ad7d3, 0xfde59a, 0xe77b54],
  [0x32779f, 0x6cb8bf, 0xf7ddac, 0xf99663],
  [0x345881, 0xc37871, 0xffbb62, 0xbf4548],
  [0x151d47, 0x604470, 0xf3846e, 0xe79062],
  [0x0a162c, 0x182d54, 0x534071, 0xcb6657],
];
const swatch = (a, b, f) => {
  const rgb = [16, 8, 0].map((v) => Math.round(mix((a >> v) & 255, (b >> v) & 255, f)));
  return 'rgb(' + rgb.join(',') + ')';
};
function heavens(seed) {
  const r = random(seed);
  const points = Array.from({ length: 162 }, () => [r(), r(), 0.5 + 1.2 * r(), r() * TAU]);
  return ({ c, u, t, W, H }) => {
    const light = ease((u - 2.32) * 0.78);
    if (!light) return;
    c.save();
    c.globalAlpha = light;
    c.fillStyle = ivory;
    for (const [x, y, k, a] of points) {
      const xx = x * W,
        yy = ((y + u * 0.054) % 1) * H;
      c.fillRect(xx, yy, k, k);
      if (k > 1.58 && y < 0.68) flare(c, xx, yy, k * (4.85 + 2.8 * cos(a + t * 1.6)));
    }
    const r = min(W, H) * 0.087;
    // Leave the upper right quadrant to the row of links in portrait.
    place(c, W * (W < H ? 0.177 : 0.77), H * (W < H ? 0.084 : 0.135), 0.33, r / 72, () => {
      oval(c, 0, 0, 193, 193, bloom(c, 0, 0, 193, '#e7ecff44', '#afc2ff00'));
      brush(
        c,
        'M0 -72C-26 -59 -44 23 46 47C-19 84 -85 36 -76 -18Q-68 -69 0 -72Z',
        wash(c, -66, 4, 23, 45, '#fff8d3', '#fff4af', '#ffd773'),
      );
      line(c, 'M-74 -59A91 91 0 0 0 20 73', '#f7f4ca6a', 1.3);
      for (let i = 0; i < 4; i++) oval(c, -60 + i * 14, 17 + i * 10, 2 + i, 1.5 + i, '#b6684a39');
    });
    c.restore();
  };
}
function sunlight({ c, u, W, H }) {
  const light = 1 - ease((u - 2.34) * 0.97);
  if (!light) return;
  const x = W * (0.797 - 0.201 * u),
    y = H * (0.235 + 0.227 * u);
  const r = min(W * 0.16, H * 0.138);
  c.save();
  c.globalAlpha = light;
  oval(c, x, y, r * 3, r * 3, bloom(c, x, y, r * 3, '#fff3c6ca', '#fbe6a488', '#ffd77e30', '#ffcd7900'));
  const paint = bloom(c, x, y, r * 4, '#fff9bf53', '#ffe8b313', '#fffbc800');
  for (let i = 0; i < 27; i++) {
    const a = (i * TAU) / 27;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 4 * r * cos(a), y + 4 * r * sin(a));
    c.lineTo(x + 4 * r * cos(a + 0.064), y + 4 * r * sin(a + 0.064));
    c.fillStyle = paint;
    c.fill();
  }
  oval(c, x, y, r * 0.97, r * 0.97, null, 0, '#fffcefa3', 1.35);
  oval(c, x, y, r * 0.88, r * 0.88, null, 0, '#fffcefa3', 3.8);
  oval(c, x, y, r * 0.806, r * 0.806, wash(c, x, y - r, x, y + r, '#fffdf0', '#fff6b0'));
  c.restore();
}
function balloon(c, x, y, k) {
  place(c, x, y, -0.12, k, () => {
    box(c, -7, 34, 14, 11, brass, navy, 2);
    line(c, 'M-13 17L-5 38M13 17L5 38', navy, 1.6);
    brush(c, 'M-9 23C-23 9 -46 -40 0 -45C42 -40 32 -8 10 23Z', red, navy, 2);
    brush(c, 'M-6 23Q-25 -33 0 -44Q27 -34 5 23Z', ivory);
    brush(c, 'M-2 23Q-9 -39 1 -44Q13 -36 1 23Z', smoke);
    line(c, 'M-25 -20Q0 -8 28 -20', gilt, 2.6);
    stud(c, 0, -14, 3.3);
  });
}
function travellers({ c, W, H, u, t }) {
  const fade = clip(1 - (u - 1.97) * 1.32);
  if (!fade) return;
  c.save();
  c.globalAlpha = fade * 0.82;
  const unit = max(0.68, min(W / 1100, H / 745));
  for (let i = 0; i < 3; i++) {
    const x = W * (0.11 + 0.069 * i - 0.06 * sin(t * 0.1 + i * 0.21) + 0.102 * u);
    const y = H * (0.192 + 0.046 * (i % 2) + 0.03 * cos(t * 0.27 + i) + 0.065 * u);
    balloon(c, x, y, [0.91, 0.53, 0.33][i] * unit);
  }
  for (let i = 0; i < 7; i++) {
    const x = W * (((t * 0.012 + i * 0.033 + 0.57 + 0.085 * u) % 1.34) - 0.11);
    const y = H * (0.236 + sin(i * 2.9 + t * 0.37) * 0.033 + 0.051 * u);
    place(c, x, y, 0.24 * sin(i * 1.5 + t), unit * (0.72 + 0.24 * sin(i)), () => {
      c.scale(1, 0.74 + 0.58 * sin(t * 5 + i));
      line(c, 'M-11 -4Q-4 -8 0 0Q4 -9 12 -5', navy, 2.05);
    });
  }
  c.restore();
}
export function sky() {
  const clouds = weather(),
    stars = heavens(392);
  let shade,
    old = -1,
    ht;
  return {
    draw(s) {
      const { c, W, H, u } = s;
      if (H !== ht || u !== old) {
        ht = H;
        old = u;
        const i = min(3, Math.floor(u));
        const inks = air[i].map((a, j) => swatch(a, air[i + 1][j], u - i));
        shade = wash(c, 0, 0, 0, H, ...inks);
      }
      c.fillStyle = shade;
      c.fillRect(0, 0, W, H);
      sunlight(s);
      stars(s);
      clouds(s);
      travellers(s);
    },
    clouds,
    passing: clouds.passing,
    night: clouds.night,
    print({ c, W, H }) {
      veil(c, W, H);
    },
  };
}
