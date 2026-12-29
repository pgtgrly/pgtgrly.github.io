/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The old city, from the light after lunch to the first evening lamps.
import {
  wash,
  bloom,
  paper,
  oval,
  place,
  clip,
  brush,
  random,
  sin,
  cos,
  mix,
  ease,
  min,
  max,
} from './paintbox.js';
import { slab, ray, pol, length } from './pol.js';

function oldCity(c) {
  const r = random(3648),
    blue = '#256786',
    pink = '#ffb86c';
  const dome = (x, y, k) => {
    place(c, x, y, 0, k, () => {
      brush(c, 'M-28 2V-4Q-41-23-15-37L0-47L15-37Q41-23 28-4V2Z', blue);
      brush(c, 'M-27-5Q-34-24-8-36Q-27-18-19-5Z', pink);
      slab(c, -1, -61, 2, 20, blue);
      oval(c, 0, -53, 3, 3, blue);
      slab(c, -35, 1, 70, 5, blue);
      for (let i = -3; i <= 3; i++) slab(c, i * 9 - 3, 4, 6, 16, blue);
      slab(c, -34, 18, 68, 46, blue);
    });
  };
  function minar(x, y, k) {
    place(c, x, y, 0, k, () => {
      for (let i = 0; i < 4; i++) {
        const w = 8 + i * 1.4,
          b = i * 36;
        slab(c, -w, b, w * 2, 38, blue);
        slab(c, -w - 4, b + 2, w * 2 + 8, 5, blue);
        slab(c, -w - 1, b + 10, w * 2 + 2, 2, pink);
        slab(c, -w + 3, b + 12, 2, 25, '#ee8f6b');
        for (let j = 0; j < 2; j++) slab(c, -1 + j * 5, b + 16, 3, 8, pink);
      }
      dome(0, -20, 0.4);
    });
  }
  for (let x = 0; x < 1800;) {
    const w = 16 + r() * 42,
      y = 135 + r() * 31;
    slab(c, x, y, w + 1, 160, blue);
    if (r() > 0.74) slab(c, x + w * 0.4, y - 14, w * 0.42, 29, blue);
    for (let j = 0; j < 3; j++) slab(c, x + 4 + (j * (w - 7)) / 3, y + 7, 4, 5, '#ffb677cc');
    x += w;
  }
  for (const x of [270, 1110]) {
    for (let i = -1; i <= 1; i++) {
      const y = i === 0 ? 99 : 123;
      dome(x + 48 * i, y, i === 0 ? 0.97 : 0.55);
      slab(c, x + 48 * i - 24, y + 20, 50, 49, blue);
    }
    minar(x - 86, 59, 1);
    minar(x + 86, 59, 1);
  }
  for (const x of [26, 111, 497, 702, 894, 1320, 1470, 1660]) {
    const y = 75 + r() * 35;
    slab(c, x, y, 68, 100, blue);
    slab(c, x - 3, y, 74, 3, blue);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) slab(c, x + 5 + 12 * i, y + 8 + j * 15, 8, 7, pink);
    slab(c, x + 1, y - 11, 21, 11, blue);
    ray(c, x + 8, y - 8, x + 7, y - 42, blue);
    ray(c, x - 1, y - 37, x + 14, y - 34, blue);
  }
}
const tints = [
  ['#078abd', '#56ceea', '#ffdf94', '#f99553'],
  ['#1eadd3', '#81e0e5', '#ffe493', '#ff9143'],
  ['#3c84cd', '#93cced', '#ffdb76', '#ff672f'],
  ['#8755a2', '#ed8182', '#ffd377', '#fa4e3d'],
  ['#2a184e', '#693674', '#f37659', '#ffb857'],
].map((a) => a.map((x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16))));
function pigment(u) {
  const i = min(3, Math.floor(u)),
    k = ease(u - i);
  return tints[i].map(
    (rgb, j) => 'rgb(' + rgb.map((x, l) => Math.round(mix(x, tints[i + 1][j][l], k))).join(',') + ')',
  );
}
let heights, light;
function cloud(c, x, y, w) {
  c.save();
  c.translate(x, y);
  c.scale(w * 0.01, w * 0.009);
  brush(c, 'M-48 3H48Q45-2 27-1Q24-8 13-5Q3-17-7-8Q-21-7-25-3Q-39-5-42 1Z', '#ffefb8');
  brush(c, 'M-49 3Q6 0 50 3L37 4H-55Z M-18 9Q-2 6 42 9Z M-68-3Q-47-6-43-3Z', '#fffeef');
  c.restore();
}
const r = random(452444);
const clouds = Array.from({ length: 20 }, () => [
  r(),
  0.06 + r() * 0.51,
  0.08 + r() * 0.37,
  0.14 + r() * 0.56,
]);
const birds = Array.from({ length: 32 }, () => [r(), r() * 0.7, 0.6 + r() * 0.98]);
const stars = Array.from({ length: 48 }, () => [r(), r() * 0.57, 0.8 + r() * 0.95]);
export function skyline(s) {
  const { c, W, H, u, t } = s,
    frame = s.frame(0);
  const sun = clip(u * 0.27),
    dusk = ease((u - 2.6) * 0.69);
  const base = mix(frame.y + frame.h * 0.5 + 5, H + 4, ease(u));
  const k = min(1.12, H / 772, 0.41 + W / 1920);
  const roof = base - k * 128;
  const x = W * (0.79 - 0.123 * u),
    y = mix(roof * 0.245, roof * 0.885, sun);
  const size = min(90, H * 0.108, W * 0.103);
  // Birds and cloudbanks move between gusts. The light itself only
  // changes when the sun moves or the horizon shifts on a turn.
  const radius = size * 4;
  if (!light || light.u !== u || light.W !== W || light.H !== H || light.roof !== roof) {
    light = {
      u,
      W,
      H,
      roof,
      sky: wash(c, 0, 0, 0, roof * 1.13, ...pigment(u)),
      halo: bloom(c, x, y, radius, '#ffea8eaf', '#ffe49c00'),
      sun: wash(c, x, y - size, x, y + size, '#fffee7', '#ffdb65'),
    };
  }
  slab(c, 0, 0, W, H, light.sky);
  slab(c, x - radius, y - radius, radius * 2, radius * 2, light.halo);
  oval(c, x, y, size * 1.23, size * 1.23, '#fffce034', 0, '#ffedacc4', 1.25);
  oval(c, x, y, size, size, light.sun);
  for (const [a, b, z, alpha] of clouds) {
    const width = max(W, H);
    const q = (a + 1.83 + (t * 0.0067 - u * 0.097) * z) % 1;
    const px = q * (W + width * 0.49) - width * 0.26;
    c.globalAlpha = alpha * (1 - 0.62 * dusk);
    cloud(c, px, b * roof, width * z);
  }
  if (dusk > 0) {
    for (const [a, b, z] of stars) {
      c.globalAlpha = dusk * (0.66 + 0.29 * sin(t * 1.9 + 96 * b));
      oval(c, a * W, b * roof, z, z, '#fff0b8');
    }
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 2; j++) {
    const z = k * (j ? 0.93 : 0.58);
    heights ??= paper(1800, 292, oldCity, s.low ? 0.61 : 0.89);
    c.globalAlpha = (j ? 0.33 : 0.16) + 0.31 * dusk;
    const offset = ((W * 0.5 - k * (u * (j ? 141 : 64) + (j ? 915 : 763))) % (1800 * z)) - 1800 * z;
    const top = roof - z * (j ? 180 : 265);
    for (let xx = offset; xx < W; xx += 1800 * z) {
      if (xx + 1800 * z < 0) continue;
      c.drawImage(heights, xx, top, 1800 * z + 0.5, 292 * z);
      slab(c, xx, top + 292 * z - 0.5, 1800 * z + 1, 340, '#256786');
    }
  }
  c.globalAlpha = 1;
  const offset = (W * 0.5 - (760 + u * 179) * k) % (length * k);
  pol(c, s.low, offset, base - 409 * k + 28 * k, k, ease(u - 3), W);
  if (base < H) slab(c, 0, base, W, H - base, '#321834');
  for (let j = 0; j < (s.low ? 10 : 20); j++) {
    const [a, b, z] = birds[j];
    const dx = (a + 0.0051 * t * z + 0.84 + u * 0.123) % 1;
    const yy = roof * (0.07 + b * 0.98) + cos(47 * a + t * 0.7) * 12;
    const f = (sin(t * 5 + a * 3 + b * 23) - 0.5) * 3;
    c.save();
    c.translate(-8 + (W + 16) * dx, yy);
    c.scale(z, z);
    c.strokeStyle = '#332943';
    c.lineWidth = 1.35;
    c.beginPath();
    c.moveTo(-5, f);
    c.quadraticCurveTo(-2, f - 1, 0, 0);
    c.quadraticCurveTo(3, f - 1, 6, f * 0.73);
    c.stroke();
    c.restore();
  }
}
