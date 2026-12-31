/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brush: flat shapes with soft shading, and glow in steps. Every picture is painted with these and nothing else.
import { lowPower } from './surface.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
// 0 before a, 1 after b, and soft in between
export const step = (a, b, v) => ease(clamp((v - a) / (b - a)));

// numbers that look like chance and are the same every time
export const dice = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const between = (n, a, b) => a + dice(n) * (b - a);

const hex = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
const blends = new Map(),
  rgba = new Map();
function channels(colour) {
  let rgb = rgba.get(colour);
  if (!rgb) {
    rgb = hex(colour).join();
    if (rgba.size >= 512) rgba.delete(rgba.keys().next().value);
    rgba.set(colour, rgb);
  }
  return rgb;
}
// a colour between two others, written as #rrggbb
export const blend = (a, b, t) => {
  const key = `${a}${b}${Math.round(t * 48)}`;
  if (!blends.has(key)) {
    const [p, q] = [hex(a), hex(b)];
    const say = (v) => Math.round(v).toString(16).padStart(2, '0');
    if (blends.size >= 4096) blends.delete(blends.keys().next().value);
    blends.set(key, `#${p.map((v, i) => say(mix(v, q[i], Math.round(t * 48) / 48))).join('')}`);
  }
  return blends.get(key);
};
export const thin = (colour, alpha) => `rgba(${channels(colour)},${clamp(alpha).toFixed(3)})`;

/* ---- colour that runs from one shade to another ---- */
export function down(c, y0, y1, ...colours) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  colours.forEach((k, i) => g.addColorStop(i / (colours.length - 1), k));
  return g;
}
export function round(c, x, y, r0, r1, ...colours) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  colours.forEach((k, i) => g.addColorStop(i / (colours.length - 1), k));
  return g;
}

/* ---- shapes ----
   `c` is a plain canvas, or at the light level a pen (light/pen.js), which has `stamp` and lays down cut-outs instead. Only what
   goes through these functions can be drawn with both. */
export function disc(c, x, y, r, colour) {
  if (r <= 0) return;
  if (c.stamp) return c.stamp.disc(x, y, r, colour);
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
export function oval(c, x, y, a, b, colour, turn = 0) {
  if (a <= 0 || b <= 0) return;
  if (c.stamp) return c.stamp.oval(x, y, a, b, colour, turn);
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, a, b, turn, 0, TAU);
  c.fill();
}
export function slab(c, x, y, w, h, r, colour) {
  if (w <= 0 || h <= 0) return;
  if (c.stamp) return c.stamp.slab(x, y, w, h, r, colour);
  c.fillStyle = colour;
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  c.fill();
}
export function ring(c, x, y, r, width, colour) {
  if (r <= 0) return;
  if (c.stamp) return c.stamp.ring(x, y, r, width, colour);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}
// a line through points with round ends
export function line(c, points, width, colour) {
  if (c.stamp) return c.stamp.line(points, width, colour);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
  c.stroke();
}
// a soft bend from one place to another, by way of a third
export function bend(c, [ax, ay], [mx, my], [bx, by], width, colour) {
  if (c.stamp) {
    const at = (k) => [
      (1 - k) ** 2 * ax + 2 * k * (1 - k) * mx + k * k * bx,
      (1 - k) ** 2 * ay + 2 * k * (1 - k) * my + k * k * by,
    ];
    return c.stamp.line([0, 0.25, 0.5, 0.75, 1].map(at), width, colour);
  }
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(ax, ay);
  c.quadraticCurveTo(mx, my, bx, by);
  c.stroke();
}
// a smooth closed shape through points
export function soft(c, points) {
  const n = points.length,
    half = (i) => [
      (points[i % n][0] + points[(i + 1) % n][0]) / 2,
      (points[i % n][1] + points[(i + 1) % n][1]) / 2,
    ];
  c.beginPath();
  c.moveTo(...half(n - 1));
  for (let i = 0; i < n; i++) c.quadraticCurveTo(...points[i], ...half(i));
  c.closePath();
}
// a disc that is not quite one: `seed` says how, `time` makes it move
export function lump(x, y, r, seed, { wild = 0.12, n = 9, time = 0, flat = 1 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      k = r * (1 + wild * Math.sin(seed * 7 + i * 2.4 + time * (0.6 + dice(seed + i) * 0.7)));
    return [x + Math.cos(a) * k, y + Math.sin(a) * k * flat];
  });
}

