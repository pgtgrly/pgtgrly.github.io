/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The map, drawn the old way: one line for each wall, lighter where you have been. Pulled back far enough, it spells the name. */
import { R, LT } from './pal.js';
const { min, max, abs } = Math;
export const letterOf = (x, y, spots) => {
  let b = 0,
    d = 1e9;
  spots.forEach((s, i) => {
    const q = Math.hypot(s[0] - x, (s[1] - y) * 0.9);
    if (q < d) {
      d = q;
      b = i;
    }
  });
  return b;
};
export class Chart {
  constructor(map) {
    this.map = map;
    this.rooms = map.rooms.filter((r) => !r.yard && !r.within);
    this.lines = [];
    for (const r of map.rooms)
      for (const w of r.walls) {
        const n = w.next;
        let kind = 0;
        if (!n) kind = r.yard ? 0 : 3;
        else if (n.yard && !r.yard) kind = 2;
        else if (r.yard) kind = 0;
        else if (abs(n.f - r.f) > 1 && n.f > r.f) kind = 1;
        if (kind) this.lines.push([w.x1, w.y1, w.x2, w.y2, r.tie || n?.tie ? 4 : kind, r]);
      }
    const X = this.lines.flatMap((l) => [l[0], l[2]]),
      Y = this.lines.flatMap((l) => [l[1], l[3]]);
    this.box = [min(...X), min(...Y), max(...X), max(...Y)];
    for (const r of this.rooms) {
      r.row = r.box[1] > 1300 ? 1 : 0;
      const u = ((r.box[0] + r.box[2]) / 2 - this.box[0]) / (this.box[2] - this.box[0]);
      r.col = r.row ? u : u;
    }
  }
  /* how to see all of it in a w by h window */
  fit(w, h, pad = 14) {
    const [a, b, c, d] = this.box;
    return { x: (a + c) / 2, y: (b + d) / 2, s: min((w - pad * 2) / (c - a), (h - pad * 2) / (d - b)) };
  }
  /* view: x, y in the middle, s pixels a unit. seen(x, y) 0..1: how bright that part is */
  draw(
    px,
    W,
    H,
    x0,
    y0,
    w,
    h,
    view,
    { me = null, dog = null, seen = null, dim = 1, t = 0, floors = 0 } = {},
  ) {
    if (dim > 0)
      for (let y = y0; y < y0 + h; y++)
        for (let x = x0; x < x0 + w; x++) {
          const i = y * W + x;
          if (dim >= 1 || ((x * 3 + y * 5) & 7) < dim * 8)
            px[i] = ((x + y) & 15) === 0 && !(x & 3) ? R.violet + 2 : R.cobalt;
        }
    const cx = x0 + w / 2,
      cy = y0 + h / 2,
      { s } = view,
      C = [0, R.rust + 5, R.fire + 7, LT.amber, R.teal + 9],
      F = [0, R.rust + 3, R.brick + 6, R.gold + 6, R.teal + 5],
      dot = (x, y, c) => {
        x |= 0;
        y |= 0;
        if (x >= x0 && y >= y0 && x < x0 + w && y < y0 + h) px[y * W + x] = c;
      };
    // floors light up a letter at a time
    if (floors > 0)
      for (const r of this.rooms) {
        const [a, b, c, d] = r.box,
          u0 = max(x0, (cx + (a - view.x) * s) | 0),
          u1 = min(x0 + w - 1, cx + (c - view.x) * s),
          v0 = max(y0, (cy + (b - view.y) * s) | 0),
          v1 = min(y0 + h - 1, cy + (d - view.y) * s),
          when = (r.row * 1.15 + r.col) * 0.5;
        if (floors < when) continue;
        const hot = max(0, 1 - (floors - when) * 1.6);
        for (let y = v0; y <= v1; y++)
          for (let x = u0; x <= u1; x++)
            if (this.map.inside(r, (x + 0.5 - cx) / s + view.x, (y + 0.5 - cy) / s + view.y))
              px[y * W + x] =
                hot > 0.5 ? R.fire + 8 : (x + y) & 1 && hot > 0.1 ? R.fire + 5 : R.brick + 4 + ((x ^ y) & 1);
      }
    const line = (a, b, c, d, k, fat) => {
      const n = max(1, Math.ceil(max(abs(c - a), abs(d - b))));
      if (n > 4000) return;
      for (let i = 0; i <= n; i++) {
        const x = a + ((c - a) * i) / n,
          y = b + ((d - b) * i) / n;
        dot(x, y, k);
        if (fat) {
          dot(x + 1, y, k);
          dot(x, y + 1, k);
        }
      }
    };
    for (const pass of [1, 4, 2, 3])
      for (const l of this.lines) {
        if (l[4] !== pass || (pass === 1 && s < 0.1)) continue;
        const v = !seen || seen.has(l[5]) ? 1 : 0;
        line(
          cx + (l[0] - view.x) * s,
          cy + (l[1] - view.y) * s,
          cx + (l[2] - view.x) * s,
          cy + (l[3] - view.y) * s,
          (v > 0.5 ? C : F)[pass],
          pass === 3 && v > 0.5 && w > 300,
        );
      }
    const arrow = (o, z, k) => {
      const X = cx + (o.x - view.x) * s,
        Y = cy + (o.y - view.y) * s,
        c = Math.cos(o.a) * z,
        n = Math.sin(o.a) * z;
      line(X - c, Y - n, X + c, Y + n, k, true);
      line(X + c, Y + n, X + n * 0.7, Y - c * 0.7, k, true);
      line(X + c, Y + n, X - n * 0.7, Y + c * 0.7, k, true);
    };
    if (dog) arrow(dog, max(3, 26 * s), LT.cyan);
    if (me && ((t * 2.4) | 0) % 4) arrow(me, max(5, 46 * s), LT.white);
  }
}
