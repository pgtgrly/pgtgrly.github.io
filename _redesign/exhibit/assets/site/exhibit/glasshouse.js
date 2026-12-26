/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Iron and glass at dusk, and the moths that live there.
import { Mason, M } from './mason.js';
import { lin } from './halls.js';
import { TAU, rng, mix, clamp } from './clay.js';
import { picture } from './props.js';
import { Q, mat } from './players.js';
import { font } from '../faces.js';
import { floor_, bead, curve } from './trim.js';
import { DESK, desktop, laptop, floppy } from './desk.js';

export function iron() {
  const b = new Mason(),
    W = 6.4,
    C = 4.5,
    BAY = 3.6,
    N = 8,
    z0 = 4.6,
    L = z0 - BAY * N,
    ir = lin('#33424a'),
    hi = lin('#4c5f66'),
    wall = lin('#6d6a6c'),
    sk = [0.1, 0.19, 0.4],
    up = [0.055, 0.12, 0.3],
    low = [0.8, 0.36, 0.24];
  floor_(b, W, z0, L);
  const R = (a) => [Math.cos(a) * C, 7.3 + Math.pow(Math.sin(a), 0.86) * 4.3];
  for (let i = 0; i <= N; i++) {
    const z = z0 - BAY * i;
    for (const s of [-1, 1]) {
      b.put([C * s, 0, z])
        .as(M.iron, ir, 0.5)
        .lathe(
          [
            [0.27, 0],
            [0.27, 0.28],
            [0.19, 0.34],
            [0.15, 0.5],
            [0.125, 0.6],
            [0.115, 3.7],
            [0.14, 3.8],
            [0.13, 3.86],
            [0.2, 4.05],
            [0.27, 4.28],
            [0.22, 4.36],
          ],
          { seg: 14 },
        );
      b.lathe(
        [
          [0.17, 4.62],
          [0.1, 4.75],
          [0.09, 6.7],
          [0.12, 6.78],
          [0.22, 7.1],
          [0.2, 7.3],
        ],
        { seg: 12 },
      );
      // brackets: leaves of iron under the gallery
      for (const d of [-1, 1]) {
        b.tube(
          curve(
            [
              [0, 3.2, 0, 0.03],
              [0, 3.75, d * 0.35, 0.026],
              [0, 4.3, d * 1.25, 0.02],
            ],
            8,
          ),
          { seg: 5 },
        );
        const c = [];
        for (let k = 0; k <= 12; k++) {
          const a = (k / 12) * TAU;
          c.push([0, 3.98 + Math.sin(a) * 0.16, d * (0.36 + Math.cos(a) * 0.16), 0.013]);
        }
        b.tube(c, { seg: 5 });
      }
      b.tube(
        curve(
          [
            [0, 3.2, 0, 0.03],
            [-s * 0.5, 3.95, 0, 0.026],
            [-s * 0.9, 4.3, 0, 0.015],
          ],
          6,
        ),
        { seg: 5 },
      );
      b.put();
    }
    b.as(M.iron, hi, 0.5);
    const P = [],
      Q_ = [];
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI,
        [x, y] = R(a);
      P.push([x, y, z, 0.062]);
      const l = Math.hypot(x, y - 6);
      Q_.push([x - (x / l) * 0.42, y - ((y - 6) / l) * 0.42, z, 0.034]);
    }
    b.tube(P, { seg: 6 }).tube(Q_, { seg: 6 });
    for (let k = 0; k < 26; k++)
      b.tube(
        [
          [...P[k].slice(0, 3), 0.015],
          [...Q_[k + (k % 2)].slice(0, 3), 0.015],
        ],
        { seg: 4 },
      ).tube(
        [
          [...P[k + 1].slice(0, 3), 0.015],
          [...Q_[k + (k % 2)].slice(0, 3), 0.015],
        ],
        { seg: 4 },
      );
  }
  for (let k = 0; k <= 26; k += 2) {
    const [x, y] = R((k / 26) * Math.PI);
    b.as(M.iron, hi, 0.5).tube(
      [
        [x, y + 0.05, z0, 0.03],
        [x, y + 0.05, L, 0.03],
      ],
      { seg: 5 },
    );
  }
  for (let j = 0; j < N * 4; j++)
    if (j % 4) {
      const p = [];
      for (let k = 0; k <= 26; k += 2) {
        const [x, y] = R((k / 26) * Math.PI);
        p.push([x, y + 0.05, z0 - (j * BAY) / 4, 0.017]);
      }
      b.tube(p, { seg: 4 });
    }
  {
    const id = [];
    for (let k = 0; k <= 26; k++) {
      const [x, y] = R((k / 26) * Math.PI),
        t = clamp((y - 7.3) / 4.3),
        c = sk.map((v, i) => mix(v * 1.35, up[i] * 1.6, t));
      id.push(
        [0, 0.5, 1].map((e) =>
          b.p.call(
            Object.assign(b, { m: M.dusk }),
            x * 1.02,
            y + 0.1,
            mix(z0, L, e),
            0,
            -1,
            0,
            x,
            e,
            1,
            c.map((v, i) => mix(v, low[i], e * 0.16)),
          ),
        ),
      );
    }
    for (let k = 0; k < 26; k++)
      for (let j = 0; j < 2; j++) b.quad(id[k][j], id[k][j + 1], id[k + 1][j + 1], id[k + 1][j]);
  }
  for (const s of [-1, 1]) {
    b.as(M.stone, lin('#7c7672'), 0.15).box(
      Math.min(C * s, W * s),
      4.36,
      L,
      Math.max(C * s, W * s),
      4.62,
      z0,
    );
    b.as(M.iron, ir, 0.5).box(C * s - 0.1, 4.34, L, C * s + 0.1, 4.66, z0);
    b.box(C * s - 0.03, 5.6, L, C * s + 0.03, 5.66, z0);
    b.box(C * s - 0.1, 7.28, L, C * s + 0.1, 7.46, z0);
    for (let z = z0; z > L; z -= 0.22)
      b.box(C * s - 0.012, 4.66, z - 0.012, C * s + 0.012, 5.6, z + 0.012, 'td');
    for (let z = z0 - 0.45; z > L; z -= 0.9) {
      const c = [];
      for (let k = 0; k <= 12; k++) {
        const a = (k / 12) * TAU;
        c.push([C * s, 5.13 + Math.sin(a) * 0.3, z + Math.cos(a) * 0.3, 0.014]);
      }
      b.tube(c, { seg: 4 });
    }
    for (let i = 0; i < N; i++)
      for (const [y, H, r, f, sp] of [
        [0, 4.36, 1.12, 1.0, 2.7],
        [4.62, 7.6, 0.95, 5.6, 6.4],
      ]) {
        b.put([W * s, 0, z0 - BAY * (i + 0.5)], s < 0 ? Math.PI / 2 : -Math.PI / 2)
          .as(M.stone, wall, 0.1)
          .arch(-BAY / 2, BAY / 2, y, H, 0, r, f, sp, 0.5);
        b.as(M.dusk, s < 0 ? [0.13, 0.24, 0.46] : [0.045, 0.08, 0.17], 0).face(
          [
            [-1.3, f - 0.1, -0.45],
            [1.3, f - 0.1, -0.45],
            [1.3, H, -0.45],
            [-1.3, H, -0.45],
          ],
          { n: [0, 0, 1] },
        );
        b.as(M.iron, ir, 0.4);
        for (const x of [-r / 3, r / 3]) b.box(x - 0.02, f, -0.4, x + 0.02, sp + r, -0.34);
        b.box(-r, sp - 0.02, -0.4, r, sp + 0.02, -0.34).box(
          -r,
          (f + sp) / 2 - 0.02,
          -0.4,
          r,
          (f + sp) / 2 + 0.02,
          -0.34,
        );
        if (y === 0) {
          b.as(M.wood, lin('#4a2f1d'), 0.4).box(-1.2, 0, 0.1, 1.2, 0.8, 0.8);
          b.as(M.lamp, [0.75, 0.48, 0.22], 0).box(-1.1, 0.82, 0.15, 1.1, 1.5, 0.7, 'fb');
          b.as(M.gilt, lin('#7b5f33'), 0.6).box(-1.2, 1.5, 0.1, 1.2, 1.56, 0.8);
        }
      }
    b.put();
  }
  // the end wall is one great fan
  b.put([0, 0, L]).as(M.stone, wall, 0.12).arch(-W, W, 0, 13, 0, 3.7, 1.5, 6.4, 0.7);
  {
    const g = (y, c) => [b.p(-3.8, y, -0.6, 0, 0, 1, 0, 0, 1, c), b.p(3.8, y, -0.6, 0, 0, 1, 0, 0, 1, c)];
    b.as(M.dusk, sk, 0);
    const l = [
      g(1.4, [1.05, 0.42, 0.2]),
      g(4.2, [0.9, 0.44, 0.34]),
      g(6.6, [0.42, 0.36, 0.48]),
      g(10.4, [0.12, 0.2, 0.42]),
    ];
    for (let i = 0; i < 3; i++) b.quad(l[i][0], l[i][1], l[i + 1][1], l[i + 1][0]);
  }
  b.as(M.iron, lin('#1c2529'), 0.4);
  for (const x of [-2.6, -1.5, -0.5, 0.5, 1.5, 2.6]) b.box(x - 0.045, 1.5, -0.5, x + 0.045, 6.4, -0.4);
  for (const y of [3.1, 4.7, 6.4]) b.box(-3.7, y - 0.06, -0.5, 3.7, y + 0.06, -0.4);
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    b.tube(
      [
        [Math.cos(a) * 0.9, 6.4 + Math.sin(a) * 0.9, -0.45, 0.045],
        [Math.cos(a) * 3.65, 6.4 + Math.sin(a) * 3.65, -0.45, 0.045],
      ],
      { seg: 4 },
    );
  }
  for (const r of [0.9, 2.3]) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI;
      p.push([Math.cos(a) * r, 6.4 + Math.sin(a) * r, -0.45, 0.045]);
    }
    b.tube(p, { seg: 4 });
  }
  b.put();
  desktop(b);
  laptop(b, [-1.4, 6.3, -13], 0.7, 1.25);
  floppy(b, [2.1, 6.6, -14.5], -0.5);
  laptop(b, [1.0, 7.3, -20], -0.4, 1.1);
  for (const [x, z] of [
    [-2.2, -11],
    [2.3, -15.5],
    [-2.4, -18],
  ]) {
    b.put([x, 0, z])
      .as(M.iron, ir, 0.5)
      .lathe(
        [
          [0.2, 0],
          [0.07, 0.16],
          [0.05, 2.5],
          [0.09, 2.56],
          [0.02, 2.62],
        ],
        { seg: 10 },
      );
    b.as(M.lamp, [1.25, 0.78, 0.4], 0).lathe(
      [
        [0.03, 2.6],
        [0.15, 2.68],
        [0.18, 2.82],
        [0.12, 2.98],
        [0.02, 3.04],
      ],
      { seg: 12 },
    );
    b.put();
  }
  const face = Object.assign(
      [0, 0, 0],
      (() => {
        const c = Math.cos(DESK.turn),
          s = Math.sin(DESK.turn),
          p = [0.02, 4.16, 2.02];
        return [DESK.at[0] + p[0] * c + p[2] * s, p[1], DESK.at[2] - p[0] * s + p[2] * c];
      })(),
    ),
    cur = new Mason();
  cur.as(M.lamp, [0.1, 0.62, 0.24], 0).box(-0.07, -0.1, 0, 0.07, 0.08, 0.01);
  const pr = new Mason();
  pr.as(M.lamp, [0.1, 0.62, 0.24], 0).tube(
    [
      [-0.06, 0.085, 0, 0.017],
      [0.05, 0, 0, 0.017],
      [-0.06, -0.085, 0, 0.017],
    ],
    { seg: 6 },
  );
  const type = new Mason();
  type.as(M.lamp, [0.1, 0.62, 0.24], 0).box(0, -0.02, 0, 0.1, 0.03, 0.01);
  const on = (x, y, z) =>
    mat({
      t: [
        face[0] + x * Math.cos(-0.34) + z * Math.sin(-0.34),
        face[1] + y,
        face[2] - x * Math.sin(-0.34) + z * Math.cos(-0.34),
      ],
      q: Q.of([0, 1, 0], -0.34),
    });
  return {
    mesh: b.done(),
    kit: { cur: cur.done(), pr: pr.done(), type: type.done() },
    yaw: 0.1,
    at: [0.25, 0, 0],
    phone: [1.45, -0.95, 0],
    sun: [-0.5, 0.62, -0.42],
    see: [[0, 3, -10], 16, 58],
    map: 2048,
    focus: [2.6, 0.004],
    near: {
      sun: [0.75, 1.15, 2.0],
      lamp: [1.3, 1.1, 0.86],
      sky: [0.05, 0.1, 0.21],
      up: [0.03, 0.052, 0.1],
      down: [0.05, 0.034, 0.03],
    },
    light: {
      uSunC: [0.7, 1.05, 1.9],
      uUp: [0.06, 0.098, 0.185],
      uDown: [0.052, 0.044, 0.052],
      uSkyC: [0.07, 0.13, 0.26],
      uWin: [-6, 7.5, 0, 1],
      uFogC: [0.052, 0.066, 0.115],
      uFog: [0.03, 1.2, 0.012, 0],
    },
    points: (T) => [
      { p: [face[0] - 1.1, face[1] - 1.9, face[2] + 2.3], c: [9.5, 5.6, 2.7], r: 1.4 },
      { p: [3.4, 1.1, -4.7], c: [7.5, 4.2, 2.0], r: 1.2 },
      { p: [face[0] - 0.15, face[1] + 0.1, face[2] + 1.0], c: [0.03, 0.3, 0.1], r: 0.2 },
      { p: [-2.2, 2.9, -10.6], c: [7, 4, 1.8], r: 0.8 },
    ],
    // it has been waiting for somebody to type something. When nobody is looking it types by itself
    movers: (T, c) => {
      const n = c.idle > 6 ? Math.floor((T * 2.4) % 9) : 0,
        o = [{ k: 'pr', m: on(-0.42, 0.22, 0.505) }];
      for (let i = 0; i < n; i++)
        if (i !== 3) o.push({ k: 'type', m: on(-0.3 + i * 0.105, 0.2, 0.51 - i * 0.001) });
      if (T % 1.1 < 0.62 || c.fixed) o.push({ k: 'cur', m: on(-0.25 + n * 0.105, 0.22, 0.512) });
      return o;
    },
    folk: (T) =>
      walk(T, [
        [0.3, -9, -9.2, -3.2, 1.5, 0.02],
        [1.2, -16, -16.4, 3.6, -3.4, 0.016],
        [0.6, -12, -20, -3.4, -2.6, 0.03],
        [0.1, -13, -13, -5.3, -5.1, 0.02, 4.62],
        [1.4, -8, -17, 5.3, 5.3, 0.022, 4.62],
        [0.8, -21, -22, -2, 2.4, 0.02],
      ]),
  };
}
export const walk = (T, P) =>
  P.map(([a, z0, z1, x0, x1, v, y = 0], k) => {
    const c = (((T * v + a) % 2) + 2) % 2,
      t = c > 1 ? 2 - c : c,
      d = c > 1 ? -1 : 1;
    return {
      p: [mix(x0, x1, t), y, mix(z0, z1, t)],
      a: Math.atan2((x1 - x0) * d, (z1 - z0) * d),
      k,
      s: 1 + (k % 3) * 0.16,
    };
  });