/* ---- shading: the one side of a shape that the light doesn't reach, as a clean crescent ---- */
export function shaded(c, x, y, r, base, dark, bright, { from = -0.75, lit = 1 } = {}) {
  if (c.stamp) {
    disc(c, x, y, r, dark);
    disc(c, x - r * 0.1, y - r * 0.12, r * 0.86, base);
    return;
  }
  disc(c, x, y, r, base);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  c.fillStyle = dark;
  c.beginPath();
  c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
  c.arc(x + Math.cos(from) * -r * 0.34, y + Math.sin(from) * r * 0.34, r * 1.02, 0, TAU, true);
  c.fill('evenodd');
  if (bright)
    oval(
      c,
      x - Math.cos(from) * r * 0.45,
      y + Math.sin(from) * r * 0.62,
      r * 0.3 * lit,
      r * 0.17 * lit,
      bright,
      -0.6,
    );
  c.restore();
}

// light around something small. `steps` layers of it, each `strength`, if they all lay on top of each other
export function glow(c, x, y, r, colour, { steps = 4, strength = 0.16, far = 3.2 } = {}) {
  if (r <= 0 || strength <= 0) return;
  const most = 1 - (1 - strength) ** steps;
  if (c.stamp) return c.stamp.glow(x, y, r * far, colour, most);
  const g = c.createRadialGradient(x, y, 0, x, y, r * far),
    edge = 1 / far;
  g.addColorStop(0, thin(colour, most));
  for (const [k, much] of [
    [0, 1],
    [0.3, 0.5],
    [0.6, 0.17],
    [1, 0],
  ])
    g.addColorStop(mix(edge, 1, k), thin(colour, most * much));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r * far, 0, TAU);
  c.fill();
}
export function twinkle(c, x, y, r, colour) {
  if (c.stamp) return c.stamp.twinkle(x, y, r, colour);
  c.fillStyle = colour;
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.quadraticCurveTo(x, y, x + Math.cos(a + TAU / 4) * r, y + Math.sin(a + TAU / 4) * r);
  }
  c.fill();
}
// two eyes that shut now and then
export function eyes(c, x, y, r, gap, colour, time = 0, { look = [0, 0], shut = false } = {}) {
  const blink = shut || time % 4.3 > 4.16;
  for (const side of [-1, 1]) {
    const ex = x + side * gap + look[0] * r * 0.6,
      ey = y + look[1] * r * 0.6;
    if (blink) slab(c, ex - r, ey - r * 0.2, r * 2, r * 0.45, r, colour);
    else oval(c, ex, ey, r * 0.82, r, colour);
  }
}

/* ---- a thing that always looks the same ----
   `paint` draws it one unit big around 0, 0, and `box` says how far it reaches: how wide, how high, and where its middle is. A pen
   paints it once for each `key`, and all its `poses`. A canvas draws it every time, or stamps it when there are hundreds: `keep`
   is how many px big it is then painted. `like` names a family: until a pen has painted this one, it shows another of them. */
export function figure(
  c,
  key,
  box,
  paint,
  x,
  y,
  size,
  { turn = 0, flip = false, wide = 1, tall = 1, keep = 0, pose = 0, poses = 1, like = '' } = {},
) {
  if (c.stamp)
    return c.stamp.figure(key, box, paint, x, y, size, { turn, flip, wide, tall, keep, pose, poses, like });
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  c.scale(flip ? -size * wide : size * wide, size * tall);
  if (keep) {
    const [w, h, bx = 0, by = 0] = box,
      side = Math.max(w, h);
    const sheet = stamp(`${key} ${pose}`, side, keep / side, (q) => {
      q.translate(-bx, -by);
      paint(q, pose);
    });
    c.drawImage(sheet, bx - side / 2, by - side / 2, side, side);
  } else paint(c, pose);
  c.restore();
}

/* ---- things there are hundreds of are painted once and then stamped ---- */
// Quantise before caching. The zoom changes every frame and the
// backing resolution changes during a turn, but the source art only
// needs a few sizes. Return storage to the browser on eviction.
const stamps = new Map();
const limit = lowPower ? 1140000 : 6500000; // dots: all that the way down needs, so that nothing is painted twice
const most = lowPower ? 162 : 300;
let pixels = 0;
export function stamp(key, size, sharp, paint) {
  const px = Math.min(1024, Math.ceil(size * sharp));
  const full = key + ' ' + px;
  let sheet = stamps.get(full);
  if (sheet) return sheet;
  while (stamps.size && (pixels + px * px > limit || stamps.size >= most)) {
    const old = stamps.keys().next().value;
    const spent = stamps.get(old);
    pixels -= spent.width * spent.height;
    spent.width = spent.height = 1;
    stamps.delete(old);
  }
  sheet = document.createElement('canvas');
  sheet.width = sheet.height = px;
  const c = sheet.getContext('2d');
  c.scale(px / size, px / size);
  c.translate(size / 2, size / 2);
  paint(c);
  stamps.set(full, sheet);
  pixels += px * px;
  return sheet;
}
