// The kingdom itself: four islands, the walls that spell things, and everything that stands on them.
// Every piece says how many seconds into its island's age it goes up. Scrolling is what makes an island older (scene.js).
import { clamp, mix, smooth, fbm, noise, rng, TAU } from '../kit/shape.js';
import { Island, stamp, lamp, road, groundAt, hex } from './engine.js';
import { before, tiles, game } from '../words.js';

/* letters on a grid of blocks */
const F = {
  P: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.|XX.....|XX.....|XX.....',
  R: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.|XX.XXX.|XX..XXX|XX...XX',
  A: '..XXX..|.XXXXX.|XXX.XXX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|XX...XX|XX...XX|XX...XX',
  N: 'XX...XX|XXX..XX|XXX..XX|XXXX.XX|XX.X.XX|XX.XXXX|XX..XXX|XX..XXX|XX...XX|XX...XX',
  V: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXX.XXX|.XX.XX.|.XXXXX.|..XXX..|...X...',
  G: '.XXXXXX|XXXXXXX|XX.....|XX.....|XX..XXX|XX..XXX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  C: '.XXXXXX|XXXXXXX|XX.....|XX.....|XX.....|XX.....|XX.....|XX.....|XXXXXXX|.XXXXXX',
  T: 'XXXXXX|XXXXXX|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..',
  E: 'XXXXXX|XXXXXX|XX....|XX....|XXXXX.|XXXXX.|XX....|XX....|XXXXXX|XXXXXX',
  L: 'XX....|XX....|XX....|XX....|XX....|XX....|XX....|XX....|XXXXXX|XXXXXX',
  K: 'XX...XX|XX..XXX|XX.XXX.|XXXXX..|XXXX...|XXXX...|XXXXX..|XX.XXX.|XX..XXX|XX...XX',
  S: '.XXXXXX|XXXXXXX|XX.....|XX.....|XXXXXX.|.XXXXXX|.....XX|.....XX|XXXXXXX|XXXXXX.',
  B: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XXXXXX.|XXXXXX.|XX...XX|XX...XX|XXXXXXX|XXXXXX.',
  D: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.',
  F: 'XXXXXX|XXXXXX|XX....|XX....|XXXXX.|XXXXX.|XX....|XX....|XX....|XX....',
  H: 'XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX',
  J: '....XX|....XX|....XX|....XX|....XX|....XX|XX..XX|XX..XX|XXXXXX|.XXXX.',
  M: 'XX....XX|XXX..XXX|XXXXXXXX|XXXXXXXX|XX.XX.XX|XX.XX.XX|XX....XX|XX....XX|XX....XX|XX....XX',
  O: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  Q: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX.XXXX|XX..XXX|XXXXXXX|.XXXX.X',
  U: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  X: 'XX...XX|XX...XX|XXX.XXX|.XXXXX.|..XXX..|..XXX..|.XXXXX.|XXX.XXX|XX...XX|XX...XX',
  Y: 'XX..XX|XX..XX|XX..XX|XX..XX|XXXXXX|.XXXX.|..XX..|..XX..|..XX..|..XX..',
  Z: 'XXXXXXX|XXXXXXX|....XXX|...XXX.|..XXX..|.XXX...|XXX....|XX.....|XXXXXXX|XXXXXXX',
  W: 'XX....XX|XX....XX|XX....XX|XX.XX.XX|XX.XX.XX|XX.XX.XX|XX.XX.XX|XXXXXXXX|.XXXXXX.|.XX..XX.',
  I: 'XX|XX|XX|XX|XX|XX|XX|XX|XX|XX',
  4: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|.....XX|.....XX|.....XX',
  0: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
};
export const cells = (word, gap = 1.5) => {
  const out = [];
  let x = 0;
  [...word].forEach((l, k) => {
    const rows = F[l].split('|');
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (r[i] === 'X') out.push({ x: x + i, y: 9 - j, k });
    });
    x += rows[0].length + gap;
  });
  out.width = x - gap;
  return out;
};
function blocks(word) {
  // the same, joined into as few big blocks as possible
  let x = 0;
  const out = [];
  [...word].forEach((l, k) => {
    const g = F[l].split('|').map((r) => [...r].map((c) => c === 'X')),
      w = g[0].length,
      used = g.map((r) => r.map(() => false)),
      at = (i, j) => g[j]?.[i] && !used[j][i];
    for (;;) {
      let best = null;
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < w; i++)
          if (at(i, j)) {
            let W = 99;
            for (let h = 0; at(i, j + h); h++) {
              let q = 0;
              while (q < W && at(i + q, j + h)) q++;
              W = Math.min(W, q);
              const s = W * (h + 1) + (h > 5 ? 4 : 0);
              if (!best || s > best.s) best = { s, i, j, w: W, h: h + 1 };
            }
          }
      if (!best) break;
      for (let b = 0; b < best.h; b++) for (let a = 0; a < best.w; a++) used[best.j + b][best.i + a] = true;
      out.push({
        x: x + best.i,
        y: 10 - best.j - best.h,
        w: best.w,
        h: best.h,
        k,
        top: Array.from({ length: best.w }, (_, a) => !g[best.j - 1]?.[best.i + a]),
      });
    }
    x += w + 1.5;
  });
  out.width = x - 1.5;
  return out;
}

