/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The reaction itself: two substances that spread over the points of a skin and act on each other until spots, stripes
// or a maze stand there. Where something is pinned (a letter, a picture) the first substance is held, and the rest lives around it.
import { clamp, rng, noise } from '../kit/shape.js';
import { write, distance } from '../kit/strokes.js';
import { NEAR } from './skin.js';

const { abs, min, max, sqrt } = Math;
const DARK = 0.44,
  PALE = -0.75,
  SPREAD = 0.516, // the two rates and the two strengths of the reaction
  GAIN = 0.899,
  LOSS = -0.91;

export class Reaction {
  // say: the words that belong on this skin, if it has a place for any
  constructor(form, skin, mode, { say = '', picture = null } = {}) {
    const n = skin.N;
    Object.assign(this, { form, skin, mode, say, picture });
    this.u = new Float32Array(n);
    this.v = new Float32Array(n);
    this.u1 = new Float32Array(n);
    this.v1 = new Float32Array(n);
    this.ripe = new Float32Array(n).fill(1); // how far the colour has come up since it was last washed off
    this.wt = null;
    this.dice = rng(11);
    this.s0 = 4 * (form.wave / skin.cell / 8.5) ** 2;
    this.pins = this.words();
    this.weigh();
    this.seed();
  }
  /* ---------- what is held in place ---------- */
  words() {
    const { form: F, mode } = this;
    let list = [];
    if (F.words) list = F.words.map((w) => this.spell(w));
    else if (F.word && this.say) {
      const o = { ...F.word, ...(mode.small ? F.word.small : {}) };
      list = [this.spell({ ...o, lines: o.stacked ? this.say.split(' ') : [this.say] })];
    }
    if (F.hold) list.push(this.held(F.hold));
    if (this.picture) list.push(this.drawn(this.picture));
    list = list.flat();
    return { id: Uint32Array.from(list, (q) => q[0]), to: Float32Array.from(list, (q) => q[1]) };
  }
  held(f) {
    const { N, P } = this.skin,
      out = [];
    for (let i = 0; i < N; i++) {
      const to = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      if (to) out.push([i, to]);
    }
    return out;
  }
  spell(o) {
    const { N, P, facing } = this.skin,
      sx = o.sx || 1,
      t = write(o.lines, { height: 1, gap: (o.gap ?? 0.26) / sx, lead: o.lead || 1.4 }),
      d = distance(t.strokes.map((s) => s.map((p) => [p[0] * sx, p[1]]))),
      H = o.height,
      W = o.weight / 2,
      long = o.lines.length + o.lines[0].length > 3, // a word of some length keeps a clearing around it
      clear = o.clear || 0,
      out = [];
    for (let i = 0; i < N; i++) {
      if (P[i * 3 + 2] < (o.z ?? -9) || !facing[i]) continue;
      if (o.from != null && (P[i * 3] < o.from || P[i * 3] > o.to)) continue;
      const x = (P[i * 3] - o.at[0]) / H,
        y = (P[i * 3 + 1] - o.at[1]) / H;
      if (abs(x) > (t.box.w * sx) / 2 + 0.3 + clear || abs(y) > t.box.h / 2 + 0.3) continue;
      const q = d(x, y);
      if (q < W) out.push([i, DARK]);
      else if (
        q < W + (o.halo || 0.13) ||
        (long &&
          abs(x) < (t.box.w * sx) / 2 + clear + 0.16 * noise(y * 4, x > 0 ? 1 : 5, 2) &&
          abs(y) < t.box.h / 2 + 0.1 + 0.3 * noise(x * 2.6, y > 0 ? 0 : 4, 1))
      )
        out.push([i, PALE]);
    }
    return out;
  }
  // a picture given as closed outlines, 1 high around 0, 0: dark inside, a pale line around it
  drawn({ loops, at, high, halo = 0.075 }) {
    const { N, P, facing } = this.skin,
      out = [];
    for (let i = 0; i < N; i++) {
      if (!facing[i]) continue;
      const x = (P[i * 3] - at[0]) / high,
        y = (P[i * 3 + 1] - at[1]) / high;
      if (abs(x) > 0.6 || abs(y) > 0.6) continue;
      let inside = false,
        near = 9;
      for (const L of loops)
        for (let a = 0, b = L.length - 1; a < L.length; b = a++) {
          const [ax, ay] = L[a],
            [bx, by] = L[b],
            dx = bx - ax,
            dy = by - ay;
          if (ay > y !== by > y && x < ax + (dx * (y - ay)) / dy) inside = !inside;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
          near = min(near, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2);
        }
      if (inside) out.push([i, DARK]);
      else if (near < halo * halo) out.push([i, PALE]);
    }
    return out;
  }
  // hides have a grain: the second substance spreads further along it, and spots become stripes
  weigh() {
    const { form: F, mode } = this,
      { N, P, nb, most } = this.skin,
      g = mode.grain;
    if (!g) {
      // With no grain, points with the same number of neighbours
      // have identical weights. Seven rows serve the whole animal.
      if (!this.uniform) {
        const table = new Float32Array((NEAR + 1) * NEAR);
        for (let d = 1; d <= NEAR; d++) table.fill(1 / d, d * NEAR, d * NEAR + d);
        this.uniform = table;
      }
      this.wt = this.uniform;
    } else {
      const wt = (this.wt = new Float32Array(N * NEAR));
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let k = 0; k < NEAR; k++) {
          const j = nb[i * NEAR + k];
          if (j === i) continue;
          const dx = P[j * 3] - P[i * 3],
            dy = P[j * 3 + 1] - P[i * 3 + 1],
            dz = P[j * 3 + 2] - P[i * 3 + 2],
            l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6,
            q = F.grain ? F.grain(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], dx / l, dy / l, dz / l) : 0,
            w = 1 + g * q;
          wt[i * NEAR + k] = w;
          s += w;
        }
        for (let k = 0; k < NEAR; k++) wt[i * NEAR + k] /= s || 1;
      }
    }
    // as long a step as the net allows, but on a coarse net (a phone) the reaction itself sets the limit
    this.dt = min(0.36, 0.82 / (this.s0 * most * max(1, mode.size)));
  }
  /* ---------- wash it off, everywhere or around p, and let it start again from noise ---------- */
  seed(p, r, soft) {
    const { u, v, ripe, dice, mode, form: F } = this,
      { N, P } = this.skin;
    for (let i = 0; i < N; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        z = P[i * 3 + 2];
      if (p) {
        const d = sqrt((x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2);
        if (d > r) continue;
        const k = min(1, (1 - d / r) * 2.2) * (soft ? 0.62 : 1);
        if (ripe[i] > 1 - k) ripe[i] = 1 - k;
        if (k < 0.5 || (soft && dice() > 0.1)) continue;
      } else ripe[i] = 0;
      u[i] = (dice() - 0.5) * 0.5;
      v[i] = (dice() - 0.5) * 0.5;
      if (mode.lines) {
        const s = Math.sin(F.phase ? F.phase(x, y, z) : (x * 6.283) / F.wave) * mode.lines;
        u[i] = u[i] * 0.35 + s;
        v[i] = v[i] * 0.35 - s * 0.7;
      }
    }
  }
  /* ---------- n steps of time ---------- */
  step(n) {
    const { wt, ripe, dt, mode, pins } = this,
      { N, nb, cs, seam } = this.skin,
      byCount = wt === this.uniform ? this.skin.degree : null,
      C = mode.C,
      s0 = this.s0 * mode.size,
      hold = min(1, dt * 0.35);
    let { u, v, u1, v1 } = this;
    for (let k = 0; k < n; k++) {
      for (let i = 0, q = 0; i < N; i++, q += NEAR) {
        const p = u[i],
          w = v[i];
        // the six neighbours, written out: this is where all the time goes
        const j0 = nb[q],
          j1 = nb[q + 1],
          j2 = nb[q + 2],
          j3 = nb[q + 3],
          j4 = nb[q + 4],
          j5 = nb[q + 5],
          at = byCount ? byCount[i] * NEAR : q,
          g0 = wt[at],
          g1 = wt[at + 1],
          g2 = wt[at + 2],
          g3 = wt[at + 3],
          g4 = wt[at + 4],
          g5 = wt[at + 5];
        const a = u[j0] * g0 + u[j1] * g1 + u[j2] * g2 + u[j3] * g3 + u[j4] * g4 + u[j5] * g5,
          c = v[j0] * g0 + v[j1] * g1 + v[j2] * g2 + v[j3] * g3 + v[j4] * g4 + v[j5] * g5,
          x = C * p * w + p * w * w,
          s = s0 * cs[i];
        u1[i] = p + dt * (SPREAD * s * (a - p) + GAIN * p + GAIN * w - GAIN * x);
        v1[i] = w + dt * (s * (c - w) + GAIN * LOSS * w - GAIN * p + GAIN * x);
      }
      for (let q = 0; q < pins.id.length; q++) u1[pins.id[q]] += (pins.to[q] - u1[pins.id[q]]) * hold;
      if (seam)
        for (let q = 0; q < seam.to.length; q++) {
          u1[seam.to[q]] = u1[seam.from[q]];
          v1[seam.to[q]] = v1[seam.from[q]];
        }
      [u, u1] = [u1, u];
      [v, v1] = [v1, v];
    }
    Object.assign(this, { u, v, u1, v1 });
    const g = 1 - Math.exp(-n * dt * 0.035);
    for (let i = 0; i < N; i++) ripe[i] += (1 - ripe[i]) * g;
  }
  // the pattern as bytes, one for each point of the skin and one for each hair
  seen(reuse) {
    const { u, ripe, mode } = this,
      { N, roots } = this.skin,
      a = reuse?.a ?? new Uint8Array(N),
      h = roots ? (reuse?.h ?? new Uint8Array(roots.length)) : null,
      k = mode.C > 0.2 ? 0.42 : 0.52;
    for (let i = 0; i < N; i++) a[i] = clamp((u[i] * k + 0.5) * ripe[i]) * 255;
    if (h) for (let i = 0; i < h.length; i++) h[i] = a[roots[i]];
    return { a, h };
  }
}