// ---- the green room: paper moths, pinned
const WINGS = [
  { c: ['#f1e4c4', '#d9b97f'], ink: '#2a2320', fore: 1.0, hind: 0.72, tip: 0.3, spot: '*', tail: 0 },
  { c: ['#cfdcea', '#7f9fc4'], ink: '#16305c', fore: 0.84, hind: 0.92, tip: 0.1, spot: 'o', tail: 0.5 },
  { c: ['#f2cfc0', '#d8846a'], ink: '#6b1f18', fore: 1.05, hind: 0.6, tip: 0.5, spot: '?', tail: 0 },
  { c: ['#dfe6c6', '#9fb06e'], ink: '#2e3a1a', fore: 0.9, hind: 0.8, tip: 0.2, spot: '&', tail: 0.25 },
  { c: ['#dcb98a', '#a8743f'], ink: '#2b160a', fore: 0.95, hind: 0.74, tip: 0.36, spot: ';', tail: 0 },
];
const edge = (w, hind) => {
  const a0 = hind ? -88 : -6,
    a1 = hind ? 10 : 80,
    n = 22,
    o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = (mix(a0, a1, t) * Math.PI) / 180,
      peak = hind ? mix(0.45, 0.25, w.tail) : mix(0.45, 0.62, w.tip),
      s = t < peak ? (t / peak) * 0.5 : 0.5 + ((t - peak) / (1 - peak)) * 0.5,
      r =
        (hind ? w.hind * 0.78 : w.fore) *
        Math.pow(Math.max(0.02, Math.sin(s * Math.PI)), hind ? 0.4 : 0.46) *
        (1 + (hind ? 0.035 : 0.015) * Math.sin(t * 46)) *
        (1 +
          (hind
            ? w.tail * 0.5 * Math.exp(-Math.pow((t - 0.2) / 0.07, 2))
            : w.tip * 0.22 * Math.exp(-Math.pow((t - 0.64) / 0.12, 2))));
    o.push([Math.cos(a) * r + 0.03, Math.sin(a) * r + (hind ? -0.06 : 0.05)]);
  }
  return o;
};
export const mothPaint = () =>
  picture(1536, 1024, (c, W, H) => {
    WINGS.forEach((w, i) => {
      const S = 512,
        r = rng(i * 7 + 3);
      c.save();
      c.translate((i % 3) * S + S / 2, ((i / 3) | 0) * S + S * 0.46);
      c.scale(S * 0.44, -S * 0.44);
      for (const s of [-1, 1])
        for (const hind of [1, 0]) {
          const P = edge(w, hind);
          c.save();
          c.scale(s, 1);
          c.beginPath();
          c.moveTo(0, 0);
          for (const p of P) c.lineTo(...p);
          c.closePath();
          c.lineWidth = 0.06;
          c.strokeStyle = w.c[1];
          c.stroke();
          c.clip();
          const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 1.05);
          g.addColorStop(0, w.c[1]);
          g.addColorStop(0.3, w.c[0]);
          g.addColorStop(0.78, w.c[0]);
          g.addColorStop(1, w.c[1]);
          c.fillStyle = g;
          c.fillRect(-1.3, -1.3, 2.6, 2.6);
          // lines of writing instead of veins
          const a = ((hind ? -40 : 34) * Math.PI) / 180;
          c.rotate(a);
          c.strokeStyle = w.ink;
          c.lineCap = 'round';
          for (let k = -11; k <= 11; k++) {
            let x = 0.16 + r() * 0.05;
            const y = k * 0.055;
            if (Math.abs(k) % 6 === 5) continue;
            while (x < 1.2) {
              const l = 0.03 + r() * 0.09;
              c.globalAlpha = 0.82;
              c.lineWidth = 0.013;
              c.beginPath();
              c.moveTo(x, y * (0.45 + x * 0.75));
              for (let q = 1; q <= 5; q++)
                c.lineTo(
                  x + (l * q) / 5,
                  (y + (q % 2 ? 0.01 : -0.008) * (0.5 + r())) * (0.45 + (x + (l * q) / 5) * 0.75),
                );
              c.stroke();
              x += l + 0.022;
              if (r() < 0.07) break;
            }
          }
          c.globalAlpha = 1;
          // an eye to frighten critics
          const R = hind ? 0.14 : 0.115,
            X = hind ? 0.42 : 0.6;
          c.fillStyle = w.c[1];
          c.beginPath();
          c.arc(X, 0, R * 1.35, 0, 7);
          c.fill();
          c.fillStyle = w.ink;
          c.beginPath();
          c.arc(X, 0, R * 1.1, 0, 7);
          c.fill();
          c.fillStyle = w.c[0];
          c.beginPath();
          c.arc(X, 0, R * 0.86, 0, 7);
          c.fill();
          c.save();
          c.translate(X, 0);
          c.rotate(-a);
          c.scale(s / 100, -1 / 100);
          c.fillStyle = w.ink;
          c.font = font(R * 150, 700);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(w.spot, 0, w.spot === '*' ? R * 34 : 0);
          c.restore();
          c.restore();
        }
      c.restore();
    });
  });
