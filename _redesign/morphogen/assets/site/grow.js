// Works in the background: carves one animal out of its distance function, then runs a reaction-diffusion
// on that animal's own surface, point to neighbouring point. There is no flat texture, so there are no seams.
import { FORMS } from './forms.js';
import { dial } from './dial.js';
import { clamp, rng, noise } from './kit/shape.js';
import { write, distance } from './kit/strokes.js';

let F,
  N,
  u,
  v,
  U,
  W,
  st,
  nb,
  wt,
  cs,
  dt,
  hold,
  pin,
  pig,
  on = false,
  left = 0,
  fur = null,
  mode = { C: 0.1, grain: 0, size: 1 },
  still = false;

/* ---------- a mesh from a distance function, looking only near the surface ---------- */
function carve(f, lo, hi, cell, keep) {
  const B = 4,
    C = B + 1,
    nx = Math.ceil((hi[0] - lo[0]) / cell / B),
    ny = Math.ceil((hi[1] - lo[1]) / cell / B),
    nz = Math.ceil((hi[2] - lo[2]) / cell / B),
    at = new Int32Array(nx * ny * nz).fill(-1),
    blocks = [],
    near = cell * B * 0.5 * 1.7321 * 1.35;
  for (let k = 0; k < nz; k += 2)
    for (let j = 0; j < ny; j += 2)
      for (let i = 0; i < nx; i += 2) {
        // two at a time first
        if (
          Math.abs(f(lo[0] + (i + 1) * B * cell, lo[1] + (j + 1) * B * cell, lo[2] + (k + 1) * B * cell)) >
          near * 2
        )
          continue;
        for (let c = 0; c < 8; c++) {
          const a = i + (c & 1),
            b = j + ((c >> 1) & 1),
            d = k + (c >> 2);
          if (a >= nx || b >= ny || d >= nz) continue;
          if (
            keep &&
            !keep(lo[0] + (a + 0.5) * B * cell, lo[1] + (b + 0.5) * B * cell, lo[2] + (d + 0.5) * B * cell)
          )
            continue;
          if (
            Math.abs(
              f(lo[0] + (a + 0.5) * B * cell, lo[1] + (b + 0.5) * B * cell, lo[2] + (d + 0.5) * B * cell),
            ) > near
          )
            continue;
          const g = new Float32Array(C * C * C);
          let n = 0,
            m = 0;
          for (let z = 0; z < C; z++)
            for (let y = 0; y < C; y++)
              for (let x = 0; x < C; x++) {
                const q = f(
                  lo[0] + (a * B + x) * cell,
                  lo[1] + (b * B + y) * cell,
                  lo[2] + (d * B + z) * cell,
                );
                g[n++] = q;
                if (q < 0) m++;
              }
          if (!m || m === n) continue;
          at[a + b * nx + d * nx * ny] = blocks.length;
          blocks.push({ a, b, d, g, v: new Int32Array(B * B * B).fill(-1) });
        }
      }
  const P = [],
    I = [],
    off = Array.from({ length: 8 }, (_, i) => (i & 1) + ((i >> 1) & 1) * C + ((i >> 2) & 1) * C * C),
    E = [];
  for (let i = 0; i < 8; i++)
    for (let b = 0; b < 3; b++) {
      const j = i ^ (1 << b);
      if (i < j) E.push([i, j]);
    }
  for (const q of blocks)
    for (let z = 0; z < B; z++)
      for (let y = 0; y < B; y++)
        for (let x = 0; x < B; x++) {
          const n = x + y * C + z * C * C,
            g = q.g;
          let m = 0;
          for (let c = 0; c < 8; c++) if (g[n + off[c]] < 0) m |= 1 << c;
          if (!m || m === 255) continue;
          let X = 0,
            Y = 0,
            Z = 0,
            h = 0;
          for (const [a, b] of E) {
            if (((m >> a) & 1) === ((m >> b) & 1)) continue;
            const va = g[n + off[a]],
              t = va / (va - g[n + off[b]]);
            X += (a & 1) + t * ((b & 1) - (a & 1));
            Y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
            Z += (a >> 2) + t * ((b >> 2) - (a >> 2));
            h++;
          }
          q.v[x + y * B + z * B * B] = P.length / 3;
          P.push(
            lo[0] + (q.a * B + x + X / h) * cell,
            lo[1] + (q.b * B + y + Y / h) * cell,
            lo[2] + (q.d * B + z + Z / h) * cell,
          );
        }
  const id = (x, y, z) => {
    if (x < 0 || y < 0 || z < 0) return -1;
    const a = x >> 2,
      b = y >> 2,
      d = z >> 2;
    if (a >= nx || b >= ny || d >= nz) return -1;
    const k = at[a + b * nx + d * nx * ny];
    return k < 0 ? -1 : blocks[k].v[(x & 3) + (y & 3) * B + (z & 3) * B * B];
  };
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d);
  };
  for (const q of blocks)
    for (let z = 0; z < B; z++)
      for (let y = 0; y < B; y++)
        for (let x = 0; x < B; x++) {
          const n = x + y * C + z * C * C,
            g = q.g,
            s = g[n] < 0,
            i = q.a * B + x,
            j = q.b * B + y,
            k = q.d * B + z;
          if (s !== g[n + 1] < 0)
            quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !s);
          if (s !== g[n + C] < 0)
            quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !s);
          if (s !== g[n + C * C] < 0)
            quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !s);
        }
  return { P: new Float32Array(P), I: new Uint32Array(I) };
}

