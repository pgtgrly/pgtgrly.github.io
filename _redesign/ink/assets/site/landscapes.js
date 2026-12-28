/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The landscapes: what is painted behind the words on each sheet, except for the studio's (studio.js) and the pond (pond.js).
// A sheet has `spots`, the places where a drop may fall by itself (across, down, which ink), `build`, which paints what stays,
// and `live`, which paints what moves, again for every moment.
import { Sheet, letters, mix } from './paint.js';
import * as P from './pictures.js';
import { rng } from './brush.js';
import { fetch, glance } from './crew.js';
import { $, page, pt } from './page.js';

// ---- the name in front of the sun, and a crane that crosses now and then
export const nameSheet = {
  spots: [
    [0.93, 0.8, 1],
    [0.1, 0.74, 0],
    [0.6, 0.93, 2],
    [0.95, 0.12, 1],
  ],
  build(M, S) {
    const { W, H, tall } = page;
    const sun = new Sheet(),
      nm = new Sheet(),
      s = tall ? Math.min(W / 3.91, H / 4.4) : Math.min(W / 3.82, H / 2.65),
      x = tall ? W * 0.086 : (W - s * 3.3) / 2 + s * 0.06,
      y = tall ? H * 0.425 : H * 0.472;
    P.sun(sun, tall ? W * 0.69 : x + s * 2.62, tall ? H * 0.255 : y - s * 0.42, tall ? W * 0.31 : s * 0.56, {
      c: M.sun,
      k: 0.68,
    });
    const dry = [0.35, 0.45, 0.4, 0.5, 0.42, 0.4, 0.5, 0.42, 0.4, 0.6];
    letters(nm, $('.n1').textContent, x, y, s, { c: M.INK, dry, pace: 0.085 });
    letters(
      nm,
      $('.n2').textContent,
      tall ? W * 0.205 : x + s * 0.92,
      tall ? y + s * 1.18 : y + s * 0.9,
      s * (tall ? 1.05 : 0.98),
      { c: M.INK, dry: [0.5, 0.55, 0.42, 0.4, 0.45, 0.4], pace: 0.085 },
    );
    this.baseline = y + s * (tall ? 1.72 : 1.4);
    this.leak = [
      [x + s * 0.035, y + s * 0.11, 0, s * 0.026],
      [x + s * 2.8, y + s * 0.09, 2, s * 0.028],
      [tall ? W * 0.74 : x + s * 3.02, tall ? y + s * 1.52 : y + s * 1.18, 0, s * 0.02],
    ];
    return [sun, nm, S];
  },
  live(S, e) {
    const { W, H, tall } = page;
    const T = (e.t + 1.2) % 21,
      k = T / 13;
    if (k < 1) {
      const air = Math.max(H * 0.05, H * 0.863 - this.baseline);
      const s = tall ? Math.min(W * 0.28, air * 0.42) : Math.min(W * 0.115, H * 0.19);
      const x = mix(-s * 1.1, W + s * 1.2, k);
      const y = tall
        ? this.baseline + air * (0.6 - 0.19 * k + 0.033 * Math.sin(k * 9))
        : H * (mix(0.72, 0.13, Math.pow(k, 1.25)) + 0.012 * Math.sin(k * 9));
      const depth = tall ? 1 : 0.06 + 0.94 * Math.exp(-Math.pow(Math.max(0, k - 0.13) * 7, 2));
      P.crane(S, x, y, s, Math.sin(e.t * 3.1) * 0.75 + 0.15, {
        c: P.dim(e.M.INK, depth),
        red: P.dim(e.M.sun, depth),
      });
    }
  },
};

