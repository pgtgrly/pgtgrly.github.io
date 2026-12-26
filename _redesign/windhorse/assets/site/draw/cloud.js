/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clouds, the way they are drawn in scroll paintings: a pile of round billows, white at the rim and coloured inside.
// The line of a billow does not stop where the next one begins: it turns inwards and winds itself up.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { arc, swell, lift, spline } from '../paint/brush.js';

const TAU = Math.PI * 2;
// the five colours clouds come in: at the rim, inside, in the folds, and the line
export const TONES = [
  { rim: P.chalk, body: P.pale, fold: P.sky, line: P.indigo },
  { rim: P.chalk, body: P.blush, fold: P.rose, line: P.lac },
  { rim: P.chalk, body: P.mint, fold: P.leaf, line: P.moss },
  { rim: P.chalk, body: P.straw, fold: P.minium, line: P.lac },
  { rim: P.chalk, body: P.lilac, fold: P.violet, line: P.indigo },
];

// which parts of the edges of these circles can be seen from outside. inside(x, y): covered by something else
export function edges(lobes, inside = () => false) {
  const M = 40;
  const out = [];
  const hidden = (i, a) => {
    const c = lobes[i];
    const x = c.x + c.r * Math.cos(a);
    const y = c.y + c.r * Math.sin(a);
    if (inside(x, y)) return true;
    for (let j = 0; j < lobes.length; j++)
      if (j !== i && Math.hypot(x - lobes[j].x, y - lobes[j].y) < lobes[j].r - 1e-6) return true;
    return false;
  };
  lobes.forEach((c, i) => {
    const seen = Array.from({ length: M }, (_, k) => !hidden(i, (k / M) * TAU));
    if (seen.every(Boolean)) return out.push({ i, a: 0, b: TAU, whole: true });
    const meet = (from, to) => {
      for (let n = 0; n < 9; n++) {
        const m = (from + to) / 2;
        if (hidden(i, m) === hidden(i, from)) from = m;
        else to = m;
      }
      return (from + to) / 2;
    };
    for (let k = 0; k < M; k++) {
      if (!seen[k] || seen[(k + M - 1) % M]) continue;
      let e = k;
      while (seen[(e + 1) % M]) e++;
      const [a, b] = [meet(((k - 1) / M) * TAU, (k / M) * TAU), meet((e / M) * TAU, ((e + 1) / M) * TAU)];
      if ((b - a) * c.r > 0.02) out.push({ i, a, b });
    }
  });
  return out;
}

// one pile of billows in one colour. lobes: circles; core: what else is filled, and says what it covers
export function billow(B, lobes, tone, o = {}) {
  const {
    line = 0.02,
    rim = 0.8,
    curl = 0.6,
    shadow = 0.34,
    seed = 1,
    body,
    core,
    gold = 0,
    wind = 0.9,
    echo = false,
  } = o;
  const r = rng(seed);
  const seen = edges(lobes, core?.inside);
  const colour = body ?? tone.body;
  const path = (e, extra = 0, tight = 0) => {
    const c = lobes[e.i];
    const n = Math.max(5, Math.ceil(((e.b - e.a) * c.r) / Math.sqrt(0.011 * c.r)));
    const out = arc(c.x, c.y, c.r, e.a, e.b, Math.min(n, 40));
    const m = Math.ceil(extra * 5.5);
    for (let k = 1; k <= m; k++) {
      const f = (k / m) * extra;
      const q = c.r * (1 - tight * (f / extra)) * Math.exp(-0.05 * f);
      out.push([c.x + q * Math.cos(e.b + f), c.y + q * Math.sin(e.b + f)]);
    }
    return out;
  };
  if (shadow)
    for (const e of seen) {
      const c = lobes[e.i];
      B.turn = [c.x, c.y, wind * 0.35];
      B.dots(path(e), c.r * 0.6, P.indigo, shadow, { side: -1 });
    }
  B.turn = null;
  core?.fill(colour);
  for (const c of lobes) {
    B.turn = [c.x, c.y, wind * 0.35];
    B.disc(c.x, c.y, c.r, colour);
  }
  // each line, with or without a curl at its end
  const lines = seen.map((e) => {
    const c = lobes[e.i];
    const wide = e.b - e.a;
    const big = c.curl ?? (r() < curl && wide > 0.7);
    const pts = big ? path(e, 3.6 + r() * 1.8, 0.8) : path(e, 0.35 + r() * 0.5, 0.12);
    return { e, c, pts: Object.assign(pts, { from: e.a, to: e.b }), big, wide };
  });
  for (const { c, pts, big } of lines) {
    B.turn = [c.x, c.y, wind];
    if (big) {
      const inner = pts.slice(Math.floor(pts.length * 0.4));
      B.dots(
        inner,
        (k) => c.r * 0.42 * (1 - 0.6 * k),
        tone.fold,
        (k) => 0.95 * (1 - k * 0.4),
        { side: -1 },
      );
    }
  }
  for (const { e, c } of lines) {
    B.turn = [c.x, c.y, wind * 0.35];
    B.dots(path(e), (k) => c.r * rim * (0.55 + 0.45 * Math.sin(Math.PI * k)), tone.rim, 1.25, { side: 1 });
  }
  for (const { c, pts, big } of lines) {
    B.turn = [c.x, c.y, wind];
    if (big)
      B.dots(pts.slice(Math.floor(pts.length * 0.42)), (k) => c.r * 0.3 * (1 - 0.5 * k), tone.rim, 0.9, {
        side: 1,
      });
    B.ink(pts, big ? lift(line * 1.15, 0.2) : swell(line, 0.3), tone.line);
    if (echo && !big && c.r > 0.2)
      for (const k of [0.2, 0.36]) {
        const inside = path({ i: lobes.indexOf(c), a: pts.from, b: pts.to }).map(([x, y]) => [
          c.x + (x - c.x) * (1 - k),
          c.y + (y - c.y) * (1 - k),
        ]);
        B.ink(inside.slice(1, -1), swell(line * 0.5, 0.05), tone.line, { strong: 0.55 });
      }
    if (gold) {
      const inside = pts.map(([x, y]) => [c.x + (x - c.x) * (1 - gold), c.y + (y - c.y) * (1 - gold)]);
      B.gold(inside, swell(line * 0.62, 0.15));
    }
  }
  B.turn = null;
}