// a straight tube, ring after ring, as wide and as high as it should be at each place
function tube({ L, n, m, w, h, bump }) {
  const P = new Float32Array(n * m * 3),
    I = new Uint32Array((n - 1) * m * 6);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1),
      a = w(s),
      b = h(s);
    for (let j = 0; j < m; j++) {
      const t = (j / m) * Math.PI * 2,
        q = (i * m + j) * 3,
        e = bump(s, t);
      P[q] = s;
      P[q + 1] = Math.cos(t) * a * e;
      P[q + 2] = Math.sin(t) * b * e;
      if (i < n - 1) {
        const A = i * m + j,
          B = i * m + ((j + 1) % m);
        I.set([A, A + m, B + m, A, B + m, B], k);
        k += 6;
      }
    }
  }
  return { P, I };
}
const roundTube =
  ({ w, h, bump }) =>
  (x, y, z) => {
    const s = Math.max(0, x),
      k = bump(s, Math.atan2(z / h(s), y / w(s))),
      a = w(s) * k,
      b = h(s) * k;
    return (Math.hypot(y / a, z / b) - 1) * Math.min(a, b);
  };

/* the same reaction on a flat sheet, for the other pages and for the dial. C can differ from place to place */
function flat({ w, h, wave, C, word, steps, id }) {
  const n = w * h;
  let a = new Float32Array(n),
    b = new Float32Array(n),
    A = new Float32Array(n),
    B = new Float32Array(n);
  const R = rng(21),
    s0 = 4 * (wave / 8.5) ** 2,
    d = 0.8 / s0,
    Cs = new Float32Array(n),
    to = new Float32Array(n).fill(9),
    g = new Float32Array(n),
    out = () => {
      const o = new Uint8Array(n);
      for (let i = 0; i < n; i++) o[i] = clamp((a[i] * 0.52 + 0.5) * g[i]) * 255;
      postMessage({ t: 'flat', id, w, h, a: o }, [o.buffer]);
    };
  for (let i = 0; i < n; i++) {
    const x = i % w,
      y = (i / w) | 0;
    if (id === 'wheel') {
      const v = (Math.atan2(y - h / 2 + 0.5, x - w / 2 + 0.5) / Math.PI / 2 + 1.25) % 1;
      const V = v < 0.125 ? 0 : v > 0.875 ? 1 : (v - 0.125) / 0.75,
        M = dial(V),
        p = Math.sin(Math.atan2(y - h / 2, x - w / 2) * 46) * M.lines * 1.3;
      Cs[i] = M.C;
      a[i] = (R() - 0.5) * 0.5 + p;
      b[i] = (R() - 0.5) * 0.5 - p * 0.7;
    } else {
      const p = C.lines
        ? Math.sin(((x + 9 * noise(x * 0.02, y * 0.05, 1) + y * 0.35) * 2 * Math.PI) / wave) * C.lines
        : 0;
      Cs[i] = C.C;
      a[i] = (R() - 0.5) * 0.5 + p;
      b[i] = (R() - 0.5) * 0.5 - p * 0.7;
    }
  }
  if (word) {
    const t = write(word, { height: 1, gap: 0.26 }),
      D = distance(t.strokes),
      H = Math.min(h * 0.72, (w * 0.9) / t.box.w);
    for (let i = 0; i < n; i++) {
      const q = D(((i % w) - w / 2) / H, (h / 2 - ((i / w) | 0)) / H);
      if (q < 0.12) to[i] = 0.5;
      else if (q < 0.26) to[i] = -0.75;
    }
  }
  let k = 0;
  const one = () => {
    k++;
    for (let y = 0, i = 0; y < h; y++) {
      const U = (y ? y - 1 : h - 1) * w,
        V = (y < h - 1 ? y + 1 : 0) * w,
        Y = y * w;
      for (let x = 0; x < w; x++, i++) {
        const l = Y + (x ? x - 1 : w - 1),
          r = Y + (x < w - 1 ? x + 1 : 0),
          p = a[i],
          q = b[i],
          N = Cs[i] * p * q + p * q * q;
        A[i] = p + d * (0.516 * s0 * ((a[l] + a[r] + a[U + x] + a[V + x]) * 0.25 - p) + 0.899 * (p + q - N));
        B[i] = q + d * (s0 * ((b[l] + b[r] + b[U + x] + b[V + x]) * 0.25 - q) - 0.818 * q - 0.899 * (p - N));
        if (to[i] < 9) A[i] += (to[i] - A[i]) * 0.02;
        g[i] += (1 - g[i]) * d * 0.035;
      }
    }
    let t = a;
    a = A;
    A = t;
    t = b;
    b = B;
    B = t;
  };
  const go = () => {
    const t0 = performance.now();
    while (k < steps && (still || performance.now() - t0 < 14)) one();
    out();
    if (k < steps) setTimeout(go, 16);
  };
  go();
}

