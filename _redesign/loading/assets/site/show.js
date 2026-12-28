/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each app has an exhibit on the plinth and a model on the floor above.
import { TAU, clamp, mix, rng, smooth } from './tube.js';
import './things.js';
import { list, tilesFor } from './words.js';
import { apps } from './apps.js';
import { stamp } from './stamp.js';
const trays = new Map(list.map((app) => [app, tilesFor(app)]));
export const INK = '#111215',
  IVORY = '#f4f0e6',
  ORANGE = '#ff5a1f',
  NAVY = '#17285e',
  TURN_GOLD = '#ffd465';
// letters three dots wide and five high
const GLYPH = Object.fromEntries(
  Object.entries({
    A: '### #.# ### #.# #.#',
    B: '##. #.# ##. #.# ##.',
    C: '### #.. #.. #.. ###',
    D: '##. #.# #.# #.# ##.',
    E: '### #.. ##. #.. ###',
    F: '### #.. ##. #.. #..',
    G: '### #.. #.# #.# ###',
    H: '#.# #.# ### #.# #.#',
    I: '### .#. .#. .#. ###',
    J: '..# ..# ..# #.# ###',
    K: '#.# #.# ##. #.# #.#',
    L: '#.. #.. #.. #.. ###',
    M: '#.# ### ### #.# #.#',
    N: '##. #.# #.# #.# #.#',
    O: '### #.# #.# #.# ###',
    P: '### #.# ### #.. #..',
    Q: '### #.# #.# ### ..#',
    R: '##. #.# ##. #.# #.#',
    S: '### #.. ### ..# ###',
    T: '### .#. .#. .#. .#.',
    U: '#.# #.# #.# #.# ###',
    V: '#.# #.# #.# #.# .#.',
    W: '#.# #.# ### ### #.#',
    X: '#.# #.# .#. #.# #.#',
    Y: '#.# #.# .#. .#. .#.',
    Z: '### ..# .#. #.. ###',
  }).map(([k, v]) => [k, v.split(' ')]),
);
// a straight piece from one point to another
export function seg(y, a, b, w, col, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d) || 1e-4;
  return y.p(o.s ?? 0, a[0], a[1], a[2], w, l, o.d ?? w, col, {
    ...o,
    rz: Math.atan2(-d[0], d[1]),
    rx: Math.asin(clamp(d[2] / l, -1, 1)),
  });
}
export function star(y, x, yy, z, R, turn, col, em) {
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI) / 3,
      c = Math.cos(a) * R,
      s = Math.sin(a) * R;
    seg(y, [x - c, yy - s, z], [x + c, yy + s, z], R * 0.42, col, { em, s: 1 });
  }
}
export function tile(y, ch, x, yy, z, s, tilt = 0, col = '#fbf8ee') {
  y.at(x, yy, z, tilt, s, (q) => {
    q.box(0, 0, 0, 1, 1, 0.5, col, { gl: 0.25 }).box(
      0,
      -0.02,
      0,
      1.03,
      0.1,
      0.52,
      col === '#fbf8ee' ? '#c9d9ea' : '#c98a14',
    );
    GLYPH[ch]?.forEach((row, j) => {
      let a = -1;
      for (let i = 0; i <= 3; i++) {
        if (row[i] === '#') {
          if (a < 0) a = i;
        } else if (a >= 0) {
          q.box(((a + i) / 2) * 0.2 - 0.3, 0.78 - j * 0.145, 0.26, (i - a) * 0.2, 0.15, 0.05, NAVY);
          a = -1;
        }
      }
    });
  });
}
// Fetch, who brings things. He looks towards minus x; run: how far his legs swing
export function fetch(y, x, yy, z, s, ry, t, run) {
  const shell = '#d3d4b6',
    pale = '#f7f0cf',
    coat = '#23595c',
    step = Math.sin(t * 14) * 0.16 * run,
    wag = Math.sin(t * 11) * 0.12;
  y.at(x, yy, z, ry, s, (q) => {
    for (const [lx, side, k] of [
      [-0.2, 1, 1],
      [-0.2, -1, -1],
      [0.24, 1, -1],
      [0.24, -1, 1],
    ]) {
      seg(q, [lx + step * k, 0.04, side * 0.13], [lx, 0.4, side * 0.13], 0.09, side > 0 ? shell : '#8b9482', {
        d: 0.09,
      });
      q.box(lx + step * k - 0.03, 0, side * 0.13, 0.17, 0.09, 0.12, pale);
    }
    q.box(0.02, 0.32, 0, 0.66, 0.28, 0.34, coat).box(0.02, 0.5, 0, 0.56, 0.13, 0.36, shell);
    seg(q, [-0.24, 0.5, 0], [-0.36, 0.8, 0], 0.2, coat, { d: 0.2 });
    q.box(-0.33, 0.66, 0, 0.27, 0.07, 0.27, '#e67a2b')
      .box(-0.44, 0.78, 0, 0.44, 0.38, 0.38, shell)
      .box(-0.7, 0.8, 0, 0.18, 0.15, 0.22, pale)
      .ball(-0.79, 0.88, 0, 0.09, '#10151e')
      .box(-0.46, 0.88, 0.186, 0.3, 0.2, 0.03, '#10151e')
      .box(-0.53, 0.92, 0.2, 0.045, 0.12, 0.02, '#d6f2d0', { em: 0.8 })
      .box(-0.4, 0.92, 0.2, 0.045, 0.12, 0.02, '#d6f2d0', { em: 0.8 })
      .box(-0.25, 0.78, 0.2, 0.12, 0.34, 0.07, '#2d7f78')
      .box(-0.25, 0.78, -0.2, 0.12, 0.34, 0.07, '#2d7f78')
      .box(-0.4, 1.16, 0, 0.03, 0.12, 0.03, '#8b9482')
      .box(-0.4, 1.27, 0, 0.1, 0.1, 0.1, '#e67a2b');
    seg(q, [0.34, 0.55, 0], [0.5, 0.78, wag * 0.5], 0.05, '#4aa186', { d: 0.05 });
    seg(q, [0.5, 0.78, wag * 0.5], [0.48, 0.98, wag], 0.05, '#4aa186', { d: 0.05 });
    q.ball(0.48, 0.96, wag, 0.1, '#a9e3bc');
  });
}
const out = (u) => 1 - (1 - clamp(u)) ** 3;
export class Show {
  constructor(W) {
    this.W = W;
    this.changed = -1e3;
    this.way = 1;
    this.t0 = -1e3;
    this.s = 1e3;
    const r = rng(3);
    this.bits = Array.from({ length: 90 }, () => {
      const a = r() * TAU,
        v = 0.4 + r() * 1.3;
      return {
        a,
        v,
        z: r() - 0.4,
        c: ['#ff5a1f', '#c0f79e', '#f4f0e6', '#f2c02a', '#3f8fe0'][Math.floor(r() * 5)],
        f: r() * 9,
        u: r(),
      };
    });
    this.puff = Array.from({ length: 16 }, (_, i) => ({
      a: i * 2.4,
      r: 0.3 + r() * 0.5,
      s: 0.14 + r() * 0.2,
    }));
  }
  change(t, d, still) {
    this.s = 1e3;
    this.t0 = -1e3;
    this.way = d;
    this.changed = still ? -1e3 : t;
  }
  light(t) {
    if (!trays.get(apps.app)?.length) return false;
    if (t - this.t0 < 22) return false;
    this.t0 = t;
    return true;
  }
  // what everybody in this letter does about it
  mood(m, t, POSE) {
    const s = this.s,
      q = m.seed;
    m.lift = 0;
    if (s > 13 || s < 0) return null;
    const by = m.c.id === '6.0.0',
      word = m.c.id === '6.2.1';
    if (m.role === 6 && m.spot?.pose === 'sleep2' && s < 2.6) return null;
    if (s < 2.2) return by && s > 0.5 + m.r * 0.7 ? POSE.duck(t, q) : by ? POSE.point(t, q) : null;
    const up =
      smooth(2.3 + m.r * 0.5, 3.5 + m.r * 0.5, s) * (1 - smooth(6.8 + m.r * 0.4, 7.5 + m.r * 0.4, s));
    if (up > 0.001) {
      m.lift = up * (0.78 + 0.22 * Math.sin(t * 0.9 + q));
      return POSE.float(t, q);
    }
    if (s < 7.6) return POSE.shade(t, q);
    if (word) return s < 10.5 || m.r < 0.3 ? POSE.cheer(t, q) : POSE.eat(t, q);
    return s < 10 && m.r < 0.7 ? POSE[m.r < 0.35 ? 'clap' : 'laugh'](t, q) : null;
  }
  // The two exhibits share a lift. Its racks turn one bank of enamel strips after another.
  exhibit(y, t, app) {
    const { word: w, bomb: b } = this.W;
    const age = t - this.changed;
    const u = smooth(0, 0.68, age);
    const turn = this.way * (u - 1);
    const sway = 0.17 * Math.sin(t * 1.3);
    // Botch cranks the lift. The little counterweight is his hand.
    y.cyl(0, 0.65, -0.37, 1.08, 0.05, null, TURN_GOLD, { rx: 1.57, gl: 0.67 }).cyl(
      0,
      0.65,
      -0.328,
      0.97,
      0.06,
      null,
      NAVY,
      { rx: 1.57, gl: 0.26 },
    );
    y.at(-0.64, 0.035, 0.22, 0.36, 1.06, (q) => {
      const hop = (1 - u) * 0.11;
      for (const s of [-1, 1]) {
        q.box(s * 0.076, 0.03, 0, 0.101, 0.064, 0.14, NAVY, { gl: 0.54 });
        q.box(s * 0.076, 0.09, 0, 0.056, 0.091 + hop, 0.06, IVORY);
      }
      q.cyl(0, 0.15 + hop, 0, 0.15, 0.19, null, ORANGE, { gl: 0.59 });
      q.box(0, 0.34 + hop, 0, 0.35, 0.24, 0.241, ORANGE, { gl: 0.72 });
      q.box(0, 0.389 + hop, 0.12, 0.281, 0.14, 0.034, NAVY, { gl: 0.88 });
      for (const s of [-1, 1]) q.box(s * 0.053, 0.432 + hop, 0.142, 0.021, 0.062, 0.01, IVORY, { em: 0.62 });
      q.cyl(0, 0.58 + hop, 0, 0.014, 0.096, null, NAVY);
      q.ball(0, 0.68 + hop, 0, 0.078, TURN_GOLD, { em: 0.82 });
      const hand = 0.267 + hop + 0.087 * Math.sin(t * 2.8 + (1 - u) * 7);
      seg(q, [0.141, 0.29 + hop, 0], [0.282, hand, 0.08], 0.052, IVORY);
      q.ball(0.287, hand, 0.08, 0.11, TURN_GOLD, { gl: 0.61 });
    });
    y.at(0, 0.16, -0.06, turn * 2.4 + sway, 1, (q) => {
      q.cyl(0, 0, 0, 0.55, 0.065, null, ORANGE, { gl: 0.62 });
      q.cyl(0, 0.065, 0, 0.15, 0.08, null, '#bf8032', { gl: 0.72 });
      if (app) stamp(q, app, 0.49, 0.86, TURN_GOLD, age);
      else star(q, 0, 0.48, 0, 0.3, t * 0.28, IVORY, 0.15);
    });
    if (!w) return;
    const x = w.x - b.x,
      h = w.y - b.c.y;
    // A dark shutter makes the cutouts legible through the blue glass.
    y.box(x - 0.25, h - 0.06, -0.42, 2.97, 1.11, 0.09, NAVY, { gl: 0.2 });
    for (const side of [-1, 1]) {
      const p = x - 0.25 + side * 0.96;
      y.box(p, h - 0.03, -0.32, 0.053, 1.04, 0.055, '#e8bd5f', { gl: 0.6 });
      for (let k = 0; k < 3; k++) {
        const z = h + 0.15 + k * 0.32;
        y.box(p + side * 0.22, z, -0.29, 0.31, 0.075, 0.056, IVORY, { em: 0.09 });
        y.ball(p, z - 0.043, -0.23, 0.14, k === 1 ? '#ef7b3c' : '#ffcc49', { em: 0.32 });
      }
    }
    y.at(x - 0.25, h, 0, turn * -1.5, 1, (q) => {
      if (app) stamp(q, app, 0.48, 1.18, IVORY, age);
      else star(q, 0, 0.48, 0, 0.37, t * 0.2, '#ffcc49', 0.26);
    });
    fetch(y, x + 1.61 - 0.38 * (1 - u), h - 0.34, 0.34, 0.58, 0.55 + 0.12 * Math.sin(t), t, 1 - u);
  }
  paint(y, t, p) {
    const tiles = trays.get(apps.app);
    if (!tiles?.length) return this.exhibit(y, t, apps.app);
    const W = this.W,
      s = (this.s = t - this.t0),
      on = s >= 0 && s < 22,
      bang = on && s > 2.2,
      air = on ? smooth(2.3, 3.6, s) * (1 - smooth(6.8, 7.5, s)) : 0,
      hop = bang ? Math.max(0, Math.sin(clamp((s - 2.2) / 0.5) * Math.PI)) * 0.16 : 0,
      wob = on && s < 2.2 ? Math.sin(t * 38) * 0.012 * (s / 2.2) : 0,
      bx = wob,
      by = 0.16 + hop + air * (0.1 + 0.03 * Math.sin(t * 1.6)),
      R = 0.33,
      cy = by + R,
      z = -0.1,
      face = (a, b, k = 1.01) => {
        const h = Math.hypot(a, b);
        return [bx + a * R * k, cy + b * R * k, z + Math.sqrt(Math.max(0, 1 - h * h)) * R * k];
      };
    y.cyl(0, 0.62, -0.44, 1.1, 0.05, null, IVORY, { rx: 1.57 }).cyl(
      0,
      0.62,
      -0.42,
      0.96,
      0.06,
      null,
      ORANGE,
      { rx: 1.57, em: 0.08 },
    );
    y.ball(bx, by, z, R * 2, INK, { gl: 0.55 });
    y.at(bx, cy, z + R, 0, 1, (q) => stamp(q, apps.app, -0.015, 0.38, IVORY, t - this.changed));
    const hl = [
      [-0.74, 0.26],
      [-0.66, 0.44],
      [-0.5, 0.6],
      [-0.33, 0.7],
    ];
    for (let i = 0; i < 3; i++) seg(y, face(...hl[i]), face(...hl[i + 1]), 0.05, '#4a4e5a');
    const d = [0.55, 0.83],
      N = [bx + d[0] * R, cy + d[1] * R, z];
    seg(
      y,
      [N[0] - d[0] * 0.05, N[1] - d[1] * 0.05, z],
      [N[0] + d[0] * 0.09, N[1] + d[1] * 0.09, z],
      0.21,
      INK,
      { s: 1, gl: 0.5 },
    );
    const burn = on ? clamp(s / 2.2) : 0,
      F = [
        [0.05, 0.07],
        [0.1, 0.17],
        [0.17, 0.22],
        [0.25, 0.21],
      ].map(([a, b]) => [N[0] + d[0] * 0.05 + a, N[1] + d[1] * 0.05 + b, z]),
      left = on ? (s < 2.2 ? 3 * (1 - burn) : s > 14 ? 3 * smooth(14, 15, s) : 0) : 3;
    for (let i = 0; i < 3; i++)
      if (left > i) {
        const e = Math.min(1, left - i),
          b = F[i + 1].map((v, k) => mix(F[i][k], v, e));
        seg(y, F[i], b, 0.035, '#8a6a44', { s: 1 });
      }
    if (left > 0) {
      const i = Math.min(2, Math.floor(left - 1e-6)),
        e = left - i,
        q = F[i].map((v, k) => mix(v, F[i + 1][k], e)),
        lit = on && s < 2.2;
      star(
        y,
        q[0],
        q[1],
        q[2] + 0.01,
        0.1 + (lit ? 0.03 * Math.sin(t * 31) : 0),
        0.52 + (lit ? t * 7 : 0.06 * Math.sin(t * 1.3)),
        IVORY,
        lit ? 1 : 0.45,
      );
      y.ball(q[0], q[1] - 0.025, q[2] + 0.025, 0.05, ORANGE, { em: 0.5 });
      if (lit)
        for (let k = 0; k < 14; k++) {
          const u = (t * 2.7 + k * 0.137) % 1,
            a = k * 2.4 + Math.floor(t * 2.7 + k * 0.137);
          y.ball(
            q[0] + Math.cos(a) * u * 0.3,
            q[1] + Math.sin(a) * u * 0.3 - u * u * 0.16,
            q[2] + 0.05,
            0.03 * (1 - u),
            k % 2 ? '#ffd27a' : '#fff4d8',
            { em: 1 },
          );
        }
    }
    if (bang && s < 9) {
      const u = s - 2.2;
      if (u < 1.4)
        for (const f of this.puff) {
          const k = out(u / 0.7),
            g = f.s * (1 + k) * (1 - smooth(0.5, 1.4, u));
          y.ball(
            bx + Math.cos(f.a) * f.r * k,
            by + R + Math.sin(f.a) * f.r * 0.6 * k + 0.3 * k,
            z + 0.15,
            g,
            k < 0.2 ? '#fff0c8' : IVORY,
            { em: 0.5 * (1 - k) },
          );
        }
      for (const b of this.bits) {
        const k = out(u / 1.3),
          fall = Math.max(0, u - 3.6 - b.u);
        y.box(
          bx + Math.cos(b.a) * b.v * k + 0.06 * Math.sin(t * 2 + b.f),
          clamp(0.8 + Math.sin(b.a) * b.v * 0.55 * k + 0.12 * Math.sin(t + b.f) - fall * 0.5, 0.03, 1.5),
          z + b.z * 0.9 * k + 0.1,
          0.05,
          0.035,
          0.008,
          b.c,
          { ry: t * 3 + b.f, rx: fall > 0 && b.u < 0.3 ? 1.5 : t * 2.3 + b.f },
        );
      }
    }
    // the short word, and a wait
    const w = W.word,
      B = W.bomb;
    if (!w) return;
    const ox = w.x0 + w.x - B.x,
      oy = w.y - B.c.y - 0.0,
      oz = w.z,
      few = Math.min(1, 5 / Math.max(1, tiles.length)), // five at full size, or more of them smaller
      S = 0.57 * few,
      step = w.step * few,
      jig = (i) => air * (0.24 + 0.08 * Math.sin(t * 1.4 + i));
    tiles
      .filter((l) => !l.late)
      .forEach(({ letter: c, i }) =>
        tile(
          y,
          c,
          ox + i * step,
          oy + jig(i),
          oz,
          S,
          air * 0.5 * Math.sin(t + i * 2),
          i === 1 ? '#f7c437' : '#fbf8ee',
        ),
      );
    // Fetch brings the rest, in his own time
    const rest = tiles.filter((l) => l.late),
      each = 1.2 / Math.max(1, rest.length - 1),
      back = on ? smooth(19, 21, s) : 0;
    rest.forEach(({ letter: c, i: place }, i) => {
      const k = on ? smooth(4.2 + i * each, 5.6 + i * each, s) * (1 - back) : 0;
      if (k > 0.001) {
        const u = 1 - k;
        tile(
          y,
          c,
          ox + place * step + u * 1.6,
          oy + Math.sin(k * Math.PI) * 0.5 + jig(place) * k,
          oz + u * 0.2,
          S * Math.min(1, k * 3),
          u * 5,
          i % 2 ? '#fbf8ee' : '#f7c437',
        );
      }
    });
    const fx = on ? mix(1.75, 0.15, smooth(3.4, 4.6, s) * (1 - smooth(6.6, 7.6, s))) : 1.75;
    y.at(0, 0, 0, 0, 1, (q) =>
      fetch(
        q,
        w.x - B.x + fx,
        w.y - B.c.y - 0.34 + Math.abs(Math.sin(t * (on ? 7 : 1.2))) * (on ? 0.07 : 0.012),
        0.34,
        0.52,
        on && s > 3.4 && s < 7.6 ? 0.45 : 0.75 + 0.2 * Math.sin(t * 0.5),
        t,
        on && ((s > 3.4 && s < 4.6) || (s > 6.6 && s < 7.6)) ? 1 : 0,
      ),
    );
    // dinner is served
    const eat = on ? smooth(7.6, 8.4, s) * (1 - smooth(18, 19, s)) : 0;
    if (eat > 0.01)
      for (let i = 0; i < 3; i++)
        y.at(w.x - B.x - 1.35 + i * 0.8, oy - 0.36, 0.34, 0, eat, (q) => {
          q.box(0, 0, 0, 0.56, 0.2, 0.26, '#ffffff');
          if (i === 1) {
            q.cyl(0, 0.2, 0, 0.3, 0.12, null, '#f7c9d2')
              .cyl(0, 0.32, 0, 0.2, 0.1, null, '#fff6e8')
              .cyl(0, 0.42, 0, 0.1, 0.08, null, '#f7c9d2')
              .ball(0, 0.49, 0, 0.05, '#d9302a');
          } else
            for (let j = 0; j < 4; j++)
              q.ball(
                -0.2 + j * 0.13,
                0.2,
                0.02,
                0.11,
                ['#e8a23a', '#d9482b', '#7fae3a', '#f0d8a0'][(j + i) % 4],
              );
          q.cone(-0.24, 0.2, -0.06, 0.05, 0.16, '#4a7a4a');
        });
  }
}