// ---- hills, a pine and a boat, behind the words about him
export const bioSheet = {
  spots: [
    [0.55, 0.9, 1],
    [0.86, 0.16, 2],
  ],
  build(M, S) {
    const { W, H, tall } = page;
    const a = new Sheet(),
      c = M.INK,
      y = tall ? 0.62 : 0.6;
    P.sun(a, W * (tall ? 0.74 : 0.8), H * (tall ? 0.5 : 0.27), Math.min(W, H) * (tall ? 0.13 : 0.11), {
      c: M.sun,
      k: 0.55,
    });
    P.hills(a, -20, W + 20, H * (y + 0.1), H * 0.4, {
      c,
      k: 0.13,
      seed: 2,
      peaks: tall
        ? [[0.35, 0.8, 0.4]]
        : [
            [0.52, 0.85, 0.16],
            [0.78, 1, 0.19],
          ],
      ridge: 0,
    });
    P.hills(a, -20, W + 20, H * (y + 0.22), H * 0.34, {
      c,
      k: 0.28,
      seed: 5,
      peaks: tall
        ? [[0.8, 0.9, 0.4]]
        : [
            [0.9, 1, 0.18],
            [0.66, 0.55, 0.12],
          ],
    });
    P.hills(a, -20, W + 20, H * 1.02, H * 0.28, {
      c,
      k: 0.66,
      seed: 8,
      peaks: tall
        ? [[0.02, 1, 0.4]]
        : [
            [0.05, 1, 0.24],
            [1, 0.75, 0.16],
          ],
    });
    P.pine(a, W * (tall ? 0.16 : 0.1), H * (tall ? 0.87 : 0.84), H * (tall ? 0.2 : 0.26), {
      c,
      lean: 0.5,
      seed: 3,
    });
    if (!tall) P.pine(a, W * 0.965, H * 0.9, H * 0.19, { c, lean: -0.6, seed: 5 });
    P.boat(a, W * (tall ? 0.66 : 0.52), H * (tall ? 0.9 : 0.88), H * 0.035 + 8, { c });
    for (const [u, v, l] of [
      [0.42, 0.93, 0.16],
      [0.6, 0.955, 0.22],
      [0.5, 0.975, 0.14],
    ])
      a.stroke(
        [
          [W * (u - l / 2), H * v, 0.1],
          [W * u, H * (v + 0.002), 0.7],
          [W * (u + l / 2), H * v, 0.1],
        ],
        { w: H * 0.008, c: P.dim(c, 0.4), dry: 1 },
      );
    return [a, S];
  },
  live(S, e) {
    const { W, H, tall } = page;
    for (let i = 0; i < 9; i++) {
      const t = e.t * 0.035 + i * 0.027 + (i % 2) * 0.012,
        u = (t % 1.3) - 0.12;
      P.bird(
        S,
        W * u,
        H * (tall ? 0.44 : 0.47) -
          Math.sin(u * 2.6) * H * 0.13 +
          Math.abs(i - 4) * 9 +
          Math.sin(e.t + i * 2) * 3,
        H * 0.01 + 4 + (i % 3),
        0.5 + 0.5 * Math.sin(e.t * 6.5 + i * 1.9),
        { c: e.M.INK },
      );
    }
  },
};

