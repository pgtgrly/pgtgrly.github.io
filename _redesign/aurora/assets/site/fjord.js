/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One continuous fjord, with the same stars and folds of light in
// the sky and the waves. Keep one sky surface and change its waterline.
import words from './words.js';
import { min, max, ease } from './paintbox.js';
import { vault, sky, moonrise } from './night.js';
import { aurora, curtains, fitCurtains } from './lights.js';
import { meteor } from './compass.js';
import { crags, fjord } from './range.js';
import { waves, mirror } from './water.js';
import { hamlet, shorefront } from './village.js';
import { cutIce, title } from './frost.js';

export const highWater = 0.76;
const skyPixels = 1240000,
  skyInterval = 1 / 36;

export function landscape() {
  const back = document.createElement('canvas');
  return {
    back,
    g: back.getContext('2d', { alpha: false }),
    stars: vault(),
    skyAt: -1,
    veil: curtains(),
    ripples: waves(),
    lights: hamlet(),
  };
}

export function fit(s, b) {
  const { W, H } = s;
  const zoom = min(s.sharp, Math.sqrt(skyPixels / (W * H * highWater)));
  // The mobile address bar changes the height repeatedly while moving.
  // Keep the same exposure between small adjustments and change the crop.
  const width = Math.ceil(W * zoom);
  const height = Math.ceil(H * zoom * highWater);
  if (
    !b.zoom ||
    Math.abs(b.back.width - width) > width * 0.105 ||
    Math.abs(b.back.height - height) > height * 0.154
  ) {
    if (b.back.width !== width) b.back.width = width;
    if (b.back.height !== height) b.back.height = height;
    fitCurtains(b.veil, b.back.width, b.back.height);
  }
  b.zoom = min(zoom, b.back.height / (H * highWater));
  b.skyAt = -1;
  b.range ??= crags(W < 740);
  const small = s.frame(1).x < s.W * 0.55;
  if (b.small !== small) {
    b.small = small;
    for (const row of b.type ?? []) row.ice.width = row.ice.height = 1;
    b.type = cutIce(words.name, b.small, b.small ? 1 : 1.42);
  }
}

// Keep the letters above the water and clear of both menus when
// large type takes more room on a short screen.
function menuEdge(s) {
  const opening = s.frame(0);
  return opening.y - opening.h * 0.5;
}

function night(s, b, d, h, rows) {
  const { g, stars, veil, range, lights, type, small } = b;
  const { W, u } = s;
  const { t } = d;
  g.setTransform(b.back.width / W, 0, 0, rows / h, 0, 0);
  sky(g, stars, W, h, u, t);
  aurora(g, veil, W, h, rows, u, t, d.phase, d.flare);
  meteor(g, stars, W, h, d);
  moonrise(g, stars, W, h, u, small);
  fjord(g, range, W, h, u);
  shorefront(g, lights, W, h, u);
  if (u < 1) {
    const fade = ease(u * 1.58);
    g.save();
    g.globalAlpha = 1 - fade;
    title(
      g,
      type,
      stars.star,
      W * (0.5 - 0.84 * fade),
      max(h * (small ? 0.56 : 0.574), min(0.72 * h, menuEdge(s) + 0.105 * s.H)),
      W * (small ? 0.812 : 0.66),
      h * (small ? 0.36 : 0.21),
      t,
      d.flare,
    );
    g.restore();
  }
}

export function horizon(s, f) {
  if (!f.i) return min(highWater * s.H, max(0.637 * s.H, menuEdge(s) + 0.36 * s.H));
  const y = f.y - (f.i === 4 ? 84 : 31) * f.k;
  return min(highWater * s.H, max(0.247 * s.H, y));
}

export function view(s, b, d, waterline) {
  const { c, W, H, u } = s;
  const rows = min(b.back.height, Math.ceil(b.zoom * waterline));
  // The sky drifts much more slowly than the swell and the foreground.
  // Reuse that exposure between frames, but follow a scroll, flare or
  // change of bearing immediately, including a tap in reduced motion.
  if (
    b.skyAt < 0 ||
    d.t - b.skyAt >= skyInterval ||
    b.rows !== rows ||
    b.u !== u ||
    b.phase !== d.phase ||
    d.flare > b.flare
  ) {
    night(s, b, d, waterline, rows);
    b.rows = rows;
    b.u = u;
    b.phase = d.phase;
    b.flare = d.flare;
    b.skyAt = d.t;
  }
  c.drawImage(b.back, 0, 0, b.back.width, rows, 0, 0, W, waterline + 0.75);
  mirror(c, b.back, b.ripples, W, H, waterline, d.t, u, rows);
}
