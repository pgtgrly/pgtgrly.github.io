/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night at each place on the way: the sky from its top to where it ends, what is behind everything below that, how much
// starlight there is, and the colour of the air. Colours are from 0 to 1.
import { mix } from './paintbox.js';

const c = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
//        u, top, middle, horizon, below, starlight, air, where the horizon is (parts of the window from the top)
const HOURS = [
  [0, '#050822', '#111a52', '#3a4f86', '#0a1634', '#2b4588', '#101d42', 0.31],
  [0.45, '#050822', '#0e1848', '#22406e', '#0a1a38', '#294a86', '#0f2544', 0.27],
  [0.75, '#050d22', '#081a35', '#0f2c42', '#0a2434', '#26487c', '#0c2438', 0.3],
  [1, '#050b20', '#081a35', '#0e2c42', '#0a2436', '#27497e', '#0d2739', 0.36],
  [1.6, '#070a22', '#0d1638', '#1a2a4c', '#0d1c36', '#2a4384', '#111f3e', 0.36],
  [2, '#090a24', '#131539', '#23264f', '#100f2c', '#31408a', '#15183a', 0.4],
  [2.35, '#070a24', '#141c4e', '#3a4478', '#0f1838', '#2d4488', '#131e44', 0.42],
  [3, '#060824', '#151a55', '#4a4c8c', '#0f1740', '#2f468c', '#141f4a', 0.4],
  [3.5, '#050720', '#10174c', '#333f7e', '#0c1436', '#2a4284', '#111b42', 0.42],
  [4, '#03051a', '#0c1347', '#374a8a', '#0a1433', '#28427f', '#101b42', 0.42],
].map(([u, top, mid, low, under, night, air, line]) => ({ u, top: c(top), mid: c(mid), low: c(low), under: c(under), night: c(night), air: c(air), line })); // prettier-ignore

export function mood(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++;
  const a = HOURS[i],
    b = HOURS[i + 1],
    t = Math.min(1, Math.max(0, (u - a.u) / (b.u - a.u))),
    out = {};
  for (const k in a)
    out[k] = Array.isArray(a[k]) ? a[k].map((v, j) => mix(v, b[k][j], t)) : mix(a[k], b[k], t);
  return out;
}
// the light itself: what is next to it, what has come through a leaf or the wet air, and a lamp or a lonely one
export const GREEN = [1.0, 1.0, 0.42],
  SPILL = [0.42, 0.92, 0.36],
  WARM = [1.0, 0.6, 0.24],
  BODY = [0.86, 1.0, 0.3],
  GOLD = [1.0, 0.72, 0.26];
