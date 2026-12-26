/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Frames hung with small tubes of fire: the name, the studio’s sign, the masts that hold them up.
import { GLYPH } from './kit/strokes.js';
import { rng, clamp } from './kit/shape.js';
import { PLACE } from './city.js';
import { along, letter, wide, SMALL, len } from './letters.js';

export const lances = {
  // the name, in lances tied to a frame between two masts
  frame(lines, w) {
    const pts = [],
      r = rng(31),
      sx = w.sx,
      gap = w.gap;
    let y = w.top;
    const all = [];
    lines.forEach((s, li) => {
      const h = w.heights[li];
      y -= h;
      let x = (-wide(s, gap, sx) * h) / 2;
      for (const c of s) {
        const [cw, st] = c === ' ' ? [0.06, []] : letter(c) || GLYPH[' '];
        for (const q of st) {
          const p = q.map((a) => [x + a[0] * h * sx, y + a[1] * h]);
          all.push(p);
        }
        x += (cw * sx + gap) * h;
      }
      y -= w.lead;
    });
    const W = w.half,
      total = all.reduce((a, s) => a + len(s), 0),
      rows = w.rows,
      gapm = Math.max(w.step, (total * rows) / 3900);
    for (const s of all) {
      const p = along([s], gapm);
      p.forEach((a, i) => {
        const b = p[Math.min(p.length - 1, i + 1)],
          c = p[Math.max(0, i - 1)],
          dx = b[0] - c[0],
          dy = b[1] - c[1],
          l = Math.hypot(dx, dy) || 1;
        for (let k = 0; k < rows; k++) {
          const o = (k - (rows - 1) / 2) * w.fat;
          pts.push([
            a[0] - (dy / l) * o,
            a[1] + (dx / l) * o,
            0,
            clamp((a[0] / W + 1) / 2 + (r() - 0.5) * 0.1),
          ]);
        }
      });
    }
    const n = Math.min(4096, pts.length);
    this.sky.points(this.free, pts.slice(0, n));
    this.name = { row: this.free, n, y0: y + w.lead, half: W, top: w.top, at: [w.x, 0, w.z] };
  },
  // the studio's sign, in lances: its bomb in a ring, and under it the studio's own name. b says how big and where, in metres
  sign(b) {
    const r = rng(77),
      txt = [],
      G = (c) => SMALL[c] || letter(c) || GLYPH[' '],
      gap = 0.26,
      wd = (s) => [...s].reduce((a, c) => a + (c === ' ' ? 0.2 : G(c)[0]) + gap, -gap);
    const hs = b.lines.map((l) => Math.min(b.max, b.w / wd(l))),
      all = hs.reduce((p, h, i) => p + h * (i ? 1.42 : 1), 0) + hs.at(-1) * 0.12;
    let y = b.foot + all;
    b.h = hs[0];
    b.y = y + b.gap + b.R;
    b.text = [b.foot - hs.at(-1) * 0.32, y + b.gap * 0.45];
    b.lines.forEach((line, i) => {
      const h = hs[i];
      y -= i ? h * 1.42 : h;
      let x = (-wd(line) * h) / 2;
      for (const c of line) {
        const [cw, st] = c === ' ' ? [0.2, []] : G(c);
        for (const [px, py] of along(st, 0.048))
          txt.push([x + px * h, y + py * h, 0, clamp((x + px * h) / b.w + 0.5 + (r() - 0.5) * 0.1)]);
        x += (cw + gap) * h;
      }
    });
    const pts = this.bomb.map(([x, y, c]) => [
      x * b.R * 2,
      b.y + y * b.R * 2,
      c,
      clamp(0.5 + x * 0.8 + (r() - 0.5) * 0.1),
    ]);
    this.sky.points(this.free + 4, pts);
    this.sky.points(this.free + 7, txt.slice(0, 2048));
    this.board = {
      ...b,
      row: this.free + 4,
      n: pts.length,
      row2: this.free + 7,
      n2: Math.min(2048, txt.length),
      low: b.text[0],
      lit: this.board?.lit,
    };
  },
  // black boards behind the sign, so nothing shines through it: [place, half width along the sign, height, round or square]
  backs(up = 1) {
    const b = this.board,
      S = PLACE.sign,
      y = (46 * Math.PI) / 180,
      W = b.w / 2 + b.h * 0.7;
    return [
      { at: [S[0], b.text[0], S[1]], w: W * 2, h: b.text[1] - b.text[0], yaw: y },
      { at: [S[0], b.y, S[1]], w: b.R * 2.06, round: true, yaw: y },
      { at: [S[0], -0.3, S[1]], w: W * 2.3, h: 1.6, d: 9, yaw: y, deck: true },
    ].map((o) =>
      o.deck
        ? o
        : {
            ...o,
            at: [o.at[0], o.round ? o.at[1] * up - b.R * 1.1 * (1 - up) : o.at[1] * up, o.at[2]],
            h: o.h && Math.max(0.01, o.h * up),
            w: o.round ? Math.max(0.01, o.w * up) : o.w,
          },
    );
  },
  // a small tube of fire on every point of a frame, and the sparks that fall from it
  burning(b, tag) {
    const { row, n, at, ax, up, w, on = 1, burn = 95, k, drip = 1, hand = 0 } = b;
    this.add({
      kind: 7,
      at,
      ax,
      up,
      v: [this.still ? 0.3 : on, burn, 0],
      c0: [1, 0.5, 0.15],
      c1: [1, 0.74, 0.38],
      n,
      segs: 1,
      speed: 1.5 * k,
      X: [row, hand, 0, 0],
      gain: b.gain || 3,
      wide: w,
      life: burn,
      end: burn + 5,
      tag,
    });
    for (const [m, sp, life, gain, segs] of [
      [16000, 0.8, 3.1, 0.74, 5],
      [5000, 2.0, 1.0, 0.8, 4],
    ])
      this.add({
        kind: 8,
        stuff: 1,
        at,
        ax,
        up,
        v: [1, 0, 0],
        X: [row, n, 0, burn],
        n: m * this.drip * drip,
        segs,
        speed: sp * k,
        life,
        drag: 1.5,
        g: 11 * k,
        shut: 0.2,
        gain: gain * (b.fall || 1),
        T: 2750,
        wide: 1.0,
        end: burn + 3,
        tag,
      });
  },
  lances() {
    const N = this.name;
    if (!N) return;
    this.lit = this.now;
    const k = this.fire1;
    if (!this.band) this.rig(N.at, { x: 0, half: N.half, top: N.top, y0: N.y0, k, tag: 'name' });
    this.burning(
      {
        row: N.row,
        n: N.n,
        at: N.at,
        ax: [1, 0, 0],
        up: [0, 1, 0],
        w: this.thick,
        k,
        on: 0.45,
        gain: this.glow || 2.3,
        hand: 1,
      },
      'name',
    );
    for (const i of [-1, 0, 1])
      this.lamp({
        p: [N.at[0] + i * N.half * 0.62, (N.y0 + N.top) / 2, N.at[2]],
        c0: [1, 0.55, 0.22],
        c1: [1, 0.55, 0.22],
        I: 5,
        life: 95,
        rise: 0.3,
        R: 26,
        tag: 'name',
      });
  },
  signs() {
    const b = this.board,
      S = this.stage;
    if (!b || b.lit) return;
    b.lit = this.now;
    const at = S.o,
      o = { at, ax: S.r, up: S.u, k: b.R / 26, burn: 200, on: 0.8 };
    this.burning({ ...o, row: b.row, n: b.n, w: b.R * 0.0125, gain: 1.7, drip: 0.3 }, 'sign');
    this.burning({ ...o, row: b.row2, n: b.n2, w: b.h * 0.036, gain: 2.5, drip: 0.3 }, 'sign');
    this.rig(at, {
      x: 0,
      half: Math.max(b.R, b.w / 2) * 1.0,
      top: b.y + b.R,
      y0: b.low,
      k: b.R / 26,
      tag: 'sign',
      end: 200,
    });
    this.lamp({
      p: this.P(0, b.y, -16),
      c0: [1, 0.42, 0.12],
      c1: [1, 0.42, 0.12],
      I: 3.4,
      life: 200,
      rise: 0.5,
      R: 17,
      tag: 'sign',
    });
    this.lamp({
      p: this.P(0, b.y - b.R * 1.3, -16),
      c0: [1, 0.6, 0.26],
      c1: [1, 0.6, 0.26],
      I: 2.4,
      life: 200,
      rise: 0.5,
      R: 16,
      tag: 'sign',
    });
  },
  signOut() {
    if (!this.board?.lit) return;
    this.out('sign');
    this.board.lit = 0;
    this.later(3.6, () => this.signs());
  },
  // the masts, the battens and the wires that hold a frame up, just visible in its own light
  rig(at, { half: w, top: t, y0, k, tag, end = 100 }) {
    const { r, u } = tag === 'name' ? { r: [1, 0, 0], u: [0, 1, 0] } : this.stage,
      X = w + 3.6 * k,
      hi = t + 7 * k,
      c = [1, 0.52, 0.2],
      W = (x, y) => [0, 1, 2].map((i) => at[i] + r[i] * x + u[i] * y),
      L = (a, b, g = 0.05, g1 = g, wd = 1.1) => {
        const A = W(...a),
          B = W(...b);
        this.add({
          kind: 13,
          at: A,
          v: B.map((v, i) => v - A[i]),
          c0: c.map((v) => v * g),
          c1: c.map((v) => v * g1),
          segs: 1,
          n: 1,
          X: [0, 0, 0, end - 2],
          wide: wd,
          gain: 1,
          end,
          tag,
        });
      };
    for (const s of [-1, 1]) {
      for (const o of [-0.8, 0.8]) L([s * X + o * k, 0.5], [s * X + o * k, hi], 0.05, 0.2, 1.3);
      for (let y = 1; y < hi - 2.2 * k; y += 2.6 * k) {
        const g = 0.035 + 0.13 * clamp((y - y0 + 14) / 24);
        L([s * X - 0.8 * k, y], [s * X + 0.8 * k, y + 2.4 * k], g, g, 0.9);
      }
      L([s * X, hi], [s * (X + 40 * k), 0], 0.1, 0.0, 0.8);
    }
    L([-X, hi], [0, t + 3 * k], 0.16, 0.12, 0.9);
    L([0, t + 3 * k], [X, hi], 0.12, 0.16, 0.9);
    for (const y of [y0 - 0.9 * k, t + 0.9 * k]) L([-X, y], [X, y], 0.085, 0.085, 0.9);
  },
  out(tag = 'name') {
    for (const s of this.live)
      if (s.tag === tag && !s.gone) {
        s.gone = 1;
        const age = this.now - s.t0;
        if (s.u[11] === 7) s.u[5] = Math.min(s.u[5], age + 0.5);
        else s.u[27] = Math.min(s.u[27], age + 0.5);
        s.end = this.now + 4.5;
      }
    for (const l of this.lamps) if (l.tag === tag) l.life = Math.min(l.life, (this.now - l.t0 + 0.8) / 0.75);
    if (tag === 'name') this.lit = null;
  },
};