// a heap of billows about r wide, with more of them on top than underneath
export function heap(x, y, R, seed, { squash = 0.72, n = 9, turn = 0 } = {}) {
  const r = rng(seed);
  const lobes = [{ x, y: y + R * 0.1, r: R * 0.62, curl: false }];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.5 + 1.42 * ((i + 0.5) / n - 0.5)) + turn + (r() - 0.5) * 0.16;
    const q = R * (0.6 + r() * 0.14);
    lobes.push({ x: x + q * Math.cos(a), y: y + q * squash * Math.sin(a), r: R * (0.27 + r() * 0.13) });
  }
  lobes.push({ x: x - R * 0.42, y: y + R * 0.38, r: R * 0.3, curl: false });
  lobes.push({ x: x + R * 0.42, y: y + R * 0.38, r: R * 0.32, curl: false });
  return lobes;
}

// the long flat tail a cloud trails behind it
export function tail(B, x, y, long, high, tone, { line = 0.026, seed = 1, wind = 0.12 } = {}) {
  const r = rng(seed);
  const way = Math.sign(long);
  const end = [x + long, y - high * (0.1 + 0.6 * r())];
  const top = spline(
    [
      [x, y - high * 0.5],
      [x + long * 0.3, y - high * (0.62 + r() * 0.2)],
      [x + long * 0.62, y - high * 0.16],
      end,
    ],
    { n: 9 },
  );
  const low = spline(
    [[x, y + high * 0.5], [x + long * 0.34, y + high * 0.34], [x + long * 0.66, y + high * 0.2], end],
    { n: 9 },
  );
  B.sway = wind;
  B.flat([...top, ...low.slice(0, -1).reverse()], tone.body);
  B.dots(top, high * 0.55, tone.rim, 1.2, { side: way });
  B.dots(low, high * 0.4, tone.fold, 0.7, { side: -way });
  B.ink(top, lift(line, 0.15), tone.line);
  B.ink(low, lift(line, 0.15), tone.line);
  for (const k of [0.34, 0.66]) {
    const n = Math.floor(top.length * (0.55 + 0.3 * r()));
    B.ink(
      top.slice(2, n).map((p, i) => [p[0], p[1] + (low[i + 2][1] - p[1]) * k]),
      swell(line * 0.6, 0.1),
      tone.line,
    );
  }
  B.sway = 0;
}

// a bank: clouds from the back to the front, each in its own colour, each with smaller heaps in front of the big one
export function bank(B, list, { next, tones = TONES, ...o } = {}) {
  list.forEach((c, i) => {
    next?.(c, i);
    const tone = tones[(c.tone ?? i) % tones.length];
    const seed = c.seed ?? Math.abs(Math.round(c.x * 31 + c.y * 17)) + i * 7;
    const r = rng(seed);
    const line = c.line ?? 0.009 + c.r * 0.004;
    const body = (u, v) =>
      mix(tone.body, tone.fold, 0.75 * Math.max(0, Math.min(1, (v - c.y + c.r * 0.25) / (c.r * 1.1))));
    for (const [dx, dy, long, high] of c.tails ?? [])
      tail(B, c.x + dx * c.r, c.y + dy * c.r, long * c.r, high * c.r, tone, { seed: seed + dx * 9, line });
    const parts = [[0, 0, 1, 9]];
    const more = c.more ?? 3;
    for (let k = 0; k < more; k++)
      parts.push([
        (k - (more - 1) / 2) * 0.62 + (r() - 0.5) * 0.2,
        0.32 + 0.16 * (k % 2) + r() * 0.08,
        0.52 + r() * 0.16,
        7,
      ]);
    parts.forEach(([dx, dy, k, n], j) =>
      billow(
        B,
        heap(c.x + dx * c.r, c.y + dy * c.r, c.r * k, seed + j * 11, {
          n,
          squash: c.squash ? (j ? 0.66 : c.squash) : 0.74,
        }),
        tone,
        {
          seed: seed + j,
          line: line * (j ? 0.85 : 1),
          shadow: j ? 0.2 : 0.34,
          body,
          gold: 0.11,
          echo: true,
          ...o,
        },
      ),
    );
  });
}
