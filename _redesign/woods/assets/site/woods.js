/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A morning in one wood. You sit in one place and turn your head; scrolling is time passing. light.js takes the photographs,
// mind.js decides how they are seen, and this file keeps the day: where you look, what moves, what answers a hand.
import { clamp, smooth } from './kit/shape.js';
import { EYE, RAD, EYES } from './plant.js';
import { loaded } from './faces.js';
export {
  $,
  root,
  canvas,
  band,
  Q,
  pin,
  still,
  calm,
  stops,
  LAST,
  memo,
  fail,
  SUN,
  views,
  SELF,
  DAY,
  EVE,
  turnOf,
};
await loaded;
const $ = (s, e = document) => e.querySelector(s),
  root = document.documentElement,
  canvas = $('.view'),
  bandIs = canvas?.dataset.view,
  band = !bandIs ? null : bandIs === 'post' ? [1, 5, 3][[...canvas.dataset.title].length % 3] : +bandIs,
  Q = new URLSearchParams(location.search),
  pin = Q.has('u') && !canvas?.dataset.view ? +Q.get('u') : null,
  still = Q.has('still');
const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  stops = [...document.querySelectorAll('.stop')],
  LAST = 6,
  memo = {
    get: (k) => {
      try {
        return localStorage.getItem('woods-' + k);
      } catch {}
    },
    set: (k, v) => {
      try {
        localStorage.setItem('woods-' + k, v);
      } catch {}
    },
  };
const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e?.stack || e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  for (const s of stops) s.removeAttribute('style');
};

const SUN = {
  a: { dir: [-0.26, 0.5, -0.95], col: [3.2, 2.65, 1.95], glow: [1, 0.92, 0.76], pool: [-0.1, -2.9, 3.0] },
  b: { dir: [0.46, 0.4, -0.815], col: [3.7, 2.05, 0.9], glow: [0.58, 0.39, 0.2], pool: [0, -2.7, 4.0] },
};
const SHADY = [0, 0, 0.01];
const views = (tall) => {
  const S = (a, b) => [
      { ...SUN.a, ...a },
      { ...SUN.b, ...b },
    ],
    e = new Float32Array(24);
  EYES.forEach((k, i) => e.set(k.p, i * 4));
  return [
    // first light: it comes through the leaves in spots, and lies whole on the name alone
    {
      named: true,
      yaw: 0,
      pitch: tall ? -24 : -19,
      fov: tall ? 62 : 52,
      centre: [0, 0.3, -3.2],
      reach: 4.6,
      focus: tall ? 3.2 : 2.6,
      ap: tall ? 0.004 : 0.006,
      mist: tall ? 5.4 : 0,
      fog: [0.036, 0.5, tall ? 2.3 : 0.9, 1],
      gap: [0, -2.6, 3.4],
      sun: S({ col: [3.5, 2.9, 2.05], pool: SHADY, mist: SUN.a.pool }),
    },
    {
      yaw: tall ? -56 : -69,
      pitch: tall ? -17 : -13,
      fov: tall ? 62 : 46,
      centre: [-2.1, 0.5, -1.2],
      reach: 3.6,
      focus: 2.1,
      ap: 0.01,
      gap: [-1.9, -1.2, 3.0],
      sun: S({ dir: [0.36, 0.62, -0.5], pool: [-1.9, -1.2, 2.1] }, { pool: [-1.9, -1.2, 2.1] }),
    },
    {
      puff: true,
      yaw: tall ? -105 : -112.5,
      pitch: tall ? -34 : -27,
      fov: tall ? 50 : 34,
      centre: [-1.5, 0.25, 0.55],
      reach: 2.0,
      focus: 1.6,
      ap: 0.011,
      gap: [-1.6, 0.6, 2.6],
      sun: S(
        { dir: [0.42, 0.66, -0.62], pool: [-1.5, 0.5, 1.25] },
        { dir: [-0.75, 0.5, -0.35], pool: [-1.5, 0.5, 1.1] },
      ),
    },
    {
      log: true,
      order: true,
      deep: true,
      yaw: -176,
      pitch: tall ? -12 : -14.5,
      fov: tall ? 56 : 39,
      centre: [-0.1, 0.5, 2.1],
      reach: 2.4,
      focus: 2.0,
      ap: tall ? 0.004 : 0.011,
      gap: [-0.1, 1.4, 2.6],
      sun: S(
        { dir: [0.55, 0.66, -0.42], pool: [-0.1, 1.7, 1.5] },
        { dir: [-0.62, 0.55, -0.4], pool: [-0.1, 1.7, 1.5] },
      ),
    },
    {
      up: true,
      yaw: -215,
      pitch: 85,
      fov: tall ? 84 : 72,
      centre: [0, 7, 0],
      reach: 9,
      focus: 8,
      ap: 0.004,
      gap: [0, 0, 5],
      fog: [0.012, 0.02, 0.3, 1],
      sun: S({ dir: [0.3, 0.84, -0.34], pool: [0, 0, 9] }, { dir: [-0.5, 0.7, -0.4], pool: [0, 0, 9] }),
    },
    {
      brook: true,
      deep: true,
      yaw: tall ? -260.5 : -257,
      pitch: tall ? -22 : -26,
      fov: tall ? 56 : 42,
      centre: [2.3, 0, 0.4],
      reach: 2.9,
      focus: 2.3,
      ap: 0.008,
      gap: [2.3, 0.4, 2.6],
      sun: S(
        { dir: [0.45, 0.62, -0.5], pool: [2.3, 0.4, 1.9] },
        { dir: [-0.3, 0.55, -0.42], pool: [2.4, 0.3, 1.7] },
      ),
    },
  ].map((v, id) => ({
    id,
    eye: EYE,
    eyes: e,
    fog: [0.036, 0.5, 1.0, 1],
    sky: [1.45, 1.5, 1.6],
    ...v,
    yaw: v.yaw * RAD,
    pitch: v.pitch * RAD,
    fov: v.fov * RAD,
  }));
};
// what each stop of the day does to you: colour, breath, flow, rims, trails, order, forms, twist, threads, tunnel, lids
const SELF = ['col', 'swell', 'flow', 'rim', 'trail', 'fold', 'form', 'twist', 'net', 'tun', 'lid'],
  DAY = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.06],
    [0.35, 0.55, 0.75, 0.2, 0.2, 0, 0, 0, 1, 0, 0.8],
    [0.55, 0.9, 0.45, 0.5, 0.6, 0, 0, 0, 0.22, 0, 0.9],
    [0.8, 0.9, 0.55, 0.75, 0.9, 0.2, 0, 1, 0.3, 0, 1],
    [1, 1, 0.6, 1, 1, 0, 0, 0, 0, 1, 1],
    [0.65, 0.7, 0.45, 0.5, 0.6, 0.46, 0, 0, 0.45, 0, 0.8],
    [0.14, 0.08, 0, 0, 0, 0, 0, 0, 0, 0, 0.06],
  ],
  EVE = [0, 0.1, 0.22, 0.36, 0.46, 0.74, 1];
const turnOf = (u) => {
  const i = Math.floor(clamp(u, 0, LAST - 1e-6)),
    f = u - i;
  return { a: i, b: i + 1, t: smooth(0.27, 0.73, f), f };
};

const begin = () => import('./scene.js');

canvas?.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail('lost');
});
canvas?.addEventListener('webglcontextrestored', () => location.reload());
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  begin().catch(fail);
};
if (canvas) setTimeout(go, 0);
