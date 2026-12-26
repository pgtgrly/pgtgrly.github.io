/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rock and the chambers in it. The words on the page decide where everything goes: a chamber is as big as its box in the HTML,
// and the rock stays closed behind every block of text.
import { noise, smooth } from '../kit/shape.js';
import { M } from '../look/stuff.js';

const COARSE = 4;
const box = (x, y, r, k) => {
  const qx = Math.abs(x - (r.x0 + r.x1) / 2) - (r.x1 - r.x0) / 2 + k;
  const qy = Math.abs(y - (r.y0 + r.y1) / 2) - (r.y1 - r.y0) / 2 + k;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - k;
};

// how open the rock is around a point: above zero is air
function openness({ S, caves, slabs, texts, shafts }, near) {
  return (x, y) => {
    let o = -99;
    const i0 = near(y);
    for (let k = Math.max(0, i0 - 1); k <= Math.min(caves.length - 1, i0 + 1); k++) {
      const c = caves[k];
      const h = c.y1 - c.y0;
      const u = (y - c.y0) / h;
      if (u < -0.2 || u > 1.2) continue;
      const d = -box(x, y, c, Math.min(h, c.x1 - c.x0) * 0.13);
      const n =
        noise((x * 0.012) / S, (y * 0.012) / S, k * 7.1) * 11 * S +
        noise((x * 0.045) / S, (y * 0.045) / S, k) * 4 * S;
      const tooth =
        Math.max(0, noise((x * 0.034) / S, k * 3.3, 2) - 0.12) ** 1.4 * 62 * S * (1 - smooth(0, 0.22, u));
      o = Math.max(o, d + n * (u > 0.8 ? 0.35 : 1) - tooth);
    }
    for (const s of shafts) {
      if (y < s.y0 || y > s.y1) continue;
      const cx = s.x + noise((y * 0.02) / S, s.x, 5) * s.w * 0.8;
      o = Math.max(o, s.w - Math.abs(x - cx) + noise(x * 0.1, y * 0.06, 9) * 2);
    }
    for (const s of slabs)
      o = Math.min(o, box(x, y, s, 9 * S) + noise((x * 0.03) / S, (y * 0.03) / S, 4) * 4 * S);
    for (const s of texts) o = Math.min(o, box(x, y, s, 4));
    return o;
  };
}

/* fills the grid with rock and leaves the chambers open. Hands back which chamber a row belongs to */
export function carve(grid, plan) {
  const { W, H } = grid;
  const { caves } = plan;
  // the border between two chambers runs through the rock between them
  const cut = caves.slice(1).map((c, i) => Math.round((caves[i].y1 + c.y0) / 2));
  const of = (y) => {
    let i = 0;
    while (i < cut.length && y >= cut[i]) i++;
    return i;
  };
  const open = openness({ ...plan, S: grid.S }, of);
  const qw = Math.ceil(W / COARSE) + 2;
  const qh = Math.ceil(H / COARSE) + 2;
  const field = new Float32Array(qw * qh);
  for (let j = 0; j < qh; j++) for (let i = 0; i < qw; i++) field[i + j * qw] = open(i * COARSE, j * COARSE);
  const isOpen = (x, y) => {
    const i = (x / COARSE) | 0;
    const j = (y / COARSE) | 0;
    const u = x / COARSE - i;
    const v = y / COARSE - j;
    const n = i + j * qw;
    return (
      (field[n] * (1 - u) + field[n + 1] * u) * (1 - v) +
      (field[n + qw] * (1 - u) + field[n + qw + 1] * u) * v
    );
  };
  const { st, home } = grid;
  let shade = 0;
  for (let y = 0, n = 0; y < H; y++) {
    for (let x = 0; x < W; x++, n += 4) {
      shade = (shade * 1103515245 + 12345) & 0x7fffffff;
      if (isOpen(x, y) < 0 || x < 2 || x > W - 3 || y < 2 || y > H - 3) {
        st[n] = home[n] = M.rock;
        st[n + 1] = home[n + 1] = (shade >> 16) & 255;
      }
      home[n + 2] = of(y + ((shade >> 8) & 63) - 32); // the two backs mix, grain by grain
    }
  }
  return of;
}
