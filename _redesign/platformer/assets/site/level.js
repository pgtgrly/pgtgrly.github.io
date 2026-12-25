// The desk from left to right: a page, a bridge, the studio's workbench, a keyboard, five more pages and a mug. Every zone gives its drawing, its ledges and the way through.

import { TAU, clamp, mix, rng } from './kit/shape.js';

import { Drawing, LINE, TONE, RUB, GREY, RED, BLUE, GOLD, GREEN, ORANGE, SKY } from './pen.js';
import { Ledge, Rope } from './route.js';

const { sin, cos, abs, max, min, hypot, PI } = Math;
/* block capitals: an outline and its holes. w, h, how thick upright and flat strokes are, and how much corner is cut off */
export const BLOCK = {
  P: (w, h, t, b, c) => {
    const m = h * 0.4;
    return [
      [
        [0, 0],
        [t, 0],
        [t, m],
        [w - c, m],
        [w, m + c],
        [w, h - c],
        [w - c, h],
        [0, h],
      ],
      [
        [t, m + b],
        [w - t - c * 0.4, m + b],
        [w - t, m + b + c * 0.4],
        [w - t, h - b - c * 0.4],
        [w - t - c * 0.4, h - b],
        [t, h - b],
      ],
    ];
  },
  R: (w, h, t, b, c) => {
    const m = h * 0.42;
    return [
      [
        [0, 0],
        [t, 0],
        [t, m],
        [w * 0.4, m],
        [w - t * 1.12, 0],
        [w, 0],
        [w * 0.4 + t * 1.16, m],
        [w - c, m],
        [w, m + c],
        [w, h - c],
        [w - c, h],
        [0, h],
      ],
      [
        [t, m + b],
        [w - t - c * 0.4, m + b],
        [w - t, m + b + c * 0.4],
        [w - t, h - b - c * 0.4],
        [w - t - c * 0.4, h - b],
        [t, h - b],
      ],
    ];
  },
  A: (w, h, t, b, c) => {
    const a = t * 0.62,
      q = h * 0.22,
      s = (y) => ((w / 2 - a) * y) / h,
      i = t * 1.04;
    return [
      [
        [0, 0],
        [w / 2 - a, h],
        [w / 2 + a, h],
        [w, 0],
        [w - i, 0],
        [w - i - s(q), q],
        [i + s(q), q],
        [i, 0],
      ],
      [
        [i + s(q + b), q + b],
        [w - i - s(q + b), q + b],
        [w / 2 + a * 0.12, h - b * 1.5],
        [w / 2 - a * 0.12, h - b * 1.5],
      ],
    ];
  },
  N: (w, h, t, b) => {
    const d = h * 0.42;
    return [
      [
        [0, 0],
        [t, 0],
        [t, h - d],
        [w - t, 0],
        [w, 0],
        [w, h],
        [w - t, h],
        [w - t, d],
        [t, h],
        [0, h],
      ],
    ];
  },
  V: (w, h, t, b) => {
    const a = t * 0.6,
      i = t * 1.06;
    return [
      [
        [0, h],
        [w / 2 - a, 0],
        [w / 2 + a, 0],
        [w, h],
        [w - i, h],
        [w / 2, b * 1.7],
        [i, h],
      ].reverse(),
    ];
  },
  G: (w, h, t, b, c) => {
    const k = c * 0.45,
      m = h * 0.47;
    return [
      [
        [c, 0],
        [w - c, 0],
        [w, c],
        [w, m],
        [w * 0.5, m],
        [w * 0.5, m - b],
        [w - t, m - b],
        [w - t, b + k],
        [w - t - k, b],
        [t + k, b],
        [t, b + k],
        [t, h - b - k],
        [t + k, h - b],
        [w - t - k, h - b],
        [w - t, h - b - k],
        [w - t, h * 0.68],
        [w, h * 0.68],
        [w, h - c],
        [w - c, h],
        [c, h],
        [0, h - c],
        [0, c],
      ],
    ];
  },
};
const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
};
const smoothPts = (pts, k = 4) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[max(0, i - 1)],
      b = pts[i],
      c = pts[i + 1],
      d = pts[min(pts.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k,
        q = t * t,
        r = q * t;
      out.push(
        [0, 1].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * t +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * q +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * r),
        ),
      );
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
export { smoothPts };

