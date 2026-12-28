/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each fold is a moving path high above the fjord. Narrow slices of
// ionised colour climb from it along the local direction of the field.
import { PI, sin, cos, abs, max, min, clip, random, paper } from './paintbox.js';

const count = 14,
  column = 16,
  EM = count * column,
  TALL = 186,
  plumeWidth = 1000,
  plumeRows = 136;
const green = ['#64358e', '#174e8f', '#06ac8f', '#2bffa1', '#9effbe'];
const violet = ['#7045a1', '#5056ff', '#5369f2', '#c286ff', '#fdeeff'];
const blue = ['#0c59c1', '#2532d2', '#246df1', '#37c9df', '#8df2ff'];

function light(c, ink, dim) {
  const r = random(71);
  const plume = c.createLinearGradient(0, 0, 0, TALL);
  plume.addColorStop(0, ink[0] + '00');
  plume.addColorStop(0.38, ink[0] + '1c');
  plume.addColorStop(0.62, ink[1] + '65');
  plume.addColorStop(0.79, ink[2] + 'cf');
  plume.addColorStop(0.872, ink[3] + 'ff');
  plume.addColorStop(0.9, ink[4] + 'd1');
  plume.addColorStop(0.929, ink[3] + '24');
  plume.addColorStop(0.986, ink[2] + '01');
  plume.addColorStop(1, ink[1] + '00');
  c.fillStyle = plume;
  for (let x = 0; x < EM; x++) {
    const amp =
      0.23 + 0.23 * r() ** 2 + 0.22 * cos(x * 0.053) + 0.12 * sin(x * 0.108) + 0.19 * cos(x * 0.0214);
    c.globalAlpha = dim * clip(0.48 + amp * 0.57);
    c.fillRect(x, 0, 1, TALL);
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  const ray = c.createLinearGradient(0, 0, 0, TALL);
  ray.addColorStop(0, ink[0] + '00');
  ray.addColorStop(0.49, ink[0] + '28');
  ray.addColorStop(0.74, ink[2] + '93');
  ray.addColorStop(0.833, ink[3] + 'da');
  ray.addColorStop(0.899, ink[3] + 'b4');
  ray.addColorStop(0.91, ink[3] + '00');
  c.fillStyle = ray;
  for (let i = 0; i < EM * 0.46; i++) {
    c.globalAlpha = 0.45 * r() ** 2;
    c.fillRect(EM * r(), 0, 0.47 + 4 * r() ** 2, TALL);
  }
  c.restore();
  const fade = paper(column, 4, (m) => {
    const g = m.createLinearGradient(0, 0, column, 0);
    for (let j = 0; j <= 12; j++) {
      const a = j / 12;
      g.addColorStop(a, 'rgba(255,255,255,' + sin(a * PI) ** 1.51 + ')');
    }
    m.fillStyle = g;
    m.fillRect(0, 0, column, 4);
  });
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = c.createPattern(fade, 'repeat');
  c.fillRect(0, 0, EM, TALL);
}
export function curtains() {
  // Diffuse light needs fine vertical streaks, not a full-density sky.
  // Composite one small field beneath the full-resolution moon and shore.
  const field = document.createElement('canvas');
  return {
    field,
    rays: field.getContext('2d', { alpha: false }),
    folds: [green, violet, blue].map((ink) => paper(EM, TALL, (c) => light(c, ink, 0.68))),
  };
}

function point(out, z, a, phi) {
  const wave = sin(z * 10.7 - 0.91 * a + phi),
    twist = cos(z * 18.4 + 0.47 * a + phi);
  out.x = 1.43 * z - 0.219 + 0.073 * wave + 0.056 * twist + 0.019 * sin(z * 31.8 - a);
  out.y =
    0.423 +
    0.122 * cos(z * 10.7 - 0.91 * a + phi) +
    0.111 * sin(z * 18.4 + 0.47 * a + phi) +
    0.034 * cos(z * 29.1 + a) +
    0.004 * sin(z * 67.84 + a * 3);
}

const p = {},
  q = {};
function band(c, curtain, W, H, a, n, alpha, deep) {
  const phi = deep ? 2.18 : 0;
  const lift = deep ? 0.153 : 0;
  const scroll = deep ? 30 : 1;
  point(p, 0, a, phi);
  for (let i = 0; i < n; i++) {
    const z = (i + 1) / n;
    point(q, z, a, phi);
    const x = 0.5 * (p.x + q.x),
      y = 0.5 * (p.y + q.y) + lift;
    if (x > -0.17 && x < 1.17) {
      const dx = (q.x - p.x) * W,
        dy = (q.y - p.y) * H;
      const vx = max(4.5, abs(dx) * 2.27);
      const lean = H * (0.147 * (x - 0.52) - 0.13 * cos(a * 0.36) + 0.04);
      const h = H * (0.72 + 0.15 * sin(z * 13.9 + a * 0.75) + (deep ? -0.091 : 0.11));
      const amp =
        0.66 +
        0.19 * cos(z * 28.7 - 0.61 * a) +
        0.13 * sin(z * 13 - a) +
        0.088 * cos(z * 53 + a) +
        0.048 * cos(z * 139 + a);
      c.globalAlpha = clip(alpha * amp);
      c.save();
      c.transform(dx < 0 ? -vx : vx, dy * 2.27, lean, h, x * W, y * H);
      const sx = ((i + scroll) % count) * column;
      // Leave out the nearly transparent ends of each shaft.
      c.drawImage(curtain, sx, TALL * 0.23, column, TALL * 0.75, -0.5, -0.67, 1, 0.75);
      c.restore();
    }
    p.x = q.x;
    p.y = q.y;
  }
}
export function fitCurtains({ field }, width, height) {
  const w = min(plumeWidth, Math.ceil(width * 0.74));
  const h = min(plumeRows, height);
  if (field.width !== w) field.width = w;
  if (field.height !== h) field.height = h;
}
export function aurora(sky, veil, W, H, rows, u, t, phase = 0, light = 0) {
  const { field, rays: c, folds: b } = veil;
  const h = min(field.height, Math.ceil((rows * field.height) / sky.canvas.height));
  c.setTransform(field.width / W, 0, 0, h / H, 0, 0);
  c.fillStyle = '#000';
  c.fillRect(0, 0, W + 1, H + 1);
  const a = t * 0.216 + u * 0.64;
  const n = max(99, min(207, Math.ceil(W * 0.159)));
  c.save();
  c.globalCompositeOperation = 'lighter';
  band(c, b[(phase + 2) % 3], W, H, -0.714 * a + 1.8, n, 0.64, true);
  band(c, b[phase % 3], W, H, a, n, 0.96, false);
  if (light > 0.01) band(c, b[(phase + 1) % 3], W, H, -a + 0.71, n, 0.74 * light, false);
  c.restore();
  sky.globalCompositeOperation = 'lighter';
  sky.drawImage(field, 0, 0, field.width, h, 0, 0, W, H);
  sky.globalCompositeOperation = 'source-over';
}
