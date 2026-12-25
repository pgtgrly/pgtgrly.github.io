// Shapes to cut. A shape is a list of closed outlines; where outlines of one shape overlap they are one opening, and a "gap" is paper left standing inside it.
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
export const area = (p) => {
  let s = 0;
  for (let i = 0, n = p.length; i < n; i++) {
    const a = p[i],
      b = p[(i + 1) % n];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
export const solid = (p) => (area(p) < 0 ? p.slice().reverse() : p),
  gap = (p) => {
    const q = solid(p).slice().reverse();
    q.gap = true;
    return q;
  };
export const oval = (x, y, rx, ry = rx, a = 0, n = 36) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      u = Math.cos(t) * rx,
      v = Math.sin(t) * ry;
    return [x + u * c - v * s, y + u * s + v * c];
  });
};
export const rect = (x, y, w, h, r = 0) => {
  if (!r)
    return [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
  const out = [];
  for (const [cx, cy, a] of [
    [x + w - r, y + r, -0.25],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, 0.25],
    [x + r, y + r, 0.5],
  ])
    for (let i = 0; i <= 8; i++) {
      const t = (a + i / 32) * TAU;
      out.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
  return out;
};
// a smooth closed line through points; a point with a third number is a corner
export function through(P, n = 7) {
  const out = [],
    N = P.length;
  for (let i = 0; i < N; i++) {
    const a = P[(i + N - 1) % N],
      b = P[i],
      c = P[(i + 1) % N],
      d = P[(i + 2) % N],
      m0 = b[2] ? [(c[0] - b[0]) * 0.6, (c[1] - b[1]) * 0.6] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2],
      m1 = c[2] ? [(c[0] - b[0]) * 0.6, (c[1] - b[1]) * 0.6] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        t2 = t * t,
        t3 = t2 * t,
        h = 2 * t3 - 3 * t2 + 1,
        k = t3 - 2 * t2 + t,
        l = -2 * t3 + 3 * t2,
        m = t3 - t2;
      out.push([h * b[0] + k * m0[0] + l * c[0] + m * m1[0], h * b[1] + k * m0[1] + l * c[1] + m * m1[1]]);
    }
  }
  return out;
}
// a limb: thick here, thin there, round at the joints
export function limb(P, w) {
  const out = [],
    at = (i) => (typeof w === 'function' ? w(i / (P.length - 1)) : Array.isArray(w) ? w[i] : w);
  for (let i = 0; i < P.length; i++) {
    const [x, y] = P[i],
      r = at(i) / 2;
    out.push(oval(x, y, r, r, 0, r > 20 ? 26 : 14));
    if (!i) continue;
    const [u, v] = P[i - 1],
      q = at(i - 1) / 2,
      l = Math.hypot(x - u, y - v) || 1,
      nx = (v - y) / l,
      ny = (x - u) / l;
    out.push([
      [u + nx * q, v + ny * q],
      [u - nx * q, v - ny * q],
      [x - nx * r, y - ny * r],
      [x + nx * r, y + ny * r],
    ]);
  }
  return out;
}
export const bend = (P, n = 24) => {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)],
      m = Math.max(2, Math.round(n / (P.length - 1)));
    for (let j = 0; j < m; j++) {
      const t = j / m,
        f = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(P.at(-1));
  return out;
};
// an outline written the way drawings are written
let pen;
export function path(d, n = 160) {
  pen ||= document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pen.setAttribute('d', d);
  const L = pen.getTotalLength(),
    out = [];
  for (let i = 0; i < n; i++) {
    const p = pen.getPointAtLength((L * i) / n);
    out.push([p.x, p.y]);
  }
  return out;
}
export const put = (shape, x, y, s = 1, a = 0, flip = 1, sy = s) => {
  const c = Math.cos(a),
    n = Math.sin(a);
  return shape.map((p) => {
    const q = p.map(([u, v]) => {
      u *= s * flip;
      v *= sy;
      return [x + u * c - v * n, y + u * n + v * c];
    });
    if (p.gap) q.gap = true;
    return q;
  });
};
export const box = (shape) => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const p of shape)
    for (const [x, y] of p) {
      if (x < a) a = x;
      if (x > c) c = x;
      if (y < b) b = y;
      if (y > d) d = y;
    }
  return [a, b, c, d];
};

