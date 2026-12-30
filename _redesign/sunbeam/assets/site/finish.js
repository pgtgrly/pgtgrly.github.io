/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The finish: what makes a flat shape look round, lit and far away. Only for a real canvas, so a pen gets these things painted
// once, inside a figure or a film.
import { TAU, between, blend, clamp, dice, disc, mix, shaded, stamp, thin } from './draw.js';

export const VIOLET = '#3a1a8c'; // what every shade leans to. Nothing here ever gets grey or black

// colours along a gradient: [how far, colour, how much of it]
export const tint = (g, stops) => {
  for (const [k, colour, alpha = 1] of stops)
    g.addColorStop(clamp(k), alpha === 1 ? colour : thin(colour, alpha));
  return g;
};
export const radial = (c, x, y, r0, r1, ...stops) => tint(c.createRadialGradient(x, y, r0, x, y, r1), stops);
export const linear = (c, x0, y0, x1, y1, ...stops) => tint(c.createLinearGradient(x0, y0, x1, y1), stops);

// light in the air around something, from its edge to nothing
export function halo(c, x, y, r0, r1, colour, alpha, tail = colour) {
  c.fillStyle = radial(
    c,
    x,
    y,
    0,
    r1,
    [0, colour, alpha],
    [r0 / r1, colour, alpha],
    [mix(r0 / r1, 1, 0.22), blend(colour, tail, 0.4), alpha * 0.52],
    [mix(r0 / r1, 1, 0.52), tail, alpha * 0.2],
    [1, tail, 0],
  );
  c.beginPath();
  c.arc(x, y, r1, 0, TAU);
  c.fill();
}
// the same for things there are hundreds of: a soft spot, painted once for each colour. `r` is where it ends
export function spot(c, x, y, r, colour) {
  if (c.stamp) return disc(c, x, y, r * 0.5, colour);
  const side = r > 90 ? 256 : 64;
  c.drawImage(
    stamp(`spot ${colour}`, side, 1, (q) => {
      q.fillStyle = radial(
        q,
        0,
        0,
        0,
        side / 2,
        [0, colour],
        [0.34, colour, 0.9],
        [0.62, colour, 0.36],
        [1, colour, 0],
      );
      q.fillRect(-side / 2, -side / 2, side, side);
    }),
    x - r,
    y - r,
    r * 2,
    r * 2,
  );
}
// a patch of coloured air
export function mist(c, x, y, a, b, colour, alpha, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(a, b);
  c.fillStyle = radial(
    c,
    0,
    0,
    0,
    1,
    [0, colour, alpha],
    [0.35, colour, alpha * 0.62],
    [0.7, colour, alpha * 0.16],
    [1, colour, 0],
  );
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// something round: a bright side, its own colour, a shade that leans to violet, and a little light from behind at the far edge.
// `way` is where the light comes from
export function orb(
  c,
  x,
  y,
  r,
  [base, dark, bright],
  { way = -2.2, back = null, rim = 0.7, shine = 0.8 } = {},
) {
  if (r <= 0) return;
  if (c.stamp) return shaded(c, x, y, r, base, dark, null);
  const [ux, uy] = [Math.cos(way), Math.sin(way)];
  const g = c.createRadialGradient(
    x + ux * r * 0.52,
    y + uy * r * 0.52,
    r * 0.04,
    x + ux * r * 0.2,
    y + uy * r * 0.2,
    r * 1.22,
  );
  c.fillStyle = tint(g, [
    [0, blend(base, bright, 0.75)],
    [0.3, blend(base, bright, 0.22)],
    [0.55, base],
    [0.84, dark],
    [1, back ?? blend(dark, VIOLET, 0.3)],
  ]);
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
  if (r < 5) return;
  // the edge that faces the light
  if (rim) {
    c.strokeStyle = linear(
      c,
      x + ux * r,
      y + uy * r,
      x + ux * r * 0.25,
      y + uy * r * 0.25,
      [0, bright, rim],
      [1, bright, 0],
    );
    c.lineWidth = Math.max(0.8, r * 0.055);
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y, r - c.lineWidth * 0.5, way - 1.15, way + 1.15);
    c.stroke();
  }
  if (shine) {
    c.save();
    c.translate(x + Math.cos(way + 0.12) * r * 0.62, y + Math.sin(way + 0.12) * r * 0.62);
    c.rotate(way + Math.PI / 2);
    c.fillStyle = thin('#ffffff', shine * 0.75);
    c.beginPath();
    c.ellipse(0, 0, r * 0.2, r * 0.095, 0, 0, TAU);
    c.fill();
    c.restore();
  }
}

