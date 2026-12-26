/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plate on the screen: which part of the page the trail covers, how many steps the crowd takes, how sharp it is, and the lamp.
import { mix, smooth } from '../../kit/shape.js';
import { band, calm, canvas, pinned, scroll, small, still } from '../page.js';
import { NEVER } from '../mould/grid.js';
import { dish } from '../dish/dish.js';
import { plate, MARGIN } from './plate.js';
import { lay } from './lay.js';
import { live } from './life.js';
import { tell } from './lines.js';
import { bars } from './crew.js';
import { things } from './things.js';
import { drops } from './drops.js';
import { ring, flash } from './comb.js';

const BEAT = 0.075,
  SOFT = 3.2e6, // no more pixels than this
  FAR = 1e5;

const gpu = dish(canvas, { small, band, full: calm }),
  dot = gpu.soft ? (small ? 1.3 : 1.7) : small ? 1.1 : 1.25, // how big a dot of the trail is on the page
  born = performance.now(),
  shift = [0, 0]; // how far the page has moved since the last step

let O = [0, 0],
  span = [1, 1],
  told = { rival: 0, skin: [] },
  lamp = [0, 0],
  due = 0;

export const table = {
  gpu,
  scale: gpu.soft && !calm ? 0.5 : 1, // of the sharpness
  most: 1, // of the crowd
  dpr: 1,
};
// the page has scrolled. true when none of the old picture is left
export const move = () => {
  plate.top = scroll();
  const y = Math.round((plate.top - MARGIN) / dot) * dot,
    dy = (y - O[1]) / dot;
  if (Math.abs(dy) < 0.01) return false;
  O = [-MARGIN, y];
  shift[1] += Math.round(dy);
  return Math.abs(dy) > gpu.run.N[1] * 0.45;
};
export const fit = () => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return false;
  const max = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
  table.dpr = max * Math.min(1, Math.sqrt(SOFT / (w * h * max * max))) * (calm ? 1 : table.scale);
  const again = w !== plate.W || Math.abs(h - plate.H) > 130 || !plate.net;
  if (again || !small) plate.H = h;
  plate.W = w;
  const nx = Math.ceil((w + MARGIN * 2) / dot / 4) * 4,
    ny = Math.ceil((plate.H + MARGIN * 2) / dot / 4) * 4;
  span = [nx * dot, ny * dot];
  gpu.size(nx, ny, Math.round(w * table.dpr), Math.round(plate.H * table.dpr));
  if (again) {
    O = [-MARGIN, NEVER];
    lay();
  }
  move();
  shift[1] = 0;
  return again;
};
const hint = () => {
  told = tell(gpu.run, gpu.crowd, dot, table.most);
  gpu.run.hints(O, span, told.list, told.n);
};
export const crawl = (n) => {
  const h = ring();
  for (let i = 0; i < n; i++) {
    gpu.run.crawl({
      shift: i ? [0, 0] : shift.slice(),
      rival: told.rival,
      hex: [(h[0] - O[0]) / dot, (h[1] - O[1]) / dot, h[2] / dot, h[3] / dot],
    });
    shift[0] = shift[1] = 0;
  }
};
// the letters and the two of them go on top
const dress = () => {
  const own = bars();
  gpu.run.dress(new Float32Array(told.skin.concat(own).flat()), told.skin.length, own.length);
  gpu.run.skin(O, span, dot, plate.t);
};
export const beats = (n, dt = 0.1) => {
  for (let i = 0; i < n; i++) live(dt, true);
  hint();
};
export const flood = () => {
  gpu.run.flood();
  shift[0] = shift[1] = 0;
};
// one frame: the slow things when they are due, then the crowd
export const go = (real, steps) => {
  const jump = move();
  due -= real;
  if (jump) beats(26);
  if (jump || due <= 0) {
    do {
      due += BEAT;
      live(BEAT);
    } while (due <= 0);
    hint();
  } else if (shift[1]) gpu.run.hints(O, span);
  if (jump) {
    shift[0] = FAR;
    shift[1] = 0;
  }
  crawl(jump ? Math.max(steps, 3) : steps);
};
// k: how far the plate has tipped up, on the way down into it
export const show = (dt, k = 0) => {
  const { t, W, H, top, ptr } = plate,
    a = smooth(0, 1, k) * 1.5,
    f = H * 1.35,
    far = mix(f, H * 0.62, k),
    cx = W / 2,
    cy = top + H / 2 + k * H * 0.16,
    cam = { c: Math.cos(a), s: Math.sin(a), f },
    aim =
      ptr && t - ptr.t < 6
        ? [ptr.x, ptr.y]
        : [cx + W * 0.3 * Math.cos(t * 0.21 - 2.2), H * (0.36 + 0.26 * Math.sin(t * 0.27 - 0.6))],
    q = dt ? 1 - Math.exp(-dt * 5) : 1,
    woken = band || calm ? 1 : smooth(0, 700, performance.now() - born);
  cam.eye = [cx + (still ? 0 : Math.sin(t * 0.13) * 10 * k), cy + Math.sin(a) * far, Math.cos(a) * far];
  lamp = [mix(lamp[0], aim[0], q), mix(lamp[1], aim[1], q)];
  dress();
  gpu.show({
    ...things(),
    O,
    S: span,
    time: still ? 2 : t,
    light: [lamp[0], lamp[1] + top, mix(H * 0.42, H * 0.7, k)],
    cam,
    center: [cx, top + H / 2],
    radius: band ? FAR : Math.max(Math.hypot(W, H) * 0.5 - Math.min(W, H) * 0.055, W * 0.515),
    wake: woken * (1 - 0.25 * smooth(0.3, 0.62, k)),
    dust: drops(),
    hex: ring(),
    zap: flash(),
    screen: [W, H],
    dpr: table.dpr,
  });
};
export const settled = () => (pinned ? 110 : still ? 70 : 45);
export const lose = () => {
  shift[0] = FAR;
};