const uvOf = (i, x, y) => [((i % 3) + 0.5 + x * 0.44) / 3, 1 - (((i / 3) | 0) + 0.46 - y * 0.44) / 2];
export function wing(b, i, s, size, lift, on = [0, 0, 0]) {
  b.as(M.print, [1, 1, 1], 0.12);
  for (const hind of [1, 0]) {
    const P = edge(WINGS[i], hind),
      id = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      id.push(
        P.map((p) => {
          const x = p[0] * t,
            y = p[1] * t,
            d = Math.hypot(x, y);
          return b.p(
            on[0] + s * x * size,
            on[1] + y * size,
            on[2] + (hind ? 0.006 : 0.014) + lift * d * d * size,
            -s * lift * d * 1.4,
            0,
            1,
            ...uvOf(i, s * x, y),
          );
        }),
      );
    }
    for (let k = 0; k < 5; k++)
      for (let j = 0; j + 1 < P.length; j++) b.quad(id[k][j], id[k][j + 1], id[k + 1][j + 1], id[k + 1][j]);
  }
}
export function nib(b, x, y, z, k) {
  b.as(M.gilt, lin('#c99a4a'), 0.9).tube(
    [
      [x, y + 0.2 * k, z, 0.012 * k],
      [x, y + 0.16 * k, z, 0.042 * k],
      [x, y, z, 0.046 * k],
      [x, y - 0.14 * k, z, 0.03 * k],
      [x, y - 0.3 * k, z, 0.003 * k],
    ],
    { seg: 9 },
  );
  b.as(M.iron, [0.02, 0.016, 0.014], 0.6);
  bead(b, x, y + 0.22 * k, z, 0.034 * k, 1);
  for (const s of [-1, 1])
    b.tube(
      curve(
        [
          [x, y + 0.24 * k, z, 0.006 * k],
          [x + s * 0.1 * k, y + 0.36 * k, z + 0.02, 0.005 * k],
          [x + s * 0.22 * k, y + 0.4 * k, z + 0.02, 0.007 * k],
        ],
        6,
      ),
      { seg: 4 },
    );
}
