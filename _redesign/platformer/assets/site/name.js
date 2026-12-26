/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page of the notebook. The name is built like a street, out of whatever letters it has.
import { clamp, mix, rng } from './kit/shape.js';
import './pen.js';
import { Rope } from './route.js';
import { shading } from './name-shading.js';
import { houses } from './name-houses.js';
import { street } from './name-street.js';
import { streetLife } from './name-life.js';
import { ways } from './name-way.js';
import { hear } from './noise.js';

import { BLOCK, area } from './block.js';
const { sin, cos, abs, hypot, PI } = Math;

// where you can stand: every edge of a letter that faces up
const standing = ({ letters, ledge, z }) => {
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
};
// a small bomb left lying about. When it goes off the page is drawn another way
const pageBomb = (z, x, y) => {
  z.bomb = { x, y, s: 'on', t: 0, k: 1 };
  z.light = (G) => {
    const o = z.bomb;
    if (o.s === 'on' && !G.still) {
      o.s = 'lit';
      hear('fuse', x);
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
      h.act = { pose: 'light', t: 0.5, f: h.face };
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
};
// real litter on the page
const litter = (D, tall, H) => {
  D.shavings(
    tall
      ? [
          [-5.6, 11.8, H, 0.4, 0.8],
          [5.2, 12.6, H, 2.6, 0.7],
        ]
      : [
          [11.7, -7.3, H, 0.5, 0.8],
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
};
export function nameZone({ D, tall, L, zone, art, ledge, boxed }) {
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
    rx = x0 + (tall ? 12.5 : 23.3);
  const { look, bnd, hue } = shading({ tall, art, z, PX, E, letters, top, mid, base });
  houses({ art, z, E, letters, look, bnd, hue });
  const { a3, A2, P1, R1, N1, A1, V1, G1, A3, R2, G2, LX, RX } = street({
    tall,
    L,
    art,
    z,
    PX,
    letters,
    top,
    mid,
    base,
    rx,
  });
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
  standing({ letters, ledge, z });
  ledge(
    z,
    [
      [PX[0] + 0.9, base],
      [PX[1], base],
    ],
    { ground: 1 },
  );
  z.floor = base - 2.4;
  pageBomb(z, G1.x + G1.w * (tall ? 0.52 : 0.5), mid);
  const live = streetLife({ D, tall, z, top, R1 });
  // words
  boxed(z, '.b-how', ...(tall ? [-5.9, base - 1.0, 12.2] : [6.5, -0.75, 5.7]), { fs: tall ? 37 : 24 });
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
  ways({ tall, z, PX, letters, top, mid, base, A2, P1, N1, A1, V1, G1, A3, R2, G2, LX, RX });
  z.eraserHome = tall ? [4.4, -12.0, 0.5] : [-2.6, -7.75, -0.07];
  z.top = top;
  z.mid = mid;
  z.base = base;
  z.right = PX[1];
  litter(D, tall, H);
}
