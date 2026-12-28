/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ball: the cloths printed on it, how large it is in this window, and how it hangs, dents and turns.
import { state } from './state.js';
import { stage, m4 } from './stage.js';
import { releasePaper, pagePrint, nameArt, bombArt, boomArt, stitchedArt } from './prints.js';
import { apps } from './apps.js';
import { game } from './speller.js';
import { rustle } from './rustle.js';
import { min, max, round, sqrt, root, $, calm, still, pin, clamp, CLOTHS, FAR } from './insideout.js';

export const canvas = $('.stage'),
  band = canvas.hasAttribute('data-band');
if (!root.classList.contains('js')) root.classList.add('js');
const gl = canvas.getContext('webgl2', {
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: pin != null,
});
if (!gl) throw new Error('no 3D here');
export const who = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software/i.test(
    gl.getParameter(who ? who.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
const compact = band || soft || matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory ?? 8) <= 4;
export const S = stage(gl, soft || band, compact);
export const leaves = [...document.querySelectorAll('.leaf')],
  acts = [...document.querySelectorAll('.act')],
  live = !calm && !still,
  sound = rustle($('[data-sound]')),
  note = $('.note');
export let W = 1,
  H = 1,
  dpr = 1,
  R = 300,
  tall = false,
  short = false,
  tops = [0];
state.scale = soft ? (live ? 0.58 : 0.84) : 1;
// Every leaf has a print. Limit the sum of their mipmaps independently
// of the multisample framebuffer and the ambient occlusion passes.
const density = (pixels) => min(devicePixelRatio || 1, 2, sqrt(pixels / max(1, W * H)), 4096 / max(1, W, H));
/* prints */
export const blank = S.none,
  pages = CLOTHS.map(() => null),
  boomPage = [null],
  art = { name: null, bomb: null, boom: null };
export const sewn = () => (!band && apps.app !== game ? apps.app : null);
let stale = true;
let newStitch = true;
export function stitch() {
  newStitch = true;
}
export const paint = () => {
  if (band || (!stale && !newStitch)) return;
  const all = stale;
  stale = newStitch = false;
  const box = canvas.getBoundingClientRect();
  if (all)
    art.name = S.picture(
      nameArt(
        '#f6ead6',
        tall ? clamp((1.02 / 0.628) * Math.asin(min(1, (0.94 * W) / 2 / R)) - 1.02, 0, 0.8) : 1,
      ),
      art.name,
    );
  const app = sewn();
  art.bomb = S.picture(app ? stitchedArt(tall, app, false) : bombArt(tall), art.bomb);
  art.boom = S.picture(app ? stitchedArt(tall, app, true) : boomArt(tall), art.boom);
  const d = density(compact ? 1.04e6 : 1.9e6) * (soft ? 0.88 : 1);
  leaves.forEach((l, i) => {
    if (!all && i !== 2) return;
    l.classList.remove('blown');
    pages[i] = S.picture(pagePrint(l, W, H, d, box), pages[i]);
  });
  leaves[2].classList.add('blown');
  boomPage[0] = S.picture(pagePrint(leaves[2], W, H, d, box), boomPage[0]);
  releasePaper();
  leaves[2].classList.toggle('blown', state.blown);
};
/* the window on to it */
export const fit = () => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return false;
  if (w !== W || h !== H) stale = true;
  W = w;
  H = h;
  tall = !band && W < H * 0.8;
  short = !band && H < 560 && W > H;
  root.classList.toggle('short', short);
  R = band
    ? H * 0.355
    : tall
      ? min(W * 0.8, H * 0.4)
      : short
        ? min(W * 0.24, H * 0.41)
        : min(H * 0.47, W * 0.43);
  root.style.setProperty('--ball', R + 'px');
  dpr = density(compact ? 1.45e6 : 2.8e6) * state.scale;
  const cw = max(2, round(W * dpr)),
    ch = max(2, round(H * dpr));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  S.size(cw, ch);
  leaves.forEach((l, i) => {
    const v = viewOf(i);
    l.style.setProperty('--ball', v.r + 'px');
    l.style.setProperty('--dy', (-v.up * H) / 2 + 'px');
  });
  const y = scrollY;
  tops = acts.map((a) => a.getBoundingClientRect().top + y);
  return true;
};
export const viewOf = (k) => {
    const bomb = k === 2 || k === 'boom',
      side = short ? 0.47 : 0;
    return bomb
      ? { r: R * (tall && H <= 752 ? 0.98 : 0.84), up: short ? -0.17 : tall ? -0.03 : -0.135, side }
      : { r: R, up: band ? -0.1 : short ? -0.08 : 0, side };
  },
  printOf = (k) => {
    const v = viewOf(k),
      l = lensFor(v.r);
    return m4.mul(m4.lens(l[0], l[1], 0.5, 40, v.up, v.side), m4.look([0, 0, FAR], [0, 0, 0], [0, 1, 0]));
  };
export const lensFor = (r) => {
  const k = ((1 / sqrt(FAR * FAR - 1)) * (H / 2)) / r;
  return [(k * W) / H, k];
};
export const where = () => {
  if (band) return clamp(scrollY / max(1, min(root.scrollHeight - innerHeight, canvas.clientHeight * 1.1)));
  const y = scrollY + 1;
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  const n = tops[i + 1];
  return n ? i + clamp((y - 1 - tops[i]) / (n - tops[i])) : i;
};
/* what the hand does */
export const spin = [0, 0],
  dspin = [0, 0],
  dent = [0, 0, 0],
  dentTo = [0, 0, 0];

export const hand = { on: false, t: 0, to: 0, v: 0, a: 0, b: 0, hold: false, done: null };
state.intro = live && pin == null && !band ? 0 : 1;
export const at_ = [0, 0],
  lean = [0, 0];
export const drive = (a, b, from, to, secs, done) =>
  Object.assign(hand, { on: true, a, b, t: from, to, v: (to - from) / secs, done, from: state.u });
