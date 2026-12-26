/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the figures are sculpted from: tapering capsules, eggs and rounded blocks, melted together where they meet.
import { nets, TAU } from '../kit/shape.js';

export { TAU };
export const S = Math.sin,
  C = Math.cos,
  wrap = (v) => ((v % 1) + 1) % 1;
// limb: a tapering capsule from a to z. egg: an egg. block: a rounded box, turned by the frame it is given.
// Each says its colour first, then how softly it joins the rest. `flat` squeezes a limb from the side.
export const limb = (c, k, a, z, ra, rb, flat = 1) => ['b', c, k, flat, ...a, ...z, ra, rb],
  egg = (c, k, p, r, flat = 1) => ['e', c, k, flat, ...p, ...r],
  block = (c, k, frame, p, half, round) => ['q', c, k, 1, ...frame.to(...p), ...half, round, frame];

/* A frame to build a head in: where it is, which way the face looks (0 is along x, a quarter turn is towards the viewer), and its tilt. */
export function facing([px, py, pz], turn, tilt = 0) {
  const face = [C(turn), 0, S(turn)],
    side = [S(turn) * C(tilt), S(tilt), -C(turn) * C(tilt)],
    up = [-S(turn) * S(tilt), C(tilt), C(turn) * S(tilt)];
  return {
    side,
    up,
    face,
    at: [px, py, pz],
    to: (x, y, z) => [0, 1, 2].map((i) => [px, py, pz][i] + side[i] * x + up[i] * y + face[i] * z),
  };
}

function toBlock(p, x, y, z) {
  const { side, up, face } = p[11],
    X = x - p[4],
    Y = y - p[5],
    Z = z - p[6],
    r = p[10],
    a = Math.abs(X * side[0] + Y * side[1] + Z * side[2]) - p[7] + r,
    b = Math.abs(X * up[0] + Y * up[1] + Z * up[2]) - p[8] + r,
    c = Math.abs(X * face[0] + Y * face[1] + Z * face[2]) - p[9] + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
}

function far(p, x, y, z) {
  if (p[0] === 'q') return toBlock(p, x, y, z);
  const zz = (z - p[6]) * p[3] + p[6];
  if (p[0] === 'e') {
    const X = x - p[4],
      Y = y - p[5],
      Z = zz - p[6],
      a = p[7],
      q = p[8],
      c = p[9],
      k0 = Math.sqrt((X * X) / (a * a) + (Y * Y) / (q * q) + (Z * Z) / (c * c)),
      k1 = Math.sqrt((X * X) / a ** 4 + (Y * Y) / q ** 4 + (Z * Z) / c ** 4);
    return k1 < 1e-9 ? -Math.min(a, q, c) : (k0 * (k0 - 1)) / k1;
  }
  const dx = p[7] - p[4],
    dy = p[8] - p[5],
    dz = p[9] - p[6],
    X = x - p[4],
    Y = y - p[5],
    Z = zz - p[6];
  let t = (X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz + 1e-9);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const u = X - dx * t,
    v = Y - dy * t,
    w = Z - dz * t;
  return Math.sqrt(u * u + v * v + w * w) - p[10] - (p[11] - p[10]) * t;
}
/* One solid piece out of all the parts, as a mesh with a colour number for every point. */
export function solid(parts, cell, paint) {
  const lo = [9, 9, 9],
    hi = [-9, -9, -9];
  for (const p of parts) {
    const r =
      p[0] === 'q'
        ? [0, 0, 0].fill(Math.hypot(p[7], p[8], p[9]))
        : p[0] === 'e'
          ? [p[7], p[8], p[9]]
          : [Math.max(p[10], p[11]), Math.max(p[10], p[11]), Math.max(p[10], p[11]) / p[3]];
    for (let i = 0; i < 3; i++) {
      const a = p[4 + i],
        q = p[0] === 'b' ? p[7 + i] : a;
      lo[i] = Math.min(lo[i], Math.min(a, q) - r[i]);
      hi[i] = Math.max(hi[i], Math.max(a, q) + r[i]);
    }
  }
  const f = (x, y, z) => {
      let d = 9;
      for (const p of parts) {
        const v = far(p, x, y, z),
          k = p[2];
        if (k && Math.abs(d - v) < k) {
          const h = (k - Math.abs(d - v)) / k;
          d = Math.min(d, v) - h * h * k * 0.25;
        } else if (v < d) d = v;
      }
      return d;
    },
    m = nets(
      f,
      lo.map((v) => v - cell * 2),
      hi.map((v) => v + cell * 2.5),
      cell,
    ),
    n = m.pos.length / 3,
    col = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3],
      y = m.pos[i * 3 + 1],
      z = m.pos[i * 3 + 2];
    let d = 9,
      c = 0;
    for (const p of parts) {
      const v = far(p, x, y, z) - (p[2] ? 0 : 0.004);
      if (v < d) {
        d = v;
        c = p[1];
      }
    }
    col[i] = paint ? paint(c, x, y, z) : c;
  }
  return { pos: m.pos, nor: m.nor, idx: m.idx, col };
}
// where a two-part limb bends so that its end is at the foot. way: which side the joint goes to
export function joint(ax, ay, cx, cy, l1, l2, way) {
  let dx = cx - ax,
    dy = cy - ay,
    L = Math.hypot(dx, dy),
    m = (l1 + l2) * 0.995;
  if (L > m) {
    dx *= m / L;
    dy *= m / L;
    L = m;
  }
  const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * way;
  return [ax + (dx / L) * k - (dy / L) * h, ay + (dy / L) * k + (dx / L) * h, ax + dx, ay + dy];
}
