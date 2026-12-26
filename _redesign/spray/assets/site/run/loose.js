/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Loose things in front of the wall: cans, a roller, puffs of paint.
import { now } from './now.js';
import { gl, square, clamp, mix, hex } from '../spray/gl.js';
import { CELLS } from '../spray/press.js';
import { PAINTS } from '../spray/tins.js';
import { W, H, small, any } from './room.js';
import { G } from './sheets.js';
import { get } from './layers.js';
import { turn } from './stuck.js';
import { tone, lightAt } from './air.js';

export function thing(
  c,
  x,
  y,
  w,
  h,
  a,
  { tint = [1, 1, 1], alpha = 1, shade = null, flip = 1, glow = [0, 0, 0] } = {},
) {
  const base = { uSize: [W, H], uCell: CELLS[c].slice(0, 4), uArt: now.art },
    tn = turn(w * flip, h, a);
  if (shade)
    (G.thing.use(base, {
      uAt: [x + shade[0], y + shade[1]],
      uTurn: tn,
      uTint: [0, 0, 0, shade[2] * alpha],
      uBlur: shade[3] || 5,
    }),
      square());
  G.thing.use(base, { uAt: [x, y], uTurn: tn, uTint: [...tint, alpha], uGlow: glow, uBlur: 0 });
  square();
}
export const puff = (x, y, r, rgb, a) => {
  G.puff.use({
    uSize: [W, H],
    uAt: [x, y],
    uTurn: [r * 2, 0, 0, r * 2],
    uCell: [0, 0, 1, 1],
    uTint: [...rgb, a],
    uBlur: any() * 99,
  });
  square();
};
export const glow = (x, y, r, rgb, a) => {
    gl.blendFunc(gl.ONE, gl.ONE);
    puff(x, y, r, rgb, a);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  },
  away = (d) => {
    const s = Math.hypot(...now.air.sun.slice(0, 2)) || 1,
      k = clamp(now.air.sunC[0] / 1.5),
      l = [-now.air.sun[0] / s, -now.air.sun[1] / s];
    return [mix(0.15, l[0], k) * d, mix(1, l[1], k) * d];
  };
function find(list, v) {
  let b = null;
  for (const w of list) {
    if (w[0] > v) break;
    b = w;
    if (v <= w[1]) break;
  }
  if (!b) return null;
  const k = clamp((v - b[0]) / (b[1] - b[0] || 1));
  return v > b[1] + 0.02
    ? null
    : {
        x: mix(b[2][0], b[3][0], k),
        y: mix(b[2][1], b[3][1], k),
        w: b[4],
        rgb: b[5],
        across: Math.abs(b[3][0] - b[2][0]) > Math.abs(b[3][1] - b[2][1]),
        up: b[3][1] < b[2][1],
      };
}
export function painters() {
  // nobody holds them: the roller and the cans do the whole piece by themselves
  if (now.Q >= 1.02 || now.Q <= 0.002) return;
  const p = get(now.piece),
    k = small ? 0.62 : now.B.scale;
  const r = find(p.way[0], now.Q / 0.36);
  if (r && now.Q < 0.37) {
    const lt = lightAt(r.x, r.y),
      w = r.w * 0.98,
      a = r.across ? Math.PI / 2 : 0,
      s = away(26 * k);
    const cx = r.x,
      cy = r.y;
    const col = r.rgb.map((c, i) => c * lt[i] * 0.95);
    thing(
      'frame',
      cx + (r.across ? w * 0.62 : w * 0.02) * 1,
      cy + (r.across ? 0 : w * 0.62),
      w * 1.12,
      w * 1.5,
      r.across ? -Math.PI / 2 : 0,
      { tint: lt, shade: [...s, 0.3, 9] },
    );
    thing('sleeve', cx, cy, w, w * 0.3, a, { tint: col, shade: [s[0] * 0.5, s[1] * 0.5, 0.45, 7] });
  }
  [
    [1, 0.33, 0.27, 0],
    [2, 0.56, 0.27, 1],
    [3, 0.8, 0.2, 2],
  ].forEach(([kind, t0, len, c]) => {
    const v = (now.Q - t0) / len;
    if (v < 0 || v > 1.02) return;
    const at = find(p.way[kind], v);
    if (!at) return;
    const s = away(30 * k),
      lt = lightAt(at.x, at.y),
      w = 58 * k * (kind === 1 ? 1.25 : 1),
      i = [0, 1, 2].map((j) => tone(hex(p.can[c])[j] * 1.2)),
      ang = 0.32 + Math.sin(now.t * 9) * 0.05;
    for (let j = 0; j < (kind === 1 ? 3 : 1); j++)
      puff(
        at.x + (any() - 0.5) * at.w * 0.3,
        at.y + (any() - 0.5) * at.w * 0.3,
        at.w * (kind === 1 ? 0.8 : 0.5),
        i.map((c, j) => c * lt[j]),
        0.3,
      );
    canAt(p.can[c], at.x, at.y, w, ang, lt, s);
  });
}
const near = (c) => {
  let b = 0,
    d = 9;
  const v = hex(c);
  PAINTS.forEach((p, i) => {
    const u = hex(p[1]),
      e = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]);
    if (e < d) {
      d = e;
      b = i;
    }
  });
  return b;
};
export function canAt(c, x, y, w, a, lt, s) {
  const i = typeof c === 'number' ? c : near(c),
    h = w * 3.125,
    oy = 0.5 - 35 / 400;
  const cx = x - Math.sin(a) * oy * h,
    cy = y + Math.cos(a) * oy * h;
  thing('can' + i, cx, cy, w, h, a, { tint: lt, shade: s ? [...s, 0.3, 8] : null });
}
