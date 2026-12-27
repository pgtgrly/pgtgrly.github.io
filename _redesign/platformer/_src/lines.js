/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lines are real: the ones you draw, and the way across that is drawn for you, hold him up for a while.
import { mix } from './kit/shape.js';
import { GREY } from './pen.js';
import { Ledge } from './route.js';
import { still, smooth } from './page.js';
import { Z, hero, lines, G } from './stage.js';
import { A, hop } from './runner.js';
import { ask } from './dog.js';
import { tryOut } from './errands.js';
const { sin, abs, min, hypot, PI } = Math;

// fall twice from the same place and there will be a way across: the line that Fetch draws, or null
const falls = [];
export const help = () => {
  const [sx, sy] = A.safe,
    d = hero.face || 1;
  falls.push([sx, G.time]);
  if (falls.length > 6) falls.shift();
  if (falls.filter(([x, t]) => abs(x - sx) < 3.5 && G.time - t < 60).length < 2) return null;
  let best = null,
    bs = 1e9;
  const r0 = Z[A.i].route;
  let t0 = 0,
    bd = 1e9;
  for (let t = 0; t < r0.t; t += 0.1) {
    const p = r0.at(t);
    if (!p.ground) continue;
    const e = hypot(p.x - sx, (p.y - sy) * 0.6);
    if (e < bd) {
      bd = e;
      t0 = t;
    }
  }
  for (const [zi, from, to] of [
    [A.i, t0, d > 0 ? r0.t : 0],
    [A.i + d, d > 0 ? 0 : Z[A.i + d]?.route.t, d > 0 ? Z[A.i + d]?.route.t : 0],
  ]) {
    const r = Z[zi]?.route;
    if (!r || (best && bs < 1.1)) continue;
    for (let t = from; d > 0 ? t < to : t > to; t += 0.1 * d) {
      const p = r.at(t);
      if (!p.ground) continue;
      const dx = (p.x - sx) * d,
        dy = abs(p.y - sy);
      if (dx < 2 || dx > 18) continue;
      const k = dy / dx + dx * 0.03;
      if (k < bs) {
        bs = k;
        best = [p.x, p.y + 0.03];
        if (dy / dx < 0.85) break;
      }
    }
  }
  if (!best) return null;
  falls.length = 0;
  const line = { pts: [], a: 1, age: 0, z: Z[A.i].z, seed: 3 + (G.time % 9), ink: GREY };
  line.full = Array.from({ length: 17 }, (_, i) => {
    const k = i / 16;
    return [
      mix(sx - d * 0.4, best[0], k),
      mix(sy, best[1], smooth(k)) - sin(k * PI) * 0.22 * min(1, 2 / (0.3 + abs(best[1] - sy))),
    ];
  });
  // as much of it as has been drawn
  line.grow = (n) => {
    line.pts = line.full.slice(0, n);
    G.lines = 1;
    if (!drawn.includes(line)) drawn.push(line);
    if (n < line.full.length || line.ledge) return;
    line.ledge = new Ledge(line.pts, { zone: Z[A.i], z: line.z, line });
    G.dirty = true;
  };
  return line;
};
/* lines you draw are real: they hold him up, for a while */
export const drawn = [];
export const redraw = () => {
  lines.clear();
  for (const d of drawn)
    if (d.pts.length > 1) {
      lines.z = d.z;
      lines.line(d.pts, { w: 0.1, ink: d.ink, press: 1.2 * d.a, seed: d.seed });
      lines.line(
        d.pts.map(([a, b]) => [a + 0.03, b - 0.05]),
        { w: 0.05, ink: d.ink, press: 0.7 * d.a, seed: d.seed + 9 },
      );
    }
  lines.send();
};
export const commit = (d) => {
  const pts = [];
  let lx = -1e9;
  const L0 = d.pts[0][0] <= d.pts[d.pts.length - 1][0] ? d.pts : [...d.pts].reverse();
  for (const p of L0)
    if (p[0] > lx + 0.04) {
      pts.push(p);
      lx = p[0];
    }
  if (pts.length < 2 || pts[pts.length - 1][0] - pts[0][0] < 0.7) return;
  d.ledge = new Ledge(pts, { zone: Z[A.i], z: d.z, line: d });
  G.dirty = true;
  if (A.mode === 'auto' && !A.hop && !A.run && !still) {
    const l = d.ledge,
      near0 = abs(l.x0 - hero.x) <= abs(l.x1 - hero.x),
      x = near0 ? l.x0 + 0.3 : l.x1 - 0.3;
    const go = () => {
      if (A.mode !== 'auto' || A.gone || !l.on) return;
      hop(x, l.at(x), () => {
        A.run = { l, x, dir: near0 ? 1 : -1 };
      });
    };
    ask(() => tryOut(l, go));
  } else if (!still) ask(() => tryOut(d.ledge));
};
export const ledgesNow = () => {
  const all = [];
  for (const z of Z) if (abs(z.i - A.i) <= 1) all.push(...z.ledges);
  for (const d of drawn) if (d.ledge) all.push(d.ledge);
  G.ledges = all;
};
