/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// This side of the cloth: the people in the front rows, lit from behind, and the moths that come to the lamp.
import { TAU, clamp, rng } from '../kit/shape.js';
import { piece, smooth, circle } from '../hide.js';
import { once } from './store.js';
import { thing } from './things.js';

// lit from the far side: a warm line round the edge, and the rest is dark
const RIM = (H, shapes, soft = 1) => {
  const c = H.c;
  for (const [w, a] of [
    [17, 0.07],
    [10, 0.11],
    [5.6, 0.22],
    [2.6, 0.55],
  ])
    for (const P of shapes) {
      H.trace(P);
      c.lineWidth = w;
      c.strokeStyle = `rgba(236,122,40,${a * soft})`;
      c.stroke();
    }
  for (const P of shapes) {
    H.trace(P);
    c.fillStyle = '#0b0302';
    c.fill();
  }
};
const wisp = (H, P, a = 0.3, w = 1.8) => H.line(smooth(P, false), w, false, `rgba(226,120,44,${a})`);
const shoulders = (k, y) => {
    const H = [
      [25, -22],
      [31, -8],
      [56, 6],
      [98, 20],
      [120, 44],
      [131, 90],
      [136, 190],
    ];
    return smooth(
      [...H.map(([a, b]) => [a * k, y + b]), ...H.map(([a, b]) => [-a * k, y + b]).reverse()],
      true,
      5,
    );
  },
  neck = (w, a, b) => [
    [-w, a],
    [w, a],
    [w * 1.15, b],
    [-w * 1.15, b],
  ];
