// Hangs the cloud: every thing has its own place in the ceiling, and for every picture it looks for a height (and a turn) on its own thread that fills the picture, moving sideways as little as it can.
import * as T from './kit/three.min.js';
import { THINGS, build, stock } from './things.js';
import { STOPS, FRAME, SMALLER, HALL, sunAt, put3, drawName } from './picture.js';
import { rng, clamp } from './kit/shape.js';
const V = (x, y, z) => new T.Vector3(x, y, z),
  items = stock(),
  N = items.length,
  types = Object.keys(THINGS),
  TILTS = [
    [0, 0],
    [0.22, 0.08],
    [-0.22, 0.1],
    [0.4, -0.12],
    [-0.4, -0.1],
    [0.08, 0.3],
    [-0.12, -0.32],
    [0.18, -0.26],
  ],
  MG = 44,
  say = (...a) => console.log(...a);
const cv = document.createElement('canvas'),
  SS = 176;
cv.width = cv.height = SS;
const cx = cv.getContext('2d', { willReadFrequently: true }),
  shape = {};
for (const t of types) {
  const g = build(t),
    p = g.attributes.position,
    I = g.index.array,
    bb = g.boundingBox,
    hx = bb.max.x,
    hy = bb.max.y,
    hz = bb.max.z,
    R = g.boundingSphere.radius,
    ln = hy > hx ? 1 : 0,
    L = Math.max(hx, hy),
    rr = Math.max(Math.min(hx, hy), hz),
    n = Math.max(1, Math.min(6, Math.round(L / rr))),
    balls = [];
  for (let i = 0; i < n; i++) {
    const c = n === 1 ? 0 : -L + rr + ((2 * L - 2 * rr) * i) / (n - 1);
    balls.push([ln ? 0 : c, ln ? c : 0, 0, rr * 0.8]);
  }
  shape[t] = {
    R,
    balls,
    sides: [0, 1].map((flip) =>
      TILTS.map(([a, b]) => {
        const q = new T.Quaternion().setFromEuler(new T.Euler(b, a, 0));
        if (flip) q.multiply(new T.Quaternion(0, 1, 0, 0));
        const v = V(),
          pts = new Float32Array(p.count * 2),
          r = R * 1.02,
          S = SS;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyQuaternion(q);
          pts[i * 2] = ((v.x / r) * 0.5 + 0.5) * S;
          pts[i * 2 + 1] = (0.5 - (v.y / r) * 0.5) * S;
        }
        cx.clearRect(0, 0, S, S);
        cx.fillStyle = cx.strokeStyle = '#000';
        cx.lineWidth = 0.5;
        cx.beginPath();
        for (let i = 0; i < I.length; i += 3) {
          const a = I[i] * 2,
            b = I[i + 1] * 2,
            c = I[i + 2] * 2,
            ar =
              (pts[b] - pts[a]) * (pts[c + 1] - pts[a + 1]) - (pts[c] - pts[a]) * (pts[b + 1] - pts[a + 1]),
            [d, e] = ar > 0 ? [b, c] : [c, b];
          cx.moveTo(pts[a], pts[a + 1]);
          cx.lineTo(pts[d], pts[d + 1]);
          cx.lineTo(pts[e], pts[e + 1]);
          cx.closePath();
        }
        cx.fill();
        cx.stroke();
        const d = cx.getImageData(0, 0, S, S).data,
          k = S / MG,
          out = [];
        for (let y = 0; y < MG; y++)
          for (let x = 0; x < MG; x++) {
            let s = 0;
            for (let j = 0; j < k; j++)
              for (let i = 0; i < k; i++) s += d[((y * k + j) * S + x * k + i) * 4 + 3] > 100;
            if (s > k * k * 0.4) out.push([(((x + 0.5) / MG) * 2 - 1) * r, (1 - ((y + 0.5) / MG) * 2) * r]);
          }
        const rn = rng(5);
        for (let i = out.length - 1; i > 0; i--) {
          const j = (rn() * (i + 1)) | 0;
          [out[i], out[j]] = [out[j], out[i]];
        }
        const f = new Float32Array(out.length * 2);
        out.forEach((o, i) => {
          f[i * 2] = o[0];
          f[i * 2 + 1] = o[1];
        });
        return { q, pts: f, n: out.length, area: out.length * ((2 * r) / MG) ** 2, cell: (2 * r) / MG };
      }),
    ),
  };
}
for (const s of Object.values(shape)) {
  const m = s.sides[0][0],
    xs = [],
    ys = [];
  for (let i = 0; i < m.n; i++) {
    xs.push(m.pts[i * 2]);
    ys.push(m.pts[i * 2 + 1]);
  }
  s.solid = m.area / ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))) > 0.6;
}
say('solid:', types.filter((t) => shape[t].solid).join(' '));
const basis = (d) => {
  const z = d.clone().normalize(),
    x = V(0, 1, 0).cross(z).normalize(),
    y = z.clone().cross(x);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
};
// where in the ceiling each thing has its thread
const LAY = {
  wide: { rx: 6.5, rz: 6.1, ids: items.map((_, i) => i) },
  tall: { rx: 4.2, rz: 5.5, ids: items.map((_, i) => i).filter((i) => i % 4 !== 3) },
};
for (const L of Object.values(LAY)) {
  const r = rng(9),
    P = [];
  let gap = Math.sqrt((Math.PI * L.rx * L.rz) / L.ids.length) * 0.95,
    miss = 0;
  while (P.length < L.ids.length) {
    const a = r() * 6.283,
      k = Math.sqrt(r()),
      x = Math.cos(a) * k * L.rx,
      z = Math.sin(a) * k * L.rz;
    if (P.every((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 > gap * gap)) P.push([x, z]);
    else if (++miss > 300) {
      miss = 0;
      gap *= 0.97;
    }
  }
  L.home = new Map(L.ids.map((i, j) => [i, P[(j * 337) % P.length]]));
}
const BIG = (L) =>
  L.ids.slice().sort((a, b) => shape[items[b].type].sides[0][0].area - shape[items[a].type].sides[0][0].area);

const cutDown = (o, k) =>
    Object.fromEntries(
      Object.entries(o).map(([t, s]) => [
        t,
        {
          ...s,
          R: s.R * k,
          balls: s.balls.map((b) => b.map((v) => v * k)),
          sides: s.sides.map((a) =>
            a.map((m) => ({ ...m, pts: m.pts.map((v) => v * k), area: m.area * k * k, cell: m.cell * k })),
          ),
        },
      ]),
    ),
  shapes = { wide: shape, tall: cutDown(shape, SMALLER) };
function solve(stop, layout, seed, ix) {
  const shape = shapes[layout],
    strict = stop.id === 'name';
  const L = LAY[layout],
    [FW, FH] = FRAME[layout],
    r = rng(seed),
    gs = () => {
      const a = r() * 6.283,
        k = Math.sqrt(-2 * Math.log(1 - r() * 0.999));
      return [Math.cos(a) * k, Math.sin(a) * k];
    },
    e = put3(stop.eye, { ...stop.eye }),
    sY = Math.sin(e.yaw),
    cY = Math.cos(e.yaw),
    sun = stop.sun ? sunAt(ix) : null,
    wl = stop.wall,
    K = sun ? (layout === 'wide' ? 80 : 110) : layout === 'wide' ? 0.5 : 1,
    GW = Math.round(sun ? wl.w * K : FW * K),
    GH = Math.round(sun ? wl.h * K : FH * K);
  const B = new Uint8Array(GW * GH),
    C = new Uint8Array(GW * GH),
    c = document.createElement('canvas');
  c.width = GW;
  c.height = GH;
  const x2 = c.getContext('2d', { willReadFrequently: true });
  const part = (f, bits) => {
    x2.setTransform(1, 0, 0, 1, 0, 0);
    x2.clearRect(0, 0, GW, GH);
    x2.setTransform(K, 0, 0, K, 0, 0);
    x2.fillStyle = x2.strokeStyle = '#fff';
    x2.save();
    f(x2);
    x2.restore();
    const d = x2.getImageData(0, 0, GW, GH).data;
    for (let i = 0; i < B.length; i++) if (d[i * 4 + 3] > 127) B[i] = bits;
  };
  if (sun) part((x) => drawName(x, wl), 63);
  else
    for (const p of stop.parts)
      part(
        p.draw,
        p.f.reduce((a, f) => a | (1 << f), (p.solid ? 64 : 0) | (p.back ? 128 : 0)),
      );
  let tot = 0,
    y0 = GH,
    y1 = 0;
  for (let i = 0; i < B.length; i++)
    if (B[i]) {
      tot++;
      const y = (i / GW) | 0;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  // the holes in the letters: closed in on every side, and the first thing to spoil a word
  const hole = new Uint8Array(GW * GH).fill(1);
  {
    const st = [];
    for (let x = 0; x < GW; x++) st.push(x, (GH - 1) * GW + x);
    for (let y = 0; y < GH; y++) st.push(y * GW, y * GW + GW - 1);
    while (st.length) {
      const i = st.pop();
      if (!hole[i] || B[i]) continue;
      hole[i] = 0;
      const x = i % GW,
        y = (i / GW) | 0;
      if (x) st.push(i - 1);
      if (x < GW - 1) st.push(i + 1);
      if (y) st.push(i - GW);
      if (y < GH - 1) st.push(i + GW);
    }
  }
  // where a point lies in the picture: a line in space for every one of its three numbers
  const px = sun
    ? {
        d: () => 1,
        X: (x, y, z) => (z - (sun[2] * (HALL.x1 - x)) / -sun[0] - wl.z + wl.w / 2) * K,
        Y: (x, y, z) => (wl.y + wl.h - y + (sun[1] * (HALL.x1 - x)) / -sun[0]) * K,
      }
    : null;
  const dep = (x, z) => (x - e.x) * sY - (z - e.z) * cY,
    lat = (x, z) => (x - e.x) * cY + (z - e.z) * sY;
  const eyeX = (x, z) => e.cx + (lat(x, z) / dep(x, z)) * e.F,
    eyeY = (x, y, z) => e.cy - ((y - e.y) / dep(x, z)) * e.F,
    wordTop = sun ? eyeY(HALL.x1, wl.y + wl.h, wl.z) : 0,
    top = layout === 'wide' ? 13.2 : 13.6;
  const placed = new Map(),
    M4 = new T.Matrix4(),
    q0 = new T.Quaternion(),
    Z = V(0, 0, 1),
    P = V();
  const free = (P, q, i) => {
    const s = shape[items[i].type],
      out = [],
      v = V();
    for (const b of s.balls) {
      v.set(b[0], b[1], b[2]).applyQuaternion(q).add(P);
      if (
        v.x < HALL.x0 + 0.4 + b[3] ||
        v.x > HALL.x1 - 0.3 - b[3] ||
        v.y < 0.35 + b[3] ||
        v.y > top + 0.5 - b[3]
      )
        return null;
      out.push(v.x, v.y, v.z, b[3]);
    }
    for (const o of placed.values()) {
      const dx = o.P.x - P.x,
        dy = o.P.y - P.y,
        dz = o.P.z - P.z,
        m = o.R + s.R;
      if (dx * dx + dy * dy + dz * dz > m * m) continue;
      for (let a = 0; a < out.length; a += 4)
        for (let b = 0; b < o.B.length; b += 4) {
          const x = out[a] - o.B[b],
            y = out[a + 1] - o.B[b + 1],
            z = out[a + 2] - o.B[b + 2],
            w = (out[a + 3] + o.B[b + 3]) * 0.6;
          if (x * x + y * y + z * z < w * w) return null;
        }
    }
    return out;
  };
  // the two directions of a flat outline, seen from the eye, as steps in the picture
  const lines = (P, b) => {
    M4.makeRotationFromQuaternion(b);
    const m = M4.elements,
      a = [m[0], m[1], m[2]],
      c = [m[4], m[5], m[6]];
    if (sun) {
      const o = [px.X(P.x, P.y, P.z), px.Y(P.x, P.y, P.z)],
        f = (v) => [
          px.X(P.x + v[0], P.y + v[1], P.z + v[2]) - o[0],
          px.Y(P.x + v[0], P.y + v[1], P.z + v[2]) - o[1],
        ];
      const A = f(a),
        C = f(c);
      return [1, 0, 0, o[0], A[0], C[0], o[1], A[1], C[1]];
    }
    const f = (v) => [v[0] * sY - v[2] * cY, v[0] * cY + v[2] * sY, v[1]],
      A = f(a),
      Q = f(c),
      d = dep(P.x, P.z),
      F = e.F * K;
    return [
      d,
      A[0],
      Q[0],
      e.cx * K * d + lat(P.x, P.z) * F,
      e.cx * K * A[0] + A[1] * F,
      e.cx * K * Q[0] + Q[1] * F,
      e.cy * K * d - (P.y - e.y) * F,
      e.cy * K * A[0] - A[2] * F,
      e.cy * K * Q[0] - Q[2] * F,
    ];
  };
  const stamp = (o, by) => {
    const l = o.l,
      m = o.m,
      z = l[0],
      f = o.f,
      rad = Math.ceil((m.cell / z) * (sun ? K : e.F * K) * 0.5 + 0.2);
    for (let j = 0; j < m.n; j++) {
      const u = m.pts[j * 2],
        v = m.pts[j * 2 + 1],
        w = l[0] + l[1] * u + l[2] * v,
        X = (l[3] + l[4] * u + l[5] * v) / w,
        Y = (l[6] + l[7] * u + l[8] * v) / w;
      mark: for (let b = -rad; b <= rad; b++)
        for (let a = -rad; a <= rad; a++) {
          const x = (X + a * 0.8) | 0,
            y = (Y + b * 0.8) | 0;
          if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
          const i = y * GW + x;
          if (seen[i] === stampId || (B[i] && !(B[i] & f))) continue;
          seen[i] = stampId;
          C[i] += by;
        }
    }
    stampId++;
  };
  const seen = new Uint32Array(GW * GH);
  let stampId = 1;
  // backing: a light thing may lie behind a dark letter as long as it hangs in the far half of the cloud, and the letter in the near half
  const deep = (d) => d > e.R + 0.9,
    ok = (b, f, d, sol) =>
      b & f ? (!(b & 64) || sol) && !(b & 128 && d > e.R + 0.5) : b & 128 && f & 25 && deep(d);
  function look(i, tries, lim, bonus = 0, any = false) {
    const o = items[i],
      sh = shape[o.type],
      h = L.home.get(i),
      aRef = (sun ? K : (e.F * K) / e.R) ** 2;
    let best = null,
      bs = -1e9;
    for (let n = 0; n < tries; n++) {
      const sg = [0.35, 0.8, 1.7, 3.2, 5][((n * 5) / tries) | 0],
        g = gs(),
        x = h[0] + g[0] * sg,
        z = h[1] + g[1] * sg;
      if ((x / (L.rx + 0.9)) ** 2 + (z / (L.rz + 0.9)) ** 2 > 1) continue;
      const side = n & 1,
        f = (1 << o.fam[side]) | (o.fam[side] === 4 && o.fam[1 - side] === 1 && sh.R < 0.45 ? 32 : 0),
        d = sun ? 1 : dep(x, z);
      if (!sun && d < sh.R + 2.6) continue;
      const X = (sun ? px.X(x, 0, z) : eyeX(x, z) * K) | 0;
      if (X < 0 || X >= GW) continue;
      let Y = -1;
      for (let k = 0; k < 16; k++) {
        const y = (y0 + r() * (y1 - y0 + 1)) | 0,
          j = y * GW + X;
        if (!ok(B[j], f, d, any || sh.solid)) continue;
        Y = y;
        if (!C[j]) break;
      }
      if (Y < 0) continue;
      const y = sun
        ? wl.y + wl.h - Y / K + (sun[1] * (HALL.x1 - x)) / -sun[0]
        : e.y + ((e.cy - Y / K) / e.F) * d;
      if (y < 0.7 || y > top) continue;
      P.set(x, y, z);
      if (sun) {
        const dd = dep(x, z),
          ex = eyeX(x, z),
          ey = eyeY(x, y, z),
          rr = (sh.R / dd) * e.F;
        if (dd < 1.5 && Math.hypot(x - e.x, y - e.y, z - e.z) < sh.R + 1.2) continue;
        if (dd > 0 && ex + rr > 0 && ex - rr < FW && ey + rr > wordTop - 10) continue;
      }
      const m = sh.sides[side][(r() * TILTS.length) | 0],
        dir = sun ? V(...sun) : V(e.x - x, e.y - y, e.z - z),
        b = basis(dir).multiply(q0.setFromAxisAngle(Z, r() * 6.283)),
        l = lines(P, b),
        st = Math.max(1, (m.n / 100) | 0),
        T_ = Math.ceil(m.n / st),
        mx = T_ * lim;
      let nw = 0,
        ov = 0;
      for (let j = 0; j < m.n; j += st) {
        const u = m.pts[j * 2],
          v = m.pts[j * 2 + 1],
          w = l[0] + l[1] * u + l[2] * v,
          a = ((l[3] + l[4] * u + l[5] * v) / w) | 0,
          c = ((l[6] + l[7] * u + l[8] * v) / w) | 0,
          q = c * GW + a;
        if (a < 0 || c < 0 || a >= GW || c >= GH || !ok(B[q], f, d, any || sh.solid)) {
          ov += a < 0 || c < 0 || a >= GW || c >= GH ? 1 : B[q] ? 2.5 : hole[q] || strict ? 3 : 1;
          if (ov > mx) break;
        } else if (!C[q] && B[q] & f) nw++;
      }
      if (ov > mx) continue;
      const ap = m.area * (sun ? K : (e.F * K) / d) ** 2,
        sc = (ap * (nw + bonus * T_ - 3 * ov)) / T_ - 0.11 * Math.hypot(x - h[0], z - h[1]) * m.area * aRef;
      if (sc <= bs) continue;
      const q = b.clone().multiply(m.q),
        Bs = free(P, q, i);
      if (!Bs) continue;
      bs = sc;
      best = {
        i,
        f,
        P: P.clone(),
        q,
        B: Bs,
        R: sh.R,
        m,
        l,
        side,
        nw: nw / T_,
        go: Math.hypot(x - h[0], z - h[1]),
      };
    }
    return best;
  }
  const add = (o) => {
      placed.set(o.i, o);
      stamp(o, 1);
    },
    drop = (o) => {
      placed.delete(o.i);
      stamp(o, -1);
    },
    order = BIG(L),
    left = [];
  for (const i of order) {
    const o = sun
      ? look(i, 2600, 0.03, 0.02) || look(i, 2600, 0.06, 0.05)
      : look(i, 1800, strict ? 0.05 : 0.03, 0.02) || look(i, 1800, strict ? 0.13 : 0.08, 0.05);
    if (o) add(o);
    else left.push(i);
  }
  const own = (o) => {
    let n = 0;
    const l = o.l,
      m = o.m,
      st = Math.max(1, (m.n / 160) | 0);
    let t = 0;
    for (let j = 0; j < m.n; j += st) {
      t++;
      const u = m.pts[j * 2],
        v = m.pts[j * 2 + 1],
        w = l[0] + l[1] * u + l[2] * v,
        a = ((l[3] + l[4] * u + l[5] * v) / w) | 0,
        c = ((l[6] + l[7] * u + l[8] * v) / w) | 0;
      if (a >= 0 && c >= 0 && a < GW && c < GH && B[c * GW + a] & o.f && C[c * GW + a] < 2) n++;
    }
    return n / t;
  };
  const full = () => {
    let c = 0,
      o = 0;
    for (let i = 0; i < B.length; i++) {
      if (B[i] && C[i]) c++;
      if (!B[i] && C[i]) o++;
    }
    return [c / tot, o / tot];
  };
  for (let round = 0; round < 8; round++) {
    const L2 = [...placed.values()]
      .map((o) => [own(o), o])
      .sort((a, b) => a[0] - b[0])
      .filter((a) => a[0] < (round < 4 ? 0.22 : 0.32));
    for (const [w, o] of L2) {
      drop(o);
      const n = look(o.i, 900, round < 5 || sun ? 0.06 : 0.1, 0, round > 0);
      add(n && n.nw > w + 0.04 ? n : o);
    }
  }
  for (const i of [...left]) {
    const o =
      look(i, 4000, sun ? 0.1 : 0.2, 0.1, true) ||
      (!sun && look(i, 5000, stop.id === 'name' ? 0.45 : 9, 0.05, true));
    if (o) {
      add(o);
      left.splice(left.indexOf(i), 1);
    }
  }
  // whatever finds no place at all waits high up, out of the frame
  let up = 0;
  for (const i of L.ids)
    if (!placed.has(i)) {
      up++;
      const h = L.home.get(i);
      placed.set(i, { i, P: V(h[0], 13.4, h[1]), q: new T.Quaternion(), B: [], R: 0, m: null, go: 0 });
    }
  const [a, b] = full(),
    go = [...placed.values()].reduce((s, o) => s + o.go, 0) / placed.size;
  say(
    layout,
    stop.id,
    'full',
    (a * 100).toFixed(1),
    'over',
    (b * 100).toFixed(1),
    'sideways',
    go.toFixed(2),
    'no place',
    up,
  );
  return { placed: [...placed.values()].sort((a, b) => a.i - b.i), show: [C, B, GW, GH] };
}
const only = window.ONLY || '',
  sheets = [];
window.res = {};
for (const layout of ['wide', 'tall'])
  for (let n = 0; n < 7; n++) {
    if (only && !only.split(',').includes(layout[0] + n)) continue;
    const t = performance.now(),
      s = solve(STOPS[layout][n], layout, 100 + n * 7 + (layout === 'tall' ? 50 : 0), n);
    say('   ', ((performance.now() - t) / 1000).toFixed(1) + 's');
    window.res[layout[0] + n] = s.placed.map((o) =>
      [o.i, ...o.P.toArray(), ...o.q.normalize().toArray()].map((v) => +v.toFixed(5)),
    );
    sheets.push(s.show);
    await new Promise((r) => setTimeout(r));
  }
document.body.innerHTML = '';
document.body.style.cssText =
  'margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start';
for (const [c, m, w, h] of sheets) {
  const q = document.createElement('canvas');
  q.width = w;
  q.height = h;
  q.style.width = (w > h * 0.9 ? 590 : 220) + 'px';
  q.style.height = 'auto';
  const x = q.getContext('2d'),
    d = x.createImageData(w, h),
    K = [
      [230, 80, 40],
      [20, 22, 30],
      [30, 80, 220],
      [250, 245, 230],
      [255, 190, 20],
    ];
  for (let i = 0; i < c.length; i++) {
    const b = m[i],
      f = b & 1 ? 0 : b & 2 ? 1 : b & 4 ? 2 : b & 8 ? 3 : 4;
    d.data.set(
      c[i] && b ? [...K[f], 255] : c[i] ? [0, 200, 90, 255] : b ? [255, 0, 255, 255] : [190, 185, 175, 255],
      i * 4,
    );
  }
  x.putImageData(d, 0, 0);
  document.body.append(q);
}
window.done = 1;