// ---- a wave about to break, beside the talks
export const jobSheet = {
  spots: [
    [0.62, 0.12, 0],
    [0.46, 0.1, 1],
  ],
  build(M, S) {
    const { W, H, tall } = page;
    const a = new Sheet(),
      R = tall ? Math.min(W * 0.4, H * 0.185) : Math.min(W * 0.195, H * 0.345),
      x = tall ? W * 0.3 : W * 0.215,
      y = tall ? H * 0.785 : H * 0.4;
    const f = [W * (tall ? 0.8 : 0.435), y + R * (tall ? 1.24 : 1.26), R * (tall ? 0.34 : 0.3)];
    P.sun(a, tall ? W * 0.87 : W * 0.47, tall ? y - R * 0.62 : H * 0.37, R * 0.2, {
      c: M.sun,
      k: 0.55,
    });
    a.band(
      [
        [f[0] - f[2] * 1.6, f[1]],
        [f[0] - f[2] * 0.22, f[1] - f[2] * 0.95],
        [f[0] + f[2] * 0.18, f[1] - f[2] * 0.97],
        [f[0] + f[2] * 1.7, f[1]],
      ],
      [
        [f[0] - f[2] * 1.6, f[1] + 9],
        [f[0] - f[2] * 0.3, f[1] + 9],
        [f[0] + f[2] * 0.3, f[1] + 9],
        [f[0] + f[2] * 1.7, f[1] + 9],
      ],
      { c: M.SEA, k: 0.4, soft: -0.05, side: -0.8 },
    );
    P.breaker(a, x, y, R, { c: M.SEA, w1: W + 60 });
    P.boat(a, W * (tall ? 0.74 : 0.52), y + R * (tall ? 1.62 : 1.6), R * 0.17 + 6, { c: M.INK });
    return [a, S];
  },
  live(S, e) {
    const { W, H, tall } = page;
    const R = tall ? Math.min(W * 0.4, H * 0.185) : Math.min(W * 0.195, H * 0.345),
      x = tall ? W * 0.3 : W * 0.215,
      y = tall ? H * 0.785 : H * 0.4;
    for (let i = 0; i < 26; i++) {
      const r = rng(i * 7 + 3),
        v = r(),
        l = (e.t * (0.25 + 0.2 * v) + r()) % 1,
        X = x + R * (0.75 + 0.1 * r()) + R * (0.2 + 0.55 * r()) * l,
        Y = y - R * (0.72 - 0.5 * r()) - R * (0.5 * r()) * l + R * 1.1 * l * l;
      S.stroke(
        [
          [X, Y, 1],
          [X + 1, Y + 1 + l * 4, 0.7],
        ],
        {
          w: R * (0.01 + 0.022 * r()) * (1 - l * 0.5),
          c: e.M.SEA,
          dry: 0,
          step: 1,
          at: 0,
          take: 0,
          k: 1 - l * 0.6,
        },
      );
    }
    for (let i = 0; i < 4; i++) {
      const u = 0.1 + 0.05 * Math.sin(e.t * 0.4 + i),
        Y = y + R * (1.75 + i * 0.16);
      S.stroke(
        [
          [W * (0.42 + i * 0.13 + u * 0.3), Y, 0.1],
          [W * (0.5 + i * 0.13 + u * 0.3), Y + Math.sin(e.t + i) * 3, 0.8],
          [W * (0.6 + i * 0.12 + u * 0.3), Y, 0.1],
        ],
        { w: R * 0.03, c: e.M.SEA, dry: 0.9, at: 0, take: 0, k: 0.6 },
      );
    }
  },
};

// ---- one round stroke with the links inside it, bamboo, a sparrow and a seal
const upright = (W, H) => (page.split ? [H * 0.229, Math.min(H * 0.17, W * 0.349)] : [H * 0.285, W * 0.42]);
export const endSheet = {
  spots: [
    [0.9, 0.86, 1],
    [0.47, 0.93, 0],
  ],
  build(M, S) {
    const { W, H, tall } = page;
    const a = new Sheet();
    if (tall) {
      const [y, r] = upright(W, H);
      P.enso(a, W * 0.5, y, r, r * 0.202, { c: M.INK, dry: 0.16 });
    } else {
      const r = Math.min(H * 0.375, W * 0.235);
      P.enso(a, W * 0.265, H * 0.5, r, r * 0.225, { c: M.INK, dry: 0.2 });
    }
    return [a, S];
  },
  live(S, e) {
    const { W, H, tall } = page;
    const s = Math.sin(e.t * 0.7) * 0.8 + Math.sin(e.t * 1.9) * 0.25,
      c = e.M.INK;
    if (tall) {
      const [y, r] = upright(W, H);
      const stalk = page.split ? Math.min(H * 0.26, W * 0.34) : H * 0.44;
      P.bamboo(S, W * 0.95, H * 1.02, stalk, Math.min(stalk * 0.061, 15), {
        c,
        sway: s * 0.7,
        seed: 2,
        lean: -0.03,
        k: 0.24,
      });
      P.sparrow(S, W * 0.5 + r * 0.475, y - r * 1.012, Math.min(34, r * 0.29), {
        c,
        dir: -1,
        hop: Math.max(0, Math.sin(e.t * 1.3) - 0.92) * 14,
      });
      P.seal(S, W * 0.88, H * 0.93, 40, { c: e.M.sun, at: 0 });
    } else {
      const margin = page.split ? 0.071 : 0;
      P.bamboo(S, W * (0.895 + margin), H * 1.03, H * 0.94, H * 0.036, {
        c,
        sway: s * 0.5,
        seed: 6,
        lean: 0.02,
        k: 0.28,
        skip: page.split ? [2, 3, 4, 5, 6] : [2, 3, 6],
      });
      P.bamboo(S, W * (0.965 + margin * 0.65), H * 1.03, H * 0.9, H * 0.046, {
        c,
        sway: s,
        seed: 2,
        lean: -0.05,
        skip: page.split ? [2, 3, 4, 5, 6] : [2, 3, 6],
      });
      const r = Math.min(H * 0.375, W * 0.235);
      P.sparrow(S, W * 0.265 + r * 0.5, H * 0.5 - r * 1.045, H * 0.085, {
        c,
        dir: Math.sin(e.t * 0.37) > -0.3 ? 1 : -1,
        hop: Math.max(0, Math.sin(e.t * 1.3) - 0.92) * 14,
      });
      if (page.split) P.seal(S, W * 0.265 + r * 0.14, H * 0.5 + r * 0.43, r * 0.185, { c: e.M.sun, at: 0 });
      else P.seal(S, W * 0.592, H * 0.36, H * 0.075, { c: e.M.sun, at: 0 });
    }
  },
};