const H_ = {
  plain: (H) => {
    RIM(H, [
      shoulders(1, 0),
      neck(25, -40, 10),
      circle(-38, -58, 7, 14, 11),
      circle(38, -58, 7, 14, 11),
      circle(0, -64, 37, 36, 45),
    ]);
    wisp(
      H,
      [
        [-24, -34],
        [0, -28],
        [24, -34],
      ],
      0.22,
    );
  },
  bun: (H) => {
    RIM(H, [shoulders(0.9, -2), neck(21, -40, 10), circle(0, -64, 36, 36, 43), circle(0, -50, 23, 26, 21)]);
    wisp(
      H,
      [
        [0, -106],
        [-1, -86],
        [0, -72],
      ],
      0.3,
    );
    const c = H.c;
    for (let i = 0; i < 17; i++) {
      const a = 0.1 + (i / 16) * 2.95;
      c.fillStyle = `rgba(255,206,128,${0.42 + (i % 3) * 0.1})`;
      c.beginPath();
      c.arc(Math.cos(a) * 27, -47 + Math.sin(a) * 24, 4.4, 0, TAU);
      c.fill();
    }
    wisp(
      H,
      [
        [-100, 60],
        [-30, 44],
        [40, 100],
        [60, 150],
      ],
      0.35,
      2.4,
    );
  },
  turban: (H) => {
    RIM(H, [
      shoulders(1.06, 2),
      neck(26, -40, 10),
      circle(-38, -52, 7, 14, 11),
      circle(38, -52, 7, 14, 11),
      circle(0, -58, 36, 36, 42),
      smooth([
        [-50, -76],
        [-44, -108],
        [0, -124],
        [46, -106],
        [50, -76],
        [0, -62],
      ]),
      smooth([
        [18, -74],
        [34, -62],
        [38, 6],
        [26, 30],
        [14, 4],
        [10, -60],
      ]),
    ]);
    for (const k of [0, 1, 2])
      wisp(
        H,
        [
          [-46, -80 - k * 11],
          [0, -72 - k * 13],
          [46, -82 - k * 11],
        ],
        0.34,
      );
  },
  child: (H) => {
    RIM(H, [
      shoulders(0.72, 20),
      neck(17, -20, 30),
      circle(-31, -30, 7, 14, 9),
      circle(31, -30, 7, 14, 9),
      circle(0, -36, 31, 32, 35),
      smooth([
        [-20, -62],
        [-6, -84],
        [4, -70],
        [16, -80],
        [20, -60],
      ]),
    ]);
  },
  braids: (H) => {
    RIM(H, [shoulders(0.72, 18), neck(17, -20, 30), circle(0, -36, 31, 32, 35)]);
    wisp(
      H,
      [
        [0, -70],
        [0, -30],
        [0, -8],
      ],
      0.3,
    );
    for (const k of [-1, 1]) {
      const S = Array.from({ length: 6 }, (_, i) =>
        circle(k * (24 + i * 2.4), -10 + i * 15, 9 - i * 0.5, 14, 9),
      );
      RIM(H, S, 0.9);
      H.dye(circle(k * 37, 72, 8, 12, 6), 'rgba(220,60,24,.8)');
    }
  },
};
export function crowd(w, put) {
  const kinds = Object.keys(H_),
    pcs = Object.fromEntries(
      kinds.map((k) => [
        k,
        put(once('crowd' + k, () => piece([-150, -150, 150, 170], H_[k], { front: true, res: 0.8 }))),
      ]),
    ),
    r = rng(11),
    L = [],
    s = w.phone ? 0.56 : 0.74;
  let x = -w.hx - 0.3,
    last = '';
  while (x < w.hx + 0.5) {
    let k = kinds[Math.floor(r() * kinds.length)];
    if (k === last) k = kinds[(kinds.indexOf(k) + 2) % kinds.length];
    last = k;
    L.push({
      x,
      k,
      y: -4.36 - r() * 0.3,
      s: s * (0.9 + r() * 0.26),
      ph: r() * TAU,
      sp: 0.4 + r() * 0.5,
      j: 0,
      v: 0,
      a: 0,
      soft: 0.012 + r() * 0.022,
    });
    x += (1.5 + r() * 1.0) * s * 1.1;
  }
  const body =
      !w.phone &&
      put(
        once('drummer', () =>
          piece(
            [-230, -190, 230, 200],
            (H) => {
              RIM(
                H,
                [
                  smooth([
                    [-206, 96],
                    [-196, 58],
                    [-120, 44],
                    [0, 38],
                    [120, 44],
                    [196, 58],
                    [206, 96],
                    [196, 134],
                    [120, 150],
                    [0, 156],
                    [-120, 150],
                    [-196, 134],
                  ]),
                ],
                1.2,
              );
              for (let i = 0; i < 15; i++) {
                const a = -188 + i * 25;
                H.line(
                  [
                    [a, 62],
                    [a + 12, 136],
                    [a + 25, 62],
                  ],
                  2.4,
                  false,
                  'rgba(232,130,50,.4)',
                );
              }
              RIM(
                H,
                [
                  shoulders(0.92, -34),
                  neck(25, -90, -30),
                  circle(-38, -100, 7, 14, 11),
                  circle(38, -100, 7, 14, 11),
                  circle(0, -108, 37, 36, 44),
                  smooth([
                    [-50, -124],
                    [-46, -158],
                    [0, -174],
                    [48, -156],
                    [50, -124],
                    [0, -110],
                  ]),
                ],
                1.2,
              );
              for (const k of [0, 1, 2])
                wisp(
                  H,
                  [
                    [-46, -128 - k * 11],
                    [0, -120 - k * 14],
                    [46, -130 - k * 11],
                  ],
                  0.4,
                );
            },
            { front: true },
          ),
        ),
      ),
    arm =
      !w.phone &&
      put(
        once('drumarm', () =>
          piece(
            [-46, -30, 46, 150],
            (H) =>
              RIM(
                H,
                [
                  smooth([
                    [-24, -10],
                    [0, -22],
                    [24, -10],
                    [22, 40],
                    [15, 84],
                    [24, 112],
                    [16, 134],
                    [-14, 134],
                    [-24, 112],
                    [-15, 84],
                    [-22, 40],
                  ]),
                ],
                1.3,
              ),
            { front: true },
          ),
        ),
      );
  return {
    list: L,
    step(w, dt) {
      const q = w.quake;
      for (const h of L) {
        if (q > 0.9 && h.v === 0 && h.j === 0) h.v = 1.2 + 1.8 * ((h.ph * 7) % 1);
        h.v -= 9 * dt;
        h.j += h.v * dt;
        if (h.j <= 0) {
          h.j = 0;
          h.v = 0;
        }
        h.a +=
          (Math.sin(w.t * h.sp + h.ph) * 0.045 + clamp((w.lamp.x - h.x) * 0.012, -0.07, 0.07) - h.a) *
          Math.min(1, dt * 2);
      }
    },
    draw(g, w) {
      const glow = clamp(1.05 - w.lamp.out * 0.92 + w.flash * 0.8, 0.06, 2),
        one = [glow, glow, glow];
      if (body) {
        const X = w.side ? -w.hx + 1.45 : w.hx - 1.45,
          hit = w.hits,
          s = 0.0064,
          y = -4.12,
          m = (a, x, y, k = 1) => [
            Math.cos(a) * s * k,
            -Math.sin(a) * s * k,
            -Math.sin(a) * s,
            -Math.cos(a) * s,
            x,
            y,
          ];
        g.draw(body, m(Math.sin(w.t * 1.1) * 0.03, X, y), [0, 0, 0], 1, one, 0.016);
        for (const [i, k] of [
          [0, -1],
          [1, 1],
        ])
          g.draw(arm, m(k * (-0.62 - hit[i] * 0.34), X + k * 0.56, y + 0.02, 1), [0, 0, 0], 1, one, 0.02);
      }
      for (const h of L) {
        if (body && Math.abs(h.x - (w.side ? -w.hx + 1.45 : w.hx - 1.45)) < 1.0) continue;
        const near = clamp(1.25 - Math.abs(h.x - w.lamp.x) * 0.09, 0.35, 1.2) * glow,
          c = (Math.cos(h.a) * h.s) / 100,
          n = (Math.sin(h.a) * h.s) / 100;
        g.draw(pcs[h.k], [c, -n, -n, -c, h.x, h.y + h.j], [0, 0, 0], 1, [near, near, near], h.soft * 1.4);
      }
    },
  };
}
export function moths(w, put) {
  const p = put(thing('moth')),
    r = rng(21);
  return Array.from({ length: 3 }, (_, i) => ({
    a: r() * TAU,
    b: r() * TAU,
    s: 0.7 + r() * 0.9,
    x: 0,
    y: 0,
    d: 3,
    step(w, dt) {
      const k = this.s * (1 + w.flash);
      this.a += dt * k * 1.7;
      this.b += dt * k * 1.13;
      const R = 0.55 + 0.5 * Math.sin(this.b * 1.7) + i * 0.3;
      this.x = w.lamp.x + Math.cos(this.a) * R * 1.5;
      this.y = w.lamp.y + 0.3 + Math.sin(this.a * 1.31 + i) * R;
      this.d = w.lamp.D * (0.42 + 0.3 * Math.sin(this.b + i * 2));
    },
    draw(g) {
      const f = 0.35 + 0.65 * Math.abs(Math.sin(w.t * (17 + i * 3))),
        s = 0.0032,
        t = Math.sin(this.a * 2) * 0.8,
        c = Math.cos(t) * s,
        n = Math.sin(t) * s;
      if (w.lamp.out > 0.6) return;
      for (const k of [-1, 1]) g.draw(p, [c * f * k, n * f * k, n, -c, this.x, this.y], [this.d, 0, 0], 0.8);
    },
  }));
}
