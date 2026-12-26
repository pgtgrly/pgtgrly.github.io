/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hose: a real rope with a fixed length and some stiffness, solved 24 times a second. Its two ends are led by whoever owns it;
// everything between them follows by itself, late, and overshoots. Pulled too far it thins. A garden hose can also kink.
import { flow } from './ink.js';

const ITER = 9;

export class Hose {
  // length, how thick, stiff: 0 to 1, heavy: how much it hangs, slow: how much of its speed it keeps
  constructor(length, { thick = 5, points = 12, stiff = 0.55, heavy = 0.6, keep = 0.8, kinks = false } = {}) {
    Object.assign(this, { length, thick, stiff, heavy, keep, kinks, n: points, kink: 0, swell: -1, big: 0 });
    this.p = null;
    this.was = null;
  }
  lay(a, b, pole) {
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]),
      slack = Math.sqrt(Math.max(0, this.length ** 2 - far ** 2)) * 0.5;
    this.p = Array.from({ length: this.n }, (_, i) => {
      const t = i / (this.n - 1),
        s = Math.sin(Math.PI * t) * slack;
      return [a[0] + (b[0] - a[0]) * t + pole[0] * s, a[1] + (b[1] - a[1]) * t + pole[1] * s];
    });
    this.was = this.p.map((q) => [...q]);
  }
  // a, b: where the ends are. pole: which way the bend goes. from, into: the directions in which the hose leaves a and enters b
  step(a, b, { pole = [0, 1], from = null, into = null } = {}) {
    if (!this.p) this.lay(a, b, pole);
    const { p, was, n } = this,
      far = Math.hypot(b[0] - a[0], b[1] - a[1]),
      seg = Math.max(this.length, far * 1.002) / (n - 1),
      lead = seg * 0.95,
      pull = (0.35 + this.heavy * 0.5) * (this.length / 60);
    this.thin = Math.sqrt(Math.min(1, this.length / Math.max(far, 1)));
    // folded far enough, a garden hose gives way in the middle, all at once; pulled out again it snaps past straight
    if (this.kinks) this.fold(1 - far / this.length, a, b, pole);
    for (let i = 1; i < n - 1; i++) {
      const vx = (p[i][0] - was[i][0]) * this.keep,
        vy = (p[i][1] - was[i][1]) * this.keep,
        s = Math.sin((Math.PI * i) / (n - 1));
      was[i][0] = p[i][0];
      was[i][1] = p[i][1];
      p[i][0] += vx + pole[0] * pull * s;
      p[i][1] += vy + pole[1] * pull * s + this.heavy * 0.35;
    }
    for (let k = 0; k < ITER; k++) {
      p[0] = [...a];
      p[n - 1] = [...b];
      if (from) p[1] = [a[0] + from[0] * lead, a[1] + from[1] * lead];
      if (into) p[n - 2] = [b[0] - into[0] * lead, b[1] - into[1] * lead];
      for (let i = 0; i < n - 1; i++) this.link(i, i + 1, seg, 1, false);
      for (const [d, open, by] of [
        [2, 0.965, this.stiff],
        [4, 0.86, this.stiff * 0.7],
      ])
        for (let i = 0; i + d < n; i++) {
          this.link(i, i + d, seg * d * open, by, true);
        }
    }
    p[0] = [...a];
    p[n - 1] = [...b];
    if (this.swell >= 0) {
      this.swell += 1.1;
      if (this.swell > n + 3) this.swell = -1;
    }
  }
  // held: how many pictures it has been folded for. A fold stays for at least four drawings
  fold(folded, a, b, pole) {
    if (this.kink >= 0.5) {
      this.held++;
      if (folded < 0.42 && this.held > 8) {
        this.kink = -0.5;
        this.gulp(1.2);
        this.snapped = true;
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          l = Math.hypot(dx, dy) || 1,
          side = Math.sign(pole[0] * -dy + pole[1] * dx) || 1; // it jumps to the other side of the straight line
        this.p.forEach((q, i) => {
          const k = Math.sin((Math.PI * i) / (this.n - 1)) * 13 * side;
          this.was[i][0] = q[0] - (dy / l) * k;
          this.was[i][1] = q[1] + (dx / l) * k;
        });
      }
    } else if (folded > 0.6) {
      this.kink = 1;
      this.held = 0;
      this.side = Math.sign(pole[0] * (a[1] - b[1]) + pole[1] * (b[0] - a[0])) || 1; // it goes on pointing the way it gave in
    } else this.kink *= 0.72;
  }
  link(i, j, rest, by, onlyApart) {
    const { p, n } = this,
      a = p[i],
      b = p[j],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 0.001;
    if (onlyApart && d >= rest) return;
    const wa = i === 0 ? 0 : 1,
      wb = j === n - 1 ? 0 : 1,
      k = (((d - rest) / d) * by) / (wa + wb || 1);
    a[0] += dx * k * wa;
    a[1] += dy * k * wa;
    b[0] -= dx * k * wb;
    b[1] -= dy * k * wb;
  }
  // a gulp of water that travels from a to b
  gulp(big = 1) {
    this.swell = 0;
    this.big = big;
  }
  // where the corner is when it has folded: two straight halves
  corner() {
    const { p, n } = this,
      a = p[0],
      b = p[n - 1],
      c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
      l = half * 2 || 1,
      out = Math.sqrt(Math.max(0, (this.length * 0.5) ** 2 - half * half)) * this.side;
    return [c[0] - ((b[1] - a[1]) / l) * out, c[1] + ((b[0] - a[0]) / l) * out];
  }
  // the hose as a soft line with a width for each point. fine: pieces for each stretch of rope
  line(fine = 4) {
    const { n, kink } = this,
      mid = (n - 1) >> 1,
      folded = kink >= 0.5;
    let q = this.p,
      p;
    for (let k = 0; k < 2; k++)
      q = q.map((v, i) =>
        i === 0 || i === n - 1
          ? v
          : [(q[i - 1][0] + 2 * v[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * v[1] + q[i + 1][1]) / 4],
      );
    if (folded) {
      const c = this.corner(),
        to = (end) => (v, i, all) => {
          const t = i / (all.length - 1),
            s = end
              ? [c[0] + (q[n - 1][0] - c[0]) * t, c[1] + (q[n - 1][1] - c[1]) * t]
              : [q[0][0] + (c[0] - q[0][0]) * t, q[0][1] + (c[1] - q[0][1]) * t];
          return [v[0] * 0.25 + s[0] * 0.75, v[1] * 0.25 + s[1] * 0.75];
        },
        one = q.slice(0, mid + 1).map(to(false)),
        two = q.slice(mid).map(to(true));
      one[mid] = two[0] = c;
      p = [...flow(one, fine), ...flow(two, fine).slice(1)];
    } else p = flow(q, fine);
    const last = p.length - 1,
      r = p.map((_, i) => {
        const t = (i / last) * (n - 1),
          d = t - mid;
        let w = this.thick * this.thin;
        if (folded)
          w *=
            1 -
            0.6 * Math.exp(-((d / 0.75) ** 2)) +
            0.55 * Math.min(1, (this.held + 2) / 8) * Math.exp(-(((d + 2.4) / 1.4) ** 2));
        else if (kink < -0.02) w *= 1 - kink * 0.7 * Math.exp(-((d / 2.4) ** 2));
        if (this.swell >= 0) w *= 1 + 0.75 * this.big * Math.exp(-(((t - this.swell) / 1.1) ** 2));
        return w;
      });
    return { p, r, corner: folded ? mid * fine : -1 };
  }
}