// round what is meant to be round, keep every corner
const round = (P) => {
  if (P.length < 6) return P;
  const out = [],
    n = P.length,
    ring = Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 0.01,
    sharp = (a, b, c) => {
      const u = [b[0] - a[0], b[1] - a[1]],
        v = [c[0] - b[0], c[1] - b[1]],
        l = Math.hypot(...u) * Math.hypot(...v);
      return (
        l < 1e-9 ||
        (u[0] * v[0] + u[1] * v[1]) / l < 0.8 ||
        Math.max(Math.hypot(...u), Math.hypot(...v)) > 4 * Math.min(Math.hypot(...u), Math.hypot(...v))
      );
    };
  for (let i = 0; i < n - 1; i++) {
    const b = P[i],
      c = P[i + 1];
    let a = i ? P[i - 1] : ring ? P[n - 2] : null,
      d = i < n - 2 ? P[i + 2] : ring ? P[1] : null;
    if (!a || sharp(a, b, c)) a = null;
    if (!d || sharp(b, c, d)) d = null;
    out.push(b);
    if (!a && !d) continue;
    a ||= [b[0] * 2 - c[0], b[1] * 2 - c[1]];
    d ||= [c[0] * 2 - b[0], c[1] * 2 - b[1]];
    for (let j = 1; j < 4; j++) {
      const t = j / 4,
        f = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(P[n - 1]);
  return out;
};
// one letter of the stroke alphabet, cut thick, with proper corners
export function letter(strokes, cx, cy, sx, sy, fat) {
  const out = [],
    h = fat / 2;
  for (const s of strokes) {
    const P = round(s.filter((p, i) => !i || Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) > 1e-4))
        .map(([x, y]) => [cx + x * sx, cy - y * sy])
        .filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.01),
      ring = P.length > 6 && Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < 1,
      N = P.length;
    if (N === 1) {
      out.push(oval(P[0][0], P[0][1], h));
      continue;
    }
    const dir = [];
    for (let i = 1; i < N; i++) {
      const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1;
      dir.push([(P[i][0] - P[i - 1][0]) / l, (P[i][1] - P[i - 1][1]) / l]);
    }
    const square = N <= 5 && !(N === 2 && Math.abs(dir[0][1]) < 0.1) ? h : 0;
    for (let i = 1; i < N; i++) {
      let [a, b] = [P[i - 1], P[i]];
      const d = dir[i - 1];
      if (i === 1 && !ring) a = [a[0] - d[0] * square, a[1] - d[1] * square];
      if (i === N - 1 && !ring) b = [b[0] + d[0] * square, b[1] + d[1] * square];
      const n = [-d[1] * h, d[0] * h];
      if (N > 5) {
        a = [a[0] - d[0] * 0.6, a[1] - d[1] * 0.6];
        b = [b[0] + d[0] * 0.6, b[1] + d[1] * 0.6];
      }
      out.push([
        [a[0] + n[0], a[1] + n[1]],
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
      ]);
    }
    for (let i = ring ? 0 : 1; i < N - 1; i++) {
      const d = dir[(i + N - 2) % (N - 1)],
        e = dir[i],
        [x, y] = P[i],
        cr = d[0] * e[1] - d[1] * e[0],
        co = d[0] * e[0] + d[1] * e[1];
      if (Math.abs(cr) < 0.001 && co > 0) continue;
      const s = cr > 0 ? -1 : 1,
        a = [x - d[1] * h * s, y + d[0] * h * s],
        b = [x - e[1] * h * s, y + e[0] * h * s],
        k = 1 + co;
      const poly = [[x, y], a];
      if (co > -0.55) {
        const m = [a[0] + b[0] - 2 * x, a[1] + b[1] - 2 * y],
          q = 1 / k;
        poly.push([x + m[0] * q, y + m[1] * q]);
      } else {
        const m = 1.0;
        poly.push([a[0] + d[0] * h * m, a[1] + d[1] * h * m], [b[0] - e[0] * h * m, b[1] - e[1] * h * m]);
      }
      poly.push(b);
      out.push(poly);
    }
  }
  return out;
}

