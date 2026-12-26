/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solids as triangles. The same shapes with few corners or with many: that is most of what thirty years of graphics cards were about.
//
//   mesh(parts, fine)     one mesh for a whole figure: { at, normal, uv, part, faces }
//                         fine 0: twelve triangles to a box. 3: round edges. `at` and `uv` are in the part's own space, in metres
//   boxes(list)           plain boxes of a room: { at: [x, y, z], half: [x, y, z], stuff, skip: 'udlrfb' }, in the world's space
const PI = Math.PI;

const push = (m, p, n, uv, part) => {
  m.at.push(...p);
  m.normal.push(...n);
  m.uv.push(...uv);
  m.part.push(part);
  return m.part.length - 1;
};
const flat = (p, axis) => (axis === 0 ? [p[2], p[1]] : axis === 1 ? [p[0], p[2]] : [p[0], p[1]]);

function box(m, [hx, hy, hz], r, fine, part) {
  const half = [hx, hy, hz];
  // where a side is cut: its rounded edges take `fine` steps each
  const steps = (h) => {
    if (!fine) return [-h, h];
    const out = [];
    for (let i = 0; i <= fine; i++) out.push(-h + r - r * Math.tan((1 - i / fine) * PI * 0.25));
    return [...out, ...out.map((v) => -v).reverse()];
  };
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const [us, vs] = [steps(half[u]), steps(half[v])];
      const first = m.part.length;
      for (const b of vs)
        for (const a of us) {
          const p = [0, 0, 0];
          p[axis] = sign * half[axis];
          p[u] = a;
          p[v] = b;
          const n = [0, 0, 0];
          n[axis] = sign;
          if (fine) {
            const q = p.map((c, i) => Math.max(-(half[i] - r), Math.min(half[i] - r, c)));
            const d = p.map((c, i) => c - q[i]);
            const l = Math.hypot(...d) || 1;
            for (let i = 0; i < 3; i++) {
              n[i] = d[i] / l;
              p[i] = q[i] + n[i] * r;
            }
          }
          push(m, p, n, flat(p, axis), part);
        }
      const w = us.length;
      for (let j = 0; j < vs.length - 1; j++)
        for (let i = 0; i < w - 1; i++) {
          const k = first + j * w + i;
          sign > 0
            ? m.faces.push(k, k + 1, k + w, k + 1, k + w + 1, k + w)
            : m.faces.push(k, k + w, k + 1, k + 1, k + w, k + w + 1);
        }
    }
}

// a ball or, with a straight piece in its middle, a rod with round ends
function round(m, [hx, hy, hz], straight, around, up, part) {
  const first = m.part.length;
  for (let j = 0; j <= up; j++) {
    const b = (j / up) * PI;
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * PI * 2;
      const n = [Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)];
      const p =
        straight === null
          ? [n[0] * hx, n[1] * hy, n[2] * hz]
          : [n[0] * hx, n[1] * hx + (j * 2 < up ? straight : -straight), n[2] * hx];
      const k = straight === null ? [n[0] / hx, n[1] / hy, n[2] / hz] : n;
      const l = Math.hypot(...k);
      push(
        m,
        p,
        k.map((c) => c / l),
        [(i / around) * 0.3, p[1]],
        part,
      );
    }
  }
  const w = around + 1;
  for (let j = 0; j < up; j++)
    for (let i = 0; i < around; i++) {
      const k = first + j * w + i;
      if (j) m.faces.push(k, k + w, k + 1);
      if (j < up - 1) m.faces.push(k + 1, k + w, k + w + 1);
    }
}

const start = () => ({ at: [], normal: [], uv: [], part: [], faces: [] });

export function mesh(parts, fine) {
  const m = start();
  parts.forEach((p, i) => {
    const small = Math.max(...p.half) < 0.06;
    const [around, up] =
      fine === 0
        ? [4, 2]
        : fine === 1
          ? [small ? 6 : 8, small ? 4 : 6]
          : fine === 2
            ? [small ? 10 : 14, small ? 6 : 10]
            : [small ? 14 : 26, small ? 9 : 16];
    if (p.shape === 'box') box(m, p.half, p.r, fine === 0 ? 0 : fine, i);
    else if (p.shape === 'egg') round(m, p.half, null, around, up, i);
    else
      round(
        m,
        p.half,
        p.half[1],
        Math.max(fine ? 5 : 3, around >> 1),
        fine === 0 ? 3 : Math.max(4, (up >> 1) * 2),
        i,
      );
  });
  return m;
}

const SIDES = { r: [0, 1], l: [0, -1], u: [1, 1], d: [1, -1], f: [2, 1], b: [2, -1] };
export function boxes(list, cut = () => 1) {
  const m = start();
  list.forEach((b, i) => {
    for (const [name, [axis, sign]] of Object.entries(SIDES)) {
      if (b.skip?.includes(name)) continue;
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const [nu, nv] = [cut(b, b.half[u] * 2), cut(b, b.half[v] * 2)];
      const first = m.part.length;
      for (let j = 0; j <= nv; j++)
        for (let k = 0; k <= nu; k++) {
          const p = [0, 0, 0];
          p[axis] = b.at[axis] + sign * b.half[axis];
          p[u] = b.at[u] + ((k / nu) * 2 - 1) * b.half[u];
          p[v] = b.at[v] + ((j / nv) * 2 - 1) * b.half[v];
          const n = [0, 0, 0];
          n[axis] = sign;
          push(m, p, n, flat(p, axis), i);
        }
      const w = nu + 1;
      for (let j = 0; j < nv; j++)
        for (let k = 0; k < nu; k++) {
          const q = first + j * w + k;
          sign > 0
            ? m.faces.push(q, q + 1, q + w, q + 1, q + w + 1, q + w)
            : m.faces.push(q, q + w, q + 1, q + 1, q + w, q + w + 1);
        }
    }
  });
  return m;
}