export function makeLevel(D, scene, { tall, soft }) {
  const zones = [],
    L = { zones, ledges: [], ropes: [], ladders: [], boxes: [], drawings: [] };
  const zone = (cx, cy, bw, bh, o = {}) => {
    const z = {
      i: zones.length,
      cx,
      cy,
      bw,
      bh,
      art: [],
      ticks: [],
      ledges: [],
      floor: cy - bh / 2 - 1,
      z: 0.02,
      ...o,
    };
    zones.push(z);
    return z;
  };
  const art = (z, seed = 1, h = z.z) => {
    const d = new Drawing({ seed: seed + z.i * 10 });
    d.z = h;
    z.art.push(d);
    return d;
  };
  const ledge = (z, pts, o) => {
    const l = new Ledge(pts, { zone: z, z: z.z, ...o });
    z.ledges.push(l);
    return l;
  };
  const boxed = (z, sel, x, y, w, o = {}) => L.boxes.push({ zone: z, sel, x, y, w, z: z.z, ...o });

  /* 0. the page. The name is built like a street of houses */
  {
    const H = 0.56,
      z = zone(tall ? 0 : -0.1, tall ? -0.4 : 0.0, tall ? 13.4 : 26.6, tall ? 27 : 17, { z: H }),
      PX = tall ? [-7.5, 7.0] : [-14.0, 13.15],
      PY = tall ? [-19, 17] : [-13, 13];
    const page = D.drawn({
      colour: [0.955, 0.945, 0.905],
      cell: tall ? 0.1 : 0.12,
      key: 'page',
      extra: `{vec2 fw=max(fwidth(W.xy*2.),vec2(.030)),g=abs(fract(W.xy*2.+.5)-.5)/fw;float l=max(1.-min(g.x*.8,1.),1.-min(g.y*.8,1.));c=mix(c,c*vec3(.50,.70,.88),l*.78);float mg=1.-smoothstep(.02,.05,abs(W.x-(${(PX[0] + (tall ? 0.95 : 1.35)).toFixed(2)})));c=mix(c,c*vec3(.95,.55,.55),mg*.0);c*=1.-.10*smoothstep(1.2,.2,W.x-(${PX[0].toFixed(2)}));}`,
    });
    D.block(PX[0], PY[0], PX[1], PY[1], H, page);
    D.binding(PX[0] - 0.02, PY[0], PY[1], H);
    const E = tall ? [0.42, -0.36] : [0.66, -0.52],
      letters = [],
      put = (word, x, y, w, h, gap, t, b, c) => {
        [...word].forEach((ch, i) => {
          letters.push({
            ch,
            i: letters.length,
            x: x + i * (w + gap),
            y,
            w,
            h,
            p: BLOCK[ch](w, h, t, b, c).map((q, k) => {
              q = q.map(([a, d]) => [a + x + i * (w + gap), d + y]);
              return area(q) < 0 ? q.reverse() : q;
            }),
          });
        });
      };
    if (tall) {
      put('PRANAV', -6.35, 2.9, 1.92, 6.3, 0.19, 0.58, 0.74, 0.34);
      put('GARG', -6.35, -5.7, 2.95, 6.3, 0.23, 0.86, 0.98, 0.5);
    } else {
      put('PRANAV', -11.75, 0.85, 3.58, 5.1, 0.36, 1.05, 1.02, 0.56);
      put('GARG', -11.75, -5.95, 3.58, 5.1, 0.36, 1.05, 1.02, 0.56);
    }
    z.letters = letters;
    const top = tall ? 9.2 : 5.95,
      mid = tall ? 0.6 : -0.85,
      base = tall ? -5.7 : -5.95,
      x0 = tall ? -6.35 : -11.75,
      rx = x0 + (tall ? 12.5 : 23.3),
      gx = tall ? rx : x0 + 4 * 3.94 - 0.36;
    // paint how dark everything is, then let the pencil shade it
    const K = tall ? 34 : 26,
      B = [PX[0], base - 1.4, PX[1], top + 1.2],
      cv = document.createElement('canvas');
    cv.width = (B[2] - B[0]) * K;
    cv.height = (B[3] - B[1]) * K;
    const x = cv.getContext('2d', { willReadFrequently: true }),
      sx = (a) => (a - B[0]) * K,
      sy = (b) => (B[3] - b) * K,
      trace = (ps, dx = 0, dy = 0) => {
        x.beginPath();
        for (const p of ps) {
          p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](sx(a + dx), sy(b + dy)));
          x.closePath();
        }
      };
    x.fillStyle = '#000';
    x.fillRect(0, 0, cv.width, cv.height); // r: shade of the sides, g: shade of the faces, b: which letter
    for (const l of letters) {
      const n = 26;
      for (let i = n; i > 0; i--) {
        const k = i / n;
        trace(l.p, E[0] * k, E[1] * k);
        x.fillStyle = `rgb(${i === n ? 0 : 0},0,0)`;
      } // sides, one edge at a time so each has its own light
      for (const p of l.p)
        p.forEach((a, i) => {
          const b = p[(i + 1) % p.length],
            nx = b[1] - a[1],
            ny = a[0] - b[0],
            m = hypot(nx, ny);
          if (nx * E[0] + ny * E[1] <= 0) return;
          const lit = clamp(0.98 - 0.42 * max(0, -ny / m) + 0.0 * nx);
          x.fillStyle = `rgb(${Math.round(255 * lit)},0,${20 + l.i * 20})`;
          x.beginPath();
          x.moveTo(sx(a[0]), sy(a[1]));
          x.lineTo(sx(b[0]), sy(b[1]));
          x.lineTo(sx(b[0] + E[0]), sy(b[1] + E[1]));
          x.lineTo(sx(a[0] + E[0]), sy(a[1] + E[1]));
          x.fill();
        });
    }
    for (const l of letters) {
      trace(l.p);
      const g = x.createLinearGradient(0, sy(l.y + l.h), 0, sy(l.y));
      g.addColorStop(0, `rgb(0,10,${20 + l.i * 20})`);
      g.addColorStop(1, `rgb(0,110,${20 + l.i * 20})`);
      x.fillStyle = g;
      x.fill('evenodd');
    }
    const px = x.getImageData(0, 0, cv.width, cv.height).data,
      look = (a, b, k) => {
        const i = Math.floor(sx(a)),
          j = Math.floor(sy(b));
        return i < 0 || j < 0 || i >= cv.width || j >= cv.height ? 0 : px[(j * cv.width + i) * 4 + k] / 255;
      },
      bnd = (l) => [l.x - 0.1, l.y - 0.7, l.x + l.w + 0.8, l.y + l.h + 0.1];
    const hue = [RED, BLUE, GOLD, GREEN, ORANGE, SKY, BLUE, RED, GREEN, GOLD];
    const a0 = art(z, 1); // first the thin construction lines, then the outlines, then the shade
    for (const [u, v] of tall
      ? [
          [top, 0.3],
          [2.9, 0.3],
          [mid, 0.3],
          [base, 0.5],
        ]
      : [
          [top, 0.6],
          [0.85, 0.6],
          [mid, 0.6],
          [base, 1],
        ])
      for (const k of [0, 0.06])
        a0.rule(PX[0] + 1.3 + v * k * 9, u + k * (v > 0.9 ? 0 : 1), PX[1] - 0.5 - k * 9, u + k * 0.6, {
          w: 0.028,
          press: 0.5,
          wob: 0.04,
        });
    for (const l of letters)
      for (const k of [0, l.w])
        if (l.i % 3 !== 1 || k)
          a0.rule(l.x + k, l.y - 0.5, l.x + k + 0.02, l.y + l.h + 0.55, { w: 0.024, press: 0.42 });
    const a1 = art(z, 2);
    a1.speed = 160;
    a1.clock = -0.8;
    for (const l of letters) {
      a1.clock = -0.8 + l.i * 0.11;
      for (const p of l.p) {
        a1.poly(p, { w: 0.085, press: 1.25, wob: 0.035, over: 0.1 });
        a1.poly(p, { w: 0.05, press: 0.7, wob: 0.06, over: 0.16 });
      }
      for (const p of l.p)
        p.forEach((a, i) => {
          const b = p[(i + 1) % p.length],
            nx = b[1] - a[1],
            ny = a[0] - b[0],
            pr = p[(i + p.length - 1) % p.length],
            mx = a[1] - pr[1],
            my = pr[0] - a[0],
            v0 = nx * E[0] + ny * E[1] > 0,
            v1 = mx * E[0] + my * E[1] > 0;
          const clear = (u, v) => look(u, v, 1) < 0.02;
          if (v0 || v1) {
            const e = [a[0] + E[0], a[1] + E[1]];
            if (clear(a[0] + E[0] * 0.5, a[1] + E[1] * 0.5))
              a1.rule(
                a[0],
                a[1],
                clear(...e) ? e[0] : a[0] + E[0] * 0.55,
                clear(...e) ? e[1] : a[1] + E[1] * 0.55,
                { w: 0.055, press: 1 },
              );
          }
          if (v0) {
            const n = 14;
            let run = null;
            for (let q = 0; q <= n; q++) {
              const t = q / n,
                u = mix(a[0], b[0], t) + E[0],
                v = mix(a[1], b[1], t) + E[1],
                ok = clear(u, v) && q < n;
              if (ok && !run) run = [u, v];
              if (!ok && run) {
                a1.rule(...run, u, v, { w: 0.055, press: 1 });
                run = null;
              }
            }
          }
        });
    }
    const a2 = art(z, 3);
    a2.speed = 260;
    a2.boil = 1;
    for (const l of letters) {
      a2.clock = 0.15 + l.i * 0.22;
      const c0 = a2.clock,
        b = bnd(l),
        side = (k) => (u, v) => {
          const s = look(u, v, 0);
          return s > k ? s : 0;
        };
      a2.hatch(b, side(0.3), { angle: 0.84, gap: 0.062, w: 0.062, step: 0.05 });
      a2.hatch(b, side(0.8), { angle: 2.25, gap: 0.082, w: 0.055, step: 0.05 });
      a2.hatch(b, side(0.9), { angle: 1.5, gap: 0.12, w: 0.05, step: 0.05 });
      a2.hatch(
        b,
        (u, v) => {
          const g = look(u, v, 1),
            n = 0.75 + 0.5 * sin(u * 1.7 + v * 0.9 + l.i);
          return g > 0.02 ? max(0, g * 1.25 * n - 0.16) : 0;
        },
        { angle: 1.05, gap: 0.11, w: 0.05, min: 0.07, bow: 0.02 },
      );
      a2.hatch(
        b,
        (u, v) => {
          const g = look(u, v, 1);
          return g > 0.37 ? g * 0.7 : 0;
        },
        { angle: 0.55, gap: 0.13, w: 0.045, min: 0.05 },
      );
      a2.hatch(b, (u, v) => (look(u, v, 1) > 0.02 ? 0.35 : 0), {
        angle: 0.9,
        gap: 0.3,
        w: 0.44,
        kind: TONE,
        ink: hue[l.i],
        jitter: 0.2,
        step: 0.12,
      });
    }
    // the ground, and what grows round the houses
    const a3 = art(z, 4);
    a3.speed = 90;
    a3.clock = 0.2;
    const doodle = (d, X, Y, k, o) => a3.path(d, X, Y, k, { w: 0.05, ...o });
    for (const y of [0, -0.05])
      a3.rule(PX[0] + 0.9, base + y - 0.02, PX[1] - 0.05, base + y, {
        w: 0.07,
        wob: 0.05,
        step: 0.7,
        press: 1.1,
      });
    a3.hatch(
      [PX[0] + 0.9, base - 0.55, PX[1] - 0.1, base - 0.05],
      (u, v) => 0.55 + 0.4 * sin(u * 2.1) - (base - v) * 0.7,
      { angle: 0.75, gap: 0.16, w: 0.05, min: 0.12 },
    );
    const tuft = (X, Y, k = 1) => {
      for (let i = -2; i < 3; i++)
        a3.line(
          [
            [X + i * 0.06, Y],
            [X + i * 0.09 + 0.02, Y + 0.2 * k],
            [X + i * 0.16 + 0.05, Y + (0.42 - abs(i) * 0.07) * k],
          ],
          { w: 0.045, ink: i % 2 ? GREY : GREEN },
        );
    };
    for (const [a, b] of tall
      ? [
          [-6.7, base],
          [6.4, base],
          [-3.1, mid],
        ]
      : [
          [-12.4, base],
          [4.4, base],
          [8.9, base],
          [12.1, base],
          [-3.6, mid],
          [2.1, top],
        ])
      tuft(a, b);
    const A2 = letters[2],
      P1 = letters[0],
      R1 = letters[1],
      N1 = letters[3],
      A1 = letters[4],
      V1 = letters[5],
      G1 = letters[6],
      A3 = letters[7],
      R2 = letters[8],
      G2 = letters[9];
    // a window and a door, chimney smoke, a washing line, a flag, a cat
    {
      const t = tall ? 0.7 : 1,
        fx = P1.x + P1.w * 0.5;
      for (const l of [P1, R1]) {
        const h0 = l.p[1],
          cx = (h0[0][0] + h0[1][0]) / 2;
        a3.rule(cx, h0[0][1], cx, h0[4][1], { w: 0.045 });
        a3.rule(h0[0][0], (h0[0][1] + h0[4][1]) / 2, h0[3][0], (h0[0][1] + h0[4][1]) / 2, { w: 0.045 });
      }
      const dx = R2.x + R2.w * 0.42,
        dw = 0.36 * t;
      a3.poly(
        [
          [N1.x + 0.24 * t, N1.y],
          [N1.x + 0.24 * t + dw * 1.5, N1.y],
          [N1.x + 0.24 * t + dw * 1.5, N1.y + 1.25 * t],
          [N1.x + 0.24 * t, N1.y + 1.25 * t],
        ],
        { w: 0.05 },
      );
      a3.dot(N1.x + 0.24 * t + dw * 1.2, N1.y + 0.6 * t, 0.045);
      const fl = [A2.x + A2.w / 2, A2.y + A2.h];
      z.flag = [fl[0] + (tall ? 0 : 0.0), fl[1]];
      a3.rule(fl[0], fl[1], fl[0], fl[1] + (tall ? 1.5 : 1.35), { w: 0.07 });
      const c = [A1.x + A1.w * 0.5, A1.y + A1.h * 0.24];
    }
    // sun, cloud and birds up in the margins, a tree at the end of the street
    if (!tall) {
      a3.ring(10.0, 0.3, 0.52, { w: 0.06, ink: GOLD });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.1;
        a3.rule(
          10.0 + cos(a) * 0.7,
          0.3 + sin(a) * 0.7,
          10.0 + cos(a) * (i % 2 ? 0.95 : 1.12),
          0.3 + sin(a) * (i % 2 ? 0.95 : 1.12),
          { w: 0.055, ink: GOLD },
        );
      }
      a3.hatch([9.4, -0.3, 10.6, 0.9], (u, v) => (hypot(u - 10, v - 0.3) < 0.48 ? 0.7 : 0), {
        angle: 0.7,
        gap: 0.1,
        w: 0.06,
        ink: GOLD,
        kind: LINE,
      });
    }
    // ropes and a ladder tie the two streets together
    const ladder = (X, y0, y1, w = 0.3) => {
      for (const s of [-1, 1]) a3.rule(X + s * w, y0, X + s * w * 0.96, y1 + 0.35, { w: 0.06, wob: 0.04 });
      for (let y = y0 + 0.3; y < y1 + 0.1; y += 0.42) a3.rule(X - w, y, X + w, y + 0.03, { w: 0.05 });
      L.ladders.push({ x: X, y0, y1, zone: z });
    };
    const LX = tall ? -6.86 : -12.35;
    ladder(LX, mid - (tall ? 0 : 0), top, tall ? 0.22 : 0.3);
    const RX = tall ? 6.52 : rx + 0.62;
    {
      const p = Array.from({ length: 24 }, (_, i) => [
        RX + 0.05 * sin(i * 0.9),
        mix(top - 0.05, base + 0.4, i / 23),
      ]);
      a3.line(p, { w: 0.06 });
      for (let i = 1; i < 23; i++)
        a3.line(
          [
            [p[i][0] - 0.05, p[i][1] - 0.06],
            [p[i][0] + 0.05, p[i][1] + 0.06],
          ],
          { w: 0.03 },
        );
      a3.rule(rx - 0.2, top - 0.02, RX + 0.15, top - 0.02, { w: 0.08 });
      L.ladders.push({ x: RX, y0: base, y1: top, zone: z, rope: 1 });
    }
    // where you can stand: every edge of a letter that faces up
    for (const l of letters)
      l.p.forEach((p, k) => {
        const s = k ? -1 : 1;
        let run = null;
        const flush = () => {
          if (run) ledge(z, run, { letter: l });
          run = null;
        };
        const n = p.length;
        for (let i = 0; i < n * 2; i++) {
          const a = p[i % n],
            b = p[(i + 1) % n],
            dx = (b[0] - a[0]) * s;
          if (i >= n && !run) break;
          if (dx < -0.04 && abs(b[1] - a[1]) < abs(dx) * 1.25) {
            if (!run) {
              if (i >= n) break;
              run = [a];
            }
            run.push(b);
            if (run.length > n) break;
          } else flush();
        }
        flush();
      });
    ledge(
      z,
      [
        [PX[0] + 0.9, base],
        [PX[1], base],
      ],
      { ground: 1 },
    );
    z.floor = base - 2.4;
    // a small bomb left lying about. When it goes off the page is drawn another way
    z.bomb = { x: G1.x + G1.w * (tall ? 0.52 : 0.5), y: mid, s: 'on', t: 0, k: 1 };
    z.light = (G) => {
      const o = z.bomb;
      if (o.s === 'on' && !G.still) {
        o.s = 'lit';
        o.t = 0;
      }
    };
    z.cue = (n, G) => {
      if (n === 'spark') z.light(G);
    };
    z.tap = (x, y, G) => {
      if (hypot(x - z.bomb.x, y - z.bomb.y - 0.4) < 1) z.light(G);
    };
    z.tick = (dt, G) => {
      const o = z.bomb,
        h = G.hero;
      o.t += dt;
      if (o.s === 'on' && G.A.mode === 'play' && abs(h.x - o.x) < 0.5 && abs(h.y - o.y) < 0.3) {
        h.act = 0.5;
        z.light(G);
      }
      if (o.s === 'lit' && o.t > 2.1) {
        o.s = 'off';
        o.t = 0;
        o.k = 0;
        G.bang(o.x, o.y + 0.4);
      }
      if (o.s === 'off' && o.t > 6) {
        o.k = clamp(o.t - 6);
        if (o.k >= 1) o.s = 'on';
      }
    };
    // what moves on the page: a flag, chimney smoke, a cat, a cloud, birds
    const live = (m) => {
      const t = D.t,
        q = tall ? 0.72 : 1,
        [fx, fy] = z.flag,
        h = tall ? 1.5 : 1.35,
        W0 = 1.15 * q;
      const wave = (u, v) => [fx + u * W0, fy + h - 0.08 - v * 0.62 * q + 0.11 * sin(u * 5 - t * 6) * u];
      m.line(
        [0, 0.25, 0.5, 0.75, 1].map((u) => wave(u, 0)),
        { w: 0.06, ink: RED, seed: 5 },
      );
      m.line(
        [0, 0.25, 0.5, 0.75, 1].map((u) => wave(u, 1)),
        { w: 0.06, ink: RED, seed: 6 },
      );
      m.line([wave(1, 0), wave(0.78, 0.5), wave(1, 1)], { w: 0.06, ink: RED, seed: 7 });
      for (let i = 1; i < 7; i++)
        m.line([wave(i / 7.6, 0.08), wave(i / 7.6 - 0.05, 0.92)], {
          w: 0.11,
          ink: RED,
          press: 0.8,
          seed: 8 + i,
        });
      const sx1 = R1.x + R1.w * 0.3,
        k0 = top;
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.16 + i / 4) % 1;
        m.ring(sx1 + 0.5 * k + 0.18 * sin(k * 7 + i), k0 + 0.55 * q + k * 1.7 * q, (0.1 + 0.26 * k) * q, {
          w: 0.045,
          press: (1 - k) * 1.1,
          seed: 20 + i,
          n: 12,
          from: i * 2,
        });
      }
      for (const s of [-1, 1])
        m.line(
          [
            [sx1 + s * 0.15 * q, k0],
            [sx1 + s * 0.15 * q, k0 + 0.42 * q],
          ],
          { w: 0.06, seed: 30 },
        );
      m.line(
        [
          [sx1 - 0.22 * q, k0 + 0.42 * q],
          [sx1 + 0.22 * q, k0 + 0.42 * q],
        ],
        { w: 0.08, seed: 31 },
      );
      const cat = [R2.x + R2.w * 0.6, mid],
        b = 0.03 * sin(t * 2),
        hx = 0.16 + 0.05 * sin(t * 0.7),
        e = q * 1.2,
        c = (a, d) => [cat[0] - a * e, cat[1] + d * e],
        tw = sin(t * 1.7),
        blink = sin(t * 0.9) > 0.96;
      for (let i = 0; i < 7; i++) {
        const v = i / 6,
          y = 0.05 + v * 0.62,
          w = 0.27 * Math.sqrt(max(0, 1 - Math.pow(v * 0.92, 3))) + 0.02,
          x0 = -0.03 + v * 0.1;
        m.line([c(x0 - w, y + b * v), c(x0 + w * 0.9, y + 0.02 + b * v)], {
          w: 0.15 * e,
          seed: 41 + i,
          press: 1.4,
          taper: 0.06,
        });
      }
      m.line([c(0.1, 0.0), c(0.13, 0.3), c(0.12, 0.52)], { w: 0.12 * e, seed: 40, press: 1.4, taper: 0 });
      m.line([c(-0.24, 0.05), c(0.24, 0.05)], { w: 0.1 * e, seed: 39, press: 1.4, taper: 0.1 });
      m.line(
        [
          c(-0.18, 0.08),
          c(-0.52, 0.04),
          c(-0.74, 0.2 + 0.1 * tw),
          c(-0.68, 0.46 + 0.1 * tw),
          c(-0.52, 0.52 + 0.16 * tw),
        ],
        { w: 0.1 * e, seed: 44, press: 1.4, taper: 0 },
      );
      for (let i = 0; i < 4; i++) {
        const v = (i - 1.5) / 2,
          w = 0.21 * Math.sqrt(1 - v * v * 0.8);
        m.line([c(hx - w, 0.82 + v * 0.17 + b), c(hx + w, 0.82 + v * 0.17 + b)], {
          w: 0.14 * e,
          seed: 52 + i,
          press: 1.5,
          taper: 0.06,
        });
      }
      for (const k of [-1, 1]) {
        m.line([c(hx + k * 0.13, 0.92 + b), c(hx + k * 0.17, 1.12 + b)], {
          w: 0.13 * e,
          seed: 43,
          press: 1.4,
          taper: 0,
        });
        if (!blink)
          m.line([c(hx + 0.03 + k * 0.08, 0.86 + b), c(hx + 0.03 + k * 0.08, 0.78 + b)], {
            w: 0.065 * e,
            kind: RUB,
            seed: 0,
            taper: 0,
          });
      }
      const o = z.bomb;
      if (o.k > 0.02) {
        const R0 = 0.4 * q * o.k,
          by = o.y + R0;
        for (let i = 0; i < 7; i++) {
          const v = (i - 3) / 3.4,
            w = Math.sqrt(1 - v * v) * R0;
          m.line(
            [
              [o.x - w, by + v * R0],
              [o.x + w * (i === 5 ? 0.1 : 1), by + v * R0],
            ],
            { w: 0.15 * q * o.k, seed: 60 + i, press: 1.5, taper: 0.05 },
          );
        }
        m.line(
          [
            [o.x + 0.22 * q * o.k, by + R0 * 0.8],
            [o.x + 0.34 * q * o.k, by + R0 * 1.15],
          ],
          { w: 0.22 * q * o.k, seed: 68, press: 1.5, taper: 0 },
        );
        const f = o.s === 'lit' ? 1 - o.t / 2.1 : 1,
          tip = [
            [o.x + 0.34 * q, by + R0 * 1.2],
            [o.x + 0.46 * q, by + R0 * 1.75],
            [o.x + 0.74 * q, by + R0 * 1.8],
            [o.x + 0.86 * q, by + R0 * 1.35],
          ],
          n = 1 + Math.ceil(f * 3),
          cut = tip.slice(0, max(2, n));
        m.line(cut, { w: 0.05, seed: 69, press: 1.2, taper: 0 });
        if (o.s === 'lit') {
          const e = cut[cut.length - 1];
          for (let i = 0; i < 6; i++) {
            const a = i * 1.047 + t * 9,
              l = (0.22 + 0.14 * sin(t * 47 + i * 2)) * q;
            m.line(
              [
                [e[0] + cos(a) * 0.07, e[1] + sin(a) * 0.07],
                [e[0] + cos(a) * l, e[1] + sin(a) * l],
              ],
              { w: 0.06, ink: i % 2 ? ORANGE : GOLD, press: 1.5, seed: 70 },
            );
          }
        }
      }
      if (o.s === 'off' && o.t < 1.4) {
        const k = o.t / 1.4;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + 0.3,
            d = (0.4 + 1.5 * Math.sqrt(k)) * q;
          m.ring(o.x + cos(a) * d, o.y + 0.4 + sin(a) * d * 0.8 + k * 0.5, (0.3 + 0.35 * k) * q, {
            w: 0.06,
            press: (1 - k) * 1.3,
            seed: 80 + i,
            n: 12,
            from: i,
          });
        }
      }
      if (!tall)
        for (let i = 0; i < 3; i++) {
          const u = 5.2 + i * 0.75 + 0.2 * sin(t * 0.4 + i),
            v = 7.35 + i * 0.22 + 0.1 * sin(t * 0.9 + i * 2),
            f = 0.13 * sin(t * 5 + i * 2);
          m.line(
            [
              [u - 0.28, v + 0.1 + f],
              [u - 0.12, v + 0.1 + f * 0.4],
              [u, v],
              [u + 0.12, v + 0.1 + f * 0.4],
              [u + 0.28, v + 0.1 + f],
            ],
            { w: 0.05, seed: 50 + i },
          );
        }
    };
    // words
    boxed(z, '.b-how', ...(tall ? [-5.9, base - 1.0, 12.2] : [6.5, -1.35, 5.5]), { fs: tall ? 37 : 24 });
    if (!tall) {
      const r = (z.rope = new Rope(5.25, 0.36, 1.75, z, D.hold));
      L.ropes.push(r);
      z.marks2 = (m, G) => {
        m.z = H + 0.003;
        const e = [r.x + sin(r.a) * r.L, r.y - cos(r.a) * r.L],
          n = 8,
          bend = clamp(r.w * -0.05, -0.2, 0.2),
          pts = Array.from({ length: n + 1 }, (_, i) => {
            const t = i / n;
            return [mix(r.x, e[0], t) + bend * sin(t * PI), mix(r.y, e[1], t)];
          });
        m.line(pts, { w: 0.07, seed: 2, taper: 0 });
        m.line(
          [
            [e[0] - 0.22, e[1]],
            [e[0] + 0.22, e[1]],
          ],
          { w: 0.13, seed: 3, taper: 0 },
        );
        live(m);
      };
    } else
      z.marks2 = (m) => {
        m.z = H + 0.003;
        live(m);
      };
    z.path = (p) => {
      const l = letters,
        tops = (i) => l[i].x,
        ch = (i) => [l[i].x, l[i].x + l[i].w],
        tx = tall ? 0.5 : 1;
      const c = tall ? 0.34 : 0.56,
        run = (from) => {
          p.walk(ch(0)[1] - c, top);
          p.jump(ch(1)[0] + 0.2, top, 0.45);
          p.walk(ch(1)[1] - c, top);
          const a = A2.x + A2.w / 2;
          p.jump(a, top, tall ? 0.5 : 0.7);
          p.jump(ch(3)[0] + 0.25 * tx, top, tall ? 0.5 : 0.55);
          const nl = z.ledges.filter((q) => q.letter === N1);
          p.jump(ch(3)[1] - 0.4 * tx, top, tall ? 0.6 : 0.6);
          const a4 = A1.x + A1.w / 2;
          p.jump(a4, top, 0.45);
        };
      p.from(P1.x + P1.w * 0.42, top)
        .do('sleep', 1.4)
        .do('look', 0.9, { f: 1 })
        .mark('loop')
        .do('wave', 1.5, { f: 1 })
        .mark('go');
      run();
      const vb = V1.y + V1.h;
      p.jump(V1.x + 0.36 * tx, vb, 0.55);
      const notch = V1.p[0].reduce(
        (m, q) => (abs(q[0] - V1.x - V1.w / 2) < 0.02 && q[1] > V1.y + 0.1 ? q : m),
        [V1.x + V1.w / 2, V1.y + 1],
      );
      p.jump(V1.x + V1.w - 0.36 * tx, vb, 0.6);
      p.do('look', 0.8, { f: 1 }).mark('split');
      p.jump(RX, top - 1.3, 0.3)
        .slide(base, 9)
        .mark('down');
      p.walk(tall ? 5.2 : 9.2, base).do('idle', 0.8, { f: -1 });
      if (tall) {
        const u = G2.p[0];
        p.jump(G2.x + G2.w * 0.72, base + 6.3 * 0.47, 0.5);
        p.jump(G2.x + G2.w * 0.55, mid, 0.55);
      } else {
        p.walk(6.9, base).swing(z.rope, 3, G2.x + G2.w - 0.9, mid, 0.45);
      }
      p.walk(G2.x + c, mid);
      p.jump(R2.x + R2.w - c, mid, 0.45).walk(R2.x + 0.2, mid);
      p.jump(A3.x + A3.w / 2, mid, 0.6)
        .jump(G1.x + G1.w - c, mid, 0.6)
        .walk(z.bomb.x + (tall ? 0.95 : 1.35), mid)
        .do('light', 0.9, { f: -1, cue: 'spark' })
        .walk(G1.x + c * 1.2, mid, 6.4);
      p.jump(LX, mid + 1.2, 0.3)
        .climb(top, 3.8)
        .jump(P1.x + 0.3, top, 0.3)
        .walk(P1.x + P1.w * 0.42, top)
        .mark('end');
      run();
      p.jump(V1.x + 0.36 * tx, vb, 0.45)
        .jump(V1.x + V1.w - 0.36 * tx, vb, 0.6)
        .jump(RX, top - 1.3, 0.3)
        .slide(base, 9)
        .walk(PX[1] - 0.15, base);
    };
    // the short tour along the rooftops, for the strip at the head of the inner pages
    z.tour = (p) => {
      const l = letters,
        c = 0.56,
        xs = [
          [0, l[0].x + 1],
          [0, l[0].x + l[0].w - c],
          [1, l[1].x + 0.2],
          [1, l[1].x + l[1].w - c],
          [2, l[2].x + l[2].w / 2],
          [3, l[3].x + 0.25],
          [3, l[3].x + l[3].w - 0.4],
          [4, l[4].x + l[4].w / 2],
          [5, l[5].x + 0.36],
          [5, l[5].x + l[5].w - 0.36],
        ],
        go = (a, b) => (a[0] === b[0] && a[0] < 2 ? p.walk(b[1], top, 5) : p.jump(b[1], top, 0.5));
      p.from(xs[0][1], top).do('wave', 1.6, { f: 1 }).mark('go');
      for (let i = 1; i < xs.length; i++) go(xs[i - 1], xs[i]);
      p.do('look', 1.6, { f: 1 }).do('sit', 4, { f: -1 });
      for (let i = xs.length - 1; i; i--) go(xs[i], xs[i - 1]);
      p.do('look', 1.2, { f: -1 }).do('idle', 1.4, { f: 1 }).mark('end').do('idle', 0.2);
    };
    z.eraserHome = tall ? [4.4, -12.0, 0.5] : [-2.6, -7.75, -0.07];
    z.top = top;
    z.mid = mid;
    z.base = base;
    z.right = PX[1];
    // real litter on the page
    D.shavings(
      tall
        ? [
            [-5.6, 11.8, H, 0.4, 0.8],
            [5.2, 12.6, H, 2.6, 0.7],
          ]
        : [
            [8.7, -0.25, H, 0.5, 0.8],
            [-11.2, -7.2, H, 2.4, 0.7],
            [-8.4, -7.6, H, 4.0, 0.9],
            [5.4, 7.6, H, 1.2, 0.7],
          ],
    );
    const r = rng(4),
      cr = [];
    for (let i = 0; i < 90; i++) {
      const a = tall ? (r() - 0.5) * 13 : -13 + r() * 26,
        b = tall ? -12 + r() * 25 : -7.8 + r() * 15.5;
      cr.push([a, b, H + 0.01, 0.015 + r() * r() * 0.05]);
    }
    D.crumbs(cr);
  }
  L.art = art;
  L.ledge = ledge;
  L.zone = zone;
  L.boxed = boxed;
  L.smoothPts = smoothPts;
  return L;
}
