/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a kingdom is made of: houses, towers, trees, stalls, washing lines, scaffolding, barrels and hay.
// Each one takes the island it stands on, a place, and how many seconds into the island's age it goes up.
import { mix, TAU } from '../kit/shape.js';
import { stamp } from './engine.js';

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
export const at = (I, x, y, z, face, t) => {
  const a = (face * Math.PI) / 2,
    c = Math.cos(a),
    s = Math.sin(a);
  return (shape, X, Y, Z, sx, sy, sz, col, kind = 2, o = {}) =>
    I.put(shape, x + X * c + Z * s, y + Y, z - X * s + Z * c, sx, sy, sz, col, kind, t + (o.t || 0), {
      ...o,
      ry: a + (o.ry || 0),
    });
};
export const beam = (I, a, b, w, col, kind, t) => {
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
