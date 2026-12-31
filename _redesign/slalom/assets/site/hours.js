/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light, from before sunrise until noon. Everything here is said once for every place on the way, and in between it is mixed.
import { light } from './glsl.js';
import { mix, ease, cos, sin } from './paintbox.js';

// sun: how high it stands over the slope and how far to the side, as angles. disc: its width. soft: how wide the shine is.
// back: how much light the snow throws back. up: how high the colour behind the mountain reaches. fog: how thick the haze is.
// cover: how much of the slope the cloud takes the sun from, ahead: how far its shadow runs. rays, sunny: 0 to 1.
// peaks: how high, how hazy, how icy the sky, how much of them. dark: what a shadow leaves of the light.
const DAWN = {
  sun: [0.17, 0.05],
  disc: 0.021,
  glow: light('#ffb074', 2.5),
  soft: 1.25,
  shade: light('#7d8fe0', 0.4),
  back: 0.7,
  low: light('#ffc266', 1.15),
  up: 0.16,
  mid: light('#ee7f86', 0.8),
  top: light('#454a9e', 0.62),
  haze: light('#f29a86', 0.62),
  fog: 0.0011,
  cover: 0,
  ahead: 40,
  rays: 0.6,
  sunny: 1,
  peaks: [0.6, 0.62, 0.9, 1],
  dark: [0.42, 0.4, 0.62],
  crest: 1,
};
const RACE = {
  ...DAWN,
  sun: [0.3, 0.05],
  disc: 0.026,
  glow: light('#ffd3a0', 2.4),
  soft: 1.1,
  shade: light('#a9bff2', 0.62),
  low: light('#ffdca0', 1.1),
  up: 0.3,
  mid: light('#a9b7ea', 0.85),
  top: light('#3f63b8', 0.75),
  haze: light('#dfd3e6', 0.75),
  fog: 0.0028,
  cover: 0.85,
  ahead: 15,
  rays: 0.12,
  peaks: [0.6, 0.6, 0.8, 1],
  dark: [0.5, 0.56, 0.78],
  crest: 0,
};
const DAY = {
  ...RACE,
  sun: [0.42, 0.1],
  glow: light('#ffe9c4', 2.35),
  soft: 1,
  shade: light('#b4cdf6', 0.7),
  low: light('#fff0d2', 1.05),
  up: 0.34,
  mid: light('#94bdf0', 0.86),
  top: light('#2f6cc4', 0.72),
  haze: light('#dbe6f8', 0.85),
  cover: 0.8,
  dark: [0.52, 0.6, 0.82],
};
const TOWERS = {
  ...DAY,
  sun: [0.5, -0.16],
  glow: light('#fff0cf', 2.5),
  shade: light('#aec6f4', 0.7),
  mid: light('#7fb0ee', 0.8),
  top: light('#2560b8', 0.66),
  cover: 0.9,
  ahead: 9,
};
const INSIDE = {
  ...TOWERS,
  glow: light('#fff6e6', 0.5),
  shade: light('#c9d8ee', 0.82),
  low: light('#dbe5f3', 0.9),
  mid: light('#cfdcf0', 0.9),
  top: light('#bccfe9', 0.85),
  haze: light('#d3dff0', 0.9),
  cover: 0,
  rays: 0,
  sunny: 0.25,
  soft: 0.3,
  peaks: [0.6, 0.6, 0, 0],
};
const NOON = {
  ...DAY,
  sun: [0.62, 0.2],
  disc: 0.024,
  glow: light('#fff1d6', 2.55),
  soft: 0.9,
  shade: light('#a9cdfb', 0.72),
  low: light('#d8ecff', 0.95),
  up: 0.3,
  mid: light('#6fb2f5', 0.82),
  top: light('#1f69c9', 0.66),
  haze: light('#cfe4fb', 0.9),
  fog: 0.0016,
  cover: 0,
  rays: 0,
  peaks: [0.62, 0.42, 0.7, 1],
  dark: [0.46, 0.6, 0.86],
};
const KEYS = [[0, DAWN], [0.22, DAWN], [0.62, RACE], [1, DAY], [1.5, DAY], [2, TOWERS], [2.4, TOWERS], [2.62, INSIDE], [3.3, INSIDE], [3.62, NOON], [4, NOON]]; // prettier-ignore

export function hour(u) {
  let i = 0;
  while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++;
  const [a, from] = KEYS[i],
    [b, to] = KEYS[i + 1],
    t = ease((u - a) / (b - a)),
    now = {};
  for (const k in from)
    now[k] = typeof from[k] === 'number' ? mix(from[k], to[k], t) : from[k].map((v, j) => mix(v, to[k][j], t));
  const [high, side] = now.sun;
  now.way = [sin(side) * cos(high), sin(high), -cos(side) * cos(high)];
  return now;
}