// a rounded bar or box with light along its upper edge and a shade below
export function bar(c, x, y, w, h, r, [base, dark, bright], across = false) {
  if (w <= 0 || h <= 0) return;
  const g = across ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h);
  c.fillStyle = tint(g, [
    [0, bright],
    [0.16, blend(base, bright, 0.35)],
    [0.45, base],
    [1, dark],
  ]);
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  c.fill();
}
// a hoop of tube: bright to the upper left, dark opposite, and a little light coming back at the very end
export function tube(c, x, y, r, width, [base, dark, bright], way = -2.3) {
  const [ux, uy] = [Math.cos(way) * r, Math.sin(way) * r];
  c.lineWidth = width;
  c.strokeStyle = linear(
    c,
    x + ux,
    y + uy,
    x - ux,
    y - uy,
    [0, bright],
    [0.28, base],
    [0.72, dark],
    [1, blend(dark, bright, 0.35)],
  );
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.lineWidth = width * 0.16;
  c.strokeStyle = linear(
    c,
    x + ux,
    y + uy,
    x - ux,
    y - uy,
    [0, '#ffffff', 0.85],
    [0.35, bright, 0.35],
    [0.6, bright, 0],
  );
  c.beginPath();
  c.arc(x, y, r + width * 0.24, 0, TAU);
  c.stroke();
}

// something round that is much too close to be sharp
export function bokeh(c, x, y, r, [base, dark, bright], alpha) {
  if (alpha <= 0) return;
  c.fillStyle = radial(
    c,
    x - r * 0.3,
    y - r * 0.35,
    0,
    r * 1.42,
    [0, bright, alpha],
    [0.3, base, alpha],
    [0.66, dark, alpha],
    [0.78, dark, alpha * 0.55],
    [0.9, dark, alpha * 0.12],
    [1, dark, 0],
  );
  c.beginPath();
  c.arc(x, y, r * 1.1, 0, TAU);
  c.fill();
}

// a bank of cloud: round heads in a row, a lit edge along the top, and thinner the further down
export function bank(c, W, H, y, tall, seed, colour, edge, { fade = 0.55, wide = 1, alpha = 1 } = {}) {
  const heads = [];
  for (let x = -tall, i = 0; x < W + tall; i++) {
    const r = tall * between(seed * 31 + i, 0.24, 0.62) * wide;
    const lift = Math.sin(x * 0.0038 + seed * 2.4) * 0.62 + Math.sin(x * 0.0093 + seed * 5.1) * 0.3;
    heads.push([x + r * 0.5, y + lift * tall * 0.75, r]);
    x += r * between(seed * 17 + i, 0.75, 1.25);
  }
  const shape = (dy) => {
    c.beginPath();
    for (const [x, top, r] of heads) {
      c.moveTo(x + r, top + r + dy);
      c.arc(x, top + r + dy, r, 0, TAU);
      c.rect(x - r * 1.3, top + r + dy, r * 2.6, H);
    }
  };
  const top = y - tall * 0.9,
    low = y + tall * (1 + fade * 2.4);
  c.fillStyle = linear(c, 0, top, 0, low, [0, edge, alpha], [0.35, edge, alpha * 0.6], [1, edge, 0]);
  shape(0);
  c.fill();
  c.fillStyle = linear(
    c,
    0,
    top,
    0,
    low,
    [0, blend(colour, edge, 0.35), alpha],
    [0.4, colour, alpha],
    [1, colour, alpha * 0.25],
  );
  shape(Math.max(1.5, tall * 0.035));
  c.fill();
}

