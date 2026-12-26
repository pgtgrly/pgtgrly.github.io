/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The planks of the bridge: a strip of paper for every word, hung from two ropes.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { mesh } from './kit/geo.js';
import { Drawing } from './pen.js';

const { sin, cos, abs, max, min, floor } = Math;

export function planks({ L, D, scene, tall, ledge, P, clipG, cx, z, rows, paperM }) {
  z.onwords = (b) => {
    for (const w of b.words) {
      let row = rows.find((q) => abs(q.y - w.y) < 0.3);
      if (!row) rows.push((row = { y: w.y, w: [], z }));
      row.w.push(w);
    }
    let ly = null;
    b.el.replaceChildren(
      ...b.words.flatMap((w) => {
        const s = document.createElement('span'),
          br = ly != null && abs(ly - w.y) > 0.3;
        ly = w.y;
        s.className = 'wd';
        s.textContent = w.s;
        w.el = s;
        return br ? [document.createElement('br'), s, ' '] : [s, ' '];
      }),
    );
    rows.forEach((row, ri) => {
      const n = row.w.length,
        x0 = row.w[0].x0 - 0.3,
        x1 = row.w[n - 1].x1 + 0.3,
        size = row.w[0].size;
      row.A = [max(P(cx - 12.7, cx - 6.35), x0 - 1.5), row.y + size * 0.5];
      row.B = [min(P(cx + 12.7, cx + 6.35), x1 + 1.5), row.y + size * 0.5];
      const sag = P(0.85, 0.55),
        S0 = (x) => {
          const k = (x - row.A[0]) / (row.B[0] - row.A[0]);
          return -sag * 4 * k * (1 - k);
        };
      row.S0 = S0;
      row.w.forEach((w, i) => {
        const cxw = (w.x0 + w.x1) / 2,
          a = Math.atan2(S0(w.x1) - S0(w.x0), w.x1 - w.x0),
          W = w.x1 - w.x0 + 0.42,
          H = size * 1.9,
          r = rng(i * 13 + ri * 7 + 3),
          top = [],
          bot = [],
          n1 = max(6, Math.ceil(W / 0.16));
        for (let k = 0; k <= n1; k++) {
          const u = -W / 2 + (W * k) / n1;
          top.push([u, H / 2 + (r() - 0.5) * 0.05]);
          bot.push([u, -H / 2 + (r() - 0.5) * 0.05]);
        }
        const g = new T.ShapeGeometry(
          new T.Shape([...top, ...bot.reverse()].map((p) => new T.Vector2(...p))),
        );
        {
          const u = g.attributes.uv;
          for (let k = 0; k < u.count; k++) u.setXY(k, 0, 0);
        }
        const G = new T.Group(),
          m = mesh(g, paperM);
        G.add(m);
        scene.add(G);
        const d = new Drawing({ seed: 60 + i + ri * 20 });
        d.boil = 1;
        d.text(w.s, -(w.x1 - w.x0) / 2, -size * 0.5, size, { w: size * 0.15 });
        d.z = 0;
        const dm = d.mesh();
        dm.renderOrder = 1.6;
        D.ink.add(dm);
        Object.assign(w, {
          cx: cxw,
          y0: row.y + size * 0.5 + S0(cxw),
          a0: a,
          G,
          dm,
          dy: 0,
          vy: 0,
          W,
          H,
          da: 0,
        });
        z.art.push(d);
        z.words = (z.words || []).concat(w);
        w.el.style.transform = `translateY(${-S0(cxw) * 50}px) rotate(${-a}rad)`;
      });
      const pts = [[row.A[0] - 0.5, row.A[1] + 0.35]];
      row.w.forEach((w) => {
        const c = cos(w.a0),
          s = sin(w.a0),
          h = w.H / 2;
        pts.push(
          [w.cx - (c * w.W) / 2 - s * h, w.y0 - (s * w.W) / 2 + c * h],
          [w.cx + (c * w.W) / 2 - s * h, w.y0 + (s * w.W) / 2 + c * h],
        );
      });
      pts.push([row.B[0] + 0.5, row.B[1] + 0.35]);
      const dip = (x) => {
        let a = 0,
          b = 0;
        for (const w of row.w) {
          const d = max(0, 1 - max(0, abs(x - w.cx) - w.W / 2) / 0.8);
          if (d > a) {
            a = d;
            b = w.dy + w.da * (x - w.cx);
          }
        }
        return b * a;
      };
      row.led = ledge(z, pts, {
        dip,
        press: (x) => {
          for (const w of row.w) {
            const d = abs(x - w.cx) - w.W / 2;
            if (d < 0.2) {
              w.vy -= 26 * D.dt;
              w.spin = (w.spin || 0) - (x - w.cx) * 1.6 * D.dt;
            }
          }
        },
        land: (x) => {
          for (const w of row.w) {
            const d = max(0, abs(x - w.cx) - w.W / 2);
            w.vy -= 5 * Math.exp(-d);
          }
        },
      });
      for (const [X, Y] of [row.A, row.B])
        scene.add(mesh(D.pushpin(X, Y, 0.02, ri % 2 ? '#2a6fc4' : '#d8322a'), D.M));
    });
    if (!tall && rows.length > 1) {
      const [u, l] = rows,
        X = (z.chainX = min(u.led.x1 + 0.1, l.led.x1 - 1.0)),
        y0 = l.led.at(X),
        y1 = u.led.at(u.led.x1) + 0.1,
        n = max(1, floor((y1 - y0) / 1.45));
      for (let i = 0; i < n; i++) {
        const m = mesh(clipG(['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55'][i % 4]), D.M);
        m.position.set(X, y1 - 0.9 - i * 1.45, 0.9);
        m.rotation.z = 0.11 * (i % 2 ? 1 : -1);
        scene.add(m);
      }
      L.ladders.push({ x: X, y0, y1, zone: z });
    }
  };
}
