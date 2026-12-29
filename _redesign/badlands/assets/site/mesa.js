/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Erosion in layers. First carve the high table into steps and short
   talus slopes. Then carry each bed through the lit and shadowed faces. */
import { paper, random, min, max, mix, cos, sin, wash, bloom, oval, spray } from './paintbox.js';
import { star, ring } from './workshop.js';

const day = [
  ['#f8b883', '#ffbf88', '#ee8e68', '#fc9f68', '#db7857', '#b95345'],
  ['#ffd28a', '#e7774c', '#b34632', '#dd633b', '#993231', '#763238'],
  ['#ffbe62', '#eb7035', '#b93621', '#9d3328', '#6f2928', '#47202a'],
];
const dusk = [
  ['#9fa4e0', '#666eac', '#4b4b8b', '#51457c', '#555072', '#3b3e70'],
  ['#7284ba', '#474878', '#433570', '#372f54', '#222442', '#2b254c'],
  ['#885584', '#45335e', '#262141', '#28234d', '#191f33', '#111628'],
];

function bands(c, color, rand, x, y, w, h) {
  const rows = 5 + Math.floor(rand() * 7);
  const tiers = [0];
  for (let i = 1; i <= rows; i++) tiers.push(i === rows ? 1 : (i + (rand() - 0.5) * 0.51) / rows);
  function across(u, v, t, depth) {
    const exponent = 1 + rand() * 0.82;
    const sway = 0.015 * (rand() - 0.5);
    const fracture = min(w * 0.32, h * 0.23);
    const at = (f) => x + w * u + fracture * Math.pow(f, exponent) * (v ? 1 : -1) + sway * w * f;
    const level = (f) => y + h * f;
    for (let i = 0; i < rows; i++) {
      const f = tiers[i],
        g = tiers[i + 1];
      const U = at(f),
        V = at(g);
      const xx = mix(x + w * 0.52, x + w * t, f),
        X = mix(x + w * 0.52, x + w * t, g);
      const ink = color[min(5, depth + (i % 4 === 2 ? 1 : rand() > 0.8 ? -1 : 0))];
      const step = i % 3 === 1 ? 0.031 : 0.008;
      const y0 = level(f),
        y1 = level(g);
      c.beginPath();
      c.moveTo(U, y0 - 0.6);
      c.lineTo(xx, y0 - 0.6);
      c.lineTo(X, y1 + 1);
      c.lineTo(V, y1 + 1);
      c.lineTo(U + step * w * (v ? -1 : 1), y0 + (y1 - y0) * 0.3);
      c.closePath();
      c.fillStyle = ink;
      c.fill();
      // Broken bright crests and thin hanging fissures along the cap.
      c.fillStyle = i % 2 ? '#180d2629' : '#ffed9f57';
      c.fillRect(U, y0, xx - U, (y1 - y0) * 0.13);
      c.fillStyle = '#220f2929';
      for (let j = 0; j < 4; j++) {
        const a = rand();
        c.fillRect(mix(U, xx, a), y0, w * (0.01 + rand() * 0.036), (y1 - y0) * (0.2 + rand() * 0.94));
      }
    }
  }
  // A subdued shared seam under both faces avoids hairlines at subpixel sizes.
  c.fillStyle = color[4];
  c.fillRect(x, y, w, h);
  across(0, 0, 0.49, 2);
  across(1, 1, 0.49, 4);
  c.fillStyle = color[0];
  c.fillRect(x, y, w, max(0.63, 0.012 * h));
  if (w > 65) {
    const cut = x + w * (0.23 + rand() * 0.57);
    c.fillStyle = color[5];
    c.fillRect(cut, y, w * 0.036, h * 0.27);
    c.fillRect(cut - w * 0.03, y + h * 0.27, w * 0.054, h * 0.17);
  }
}
function ranges(c, W, Y, m, z, r, inks) {
  const H = m * (0.24 + z * 0.085);
  // Each ridge starts below the previous one's cap. Leave gaps for sky.
  const shade = inks[z];
  for (let j = -1; j <= Math.ceil(W / (0.13 * m)); j++) {
    const x = m * (j * 0.13 + 0.05 * r());
    const floor = z === 0 ? 0.12 : 0.065;
    const h = H * (floor + r() * 0.6);
    const w = m * (0.045 + r() * 0.23);
    const y = Y - h;
    c.fillStyle = shade[2];
    c.beginPath();
    c.moveTo(x - w * 0.42, Y);
    c.lineTo(x, y);
    c.lineTo(x + w * 0.65, y + h * 0.34);
    c.lineTo(x + w * 1.42, Y);
    c.closePath();
    c.fill();
    if (z === 0) {
      c.fillRect(x, y, w * 0.67, h);
      c.fillStyle = shade[1];
      c.fillRect(x + w * 0.4, y, w * 0.27, h);
    } else bands(c, shade, r, x, y, w * 0.74, h);
  }
  // A jagged wall at either edge makes a valley down the middle.
  if (z === 2) {
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(W, 0);
        c.scale(-1, 1);
      }
      const d = side ? 0.89 : 1.1;
      for (const [u, v, b] of [
        [-0.029, 0.56, 0.14],
        [0.109, 0.46, 0.065],
        [0.176, 0.29, 0.095],
        [0.239, 0.214, 0.078],
        [0.335, 0.134, 0.035],
      ]) {
        const x = m * u * 1.1,
          w = m * b,
          h = m * v * d * (0.68 + r() * 0.23);
        bands(c, shade, r, x, Y - h, w, h);
      }
      c.restore();
    }
  }
}
function flare(c, x, y, r, evening) {
  const fog = evening ? '#b7f1ff' : '#d0fff1';
  const shadow = evening ? '#1f2353' : '#17334b';
  ring(c, x, y, r * 2.11, bloom(c, x, y, r * 2.11, '#fff5d7', '#ffffbdaf', fog + '00'));
  for (let i = 0; i < 3; i++) {
    const d = (1.04 + i * 0.084) * r;
    ring(c, x, y, d, null, fog + (i ? '47' : 'bb'), i === 0 ? r * 0.032 : r * 0.009);
  }
  c.fillStyle = bloom(c, x, y, r * 1.29, '#ffc16a', '#fffeae', '#ffffe500');
  c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  ring(
    c,
    x - r * 0.034,
    y + r * 0.036,
    r,
    bloom(c, x - r * 0.28, y + r * 0.36, r * 1.49, shadow, shadow, evening ? '#b6728d' : '#2692a2'),
    fog,
    r * 0.009,
  );
  c.save();
  ring(c, x - r * 0.034, y + r * 0.036, r);
  c.clip();
  const ink = evening ? '#221842' : '#213d4e';
  for (let n = 0; n < 7; n++)
    oval(
      c,
      x - r * 0.08,
      y + (n * 0.116 - 0.52) * r,
      r * 1.7,
      r * (0.04 + 0.056 * cos(n * 1.5 + 2) ** 2),
      ink + '3b',
      -0.37,
    );
  c.restore();
  oval(c, x + r * 0.68, y - r * 0.72, r * 0.78, r * 0.024, '#fffff2', -0.72);
  star(c, x + r * 0.68, y - r * 0.72, r * 0.198, '#ffffff');
  ring(
    c,
    x + r * 0.68,
    y - r * 0.72,
    r * 0.33,
    bloom(c, x + r * 0.68, y - r * 0.72, r * 0.33, '#ffffff', '#fffaaa00'),
  );
}
function floor(c, W, H, horizon, m, r, evening) {
  const y = horizon - 0.5;
  c.fillStyle = wash(
    c,
    0,
    y,
    0,
    H,
    evening ? '#7c5880' : '#ffb963',
    evening ? '#39305d' : '#e86735',
    evening ? '#171935' : '#803126',
    evening ? '#12142d' : '#471f29',
  );
  c.fillRect(0, y, W, H - y + 1);
  const inks = evening
    ? ['#171629', '#31304d', '#33284a', '#463960', '#4b4163']
    : ['#6e2726', '#bc3923', '#d94e25', '#ed6831', '#feab56'];
  // Cast the sand channels in perspective and fray the edges with pebbles.
  const sx = W * 0.7;
  for (let j = 0; j < 23; j++) {
    const a = r() * W,
      b = r() * W;
    c.beginPath();
    c.moveTo(sx + (a - sx) * 0.12, y);
    c.lineTo(b, H + 1);
    c.lineTo(b + m * (0.016 + r() * 0.09), H + 1);
    c.closePath();
    c.fillStyle = j % 2 ? '#ffdf9c0c' : '#140d2413';
    c.fill();
  }
  for (let i = 0; i < 160; i++) {
    const u = r(),
      x = r() * W,
      v = y + u * u * (H - y);
    const w = m * (r() * 0.08 + 0.03) * (0.22 + u);
    oval(c, x, v, w, m * (0.00055 + u * u * r() * 0.011), inks[i % 5] + '8c', 0.07 * sin(i * 1.6));
  }
  for (let i = 0; i < 110; i++) {
    const u = r(),
      x = r() * W,
      v = y + u * u * (H - y);
    const w = m * (0.002 + r() * 0.026) * (0.18 + u * u * 1.5);
    c.fillStyle = inks[0] + 'b9';
    c.beginPath();
    c.moveTo(x - w * 1.8, v + 0.08 * w);
    c.lineTo(x + w, v);
    c.lineTo(x - w * 0.9, v + 0.39 * w);
    c.closePath();
    c.fill();
    c.fillStyle = inks[1];
    c.beginPath();
    c.moveTo(x - w * 0.35, v);
    c.lineTo(x - w * 0.14, v - w * 0.36);
    c.lineTo(x + w * 0.39, v - w * 0.29);
    c.lineTo(x + w * 0.61, v);
    c.closePath();
    c.fill();
    c.fillStyle = inks[4];
    c.fillRect(x - w * 0.16, v - w * 0.37, 0.55 * w, max(0.5, w * 0.092));
  }
  spray(c, r, 2100, 0, y, W, H - y, '#ffe4bc40', m * 0.002);
  for (let i = 0; i < 11; i++) {
    const x = (i % 2 ? W : 0) + m * (r() - 0.5) * 0.67;
    const y0 = H - m * 0.068 * r();
    const h = m * (0.015 + r() * 0.16);
    bands(c, evening ? dusk[2] : day[2], r, x, y0 - h, m * 0.17, h * 2);
  }
}
function horizonScene(c, { W, H, level, moon, evening }) {
  const r = random(evening ? 534 : 2114);
  const m = min(W, H);
  const top = evening ? '#09162f' : '#0b3c5a',
    mid = evening ? '#3d4b9a' : '#3abcb7',
    low = evening ? '#896bb0' : '#fcde91';
  c.fillStyle = wash(c, 0, 0, 0, level + 0.4, top, mid, evening ? '#5f7fc3' : '#9be0ca', low);
  c.fillRect(0, 0, W, level + 1);
  const start = evening ? 840 : 144;
  for (let i = 0; i < start; i++) {
    const x = W * r(),
      y = level * r() * 0.9;
    c.fillStyle = i % 3 ? '#ffffe97f' : '#f9fff6bf';
    c.fillRect(x, y, 1.5, 1.5);
    if (i % 47 === 17) star(c, x, y, m * (0.003 + r() * 0.009), '#f5fbff');
  }
  const [x, y, R] = moon;
  flare(c, x, y, R, evening);
  if (evening) {
    const q = R * 0.42;
    ring(
      c,
      x + 1.39 * R,
      y + R * 0.69,
      q,
      wash(c, x + R, y + R, x + 1.65 * R, y, '#701e54', '#db796f', '#fff1bb'),
      '#ffb788',
      2,
    );
    oval(c, x + 1.39 * R, y + R * 0.69, q * 1.9, q * 0.144, null, 0.39, '#ffad79', q * 0.075);
  }
  // High winds pulled into a narrow ribbon over the far wall.
  for (let j = 0; j < 14; j++) {
    const x = r() * W,
      v = level * (0.13 + r() * 0.71),
      w = m * (0.22 + r() * 0.56);
    oval(c, x, v, w, m * (0.001 + r() * 0.004), evening ? '#c2daff16' : '#ffffdd55', -0.064);
  }
  const inks = evening ? dusk : day;
  for (let i = 0; i < 3; i++) {
    const Y = level - (2 - i) * m * 0.078;
    ranges(c, W, Y, m, i, r, inks);
    c.fillStyle = inks[i][3];
    c.fillRect(0, Y - 1, W, level + 2 - Y);
    if (i < 2) {
      const color = evening ? '#a67dcc' : '#ffd796';
      c.fillStyle = wash(c, 0, Y - m * 0.18, 0, Y, color + '00', color + '5f');
      c.fillRect(0, Y - m * 0.18, W, m * 0.26);
    }
  }
  floor(c, W, H, level, m, r, evening);
}
export function terrain(s, evening) {
  const { W, H, low, sharp } = s;
  const portrait = W < H;
  const f = s.frame(evening ? 4 : 0);
  const heroScale = min(f.w / 1034, f.h / 1003);
  const level = evening ? H * (portrait ? 0.51 : 0.65) : min(H * 0.79, max(H * 0.47, f.y + heroScale * 154));
  const m = min(W, H);
  const moon = evening
    ? [W * (portrait ? 0.32 : 0.26), H * (portrait ? 0.21 : 0.26), m * 0.139]
    : [
        W * (portrait ? 0.67 : 0.812),
        portrait ? max(f.y - f.h * 0.372, H * 0.17) : min(H * 0.3, level * 0.405),
        m * (portrait ? 0.213 : 0.179),
      ];
  const d = min(1.26, sharp, Math.sqrt((low ? 416000 : 1040000) / (W * H)));
  const tile = paper(W, H, (c) => horizonScene(c, { W, H, level, moon, evening }), d);
  const bits = random(49);
  const flecks = Array.from({ length: low ? 13 : 31 }, () => [bits(), bits(), bits()]);
  return function paint(c, t) {
    c.drawImage(tile, 0, 0, W, H);
    for (const [a, b, h] of flecks) {
      const progress = (a + t * (0.024 + h * 0.047)) % 1;
      const x = W * (1.3 - progress * 1.51),
        y = level + b * (H - level) - sin(t * 0.73 + h * 3.19) * m * 0.012;
      if (evening) star(c, x, y, m * (0.001 + 0.002 * h), '#e0fdff9b');
      else oval(c, x, y, 0.027 * m * h, 0.0018 * m, '#ffeb8a7d', -0.08 + 0.14 * b);
    }
    if (!evening) {
      const [x, y, r] = moon;
      star(c, x + r * 0.675, y - r * 0.715, r * (0.14 + 0.05 * sin(t * 2.58)), '#ffffe8');
    }
  };
}
