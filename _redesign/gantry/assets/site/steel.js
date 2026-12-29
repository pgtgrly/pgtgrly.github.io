/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dock is drawn face on, with just the returns of the steelwork
// receding into the page. Each paint tin has a sunlit top and a shaded side.
import { min, max, wash, random, oval } from './paintbox.js';

export const ink = '#102d40';
export const ice = '#fff8d5';
export const paint = {
  orange: ['#ff5835', '#ff905b', '#b53734', '#ffcb82', '#e13325'],
  teal: ['#029695', '#60ddbc', '#086277', '#72e5c9', '#03737d'],
  blue: ['#184a78', '#497bab', '#143252', '#6891b2', '#143561'],
  pearl: ['#fff0bf', '#fffada', '#bb987c', '#ffffff', '#d7ba8a'],
  moss: ['#83a788', '#c6d886', '#346674', '#cae8ad', '#417282'],
  yellow: ['#ffbb29', '#ffe755', '#cd6920', '#fff687', '#ed922d'],
  dark: ['#1b4255', '#437180', '#112d43', '#698d83', '#102a3d'],
  red: ['#e13e34', '#fa7943', '#8e232e', '#ffb068', '#b4292b'],
};
const depthX = 0.61,
  depthY = 0.51;

export function rect(c, x, y, w, h, fill, edge, thick = 2) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = thick;
    c.strokeRect(x, y, w, h);
  }
}
export function face(c, coords, fill, edge, thick = 2) {
  c.beginPath();
  c.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = thick;
    c.stroke();
  }
}
export function bar(c, x, y, X, Y, w, col) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
export function girder(c, x, y, X, Y, w, col = paint.orange) {
  bar(c, x, y, X, Y, w + 4, ink);
  bar(c, x, y, X, Y, w, col[2]);
  bar(c, x, y - w * 0.14, X, Y - w * 0.14, w * 0.69, col[0]);
  bar(c, x, y - w * 0.37, X, Y - w * 0.37, max(0.8, w * 0.12), col[3]);
}
export function block(c, x, y, w, h, d, col = paint.dark, edge = 2.4) {
  const a = d * depthX,
    b = d * depthY,
    R = x + w,
    T = y - h;
  face(c, [x, T, x + a, T - b, R + a, T - b, R, T], col[1], ink, edge);
  face(c, [R, T, R + a, T - b, R + a, y - b, R, y], col[2], ink, edge);
  rect(c, x, T, w, h, col[0], ink, edge);
  rect(c, x + 1, T + 1, w - 2, min(3, h * 0.14), col[3]);
}
export function stripe(c, x, y, w, h) {
  const m = h * 0.56;
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  rect(c, 0, 0, w, h, '#ffcb26');
  for (let i = -2 * m; i < w; i += m * 2.16) face(c, [i, 0, i + m, 0, i + m * 2, h, i + m, h], ink);
  c.restore();
  c.lineWidth = 1.4;
  c.strokeStyle = ink;
  c.strokeRect(x, y, w, h);
}
export function axle(c, x, y, size) {
  oval(c, x, y, size, size, ink);
  oval(c, x, y - size * 0.1, size * 0.77, size * 0.77, '#486369');
  oval(c, x, y + size * 0.073, size * 0.56, size * 0.56, '#142c35');
  oval(c, x, y, size * 0.24, size * 0.24, '#97b6a8');
}
// Steel corner castings leave a slot for a spreader to lock into.
function lug(c, x, y, w, h, col) {
  rect(c, x, y, w, h, col[2], ink, 1.4);
  rect(c, x + 1, y + 1, w - 2, h * 0.3, col[3]);
  oval(c, x + w * 0.48, y + h * 0.57, w * 0.29, h * 0.215, ink);
}
export function crate(c, x, y, w, h, d, col, small = false) {
  block(c, x, y, w, h, d, col, small ? 1.6 : 3.4);
  const b = d * depthY,
    a = d * depthX;
  const m = min(w, h);
  const pad = min(11, m * (small ? 0.06 : 0.077));
  const n = max(3, Math.round((w - pad * 2) / (small ? 12 : 16)));
  const step = (w - pad * 2) / n;
  const l = x + pad,
    t = y - h + pad,
    height = h - pad * 2;
  rect(c, l, t, w - pad * 2, height, wash(c, x, t, x + w, y, col[0], col[0], col[4]));
  for (let i = 0; i < n; i++) {
    const X = l + i * step;
    rect(c, X + step * 0.16, t, step * 0.25, height, col[4]);
    rect(c, X + step * 0.16, t, 1, height, col[2]);
    rect(c, X + step * 0.42, t, step * 0.15, height, col[3] + '8d');
    bar(c, X + step * 0.16, y - h - 3, X + a + step * 0.16, y - h - b + 2, 2, col[0] + '8b');
  }
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) * 0.25;
    rect(c, x + w + a * u - 1, y - h - b * u + pad, 2, height, col[4]);
    rect(c, x + w + a * u + 1, y - h - b * u + pad, 2, height, col[1] + '66');
  }
  rect(c, l, t, w - pad * 2, pad * 0.32, '#170f1825');
  rect(c, x + 1, y - pad * 0.87, w - 2, pad * 0.7, col[2]);
  if (!small) {
    const sw = pad * 1.55,
      sh = pad * 1.24;
    for (const X of [x, x + w - sw]) for (const Y of [y - h, y - sh]) lug(c, X, Y, sw, sh, col);
    rect(c, x + w - 25, y - h + 5, 19, 4, col[3]);
    rect(c, x + 11, y - 7, 21, 3, col[3]);
  }
}
// Scale the actual ink, including the counters and the stencil bridges.
// A narrow I keeps a little more enamel around it than a wide M.
export function stencil(c, x, y, w, h, text, light = true) {
  c.font = '132px "Black Ops One"';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  const q = c.measureText(text);
  const size = q.actualBoundingBoxLeft + q.actualBoundingBoxRight;
  const sx = min(w / size, (h / 93) * 1.32),
    sy = h / max(q.actualBoundingBoxAscent + q.actualBoundingBoxDescent, 1);
  c.save();
  c.translate(x + (w - size * sx) * 0.5 + q.actualBoundingBoxLeft * sx, y + q.actualBoundingBoxAscent * sy);
  c.scale(sx, sy);
  c.fillStyle = '#0c243591';
  c.fillText(text, 2, 3);
  c.fillStyle = light ? ice : ink;
  c.fillText(text, 0, 0);
  c.restore();
}
export function letter(c, x, y, w, h, d, col, text) {
  crate(c, x, y, w, h, d, col);
  const q = min(w, h) * 0.137;
  stencil(c, x + q, y - h + q, w - 2 * q, h - 2 * q, text, col !== paint.yellow && col !== paint.pearl);
  const r = random(text.charCodeAt(0) * 7 + 101);
  for (let i = 0; i < 26; i++) {
    rect(
      c,
      x + w * r(),
      y - h + h * r(),
      r() * 3 + 0.21,
      r() * 1.7 + 0.24,
      i % 2 ? col[0] + '64' : '#50243749',
    );
  }
}