/* ---- the cast. Feet on y = 0, up is minus, facing right ---- */
const up = (P) => P.map((p) => [p[0], -p[1], ...(p[2] ? [1] : [])]);
const bow = (ax, ay, bx, by, l1, l2, side) => {
  let dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy);
  const m = (l1 + l2) * 0.999;
  if (d > m) {
    dx *= m / d;
    dy *= m / d;
    d = m;
  }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
    h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  return [
    [ax + (dx * a) / d - ((dy * h) / d) * side, ay + (dy * a) / d + ((dx * h) / d) * side],
    [ax + dx, ay + dy],
  ];
};
export function cat({ step = 0, go = 0, t = 0, look = 0 } = {}) {
  const out = [],
    bob = 0.016 * Math.sin(step * TAU * 2) * go,
    arch = 0.02 * Math.sin(step * TAU) * go,
    foot = (ph) => {
      ph = (((step + ph) % 1) + 1) % 1;
      const D = 0.62;
      return ph < D
        ? [mix(0.3, -0.3, ph / D) * go, 0, 0]
        : ((k) => [
            mix(-0.3, 0.3, smooth(0, 1, k)) * go,
            0.15 * Math.sin(k * Math.PI) * go,
            Math.sin(k * Math.PI) * go,
          ])((ph - D) / (1 - D));
    };
  out.push(
    through(
      up([
        [-0.88, 0.82 + bob],
        [-0.72, 1.03 + bob],
        [-0.32, 1.02 + bob + arch],
        [0.1, 1.0 + bob + arch],
        [0.44, 1.07 - bob],
        [0.66, 1.1 - bob],
        [0.8, 0.92 - bob],
        [0.76, 0.72 - bob],
        [0.52, 0.52 - bob],
        [0.1, 0.53 + arch],
        [-0.32, 0.57 + arch],
        [-0.62, 0.52 + bob],
        [-0.84, 0.6 + bob],
      ]),
      8,
    ),
  );
  const hy = 1.27 - bob - 0.03 * look,
    hx = 0.95;
  out.push(
    ...limb(
      [
        [0.42, -(0.88 - bob)],
        [0.66, -(1.02 - bob)],
        [0.86, -(hy - 0.05)],
      ],
      [0.52, 0.44, 0.34],
    ),
    oval(hx, -hy, 0.222, 0.198, 0),
    oval(hx + 0.135, -(hy - 0.07), 0.102, 0.082, 0.1),
  );
  const flick = 0.02 * Math.max(0, Math.sin(t * 1.7) - 0.9) * 10;
  for (const [a, b, c] of [
    [-0.205, -0.015, -0.15 - flick],
    [0.02, 0.2, 0.165],
  ])
    out.push(
      through(
        up([
          [hx + a, hy + 0.04, 1],
          [hx + c, hy + 0.325, 1],
          [hx + b, hy + 0.1, 1],
          [hx + (a + b) / 2, hy + 0.02],
        ]),
        4,
      ),
    ); // head, muzzle, ears
  const leg = (ph, hind, off) => {
    const [fx, fy, l] = foot(ph);
    if (hind) {
      const X = -0.62 + off + fx,
        hip = [-0.6 + off * 0.3, 0.76 + bob],
        ankle = [X - 0.115 - 0.05 * l, fy + 0.245 + 0.05 * l],
        [k, e] = bow(...hip, ...ankle, 0.36, 0.34, 1);
      out.push(
        ...limb(up([hip, k, e]), [0.44, 0.24, 0.12]),
        ...limb(up([e, [X - 0.03, fy + 0.055]]), [0.12, 0.1]),
        oval(X + 0.035, -(fy + 0.046), 0.108, 0.05, -0.25 * l),
      );
    } else {
      const X = 0.5 + off + fx,
        sh = [0.5 + off * 0.3, 0.74 - bob],
        ankle = [X - 0.03 - 0.05 * l, fy + 0.1 + 0.05 * l],
        [k, e] = bow(...sh, ...ankle, 0.34, 0.335, -1);
      out.push(
        ...limb(up([sh, k, e]), [0.3, 0.175, 0.105]),
        ...limb(up([e, [X, fy + 0.05]]), [0.105, 0.098]),
        oval(X + 0.035, -(fy + 0.046), 0.102, 0.05, -0.25 * l),
      );
    }
  };
  leg(0, 1, -0.03);
  leg(0.5, 1, 0.05);
  leg(0.25, 0, -0.02);
  leg(0.75, 0, 0.07);
  const tail = [];
  let x = -0.8,
    y = 0.92 + bob;
  for (let i = 0; i <= 20; i++) {
    const k = i / 20;
    tail.push([x, -y]);
    const a =
      3.0 - 1.75 * smooth(0, 0.45, k) + 1.5 * smooth(0.62, 1, k) + 0.3 * Math.sin(t * 1.25 - k * 3) * k;
    x += Math.cos(a) * 0.058;
    y += Math.sin(a) * 0.058;
  }
  out.push(...limb(tail, (k) => mix(0.135, 0.075, k)));
  return out;
}
export function sitting({ t = 0 } = {}) {
  const s = 0.012 * Math.sin(t * 1.4),
    out = [
      through(
        up([
          [-0.34, 0.02],
          [-0.44, 0.22],
          [-0.36, 0.56],
          [-0.17, 0.86 + s],
          [0.02, 1.02 + s],
          [0.2, 1.0 + s],
          [0.27, 0.8 + s],
          [0.26, 0.52],
          [0.3, 0.24],
          [0.34, 0.02],
        ]),
        8,
      ),
      ...limb(
        up([
          [0.1, 1.0 + s],
          [0.13, 1.16 + s],
        ]),
        [0.36, 0.3],
      ),
      oval(0.16, -(1.26 + s), 0.222, 0.195),
      oval(0.29, -(1.19 + s), 0.1, 0.08, 0.1),
      ...limb(
        up([
          [0.22, 0.5],
          [0.25, 0.06],
        ]),
        [0.2, 0.11],
      ),
      oval(0.3, -0.045, 0.1, 0.045),
      oval(-0.02, -0.05, 0.32, 0.05),
    ];
  for (const [a, b, c] of [
    [-0.205, -0.015, -0.15],
    [0.02, 0.2, 0.165],
  ])
    out.push(
      through(
        up([
          [0.16 + a, 1.3 + s, 1],
          [0.16 + c, 1.575 + s, 1],
          [0.16 + b, 1.36 + s, 1],
          [0.16 + (a + b) / 2, 1.28 + s],
        ]),
        4,
      ),
    );
  const tail = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    tail.push([
      mix(-0.3, -0.98, k) + 0.06 * Math.sin(k * 5 + t * 0.9) * k,
      -(0.06 + 0.34 * k * k + 0.1 * Math.sin(t * 0.9 + k * 2.5) * k * k),
    ]);
  }
  out.push(...limb(tail, (k) => mix(0.13, 0.07, k)));
  return out;
}
export function coat(t, wind = 1, arm = 0) {
  const w = (k) => 0.016 * Math.sin(t * 1.9 + k) * wind,
    out = [];
  out.push(
    through(
      up([
        [-0.052, 0.862, 1],
        [-0.085, 0.835],
        [-0.118, 0.74],
        [-0.135, 0.6],
        [-0.185, 0.42],
        [-0.268 + w(0) * 1.6, 0.225 + w(1) * 0.5],
        [-0.352 + w(0.6) * 2.2, 0.118 + w(2), 1],
        [-0.262 + w(0.9), 0.098 + w(2.6) * 0.7],
        [-0.165 + w(1.2), 0.12 + w(3.2) * 0.8],
        [-0.07 + w(1.6), 0.095 + w(4) * 0.6],
        [0.03 + w(2), 0.115 + w(4.6) * 0.6],
        [0.118 + w(2.3), 0.092 + w(5) * 0.5],
        [0.192 + w(2.6), 0.122 + w(5.4) * 0.5, 1],
        [0.152, 0.3],
        [0.118, 0.48],
        [0.104, 0.62],
        [0.11, 0.74],
        [0.094, 0.825],
        [0.058, 0.868, 1],
      ]),
      8,
    ),
  ); // the coat
  out.push(
    up([
      [-0.06, 0.845],
      [-0.052, 0.905],
      [0.008, 0.88],
      [0.062, 0.9],
      [0.072, 0.84],
    ]),
    oval(0.012, -0.932, 0.048, 0.06),
    up([
      [0.052, 0.945],
      [0.074, 0.922],
      [0.058, 0.912],
    ]),
    ...limb(
      up([
        [0.01, 0.9],
        [0.004, 0.85],
      ]),
      [0.055, 0.07],
    ),
  ); // collar, face, neck
  out.push(
    through(
      up([
        [-0.112, 0.952, 1],
        [-0.02, 0.966],
        [0.105, 0.944, 1],
        [0.02, 0.95],
      ]),
      6,
    ),
    through(
      up([
        [-0.052, 0.955, 1],
        [-0.046, 1.012],
        [0.0, 1.026],
        [0.048, 1.01],
        [0.06, 0.95, 1],
      ]),
      6,
    ),
  ); // a hat
  for (const [k, l, h] of [
    [0, 0.3, 0],
    [1.4, 0.215, 0.034],
  ])
    out.push(
      ...limb(
        bend(
          [
            [-0.01, -0.87],
            [-0.075, -0.866 + h * 0.6 + w(k)],
            [-0.075 - l * 0.36, -0.892 + h + w(k + 1.4) * 1.5],
            [-0.075 - l * 0.7, -0.868 + h + w(k + 2.6) * 2.2],
            [-0.075 - l, -0.905 + h + w(k + 3.6) * 3],
          ],
          24,
        ),
        (u) => 0.05 * (1 - 0.15 * u) * (u > 0.9 ? 1 - (u - 0.9) * 5 : 1),
      ),
    );
  out.push(oval(0.0, -0.868, 0.064, 0.03)); // a scarf, going
  for (const [x, b] of [
    [-0.062, -0.02],
    [0.066, 0.012],
  ])
    out.push(
      ...limb(
        up([
          [x * 0.7, 0.2],
          [x + b, 0.055],
        ]),
        [0.085, 0.062],
      ),
      through(
        up([
          [x + b - 0.034, 0.072],
          [x + b - 0.038, 0.004, 1],
          [x + b + 0.088, 0.004, 1],
          [x + b + 0.08, 0.034],
          [x + b + 0.032, 0.06],
        ]),
        5,
      ),
    );
  const hand = [0.292, 0.64 + 0.01 * Math.sin(t * 1.3) + arm];
  out.push(
    ...limb(up([[0.045, 0.8], [0.172, 0.69 + arm * 0.4], hand]), [0.105, 0.082, 0.05]),
    oval(hand[0] + 0.008, -hand[1], 0.026, 0.026),
  );
  const sw = 0.14 * Math.sin(t * 1.55),
    lx = hand[0] + 0.01 + Math.sin(sw) * 0.115,
    ly = hand[1] - Math.cos(sw) * 0.115;
  out.lamp = [lx, -ly];
  const lamp = [
    ...limb(
      up([
        [hand[0] + 0.01, hand[1]],
        [lx, ly + 0.062],
      ]),
      0.007,
    ),
    up([
      [-0.034, 0.058],
      [0.034, 0.058],
      [0.02, 0.082],
      [-0.02, 0.082],
    ]).map((p) => p),
    rect(-0.031, -0.044, 0.062, 0.088, 0.012),
    rect(-0.038, 0.046, 0.076, 0.016, 0.004),
  ];
  lamp.forEach((p, i) =>
    out.push(
      i < lamp.length - 3
        ? p
        : p.map(([x, y]) => [
            lx + x * Math.cos(sw) - y * Math.sin(sw),
            -ly + x * Math.sin(sw) + y * Math.cos(sw),
          ]),
    ),
  );
  return out;
}
const HEAD =
  'M-4 152C-2 126 10 114 21 106C26 98 25 90 20 82C8 72 3 54 8 36C13 14 34 1 55 3C73 5 84 16 86 31C87 37 84.6 41 85.6 45C88 51 94 57 97 62C98.4 65 95 67.4 90 68C89 70 90 71.4 91.6 73C92.4 75 90 76.4 85 77L83 78.6C87 80 91 81 90.4 83.4C88 85.6 88.4 88 89.6 91C90 98 83 101.6 75 100.6C67 99.6 60 100 56 104C54 112 60 120 74 125C86 129 95 134 97 152Z';
