/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Metals cut on the lathe, paired rails and four kinds of fastener. Units are
   local to the object. Bake complicated parts at the size of their station. */
import { paper, max, min, sin, cos, TAU, place, wash, bloom, line, oval } from './paintbox.js';

export const night = '#121d2d',
  tyre = '#1b2026',
  blue = '#34658a',
  copper = '#bf411e',
  brass = '#ef9a34',
  butter = '#fff1b7',
  aqua = '#94ffe3',
  bone = '#fff3da';
export const steel = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#608196', '#fff6df', '#abc4d1', '#7b8688', '#395363', '#b1c4cd');
export const rust = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#fff9bc', '#ffc056', '#ff7432', '#d84717', '#922923', '#582225');

// An instrument owns the backing stores for all its components. Retiring
// a station, including a partially built one, also retires its sheets.
export function assemble(factory, res, low) {
  const stock = [];
  function release() {
    for (const tile of stock) tile.width = tile.height = 0;
    stock.length = 0;
  }
  function layer(w, h, paint, d) {
    const tile = paper(w, h, paint, d);
    stock.push(tile);
    return tile;
  }
  function stamp(w, h, ratio, paint) {
    const p = layer(
      w,
      h,
      (c) => {
        c.translate(w / 2, h / 2);
        paint(c);
      },
      ratio,
    );
    return (c, x = 0, y = 0) => c.drawImage(p, x - w / 2, y - h / 2, w, h);
  }
  try {
    return { part: factory({ stamp, layer }, res, low), res, release };
  } catch (error) {
    release();
    throw error;
  }
}
export function box(c, x, y, w, h, r, ink, edge, weight = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (ink) {
    c.fillStyle = ink;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.stroke();
  }
}
export function ring(c, x, y, r, ink, edge, weight = 1) {
  oval(c, x, y, r, r, ink, 0, edge, weight);
}
export function star(c, x, y, r, ink) {
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.fill();
}
export function bolt(c, x, y, r = 6, a = 0) {
  ring(c, x, y + 1.6, r + 1.3, night);
  ring(c, x, y, r, steel(c, x, y - r, x, y + r), night, r * 0.17);
  const dx = cos(a) * r * 0.65,
    dy = sin(a) * r * 0.65;
  c.beginPath();
  c.moveTo(x - dx, y - dy);
  c.lineTo(x + dx, y + dy);
  c.strokeStyle = night;
  c.lineWidth = max(0.9, 0.36 * r);
  c.stroke();
}
export function lamp(c, x, y, r, signal = aqua) {
  ring(c, x, y, r + 3, night, '#0007', 3);
  ring(c, x, y, r, bloom(c, x - r * 0.32, y - r * 0.35, r * 1.51, bone, signal, '#213542'));
  ring(c, x, y, r * 2.6, bloom(c, x, y, r * 2.6, signal + '68', signal + '00'));
}
export function pipe(c, shape, width, body = steel(c, 0, -8, 0, 18)) {
  line(c, shape, night, width + 6);
  line(c, shape, body, width);
  line(c, shape, '#fffde269', width * 0.21);
}
export function beam(c, x, y, X, Y, width, highlight = brass) {
  const dx = X - x,
    dy = Y - y;
  const span = Math.hypot(dx, dy);
  place(c, x, y, Math.atan2(dy, dx), 1, () => {
    box(
      c,
      -width * 0.45,
      -width * 0.49,
      span + width * 0.9,
      width,
      width * 0.35,
      steel(c, 0, -width / 2, 0, width / 2),
      night,
      5,
    );
    if (span > width) {
      box(c, width * 0.27, -width * 0.2, span - width * 0.54, width * 0.37, width * 0.12, night);
      box(c, width * 0.34, -width * 0.16, span - width * 0.68, width * 0.11, width * 0.03, highlight);
    }
  });
}
export function drum(c, x, y, r, teeth, phase = 0) {
  ring(c, x, y, r, steel(c, 0, y - r, 0, y + r), night, 4);
  ring(c, x, y, 0.72 * r, night, blue, 2.4);
  ring(c, x, y, 0.52 * r, rust(c, 0, y - r * 0.6, 0, y + r * 0.6), butter, 2);
  const b = 0.826 * r;
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = phase + (TAU * i) / teeth,
      xx = x + cos(a) * b,
      yy = y + sin(a) * b;
    c.moveTo(xx + r * 0.095, yy);
    c.arc(xx, yy, r * 0.095, 0, TAU);
  }
  c.fillStyle = night;
  c.fill();
  ring(c, x, y, 0.26 * r, butter, night, 3.5);
}
export function stripe(c, x, y, width, h, shade = night) {
  c.save();
  box(c, x, y, width, h, 2, brass, night, 2);
  c.clip();
  c.fillStyle = shade;
  c.beginPath();
  for (let i = 0; i < width + h; i += h * 1.3) {
    c.moveTo(x + i, y);
    c.lineTo(x + i + h * 0.65, y);
    c.lineTo(x + i - 0.12 * h, y + h);
    c.lineTo(x + i - 0.77 * h, y + h);
    c.closePath();
  }
  c.fill();
  c.restore();
}
export function glass(c, x, y, r, tint = aqua) {
  ring(
    c,
    x,
    y,
    r,
    bloom(c, x + r * 0.17, y + r * 0.47, r * 1.32, tint, blue, '#0c334c', night),
    night,
    r * 0.095,
  );
  ring(c, x + r * 0.08, y + r * 0.11, r * 0.61, '#0e273f', blue, r * 0.036);
  ring(c, x + r * 0.07, y + r * 0.09, r * 0.4, '#0d111c');
  oval(c, x - r * 0.39, y - r * 0.45, 0.44 * r, 0.151 * r, bone, -0.56);
  ring(c, x - 0.49 * r, y - 0.18 * r, r * 0.095, bone);
  ring(c, x + 0.34 * r, y + 0.45 * r, r * 0.14, tint);
}
export function meter(c, x, y, length, h, n) {
  box(c, x, y, length, h, 4, night, '#14244091', 3);
  const cell = (length - 8) / n;
  for (let i = 0; i < n; i++)
    box(
      c,
      x + 4 + cell * i,
      y + 3,
      max(1, cell - 3),
      h - 6,
      1,
      i < n * 0.66 ? aqua : i < n * 0.83 ? brass : '#e85c24',
    );
}
// Each site has a different working height. Quantising the bake scale
// avoids rebuilding parts after a mobile browser bar moves by a few pixels.
export function band(sharp, scale, low) {
  return max(0.375, min(low ? 0.75 : 1.25, Math.ceil(sharp * scale * 9) / 8));
}