export const wide = (w) => cells(w).width;
/* a wall that spells a word. along 'x' faces down-left, along 'z' faces down-right */
export const marks = []; // where every word made of buildings sits in the picture: [left, right, bottom, top] in ground units, so clouds and the dragon can keep off them
function mark(...at) {
  const s = at.map(([x, y, z]) => (x - z) * 0.7071),
    v = at.map(([x, y, z]) => y * 0.866 - (x + z) * 0.3536);
  marks.push([Math.min(...s), Math.max(...s), Math.min(...v), Math.max(...v)]);
}
export function wall(
  I,
  word,
  {
    x,
    z,
    y = 1,
    along = 'x',
    c = 0.8,
    depth = 1.25,
    stone = '#ffe7b8',
    kind = 13,
    crown = true,
    delay = 1,
    snow = false,
    lit = true,
    look = 0,
    r = rng(word.length * 7),
  },
) {
  const put = (shape, a, b, d, sa, sb, sd, col, k, t, o = {}) =>
      along === 'x'
        ? I.put(shape, x + a, y + b, z - d, sa, sb, sd, col, k, t, o)
        : I.put(shape, x - d, y + b, z - a, sd, sb, sa, col, k, t, {
            ...o,
            ry: (o.ry || 0) + (o.turn ? Math.PI / 2 : 0),
          }),
    base = hex(stone),
    L = wide(word) * c;
  if (along === 'x') mark([x, y, z], [x, y + 10 * c, z], [x + L, y, z], [x + L, y + 10 * c, z]);
  else mark([x, y, z], [x, y + 10 * c, z], [x, y, z - L], [x, y + 10 * c, z - L]);
  for (const b of blocks(word)) {
    const t = delay + b.k * 0.06 + b.y * 0.02,
      shade = mix(0.97, 1.03, r()),
      col = base.map((v) => v * shade),
      a0 = b.x * c,
      w = b.w * c,
      y0 = b.y * c,
      h = b.h * c,
      top = y0 + h;
    put('box', a0 + w / 2, y0, depth / 2, w, h, depth, col, kind, t, {
      glow: look * 2 + (along === 'x' ? 0 : 1),
    });
    if (along === 'x') stamp(x + a0, z - depth, x + a0 + w, z, y + top);
    else stamp(x - depth, z - a0 - w, x, z - a0, y + top);
    if (snow)
      b.top.forEach((o, i) => {
        if (o)
          put('box', a0 + (i + 0.5) * c, top, depth / 2, c * 1.02, 0.16, depth + 0.1, '#f6f9ff', 2, t + 0.2);
      });
    if (crown && b.y + b.h > 9)
      b.top.forEach((o, i) => {
        if (!o) return;
        for (const s of [0.25])
          for (const d of [0.1, depth - 0.1])
            put('box', a0 + (i + s) * c, top, d, c * 0.5, 0.24, 0.2, col, kind, t + 0.18, {
              glow: look * 2 + (along === 'x' ? 0 : 1),
            });
      });
    if (lit && b.w === 2 && b.h > 2)
      for (let j = 1.4; j < b.h - 0.9; j += 2.1) {
        if (r() < 0.8) put('box', a0 + w / 2, y0 + j * c, -0.02, 0.22, 0.4, 0.06, '#2d3560', 5, t + 0.2);
      }
    if (lit && b.w > 3)
      for (let i = 1.4; i < b.w - 0.7; i += 2)
        if (r() < 0.5)
          put('box', a0 + i * c, y0 + (b.h / 2 - 0.45) * c, -0.02, 0.2, 0.36, 0.06, '#2d3560', 5, t + 0.2);
    if (crown && b.y === 0 && b.w === 2 && r() < 0.6) {
      put('box', a0 + w / 2, 0, -0.03, 0.5, 0.78, 0.1, '#5a3547', 6, t + 0.2);
      put(
        'box',
        a0 + w / 2,
        0.78,
        -0.03,
        0.64,
        0.1,
        0.14,
        col.map((v) => v * 0.9),
        2,
        t + 0.2,
      );
    }
  }
}
export const flag = (I, x, y, z, c = '#ff5a5f', t = 2, h = 2.2, s = 1) => {
  I.put('can', x, y, z, 0.07, h, 0.07, '#6b4a3a', 2, t);
  I.put('box', x + 0.5 * s, y + h - 0.72 * s, z, 1 * s, 0.62 * s, 0.05, c, 9, t + 0.1, { sway: 0.05 });
  I.put('bead', x, y + h + 0.05, z, 0.17, 0.17, 0.17, '#ffd257', 2, t);
};
export function house(
  I,
  x,
  z,
  y,
  {
    w = 2,
    d = 2.4,
    h = 1.5,
    wall = '#fff3ea',
    roof = '#3f63d8',
    rh = 1.15,
    t = 2,
    turn = false,
    r = Math.random,
    kind = 4,
    beam = false,
    smoke = null,
    mark = true,
  } = {},
) {
  I.put('box', x, y - 0.4, z, w, h + 0.4, d, wall, 2, t);
  I.put('box', x, y - 0.3, z, w + 0.1, 0.46, d + 0.1, '#c9b3a6', 3, t);
  const L = turn ? w : d,
    S = turn ? d : w;
  I.put('gable', x, y + h, z, S + 0.4, rh, L + 0.34, roof, kind, t + 0.12, { ry: turn ? Math.PI / 2 : 0 });
  I.put(
    'box',
    x,
    y + h + rh - 0.07,
    z,
    turn ? L + 0.4 : 0.14,
    0.12,
    turn ? 0.14 : L + 0.4,
    '#fff1e4',
    2,
    t + 0.14,
  );
  const cx = turn ? x - w * 0.28 : x + w * 0.22,
    cz = turn ? z + d * 0.2 : z - d * 0.28;
  I.put('box', cx, y + h + rh * 0.35, cz, 0.32, rh * 0.85, 0.32, '#a86a5b', 3, t + 0.16);
  I.put('box', cx, y + h + rh * 1.2, cz, 0.42, 0.1, 0.42, '#8b5148', 2, t + 0.16);
  if (smoke) smoke.push([cx, y + h + rh * 1.3, cz]);
  const shut = r() < 0.5 ? ['#3e9d7b', '#e2574c', '#4a6fd6', '#e0a13a'][(r() * 4) | 0] : null,
    box = r() < 0.45,
    win = (a, b, face) => {
      const X = face ? x + w / 2 : x + a,
        Z = face ? z + a : z + d / 2,
        q = (o, e, p, sa, sh, sd, c, k) =>
          face
            ? I.put('box', X + p, y + b + e, Z + o, sd, sh, sa, c, k, t + 0.15)
            : I.put('box', X + o, y + b + e, Z + p, sa, sh, sd, c, k, t + 0.15);
      q(0, -0.05, 0.01, 0.46, 0.56, 0.05, '#fffaf0', 2);
      q(0, 0, 0.03, 0.34, 0.46, 0.05, '#2d3560', 5);
      if (shut) for (const s of [-1, 1]) q(s * 0.27, -0.02, 0.03, 0.13, 0.5, 0.06, shut, 6);
      if (box) {
        q(0, -0.16, 0.1, 0.46, 0.14, 0.16, '#8b5a3c', 6);
        for (const o of [-0.14, 0, 0.14])
          face
            ? I.put(
                'bead',
                X + 0.12,
                y + b + 0.03,
                Z + o,
                0.17,
                0.15,
                0.17,
                ['#ff94ad', '#ff5a5f', '#ffd257'][Math.round(o * 7) + 1],
                7,
                t + 0.2,
              )
            : I.put(
                'bead',
                X + o,
                y + b + 0.03,
                Z + 0.12,
                0.17,
                0.15,
                0.17,
                ['#ff94ad', '#ff5a5f', '#ffd257'][Math.round(o * 7) + 1],
                7,
                t + 0.2,
              );
      }
    };
  for (let b = 0.66; b < h - 0.4; b += 0.95) {
    for (let a = -w / 2 + 0.45; a < w / 2 - 0.2; a += 0.8) if (b > 1 || Math.abs(a) > 0.3) win(a, b, 0);
    for (let a = -d / 2 + 0.5; a < d / 2 - 0.2; a += 0.85) win(a, b, 1);
  }
  I.put('box', x, y, z + d / 2, 0.54, 0.98, 0.06, '#fffaf0', 2, t + 0.15);
  I.put('box', x, y, z + d / 2 + 0.02, 0.42, 0.88, 0.08, '#6d3f52', 6, t + 0.15);
  I.put('box', x, y - 0.02, z + d / 2 + 0.16, 0.6, 0.1, 0.3, '#d9c4b4', 2, t + 0.15);
  if (beam) {
    const c = '#6b4438';
    I.put('box', x, y + h * 0.52, z + d / 2 + 0.01, w, 0.09, 0.05, c, 6, t + 0.15);
    I.put('box', x + w / 2 + 0.01, y + h * 0.52, z, 0.05, 0.09, d, c, 6, t + 0.15);
    for (const s of [-1, 1]) {
      I.put('box', x + s * (w / 2 - 0.05), y, z + d / 2 + 0.01, 0.1, h, 0.05, c, 6, t + 0.15);
      I.put('box', x + w / 2 + 0.01, y, z + s * (d / 2 - 0.05), 0.05, h, 0.1, c, 6, t + 0.15);
    }
  }
  if (mark) stamp(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h + rh * 0.4);
}
export function tower(
  I,
  x,
  z,
  y,
  r,
  h,
  {
    stone = '#fff0ee',
    roof = '#3f63d8',
    rh = r * 2.6,
    t = 2,
    flagged = null,
    round = true,
    kind = 4,
    ring = true,
    storeys = 1,
    dt = 0.16,
  } = {},
) {
  const top = t + (storeys - 1) * dt;
  for (let i = 0; i < storeys; i++) {
    const a = -0.5 + ((h + 0.5) * i) / storeys,
      b = -0.5 + ((h + 0.5) * (i + 1)) / storeys;
    I.put(round ? 'can' : 'box', x, y + a, z, r * 2, b - a, r * 2, stone, 3, t + i * dt);
    if (i)
      I.put(round ? 'can' : 'box', x, y + a - 0.06, z, r * 2.14, 0.14, r * 2.14, '#e9cfc8', 2, t + i * dt);
  }
  if (ring) {
    I.put(round ? 'can' : 'box', x, y + h, z, r * 2.5, 0.42, r * 2.5, stone, 3, top + 0.08);
    const n = round ? 8 : 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.2;
      I.put(
        'box',
        x + Math.cos(a) * r * 1.12,
        y + h + 0.42,
        z + Math.sin(a) * r * 1.12,
        0.26 * Math.min(1, r + 0.2),
        0.28,
        0.26 * Math.min(1, r + 0.2),
        stone,
        2,
        top + 0.14,
        { ry: -a },
      );
    }
  }
  if (roof)
    I.put(
      round ? 'cone' : 'pyr',
      x,
      y + h + (ring ? 0.42 : 0),
      z,
      r * 2.25,
      rh,
      r * 2.25,
      roof,
      kind,
      top + 0.16,
    );
  if (flagged) flag(I, x, y + h + rh + (ring ? 0.2 : 0), z, flagged, top + 0.3, 1.2, 0.75);
  for (let b = 1; b < h - 0.4; b += 1.4) {
    const T = t + Math.floor(((b + 0.5) / (h + 0.5)) * storeys) * dt + 0.14;
    I.put('box', x + (b % 2 ? 0.1 : -0.15) * r, y + b, z + r - 0.01, 0.26, 0.52, 0.08, '#2d3560', 5, T);
    I.put('box', x + r - 0.01, y + b + 0.4, z + (b % 2 ? -0.1 : 0.15) * r, 0.08, 0.52, 0.26, '#2d3560', 5, T);
  }
  stamp(x - r, z - r, x + r, z + r, y + h);
}
export const tree = (I, x, z, y, s = 1, kind = 'round', t = 1.5, r = Math.random) => {
  const o = { sway: 0.012 };
  if (kind === 'tall') {
    I.put('can', x, y, z, 0.18 * s, 0.5 * s, 0.18 * s, '#6b4a3a', 2, t);
    I.put('puff', x, y + 1.6 * s, z, 0.95 * s, 2.9 * s, 0.95 * s, r() < 0.5 ? '#2f7d57' : '#38895c', 7, t, o);
  } else if (kind === 'pine' || kind === 'snow') {
    I.put('can', x, y, z, 0.2 * s, 0.6 * s, 0.2 * s, '#5b4040', 2, t);
    for (let i = 0; i < 3; i++)
      I.put(
        'cone',
        x,
        y + (0.45 + i * 0.62) * s,
        z,
        (1.7 - i * 0.42) * s,
        1.15 * s,
        (1.7 - i * 0.42) * s,
        kind === 'snow' ? (i ? '#dfe9f7' : '#4b8a86') : i % 2 ? '#2f7a63' : '#2a6f5a',
        7,
        t + i * 0.06,
        o,
      );
  } else if (kind === 'cactus') {
    I.put('can', x, y, z, 0.34 * s, 1.7 * s, 0.34 * s, '#5fa66a', 2, t);
    I.put('can', x + 0.32 * s, y + 0.7 * s, z, 0.22 * s, 0.7 * s, 0.22 * s, '#5fa66a', 2, t + 0.1);
    I.put('bead', x, y + 1.7 * s, z, 0.34 * s, 0.3 * s, 0.34 * s, '#5fa66a', 7, t + 0.1);
    I.put('bead', x, y + 1.88 * s, z, 0.2 * s, 0.16 * s, 0.2 * s, '#ff94ad', 7, t + 0.15);
  } else {
    const c =
      kind === 'blossom'
        ? ['#ffa9bd', '#ff94ad', '#ffc3cf']
        : kind === 'gold'
          ? ['#f3b23f', '#e98f3a', '#f7c862']
          : ['#5fae4e', '#4e9f4a', '#7cc25c'];
    I.put('can', x, y, z, 0.22 * s, 0.9 * s, 0.22 * s, '#6b4a3a', 2, t);
    for (let i = 0; i < 4; i++) {
      const a = i * 2.4 + r(),
        q = i ? 0.42 : 0;
      I.put(
        'puff',
        x + Math.cos(a) * q * s,
        y + (1.35 + (i ? r() * 0.5 : 0.35)) * s,
        z + Math.sin(a) * q * s,
        (1.25 - i * 0.12) * s,
        (1.15 - i * 0.1) * s,
        (1.25 - i * 0.12) * s,
        c[i % 3],
        7,
        t + i * 0.03,
        o,
      );
    }
  }
};

