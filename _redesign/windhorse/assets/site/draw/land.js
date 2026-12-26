/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The land: snow peaks, blue and green crags, rolling hills, streams, lakes, trees and flowers.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { arc, lengths, lift, spline, swell } from '../paint/brush.js';

const TAU = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smoothly = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const SNOW = {
  top: P.chalk,
  low: P.sky,
  shade: P.azurite,
  line: P.indigo,
  mark: P.deep,
  gold: true,
  strong: 1.25,
};
export const BLUE = {
  top: P.azurite,
  low: P.pale,
  shade: P.indigo,
  line: P.indigo,
  mark: P.deep,
  gold: true,
};
export const GREEN = {
  top: P.malachite,
  low: P.mint,
  shade: P.moss,
  line: P.indigo,
  mark: P.moss,
  gold: true,
};
export const EARTH = { top: P.earth, low: P.blush, shade: P.lac, line: P.soot, mark: P.lac, gold: true };

/* one crag: a tooth of rock with a ridge down the middle and the marks of the brush on either side of it.
   x, y: the middle of its foot; w, h: how wide and high; lean: which way the top goes */
export function crag(B, x, y, w, h, look, { seed = 1, lean = 0, line = 0.014, marks = 5 } = {}) {
  const r = rng(seed);
  const j = (k) => (r() - 0.5) * k;
  const tip = [x + lean * w, y - h];
  // each side comes down in steps: the rock bulges, tucks in, and bulges again further out
  const side = (s) => {
    const out = [];
    const bumps = 3 + Math.floor(r() * 2);
    const slip = r() * 0.12;
    for (let i = 0; i <= 34; i++) {
      const k = i / 34;
      const f = (k ** 0.86 * bumps + slip) % 1;
      const bulge = Math.sin(Math.PI * f) ** 0.7 * (0.055 + 0.05 * k) * smoothly(k * 5);
      const wide = 0.5 * (0.1 * Math.min(1, k * 14) + 0.9 * k ** 0.92);
      out.push([
        x + lean * w * (1 - k) + s * w * (wide + bulge * 0.9),
        y - h * (1 - k) + (k < 0.06 ? (0.06 - k) ** 2 * h * -1.2 : 0),
      ]);
    }
    return out;
  };
  const left = side(-1).reverse();
  const right = side(1);
  left[left.length - 1] = tip;
  const edge = [...left, ...right.slice(1)];
  const tone = (_, v) => mix(look.top, look.low, clamp((v - y + h * 0.92) / (h * 0.92)) ** 1.15);
  B.dots(edge, Math.min(w, h) * 0.16, P.indigo, 0.26, { side: -1 });
  B.flat(edge, tone);
  // the ridge wanders down from the tip
  const ridge = [tip];
  const steps = 6;
  for (let k = 1; k <= steps; k++) {
    const f = k / steps;
    ridge.push([
      tip[0] + (x + w * 0.05 - tip[0]) * f + (k % 2 ? 1 : -1) * w * 0.045 * (0.5 + f) + j(w * 0.04),
      y - h * (1 - f * 0.86),
    ]);
  }
  const back = spline(ridge, { n: 5 });
  const deep = look.strong ?? 1;
  B.dots(
    back,
    (k) => w * (0.12 + 0.24 * k),
    look.shade,
    (k) => 0.82 * deep * (1 - 0.6 * k),
    { side: -1 },
  );
  B.dots(right, w * 0.15, look.shade, 0.5 * deep, { side: 1 });
  B.dots(left, w * 0.1, look.mark, 0.28, { side: 1 });
  // strokes that fall away from the ridge, longer towards the foot
  for (let k = 0; k < marks; k++) {
    const f = 0.14 + (0.74 * (k + 0.5 + j(0.4))) / marks;
    const [a, b] = back[Math.floor(f * (back.length - 1))];
    for (const s of [-1, 1]) {
      if (r() < 0.18) continue;
      const long = w * (0.1 + 0.26 * f) * (0.8 + r() * 0.4);
      const drop = h * (0.1 + 0.1 * r());
      const m = spline(
        [
          [a, b],
          [a + s * long * 0.55, b + drop * 0.5],
          [a + s * long, b + drop * 1.25],
        ],
        { n: 5 },
      );
      B.dots(m, w * 0.07, look.shade, (q) => 0.5 * (1 - q), { side: s > 0 ? 1 : -1 });
      B.ink(m, lift(line * 0.62, 0.05), look.mark, { strong: 0.8 });
    }
  }
  B.ink(back, swell(line * 0.75, 0.3, 0.3), look.mark);
  // and the edge is told again further in, fainter
  for (const [d, how] of [
    [0.05, 0.6],
    [0.1, 0.35],
  ]) {
    B.ink(
      left.slice(3, -6).map(([u, v]) => [u + w * d * (1.4 - (y - v) / h), v + h * d * 0.35]),
      swell(line * 0.45, 0.05),
      look.mark,
      { strong: how },
    );
    B.ink(
      right.slice(6, -3).map(([u, v]) => [u - w * d * (1.4 - (y - v) / h), v + h * d * 0.35]),
      swell(line * 0.45, 0.05),
      look.mark,
      { strong: how },
    );
  }
  B.ink(edge, swell(line, 0.4), look.line);
  if (look.gold) {
    B.gold(
      left.slice(6, -1).map(([u, v]) => [u + w * 0.022, v + h * 0.012]),
      swell(line * 0.55, 0.1),
    );
    B.gold(
      right.slice(1, -8).map(([u, v]) => [u - w * 0.022, v + h * 0.012]),
      swell(line * 0.55, 0.1),
    );
  }
}

