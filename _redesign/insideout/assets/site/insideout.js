/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One ball, two sides. Scroll and it turns itself inside out, through itself; the page that was printed on the inside is now outside.
import { m3 } from './stage.js';
export {
  PI,
  sin,
  cos,
  min,
  max,
  hypot,
  floor,
  exp,
  atan2,
  abs,
  round,
  sqrt,
  root,
  $,
  q,
  calm,
  still,
  pin,
  clamp,
  mix,
  mixv,
  ease,
  step,
  hex,
  CLOTHS,
  BOOM,
  LINING,
  LAST,
  FAR,
  ORANGE,
  IVORY,
  TURNS,
  SHOW,
  tipAt,
};
const { PI, sin, cos, min, max, hypot, floor, exp, atan2, abs, round, sqrt } = Math,
  root = document.documentElement,
  $ = (s) => document.querySelector(s),
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still'),
  pin = q.has('u') ? +q.get('u') : null;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, f) => a + (b - a) * f,
  mixv = (a, b, f) => a.map((v, i) => mix(v, b[i], f)),
  ease = (x) => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  },
  step = (a, b, x) => ease((x - a) / (b - a));
const hex = (h) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const SATIN = 0,
  FOIL = 1,
  RUBBER = 2,
  VELVET = 3,
  LINEN = 4,
  NET = 5,
  PRINT = 6;
const CLOTHS = [
  {
    kind: SATIN,
    col: hex('#c4121c'),
    col2: hex('#f6ead6'),
    wall: hex('#e9d3c4'),
    floor: hex('#d9b9a6'),
    key: 2.5,
  },
  {
    kind: FOIL,
    col: hex('#e6e3dc'),
    col2: hex('#ffffff'),
    wall: hex('#2450b8'),
    floor: hex('#122a78'),
    key: 2.6,
    card: 1,
  },
  {
    kind: RUBBER,
    col: hex('#15161a'),
    col2: hex('#2c2e34'),
    wall: hex('#efe9dc'),
    floor: hex('#d8cfbd'),
    key: 2.6,
    disc: 1,
  },
  {
    kind: VELVET,
    col: hex('#0b4a35'),
    col2: hex('#5fc79a'),
    wall: hex('#e2a9a4'),
    floor: hex('#c98580'),
    key: 2.7,
  },
  {
    kind: LINEN,
    col: hex('#f3ead8'),
    col2: hex('#1f4fa8'),
    wall: hex('#f0b429'),
    floor: hex('#dd9312'),
    key: 2.3,
  },
  {
    kind: NET,
    col: hex('#f3dfe6'),
    col2: hex('#ffffff'),
    wall: hex('#2a1238'),
    floor: hex('#170a24'),
    key: 2.6,
  },
];
const BOOM = {
    kind: PRINT,
    col: hex('#f2430f'),
    col2: hex('#ffc02e'),
    wall: hex('#15161a'),
    floor: hex('#0b0b0e'),
    key: 2.7,
    disc: 0,
  },
  LINING = { ...CLOTHS[0], kind: SATIN, col: hex('#e8b04a'), wall: CLOTHS[0].wall },
  LAST = 5,
  FAR = 5.4,
  ORANGE = hex('#ff5a1f'),
  IVORY = hex('#f4f0e6');
// every turn is watched from somewhere else: over the top, from the side, from inside it, from below
const TURNS = [
    { tip: 1.22, spin: 1.7 },
    { tip: 0.42, spin: -1.5 },
    { tip: 0.62, spin: 2.5, zoom: 1.16 },
    { tip: -0.5, spin: 1.3 },
    { tip: 0.8, spin: 2.4 },
  ],
  SHOW = { tip: 0.85, spin: 2 },
  tipAt = (t, v = SHOW) =>
    m3.mul(m3.x(-PI / 2 + mix(0.2, v.tip, step(0, 0.42, t) * step(1, 0.66, t))), m3.z(v.spin * ease(t)));
try {
  import('./scene.js').catch(plain);
} catch (e) {
  plain(e);
}
function plain(e) {
  root.classList.remove('js', 'lit');
  document.title = document.title.replace(/ ready$/, '') + ' ready';
  console.info('The ball could not start, so the page is showing its words alone.', e.message || e);
}