let headP;
export const head = (say) => {
  headP ||= path(HEAD, 260);
  return [
    headP.map(([x, y]) => {
      const jaw = smooth(76, 82, y) * smooth(112, 98, y) * smooth(48, 74, x);
      return [x - 50 - jaw * say * 2.4, y + jaw * say * 5.2];
    }),
  ];
}; // 100 wide, 140 tall, mouth near (38, 78)
export const fish = (t, r = 0) => {
  const P = [],
    w = (x) => 0.13 * Math.sin(t * 7 + r - x * 2.6) * (1 - (x + 1) / 2.4);
  for (let i = 0; i <= 18; i++) {
    const x = 1 - (i / 9) * 1;
    P.push([x, w(x), 0.4 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.86 + 0.22 * x)]);
  }
  const a = P.map(([x, y, h]) => [x, y - h]),
    b = P.map(([x, y, h]) => [x, y + h]).reverse();
  return [
    [...a, ...b],
    through(
      [
        [-0.86, w(-0.86)],
        [-1.46, w(-1.5) - 0.44, 1],
        [-1.26, w(-1.4)],
        [-1.46, w(-1.5) + 0.44, 1],
      ],
      5,
    ),
    through(
      [
        [0.25, -0.34],
        [-0.1, -0.66],
        [-0.42, -0.56],
        [-0.45, -0.28],
      ],
      5,
    ),
    gap(oval(0.62, w(0.6) - 0.09, 0.058, 0.058, 0, 14)),
  ];
};
export const bird = (t) => {
  const f = Math.sin(t * 8),
    g = Math.sin(t * 8 - 0.8);
  return [
    through(
      [
        [1, 0.02],
        [0.55, -0.13],
        [0, -0.13],
        [-0.6, -0.02],
        [-1.15, -0.1, 1],
        [-1.1, 0.1, 1],
        [-0.55, 0.12],
        [0, 0.17],
        [0.6, 0.12],
      ],
      5,
    ),
    through(
      [
        [0.38, -0.05, 1],
        [0.1, -0.55 * f - 0.1],
        [-0.35, -1.25 * f + 0.1 * g, 1],
        [-0.32, -0.55 * f - 0.02],
        [-0.28, 0.04, 1],
      ],
      5,
    ),
  ];
};
export const pot = () => {
  const b = through(
      [
        [-0.44, -0.72],
        [-0.7, -0.52],
        [-0.76, -0.26],
        [-0.62, -0.05],
        [-0.34, 0, 1],
        [0.34, 0, 1],
        [0.62, -0.05],
        [0.76, -0.26],
        [0.7, -0.52],
        [0.44, -0.72],
        [0, -0.77],
      ],
      9,
    ),
    out = [
      b,
      through(
        [
          [-0.45, -0.735, 1],
          [-0.4, -0.8],
          [-0.22, -0.885],
          [0, -0.92],
          [0.22, -0.885],
          [0.4, -0.8],
          [0.45, -0.735, 1],
          [0, -0.66],
        ],
        7,
      ),
      oval(0, -0.985, 0.078, 0.072),
      through(
        [
          [-0.6, -0.2, 1],
          [-0.96, -0.3],
          [-1.14, -0.62],
          [-1.31, -0.8, 1],
          [-1.17, -0.845, 1],
          [-1.0, -0.72],
          [-0.8, -0.56],
          [-0.62, -0.55, 1],
        ],
        8,
      ),
    ];
  out.push(
    ...limb(
      bend(
        [
          [0.62, -0.6],
          [0.9, -0.72],
          [1.13, -0.56],
          [1.06, -0.3],
          [0.68, -0.17],
        ],
        26,
      ),
      (k) => mix(0.115, 0.085, Math.abs(k - 0.4)),
    ),
  );
  return out;
};
export const cup = () => [
  through(
    [
      [-0.5, -0.6, 1],
      [-0.47, -0.32],
      [-0.3, -0.08],
      [-0.17, -0.03, 1],
      [0.17, -0.03, 1],
      [0.3, -0.08],
      [0.47, -0.32],
      [0.5, -0.6, 1],
    ],
    8,
  ),
  ...limb(
    bend(
      [
        [0.45, -0.5],
        [0.66, -0.54],
        [0.72, -0.36],
        [0.56, -0.24],
        [0.36, -0.2],
      ],
      18,
    ),
    0.075,
  ),
  through(
    [
      [-0.74, -0.005, 1],
      [-0.4, 0.062],
      [0.4, 0.062],
      [0.74, -0.005, 1],
      [0, 0.012],
    ],
    7,
  ),
];
export const steam = (t, h, k) => {
  const P = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    P.push([
      (0.1 * Math.sin(u * 5.5 - t * 1.1 + k) + 0.07 * Math.sin(u * 11 - t * 1.7 + k * 2)) * u * h * 1.2,
      -u * h,
    ]);
  }
  return limb(P, (u) => h * 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.02 + 0.02)) ** 0.8 * (1 - 0.35 * u));
};
const MARK = [
    'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
    'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
    'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
  ],
  CRACK = 'M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z',
  SPARK =
    'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z';
let mark;
export function bomb(turn = 0, grow = 1) {
  mark ||= {
    body: MARK.map((p, i) => path(p, i ? 60 : 140)),
    crack: gap(
      CRACK.replace(/[MZ]/g, '')
        .split('L')
        .map((p) => p.split(' ').map(Number)),
    ),
    spark: path(SPARK, 150),
  };
  const c = Math.cos(turn) * grow,
    s = Math.sin(turn) * grow,
    at = (p) => {
      const q = p.map(([x, y]) => [x - 30, y - 33]);
      if (p.gap) q.gap = true;
      return q;
    };
  return {
    body: [...mark.body.map(at), at(mark.crack)],
    spark: [
      mark.spark.map(([x, y]) => {
        x -= 47;
        y -= 15.5;
        return [17 + x * c - y * s, -17.5 + x * s + y * c];
      }),
    ],
  };
} // 33 across the ball
