// The hall round the wall and the works behind it: frame, rails, beams, cables, gears, lamps, brick, floor. One list of triangles, built once per layout.
import { rng } from './kit/shape.js';
const TAU = Math.PI * 2;
export function hall({ W, H, mx, my, ch, tall, door }) {
  const V = [],
    R = rng(23),
    G0 = [0, 0, 0],
    tri = (a, b, c, n, m, p = 0, g = G0) => {
      for (const v of [a, b, c]) V.push(...v, ...n, m, p, ...g);
    },
    quad = (a, b, c, d, n, m, p, g) => {
      tri(a, b, c, n, m, p, g);
      tri(a, c, d, n, m, p, g);
    };
  const box = (x0, y0, z0, x1, y1, z1, m, p, g) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], m, p, g);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], m, p, g);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], m, p, g);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], m, p, g);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], m, p, g);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], m, p, g);
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    norm = (a) => {
      const l = Math.hypot(...a) || 1;
      return a.map((v) => v / l);
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const tube = (P, r, m, p, k = 6) => {
    let last = null;
    P.forEach((q, i) => {
      const d = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])),
        u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
        v = cross(d, u),
        rr = typeof r === 'function' ? r(i / (P.length - 1)) : r,
        ring = Array.from({ length: k }, (_, j) => {
          const a = (j / k) * TAU,
            n = [0, 1, 2].map((o) => u[o] * Math.cos(a) + v[o] * Math.sin(a));
          return [n.map((o, e) => q[e] + o * rr), n];
        });
      if (last)
        for (let j = 0; j < k; j++) {
          const [a, na] = last[j],
            [b, nb] = last[(j + 1) % k],
            [c, nc] = ring[(j + 1) % k],
            [e, ne] = ring[j];
          for (const [v1, n1] of [
            [a, na],
            [b, nb],
            [c, nc],
            [a, na],
            [c, nc],
            [e, ne],
          ])
            V.push(...v1, ...n1, m, p || 0, 0, 0, 0);
        }
      last = ring;
    });
  };
  const gear = (cx, cy, z, r, n, th, sp, ph = 0) => {
    const g = [cx, cy, sp],
      P = [];
    for (let i = 0; i < n; i++)
      for (const [a, q] of [
        [-0.3, 0.9],
        [-0.18, 1.06],
        [0.18, 1.06],
        [0.3, 0.9],
      ]) {
        const b = ((i + a) / n) * TAU + ph;
        P.push([Math.cos(b) * r * q, Math.sin(b) * r * q]);
      }
    const hub = r * 0.26,
      web = r * 0.66,
      at = (p, zz) => [cx + p[0], cy + p[1], zz];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length],
        nn = norm([q[1] - p[1], p[0] - q[0], 0]),
        a = Math.atan2(p[1], p[0]),
        b = Math.atan2(q[1], q[0]),
        ip = [Math.cos(a) * web, Math.sin(a) * web],
        iq = [Math.cos(b) * web, Math.sin(b) * web];
      quad(at(p, z), at(q, z), at(q, z - th), at(p, z - th), nn, 4, 0, g);
      quad(at(p, z - th), at(q, z - th), at(iq, z - th), at(ip, z - th), [0, 0, -1], 4, 0, g);
      quad(at(ip, z), at(iq, z), at(iq, z - th), at(ip, z - th), [-Math.cos(a), -Math.sin(a), 0], 4, 0, g);
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + ph,
        c = Math.cos(a),
        s = Math.sin(a),
        w = r * 0.085,
        f = (u, v, zz) => [cx + c * u - s * v, cy + s * u + c * v, zz];
      quad(
        f(hub * 0.8, -w, z - th * 0.8),
        f(web * 1.03, -w * 0.8, z - th * 0.8),
        f(web * 1.03, w * 0.8, z - th * 0.8),
        f(hub * 0.8, w, z - th * 0.8),
        [0, 0, -1],
        4,
        0,
        g,
      );
      quad(
        f(hub * 0.8, w, z - th * 0.2),
        f(web, w * 0.8, z - th * 0.2),
        f(web, w * 0.8, z - th * 0.8),
        f(hub * 0.8, w, z - th * 0.8),
        [-s, c, 0],
        4,
        0,
        g,
      );
      quad(
        f(hub * 0.8, -w, z - th * 0.2),
        f(web, -w * 0.8, z - th * 0.2),
        f(web, -w * 0.8, z - th * 0.8),
        f(hub * 0.8, -w, z - th * 0.8),
        [s, -c, 0],
        4,
        0,
        g,
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        b = ((i + 1) / 12) * TAU,
        p = [Math.cos(a) * hub, Math.sin(a) * hub],
        q = [Math.cos(b) * hub, Math.sin(b) * hub];
      tri([cx, cy, z - th * 1.25], at(p, z - th * 1.25), at(q, z - th * 1.25), [0, 0, -1], 4, 0, g);
      quad(
        at(p, z),
        at(q, z),
        at(q, z - th * 1.25),
        at(p, z - th * 1.25),
        [Math.cos(a), Math.sin(a), 0],
        4,
        0,
        g,
      );
    }
  };
  const x0 = -mx,
    x1 = W + mx,
    y0 = -my * ch,
    y1 = (H + my) * ch,
    yF = y0 - 2.2,
    BZ = -31,
    deck = H * (tall ? 0.5 : 0.62) * ch - 17,
    FAR = 170;
  // the frame, its trim, and the floor
  box(x0 - 2.2, yF, -4.2, x0, y1 + 2.4, 1.1, 0);
  box(x1, yF, -4.2, x1 + 2.2, y1 + 2.4, 1.1, 0);
  box(x0, y1, -4.2, x1, y1 + 2.4, 1.1, 0);
  box(x0, yF, -4.2, x1, y0, 1.3, 0);
  for (const [a, b, c, d] of [
    [x0 - 0.22, y0, x0, y1],
    [x1, y0, x1 + 0.22, y1],
    [x0 - 0.22, y1, x1 + 0.22, y1 + 0.22],
    [x0 - 0.22, y0 - 0.22, x1 + 0.22, y0],
  ])
    box(a, b, 1.1, c, d, 1.55, 4);
  box(x0 - 90, yF - 0.4, BZ, x1 + 112, yF, FAR, 3);
  quad(
    [x1 + 112, yF, BZ],
    [x0 - 90, yF, BZ],
    [x0 - 90, y1 + 90, BZ],
    [x1 + 112, y1 + 90, BZ],
    [0, 0, 1],
    2,
    0,
  );
  quad(
    [x0 - 260, yF - 4, FAR],
    [x1 + 260, yF - 4, FAR],
    [x1 + 260, y1 + 90, FAR],
    [x0 - 260, y1 + 90, FAR],
    [0, 0, -1],
    11,
  );
  // the end of the works: brick, and in it a clock as big as a house
  const ex = x0 - 27,
    cz = -15.5,
    cy = deck + 27,
    cr = 13,
    wallX = ex - 0.5;
  {
    const seg = 40,
      B0 = yF,
      B1 = y1 + 26,
      Z0 = BZ,
      Z1 = 2,
      P = (a) => [cz + Math.cos(a) * cr * 1.04, cy + Math.sin(a) * cr * 1.04],
      out = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a),
          k = Math.min(
            Math.abs(c) < 1e-6 ? 1e9 : (c > 0 ? Z1 - cz : cz - Z0) / Math.abs(c),
            Math.abs(s) < 1e-6 ? 1e9 : (s > 0 ? B1 - cy : cy - B0) / Math.abs(s),
          );
        return [cz + c * k, cy + s * k];
      },
      corner = [
        Math.atan2(B1 - cy, Z1 - cz),
        Math.atan2(B1 - cy, Z0 - cz),
        Math.atan2(B0 - cy, Z0 - cz),
        Math.atan2(B0 - cy, Z1 - cz),
      ].map((a) => (a + TAU) % TAU),
      A = [...Array.from({ length: seg }, (_, i) => (i / seg) * TAU), ...corner].sort((a, b) => a - b);
    A.forEach((a, i) => {
      const b = i < A.length - 1 ? A[i + 1] : TAU + A[0],
        [a0, a1, b0, b1] = [P(a), out(a), P(b), out(b)],
        v = (p) => [wallX, p[1], p[0]],
        w = (p) => [wallX - 1.6, p[1], p[0]];
      quad(v(a0), v(a1), v(b1), v(b0), [1, 0, 0], 2);
      quad(v(a0), v(b0), w(b0), w(a0), [0, -Math.sin(a), -Math.cos(a)], 4);
    });
    quad(
      [wallX - 1.5, cy - cr * 1.05, cz - cr * 1.05],
      [wallX - 1.5, cy + cr * 1.05, cz - cr * 1.05],
      [wallX - 1.5, cy + cr * 1.05, cz + cr * 1.05],
      [wallX - 1.5, cy - cr * 1.05, cz + cr * 1.05],
      [1, 0, 0],
      12,
      cz,
      [0, cy, 0],
    );
  }
  for (const [w, s] of [
    [ex - 34, 1],
    [x1 + 110, -1],
  ])
    quad([w, yF - 4, 2], [w, yF - 4, FAR], [w, y1 + 90, FAR], [w, y1 + 90, 2], [s, 0, 0], 11);
  quad([ex - 34, yF, 2], [ex - 0.5, yF, 2], [ex - 0.5, y1 + 90, 2], [ex - 34, y1 + 90, 2], [0, 0, 1], 2);
  // a gallery of iron planks to walk on, with a rail
  for (let x = ex; x < x1 + 40; x += 1.5) box(x, deck - 0.3, -28, x + 1.28, deck, -8.4, 1);
  box(ex, deck - 1.4, -28.3, x1 + 40, deck + 0.1, -28, 0);
  box(ex, deck - 1.4, -8.4, x1 + 40, deck + 0.1, -8.1, 0);
  for (let x = ex + 4; x < x1 + 40; x += 9.5)
    for (const z of [-27.8, -8.6]) {
      if (z > -9 && Math.abs(x - door.x) < door.r + 2) continue;
      tube(
        [
          [x, deck, z],
          [x, deck + 4.6, z],
        ],
        0.16,
        5,
        5,
        6,
      );
    }
  for (const h of [2.3, 4.6]) {
    tube(
      [
        [ex, deck + h, -27.8],
        [x1 + 40, deck + h, -27.8],
      ],
      0.17,
      5,
      5,
      7,
    );
    for (const [a, b] of [
      [ex, door.x - door.r - 2],
      [door.x + door.r + 2, x1 + 40],
    ])
      tube(
        [
          [a, deck + h, -8.6],
          [b, deck + h, -8.6],
        ],
        0.17,
        5,
        5,
        7,
      );
  }
  for (let x = x0 - 30; x < x1 + 30; x += 17) {
    box(x, y1 + 9, BZ, x + 0.7, y1 + 9.7, 70, 1);
    box(x, y1 + 13, BZ, x + 0.7, y1 + 13.7, 70, 1);
  }
  for (const e of [x0 - 26, x1 + 24]) box(e, yF, BZ, e + 3.4, y1 + 26, BZ + 3, 2);
  // the back: rails, beams, cables
  for (let r = -my; r < H + my; r += 3) {
    const y = (H - r) * ch,
      k = Math.sqrt(Math.max(0, (door.r + 0.6) ** 2 - (y - door.y) ** 2));
    for (const [a, b] of k
      ? [
          [x0, door.x - k],
          [door.x + k, x1],
        ]
      : [[x0, x1]])
      box(a, y - 0.16, -2.5, b, y + 0.16, -2.12, 1);
  }
  const step = tall ? 9 : 11,
    xs = [];
  for (
    let x = door.x + step / 2 - step * Math.floor((door.x + step / 2 - x0 - 1.5) / step);
    x < x1 - 1;
    x += step
  )
    xs.push(x);
  const lamps = [];
  xs.forEach((x, k) => {
    box(x - 0.14, yF, -3.8, x + 0.14, y1, -2.5, 1);
    box(x - 0.55, yF, -3.98, x + 0.55, y1, -3.8, 1);
    box(x - 0.55, yF, -2.62, x + 0.55, y1, -2.45, 1);
    const jy = deck + 1 + R() * 9;
    box(x - 0.9, jy, -4.9, x + 0.9, jy + 2.6, -3.98, 0);
    box(x - 0.9, jy + 2.25, -4.94, x + 0.9, jy + 2.6, -4.9, 4);
    for (let i = 0; i < 4; i++)
      box(x - 0.6 + i * 0.36, jy + 1.6, -4.97, x - 0.42 + i * 0.36, jy + 1.78, -4.9, 7, R() * 6);
    for (const s of [-0.5, -0.2, 0.1, 0.4])
      tube(
        [
          [x + s, jy, -4.5],
          [x + s, jy - 1.5, -4.35],
          [x + s * 0.8, yF, -4.25],
        ],
        0.1,
        5,
        [8, 2, 5, 14][Math.floor(R() * 4)],
      );
    if (k < xs.length - 1)
      for (let j = 0; j < 6; j++) {
        let y = yF + 6 + (j * (y1 - yF - 6)) / 6 + R() * 3;
        const sag = 0.8 + R() * 2.2;
        if (Math.abs(x + step / 2 - door.x) < 2 && Math.abs(y - door.y) < door.r)
          y = door.y + (y > door.y ? 1 : -1) * (door.r + 2.5);
        const n = 2 + Math.floor(R() * 3);
        for (let q = 0; q < n; q++) {
          const c = [8, 2, 5, 14, 8, 6, 3][Math.floor(R() * 7)],
            s2 = sag * (0.75 + R() * 0.5),
            z = -4.05 - R() * 0.5,
            P = [];
          for (let i = 0; i <= 12; i++) {
            const t = i / 12;
            P.push([x + t * step, y + q * 0.16 - s2 * 4 * t * (1 - t), z - Math.sin(t * Math.PI) * 0.4]);
          }
          tube(P, 0.075 + R() * 0.06, 5, c);
        }
      }
    if (Math.abs(x - door.x) > step * 0.6 && (k % 2 || tall)) {
      const ly = deck + 13.5,
        lz = -7.6;
      tube(
        [
          [x, ly + 3.2, -3.9],
          [x, ly + 3.5, -5.6],
          [x, ly + 2.7, lz],
          [x, ly + 1.3, lz],
        ],
        0.13,
        1,
        0,
      );
      tube(
        [
          [x, ly + 1.5, lz],
          [x, ly + 1.0, lz],
          [x, ly + 0.15, lz],
          [x, ly - 0.1, lz],
        ],
        (t) => [0.25, 0.5, 1.45, 1.55][Math.round(t * 3)],
        9,
        0,
        14,
      );
      tube(
        [
          [x, ly + 0.75, lz],
          [x, ly + 0.5, lz],
          [x, ly + 0.15, lz],
          [x, ly - 0.2, lz],
          [x, ly - 0.32, lz],
        ],
        (t) => [0.12, 0.34, 0.46, 0.32, 0.02][Math.round(t * 4)],
        6,
        k,
        10,
      );
      lamps.push([x, ly - 1.2, lz]);
    }
  });
  // trains of wheels
  for (let k = 0; k < xs.length - 1; k++) {
    const x = xs[k] + step * 0.5;
    if (Math.abs(x - door.x) < 2) continue;
    const y = deck - 5 + ((k * 7) % 5) * 7.2,
      r = 1.9 + (k % 3) * 0.55,
      w = (k % 2 ? 1 : -1) * 0.5;
    const n = Math.round(r * 9);
    gear(x, y, -4.7, r, n, 0.5, w);
    const r2 = r * 0.62,
      n2 = Math.round(n * 0.62),
      a = 0.7 + k;
    gear(
      x + Math.cos(a) * (r + r2) * 0.985,
      y + Math.sin(a) * (r + r2) * 0.985,
      -4.7,
      r2,
      n2,
      0.5,
      (-w * n) / n2,
      Math.PI / n2,
    );
    tube(
      [
        [x, y, -2.4],
        [x, y, -5.6],
      ],
      0.26,
      1,
      0,
      8,
    );
    if (k % 2) {
      gear(x, y, -5.5, r * 0.42, Math.round(n * 0.42), 0.35, w);
    }
  }
  // on the floor and on the brick
  for (const [y, r, c] of [
    [deck + 11, 0.55, 6],
    [deck + 13, 0.38, 14],
    [deck - 6, 0.7, 7],
  ])
    tube(
      [
        [ex, y, BZ + 1.1],
        [x1 + 60, y, BZ + 1.1],
      ],
      r,
      5,
      c,
      8,
    );
  for (let x = x0 - 40; x < x1 + 40; x += 13) box(x, yF, BZ, x + 1.6, y1 + 26, BZ + 0.7, 2);
  const L = (x, z, d) => {
    for (const s of [0, 2])
      tube(
        [
          [x + s, yF, z],
          [x + s, deck + 1, z + d],
        ],
        0.15,
        5,
        5,
        6,
      );
    const n = Math.floor((deck - yF) / 1.5);
    for (let i = 1; i < n; i++)
      tube(
        [
          [x, yF + i * 1.5, z + (d * i) / n],
          [x + 2, yF + i * 1.5, z + (d * i) / n],
        ],
        0.1,
        5,
        5,
        5,
      );
  };
  L(xs[Math.min(3, xs.length - 1)] + 3.2, -8.2, 4.1);
  const crate = (x, z, w, h, d, c) => {
    box(x, deck, z, x + w, deck + h, z + d, 5, c);
    box(x - 0.08, deck + h - 0.4, z - 0.08, x + w + 0.08, deck + h - 0.1, z + d + 0.08, 4);
  };
  crate(xs[2] + 2, -27, 3.4, 2.6, 2.4, 2);
  crate(xs[2] + 6.2, -26.6, 2.4, 1.8, 2, 3);
  crate(xs[Math.min(5, xs.length - 1)] - 3, -27.2, 4, 3.2, 2.6, 7);
  return { V, lamps, yF, x0, x1, y0, y1, BZ, deck, ex };
}
