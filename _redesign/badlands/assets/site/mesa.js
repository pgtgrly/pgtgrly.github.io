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

function bands(c, color, rand, x, y, w, h, d) {
  // A tilted cap, undercut shelf, fault and widening talus share the
  // strata, including where each bed turns the corner into the shade.
  const rows = 6 + Math.floor(rand() * 4);
  const crown = 0.65 + rand() * 0.25;
  const fault = rand() > 0.46 ? 1 : -1;
  const slope = (rand() - 0.5) * 0.092;
  const jut = min(0.41, (0.52 * h) / w);
  const light = 0.32 + 0.24 * rand();
  const gap = 0.025 + 0.04 * rand();
  const strata = [];
  const ridge = rand() * 0.26;
  for (let j = 0; j <= rows; j++) {
    const f = j === 0 ? 0 : j === rows ? 1 : (j + 0.39 * (rand() - 0.5)) / rows;
    const flare = jut * f * f * (0.36 + f);
    const center = 0.5 + (f * 0.12 + 0.11 * max(0, f - 0.4)) * fault;
    const tier = crown + 0.064 * rand() + (j === 1 ? 0.109 : j === 2 ? -0.086 : 0);
    const cut = rand() * 0.08;
    const l = center - tier * 0.5 - flare + cut;
    const r = center + tier * 0.5 + flare;
    const split = light + flare * ridge * fault + sin(j * 2.7) * 0.027;
    const edge = (u, d = 0) => [x + w * u, y + h * (f + (1 - f) * ((u - 0.54) * slope + d))];
    strata.push([
      edge(l, 0.024),
      edge(l + (split - l) * 0.2, 0.011),
      edge(split - gap, -0.019),
      edge(split, -0.005),
      edge(r - gap, 0.013),
      edge(r, 0.032),
    ]);
  }
  // The silhouette underneath also seals antialiasing gaps at distance.
  c.beginPath();
  c.moveTo(...strata[rows][0]);
  for (let j = rows; j >= 0; j--) c.lineTo(...strata[j][0]);
  for (const p of strata[0]) c.lineTo(...p);
  for (let j = 1; j <= rows; j++) c.lineTo(...strata[j][5]);
  c.fillStyle = color[3];
  c.fill();
  const colorBySide = [3, 1, 2, 4, 5];
  function lerp(a, b, f) {
    return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
  }
  function chip(a, b, d, e, tint) {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.lineTo(...d);
    c.lineTo(...e);
    c.fillStyle = tint;
    c.fill();
  }
  // On a distant outcrop the thin seam would only be a fraction of a
  // pixel. Combine these beds into two faces, keeping the carved outline
  // and the same erosion sequence along the rest of the ridge.
  const tiny = min(w, h) * d < 27 || h * d < 51;
  for (let i = 0; i < rows; i++) {
    const face = strata[i],
      base = strata[i + 1];
    const bed = i === 1 || i === 4 ? 1 : rand() > 0.75 ? -1 : 0;
    if (tiny) {
      chip(face[0], face[2], base[2], base[0], color[2 + bed]);
      chip(face[2], face[5], base[5], base[2], color[4 + bed]);
      if (!i) chip(face[0], face[5], lerp(face[5], base[5], 0.103), lerp(face[0], base[0], 0.175), color[0]);
      for (let j = 0; j < (i ? 11 : 6); j++) rand();
      continue;
    }
    for (let j = 0; j < 5; j++) {
      const a = face[j],
        b = face[j + 1],
        d = base[j + 1],
        e = base[j];
      const depth = min(5, max(1, colorBySide[j] + bed));
      chip(a, b, d, e, color[depth]);
      const cap = i ? rand() * 0.14 : 0.16;
      if (i === 0 || j % 2 === 1)
        chip(a, b, lerp(b, d, cap * 0.58), lerp(a, e, cap), i % 2 ? '#130f313e' : i ? '#ffeca451' : color[0]);
      if (j % 2 === 1 || j === 0) {
        const p = rand() * 0.7;
        const q = rand() * 0.072 + 0.037;
        if (j !== 0)
          chip(lerp(a, b, p + 0.05), lerp(a, b, p + q + 0.05), lerp(e, d, p), lerp(a, b, p), '#200d2834');
        if (i % 3 === 1) chip(lerp(a, b, 0.52), lerp(b, d, 0.63), d, lerp(e, d, 0.83), '#210f2e40');
      }
    }
  }
  if (w > 47) {
    let a = strata[0][2];
    for (let i = 0; i < min(4, rows); i++) {
      const b = lerp(strata[i + 1][1], strata[i + 1][2], 0.73 + rand() * 0.32);
      chip(a, [a[0] + 0.018 * w, a[1]], [b[0] + 0.015 * w, b[1]], b, '#28152db5');
      a = b;
    }
  }
}
function ranges(c, W, Y, m, z, r, inks, density) {
  const H = m * (0.24 + z * 0.085);
  // Each ridge starts below the previous one's cap. Leave gaps for sky.
  const shade = inks[z];
  for (let j = -1; j <= Math.ceil(W / (0.13 * m)); j++) {
    const x = m * (j * 0.13 + 0.05 * r());
    const floor = z === 0 ? 0.12 : 0.065;
    const h = H * (floor + r() * (z === 2 ? 0.49 : 0.56));
    const w = m * (0.052 + r() * 0.24);
    const y = Y - h;
    c.fillStyle = shade[2];
    c.beginPath();
    c.moveTo(x - w * 0.42, Y);
    c.lineTo(x + w * 0.24, y + h * 0.25);
    c.lineTo(x + w * 0.73, y + h * 0.44);
    c.lineTo(x + w * 1.42, Y);
    c.closePath();
    c.fill();
    if (z === 0) {
      c.beginPath();
      c.moveTo(x, Y);
      c.lineTo(x + w * 0.08, y);
      c.lineTo(x + w * 0.51, y + h * 0.049);
      c.lineTo(x + w * 0.56, y + h * 0.22);
      c.lineTo(x + w * 0.6, y + h * 0.25);
      c.lineTo(x + w * 0.82, Y);
      c.fillStyle = shade[1];
      c.fill();
    } else bands(c, shade, r, x, y, w * 0.74, h, density);
  }
  // A jagged wall at either edge makes a valley down the middle.
  if (z === 2) {
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(W, 0);
        c.scale(-1, 1);
      }
      const d = (side ? 0.89 : 1.1) * (inks === dusk && W / m < 1.31 ? 0.8 : 1);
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
        bands(c, shade, r, x, Y - h, w, h, density);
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
function floor(c, W, H, horizon, m, r, evening, density) {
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
    bands(c, evening ? dusk[2] : day[2], r, x, y0 - h, m * 0.17, h * 2, density * 0.4);
  }
}
function horizonScene(c, { W, H, level, moon, evening, density }) {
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
    ranges(c, W, Y, m, i, r, inks, density);
    c.fillStyle = inks[i][3];
    c.fillRect(0, Y - 1, W, level + 2 - Y);
    if (i < 2) {
      const color = evening ? '#a67dcc' : '#ffd796';
      c.fillStyle = wash(c, 0, Y - m * 0.18, 0, Y, color + '00', color + '5f');
      c.fillRect(0, Y - m * 0.18, W, m * 0.26);
    }
  }
  floor(c, W, H, level, m, r, evening, density);
}
export function terrain(s, evening) {
  const { W, H, low, sharp } = s;
  const f = s.frame(evening ? 4 : 0);
  const portrait = f.w > W * 0.84 && H >= W;
  const heroScale = min(f.w / 1048, f.h / 1054);
  const watch = evening && f.x > W * 0.59;
  const reach = W > H && H < 481;
  const campScale = min(f.w / 1100, f.h / 927);
  const campY = f.y - (watch ? (f.end - f.top) * 0.5 : 0);
  const level = evening
    ? min(0.79 * H, max(0.31 * H, campY + campScale * 91))
    : min(0.79 * H, max(0.47 * H, f.y + heroScale * 154));
  const m = min(W, H);
  const space = f.h * 0.5 + min(33, f.h * 0.058) - 440 * heroScale;
  const radius = min(m * 0.185, max(m * 0.095, (space - 32) * 0.5));
  const clear = min(H * 0.159, max(H * 0.094, (W - 389) * 0.165));
  const moon = watch
    ? [f.x - f.w * 0.337, H * 0.21, m * 0.063]
    : evening
      ? [
          W * (portrait ? 0.17 : 0.746),
          portrait ? max(53, min(f.y * 0.379, H * 0.112)) : max(82, H * 0.154),
          m * 0.095,
        ]
      : [
          W * (portrait ? 0.704 : 0.815),
          portrait
            ? f.y - f.h * 0.5 + max(radius + 8, space * 0.5)
            : reach
              ? f.y - f.h * 0.5 + clear + 7
              : min(H * 0.3, level * 0.403),
          portrait ? radius : reach ? clear : m * 0.179,
        ];
  const d = min(1.26, sharp, Math.sqrt((low ? 416000 : 1040000) / (W * H)));
  const tile = paper(
    W,
    H,
    (c) => horizonScene(c, { W, H, level, moon, evening, density: d * (low ? 0.39 : 1) }),
    d,
  );
  const bits = random(49);
  const flecks = Array.from({ length: low ? 13 : 31 }, () => [bits(), bits(), bits()]);
  function paint(c, t) {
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
  }
  paint.release = () => {
    tile.width = tile.height = 0;
  };
  return paint;
}