/* the small things a town is made of. "at" gives a put() that is turned to face the way you want: 0 faces down-left, 1 faces down-right */
const at = (I, x, y, z, face, t) => {
  const a = (face * Math.PI) / 2,
    c = Math.cos(a),
    s = Math.sin(a);
  return (shape, X, Y, Z, sx, sy, sz, col, kind = 2, o = {}) =>
    I.put(shape, x + X * c + Z * s, y + Y, z - X * s + Z * c, sx, sy, sz, col, kind, t + (o.t || 0), {
      ...o,
      ry: a + (o.ry || 0),
    });
};
const beam = (I, a, b, w, col, kind, t) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    L = Math.hypot(...d);
  I.put('box', ...a, w, L, w, col, kind, t, { rx: Math.acos(d[1] / L), ry: Math.atan2(d[0], d[2]) });
};
export function stall(I, x, z, y, face, col, goods, t, R) {
  const p = at(I, x, y, z, face, t);
  for (const a of [-0.92, 0.92]) {
    p('box', a, 0, 0.5, 0.08, 1.62, 0.08, '#8b5a3c', 6);
    p('box', a, 0, -0.5, 0.08, 2, 0.08, '#8b5a3c', 6);
  }
  p('box', 0, 0, 0.3, 1.8, 0.66, 0.56, '#b07a4e', 6);
  p('box', 0, 0.66, 0.3, 1.94, 0.08, 0.7, '#d9a771', 6);
  for (let i = 0; i < 6; i++) {
    p('box', -0.85 + i * 0.34, 1.98, -0.62, 0.34, 1.5, 0.07, i % 2 ? '#fffaf0' : col, 9, {
      t: 0.1,
      rx: 1.86,
    });
    p('box', -0.85 + i * 0.34, 1.4, 0.82, 0.34, 0.2, 0.05, i % 2 ? '#fffaf0' : col, 9, { t: 0.1 });
  }
  goods.forEach((g, i) => {
    for (let j = 0; j < 7; j++)
      p(
        g[1] || 'bead',
        -0.72 + ((i + 0.5) * 1.5) / goods.length + ((j % 3) - 1) * 0.13,
        0.74 + (j > 4 ? 0.13 : 0),
        0.18 + Math.floor(j / 3) * 0.16,
        g[2] || 0.2,
        g[3] || 0.2,
        g[2] || 0.2,
        g[0],
        2,
        { t: 0.15 + j * 0.01 },
      );
  });
  for (let i = 0; i < 2; i++) {
    p('box', 1.35 + (i % 2) * 0.1, i * 0.42, 0.4 - i * 0.1, 0.56, 0.42, 0.5, i ? '#c08a58' : '#a8744a', 6, {
      t: 0.1,
      ry: R() * 0.5,
    });
  }
  stamp(x - 0.9, z - 0.6, x + 0.9, z + 0.6, y + 0.7);
}
export function washing(I, a, b, h, t, R, cold) {
  for (const [x, y, z] of [a, b]) {
    I.put('can', x, y, z, 0.1, h + 0.1, 0.1, '#8b5a3c', 6, t);
  }
  const A = [a[0], a[1] + h, a[2]],
    B = [b[0], b[1] + h, b[2]],
    L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]),
    n = Math.floor(L / 0.62);
  beam(I, A, B, 0.04, '#fffaf0', 2, t);
  const cs = ['#ffffff', '#ff5a5f', '#ffffff', '#4a6fd6', '#ffd257', '#ffffff', '#5fbf9a', '#ff94ad'];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.75) / (n + 0.5),
      w = 0.36 + R() * 0.16,
      q = 0.5 + R() * 0.42,
      c = cs[(R() * 8) | 0],
      X = mix(A[0], B[0], k),
      Z = mix(A[2], B[2], k),
      Y = mix(A[1], B[1], k),
      o = { ry, sway: cold ? -0.01 : -0.2 };
    I.put('box', X, Y - q, Z, w, q, 0.05, c, 9, t + 0.12 + i * 0.03, o);
    if (R() < 0.4) I.put('box', X, Y - 0.24, Z, w + 0.34, 0.2, 0.05, c, 9, t + 0.12 + i * 0.03, o);
  }
}
export function scaffold(I, acts, id, x, z, y, face, w, h, t, d = 0.9) {
  const p = at(I, x, y, z, face, t),
    a0 = (face * Math.PI) / 2,
    c = Math.cos(a0),
    s = Math.sin(a0),
    n = Math.max(1, Math.round(w / 1.3)),
    L = '#c99a5f';
  for (let i = 0; i <= n; i++)
    for (const e of [-d / 2, d / 2]) p('box', -w / 2 + (i * w) / n, 0, e, 0.08, h + 0.7, 0.08, L, 6);
  for (let k = 1; k * 1.45 <= h + 0.2; k++) {
    p('box', 0, k * 1.45 - 0.1, 0, w + 0.3, 0.08, d + 0.1, '#e0b77b', 6, { t: 0.06 * k });
    p('box', 0, k * 1.45 + 0.52, d / 2, w + 0.2, 0.05, 0.05, L, 6, { t: 0.06 * k });
    const X = -w / 2 + 0.5 + ((k * 1.7) % (w - 0.9)),
      px = x + X * c,
      pz = z - X * s;
    acts.push({
      k: 'work',
      id,
      x: px,
      y: y + k * 1.45 - 0.02,
      z: pz,
      ry: a0 + Math.PI + (k % 2 ? 0.3 : -0.4),
      t: t + 0.35 + k * 0.06,
      c: k,
      ph: k * 1.9,
    });
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k * 1.45 + 1.3 <= h; k++)
      if ((i + k) % 2 === 0) {
        const X0 = -w / 2 + (i * w) / n,
          X1 = X0 + w / n,
          q = (X, Y) => [x + X * c + (d / 2) * s, y + Y, z - X * s + (d / 2) * c];
        beam(I, q(X0, k * 1.45), q(X1, k * 1.45 + 1.35), 0.05, L, 6, t + 0.1);
      }
  const lx = w / 2 + 0.32;
  for (const e of [-0.16, 0.16])
    beam(
      I,
      [x + (lx + 0.5) * c + e * s, y, z - (lx + 0.5) * s + e * c],
      [x + (lx - 0.1) * c + e * s, y + h, z - (lx - 0.1) * s + e * c],
      0.06,
      '#a8744a',
      6,
      t + 0.1,
    );
  for (let k = 1; k < h / 0.32; k++)
    p('box', lx + 0.5 - (0.6 * k * 0.32) / h, k * 0.32, 0, 0.05, 0.04, 0.34, '#a8744a', 6, { t: 0.12 });
}
export const barrel = (I, x, y, z, t, s = 1) => {
  I.put('can', x, y, z, 0.5 * s, 0.66 * s, 0.5 * s, '#a8683f', 6, t);
  for (const h of [0.12, 0.46]) I.put('can', x, y + h * s, z, 0.54 * s, 0.07 * s, 0.54 * s, '#5b5468', 2, t);
};
export const crate = (I, x, y, z, t, s = 0.6, ry = 0, c = '#c08a58') => {
  I.put('box', x, y, z, s, s * 0.8, s, c, 6, t, { ry });
  I.put('box', x, y + s * 0.3, z, s * 1.05, s * 0.12, s * 1.05, '#8b5a3c', 6, t, { ry });
};
export const hay = (I, x, y, z, t) => {
  for (const [a, b, h] of [
    [0, 0, 0],
    [0.62, 0.1, 0],
    [0.3, 0, 0.46],
  ]) {
    I.put('box', x + a, y + h, z + b, 0.7, 0.46, 0.5, '#ecc354', 6, t, { ry: a * 0.4 });
    I.put('box', x + a, y + h, z + b, 0.1, 0.48, 0.52, '#b8763f', 2, t, { ry: a * 0.4 });
  }
};

/* where the islands are, and where to stand for each: middle of the picture and how much fits in half its height */
export const AT = [
  { x: -8, z: -5.5, r: 16.5 },
  { x: 29, z: -4, r: 14 },
  { x: -5, z: -43, r: 17 },
  { x: -9, z: 31, r: 14 },
];
export const views = (narrow) =>
  narrow
    ? [
        [-5.7, 3.2, 14.9],
        [37.6, 2.4, 16.6],
        [-1.55, -32.3, 15],
        [0.3, 45.4, 17],
        [-6, 5, 20],
      ]
    : [
        [-10.4, -6.7, 10.2],
        [24.1, -3.3, 10],
        [-2.8, -45.5, 10],
        [-14.8, 31.7, 10],
        [-2, -1, 24],
      ];