// a mountain: crags from the back to the front, the highest in the middle
export function mountain(B, x, y, w, h, look, { seed = 1, n = 9, line } = {}) {
  const r = rng(seed);
  const list = [{ x, y, w: w * 0.62, h, k: 0 }];
  for (let i = 1; i < n; i++) {
    const s = i % 2 ? -1 : 1;
    const f = Math.ceil(i / 2) / Math.ceil((n - 1) / 2);
    const high = h * (0.84 - 0.56 * f) * (0.86 + r() * 0.28);
    list.push({
      x: x + s * w * (0.1 + 0.36 * f) * (0.9 + r() * 0.2),
      y: y + h * 0.02 * i,
      w: high * (0.62 + r() * 0.3) * (w / h) * 0.85,
      h: high,
      k: i,
    });
  }
  list.forEach((c, i) =>
    crag(B, c.x, c.y, c.w, c.h, Array.isArray(look) ? look[i % look.length] : look, {
      seed: seed * 7 + i,
      lean: (r() - 0.5) * 0.16,
      line,
      marks: i < 3 ? 6 : 4,
    }),
  );
}

// blades of grass, a small fan of quick strokes
export function tuft(B, x, y, s, colour, r) {
  const n = 4 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 1.7 + (r() - 0.5) * 0.25;
    const l = s * (0.6 + r() * 0.6);
    B.ink(
      [
        [x + a * s * 0.12, y],
        [x + a * l * 0.42, y - l * 0.62],
        [x + a * l * 0.95, y - l * (1 - 0.25 * Math.abs(a))],
      ],
      lift(s * 0.075, 0.05),
      colour,
    );
  }
}
// five round petals and a gold eye
export function flower(B, x, y, s, colour, r) {
  const turn = r() * TAU;
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * TAU;
    B.disc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.45, s * 0.42, colour, { n: 9 });
  }
  B.disc(x, y, s * 0.24, P.orpiment, { n: 7 });
}

// a rolling hill. ridge: its upper edge, from left to right; low: how far down it goes
export function hill(
  B,
  ridge,
  low,
  {
    seed = 1,
    top = P.leaf,
    foot = P.malachite,
    line = 0.014,
    tufts = 26,
    flowers = 8,
    folds = 3,
    shade = P.moss,
  } = {},
) {
  const r = rng(seed);
  const edge = spline(ridge, { n: 10 });
  const [x0, x1] = [edge[0][0], edge.at(-1)[0]];
  const crest = Math.min(...edge.map((p) => p[1]));
  const loop = [...edge, [x1, low], [x0, low]];
  const L = lengths(edge);
  B.dots(edge, 0.5, P.indigo, 0.3, { side: -1 });
  B.flat(loop, (_, v) => mix(top, foot, clamp((v - crest) / (low - crest)) ** 0.7));
  B.dots(edge, (low - crest) * 0.34, P.mint, 0.75, { side: 1 });
  // folds: slopes that come forward, each dark behind and light in front
  for (let i = 0; i < folds; i++) {
    const f = (i + 0.5 + (r() - 0.5) * 0.6) / folds;
    const [a, b] = edge[Math.floor(f * (edge.length - 1))];
    const s = r() < 0.5 ? -1 : 1;
    const w = (x1 - x0) * (0.16 + r() * 0.14);
    const d = (low - b) * (0.5 + r() * 0.35);
    const fold = spline(
      [
        [a, b + 0.05],
        [a + s * w * 0.35, b + d * 0.24],
        [a + s * w * 0.62, b + d * 0.62],
        [a + s * w * 1.05, b + d],
      ],
      { n: 9 },
    );
    B.dots(fold, (k) => d * 0.3 * Math.sin(Math.PI * Math.min(1, k + 0.12)), shade, 0.62, {
      side: s > 0 ? -1 : 1,
    });
    B.dots(fold, (k) => d * 0.24 * Math.sin(Math.PI * Math.min(1, k + 0.12)), P.mint, 0.5, {
      side: s > 0 ? 1 : -1,
    });
    B.ink(fold, swell(line * 0.8, 0.1), shade);
    for (let k = 0; k < tufts / folds / 3; k++) {
      const p = fold[Math.floor(r() * fold.length)];
      tuft(B, p[0], p[1] + 0.02, 0.1 + r() * 0.09, shade, r);
    }
  }
  B.ink(edge, swell(line, 0.5), P.indigo);
  for (let i = 0; i < tufts; i++) {
    const want = r() * L.at(-1);
    const p = edge[L.findIndex((l) => l >= want)];
    tuft(B, p[0], p[1] + 0.02, 0.09 + r() * 0.13, r() < 0.6 ? P.moss : P.indigo, r);
  }
  for (let i = 0; i < flowers; i++) {
    const p = edge[Math.floor(r() * edge.length)];
    const y = p[1] + 0.2 + r() * (low - p[1]) * 0.7;
    if (y < low - 0.1)
      flower(B, p[0], y, 0.055 + r() * 0.03, [P.chalk, P.blush, P.rose, P.minium][Math.floor(r() * 4)], r);
  }
}