// ---- the strip along the top of the other pages
export function strip() {
  const post = document.body.classList.contains('post'),
    lost = !!$('.lost, .page-404') || /404|not found/i.test(document.title);
  return {
    spots: [
      [0.3, 0.3, 1],
      [0.62, 0.35, 2],
      [0.82, 0.25, 0],
    ],
    build(M, S) {
      const { W, H } = page;
      const a = new Sheet(),
        c = M.INK;
      if (lost) {
        W < 600
          ? P.dots(a, W * 0.7, H * 0.52, H * 0.17, 18, H * 0.02, { c })
          : P.dots(a, W * 0.72, H * 0.4, H * 0.3, 26, H * 0.03, { c });
      } else if (post) {
        P.sun(a, W * 0.8, H * 0.42, H * 0.17, { c: M.sun, k: 0.55 });
        P.hills(a, -20, W + 20, H * 0.92, H * 0.5, {
          c,
          k: 0.14,
          seed: 4,
          peaks: [[0.55, 0.8, 0.2]],
          ridge: 0,
        });
      } else {
        P.sun(a, W * 0.7, H * 0.36, H * 0.15, { c: M.sun, k: 0.6 });
        P.hills(a, -20, W + 20, H * 0.8, H * 0.62, {
          c,
          k: 0.15,
          seed: 2,
          peaks: [
            [0.4, 0.9, 0.14],
            [0.82, 1, 0.16],
          ],
          ridge: 0,
        });
        P.hills(a, -20, W + 20, H * 0.98, H * 0.52, {
          c,
          k: 0.32,
          seed: 5,
          peaks: [
            [0.62, 0.8, 0.12],
            [0.95, 1, 0.14],
          ],
        });
        if (W > 600) P.pine(a, W * 0.93, H * 0.86, H * 0.42, { c, lean: -0.6, seed: 5 });
      }
      return [a, S];
    },
    live(S, e) {
      const { W, H } = page;
      const c = e.M.INK;
      if (lost) {
        // Fetch has been over every drop and still can't say which way the page went
        const x = W * (W < 600 ? 0.72 : 0.74),
          y = H * 0.9;
        const how = { t: e.t, look: glance(pt, x, y - H * 0.4, e.t), dir: -1, shadow: c };
        fetch(S, x, y, H * (W < 600 ? 0.4 : 0.56), how);
      } else if (post) {
        const s = Math.sin(e.t * 0.7) * 0.8 + Math.sin(e.t * 1.9) * 0.25;
        // on a phone it stays below the links, on anything wider it stands beside them
        const up = W < 600 ? 0.47 : 1,
          x = W < 600 ? [W * 0.93, W * 0.87] : [W - 330, W - 330 - W * 0.055];
        P.bamboo(S, x[0], H * 1.05, H * 1.3 * up, H * (W < 600 ? 0.05 : 0.06), {
          c,
          sway: s,
          seed: 2,
          lean: -0.05,
        });
        P.bamboo(S, x[1], H * 1.05, H * 1.2 * up, H * 0.045, { c, sway: s * 0.5, seed: 6, k: 0.3 });
      } else
        for (let i = 0; i < 7; i++) {
          const u = ((e.t * 0.03 + i * 0.024) % 1.3) - 0.1;
          P.bird(
            S,
            W * u,
            H * 0.34 - Math.sin(u * 2.6) * H * 0.12 + Math.abs(i - 3) * 8,
            7 + (i % 3) * 2,
            0.5 + 0.5 * Math.sin(e.t * 6.5 + i * 1.9),
            { c },
          );
        }
    },
  };
}