function make(name, quality) {
  F = FORMS[name];
  const f = F.f || roundTube(F.tube),
    cell = F.cell / Math.sqrt(quality),
    side = 4 * cell,
    lo = F.lo,
    near = F.fine,
    dist =
      near &&
      ((x, y, z) => {
        const g = (v, i) => lo[i] + (Math.floor((v - lo[i]) / side) + 0.5) * side - near.at[i];
        return Math.hypot(g(x, 0), g(y, 1), g(z, 2));
      }),
    keep = F.keep || (() => true);
  let { P, I } = F.tube
      ? tube(F.tube)
      : carve(
          f,
          lo,
          F.hi,
          cell,
          near ? (x, y, z) => keep(x, y, z) && dist(x, y, z) > near.r - side * 1.8 : F.keep,
        ),
    first = P.length / 3;
  const cellOf = (i) => (i < first ? cell : cell / 2);
  if (near) {
    const m = near.r + side,
      a = [0, 1, 2].map((i) => lo[i] + Math.max(0, Math.floor((near.at[i] - m - lo[i]) / side)) * side),
      b = near.at.map((v, i) => Math.min(F.hi[i], v + m)),
      t = carve(f, a, b, cell / 2, (x, y, z) => keep(x, y, z) && dist(x, y, z) <= near.r),
      Q = new Float32Array(P.length + t.P.length),
      J = new Uint32Array(I.length + t.I.length);
    Q.set(P);
    Q.set(t.P, P.length);
    J.set(I);
    for (let i = 0; i < t.I.length; i++) J[I.length + i] = t.I[i] + first;
    P = Q;
    I = J;
  }
  N = P.length / 3;
  const nor = new Int8Array(N * 4),
    ao = new Uint8Array(N),
    base = new Uint8Array(N * 4),
    wts = new Uint8Array(N * 4),
    E0 = cell * 0.7;
  hold = new Float32Array(N);
  cs = new Float32Array(N);
  pin = null;
  const o = { c: [0, 0, 0], rough: 0.6, mask: 1, scale: 1, hair: 0, comb: [0, -1, 0], w: [0, 0, 0, 0] },
    hair = new Float32Array(N),
    comb = new Float32Array(N * 3),
    nn = new Float32Array(N * 3);
  let smax = 0;
  for (let i = 0; i < N; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      e = i < first ? E0 : E0 * 0.55;
    let a = f(x + e, y - e, z - e),
      b = f(x - e, y - e, z + e),
      c = f(x - e, y + e, z - e),
      d = f(x + e, y + e, z + e),
      X = a - b - c + d,
      Y = -a - b + c + d,
      Z = -a + b - c + d,
      l = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
    X /= l;
    Y /= l;
    Z /= l;
    nn[i * 3] = X;
    nn[i * 3 + 1] = Y;
    nn[i * 3 + 2] = Z;
    nor[i * 4] = X * 127;
    nor[i * 4 + 1] = Y * 127;
    nor[i * 4 + 2] = Z * 127;
    let s = 0;
    for (let k = 1; k < 5; k++) {
      const r = (F.ao * k * k) / 16;
      s += clamp(1 - f(x + X * r, y + Y * r, z + Z * r) / r) / (k + 0.5);
    }
    ao[i] = 255 * clamp(1 - s * 0.82);
    o.mask = 1;
    o.scale = 1;
    o.hair = 0;
    o.rough = 0.6;
    o.w[0] = o.w[1] = o.w[2] = o.w[3] = 0;
    F.paint(x, y, z, X, Y, Z, o);
    for (let k = 0; k < 3; k++) {
      base[i * 4 + k] = 255 * Math.sqrt(clamp(o.c[k]));
      comb[i * 3 + k] = o.comb[k];
    }
    base[i * 4 + 3] = 255 * o.rough;
    for (let k = 0; k < 4; k++) wts[i * 4 + k] = 255 * clamp(o.w[k]);
    hold[i] = clamp(o.mask);
    hair[i] = o.hair;
    const zoom = (cell / cellOf(i)) ** 2;
    cs[i] = o.scale * zoom;
    if (cs[i] > smax) smax = cs[i];
  }
  /* who is next to whom */
  const deg = new Uint8Array(N),
    MAX = 6;
  nb = new Int32Array(N * MAX).fill(-1);
  wt = new Float32Array(N * MAX);
  const link = (a, b) => {
    for (let k = 0; k < deg[a]; k++) if (nb[a * MAX + k] === b) return;
    if (deg[a] < MAX) nb[a * MAX + deg[a]++] = b;
  };
  for (let t = 0; t < I.length; t += 6) {
    const f1 = I[t + 2] === I[t + 3 + 2] || true;
    const a = I[t],
      q = [I[t], I[t + 1], I[t + 2], I[t + 3], I[t + 4], I[t + 5]];
    const flip = q[4] === q[2] ? 0 : 1,
      r = flip ? [a, q[2], q[1], q[4]] : [a, q[1], q[2], q[5]];
    for (let k = 0; k < 4; k++) {
      link(r[k], r[(k + 1) & 3]);
      link(r[(k + 1) & 3], r[k]);
    }
  }
  const waves = F.wave / cell;
  st = { smax, s0: 4 * (waves / 8.5) ** 2 };
  u = new Float32Array(N);
  v = new Float32Array(N);
  U = new Float32Array(N);
  W = new Float32Array(N);
  pig = new Float32Array(N).fill(1);
  st.P = P;
  st.comb = comb;
  st.nn = nn;
  pin = words();
  weigh();
  seed(null, 0);
  if (near) {
    // where the two nets meet, each copies the other, so the reaction does not notice
    const grid = new Map(),
      K = (x, y, z) => Math.floor(x / side) + Math.floor(y / side) * 4096 + Math.floor(z / side) * 16777216,
      edge = [];
    for (let i = 0; i < N; i++) {
      const d = Math.abs(dist(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) - near.r);
      if (d > side * 2.6) continue;
      const k = K(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      (grid.get(k) || grid.set(k, []).get(k)).push(i);
      edge.push(i);
    }
    const to = [],
      from = [];
    for (const i of edge) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        z = P[i * 3 + 2],
        inside = dist(x, y, z) <= near.r,
        coarse = i < first;
      if (coarse ? !inside : deg[i] > 3) continue;
      let b = -1,
        bd = (cell * 1.6) ** 2;
      for (let a = -1; a < 2; a++)
        for (let c = -1; c < 2; c++)
          for (let d = -1; d < 2; d++)
            for (const j of grid.get(K(x + a * side, y + c * side, z + d * side)) || []) {
              if (j < first === coarse) continue;
              const q = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2;
              if (q < bd) {
                bd = q;
                b = j;
              }
            }
      if (b >= 0) {
        to.push(i);
        from.push(b);
        if (coarse) {
          hair[i] = 0;
          for (let c = 0; c < 3; c++) P[i * 3 + c] -= nn[i * 3 + c] * 0.012;
        }
      }
    }
    st.to = new Uint32Array(to);
    st.from = new Uint32Array(from);
  }
  /* hair: one root in every few points */
  let out = {};
  if (F.hairs) {
    const R = rng(5),
      want = Math.round(F.hairs * quality),
      list = [];
    let tot = 0;
    for (let i = 0; i < N; i++) if (hair[i] > 0) tot++;
    const rate = want / tot;
    for (let i = 0; i < N; i++) {
      if (hair[i] <= 0) continue;
      let n = rate * (i < first ? 1 : 0.5) * (F.dense ? F.dense(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : 1);
      while (R() < n) {
        list.push(i);
        n--;
      }
    }
    for (let i = list.length; i-- > 1;) {
      const j = (R() * (i + 1)) | 0;
      [list[i], list[j]] = [list[j], list[i]];
    }
    const n = list.length,
      hp = new Float32Array(n * 4),
      hn = new Int8Array(n * 4),
      hd = new Int8Array(n * 4),
      hc = new Uint8Array(n * 4),
      hw = new Uint8Array(n * 4);
    fur = new Uint32Array(n);
    for (let k = 0; k < n; k++) {
      const i = list[k],
        a = nb[i * MAX + ((R() * deg[i]) | 0)],
        t = R() * 0.9,
        j = a < 0 ? i : a;
      fur[k] = i;
      for (let c = 0; c < 3; c++) hp[k * 4 + c] = P[i * 3 + c] * (1 - t) + P[j * 3 + c] * t;
      hp[k * 4 + 3] = hair[i] * (0.65 + 0.6 * R());
      let X = nn[i * 3],
        Y = nn[i * 3 + 1],
        Z = nn[i * 3 + 2],
        cx = comb[i * 3],
        cy = comb[i * 3 + 1],
        cz = comb[i * 3 + 2],
        d = cx * X + cy * Y + cz * Z;
      cx -= X * d;
      cy -= Y * d;
      cz -= Z * d;
      const l = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
      const j1 = (R() - 0.5) * 0.5,
        j2 = (R() - 0.5) * 0.5,
        j3 = (R() - 0.5) * 0.5;
      hd[k * 4] = clamp(cx / l + j1, -1, 1) * 127;
      hd[k * 4 + 1] = clamp(cy / l + j2, -1, 1) * 127;
      hd[k * 4 + 2] = clamp(cz / l + j3, -1, 1) * 127;
      hd[k * 4 + 3] = R() * 127;
      hn[k * 4] = X * 127;
      hn[k * 4 + 1] = Y * 127;
      hn[k * 4 + 2] = Z * 127;
      hn[k * 4 + 3] = ao[i] >> 1;
      for (let c = 0; c < 4; c++) {
        hc[k * 4 + c] = base[i * 4 + c];
        hw[k * 4 + c] = wts[i * 4 + c];
      }
      hc[k * 4 + 3] = 255 * hold[i];
    }
    out = { hp, hn, hd, hc, hw };
  }
  const mk = new Uint8Array(N);
  for (let i = 0; i < N; i++) mk[i] = 255 * hold[i];
  postMessage({ t: 'body', P, I, nor, ao, base, wts, mk, ...out }, [
    nor.buffer,
    ao.buffer,
    base.buffer,
    wts.buffer,
    mk.buffer,
    I.buffer,
    ...Object.values(out).map((a) => a.buffer),
  ]);
}
// Words are held in place by feeding the reaction where the letters are. The rest of the pattern has to live around them.
function spell(o) {
  const { P, nn } = st,
    sx = o.sx || 1,
    t = write(o.lines, { height: 1, gap: (o.gap ?? 0.26) / sx, lead: o.lead || 1.4 }),
    d = distance(t.strokes.map((s) => s.map((p) => [p[0] * sx, p[1]]))),
    H = o.height,
    id = [],
    to = [],
    W = o.weight / 2;
  for (let i = 0; i < N; i++) {
    if (P[i * 3 + 2] < (o.z ?? -9) || nn[i * 3 + 2] < 0.05) continue;
    const x = (P[i * 3] - o.at[0]) / H,
      y = (P[i * 3 + 1] - o.at[1]) / H;
    if (abs(x) > (t.box.w * sx) / 2 + 0.3 + (o.clear || 0) || abs(y) > t.box.h / 2 + 0.3) continue;
    const q = d(x, y);
    if (q < W) {
      id.push(i);
      to.push(0.44);
    } else if (
      q < W + (o.halo || 0.13) ||
      (o.lines.length + o.lines[0].length > 3 &&
        abs(x) < (t.box.w * sx) / 2 + (o.clear || 0) + 0.16 * noise(y * 4, x > 0 ? 1 : 5, 2) &&
        abs(y) < t.box.h / 2 + 0.1 + 0.3 * noise(x * 2.6, y > 0 ? 0 : 4, 1))
    ) {
      id.push(i);
      to.push(-0.75);
    }
  }
  return { id: new Uint32Array(id), to: new Float32Array(to) };
}
const abs = Math.abs,
  words = () => {
    if (F.words) {
      const a = F.words.map(spell),
        id = new Uint32Array(a.reduce((n, p) => n + p.id.length, 0)),
        to = new Float32Array(id.length);
      let n = 0;
      for (const p of a) {
        id.set(p.id, n);
        to.set(p.to, n);
        n += p.id.length;
      }
      return { id, to };
    }
    return F.word && mode.word !== 0 ? spell({ ...F.word, ...(mode.small ? F.word.small : {}) }) : null;
  };
// hides have a grain: the inhibitor spreads further along it, and spots become stripes
function weigh() {
  const M = 6,
    { P, comb } = st,
    g = mode.grain;
  for (let i = 0; i < N; i++) {
    let s = 0;
    for (let k = 0; k < M; k++) {
      const j = nb[i * M + k];
      if (j < 0) {
        nb[i * M + k] = i;
        wt[i * M + k] = 0;
        continue;
      }
      const dx = P[j * 3] - P[i * 3],
        dy = P[j * 3 + 1] - P[i * 3 + 1],
        dz = P[j * 3 + 2] - P[i * 3 + 2],
        l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6,
        q = F.grain ? F.grain(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], dx / l, dy / l, dz / l) : 0;
      const w = 1 + g * q;
      wt[i * M + k] = w;
      s += w;
    }
    for (let k = 0; k < M; k++) wt[i * M + k] /= s || 1;
  }
  dt = 0.82 / (st.s0 * st.smax * Math.max(1, mode.size));
}
let R0 = rng(11);
function seed(p, r, soft) {
  const P = st.P;
  for (let i = 0; i < N; i++) {
    if (p) {
      const dx = P[i * 3] - p[0],
        dy = P[i * 3 + 1] - p[1],
        dz = P[i * 3 + 2] - p[2],
        d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d > r) continue;
      const k = Math.min(1, (1 - d / r) * 2.2) * (soft ? 0.62 : 1);
      if (pig[i] > 1 - k) pig[i] = 1 - k;
      if (k < 0.5 || (soft && R0() > 0.1)) continue;
    } else pig[i] = 0;
    u[i] = (R0() - 0.5) * 0.5;
    v[i] = (R0() - 0.5) * 0.5;
    if (mode.lines) {
      const s =
        Math.sin(F.phase ? F.phase(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : (P[i * 3] * 6.283) / F.wave) *
        mode.lines;
      u[i] = u[i] * 0.35 + s;
      v[i] = v[i] * 0.35 - s * 0.7;
    }
  }
}
function step(n) {
  const M = 6,
    C = mode.C,
    D = 0.516,
    al = 0.899,
    b = -0.91,
    s0 = st.s0 * mode.size;
  for (let k = 0; k < n; k++) {
    for (let i = 0, q = 0; i < N; i++, q += M) {
      const p = u[i],
        w = v[i];
      let a = 0,
        c = 0;
      let j = nb[q],
        g = wt[q];
      a += u[j] * g;
      c += v[j] * g;
      j = nb[q + 1];
      g = wt[q + 1];
      a += u[j] * g;
      c += v[j] * g;
      j = nb[q + 2];
      g = wt[q + 2];
      a += u[j] * g;
      c += v[j] * g;
      j = nb[q + 3];
      g = wt[q + 3];
      a += u[j] * g;
      c += v[j] * g;
      j = nb[q + 4];
      g = wt[q + 4];
      a += u[j] * g;
      c += v[j] * g;
      j = nb[q + 5];
      g = wt[q + 5];
      a += u[j] * g;
      c += v[j] * g;
      const x = C * p * w + p * w * w,
        s = s0 * cs[i];
      U[i] = p + dt * (D * s * (a - p) + al * p + al * w - al * x);
      W[i] = w + dt * (s * (c - w) + al * b * w - al * p + al * x);
    }
    if (pin) {
      const { id, to } = pin,
        g = Math.min(1, dt * 0.35);
      for (let q = 0; q < id.length; q++) {
        const i = id[q];
        U[i] += (to[q] - U[i]) * g;
      }
    }
    if (st.to) {
      const { to, from } = st;
      for (let q = 0; q < to.length; q++) {
        U[to[q]] = U[from[q]];
        W[to[q]] = W[from[q]];
      }
    }
    let t = u;
    u = U;
    U = t;
    t = v;
    v = W;
    W = t;
  }
  const g = 1 - Math.exp(-n * dt * 0.035);
  for (let i = 0; i < N; i++) pig[i] += (1 - pig[i]) * g;
}
function show() {
  const a = new Uint8Array(N),
    k = mode.C > 0.2 ? 0.42 : 0.52;
  for (let i = 0; i < N; i++) {
    a[i] = clamp((u[i] * k + 0.5) * pig[i]) * 255;
  }
  const list = [a.buffer];
  let h = null;
  if (fur) {
    h = new Uint8Array(fur.length);
    for (let i = 0; i < h.length; i++) h[i] = a[fur[i]];
    list.push(h.buffer);
  }
  postMessage({ t: 'skin', a, h }, list);
}
const ping = new MessageChannel();
let last = 0;
ping.port1.onmessage = work;
const again = () => ping.port2.postMessage(0);
function work() {
  if (!on || left <= 0) {
    on = false;
    return;
  }
  const t0 = performance.now(),
    n = Math.max(
      1,
      Math.min(left, still ? 60 : Math.ceil(st.pace * Math.min(0.05, (t0 - last) / 1000 || 0.016))),
    );
  last = t0;
  step(n);
  left -= n;
  const now = performance.now();
  if (now - (st.shown || 0) > 33 || left <= 0) {
    if (!still || left <= 0) show();
    st.shown = now;
  }
  const rest = 16 - (now - t0);
  !still && rest > 2 ? setTimeout(work, rest) : again();
}
function run(n) {
  left = Math.max(left, n);
  if (!on) {
    on = true;
    last = performance.now();
    again();
  }
}
onmessage = ({ data: m }) => {
  if (m.t === 'flat') {
    still = m.still;
    return flat(m);
  }
  if (m.t === 'make') {
    still = m.still;
    if (m.mode) mode = { ...mode, ...m.mode };
    make(m.name, m.quality || 1);
    st.need = Math.round(((330 / dt) * 0.2) / 1);
    st.pace = st.need / (F.grows || 3.2);
    if (m.still) run(st.need);
  }
  if (!st) return;
  if (m.t === 'grow') run(st.need);
  if (m.t === 'wash') {
    seed(null);
    run(st.need);
  }
  if (m.t === 'wipe') {
    seed(m.p, m.r, m.soft);
    run(st.need * 0.7);
  }
  if (m.t === 'mode') {
    mode = { ...mode, ...m.mode };
    if ('small' in m.mode || 'word' in m.mode) pin = words();
    weigh();
    if (m.wash) seed(null);
    run(st.need);
  }
  if (m.t === 'rest') {
    on = false;
    left = 0;
  }
};