// a tree with a round head full of leaves, and blossom in it
export function tree(
  B,
  x,
  y,
  s,
  { seed = 1, dark = P.moss, mid = P.malachite, blossom = P.blush, line = 0.017, heads = 5 } = {},
) {
  const r = rng(seed);
  const top = [x + (r() - 0.5) * s * 0.2, y - s * 0.55];
  const trunk = (k) => s * (0.075 - 0.035 * k);
  const stem = spline([[x, y], [x + s * 0.05, y - s * 0.18], [x - s * 0.03, y - s * 0.38], top], { n: 6 });
  B.ink(stem, trunk, P.earth);
  B.dots(stem, (k) => trunk(k) * 1.0, P.soot, 0.7, { side: 1 });
  const crowns = [];
  for (let i = 0; i < heads; i++) {
    const a = -Math.PI * (0.5 + 1.25 * ((i + 0.5) / heads - 0.5));
    crowns.push([top[0] + Math.cos(a) * s * 0.26, top[1] + Math.sin(a) * s * 0.24, s * (0.2 + r() * 0.05)]);
  }
  crowns.push([top[0], top[1] - s * 0.1, s * 0.25]);
  crowns.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, R] of crowns) {
    B.turn = [cx, cy + R, 0.12];
    const ring = arc(cx, cy, R, 0, TAU, 18, 0.86).slice(0, -1);
    B.flat(ring, (_, v) => mix(mid, dark, clamp((v - cy + R * 0.7) / (R * 1.4))));
    B.dots([...ring, ring[0]], R * 0.4, P.indigo, 0.35, { side: -1 });
    B.dots([...ring, ring[0]], R * 0.7, P.leaf, 0.35, { side: 1 });
    for (let i = 0; i < 34; i++) {
      const a = r() * TAU;
      const q = Math.sqrt(r()) * R * 0.95;
      const [u, v] = [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.86];
      const d = Math.atan2(v - cy, u - cx) + (r() - 0.5);
      const l = R * 0.17;
      const c = r() < 0.4 ? P.leaf : r() < 0.5 ? P.indigo : dark;
      B.ink(
        [
          [u, v],
          [u + Math.cos(d) * l * 0.5, v + Math.sin(d) * l * 0.5],
          [u + Math.cos(d) * l, v + Math.sin(d) * l],
        ],
        swell(R * 0.045, 0.1),
        c,
      );
    }
    B.ink(arc(cx, cy, R, Math.PI * 1.05, TAU * 0.98, 14, 0.86), swell(line * 0.8, 0.1), P.indigo);
    for (let i = 0; i < 3 && blossom; i++) {
      const a = r() * TAU;
      const q = r() * R * 0.75;
      flower(B, cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.86, R * 0.15, blossom, r);
    }
  }
  B.turn = null;
}

