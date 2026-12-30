/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hollow in a doll's belly, arched like a small stage, with a gilded frame and a lamp above. Its size comes from the page.
// Heights are px below her crown, as in dolls.js, and x is px from the middle.
import { sin, cos, TAU, PI, hypot, max, min } from './paintbox.js';
import { CUT, SKIN, facing } from './lathe.js';

export function nicheOf(line, box, crown) {
  const wide = min((box.w / 2) * 0.93, line.belly * 0.76),
    top = min(line.neck - 0.24 * line.belly, crown - box.y - 0.1 * box.h),
    foot = crown - (box.y + box.h) + 14,
    high = max(60, top - foot),
    spring = foot + high * 0.42; // where the arch begins
  const outline = (y) => {
    if (y > top + 0.01 || y < foot - 0.01) return null;
    const t = max(0, (y - spring) / (top - spring));
    return wide * Math.sqrt(max(0, 1 - t * t)) ** 0.9;
  };
  const deep = -line.belly + 0.5 * line.belly; // z of the back, from her axis
  return {
    wide,
    top,
    foot,
    high,
    back: 0.36 * line.belly,
    front: Math.sqrt(line.belly ** 2 - (wide * 0.5) ** 2),
    deep,
    half(r, y) {
      const w = outline(y);
      return w === null ? null : Math.asin(min(0.985, w / max(1, r)));
    },
    // her outline needs a corner at the top and at the foot of the opening, and enough of them in the round of the arch
    rows(points) {
      const extra = [top, foot, ...[0.02, 0.06, 0.12, 0.2, 0.3].map((t) => top - t * (top - spring))];
      const out = points.slice();
      for (const y of extra) {
        const i = out.findIndex((p, j) => j > 6 && p[1] <= y);
        if (i < 1 || Math.abs(out[i][1] - y) < 0.4) continue;
        const a = out[i - 1],
          b = out[i],
          t = (a[1] - y) / (a[1] - b[1]);
        out.splice(i, 0, a.map((q, k) => q + (b[k] - q) * t)); // prettier-ignore
      }
      return out;
    },
    // the way round the opening on her skin, from the left foot over the arch to the right one
    path() {
      const left = [];
      for (let i = 0; i <= 16; i++) {
        const y =
          i < 5 ? foot + ((spring - foot) * i) / 5 : spring + (top - spring) * sin(((i - 5) / 11) * PI * 0.5);
        const x = outline(min(top, y)) ?? 0,
          r = line.wide(y);
        left.push([-x, y, Math.sqrt(max(1, r * r - x * x))]);
      }
      const right = left
        .slice(0, -1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z]);
      const floor = [];
      for (let i = 1; i < 8; i++) {
        const x = wide * (1 - i / 4),
          r = line.wide(foot);
        floor.push([x, foot, Math.sqrt(max(1, r * r - x * x))]);
      }
      return [...left, ...right, ...floor];
    },
  };
}

// a round moulding along a closed way
export function moulding(path, thick, y0, n = 8, closed = true) {
  const corners = [],
    faces = [],
    m = path.length;
  const end = closed ? m : m - 1,
    of = (i) => path[closed ? (i + m) % m : max(0, min(m - 1, i))];
  for (let i = 0; i <= end; i++) {
    const p = of(i),
      a = of(i - 1),
      b = of(i + 1);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = hypot(...d) || 1,
      t = d.map((q) => q / l);
    // outwards in the plane of the opening, and towards us
    let u = [t[1], -t[0], 0];
    const lu = hypot(...u) || 1;
    u = u.map((q) => q / lu);
    const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    for (let k = 0; k <= n; k++) {
      const c = cos((k / n) * TAU),
        s = sin((k / n) * TAU),
        q = [0, 1, 2].map((j) => u[j] * c + w[j] * s);
      corners.push(
        p[0] + q[0] * thick,
        p[1] - y0 + q[1] * thick,
        p[2] + q[2] * thick,
        ...q,
        i / m,
        k / n,
        SKIN,
      );
    }
  }
  for (let i = 0; i < end; i++)
    for (let k = 0; k < n; k++) {
      const a = i * (n + 1) + k,
        b = a + n + 1;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return facing({ corners, faces });
}
// the walls, the floor and the back of the hollow
export function hollow(niche, path, y0) {
  const corners = [],
    faces = [],
    m = path.length,
    z1 = niche.back;
  for (let i = 0; i < m; i++) {
    const p = path[i],
      q = path[(i + 1) % m],
      l = hypot(q[0] - p[0], q[1] - p[1]) || 1,
      n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, 0],
      first = corners.length / 9;
    for (const c of [p, q]) for (const z of [c[2], z1]) corners.push(c[0], c[1] - y0, z, ...n, z / 300, (c[0] + c[1]) / 300, CUT); // prettier-ignore
    faces.push(first, first + 1, first + 2, first + 2, first + 1, first + 3);
  }
  const first = corners.length / 9;
  const mid = (niche.top + niche.foot) / 2;
  for (const c of [[0, mid], ...path, path[0]])
    corners.push(c[0], c[1] - y0, z1, 0, 0, 1, c[0] / 300, c[1] / 300, CUT);
  for (let i = 1; i <= m; i++) faces.push(first, first + i + 1, first + i);
  return facing({ corners, faces });
}
