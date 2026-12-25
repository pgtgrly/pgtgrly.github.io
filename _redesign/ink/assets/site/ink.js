// The sheets, one after another: what is written and painted on each, how the scroll washes one into the next, and what a hand can do to them.
import { Water } from './water.js';
import { Sheet, letters, span, SUMI, INDIGO, VERM, GOLD, PINE, ink, clamp, mix, TAU } from './paint.js';
import * as P from './pictures.js';
import { rng } from './brush.js';
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  smooth = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
// What the bomb can do to the ink. Every blast moves on to the next, and the whole site is written in it from then on
const MOODS = [
  { ink: '#17161b', acc: '#b52c12', night: '#1c3277', sea: '#1f3a86', sun: VERM, tint: [1, 1, 1], fall: 1 },
  {
    ink: '#2b1322',
    acc: '#a5490a',
    night: '#6d1a35',
    sea: '#8c2440',
    sun: GOLD,
    tint: [1, 0.985, 0.97],
    fall: -1,
  },
  {
    ink: '#10291f',
    acc: '#b2390e',
    night: '#0d4b43',
    sea: '#13665a',
    sun: ink('#e8842a'),
    tint: [0.985, 1, 0.975],
    fall: 1.6,
  },
  {
    ink: '#33200f',
    acc: '#a02a14',
    night: '#57300f',
    sea: '#7a4718',
    sun: ink('#c23a1a'),
    tint: [1, 0.98, 0.93],
    fall: 0.35,
  },
  {
    ink: '#1e1440',
    acc: '#8a4a00',
    night: '#38217a',
    sea: '#46309a',
    sun: ink('#e59a1f'),
    tint: [0.99, 0.985, 1],
    fall: -1.4,
  },
].map((m) => ({ ...m, INK: ink(m.ink), ACC: ink(m.acc), NIGHT: ink(m.night), SEA: ink(m.sea) }));
const INKS = [SUMI, INDIGO, VERM, GOLD, PINE],
  TURNS = { CAT: ['CAT', 'ACT'], CATER: ['CATER', 'TRACE', 'REACT', 'CRATE', 'CARET'] };