// a stream or a fall: water running along a line between two banks
export function stream(B, line, width, { banks = true, colour = P.pale } = {}) {
  const course = spline(line, { n: 12 });
  const w = typeof width === 'function' ? width : () => width;
  B.water(course, w, colour);
  if (!banks) return;
  const L = lengths(course);
  for (const s of [-1, 1]) {
    const side = course.map((p, i) => {
      const a = course[Math.max(0, i - 1)];
      const b = course[Math.min(course.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const q = w(L[i] / L.at(-1)) * s;
      return [p[0] - ((b[1] - a[1]) / l) * q, p[1] + ((b[0] - a[0]) / l) * q];
    });
    B.ink(side, swell(0.018, 0.5), P.indigo);
  }
}

// still water, covered in small waves like the scales of a fish
export function lake(
  B,
  loop,
  { seed = 1, gap = 0.36, colour = P.pale, foot = P.sky, wave = P.azurite } = {},
) {
  const r = rng(seed);
  const [y0, y1] = [Math.min(...loop.map((p) => p[1])), Math.max(...loop.map((p) => p[1]))];
  const inside = (x, y) => {
    let on = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [[a, b], [c, d]] = [loop[i], loop[j]];
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
    }
    return on;
  };
  B.flat(loop, (_, v) => mix(foot, colour, clamp((v - y0) / (y1 - y0))));
  B.dots([...loop, loop[0]], 0.35, P.deep, 0.5, { side: 1 });
  const [x0, x1] = [Math.min(...loop.map((p) => p[0])), Math.max(...loop.map((p) => p[0]))];
  let row = 0;
  for (let y = y0 + gap * 0.4; y < y1; y += gap * 0.42, row++)
    for (let x = x0 + (row % 2) * gap * 0.5; x < x1; x += gap) {
      const s = gap * (0.44 + r() * 0.08);
      const [u, v] = [x + (r() - 0.5) * gap * 0.2, y + (r() - 0.5) * gap * 0.1];
      if (!inside(u - s, v) || !inside(u + s, v) || !inside(u, v - s * 0.6)) continue;
      B.turn = [u, v, 0.12];
      for (const [k, c, w] of [
        [1, wave, 0.013],
        [0.66, P.chalk, 0.02],
        [0.36, wave, 0.009],
      ])
        B.ink(arc(u, v, s * k, Math.PI * 1.08, Math.PI * 1.92, 7, 0.62), swell(w, 0.05), c, { strong: 0.8 });
    }
  B.turn = null;
}

// far hills: smooth cones, dark along the top and fading to nothing at the foot, one behind another
export function cones(B, list, { line = 0.012, seed = 1, trees = 5 } = {}) {
  const r = rng(seed);
  for (const { x, y, w, h, look, lean = 0 } of list) {
    const j = () => 0.94 + r() * 0.12;
    const edge = spline(
      [
        [x - w * 0.62, y],
        [x - w * 0.4 * j(), y - h * 0.24],
        [x - w * 0.27 * j() + lean * w * 0.4, y - h * 0.55 * j()],
        [x - w * 0.13 * j() + lean * w * 0.8, y - h * 0.87],
        [x + lean * w, y - h],
        [x + w * 0.14 * j() + lean * w * 0.8, y - h * 0.86],
        [x + w * 0.25 * j() + lean * w * 0.4, y - h * 0.58 * j()],
        [x + w * 0.42 * j(), y - h * 0.26],
        [x + w * 0.62, y],
      ],
      { n: 8 },
    );
    B.dots(edge, 0.22, P.indigo, 0.24, { side: -1 });
    B.flat(edge, (_, v) => mix(look.top, look.low, clamp((v - y + h) / h) ** 0.75));
    B.dots(edge, (k) => Math.min(w, h) * (0.16 + 0.16 * Math.sin(Math.PI * k)), look.shade, 0.75, {
      side: 1,
    });
    for (const [d, how] of [
      [0.12, 0.5],
      [0.24, 0.32],
    ]) {
      const inside = edge
        .slice(8, -8)
        .map(([u, v]) => [x + lean * w * 0.5 + (u - x - lean * w * 0.5) * (1 - d * 1.5), v + h * d]);
      B.ink(inside, swell(line * 0.6, 0.05), look.mark, { strong: how });
    }
    B.ink(edge, swell(line, 0.3), look.line);
    if (look.gold)
      B.gold(
        edge.slice(12, -12).map(([u, v]) => [u, v + 0.035]),
        swell(line * 0.55, 0.05),
      );
    for (let i = 0; i < trees; i++) {
      const p = edge[Math.floor((0.14 + 0.72 * r()) * edge.length)];
      sapling(B, p[0], p[1] + 0.02, 0.1 + r() * 0.13, r() < 0.6 ? look.shade : P.indigo, r);
    }
  }
}
// a small dark tree far away: a stem and three or four dabs
function sapling(B, x, y, s, colour, r) {
  B.ink(
    [
      [x, y],
      [x + s * 0.05, y - s * 0.6],
      [x, y - s * 1.1],
    ],
    lift(s * 0.07, 0.3),
    colour,
  );
  for (let i = 0; i < 6; i++)
    B.disc(x + (r() - 0.5) * s * 0.6, y - s * (0.55 + r() * 0.65), s * (0.13 + r() * 0.09), colour, {
      n: 7,
      squash: 0.7,
    });
}