export function build(narrow, lost) {
  const R = rng(11),
    isles = AT.map((_, i) => new Island(i)),
    smoke = [],
    paths = [],
    lamps = [],
    acts = [],
    carts = [],
    cranes = [],
    thuds = [],
    spots = {};
  const [A, B, C, D] = isles;
  const lit = (I, x, z, t = 1.6, y = groundAt(x, z)) => {
    I.put('can', x, y, z, 0.1, 1.5, 0.1, '#4a4058', 2, t);
    I.put('box', x, y + 1.5, z, 0.26, 0.32, 0.26, '#fff0c9', 8, t + 0.1);
    I.put('pyr', x, y + 1.82, z, 0.4, 0.2, 0.4, '#4a4058', 2, t + 0.1);
    lamp(x, z, 5.5);
    lamps.push([x, y + 1.6, z]);
  };
  const taken = (x, z) => keep.some(([a, b, c, d]) => x > a && x < c && z > b && z < d),
    hold = (a, b, c, d) => keep.push([a, b, c, d]),
    keep = [],
    free = (x, z, r = 0.6) => {
      for (let a = 0; a < 4; a++) {
        const X = x + [r, -r, 0, 0][a],
          Z = z + [0, 0, r, -r][a];
        if (Math.abs(groundAt(X, Z) - groundAt(x, z)) > 0.1 || taken(X, Z)) return false;
      }
      return !taken(x, z);
    };
  const act = (id, k, x, z, ry = 0.8, o = {}) =>
    acts.push({
      k,
      id,
      x,
      y: o.y ?? groundAt(x, z),
      z,
      ry,
      t: 1.7 + R() * 0.6,
      c: (R() * 8) | 0,
      ph: R() * 6,
      ...o,
    });
  // the ground, one tile at a time
  const lay = (id, f, rx = AT[id].r, rz = AT[id].r) => {
    const o = AT[id],
      I = isles[id],
      S = Math.max(rx, rz) + 3,
      H = new Map(),
      key = (i, j) => (i + 500) * 1000 + j + 500;
    for (let i = Math.floor(o.x - S); i < o.x + S; i++)
      for (let j = Math.floor(o.z - S); j < o.z + S; j++) {
        const q = f(
          i + 0.5,
          j + 0.5,
          (Math.abs((i + 0.5 - o.x) / rx) ** 3.2 + Math.abs((j + 0.5 - o.z) / rz) ** 3.2) ** (1 / 3.2) +
            0.2 * fbm(i * 0.09 + id * 9, j * 0.09, 3, 3),
        );
        if (q) {
          H.set(key(i, j), q);
          stamp(i, j, i + 1, j + 1, q.h, true);
        }
      }
    for (const [k, q] of H) {
      const i = Math.floor(k / 1000) - 500,
        j = (k % 1000) - 500;
      let low = q.h;
      for (const [a, b] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ])
        low = Math.min(low, H.get(key(i + a, j + b))?.h ?? -1.2);
      low -= 0.3;
      I.put(
        'box',
        i + 0.5,
        low,
        j + 0.5,
        1,
        q.h - low,
        1,
        q.c,
        q.k || 0,
        0.02 + (Math.hypot(i - o.x, j - o.z) / o.r) * 0.55 + R() * 0.1,
      );
    }
  };
  const pick = (l, x, z, s = 0.13) =>
      l[
        Math.min(
          l.length - 1,
          Math.floor((noise(x * s, z * s, 5) * 0.7 + 0.5 + (R() - 0.5) * 0.22) * l.length),
        )
      ] || l[0],
    cols = (l) => l.map(hex),
    step = (v, q = 0.5) => Math.round(v / q) * q;
  const way = (pts, w = 0.9, people = 10, o = {}) => {
    if (w) road(pts, w);
    const p = { pts, people, ...o };
    paths.push(p);
    return p;
  };
  const near = (x, z) => roadAt(paths, x, z);
  const homes = (I, id, n, ok, opt) => {
    const o = AT[id];
    let made = 0;
    for (let i = 0; i < 1600 && made < n; i++) {
      const x = Math.round((o.x + (R() * 2 - 1) * o.r) * 2) / 2,
        z = Math.round((o.z + (R() * 2 - 1) * o.r) * 2) / 2;
      if (groundAt(x, z) < 0.9 || !ok(x, z) || near(x, z) < 1.7 || !free(x, z, 1.25)) continue;
      const turn = R() < 0.5,
        e = opt(x, z, R);
      if (e.dome) {
        I.put('box', x, 0.6, z, 2.2, groundAt(x, z) + 1.1, 2.2, '#fffaf0', 2, e.t);
        I.put('puff', x, groundAt(x, z) + 1.7, z, 1.9, 1.9, 1.9, '#35a79c', 2, e.t + 0.15);
        I.put('box', x, groundAt(x, z), z + 1.1, 0.5, 0.95, 0.06, '#2f6fd0', 6, e.t + 0.2);
        stamp(x - 1.1, z - 1.1, x + 1.1, z + 1.1, groundAt(x, z) + 1.9);
      } else
        house(I, x, z, groundAt(x, z), {
          w: turn ? 2.2 : 1.75,
          d: turn ? 1.75 : 2.2,
          turn,
          r: R,
          smoke: R() < 0.5 ? smoke : null,
          ...e,
        });
      hold(x - 1.55, z - 1.55, x + 1.55, z + 1.55);
      made++;
    }
    return made;
  };
  const wood = (I, id, n, kinds, min = 0.8, m = [0, 0, 0, 0]) => {
    const o = AT[id];
    for (let i = 0, k = 0; i < n * 12 && k < n; i++) {
      const x = o.x + (R() * 2 - 1) * (o.r + 2),
        z = o.z + (R() * 2 - 1) * (o.r + 2),
        y = groundAt(x, z);
      if (y < min || near(x, z) < 1.3 || !free(x, z, 0.45)) continue;
      const g = noise(x * 0.2, z * 0.2, 9);
      if (g < -0.12 && R() < 0.6) continue;
      tree(
        I,
        x,
        z,
        y,
        0.72 + R() * 0.42,
        kinds[
          Math.min(kinds.length - 1, Math.floor((noise(x * 0.14, z * 0.14, 2) * 0.8 + 0.5) * kinds.length))
        ] || kinds[0],
        0.9 + R() * 1.1,
        R,
      );
      hold(x - 0.5, z - 0.5, x + 0.5, z + 0.5);
      k++;
    }
  };

  /* 0. the city whose wall is a name, with the keep going up inside it */
  const green = cols(['#79bb4e', '#8cc957', '#9fd463', '#b2db6e']),
    sand = hex('#f5dfa9'),
    pave = cols(['#ecd9c4', '#e6d0ba']),
    c0 = narrow ? 0.3 : 0.42,
    c1 = narrow ? 0.457 : 0.42,
    X0 = narrow ? -0.6 : -2.4,
    Z0 = -2.4,
    W1 = wide('PRANAV') * c0,
    W2 = wide('GARG') * c1,
    KX = narrow ? -9.7 : -8.7,
    KZ = narrow ? -7.2 : -8.2;
  lay(0, (x, z, e) => {
    if (e > 1) return null;
    const k = Math.max(Math.abs(x - KX), Math.abs(z - KZ)) + 1.1 * noise(x * 0.3, z * 0.3, 1),
      h = k < 3.5 ? 2 : k < 4.8 ? 1 : 0;
    if (e > 0.93) return { h: 0.5, c: sand, k: 1 };
    return {
      h: 1 + h,
      c:
        h ||
        (x < 0.5 && z < 0.5 && x > -17 && z > -15 && k < 6.3) ||
        (!narrow && x > -0.5 && z > -0.5 && x < 7 && z < 9)
          ? pave[(Math.floor(x) + Math.floor(z)) & 1]
          : pick(green, x, z),
    };
  });
  if (narrow) {
    wall(A, 'PRANAV', { x: -W1 - 0.6, z: 0, c: c0, depth: 0.6, delay: 0.05 });
    wall(A, 'GARG', { x: -9.9, z: 7.6, c: c1, depth: 0.8, delay: 0.25 });
    hold(-W1 - 2, -4.4, 0, 1.6);
    hold(-11, 2.8, 5.8, 9.4);
  } else {
    wall(A, 'PRANAV', { x: X0 - W1, z: 0, c: c0, depth: 0.55, delay: 0.05 });
    wall(A, 'GARG', { x: 0, z: Z0, along: 'z', c: c1, depth: 0.55, delay: 0.3 });
    hold(-W1 - 5, -5.4, 1, 5);
    hold(-5.4, -W2 - 5, 5, 1);
  }
  const hedge = (x0, z0, x1, z1, h, t = 0.5) => {
    const L = Math.max(x1 - x0, z1 - z0),
      ax = x1 - x0 > z1 - z0;
    for (let i = 0; i < L; i += 1.5) {
      const s = Math.min(1.5, L - i),
        hh = h + 0.14 * ((i / 1.5) % 2);
      A.put(
        'box',
        ax ? x0 + i + s / 2 : (x0 + x1) / 2,
        1,
        ax ? (z0 + z1) / 2 : z0 + i + s / 2,
        ax ? s : x1 - x0,
        hh,
        ax ? z1 - z0 : s,
        (i / 1.5) % 2 ? '#2f7f4c' : '#2a7546',
        10,
        t + i * 0.012,
      );
    }
    stamp(x0, z0, x1, z1, 1 + h);
  };
  if (narrow) {
    hedge(-W1 - 1, -1.9, -0.2, -1, 3.35);
    hedge(-10.3, 5.7, 5.4, 6.4, 4.8);
    tower(A, 0.5, -0.7, 1, 0.7, 3.4, { t: 0.6, flagged: '#ff5a5f' });
  } else {
    hedge(X0 - W1 - 0.5, -2.2, -1.2, -1.1, 4.75);
    hedge(-2.2, Z0 - W2 - 0.5, -1.1, -2.2, 4.75);
    tower(A, -3.6, -3.6, 1, 0.8, 6.2, { t: 0.55, flagged: '#ff5a5f', storeys: 2, stone: '#e8c6b8' });
    tower(A, X0 - W1 - 1.7, -1.7, 1, 0.8, 4.2, { t: 0.6, flagged: '#ffd257', stone: '#e8c6b8' });
    tower(A, -1.7, Z0 - W2 - 1.7, 1, 0.8, 4.2, { t: 0.7, flagged: '#ffd257', stone: '#e8c6b8' });
  }
  {
    // the keep: it goes up in storeys, and each one lands with a thump
    const y = 3,
      st = '#ecc9ba',
      put = (s, a, b, d, w, h, e, c, k, t, o) => A.put(s, KX + a, y + b, KZ + d, w, h, e, c, k, t, o),
      crown = (w, b, t, q = 5) => {
        for (let i = 0; i < q; i++)
          for (const s of [-1, 1]) {
            const a = -w / 2 + 0.18 + (i * (w - 0.36)) / (q - 1);
            put('box', a, b, s * (w / 2 - 0.12), 0.36, 0.32, 0.24, st, 2, t);
            put('box', s * (w / 2 - 0.12), b, a, 0.24, 0.32, 0.36, st, 2, t);
          }
      };
    A.put('box', KX, 0.6, KZ, 5.4, 2.7, 5.4, '#e3cbc2', 3, 0.5);
    put('box', 0, 0, 0, 4.3, 1.5, 4.3, st, 3, 0.7);
    put('box', 0, 1.4, 0, 4.42, 0.14, 4.42, '#e9cfc8', 2, 0.85);
    put('box', 0, 1.5, 0, 4.2, 1.3, 4.2, st, 3, 0.92);
    put('box', 0, 2.8, 0, 4.5, 0.3, 4.5, '#f6ded6', 2, 1.02);
    crown(4.5, 3.1, 1.1, 6);
    for (const [a, b, h, c, t] of [
      [-2.2, 2.2, 3.5, '#ff6b5e', 0.85],
      [2.2, 2.2, 3.9, '#ffcf56', 0.95],
      [2.2, -2.2, 4.4, '#ff6b5e', 1.05],
      [-2.2, -2.2, 4.8, '#ffcf56', 1.12],
    ])
      tower(A, KX + a, KZ + b, y, 0.74, h, { roof: c, t, storeys: 2, rh: 1.8, dt: 0.14, stone: st });
    put('box', -0.1, 3.1, -0.1, 2.9, 1.7, 2.9, st, 3, 1.2);
    crown(3.1, 4.8, 1.34, 4);
    put('box', -0.1, 4.7, -0.1, 3.1, 0.14, 3.1, '#e9cfc8', 2, 1.3);
    tower(A, KX - 0.1, KZ - 0.1, y + 4.7, 0.95, 1.9, {
      stone: st,
      roof: '#3f63d8',
      t: 1.42,
      rh: 2.7,
      flagged: '#ffd257',
      ring: true,
    });
    for (const [a, b] of [
      [-0.9, 1.36],
      [0.7, 1.36],
      [1.36, -0.6],
      [1.36, 0.7],
    ])
      put('box', a, 3.7, b, b === 1.36 ? 0.34 : 0.08, 0.62, b === 1.36 ? 0.08 : 0.34, '#2d3560', 5, 1.35);
    put('box', 0, -1, 2.72, 1.3, 1.6, 0.1, '#5a3547', 6, 0.8);
    put('gable', 0, 0.6, 2.72, 1.3, 0.6, 0.1, '#5a3547', 6, 0.85);
    put('box', 0, 2, 2.62, 2.1, 0.16, 1, '#ffd9cf', 2, 1.15);
    for (let i = -0.95; i <= 0.96; i += 0.38) put('box', i, 2.16, 3.06, 0.08, 0.36, 0.08, '#ffd257', 2, 1.2);
    put('box', 0, 2.5, 3.06, 2.1, 0.07, 0.1, '#ffd257', 2, 1.22);
    put('box', 0, 1.6, 2.14, 0.62, 1.1, 0.08, '#7a3f55', 6, 1.1);
    for (const s of [-1.25, 1.25]) {
      put('box', s, 0.1, 2.17, 0.62, 1.9, 0.05, '#ff5a5f', 9, 1.3, { sway: 0.004 });
      put('box', s, 0.5, 2.2, 0.3, 0.3, 0.04, '#ffd257', 2, 1.35);
      put('box', 2.17, 0.1, s, 0.05, 1.9, 0.62, '#3f63d8', 9, 1.3, { sway: 0.004 });
    }
    for (const a of [-1.3, 0, 1.3])
      for (const b of [0.5, 1.75]) put('box', 2.13, b, a, 0.06, 0.56, 0.32, '#2d3560', 5, 1.1);
    spots.king = [KX, y + 2.16, KZ + 2.72];
    stamp(KX - 2.15, KZ - 2.15, KX + 2.15, KZ + 2.15, y + 3);
    stamp(KX - 1.5, KZ - 1.5, KX + 1.5, KZ + 1.5, y + 4.8);
    hold(KX - 4.3, KZ - 4.3, KX + 4.3, KZ + 4.6);
    lamp(KX, KZ + 3.4, 5, 0.9);
    for (const [t, b, w] of [
      [0.7, 0, 3],
      [0.92, 1.5, 2.6],
      [1.2, 3.1, 2.1],
      [1.42, 4.8, 1.6],
    ])
      thuds.push([0, t + 0.2, KX, y + b, KZ, w]);
    scaffold(A, acts, 0, KX + 3.45, KZ + 0.6, y - 1, 1, 2.6, 4.4, 0.62);
    cranes.push({
      id: 0,
      x: KX + 4.6,
      y: 1,
      z: KZ - 3.4,
      h: 7.6,
      r: 4.4,
      a0: 4.3,
      a1: 5.5,
      ph: 1,
      t: 0.45,
      c: '#fff0ee',
    });
    hold(KX + 3.8, KZ - 4.4, KX + 5.6, KZ - 2.4);
    acts.push({
      k: 'point',
      id: 0,
      x: KX + 4.6,
      y: groundAt(KX + 4.6, KZ + 3.4),
      z: KZ + 3.4,
      ry: 3.6,
      t: 0.5,
      c: 2,
      ph: 0,
    });
  }
  // streets
  const main = narrow
    ? way(
        [
          [-15, 3.2],
          [6, 3.2],
          [15, 3.4],
          [21, 5.4],
          [40, 5.4],
        ],
        0.85,
        34,
      )
    : way(
        [
          [-22.5, 6.2],
          [5.4, 6.2],
          [8, 4.25],
          [15, 4.2],
          [21, 5.8],
          [40, 5.8],
        ],
        0.95,
        48,
      );
  way(
    narrow
      ? [
          [6, 3.2],
          [6, -15],
          [-4, -18.4],
          [-15.5, -19.6],
          [-15.5, -37.8],
        ]
      : [
          [5.9, 5.8],
          [5.9, -15.6],
          [2, -19],
          [-4, -19.6],
          [-15.5, -19.6],
          [-15.5, -37.8],
        ],
    0.9,
    30,
  );
  way(
    [
      [narrow ? 6 : 5.4, narrow ? 3.2 : 6.2],
      [0.8, 9],
      [0.8, 19],
      [2.6, 25],
      [2, 34.9],
      [-20, 34.9],
    ],
    0.9,
    40,
  );
  way(
    narrow
      ? [
          [-15.4, -2.8],
          [-4.6, -2.8],
          [-4.4, -13],
          [-15.4, -13],
          [-15.4, -2.8],
        ]
      : [
          [-15.4, -3.9],
          [-4.6, -4.4],
          [-3.9, -13.6],
          [-15.4, -13.8],
          [-15.4, -3.9],
        ],
    0.6,
    26,
  );
  if (narrow)
    way(
      [
        [-15, 10],
        [2, 10],
      ],
      0.7,
      12,
    );
  if (!narrow) {
    paths.push(
      {
        pts: [
          [X0 - W1, -1.65],
          [-3, -1.65],
        ],
        people: 4,
        guard: true,
        y: 5.8,
      },
      {
        pts: [
          [-1.65, -3],
          [-1.65, Z0 - W2],
        ],
        people: 3,
        guard: true,
        y: 5.8,
      },
    );
    acts.push({
      k: 'sleep',
      id: 0,
      x: X0 - W1 + (7 + 1.5 + 7 + 1.5 + 3.5) * c0,
      y: 1 + 10 * c0 + 0.1,
      z: -0.3,
      ry: Math.PI / 2,
      t: 1.3,
      c: 0,
      ph: 1,
    });
  } else
    acts.push({
      k: 'sleep',
      id: 0,
      x: -9.9 + (7 + 1.5 + 3.5) * c1,
      y: 1 + 10 * c1 + 0.1,
      z: 7.2,
      ry: Math.PI / 2,
      t: 1.3,
      c: 0,
      ph: 1,
    });
  // the market, right under the letters
  const fruit = [
      [['#ff5a5f'], ['#ffc93c'], ['#7cc25c']],
      [
        ['#f3cd8a', 'box', 0.24, 0.14],
        ['#c9824a', 'can', 0.2, 0.16],
      ],
      [['#8a5bc7'], ['#5fae4e'], ['#ff8a3c']],
      [
        ['#7cc6f2', 'can', 0.15, 0.3],
        ['#ff94ad', 'can', 0.15, 0.3],
      ],
      [
        ['#fff3d6', 'can', 0.3, 0.16],
        ['#ffd257', 'gable', 0.26, 0.2],
      ],
    ],
    tint = ['#ff5a5f', '#3f63d8', '#ffc93c', '#3e9d7b', '#8a5bc7'],
    booth = (I, id, x, z, face, i, t) => {
      const y = groundAt(x, z);
      stall(I, x, z, y, face, tint[i % 5], fruit[i % 5], t, R);
      hold(x - 1.6, z - 1.2, x + 1.9, z + 1.6);
      act(id, 'stand', x - (face ? 0.35 : 0), z - (face ? 0 : 0.35), face ? 1.57 : 0, { y, t: t + 0.3 });
      const n = 1 + (i % 2);
      for (let q = 0; q < n; q++)
        act(
          id,
          q ? 'wave' : 'stand',
          x + (face ? 1.35 : -0.5 + q),
          z + (face ? -0.5 + q : 1.35),
          face ? -1.57 : 3.14,
          { y, t: t + 0.4 + q * 0.1 },
        );
      lamp(x, z + 0.5, 3.5, 0.8);
    };
  if (narrow) {
    booth(A, 0, 2.8, 0.9, 0, 0, 1.2);
    booth(A, 0, 2.8, -2.4, 0, 1, 1.3);
  } else {
    [-20.4, -17, -13.6, -10.2, -6.8, -3.4].forEach((x, i) => booth(A, 0, x, 3.9, 0, i, 1.1 + i * 0.09));
    booth(A, 0, 3.8, -5.4, 1, 3, 1.4);
    booth(A, 0, 3.8, -9, 1, 0, 1.5);
  }
  {
    const [x, z] = narrow ? [8, -3] : [-1.6, 8.6],
      y = groundAt(x, z);
    if (y > 0.9) {
      A.put('disc', x, y, z, 3, 0.42, 3, '#f1ddd2', 3, 1.2);
      A.put('disc', x, y + 0.3, z, 2.6, 0.16, 2.6, '#58c3d8', 2, 1.3);
      A.put('can', x, y, z, 0.4, 1.5, 0.4, '#f1ddd2', 3, 1.35);
      A.put('disc', x, y + 1.4, z, 1.3, 0.2, 1.3, '#f1ddd2', 2, 1.4);
      A.put('disc', x, y + 1.52, z, 1.1, 0.1, 1.1, '#58c3d8', 2, 1.4);
      stamp(x - 1.2, z - 1.2, x + 1.2, z + 1.2, y + 0.4);
      spots.water = [x, y + 1.6, z];
      hold(x - 2, z - 2, x + 2, z + 2);
      act(0, 'sit', x + 0.4, z + 1.35, 0.2, { y: y + 0.3 });
      act(0, 'sit', x + 1.4, z + 0.2, 1.5, { y: y + 0.3 });
      act(0, 'wave', x - 1.9, z + 1, 1.4);
    }
  }
  for (const [x, z] of narrow
    ? []
    : [
        [-15.4, 8.5],
        [-7.6, 8.4],
      ]) {
    hay(A, x, 1, z, 1.5);
    hold(x - 1, z - 1, x + 1.6, z + 1);
  }
  if (!narrow) {
    act(0, 'sleep', -7.3, 8.4, 0.6, { y: 1.98 });
    for (const [x, z] of [
      [-11.6, 8.3],
      [-11, 8.8],
      [-11.2, 7.9],
    ])
      barrel(A, x, 1, z, 1.6);
    crate(A, -4.9, 1, 8.4, 1.6, 0.7, 0.3);
    crate(A, -4.4, 1, 8.9, 1.65, 0.6, 0.8);
    crate(A, -4.8, 1.56, 8.5, 1.7, 0.5, 0.1);
    hold(-12.4, 7.4, -10.4, 9.6);
    hold(-5.6, 7.6, -3.7, 9.6);
  }
  const roofs = ['#3f63d8', '#3f63d8', '#5b7be6', '#ff6b5e', '#ffcf56'],
    walls = ['#fff3ee', '#ffe3d8', '#fff8e8', '#e4ecff'];
  homes(
    A,
    0,
    narrow ? 30 : 38,
    (x, z) => (narrow ? z < -3.5 || x > 7 : (x < -5 && z < -5) || (x > 7 && z < 1) || z < Z0 - W2 - 3),
    (x, z, r) => ({
      h: 1.25 + r() * 1.4,
      wall: walls[(r() * 4) | 0],
      roof: roofs[(r() * 5) | 0],
      t: 0.8 + Math.hypot(x - KX, z - KZ) * 0.055 + r() * 0.35,
      beam: r() < 0.4,
    }),
  );
  if (!narrow) {
    washing(A, [-16.4, 1, -6.4], [-12.9, 1, -6.4], 2.3, 1.7, R);
    washing(A, [7.6, 1, 2.6], [7.6, 1, -1], 1.7, 1.8, R);
  }
  {
    const [x, z] = narrow ? [-14, -14] : [-18.4, -9.6],
      y = groundAt(x, z);
    if (y > 0.9) {
      spots.mill = [x, z];
      A.put('can', x, y, z, 2, 3.8, 2, '#fff3ee', 3, 1.2);
      A.put('cone', x, y + 3.8, z, 2.4, 1.5, 2.4, '#ff6b5e', 4, 1.35);
      stamp(x - 1, z - 1, x + 1, z + 1, 4.6);
      hold(x - 2, z - 2, x + 2, z + 3);
    }
  }
  carts.push(
    { p: main, s: 3, v: 1.1, load: 0 },
    { p: main, s: 16, v: -1, load: 1 },
    { p: main, s: 47, v: -1.05, load: 3 },
  );
  wood(A, 0, narrow ? 46 : 70, ['blossom', 'round', 'round', 'tall', 'round'], 0.9);
  for (const p of narrow
    ? [
        [-12, 2],
        [-4, 2],
        [4, 1.8],
        [-10, 9.4],
        [0, 9.4],
      ]
    : [
        [-18.7, 4.4],
        [-11.9, 4.4],
        [-5.1, 4.4],
        [0.6, 4.4],
        [4.4, -1.6],
        [4.4, -11.6],
        [4.4, -15],
        [-5, -5.6],
        [-14.4, -5.4],
      ])
    if (groundAt(...p) > 0.9) lit(A, ...p, 1.6);
  if (lost) {
    for (let i = -2; i < 24; i++)
      for (let j = -4; j < 5; j++) {
        const e = Math.hypot((i - 11) / 13, j / 4.4) + 0.3 * noise(i * 0.3, j * 0.3, 7);
        if (e > 1) continue;
        const h = e > 0.72 ? 0.5 : 1,
          X = i + 25,
          Z = j + 32;
        stamp(X, Z, X + 1, Z + 1, h, true);
        A.put(
          'box',
          X + 0.5,
          -1.4,
          Z + 0.5,
          1,
          h + 1.4,
          1,
          h > 0.6 ? green[(i + j) & 1] : sand,
          h > 0.6 ? 0 : 1,
          0.2,
        );
      }
    wall(A, '404', { x: 28.6, z: 32.6, c: 0.62, depth: 0.7, delay: 0.5 });
    tree(A, 26.4, 32.6, 1, 1.2, 'tall', 1, R);
    tree(A, 44.4, 31, 1, 0.9, 'blossom', 1, R);
    act(0, 'wave', 43, 33.4, 0.8, { y: 1 });
    act(0, 'sleep', 33, 34.2, 1.2, { y: 1.05 });
  }

  /* 1. the works: the studio's mark as tall as a cliff, and the word it blows up */
  const ora = cols(['#e98a3f', '#f09a4a', '#f5ab58', '#f2a050']),
    top = cols(['#f7be6e', '#f3b060', '#fbcb80']),
    [bx, bz] = narrow ? [30.2, -6.6] : [33.95, -5.8],
    pl = 2.4;
  lay(1, (x, z, e) => {
    if (e > 1) return null;
    const back = smooth(-9.2, -13.6, z + 1.2 * noise(x * 0.2, z * 0.2, 4) + 0.12 * (x - 29)),
      h = step(4 * back, 1);
    return { h: e > 0.94 && !h ? 0.5 : 1 + h, c: h ? pick(ora, x, z) : pick(top, x, z), k: 0 };
  });
  {
    const r = 4.75,
      f = 4.7,
      cx = bx - f * 0.7071 + 0.2,
      cz = bz - f * 0.7071 - 0.2,
      cy = 1 + r * 0.866,
      d = [0.6124, 0.5, 0.6124],
      put = (R0, h, off, c, k, t) =>
        B.put('disc', cx + d[0] * off, cy + d[1] * off, cz + d[2] * off, R0 * 2, h, R0 * 2, c, k, t, {
          rx: Math.PI / 3,
          ry: Math.PI / 4,
        });
    put(r, 0.5, -0.5, '#d8cfc0', 24, 0.75);
    put(r, 0.04, 0, '#f4f0e6', 26, 0.8);
    put(r * 0.826, 0.1, 0.02, '#ff5a1f', 26, 0.95);
    spots.sign = [cx, cy, cz];
    {
      const s = (cx - cz) * 0.7071,
        v = cy * 0.866 - (cx + cz) * 0.3536;
      marks.push([s - r, s + r + 1, v - r, v + r]);
    } // the sign leans back so it faces you as a true circle
    for (const s of [-1, 1])
      for (const e of [0.2, 0.62]) {
        const X = cx + s * r * e * 0.7071 - d[0] * 1.1,
          Z = cz - s * r * e * 0.7071 - d[2] * 1.1,
          Y = cy + r * 0.3 - 0.5;
        beam(B, [X - 2.4, 1, Z - 2.4], [X, Y, Z], 0.22, '#8b5a3c', 6, 0.7);
      }
    [
      [3.1, 0.8, '#f4f0e6'],
      [2.5, 0.8, '#ff5a1f'],
      [1.9, 0.8, '#f4f0e6'],
    ].forEach(([q, h, c], i) => {
      B.put('disc', bx, 1 + i * 0.8, bz, q * 2, h, q * 2, c, 3, 0.7 + i * 0.12);
    });
    for (let i = 0; i < 6; i++)
      B.put('box', bx - 0.2, 1 + i * 0.4, bz + 3.6 - i * 0.32, 0.9, 0.4, 0.4, '#e2d8c6', 2, 0.9);
    stamp(bx - 3, bz - 3, bx + 3, bz + 3, 1.8);
    stamp(bx - 1.9, bz - 1.9, bx + 1.9, bz + 1.9, 1 + pl);
    spots.bomb = [bx, 1 + pl, bz];
    hold(bx - 7.6, bz - 7.6, bx + 4, bz + 4.6);
    lamp(bx, bz, 9, 0.7);
    const lx = cx + 3.6 + 0.6,
      lz = cz - 3.2 + 0.6;
    if (!narrow) {
      scaffold(B, acts, 1, lx + 0.9, lz - 0.4, groundAt(lx, lz), 1, 1.6, 4.4, 0.85);
    }
    acts.push(
      { k: 'work', id: 1, x: bx - 1.6, y: 1.8, z: bz + 2.2, ry: 2.4, t: 1.2, c: 2, ph: 1 },
      { k: 'wave', id: 1, x: bx + 2.3, y: 1.8, z: bz + 1.2, ry: 0.9, t: 1.3, c: 3, ph: 2 },
    );
  }
  const N = tiles.length,
    late = N - before.length,
    T = (narrow ? 2.1 : 2.6) * Math.min(1, 5.2 / (N + 0.2)),
    wx = narrow ? 24.3 : 25.1,
    wz = narrow ? -2.35 : 2;
  spots.word = {
    x: wx,
    z: wz,
    y: 1,
    size: T,
    pitch: T * 1.07,
    gap: narrow ? 1 : 1.4,
    first: before.length,
    fizz: !!game,
    letters: tiles.map((k) => blocks(F[k.letter] ? k.letter : 'O')),
  };
  if (N) {
    mark([wx, 1, wz], [wx, 1 + T, wz], [wx + T * (N + 1), 1, wz], [wx + T * (N + 1), 1 + T, wz]);
    hold(wx - 1.4, wz - 2.2, wx + T * (N + 0.35) + 4, wz + 2.4);
  }
  if (late) {
    const w = spots.word,
      x0 = wx + w.first * w.pitch + w.gap,
      L = late * w.pitch;
    B.put('box', x0 + L / 2 - 0.2, 1.22, wz - 0.38, L + 0.5, 0.16, 1.15, '#a8744a', 6, 0.9);
    for (const a of [0.4, L - 0.8])
      for (const b of [0.24, -1])
        B.put('can', x0 + a, 1.3, wz + b, 0.56, 0.12, 0.56, '#6b4438', 6, 0.95, { rx: Math.PI / 2 });
    beam(B, [x0 + L, 1.32, wz - 0.4], [x0 + L + 1.1, 1.8, wz - 0.4], 0.09, '#6b4438', 6, 0.95);
    act(1, 'push', x0 + L + 1.4, wz - 0.4, -1.57, { t: 1.2, y: 1 });
    act(1, 'push', x0 + L + 1.3, wz + 0.2, -1.57, { t: 1.25, y: 1 });
  }
  {
    const [x, z] = narrow ? [19.4, -7.8] : [18.9, -9.9],
      y = 1;
    B.put('box', x, y - 0.5, z, 5, 4.4, 3.6, '#4a4358', 3, 0.8);
    B.put('box', x, y + 3.8, z, 5.3, 0.2, 3.9, '#f4f0e6', 2, 0.92);
    B.put('gable', x, y + 4, z, 4, 1.7, 5.4, '#ff5a1f', 4, 1, { ry: Math.PI / 2 });
    for (let i = 0; i < 3; i++)
      B.put('box', x - 1.7 + i * 1.3, y + 1.9, z + 1.82, 0.8, 1.1, 0.06, '#ffb45c', 5, 1.1);
    for (let i = 0; i < 2; i++)
      B.put('box', x + 2.52, y + 1.9, z - 0.8 + i * 1.5, 0.06, 1.1, 0.8, '#ffb45c', 5, 1.1);
    B.put('box', x + 1.2, y, z + 1.82, 1.2, 1.3, 0.06, '#2b2636', 6, 1);
    for (const [a, h] of [
      [-1.7, 6.6],
      [-0.2, 7.6],
    ]) {
      B.put('can', x + a, y, z - 1, 0.95, h, 0.95, '#5a5268', 3, 1.05);
      B.put('can', x + a, y + h, z - 1, 1.2, 0.4, 1.2, '#f4f0e6', 2, 1.15);
      smoke.push([x + a, y + h + 0.6, z - 1, 1.2]);
    }
    stamp(x - 2.5, z - 1.8, x + 2.5, z + 1.8, y + 4.6);
    hold(x - 3.4, z - 2.8, x + 3.6, z + 3);
    // the belt that carries new letter tiles out of the works
    const y1 = 1.55,
      zz = z + 4.4;
    B.put('box', x + 1.2, 1.4, z + 3.2, 1, 0.16, 3, '#3a3546', 2, 1.1);
    for (const b of [2.2, 3.4, 4.5])
      for (const a of [0.8, 1.6]) B.put('box', x + a, 1, z + b, 0.1, 0.4, 0.1, '#8d8fa3', 2, 1.1);
    spots.belt = [x + 1.2, y1 + 0.02, z + 1.8, zz];
    for (const [a, b, h] of [
      [2.6, 4.2, 0],
      [3.3, 4.6, 0],
      [2.9, 4.4, 0.56],
      [2.5, 5, 0],
    ]) {
      B.put('box', x + a, 1 + h, z + b, 0.56, 0.56, 0.56, h ? '#ffc93c' : '#fff6e2', 11, 1.4, {
        ry: b * 0.4,
      });
    }
    act(1, 'work', x + 0.2, z + 4.9, 1.2, { y: 1 });
    act(1, 'stand', x + 3.4, z + 5.6, 2.6, { y: 1 });
    hold(x, z + 1.5, x + 4.6, z + 6.2);
  }
  {
    const [tx, tz] = narrow ? [38, -13] : [32.6, -15.2],
      ty = Math.max(1, groundAt(tx, tz));
    B.put('box', tx, ty - 3, tz, 2.4, 6.6, 2.4, '#4a4358', 3, 0.95);
    B.put('box', tx, ty + 3.6, tz, 2.9, 0.36, 2.9, '#f4f0e6', 2, 1.1);
    B.put('pyr', tx, ty + 3.9, tz, 3, 1.9, 3, '#ff5a1f', 4, 1.2);
    spots.clock = [tx + 1.22, ty + 2.2, tz];
    B.put('can', tx + 1.2, ty + 2.2, tz, 2, 0.1, 2, '#f4f0e6', 2, 1.2, { rz: -Math.PI / 2 });
    stamp(tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2, ty + 4);
    hold(tx - 2, tz - 2, tx + 2, tz + 2);
  }
  way(
    narrow
      ? [
          [20, 5],
          [22.6, 1],
          [37, 1],
          [38, 5.4],
        ]
      : [
          [19.6, 5.4],
          [20.4, -3.4],
          [26.4, -0.6],
          [38.6, -0.6],
          [40, 5.8],
        ],
    0.7,
    24,
  );
  booth(B, 1, narrow ? 39 : 37.9, narrow ? -4.6 : -3.2, 1, 2, 1.3);
  carts.push({ p: main, s: 57, v: 1, load: 2 });
  if (!narrow) {
    booth(B, 1, 25.6, 8.6, 0, 3, 1.3);
    for (const [x, z] of [
      [30.4, 8.6],
      [31, 8.1],
      [30.9, 9],
    ])
      barrel(B, x, 1, z, 1.4);
    hold(29.6, 7.4, 31.8, 9.6);
    washing(B, [18.4, 1, 1.4], [21.4, 1, 1.4], 2, 1.6, R);
    hold(18, 0.8, 21.8, 2);
    act(1, 'sleep', 33.4, 8.6, 1.5, { y: 1.12 });
    hay(B, 34, 1, 8.9, 1.4);
    hold(32.4, 7.8, 35.4, 9.8);
    act(1, 'sit', 23.2, 1.2, 0.6, { y: 1 });
  }
  homes(
    B,
    1,
    narrow ? 4 : 8,
    (x, z) => groundAt(x, z) < 3 && (z > 7.6 || x < 22 || x > 38),
    (x, z, r) => ({
      h: 1.2 + r() * 0.9,
      wall: ['#fff3e0', '#ffe0c0'][(r() * 2) | 0],
      roof: ['#ff5a1f', '#4a4358', '#f4f0e6'][(r() * 3) | 0],
      t: 1 + r() * 0.7,
    }),
  );
  wood(B, 1, 30, ['cactus', 'cactus', 'gold', 'gold']);
  for (let i = 0; i < 40; i++) {
    const x = 29 + (R() * 2 - 1) * 14,
      z = -4 + (R() * 2 - 1) * 14,
      y = groundAt(x, z);
    if (y > 0.9 && free(x, z, 0.4) && near(x, z) > 1.2) {
      const s = 0.3 + R() * 0.6;
      B.put('box', x, y - 0.1, z, s, s * 0.8, s, pick(ora, x, z), 2, 0.9, { ry: R() * 3 });
    }
  }
  for (const p of [
    [18, 7],
    [24, 7],
    [30, 7.2],
    [36.5, 7],
    [40, -2],
    [38.6, -8],
  ])
    if (groundAt(...p) > 0.9) lit(B, ...p, 1.5);
  lamp(18.9, -7, 7, 0.8);

  /* 2. the harbour the talks sailed to: ships nose to tail along one long quay */
  const sands = cols(['#f7dca0', '#f3d391', '#fbe6b4']),
    dune = cols(['#b9cf6c', '#cbd878', '#a8c763']),
    flags = cols(['#e4cfae', '#dcc5a2']),
    HX = narrow ? -21 : -19,
    HZ = -44,
    QZ = narrow ? HZ + 5.6 : HZ + 8.2,
    hc = narrow ? 0.33 : 0.34;
  lay(
    2,
    (x, z, e) => {
      if (e > 1 || z > QZ) return null;
      const back = step(4.4 * smooth(-3.4, -13, z - HZ + 1.2 * noise(x * 0.18, z * 0.18, 8)), 1),
        q = z > QZ - 3.6;
      return {
        h: 1 + back,
        c: q ? flags[(Math.floor(x) + Math.floor(z)) & 1] : back ? pick(dune, x, z) : pick(sands, x, z),
        k: back ? 0 : q ? 0 : 1,
      };
    },
    17.6,
    15,
  );
  wall(C, 'TALKS', {
    x: HX,
    z: HZ,
    c: hc,
    depth: 0.7,
    stone: '#1d3f9e',
    look: 1,
    crown: false,
    lit: false,
    delay: 0.5,
  });
  {
    const w = wide('TALKS') * hc;
    hold(HX - 1, HZ - 2.4, HX + w + 1, HZ + 1.2);
    for (let i = 0; i < w; i += 1)
      C.put('box', HX + i + 0.4, 1, HZ - 1.4, 0.16, 0.9 + 0.16 * (i % 2), 0.16, '#fff8ea', 2, 0.9);
    C.put('box', HX + w / 2, 1.62, HZ - 1.4, w, 0.1, 0.1, '#fff8ea', 2, 0.9);
    C.put('box', HX + 14, 0.7, QZ + 0.1, 33, 0.5, 0.5, '#c9a27c', 3, 0.6);
  }
  const quay = way(
    [
      [-15.5, QZ - 2],
      [HX + 30, QZ - 2],
    ],
    0,
    30,
  );
  way(
    [
      [-15.5, QZ - 2],
      [HX + 1, HZ + 2.4],
      [HX + 17, HZ + 2.4],
      [HX + 19, HZ - 6],
    ],
    0.8,
    20,
  );
  carts.push({ p: quay, s: 6, v: 0.9, load: 3 }, { p: quay, s: 19, v: -1, load: 0 });
  spots.ships = narrow
    ? [
        [HX + 7.4, QZ + 2.3],
        [HX + 14.6, QZ + 2.3],
        [HX + 21.8, QZ + 2.3],
      ]
    : [
        [HX + 10.8, QZ + 2.4],
        [HX + 18.6, QZ + 2.4],
        [HX + 26.4, QZ + 2.4],
      ];
  spots.ships.forEach(([x, z], i) => {
    for (const a of [-2.6, 2.2]) {
      C.put('can', x + a, 0.9, QZ - 0.35, 0.3, 0.62, 0.3, '#4a4058', 2, 1);
    }
    C.put('box', x - 0.4, 1.02, QZ + 0.7, 0.9, 0.1, 2, '#b98a5e', 6, 1.3, { rx: 0 });
    act(2, 'carry', x + 0.6, QZ - 1.1, 3.14, { y: 1 });
    act(2, 'wave', x - 1.4, QZ - 0.8, 3.3, { y: 1 });
    for (const [a, b, h] of [
      [1.6, -1.2, 0],
      [2.2, -1, 0],
      [1.9, -1.1, 0.48],
    ])
      crate(C, x + a, 1 + h, QZ + b, 1.2, 0.56, a, ['#c08a58', '#d9a771', '#a8744a'][(i + (h ? 1 : 0)) % 3]);
    hold(x + 1, QZ - 1.9, x + 2.8, QZ);
  });
  {
    const [x, z] = narrow ? [HX + 14.3, HZ - 1.1] : [HX + 15.6, HZ - 3.4],
      y = Math.max(1, groundAt(x, z));
    C.put('can', x, y - 0.6, z, 3.2, 0.9, 3.2, '#d9c4a4', 3, 0.7);
    C.put('can', x, y, z, 2, 5.6, 2, '#fffaf0', 3, 0.85);
    C.put('can', x, y + 1.3, z, 2.05, 1.05, 2.05, '#ef6f4f', 3, 0.95);
    C.put('can', x, y + 3.5, z, 2.03, 0.95, 2.03, '#ef6f4f', 3, 1.05);
    C.put('can', x, y + 5.6, z, 2.6, 0.24, 2.6, '#fffaf0', 2, 1.15);
    C.put('can', x, y + 5.84, z, 1.2, 1.1, 1.2, '#fff0c9', 8, 1.2);
    C.put('cone', x, y + 6.9, z, 1.9, 1.2, 1.9, '#ef6f4f', 4, 1.3);
    C.put('box', x, y, z + 1, 0.56, 0.95, 0.1, '#2f6fd0', 6, 1.1);
    spots.light = [x, y + 6.4, z];
    stamp(x - 1, z - 1, x + 1, z + 1, y + 5);
    hold(x - 1.8, z - 1.8, x + 1.8, z + 2);
    lamp(x, z, 9);
  }
  cranes.push({
    id: 2,
    x: spots.ships[2][0] - 3.7,
    y: 1,
    z: QZ - 1.3,
    h: 5.2,
    r: 3.4,
    a0: 0.3,
    a1: 2.4,
    ph: 3,
    t: 0.9,
    c: '#c08a58',
    crate: true,
  });
  booth(C, 2, HX + 3.4, HZ + 4.9, 0, 1, 1.2);
  if (!narrow) {
    booth(C, 2, HX + 7.2, HZ + 4.9, 0, 3, 1.3);
    booth(C, 2, HX + 16.8, HZ + 4.4, 0, 2, 1.4);
    washing(C, [HX + 9.6, 1, HZ + 4.6], [HX + 13.4, 1, HZ + 4.6], 2, 1.6, R);
    hold(HX + 9, HZ + 4, HX + 14, HZ + 5.4);
  }
  for (const [a, b] of [
    [4.4, 0.1],
    [23, 0.15],
  ])
    act(2, 'fish', HX + a, QZ - 0.25, 0, { y: 0.72 });
  act(2, 'sleep', HX + 12.4, QZ - 1.5, 1.4, { y: 1.5 });
  for (const a of [11.8, 12.4, 13])
    C.put('box', HX + a, 1, QZ - 1.5, 0.7, 0.5, 0.7, '#d9c08a', 6, 1.3, { ry: a });
  hold(HX + 11, QZ - 2.4, HX + 14, QZ - 0.6);
  homes(
    C,
    2,
    narrow ? 20 : 27,
    (x, z) => z < HZ - (narrow ? 4 : 6) || (x > HX + 19 && z < QZ - 4),
    (x, z, r) => ({
      dome: r() < 0.2 && x > HX + 16,
      h: 1.15 + r() * 1.5,
      wall: '#fffaf0',
      roof: ['#ef6f4f', '#ef6f4f', '#f58a5c', '#f0b545'][(r() * 4) | 0],
      t: 0.8 + r() * 0.8,
    }),
  );
  wood(C, 2, 44, ['round', 'tall', 'round']);
  for (const p of [
    [HX + 1.4, HZ + 3.4],
    [HX + 8.8, HZ + 3.4],
    [HX + 15, HZ + 3.4],
    [HX + 21, HZ + 3],
    [HX + 5, QZ - 0.7],
    [HX + 13.6, QZ - 0.7],
  ])
    if (groundAt(...p) > 0.9) lit(C, ...p, 1.5);

  /* 3. the library in the snow */
  const snow = cols(['#e9f0fb', '#f3f7ff', '#ffffff', '#dfe8f7']),
    LX = narrow ? -21 : -19,
    LZ = narrow ? 33.4 : 32.5,
    lc = narrow ? 0.29 : 0.3,
    mx = narrow ? -14.2 : -10.9,
    mz = narrow ? 26 : 23.8,
    ice = narrow ? [-1.6, 29.4, 2.4] : [-1.8, 27.6, 2.9];
  lay(3, (x, z, e) => {
    if (e > 1) return null;
    if (Math.hypot(x - ice[0], z - ice[1]) < ice[2]) return { h: 1, c: hex('#9fd4ee'), k: 1 };
    const k = Math.max(Math.abs(x - mx), Math.abs(z - mz) * 1.15) + 1.2 * noise(x * 0.25, z * 0.25, 6),
      h = k < 3.2 ? 3 : k < 4.5 ? 2 : k < 5.8 ? 1 : 0;
    return { h: 1 + h, c: pick(snow, x, z), k: e > 0.93 && !h ? 1 : 0 };
  });
  {
    const w = wide('WRITING') * lc;
    hold(LX - 1, LZ - 2, LX + w + 1, LZ + 1.4);
    wall(D, 'WRITING', {
      x: LX,
      z: LZ,
      y: 1,
      c: lc,
      depth: 0.7,
      stone: '#5a2169',
      look: 2,
      crown: false,
      lit: false,
      snow: true,
      delay: 0.5,
    });
  }
  {
    // a library whose roof is an open book
    const y = groundAt(mx, mz),
      st = '#ecdcd6';
    D.put('box', mx, y - 0.6, mz, 5, 3.4, 3.8, st, 3, 0.75);
    D.put('box', mx, y + 2.7, mz, 5.3, 0.22, 4.1, '#d3b7ae', 2, 0.9);
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++)
        D.put(
          'box',
          mx + s * 0.04,
          y + 3.02 + k * 0.1,
          mz,
          s * 3.1,
          0.1,
          4.3,
          k ? '#fff8e8' : '#a5476a',
          k > 2 ? 26 : k ? 6 : 2,
          1 + k * 0.05,
          { rz: s * 0.2 },
        );
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++) {
        const q = 0.7 + (k % 2 ? 0 : 0.1),
          a = 1.45;
        D.put(
          'box',
          mx + s * (a * Math.cos(0.2) - 0.08),
          y + 3.4 + a * Math.sin(0.2) + 0.02,
          mz - 1.3 + k * 0.62,
          1.7 * q,
          0.06,
          0.16,
          '#8c7a9e',
          2,
          1.3,
          { rz: s * 0.2 },
        );
      }
    for (const a of [-1.9, -0.95, 0.95, 1.9]) {
      D.put('can', mx + a, y, mz + 2.2, 0.34, 2.5, 0.34, '#fff6ee', 2, 0.95);
    }
    D.put('box', mx, y + 2.4, mz + 2.2, 5, 0.3, 0.5, '#fff6ee', 2, 1.05);
    D.put('box', mx, y, mz + 1.94, 0.9, 1.6, 0.06, '#6d3f52', 6, 1);
    for (const a of [-1.4, 1.4]) D.put('box', mx + a, y + 0.7, mz + 1.94, 0.5, 1, 0.06, '#ffb45c', 5, 1.1);
    for (const b of [-1, 0.4]) D.put('box', mx + 2.52, y + 0.7, mz + b, 0.06, 1, 0.5, '#ffb45c', 5, 1.1);
    for (let i = 0; i < 3; i++)
      D.put('box', mx, y - 0.2 - i * 0.28, mz + 2.7 + i * 0.3, 5 - i * 0.4, 0.3, 0.5, '#f4eae4', 2, 0.9);
    tower(D, mx - 3.1, mz - 1, y - 1, 0.95, 6.4, {
      stone: st,
      roof: '#a5476a',
      kind: 12,
      t: 0.9,
      storeys: 3,
      flagged: '#ffd257',
    });
    hold(mx - 4.6, mz - 3, mx + 3.4, mz + 4.2);
    stamp(mx - 2.5, mz - 1.9, mx + 2.5, mz + 1.9, y + 3);
    lamp(mx, mz + 3, 7, 0.9);
  }
  way(
    [
      [LX + 1, LZ + 7.2],
      [LX + 16, LZ + 7.2],
      [2, 34.9],
    ],
    0.6,
    16,
  );
  paths.push({
    pts: Array.from({ length: 13 }, (_, i) => [
      ice[0] + Math.cos((i / 12) * TAU) * ice[2] * 0.62,
      ice[1] + Math.sin((i / 12) * TAU) * ice[2] * 0.62,
    ]),
    people: 7,
    skate: true,
    off: 0.7,
  });
  hold(ice[0] - ice[2], ice[1] - ice[2], ice[0] + ice[2], ice[1] + ice[2]);
  spots.books = (
    narrow
      ? [
          [3.4, 4.6],
          [8.2, 4.6],
          [13, 4.4],
          [6, 9.4],
          [11.2, 9.4],
        ]
      : [
          [4.7, 4.9],
          [9.3, 5],
          [13.9, 4.7],
          [8.4, 9.5],
          [13.2, 9.6],
        ]
  ).map(([a, b], i) => {
    const x = LX + a,
      z = LZ + b,
      y = Math.max(1, groundAt(x, z)),
      cc = ['#e2574c', '#2f8fd0', '#f0b23c', '#3e9d7b', '#8a5bc7'],
      w = 3.7,
      d = 2.7,
      h = 1.12,
      n = 1 + (i % 2 ? 0 : 1),
      t0 = 0.9 + i * 0.1;
    for (let k = 0; k < n; k++) {
      const Y = y + k * h,
        col = cc[(i + k * 2) % 5],
        s = k ? 0.88 : 1,
        T = t0 + k * 0.14;
      D.put('box', x, Y, z, w * s, 0.12, d * s, col, 2, T);
      D.put('box', x + 0.06, Y + 0.12, z, w * s - 0.24, h - 0.24, d * s - 0.2, '#fff6e2', 6, T);
      D.put('box', x, Y + h - 0.12, z, w * s, 0.12, d * s, col, 2, T);
      D.put('box', x - (w * s) / 2 + 0.06, Y, z, 0.13, h, d * s, col, 2, T);
    }
    const E = z + d / 2 - 0.1;
    D.put('box', x + 0.2, y + 0.12, E, 0.46, 0.84, 0.06, '#4a2f45', 6, t0 + 0.3);
    for (const q of [-1.2, -0.55, 0.95, 1.45])
      D.put('box', x + q, y + 0.4, E, 0.32, 0.44, 0.06, '#ffb45c', 5, t0 + 0.3);
    for (const q of [-0.7, 0, 0.7])
      D.put('box', x + w / 2 - 0.12, y + 0.4, z + q, 0.06, 0.44, 0.32, '#ffb45c', 5, t0 + 0.3);
    if (n > 1)
      for (const q of [-0.9, 0, 0.8])
        D.put('box', x + q, y + h + 0.36, z + d * 0.44 - 0.08, 0.3, 0.42, 0.06, '#ffb45c', 5, t0 + 0.4);
    D.put('box', x + 1, y + n * h, z - 0.6, 0.36, 0.8, 0.36, '#a86a5b', 3, t0 + 0.35);
    smoke.push([x + 1, y + n * h + 1, z - 0.6]);
    D.put('box', x + 1.4, y + 0.12, z + d / 2 + 0.5, 0.4, 0.07, 1, '#ff5a5f', 9, t0 + 0.35);
    const m = [x - 0.4, y + n * h + 0.01, z + 0.1];
    D.put('box', m[0], m[1] - 0.02, m[2], w * 0.56, 0.05, d * 0.5, '#fff6e2', 2, t0 + 0.4);
    for (let k = 0; k < 3; k++)
      D.put(
        'box',
        m[0],
        m[1],
        m[2] - 0.38 + k * 0.38,
        w * (k === 2 ? 0.24 : 0.42),
        0.06,
        0.12,
        cc[(i + (n - 1) * 2) % 5],
        2,
        t0 + 0.42,
      );
    D.put('box', x + 0.9, y + n * h, z + 0.75, 1.1, 0.1, 0.8, '#ffffff', 2, t0 + 0.44);
    stamp(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + n * h);
    hold(x - w / 2 - 0.4, z - d / 2 - 0.4, x + w / 2 + 0.4, z + d / 2 + 1);
    lamp(x, z + 1.4, 3.6, 0.9);
    thuds.push([3, t0 + 0.2, x, y, z, 1.6]);
    return [x, y + n * h, z];
  });
  acts.push(
    {
      k: 'read',
      id: 3,
      x: spots.books[1][0] - 0.3,
      y: spots.books[1][1] + 0.06,
      z: spots.books[1][2] + 0.5,
      ry: 0.5,
      t: 1.8,
      c: 3,
      ph: 0,
    },
    {
      k: 'sleep',
      id: 3,
      x: spots.books[2][0] - 0.4,
      y: spots.books[2][1] + 0.1,
      z: spots.books[2][2] + 0.1,
      ry: 1.2,
      t: 1.8,
      c: 1,
      ph: 2,
      book: true,
    },
  );
  {
    const [x, z] = narrow ? [-3.6, 33.2] : [-3.4, 32.2];
    for (const [h, s] of [
      [0.45, 1.15],
      [1.2, 0.85],
      [1.78, 0.6],
    ])
      D.put('puff', x, 1 + h, z, s, s, s, '#ffffff', 7, 1.4 + h * 0.1);
    D.put('cone', x + 0.2, 2.78, z + 0.26, 0.09, 0.42, 0.09, '#ff8a3c', 2, 1.7, { rx: 1.4, ry: 0.7 });
    D.put('can', x, 3.02, z, 0.66, 0.06, 0.66, '#2b2636', 2, 1.7);
    D.put('can', x, 3.05, z, 0.42, 0.4, 0.42, '#2b2636', 2, 1.7);
    hold(x - 0.9, z - 0.9, x + 0.9, z + 0.9);
    act(3, 'wave', x + 1.3, z + 0.3, -1.2, { y: 1 });
    act(3, 'work', x - 0.9, z + 0.7, 1.9, { y: 1 });
  }
  spots.sled = [
    [mx + 2.6, mz + 3],
    [mx + 5, mz + 6],
  ];
  if (!narrow) washing(D, [LX + 16.2, 1, LZ + 5.4], [LX + 19, 1, LZ + 5.4], 1.9, 1.7, R, true);
  homes(
    D,
    3,
    6,
    (x, z) => (x > mx + 5 && z < 27) || (x < mx - 6 && z < 29),
    (x, z, r) => ({
      h: 1.2 + r() * 0.8,
      wall: '#f6e6e0',
      roof: ['#a5476a', '#4a6fd6'][(r() * 2) | 0],
      kind: 12,
      t: 1 + r() * 0.7,
    }),
  );
  wood(D, 3, 60, ['pine', 'snow', 'snow', 'snow']);
  for (const p of [
    [LX + 1.6, LZ + 3.3],
    [LX + 7, LZ + 3.2],
    [LX + 11.6, LZ + 3.2],
    [LX + 16.4, LZ + 3.3],
    [LX + 6, LZ + 8.4],
    [ice[0] - 3.2, ice[1] + 1.6],
  ])
    if (groundAt(...p) > 0.9) lit(D, ...p, 1.5);

  const bridges = [
      [8, narrow ? 3.3 : 4.25, 17, narrow ? 3.3 : 4.25, 1],
      [0.8, 10, 0.8, 20, 3],
      [-15.5, -20, -15.5, -38, 2],
    ],
    span = ([x0, z0, x1, z1, id]) => {
      const I = isles[id],
        ax = x0 !== x1,
        L = Math.abs(ax ? x1 - x0 : z1 - z0),
        s = Math.sign(ax ? x1 - x0 : z1 - z0),
        at = (i) => (ax ? [x0 + s * i, z0] : [x0, z0 + s * i]);
      const dry = (i) => {
        const [x, z] = at(i);
        return groundAt(x, z) > 0.05;
      };
      let a = 0,
        b = L;
      while (dry(a + 0.5) && a < L) a += 0.5;
      while (dry(b - 0.5) && b > a) b -= 0.5;
      const n = Math.max(1, Math.round((b - a) / 3.4)),
        w = (b - a) / n,
        col = '#ffe9dc';
      for (let k = 0; k < n; k++) {
        const m = a + (k + 0.5) * w,
          [x, z] = at(m),
          t = 0.3 + k * 0.1;
        I.put('box', x, 0.72, z, ax ? w : 2.3, 0.34, ax ? 2.3 : w, col, 3, t);
        for (const e of [-1.08, 1.08])
          I.put(
            'box',
            ax ? x : x + e,
            1.06,
            ax ? z + e : z,
            ax ? w : 0.2,
            0.36,
            ax ? 0.2 : w,
            col,
            2,
            t + 0.1,
          );
        const [px, pz] = at(a + k * w + (k ? 0 : 0.6));
        I.put('box', px, -1.6, pz, ax ? 0.9 : 2.5, 2.5, ax ? 2.5 : 0.9, '#e9cdbf', 3, t);
        for (const q of [-0.32, 0.32]) {
          const [gx, gz] = at(m + q * w);
          I.put('box', gx, 0.3, gz, ax ? w * 0.22 : 2.1, 0.46, ax ? 2.1 : w * 0.22, col, 3, t);
        }
      }
      const [p, q] = [at(a - 0.4), at(b + 0.4)];
      stamp(
        Math.min(p[0], q[0]) - (ax ? 0 : 1),
        Math.min(p[1], q[1]) - (ax ? 1 : 0),
        Math.max(p[0], q[0]) + (ax ? 0 : 1),
        Math.max(p[1], q[1]) + (ax ? 1 : 0),
        1.06,
        'deck',
      );
    };
  return {
    isles,
    bridges: () => {
      for (const b of bridges) span(b);
    },
    paths,
    smoke,
    lamps,
    spots,
    acts,
    carts,
    cranes,
    thuds,
    W1,
    W2,
  };
}
export function roadAt(paths, x, z) {
  let m = 99;
  for (const p of paths) {
    if (p.guard) continue;
    for (let i = 1; i < p.pts.length; i++) {
      const [a, b] = p.pts[i - 1],
        [c, d] = p.pts[i],
        u = c - a,
        v = d - b,
        t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v));
      m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t));
    }
  }
  return m;
}