// one cloud, as a heap of round heads: white on top, a shade below. `x`, `y` is its middle and `w` half its width. From above
// it has no flat foot. There are only a few of them, stamped at all sizes
const HEAP = [
  [-0.62, 0.16, 0.26],
  [-0.3, -0.12, 0.34],
  [0.16, -0.26, 0.4],
  [0.52, -0.02, 0.3],
  [0.78, 0.2, 0.2],
  [-0.82, 0.28, 0.16],
  [-0.42, 0.2, 0.26],
  [0.02, 0.14, 0.34],
  [0.42, 0.22, 0.26],
];
export function cloud(c, x, y, w, i, { tones = CLOUD, alpha = 1, above = false, flat = 1 } = {}) {
  if (alpha <= 0 || w <= 0.5) return;
  const kind = ((i % 4) + 4) % 4,
    side = w > 150 ? 560 : 190,
    sheet = stamp(`cloud ${kind} ${above} ${tones.join()}`, side, 1, (q) =>
      heap(q, side / 2.3, kind, tones, above),
    );
  const was = c.globalAlpha;
  c.globalAlpha = was * alpha;
  c.drawImage(sheet, x - w * 1.15, y - w * 1.15 * flat, w * 2.3, w * 2.3 * flat);
  c.globalAlpha = was;
}
export const CLOUD = ['#ffffff', '#e6ecff', '#b4b8f2'];
export const NIGHTLY = ['#b9a8ff', '#7a62d8', '#3f2f9a'];
function heap(c, r, kind, [bright, mid, low], above) {
  const heads = HEAP.map(([x, y, k], n) => {
    const wild = (m) => between(kind * 13 + n * m, -0.09, 0.09);
    return above
      ? [
          Math.cos((n / 9) * TAU + kind) * 0.56 * (n % 3 ? 1 : 0.35),
          Math.sin((n / 9) * TAU + kind) * 0.42 * (n % 3 ? 1 : 0.35),
          between(n + kind * 7, 0.26, 0.42),
        ]
      : [x * (kind % 2 ? 1 : -1) + wild(3), y + wild(5), k * between(kind * 7 + n, 0.85, 1.15)];
  });
  if (!above) {
    c.beginPath();
    c.rect(-r * 1.2, -r * 1.2, r * 2.4, r * 1.58);
    c.clip();
  }
  for (const [x, y, k] of above ? heads.sort((a, b) => a[2] - b[2]) : heads) {
    c.fillStyle = radial(
      c,
      (x - k * 0.34) * r,
      (y - k * 0.44) * r,
      0,
      k * r * 1.5,
      [0, bright],
      [0.42, bright],
      [0.74, mid],
      [1, low],
    );
    c.beginPath();
    c.arc(x * r, y * r, k * r, 0, TAU);
    c.fill();
  }
}

// stars too many and too far to tell apart, along a line
export function dust(c, x, y, long, wide, turn, n, seed, colour) {
  const [ux, uy] = [Math.cos(turn), Math.sin(turn)];
  for (let i = 0; i < n; i++) {
    const u = dice(seed + i * 3.3) - 0.5,
      v = (dice(seed + i * 5.7) + dice(seed + i * 7.9) - 1) * (1 - Math.abs(u) * 0.9);
    disc(
      c,
      x + ux * u * long - uy * v * wide,
      y + uy * u * long + ux * v * wide,
      between(seed + i * 9, 0.35, 1.15),
      thin(colour, between(seed + i * 11, 0.15, 0.7)),
    );
  }
}

// things that are too far off, or too near, to be sharp: painted `few` times smaller, and drawn large again. (Not every browser
// can blur a canvas.)
export function blurred(c, name, W, H, few, paint) {
  c.save();
  c.imageSmoothingQuality = 'high';
  c.drawImage(plate(name, W, H, 1 / few, paint), 0, 0, Math.ceil(W / few) * few, Math.ceil(H / few) * few);
  c.restore();
}

// a picture that stays as it is, painted once for each size of the window
const plates = new Map();
export function plate(name, w, h, sharp, paint) {
  const width = Math.ceil(w * sharp),
    height = Math.ceil(h * sharp),
    key = `${width} ${height}`;
  let q = plates.get(name);
  if (q?.key === key) return q.sheet;
  const sheet = q?.sheet ?? document.createElement('canvas');
  [sheet.width, sheet.height] = [width, height];
  const c = sheet.getContext('2d');
  c.scale(sharp, sharp);
  paint(c);
  plates.set(name, { key, sheet });
  return sheet;
}
export function forget() {
  for (const { sheet } of plates.values()) sheet.width = sheet.height = 1;
  plates.clear();
}