export async function start(fonts) {
  const cv = $('.water'),
    band = cv.hasAttribute('data-band'),
    pinned = q.has('u') || q.has('still'),
    still = q.has('still') || calm.matches;
  let level = 0;
  const CAPS = [2.6e6, 1.7e6, 1.0e6, 0.62e6, 0.36e6],
    w = new Water(cv, {});
  w.setQuick(q.has('quick'));
  let W = 0,
    H = 0,
    VH = 0,
    tall = false,
    mood = 0,
    blasts = 0,
    time = 0,
    pos = 0,
    want = 0,
    rest = 0,
    flight = null,
    slots = { A: null, B: null },
    born = performance.now(),
    wrote = still || pinned || band ? 99 : 0,
    words = { mode: 'CAT', turn: 0, gold: 0, swap: 0, grow: 0, fishes: 0 },
    fuse = 0,
    pin = q.has('u') ? +q.get('u') || 0 : null,
    dirty = 0;
  const cache = new Map(),
    live = { A: new Sheet(), B: new Sheet() },
    pt = { x: 0, y: 0, in: 0, down: 0 },
    wrap = [];
  const main = $('main'),
    secs = band ? [] : $$('main > section');
  if (!band) {
    for (const s of [...secs, $('.top')]) {
      const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT),
        t = [];
      while (tw.nextNode()) if (tw.currentNode.data.trim()) t.push(tw.currentNode);
      if (s.className === 'top') continue;
      for (const n of t) {
        if (n.parentElement.closest('.vh')) continue;
        const top = n.parentElement.closest('h1');
        const e = document.createElement('span');
        e.className = top ? 'pr big1' : 'pr';
        n.replaceWith(e);
        e.append(n);
        wrap.push(e);
      }
    }
  }
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]);

  // ---- writing: find every word where the browser has set it, and write it there in ink
  const write = (sec, S, bareS, o = {}) => {
    const M = MOODS[mood],
      k = w.k,
      cvs = {},
      get = (b) =>
        (cvs[b] ||= (() => {
          const c = document.createElement('canvas');
          c.width = cv.width;
          c.height = cv.height;
          const g = c.getContext('2d');
          g.scale(k, k);
          return g;
        })()),
      r = document.createRange(),
      lines = new Map();
    let sd = 3;
    for (const e of $$('.pr:not(.big1)', sec)) {
      const box = e.parentElement,
        cs = getComputedStyle(box),
        size = parseFloat(cs.fontSize),
        bare = !!e.closest('.night'),
        br = e.closest('[data-brush]'),
        n = e.firstChild,
        t = n.data,
        col = box.closest('a, button') ? M.acc : M.ink;
      if (cs.display === 'none' || !e.getClientRects().length) continue;
      for (const m of t.matchAll(/\S+/g)) {
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect();
        if (!b.width) continue;
        const y = b.top + (b.height * 900) / 1220,
          a = box.closest('a, button');
        if (a) {
          const key = lines.get(a) || lines.set(a, []).get(a),
            l = key.find((l) => Math.abs(l.y - y) < size * 0.4);
          if (l) {
            l.x1 = b.right;
          } else key.push({ x0: b.left, x1: b.right, y, size, bare });
        }
        if (br) {
          const nat = span(m[0], size),
            track = (((b.width - nat) / m[0].length) * 100) / size,
            T = bare ? bareS : S;
          T.write(m[0], b.left, y, size, {
            c: a ? M.ACC : M.INK,
            weight: +br.dataset.brush,
            dry: o.dry ?? 0.5,
            con: 1.25,
            track,
            seed: sd++,
            wander: 0.8,
            slant: 0.04,
          });
        } else {
          const g = get(bare ? 'bare' : 'ink');
          g.fillStyle = bare ? '#fff' : col;
          g.font = `${cs.fontWeight} ${size}px Brush, "Iowan Old Style", Palatino, serif`;
          g.fillText(m[0], b.left, y);
          if (bare) {
            g.lineWidth = 0.7;
            g.strokeStyle = '#fff';
            g.strokeText(m[0], b.left, y);
          }
        }
      }
    }
    // a link has a line brushed under it; a button has a loop drawn round it
    for (const [a, ls] of lines) {
      const T = ls[0].bare ? bareS : S,
        c = ls[0].bare ? [9, 9, 9] : M.ACC;
      if (a.tagName === 'BUTTON') {
        const l = ls[0],
          x0 = l.x0 - l.size * 0.75,
          x1 = l.x1 + l.size * 0.75,
          cx = (x0 + x1) / 2,
          rx = (x1 - x0) / 2,
          cy = l.y - l.size * 0.27,
          ry = l.size * 1.02,
          p = [];
        for (let i = 0; i <= 18; i++) {
          const an = -2.5 + (i / 18) * 6.75,
            sq =
              1 /
              Math.pow(
                Math.pow(Math.abs(Math.cos(an)), 3.2) + Math.pow(Math.abs(Math.sin(an)), 3.2),
                1 / 3.2,
              );
          p.push([
            cx + Math.cos(an) * rx * sq * (1 + 0.02 * Math.sin(i)),
            cy + Math.sin(an) * ry * sq + Math.sin(an * 0.5 + 1) * ry * 0.1,
            0.35 + 0.6 * Math.abs(Math.sin(i * 0.35 + 0.6)),
          ]);
        }
        T.stroke(p, { w: l.size * 0.17, c: a.dataset.ink ? INKS[a.dataset.ink] : c, dry: 0.75, seed: sd++ });
      } else
        for (const l of ls) {
          const d = l.x1 - l.x0,
            y = l.y + l.size * 0.24;
          T.stroke(
            [
              [l.x0 - l.size * 0.1, y + 1, 0.3],
              [l.x0 + d * 0.3, y - l.size * 0.02, 0.7],
              [l.x0 + d * 0.75, y + l.size * 0.03, 0.5],
              [l.x1 + l.size * 0.12, y - l.size * 0.02, 0.1],
            ],
            { w: l.size * 0.13, c, dry: 0.9, seed: sd++ },
          );
        }
    }
    return [cvs.ink && [cvs.ink.canvas, 0], cvs.bare && [cvs.bare.canvas, 1]].filter(Boolean);
  };

  // ---- the sheets
  const at = (n, k) => {
    const b = $(n)?.getBoundingClientRect();
    return b && b.width
      ? b
      : { left: W * 0.1, right: W * 0.6, top: H * 0.2, bottom: H * 0.5, width: W * 0.5, height: H * 0.3 };
  };
  const SCENES = band
    ? [bandScene()]
    : [
        {
          spots: [
            [0.93, 0.8, 1],
            [0.1, 0.74, 0],
            [0.6, 0.93, 2],
            [0.95, 0.12, 1],
          ],
          build(M, S) {
            const sun = new Sheet(),
              nm = new Sheet(),
              s = tall ? Math.min(W / 3.42, H / 4.4) : Math.min(W / 3.62, H / 2.06),
              x = tall ? W * 0.05 : (W - s * 3.3) / 2 + s * 0.1,
              y = tall ? H * 0.425 : H * 0.485;
            P.sun(
              sun,
              tall ? W * 0.69 : x + s * 2.62,
              tall ? H * 0.255 : y - s * 0.42,
              tall ? W * 0.31 : s * 0.56,
              { c: M.sun, k: 0.68 },
            );
            const dry = [0.35, 0.45, 0.4, 0.5, 0.42, 0.4, 0.5, 0.42, 0.4, 0.6];
            letters(nm, 'Pranav', x, y, s, { c: M.INK, dry, pace: 0.085 });
            letters(
              nm,
              'Garg',
              tall ? W * 0.23 : x + s * 0.92,
              tall ? y + s * 1.18 : y + s * 0.9,
              s * (tall ? 1.05 : 0.98),
              { c: M.INK, dry: [0.5, 0.55, 0.42, 0.4, 0.45, 0.4], pace: 0.085 },
            );
            nm.isName = true;
            this.leak = [
              [x + s * 0.035, y + s * 0.11, 0, s * 0.026],
              [x + s * 2.8, y + s * 0.09, 2, s * 0.028],
              [tall ? W * 0.74 : x + s * 3.02, tall ? y + s * 1.52 : y + s * 1.18, 0, s * 0.02],
            ];
            return [sun, nm, S];
          },
          live(S, e) {
            const T = (e.t + 1.2) % 21,
              k = T / 13;
            if (k < 1) {
              const s = tall ? W * 0.3 : Math.min(W * 0.115, H * 0.19);
              P.crane(
                S,
                mix(-s * 1.1, W + s * 1.2, k),
                H * mix(tall ? 0.72 : 0.72, tall ? 0.12 : 0.13, Math.pow(k, 1.25)) +
                  Math.sin(k * 9) * H * 0.012,
                s,
                Math.sin(e.t * 3.1) * 0.75 + 0.15,
                { c: e.M.INK, red: e.M.sun },
              );
            }
          },
        },
        {
          spots: [
            [0.55, 0.9, 1],
            [0.86, 0.16, 2],
          ],
          build(M, S) {
            const a = new Sheet(),
              c = M.INK,
              y = tall ? 0.62 : 0.6;
            P.sun(
              a,
              W * (tall ? 0.74 : 0.8),
              H * (tall ? 0.5 : 0.27),
              Math.min(W, H) * (tall ? 0.13 : 0.11),
              { c: M.sun, k: 0.55 },
            );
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
        },
        {
          spots: [[0.42, 0.93, 1]],
          sky: 1,
          build(M, S, B) {
            const a = new Sheet(),
              y = H * (tall ? 0.485 : 0.545),
              top = [],
              ft = [],
              n = 60,
              R = rng(5);
            for (let i = 0; i <= n; i++) {
              const u = i / n;
              top.push([mix(-60, W + 60, u), -H * 0.3]);
              ft.push([
                mix(-60, W + 60, u),
                y +
                  H *
                    (0.03 * Math.sin(u * 5.2 + 1) + 0.016 * Math.sin(u * 13 + 2) + 0.005 * Math.sin(u * 41)),
              ]);
            }
            a.band(top, ft, { c: M.NIGHT, k: 0.84, soft: -0.05, scale: H * 0.3 });
            a.band(
              top.map((p, i) => [p[0], H * (0.1 + 0.05 * Math.sin(i * 0.21))]),
              ft,
              { c: M.NIGHT, k: 0.3, soft: 0.5, side: 0.8, scale: H * 0.2 },
            );
            a.stroke(
              ft.map((p, i) => [p[0], p[1] + H * 0.02 + 2 * Math.sin(i), 0.5 + 0.4 * Math.sin(i * 0.3)]),
              { w: H * 0.05, c: M.NIGHT, k: 0.16, soft: 0.8 },
            );
            for (let i = 0; i < 90; i++) {
              const z = 0.6 + R() * R() * 2.6;
              P.disc(a, R() * W, R() * y * 0.93, z, { soft: -0.1, resist: 1, k: 0.55 + 0.45 * R() });
            }
            return [a, S, B];
          },
          live(S, e) {
            studio(S, e);
          },
        },
        {
          spots: [
            [0.62, 0.12, 0],
            [0.46, 0.1, 1],
          ],
          build(M, S) {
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
        },
        {
          spots: [
            [0.8, 0.5, 1],
            [0.66, 0.9, 0],
          ],
          build(M, S) {
            const a = new Sheet();
            for (const [x, y, r, t] of tall
              ? [
                  [0.9, 0.7, 0.11, 2.2],
                  [0.72, 0.76, 0.07, 0.4],
                  [0.1, 0.955, 0.12, 5.4],
                  [0.95, 0.955, 0.08, 3.4],
                ]
              : [
                  [0.93, 0.2, 0.085, 2.4],
                  [0.845, 0.115, 0.05, 0.4],
                  [0.965, 0.37, 0.045, 3.4],
                  [0.6, 0.955, 0.075, 5.4],
                  [0.52, 0.9, 0.04, 4.2],
                  [0.055, 0.93, 0.05, 5.9],
                ])
              P.pad(a, W * x, H * y, Math.max(W, H) * r * (tall ? 0.62 : 1), t, { k: 0.46 });
            if (!tall) lotus(a, W * 0.915, H * 0.185, H * 0.062, M);
            else lotus(a, W * 0.87, H * 0.69, W * 0.075, M);
            return [a, S];
          },
          live(S, e) {
            pond(S, e);
          },
        },
        {
          spots: [
            [0.9, 0.86, 1],
            [0.47, 0.93, 0],
          ],
          build(M, S) {
            const a = new Sheet();
            if (tall) P.enso(a, W * 0.5, H * 0.285, W * 0.42, W * 0.085, { c: M.INK, dry: 0.16 });
            else {
              const r = Math.min(H * 0.375, W * 0.235);
              P.enso(a, W * 0.265, H * 0.5, r, r * 0.225, { c: M.INK, dry: 0.2 });
            }
            return [a, S];
          },
          live(S, e) {
            const s =
                Math.sin(e.t * 0.7) * 0.8 + Math.sin(e.t * 1.9) * 0.25 + clamp((pt.vx || 0) * 0.004, -2, 2),
              c = e.M.INK;
            if (tall) {
              P.bamboo(S, W * 0.95, H * 1.02, H * 0.44, 15, {
                c,
                sway: s * 0.7,
                seed: 2,
                lean: -0.03,
                k: 0.24,
              });
              P.sparrow(S, W * 0.7, H * 0.285 - W * 0.425, 34, {
                c,
                dir: -1,
                hop: Math.max(0, Math.sin(e.t * 1.3) - 0.92) * 14,
              });
              P.seal(S, W * 0.88, H * 0.93, 40, { c: e.M.sun, at: 0 });
            } else {
              P.bamboo(S, W * 0.895, H * 1.03, H * 0.94, H * 0.036, {
                c,
                sway: s * 0.5,
                seed: 6,
                lean: 0.02,
                k: 0.28,
                skip: [2, 3, 6],
              });
              P.bamboo(S, W * 0.965, H * 1.03, H * 0.9, H * 0.046, {
                c,
                sway: s,
                seed: 2,
                lean: -0.05,
                skip: [2, 3, 6],
              });
              const r = Math.min(H * 0.375, W * 0.235);
              P.sparrow(S, W * 0.265 + r * 0.5, H * 0.5 - r * 1.045, H * 0.085, {
                c,
                dir: Math.sin(e.t * 0.37) > -0.3 ? 1 : -1,
                hop: Math.max(0, Math.sin(e.t * 1.3) - 0.92) * 14,
              });
              P.seal(S, W * 0.592, H * 0.36, H * 0.075, { c: e.M.sun, at: 0 });
            }
          },
        },
      ];
  function lotus(S, x, y, s, M) {
    for (const [k, n, l] of [
      [0.28, 7, 1.1],
      [0.42, 5, 0.8],
    ])
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + ((i - (n - 1) / 2) * 2.5) / n,
          b = [x + Math.cos(a) * s * l, y + Math.sin(a) * s * l * 0.9];
        S.stroke(
          [
            [x, y, 0.3],
            [mix(x, b[0], 0.55), mix(y, b[1], 0.5), 1],
            [b[0], b[1], 0.05],
          ],
          { w: s * 0.46, soft: -0.1, resist: 1, k: 1 },
        );
        S.stroke(
          [
            [x, y, 0.3],
            [mix(x, b[0], 0.55), mix(y, b[1], 0.5), 1],
            [b[0], b[1], 0.05],
          ],
          { w: s * 0.44, c: ink('#e0526e'), k, soft: -0.3 },
        );
      }
    S.stroke(
      [
        [x - s * 0.1, y - s * 0.05, 1],
        [x + s * 0.1, y - s * 0.05, 1],
      ],
      { w: s * 0.2, c: GOLD, dry: 0 },
    );
  }

  // ---- the studio: a bomb in the night, and the word game on the snow under it
  // longer words are written smaller, so they never run into the picture below them
  const snug = () => {
    const s = tall ? Math.min(W * 0.165, 72) : 0;
    for (const [q, max] of [
      ['.night', H * (tall ? 0.5 : 0.56)],
      ['.snow', tall ? H * 0.775 - s * 0.66 : H * 0.985],
    ]) {
      const e = $(q);
      if (!e) continue;
      e.style.fontSize = '';
      const f = parseFloat(getComputedStyle(e).fontSize);
      for (let k = 1; k > 0.7 && e.getBoundingClientRect().bottom > max;)
        e.style.fontSize = f * (k -= 0.03) + 'px';
    }
  };
  const board = () => {
    const n = 5,
      s = tall ? Math.min(W * 0.165, 72) : Math.min(W * 0.071, H * 0.125),
      x = tall ? W * 0.5 - s * 2.0 : W * 0.5,
      y = tall ? H * 0.775 : H * 0.765;
    return {
      s,
      at: (i) => [x + i * s * 1.06, y + Math.sin(i * 2.1) * s * 0.05],
      n,
      bomb: tall ? [W * 0.78, H * 0.345, Math.min(W * 0.175, H * 0.085)] : [W * 0.775, H * 0.3, H * 0.208],
      cat: tall ? [W * 0.66, H * 0.955, H * 0.125] : [W * 0.905, H * 0.955, H * 0.265],
      fizz: tall ? [W * 0.3, H * 0.957, H * 0.085] : [W * 0.475, H * 0.975, H * 0.125],
    };
  };
  // a tile is three pulls of a flat brush on paper wiped clean, and a line round it
  const tile = (S, x, y, s, c, k, i, o) => {
    for (const [res, d] of [
      [1, 0.355],
      [0, 0.335],
    ])
      for (const v of [-0.235, 0, 0.235])
        S.stroke(
          [
            [x - s * d, y + s * v + (i % 2) * 1.5, 1],
            [x, y + s * v, 1],
            [x + s * d, y + s * v - (i % 2) * 1.5, 1],
          ],
          res
            ? { w: s * 0.4, soft: -0.05, resist: 1, k: 1, flat: 1, seed: i + v, ...o }
            : { w: s * 0.36, c: P.dim(c, k), flat: 1, dry: 0.25, seed: i + v * 9, ...o },
        );
  };
  function studio(S, e) {
    const b = board(),
      M = e.M,
      wd = TURNS[words.mode][Math.max(0, words.turn - (e.old ? 1 : 0)) % TURNS[words.mode].length],
      o = { at: 0, take: 0 },
      g = clamp(words.gold);
    P.bomb(S, ...b.bomb, { t: fuse > 0 ? fuse : 0, at: -9 });
    if (fuse > 0)
      for (let i = 0; i < 22; i++) {
        const r = rng(i * 13 + Math.floor(e.t * 22)),
          a = r() * TAU,
          l = b.bomb[2] * (0.1 + 0.34 * r()),
          X = b.bomb[0] + b.bomb[2] * 0.476,
          Y = b.bomb[1] - b.bomb[2] * 0.524;
        S.stroke(
          [
            [X + Math.cos(a) * l * 0.5, Y + Math.sin(a) * l * 0.5, 0.2],
            [X + Math.cos(a) * l, Y + Math.sin(a) * l, 1],
          ],
          { w: 1.5 + 4 * r(), soft: -0.05, resist: 1, k: 1, step: 2, ...o },
        );
      }
    for (let i = 0; i < 5; i++) {
      const [x, y0] = b.at(i),
        on = i < wd.length,
        gr = on ? (i < 3 ? 1 : smooth(0.0, 0.7, words.grow - (i - 3) * 0.35)) : 0,
        bob =
          Math.sin(e.t * 1.6 + i * 1.3) * b.s * 0.018 -
          Math.max(0, Math.sin(words.gold * 5 - i * 0.5)) *
            (words.gold > 0 && words.gold < 1 ? b.s * 0.22 : 0),
        y = y0 + bob;
      if (gr < 1)
        P.disc(S, x, y0, b.s * 0.4, {
          c: M.NIGHT,
          k: 0.05 + 0.02 * Math.sin(e.t * 2 + i),
          soft: 0.4,
          ...o,
          seed: i,
        });
      if (!gr) continue;
      const s = b.s * gr;
      P.disc(S, x + s * 0.05, y + s * 0.16, s * 0.47, { c: M.NIGHT, k: 0.13, soft: 0.7, ...o, seed: i });
      tile(
        S,
        x,
        y,
        s,
        words.mode === 'CATER' || g > 0.5 ? GOLD : ink('#8fd0ee'),
        words.mode === 'CATER' || g > 0.5 ? 0.6 : 0.8,
        i,
        o,
      );
      S.write(wd[i], x - span(wd[i], s * 0.72) * 0.5, y + s * 0.27, s * 0.72, {
        c: ink('#16244f', 1.1),
        dry: 0.2,
        weight: 1.15,
        seed: wd.charCodeAt(i),
        wander: 0.6,
        slant: 0,
        at: 0,
        pace: 0,
      });
    }
    const [cx, cy, cs] = b.cat,
      dx = pt.in ? pt.x - cx : Math.sin(e.t * 0.4) * 200 - 150,
      dy = pt.in ? pt.y - (cy - cs * 0.9) : 0,
      dl = Math.hypot(dx, dy) + 80,
      bl = e.still
        ? 0
        : smooth(0.97, 1, Math.sin(e.t * 0.9 + 1) * 0.5 + 0.5) * (Math.sin(e.t * 9) > -0.2 ? 1 : 0),
      happy = words.gold > 0.15;
    const sn = (x, y, w0) =>
      S.stroke(
        [
          [x - w0, y, 0.2],
          [x, y + 3, 1],
          [x + w0 * 1.2, y, 0.2],
        ],
        { w: w0 * 0.32, c: M.NIGHT, k: 0.16, soft: 0.7, ...o },
      );
    sn(cx + cs * 0.15, cy, cs * 0.55);
    P.cat(S, cx, cy, cs, {
      c: M.INK,
      tail: e.t * (happy ? 4 : 1.3),
      look: [dx / dl, dy / dl],
      blink: bl,
      happy,
      at: -9,
    });
    const [fx, fy, fs] = b.fizz,
      go = smooth(0, 1, words.fishes) * (1 - smooth(5.2, 6.4, words.fishes)),
      X = mix(fx, cx - cs * (tall ? 1.05 : 1.0), go),
      hop = Math.abs(Math.sin(e.t * (go > 0 && go < 1 ? 9 : 2.2))) * (go > 0 && go < 1 ? 1 : 0.15);
    sn(X, fy, fs * 0.4);
    P.fizz(S, X, fy - hop * fs * 0.1, fs, {
      hop,
      fish: words.fishes > 0 && words.fishes < 5.2,
      at: -9,
      dir: words.fishes > 5.2 ? -1 : 1,
    });
  }

  // ---- the pond: fish that turn from the hand and come to a drop of ink
  const fish = Array.from({ length: 6 }, (_, i) => {
    const r = rng(i * 17 + 5);
    return {
      x: 0.55 + 0.4 * r(),
      y: 0.2 + 0.7 * r(),
      a: r() * TAU,
      v: 0.05,
      k: [1, 0, 3, 2, 1, 0][i],
      z: 0.8 + 0.45 * r(),
      w: r() * 9,
      trail: null,
      r,
    };
  });
  let food = null;
  function pond(S, e) {
    const L = tall ? H * 0.155 : Math.min(W * 0.15, H * 0.235),
      home = tall ? [W * 0.5, H * 0.81, W * 0.4, H * 0.12] : [W * 0.755, H * 0.56, W * 0.19, H * 0.33],
      pack = Math.max(1, Math.round(e.dt / 0.035));
    fish.forEach((f, i) => {
      if (tall && i > 3) return;
      if (!f.trail || f.W !== W) {
        f.W = W;
        const a = (i / (tall ? 4 : 6)) * TAU;
        f.px = home[0] + Math.cos(a) * home[2] * 0.75;
        f.py = home[1] + Math.sin(a) * home[3] * 0.75;
        f.a = a + 1.9;
        f.trail = Array.from({ length: 26 }, (_, j) => [
          f.px - (Math.cos(f.a) * j * L * f.z) / 24,
          f.py - (Math.sin(f.a) * j * L * f.z) / 24,
        ]);
        f.v = 0;
      }
      const dt = e.dt / pack;
      for (let n = 0; n < pack; n++) {
        let tx = home[0] + Math.cos(e.t * 0.16 + i * 1.05) * home[2],
          ty = home[1] + Math.sin(e.t * 0.16 * (i % 2 ? 1.0 : 1.3) + i * 1.05) * home[3],
          sp = L * 0.34;
        if (food && food.t < 7) {
          tx = food.x + Math.cos(i * 1.3) * L * 0.3;
          ty = food.y + Math.sin(i * 1.3) * L * 0.3;
          sp = L * 0.8;
        }
        let turn = Math.atan2(ty - f.py, tx - f.px) - f.a;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        const d = pt.in && !food ? Math.hypot(pt.x - f.px, pt.y - f.py) : 1e9;
        if (d < L * 0.8) {
          let aw = Math.atan2(f.py - pt.y, f.px - pt.x) - f.a;
          aw = Math.atan2(Math.sin(aw), Math.cos(aw));
          turn = aw * 2.4;
          sp = L * 1.5;
        }
        f.v += (sp - f.v) * Math.min(1, dt * 2.2);
        f.a += clamp(turn, -1.5, 1.5) * dt * (0.7 + (f.v / L) * 0.9);
        f.w += dt * (3 + (f.v / L) * 11);
        const wa = f.a + Math.sin(f.w) * 0.2;
        f.px += Math.cos(wa) * f.v * dt;
        f.py += Math.sin(wa) * f.v * dt;
        const T = f.trail;
        T[0] = [f.px, f.py];
        const seg = (L * f.z) / 25;
        for (let j = 1; j < T.length; j++) {
          const a = T[j - 1],
            b = T[j],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          b[0] = a[0] + ((b[0] - a[0]) / l) * seg;
          b[1] = a[1] + ((b[1] - a[1]) / l) * seg;
        }
      }
      P.koi(
        S,
        f.trail.filter((_, j) => j % 3 === 0 || j === 25),
        L * f.z,
        { c: e.M.INK, red: i === 5 ? GOLD : e.M.sun, kind: f.k, wag: f.w - 2 },
      );
    });
    if (food && (food.t += e.dt) > 7) food = null;
  }

  // ---- the strip along the top of the other pages
  function bandScene() {
    const post = document.body.classList.contains('post'),
      lost = !!$('.lost, .page-404') || /404|not found/i.test(document.title);
    return {
      spots: [
        [0.3, 0.3, 1],
        [0.62, 0.35, 2],
        [0.82, 0.25, 0],
      ],
      build(M, S) {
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
        const c = e.M.INK;
        if (lost)
          P.cat(S, W * (W < 600 ? 0.7 : 0.72), H * 0.9, H * (W < 600 ? 0.42 : 0.56), {
            c,
            tail: e.t * 1.3,
            look: pt.in
              ? [clamp((pt.x - W * 0.72) / 200, -1, 1), clamp((pt.y - H * 0.4) / 200, -1, 1)]
              : [Math.sin(e.t * 0.5), 0],
            at: -9,
          });
        else if (post) {
          const s = Math.sin(e.t * 0.7) * 0.8 + Math.sin(e.t * 1.9) * 0.25;
          const up = W < 600 ? 0.47 : 1;
          P.bamboo(S, W * 0.93, H * 1.05, H * 1.3 * up, H * (W < 600 ? 0.05 : 0.06), {
            c,
            sway: s,
            seed: 2,
            lean: -0.05,
          });
          P.bamboo(S, W * 0.87, H * 1.05, H * 1.2 * up, H * 0.045, { c, sway: s * 0.5, seed: 6, k: 0.3 });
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

  // ---- keeping sheets ready
  const spec = (i, m = mood) => {
    const key = i + '/' + m;
    let s = cache.get(key);
    if (!s) {
      const M = MOODS[m],
        S = new Sheet(),
        B = new Sheet(),
        was = mood;
      mood = m;
      const sc = SCENES[i],
        tx = secs[i] ? write(secs[i], S, B, {}) : [];
      for (const p of B.parts) p.add = 2;
      const sheets = sc.build(M, S, B);
      mood = was;
      for (const h of sheets) h.T = 1e6;
      s = { i, m, key, sheets, words: tx, live: sc.live, name: sheets.find((h) => h.isName) };
      cache.set(key, s);
    }
    return s;
  };
  const put = (slot, s) => {
    if (slots[slot] === s) return;
    const other = slot === 'A' ? 'B' : 'A';
    if (slots[other] === s) {
      w.trade();
      [slots.A, slots.B] = [slots.B, slots.A];
      return;
    }
    w.layer(slot, s.sheets, 1e6, s.words);
    w[slot === 'A' ? 'liveA' : 'liveB'] = 0;
    slots[slot] = s;
  };
  const alive = (slot, dt) => {
    const s = slots[slot];
    if (!s?.live) return;
    const S = live[slot].clear();
    s.live(S, {
      t: time,
      dt,
      M: MOODS[s.m],
      old: flight?.blast && slot === 'A',
      still: still || (pinned && !q.has('u')),
    });
    S.T = 1e6;
    w.layer('L' + slot, [S], 1e6);
  };

  const N = SCENES.length,
    stops = () => secs.map((s, i) => (i === N - 1 ? root.scrollHeight - VH : s.offsetTop)),
    scrollU = () => {
      if (band) return 0;
      const y = scrollY,
        st = stopsNow;
      let i = 0;
      while (i < N - 2 && y >= st[i + 1]) i++;
      return clamp(i + (y - st[i]) / Math.max(1, st[i + 1] - st[i]), 0, N - 1);
    };
  let stopsNow = [0];
  const fit = () => {
    const cw = cv.clientWidth,
      ch = cv.clientHeight;
    if (!cw || !ch) return false;
    W = cw;
    H = ch;
    VH = innerHeight;
    tall = W / H < 0.95;
    root.classList.toggle('tall', tall);
    const k = Math.min(Math.min(devicePixelRatio || 1, 2.5), Math.sqrt(CAPS[pinned ? 0 : level] / (W * H)));
    w.setQuick(q.has('quick') || (!pinned && level > 1));
    w.size(W, H, k);
    root.classList.toggle('coarse', k < 0.85);
    slots = { A: null, B: null };
    cache.clear();
    if (!band) {
      snug();
      stopsNow = stops();
    }
    return true;
  };
  const here = (i) => {
    if (here.now === i) return;
    here.now = i;
    secs.forEach((s, j) => s.classList.toggle('here', j === i));
    root.classList.toggle('dark', !!SCENES[i]?.sky);
  };
  const theme = () => {
    const M = MOODS[mood];
    root.style.setProperty('--ink', M.ink);
    root.style.setProperty('--link', M.acc);
    w.tint = M.tint;
    w.fall = M.fall;
  };

  // ---- the bomb
  const say = (t) => {
    const e = $('.s-studio [role=status]');
    if (e) e.textContent = t;
  };
  const act = {
    bomb() {
      if (fuse || flight) return;
      fuse = 0.001;
      say('');
    },
    cat() {
      words.mode = 'CAT';
      words.gold = 0.001;
      words.grow = 0;
      words.fishes = 0;
      say('CAT taken.');
    },
    cater() {
      if (words.mode === 'CATER' && words.grow < 1.4) return;
      words.mode = 'CATER';
      words.turn = 0;
      words.grow = -0.55;
      words.gold = 0;
      words.fishes = 0;
      const b = board();
      for (const i of [3, 4]) {
        const [x, y] = b.at(i);
        setTimeout(
          () => {
            w.drop(x, y - b.s * 1.5, b.s * 0.16, GOLD, 0.9, 1.2);
            w.ring(x, y, 1);
          },
          (i - 3) * 350,
        );
      }
      setTimeout(
        () => {
          words.fishes = 0.001;
          words.gold = 0.2;
          say('CATER. Fizz brings the cat a fish.');
        },
        still ? 0 : 1500,
      );
      if (still) {
        words.grow = 2;
      }
    },
    fresh() {
      w.keep = 4;
      w.ring(W * 0.6, H * 0.5, 1.6);
      setTimeout(() => (w.keep = 0.02), 1500);
    },
    keep() {
      want2print = true;
      if (still) draw(0.03);
    },
  };
  let want2print = false,
    pen = null;
  const blow = () => {
    const b = board().bomb,
      from = spec(2, mood);
    mood = (mood + 1) % MOODS.length;
    blasts++;
    words.turn++;
    theme();
    const to = spec(2, mood);
    put('A', from);
    put('B', to);
    flight = { t: 0, d: 3.2, to: 2, blast: 1 };
    w.blast = [b[0] / W, 1 - b[1] / H, 1];
    w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
    w.tau = w.last = 0;
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        l = b[2] * (0.35 + 0.9 * Math.random());
      fall.push({
        x: b[0] + Math.cos(a) * l,
        y: b[1] + Math.sin(a) * l,
        r: b[2] * (0.05 + 0.13 * Math.random()),
        c: INKS[(i + blasts) % 5],
        t: -0.012 * i,
        dx: Math.cos(a),
        dy: Math.sin(a),
        v: b[2] * 9,
      });
    }
    w.ring(b[0], b[1], 1.6);
    say(
      ['The ink has changed colour.', 'The ink has changed colour, and it floats up now.'][
        +(MOODS[mood].fall < 0)
      ] +
        ' The letters say ' +
        TURNS[words.mode][words.turn % TURNS[words.mode].length] +
        '.',
    );
  };

  // ---- one moment
  // is there something to read here? a drop spreads and sinks, so it looks a little to the sides and some way down
  const onWords = (x, y) =>
    $$('.here :is(p, h2, h3, a, button)').some((e) => {
      const b = e.getBoundingClientRect();
      return b.width && x > b.left - 46 && x < b.right + 46 && y > b.top - 100 && y < b.bottom + 20;
    });
  const fall = [];
  let auto = 2.2,
    lastY = 0,
    idle = 9;
  const advance = (dt) => {
    time += dt;
    const y = scrollY;
    idle = Math.abs(y - lastY) > 0.5 ? 0 : idle + dt;
    lastY = y;
    want = pin ?? scrollU();
    if (pin === null && idle > 0.9) want = Math.round(want);
    if (still && pin === null) want = Math.round(want);
    if (fuse > 0) {
      fuse += dt;
      if (fuse > (still ? 0.05 : 1.5)) {
        fuse = 0;
        if (Math.round(pos) === 2 && Math.abs(pos - 2) < 0.05) blow();
      }
    }
    if (words.gold > 0) {
      words.gold += dt * (words.mode === 'CAT' ? 0.5 : 0.28);
      if (words.gold > 2) words.gold = 0;
    }
    if (words.mode === 'CATER') words.grow += dt;
    if (words.fishes > 0) {
      words.fishes += dt;
      if (words.fishes > 6.6) words.fishes = 0;
    }
    if (flight) {
      flight.t += dt;
      const k = still ? 1 : clamp(flight.t / flight.d);
      w.tau = flight.blast ? 1 - Math.pow(1 - k, 1.7) : k * k * (3 - 2 * k);
      if (k >= 1) {
        put('A', slots.B);
        pos = flight.to;
        flight = null;
        w.blast = [0, 0, 0];
        w.tau = w.last = 0;
      }
      here(flight ? (flight.blast || k > 0.55 ? flight.to : -1) : Math.round(pos));
      w.gain = flight?.blast ? 1 + 0.55 * Math.exp(-flight.t * 7) : 1;
    } else {
      if (Math.abs(want - pos) > 1.3 && pin === null) {
        const f = Math.round(pos),
          to = Math.round(want);
        put('A', spec(f));
        put('B', spec(to));
        w.tau = w.last = 0;
        flight = { t: 0, d: 1.9, to };
        w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
      } else if (pin !== null || still) pos = want;
      else pos += clamp((want - pos) * (1 - Math.exp(-dt * 5)), -0.85 * dt, 0.85 * dt);
      if (!flight) {
        if (Math.abs(want - pos) < 0.0015) pos = want;
        const i = Math.min(N - 1, Math.floor(pos + 1e-4)),
          f = clamp(pos - i);
        put('A', spec(i));
        const tau = clamp((f - 0.06) / 0.88);
        if (i !== advance.i) {
          advance.i = i;
          w.last = tau;
          if (tau <= 0) w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
        }
        if (tau > 0 && i < N - 1) put('B', spec(i + 1));
        w.tau = tau;
        here(tau < 0.1 ? i : tau > 0.93 ? i + 1 : -1);
      }
    }
    const settled = !flight && (w.tau <= 0 || w.tau >= 1);
    rest = settled ? rest + dt : 0;
    w.rinse = settled ? 3.2 * Math.max(0, 1 - rest / 2.4) : 0;
    if (w.keep !== 4) w.keep = settled && Math.round(pos) === 0 && !pt.used ? 0.1 : 0.02;
    // a drop falls now and then, on its own
    if (settled && !still && rest > 1) {
      auto -= dt;
      if (auto < 0) {
        auto = 5 + Math.random() * 5;
        const sc = SCENES[Math.round(pos)],
          [x, y, c] = sc.spots[Math.floor(Math.random() * sc.spots.length)],
          X = W * (x + (Math.random() - 0.5) * 0.06),
          Y = H * (y + (Math.random() - 0.5) * 0.05);
        if (!onWords(X, Y))
          fall.push({
            x: X,
            y: Y,
            r: Math.min(W, H) * (0.012 + 0.01 * Math.random()),
            c: [MOODS[mood].INK, MOODS[mood].SEA, MOODS[mood].sun][c],
            t: 0,
          });
      }
    }
    // wet letters run: a thread of ink lets go here and there, sinks and curls
    if (!still && !flight && w.tau <= 0.0 && rest > 0.4 && wrote > 1.8) {
      const L = SCENES[Math.round(pos)].leak;
      L?.forEach(([x, y, c, r], n) => {
        const g = Math.sin(time * 0.43 + n * 2.1) + 0.35 * Math.sin(time * 1.7 + n);
        if (g > 0.28)
          w.drop(
            x + Math.sin(time * 5.1 + n) * r * 0.5,
            y,
            r * (0.7 + 0.3 * Math.sin(time * 9)),
            [MOODS[mood].INK, MOODS[mood].SEA, MOODS[mood].sun][c],
            0.55,
            0.1,
          );
      });
    }
    for (const f of fall) {
      if (f.v) {
        if (f.t >= 0 && f.t < 0.16) {
          w.drop(f.x, f.y, f.r, f.c, 0.9, 0.4);
          w.poke(f.x, f.y, f.dx * f.v, f.dy * f.v, f.r * 2.2);
          f.x += f.dx * f.v * dt;
          f.y += f.dy * f.v * dt;
        }
      } else {
        if (f.t === 0) w.ring(f.x, f.y, 0.8);
        if (f.t < 0.22) w.drop(f.x + Math.sin(f.t * 40) * f.r * 0.3, f.y, f.r, f.c, 0.8, 0.8);
      }
      f.t += dt;
    }
    while (fall.length && fall[0].t > 0.22) fall.shift();
    if (pt.down) {
      pt.held += dt;
      if (!pt.moved && pt.held > 0.05) {
        drip(pt.x, pt.y, 0.5);
      }
    }
    if (wrote < 90) {
      wrote += dt;
      const s = spec(0);
      s.name.T = wrote * 1.25;
      if (slots.A === s) {
        w.layer('A', s.sheets, 1e6, s.words);
      }
      if (s.name.T > s.name.t + 0.1) {
        s.name.T = 1e6;
        wrote = 99;
        w.layer('A', s.sheets, 1e6, s.words);
      }
    }
  };
  const draw = (dt) => {
    alive('A', dt);
    if (w.tau > 0) alive('B', dt);
    {
      const h = clamp(dt, 0.001, 0.04);
      w.lag = Math.max(1, dt / h);
      w.step(h);
    }
    w.show();
    if (want2print) {
      want2print = false;
      cv.toBlob((b) => {
        if (!b) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'ink.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      });
    }
  };

  // ---- the hand
  const nightAt = (x, y) => !!SCENES[Math.round(pos)].sky && y < H * (tall ? 0.47 : 0.53);
  const drip = (x, y, k = 1) => {
    const c = INKS[pen ?? pt.c];
    if (nightAt(x, y)) {
      const S = new Sheet();
      P.disc(S, x, y, Math.min(W, H) * (0.012 + 0.02 * Math.min(1.5, pt.held)), {
        soft: 0.45,
        resist: 1,
        k: 0.75,
      });
      S.T = 1e6;
      w.mark(S, 1);
    } else w.drop(x, y, Math.min(W, H) * (0.011 + 0.01 * Math.min(1.2, pt.held)), c, 0.85, 0.9 * k);
  };
  if (!band) {
    addEventListener(
      'pointermove',
      (e) => {
        const x = e.clientX,
          y = e.clientY;
        if (e.pointerType === 'mouse' && !pt.down) {
          const d = Math.hypot(x - (pt.lx ?? x), y - (pt.ly ?? y));
          if (pt.lx === undefined || d > 90) {
            if (d > 90 && !still) w.ring(x, y, 0.35);
            pt.lx = x;
            pt.ly = y;
          }
          if (!still) w.poke(x, y, (x - pt.x) * 2.2, (y - pt.y) * 2.2, Math.min(W, H) * 0.05);
          pt.x = x;
          pt.y = y;
          pt.in = 1;
        }
      },
      { passive: true },
    );
    cv.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      Object.assign(pt, {
        used: 1,
        x: e.clientX,
        y: e.clientY,
        down: 1,
        held: 0,
        moved: 0,
        in: 1,
        path: [[e.clientX, e.clientY, 0.8]],
        len: 0,
        wd: 1,
        c: ((pt.c ?? -1) + 1) % 5,
        seed: Math.random() * 9,
      });
      w.ring(pt.x, pt.y, 1);
      drip(pt.x, pt.y);
      if (Math.round(pos) === 4) food = { x: pt.x, y: pt.y, t: 0 };
      if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId);
      wake();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pt.down) return;
      const ev = e.getCoalescedEvents?.() || [];
      for (const v of ev.length ? ev : [e]) {
        const x = v.clientX,
          y = v.clientY,
          a = pt.path[pt.path.length - 1],
          d = Math.hypot(x - a[0], y - a[1]);
        if (d < 3) continue;
        pt.moved = 1;
        const sp = d / Math.max(4, v.timeStamp - (pt.ts || v.timeStamp - 16));
        pt.ts = v.timeStamp;
        const pr =
          v.pointerType === 'pen' && v.pressure ? v.pressure * 1.2 : clamp(1.05 - sp * 0.28, 0.28, 1);
        pt.wd += (pr - pt.wd) * 0.35;
        pt.path.push([x, y, pt.wd]);
        pt.fast = sp;
      }
      if (pt.path.length > 3) ribbon();
      pt.x = e.clientX;
      pt.y = e.clientY;
      wake();
    });
    const ribbon = (end) => {
      const p = pt.path,
        S = new Sheet(),
        bw = Math.min(W, H) * (tall ? 0.085 : 0.062);
      if (p.length < 2) return;
      const dry = 0.1 + 0.22 * clamp((pt.fast || 0) * 0.4),
        bare = nightAt(p[0][0], p[0][1]),
        o = { w: bw, c: INKS[pen ?? pt.c], dry, seed: pt.seed, long: pt.len, open: !end, at: 0, take: 0 };
      S.stroke(p, o);
      if (bare) for (const q of S.parts) q.add = 2;
      w.mark(S, bare);
      if (!still && !bare)
        for (let i = 1; i < p.length; i += 2)
          if (Math.random() < 0.5 && pt.len < bw * 9)
            w.drop(p[i][0], p[i][1], bw * 0.16 * p[i][2], INKS[pen ?? pt.c], 0.35, 0.12);
      const keep = Math.max(0, p.length - 3);
      for (let i = 1; i <= keep; i++) pt.len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      pt.path = p.slice(keep);
      if (still) draw(0.03);
    };
    const up = () => {
      if (!pt.down) return;
      pt.down = 0;
      if (pt.moved && pt.path.length > 1) ribbon(true);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    document.addEventListener('pointerleave', () => (pt.in = 0));
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do], [data-ink]');
      if (!b) return;
      if (b.dataset.ink) {
        pen = +b.dataset.ink;
        const r = b.getBoundingClientRect();
        w.drop(r.left + r.width / 2, r.top - 14, 12, INKS[pen], 0.9, 1);
        w.ring(r.left + r.width / 2, r.top - 10, 0.8);
        $$('[data-ink]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      } else act[b.dataset.do]?.();
      wake();
    });
    const go = (i) => {
      scrollTo({ top: stopsNow[i], behavior: 'instant' });
    };
    document.addEventListener('focusin', (e) => {
      const i = secs.indexOf(e.target.closest('main > section'));
      if (i >= 0 && Math.round(pin ?? want) !== i && e.target.matches(':focus-visible')) go(i);
    });
    $('.skip').addEventListener('click', (e) => {
      e.preventDefault();
      main.focus({ preventScroll: true });
      go(1);
    });
  } else
    (cv.addEventListener('pointerdown', (e) => {
      const b = cv.getBoundingClientRect();
      Object.assign(pt, { held: 0, c: ((pt.c ?? -1) + 1) % 5 });
      fall.push({ x: e.clientX - b.left, y: e.clientY - b.top, r: H * 0.035, c: INKS[pt.c], t: 0 });
      wake();
    }),
      addEventListener(
        'pointermove',
        (e) => {
          const b = cv.getBoundingClientRect();
          pt.x = e.clientX - b.left;
          pt.y = e.clientY - b.top;
          pt.in = 1;
        },
        { passive: true },
      ));
  pt.c = -1;

  // ---- running
  let raf = 0,
    was = 0,
    slow = 0,
    quickly = 0,
    seen = true;
  const busy = () => !document.hidden && seen;
  const loop = (now) => {
    raf = 0;
    if (!busy()) return;
    const gap = Math.max(0, now - was);
    was = now;
    if (gap < 1500) {
      if (gap > 34) slow += gap > 400 ? 9 : gap > 90 ? 3 : 1;
      else slow = Math.max(0, slow - 0.35);
    }
    const dt = clamp(gap / 1000, 0.001, level > 1 ? 0.3 : 0.05);
    if (slow > 14 && level < CAPS.length - 1) {
      level = gap > 400 ? CAPS.length - 1 : level + 1;
      slow = -20;
      fit();
    }
    advance(dt);
    draw(dt);
    next();
  };
  const next = () => {
      if (!raf && busy() && !pinned && !(still && !dirty--)) raf = requestAnimationFrame(loop);
    },
    wake = () => {
      if (still) dirty = 14;
      next();
    };
  document.addEventListener('visibilitychange', () => {
    was = performance.now();
    next();
  });
  if (band)
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      was = performance.now();
      next();
    }).observe(cv);
  let rz = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => {
      const a = W,
        b = H;
      if (cv.clientWidth === a && Math.abs(cv.clientHeight - b) < 2) {
        VH = innerHeight;
        if (!band) stopsNow = stops();
        return;
      }
      if (fit()) {
        wrote = 99;
        advance(0.001);
        draw(0.001);
      }
    });
  }).observe(cv);
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 1;
    root.classList.remove('js', 'lit');
  });
  addEventListener('scroll', wake, { passive: true });
  if (!fit())
    await new Promise((r) => {
      const t = setInterval(() => {
        if (fit()) {
          clearInterval(t);
          r();
        }
      }, 200);
    });
  theme();
  root.classList.add('ready');
  const settle = (n, f = 0.033) => {
    for (let i = 0; i < n; i++) {
      advance(f);
      draw(f);
    }
  };
  const show = (u, warm = 20) => {
    const i = Math.floor(u),
      f = u - i;
    pin = i;
    advance.i = -1;
    advance(0.001);
    time = Math.max(time, 1.2);
    if (f > 0.02)
      for (let j = 1; j <= warm; j++) {
        pin = i + f * Math.min(1, j / (warm * 0.85));
        advance(0.04);
        alive('A', 0.04);
        if (w.tau > 0) alive('B', 0.04);
        w.step(0.04);
      }
    else
      for (let j = 0; j < Math.min(warm, 12); j++) {
        advance(0.05);
        w.step(0.04);
      }
    pin = u;
    draw(0.02);
    w.gl.finish();
  };
  if (pinned) {
    if (pin !== null) {
      stopsNow = stops();
      scrollTo(0, 0);
    }
    show(pin ?? scrollU(), +q.get('warm') || 24);
    if (q.has('still') && !q.has('u'))
      addEventListener(
        'scroll',
        () => {
          pin = Math.round(scrollU());
          advance(0.01);
          draw(0.01);
        },
        { passive: true },
      );
  } else {
    advance(0.016);
    draw(0.016);
    if (still) {
      dirty = 3;
    }
    was = performance.now();
    next();
  }
  window.world = {
    w,
    run: (n) => {
      for (let i = 0; i < n; i++) {
        advance(0.05);
        if (i < n - 1) w.step(0.04);
        else draw(0.04);
      }
      w.gl.finish();
    },
    act,
    get pos() {
      return pos;
    },
    get level() {
      return level;
    },
    get mood() {
      return mood;
    },
    set mood(m) {
      mood = m;
      theme();
      slots = { A: null, B: null };
    },
    words,
  };
  window.photograph = (u, warm = 24) => {
    show(u, warm);
    return [(live.A.n / 3) | 0, 60];
  };
  root.classList.add('lit');
  if (pinned) {
    await new Promise((r) => setTimeout(r, 60));
  }
  document.title += ' ready'.repeat(pinned || q.has('ready') ? 1 : 0);
}
