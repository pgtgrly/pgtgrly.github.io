// Versals: capitals that were never written, but drawn with a quill as an outline and then filled in. Height 1, y goes down.
// k squeezes a letter without thinning its stems; t is how heavy the stems are.
import { canvas } from './pen.js';
const kit = (x, k, T) => {
  const X = (u) => u * k,
    go = (f) => {
      x.beginPath();
      f();
      x.closePath();
      x.fill();
    };
  // a stem in one piece: hairline feet, a flare, a waist, and two thorns at the waist. feet: how far each foot reaches (left top, right top, left bottom, right bottom)
  const stem = (c, t, y0 = 0, y1 = 1, feet = [0.08, 0.08, 0.08, 0.08], thorn = 1) =>
    go(() => {
      const m = (y0 + y1) / 2,
        h = y1 - y0,
        q = t * 0.15,
        th = thorn * T * 0.17,
        e = Math.min(0.17, h * 0.22),
        C = X(c);
      const side = (s, ft, fb) => [
        [C + s * (t / 2 + ft), y0 - 0.01],
        [C + s * (t / 2 + ft), y0 + 0.02],
        [C + s * (t / 2 + (ft ? 0.012 : 0)), y0 + 0.026, C + (s * t) / 2, y0 + e],
        [C + s * (t / 2 - q * 1.6), m - h * 0.14, C + s * (t / 2 - q), m - 0.035],
        [C + s * (t / 2 - q), m - 0.012, C + s * (t / 2 - q + th), m],
        [C + s * (t / 2 - q), m + 0.012, C + s * (t / 2 - q), m + 0.035],
        [C + s * (t / 2 - q * 1.6), m + h * 0.14, C + (s * t) / 2, y1 - e],
        [C + s * (t / 2 + (fb ? 0.012 : 0)), y1 - 0.026, C + s * (t / 2 + fb), y1 - 0.02],
        [C + s * (t / 2 + fb), y1 + 0.01],
      ];
      const R = side(1, feet[1], feet[3]),
        L = side(-1, feet[0], feet[2]);
      x.moveTo(...R[0]);
      for (const p of R.slice(1)) p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p);
      x.quadraticCurveTo(C, y1 - 0.012, ...L.at(-1));
      for (let i = L.length - 1; i > 0; i--) {
        const p = L[i],
          z = L[i - 1].slice(-2);
        p.length > 2 ? x.quadraticCurveTo(p[0], p[1], ...z) : x.lineTo(...z);
      }
      x.quadraticCurveTo(C, y0 + 0.012, ...R[0]);
    });
  // a bowl: nothing at the ends, everything in the middle, and one thorn inside
  const bowl = (c, y0, y1, out, t, hair = 0.03) =>
    go(() => {
      const s = X(c),
        o = X(out),
        i = o - t,
        h = y1 - y0,
        m = y0 + h * 0.5;
      x.moveTo(s, y0);
      x.lineTo(s + o * 0.1, y0);
      x.bezierCurveTo(s + o * 0.74, y0 - 0.008, s + o, y0 + h * 0.16, s + o, m);
      x.bezierCurveTo(s + o, y1 - h * 0.16, s + o * 0.74, y1 + 0.008, s + o * 0.1, y1);
      x.lineTo(s, y1);
      x.lineTo(s, y1 - hair);
      x.lineTo(s + i * 0.1, y1 - hair);
      x.bezierCurveTo(s + i * 0.8, y1 - hair, s + i, y1 - h * 0.26, s + i, m + 0.03);
      x.lineTo(s + i - T * 0.16, m);
      x.lineTo(s + i, m - 0.03);
      x.bezierCurveTo(s + i, y0 + h * 0.26, s + i * 0.8, y0 + hair, s + i * 0.1, y0 + hair);
      x.lineTo(s, y0 + hair);
    });
  // a slanting stroke with its own waist: from a to b, widths at the two ends
  const slant = (ax, ay, bx, by, wa, wb, bow = 0) =>
    go(() => {
      const a = X(ax),
        b = X(bx),
        mx = (a + b) / 2 + bow,
        my = (ay + by) / 2,
        w = ((wa + wb) / 4) * 0.8;
      x.moveTo(a - wa / 2, ay);
      x.quadraticCurveTo(mx - w, my, b - wb / 2, by);
      x.lineTo(b + wb / 2, by);
      x.quadraticCurveTo(mx + w, my, a + wa / 2, ay);
    });
  const foot = (c, y, d, l, r) =>
    go(() => {
      const C = X(c);
      x.moveTo(C - l, y + d * 0.01);
      x.lineTo(C + r, y + d * 0.01);
      x.lineTo(C + r, y - d * 0.02);
      x.quadraticCurveTo(C + r * 0.35, y - d * 0.03, C + r * 0.22, y - d * 0.085);
      x.lineTo(C - l * 0.22, y - d * 0.085);
      x.quadraticCurveTo(C - l * 0.35, y - d * 0.03, C - l, y - d * 0.02);
    });
  // the fat moon that C, E and G are made of
  const moon = (cx, rx, t) =>
    go(() => {
      const c = X(cx),
        r = X(rx);
      x.moveTo(c + r * 0.92, 0.085);
      x.bezierCurveTo(c + r * 0.45, -0.055, c - r, -0.075, c - r, 0.5);
      x.bezierCurveTo(c - r, 1.075, c + r * 0.45, 1.055, c + r * 0.96, 0.9);
      x.lineTo(c + r * 0.9, 0.875);
      x.bezierCurveTo(c + r * 0.45, 1.0, c - r + t, 0.99, c - r + t, 0.535);
      x.lineTo(c - r + t + T * 0.17, 0.5);
      x.lineTo(c - r + t, 0.465);
      x.bezierCurveTo(c - r + t, 0.01, c + r * 0.45, 0.0, c + r * 0.86, 0.11);
    });
  const drop = (ux, y0, len, s = 1) =>
    go(() => {
      const c = X(ux);
      x.moveTo(c + 0.012, y0);
      x.bezierCurveTo(
        c + 0.025,
        y0 + s * len * 0.3,
        c + 0.075,
        y0 + s * len * 0.6,
        c + 0.058,
        y0 + s * len * 0.85,
      );
      x.bezierCurveTo(
        c + 0.045,
        y0 + s * len * 1.05,
        c - 0.045,
        y0 + s * len * 1.05,
        c - 0.055,
        y0 + s * len * 0.82,
      );
      x.bezierCurveTo(c - 0.06, y0 + s * len * 0.55, c - 0.02, y0 + s * len * 0.3, c - 0.018, y0);
    });
  return { X, go, stem, bowl, slant, foot, moon, drop, T };
};
const L = {
  P: [
    0.7,
    ({ stem, bowl, T }) => {
      stem(0.21, T, 0, 1, [0.085, 0, 0.085, 0.085]);
      bowl(0.21, -0.008, 0.57, 0.49, T * 1.12);
    },
  ],
  R: [
    0.86,
    ({ X, go, stem, bowl, T }, c) => {
      stem(0.21, T, 0, 1, [0.085, 0, 0.085, 0.06]);
      bowl(0.21, -0.008, 0.53, 0.46, T * 1.08);
      go(() => {
        c.moveTo(X(0.24), 0.505);
        c.bezierCurveTo(X(0.42), 0.5, X(0.4), 0.74, X(0.48), 0.87);
        c.bezierCurveTo(X(0.57), 1.05, X(0.78), 1.06, X(0.93), 0.93);
        c.lineTo(X(0.905), 0.905);
        c.bezierCurveTo(X(0.79), 0.985, X(0.73), 0.9, X(0.69), 0.77);
        c.bezierCurveTo(X(0.63), 0.56, X(0.52), 0.5, X(0.38), 0.495);
      });
    },
  ],
  A: [
    0.88,
    ({ X, go, stem, foot, T }, c) => {
      stem(0.64, T, 0.0, 1, [0.0, 0.05, 0.07, 0.085]);
      go(() => {
        c.moveTo(X(0.64), -0.01);
        c.bezierCurveTo(X(0.34), 0.02, X(0.17), 0.4, X(0.13), 0.97);
        c.lineTo(X(0.13) + T * 0.62, 0.97);
        c.bezierCurveTo(X(0.13) + T * 0.62, 0.55, X(0.4), 0.12, X(0.64), 0.055);
      });
      foot(0.13, 1, 1, 0.075, T * 0.62 + 0.075);
      go(() => {
        c.moveTo(X(0.64), -0.01);
        c.lineTo(X(0.2), -0.01);
        c.bezierCurveTo(X(0.06), -0.01, X(0.05), 0.1, X(0.09), 0.165);
        c.bezierCurveTo(X(0.12), 0.2, X(0.19), 0.185, X(0.185), 0.125);
        c.bezierCurveTo(X(0.18), 0.09, X(0.14), 0.075, X(0.17), 0.04);
        c.quadraticCurveTo(X(0.19), 0.026, X(0.25), 0.026);
        c.lineTo(X(0.64), 0.026);
      });
      go(() => {
        c.moveTo(X(0.22), 0.575);
        c.quadraticCurveTo(X(0.33), 0.6, X(0.43), 0.665);
        c.quadraticCurveTo(X(0.53), 0.6, X(0.64), 0.575);
        c.lineTo(X(0.64), 0.612);
        c.quadraticCurveTo(X(0.54), 0.645, X(0.43), 0.73);
        c.quadraticCurveTo(X(0.31), 0.64, X(0.21), 0.612);
      });
    },
  ],
  N: [
    0.92,
    ({ X, go, stem, slant, foot, T }, c) => {
      stem(0.17, 0.068, 0, 1, [0.1, 0, 0.085, 0.085], 0);
      stem(0.77, 0.068, 0, 1, [0.085, 0.085, 0, 0], 0);
      go(() => {
        const a = X(0.17),
          b = X(0.77);
        c.moveTo(a - 0.06, -0.01);
        c.lineTo(a + T * 0.62, -0.01);
        c.bezierCurveTo(a + T * 0.9, 0.3, b - T * 0.18, 0.66, b + 0.034, 0.93);
        c.lineTo(b + 0.034, 1.012);
        c.lineTo(b - T * 0.42, 1.012);
        c.bezierCurveTo(b - T * 1.15, 0.72, a + T * 0.1, 0.36, a - 0.02, 0.06);
      });
    },
  ],
  V: [
    0.86,
    ({ X, go, foot, T }, c) => {
      go(() => {
        const a = X(0.17);
        c.moveTo(a - T / 2, 0.0);
        c.bezierCurveTo(a - T * 0.3, 0.42, X(0.36) - T * 0.2, 0.74, X(0.45), 1.02);
        c.lineTo(X(0.45) + 0.055, 1.02);
        c.bezierCurveTo(X(0.62), 0.72, X(0.76), 0.44, X(0.745), 0.02);
        c.lineTo(X(0.745) - 0.058, 0.02);
        c.bezierCurveTo(X(0.7), 0.36, X(0.62), 0.6, X(0.47) + 0.045, 0.82);
        c.bezierCurveTo(X(0.4) + T * 0.25, 0.6, a + T * 0.55, 0.36, a + T / 2, 0.0);
      });
      foot(0.17, 0, -1, T / 2 + 0.075, T / 2 + 0.065);
      foot(0.745, 0, -1, 0.125, 0.065);
    },
  ],
  G: [
    0.9,
    ({ X, go, moon, stem, drop, T }) => {
      moon(0.47, 0.43, T * 1.22);
      stem(0.755, T * 0.9, 0.53, 0.93, [0.075, 0.07, 0, 0], 0.6);
      drop(0.835, 0.055, 0.235);
    },
  ],
  C: [
    0.84,
    ({ X, go, moon, drop, T }) => {
      moon(0.47, 0.43, T * 1.22);
      drop(0.835, 0.055, 0.235);
      drop(0.86, 0.925, 0.16, -1);
    },
  ],
  E: [
    0.82,
    ({ X, go, moon, drop, T }, c) => {
      moon(0.47, 0.43, T * 1.22);
      drop(0.835, 0.055, 0.2);
      drop(0.86, 0.925, 0.16, -1);
      go(() => {
        c.moveTo(X(0.2), 0.478);
        c.quadraticCurveTo(X(0.45), 0.47, X(0.66), 0.455);
        c.quadraticCurveTo(X(0.74), 0.44, X(0.77), 0.39);
        c.quadraticCurveTo(X(0.8), 0.5, X(0.77), 0.6);
        c.quadraticCurveTo(X(0.73), 0.545, X(0.66), 0.53);
        c.quadraticCurveTo(X(0.45), 0.515, X(0.2), 0.522);
      });
    },
  ],
  T: [
    0.8,
    ({ X, go, stem, T }, c) => {
      stem(0.4, T, 0.02, 1, [0, 0, 0.085, 0.085]);
      go(() => {
        c.moveTo(X(0.015), 0.215);
        c.bezierCurveTo(X(0.03), 0.06, X(0.1), -0.03, X(0.21), -0.012);
        c.quadraticCurveTo(X(0.4), 0.045, X(0.59), -0.012);
        c.bezierCurveTo(X(0.7), -0.03, X(0.77), 0.06, X(0.785), 0.215);
        c.bezierCurveTo(X(0.72), 0.1, X(0.66), 0.085, X(0.56), 0.092);
        c.lineTo(X(0.24), 0.092);
        c.bezierCurveTo(X(0.14), 0.085, X(0.08), 0.1, X(0.015), 0.215);
      });
    },
  ],
};
// draw it large, then walk round its edge: one clean outline, holes and all
export function versal(ch, { k = 1, t = 0.19, res = 300 } = {}) {
  const [w0, f] = L[ch],
    w = w0 * k,
    pad = 0.12,
    S = res,
    W = Math.ceil((w + pad * 2) * S),
    H = Math.ceil((1 + pad * 2) * S),
    x = canvas(W, H).getContext('2d', { willReadFrequently: true });
  x.setTransform(S, 0, 0, S, pad * S, pad * S);
  x.fillStyle = '#000';
  f(kit(x, k, t), x);
  const d = x.getImageData(0, 0, W, H).data,
    v = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : d[(j * W + i) * 4 + 3] / 255),
    on = new Uint8Array(W * H),
    seen = new Set(),
    loops = [];
  const cut = (a, b) => (0.5 - a) / (b - a),
    next = new Map(),
    key = (i, j, e) => (j * W + i) * 2 + e; // e 0: the edge to the right of a point, 1: the edge below it
  const pt = (q) => {
    const e = q & 1,
      n = q >> 1,
      i = n % W,
      j = (n / W) | 0;
    return e ? [i, j + cut(v(i, j), v(i, j + 1))] : [i + cut(v(i, j), v(i + 1, j)), j];
  };
  for (let j = 0; j < H - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      const a = v(i, j) > 0.5,
        b = v(i + 1, j) > 0.5,
        c = v(i + 1, j + 1) > 0.5,
        e = v(i, j + 1) > 0.5,
        m = a | (b << 1) | (c << 2) | (e << 3);
      if (!m || m === 15) continue;
      const N = key(i, j, 0),
        E = key(i + 1, j, 1),
        S_ = key(i, j + 1, 0),
        O = key(i, j, 1),
        add = (p, q) => next.set(p, q);
      switch (m) {
        case 1:
          add(O, N);
          break;
        case 2:
          add(N, E);
          break;
        case 3:
          add(O, E);
          break;
        case 4:
          add(E, S_);
          break;
        case 5:
          add(O, N);
          add(E, S_);
          break;
        case 6:
          add(N, S_);
          break;
        case 7:
          add(O, S_);
          break;
        case 8:
          add(S_, O);
          break;
        case 9:
          add(S_, N);
          break;
        case 10:
          add(N, E);
          add(S_, O);
          break;
        case 11:
          add(S_, E);
          break;
        case 12:
          add(E, O);
          break;
        case 13:
          add(E, N);
          break;
        case 14:
          add(N, O);
          break;
      }
    }
  for (const s of next.keys()) {
    if (seen.has(s)) continue;
    let q = s,
      p = [];
    while (q !== undefined && !seen.has(q)) {
      seen.add(q);
      p.push(pt(q));
      q = next.get(q);
    }
    if (p.length < 12) continue;
    const o = [],
      n = p.length;
    for (let i = 0; i < n; i += 2) {
      const g = (a, z) => (p[(i - 1 + n) % n][z] + p[i][z] * 2 + p[(i + 1) % n][z]) / 4;
      o.push([(g(0, 0) + 0.5) / S - pad, (g(0, 1) + 0.5) / S - pad]);
    }
    loops.push(o);
  }
  const path = new Path2D();
  for (const l of loops) {
    l.forEach((a, i) => (i ? path.lineTo(...a) : path.moveTo(...a)));
    path.closePath();
  }
  // how far inside a place is, and the spots with most room round them
  const inside = (px, py) => v(Math.round((px + pad) * S), Math.round((py + pad) * S)) > 0.5,
    edge = loops.flat();
  const room = (px, py) => {
    let m = 9;
    for (const a of edge) {
      const q = (a[0] - px) ** 2 + (a[1] - py) ** 2;
      if (q < m) m = q;
    }
    return Math.sqrt(m);
  };
  return { ch, w, k, t, loops, path, inside, room };
}
