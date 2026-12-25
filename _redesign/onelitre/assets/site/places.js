// What stands where on the wall. Each stop is its own stretch of plaster, and says what it would like to hold.
import { mix, rng } from './kit/shape.js';
import { Place } from './plaster.js';
import { EACH } from './ledger.js';

// a thing that is painted (thin coat) and a thing that is filled (deep). own: how it is found. want: what it holds once the page has asked
const coat = (p, name, cap, own, want, o) => p.hold(name, cap, { deep: 0, own, want, ...o }),
  bowl = (p, name, cap, own, want, o) => p.hold(name, cap, { deep: 1, own, want, ...o });

// a small town, drawn in its own units: x from 0 to 1, y up from the ground
function town(p, ox, base, s, { trees, only = () => true } = {}) {
  const X = (x) => ox + x * s,
    Y = (y) => base - y * s,
    R = rng(5);
  const roofs = [];
  const q = (pts, o) =>
    p.quad(
      pts.map((v, i) => (i & 1 ? Y(v) : X(v))),
      { ...o, z: (o.z || 0) * s, h: (o.h || 0) * s, bevel: (o.bevel ?? 0.004) * s, k: (o.k ?? 0.01) * s },
    );
  const window_ = (x, y, w, h, z, shut) => {
    p.box(X(x), Y(y + h), w * s, h * s, { z: z * s, h: -0.011 * s, bevel: 0.003 * s });
    p.box(X(x + w * 0.45), Y(y + h), w * 0.1 * s, h * s, {
      z: (z - 0.008) * s,
      h: 0.003 * s,
      bevel: 0.002 * s,
    });
    p.box(X(x), Y(y + h * 0.55), w * s, h * 0.08 * s, { z: (z - 0.008) * s, h: 0.003 * s, bevel: 0.002 * s });
    p.box(X(x - w * 0.12), Y(y), w * 1.24 * s, 0.0055 * s, { z: z * s, h: 0.008 * s, bevel: 0.003 * s });
    if (shut)
      for (const k of [-1, 1]) {
        const a = k < 0 ? x - w * 0.52 : x + w * 1.04;
        p.box(X(a), Y(y + h), w * 0.46 * s, h * s, {
          z: z * s,
          h: 0.0055 * s,
          bevel: 0.002 * s,
          id: shut,
          pat: 3,
          k: 0.0058 * s,
        });
      }
  };
  const house = (x, y, w, h, z, o = {}) => {
    if (!only(x, w)) return;
    const {
        rh = 0.045,
        sk = 0.02,
        sw = 0.035,
        roof,
        wall = 0,
        door,
        shut,
        rows = 1,
        cols = 2,
        stack = 1,
      } = o,
      D = 0.022;
    // the side that turns away, the front, the roof
    q([x + w, y + h, x + w + sw, y + h * 0.965, x + w + sw, y, x + w, y], {
      z: z + 0.01,
      h: 0.012,
      gx: -0.55 * 0.5,
      id: wall,
      pat: 2,
      k: 0.03,
    });
    q([x + w - 0.001, y + h, x + w + sk, y + h + rh, x + w + sk, y + h + rh, x + w + sw, y + h * 0.965], {
      z: z + 0.01,
      h: 0.012,
      gx: -0.28,
      id: wall,
    });
    q([x, y + h, x + w, y + h, x + w, y, x, y], { z, h: D, id: wall, pat: 2, k: 0.032 });
    if (stack) {
      const cx = x + w * (0.25 + 0.4 * R()),
        t = y + h + rh * 0.55;
      q([cx, t + 0.035, cx + 0.018, t + 0.035, cx + 0.018, t - 0.01, cx, t - 0.01], { z: z + 0.004, h: D });
      q([cx - 0.003, t + 0.038, cx + 0.021, t + 0.038, cx + 0.021, t + 0.031, cx - 0.003, t + 0.031], {
        z: z + 0.004,
        h: D + 0.003,
      });
    }
    q(
      [
        x - 0.008 + sk,
        y + h + rh,
        x + w + sk - 0.002,
        y + h + rh,
        x + w + 0.006,
        y + h - 0.004,
        x - 0.01,
        y + h - 0.004,
      ],
      { z: z + 0.012, h: D - 0.004, gy: 0.3, id: roof, pat: 1, k: 0.0125, bevel: 0.003 },
    );
    q(
      [
        x - 0.01,
        y + h - 0.001,
        x + w + 0.006,
        y + h - 0.001,
        x + w + 0.006,
        y + h - 0.008,
        x - 0.01,
        y + h - 0.008,
      ],
      { z: z + 0.016, h: D, bevel: 0.003 },
    );
    q(
      [
        x - 0.009 + sk,
        y + h + rh + 0.004,
        x + w + sk,
        y + h + rh + 0.004,
        x + w + sk,
        y + h + rh - 0.003,
        x - 0.009 + sk,
        y + h + rh - 0.003,
      ],
      { z: z + 0.01, h: D - 0.002, bevel: 0.0035 },
    );
    for (let i = 0, n = Math.floor(h / 0.0125); i < n; i++) {
      const a = i % 2 ? 0.0068 : 0.011;
      q(
        [
          x - 0.0012,
          y + ((i + 0.94) * h) / n,
          x + a,
          y + ((i + 0.94) * h) / n,
          x + a,
          y + ((i + 0.06) * h) / n,
          x - 0.0012,
          y + ((i + 0.06) * h) / n,
        ],
        { z, h: D + 0.0022, bevel: 0.0016, id: wall },
      );
    }
    const zf = z + D,
      dw = door ? 0.026 : 0,
      dx = door ? x + w * (o.dx ?? 0.5) : 0;
    if (door) {
      p.arch(X(dx), Y(y + 0.034), 0.0135 * s, 0.034 * s, { z: zf * s, h: 0.003 * s, bevel: 0.002 * s });
      p.arch(X(dx), Y(y + 0.033), 0.0105 * s, 0.033 * s, {
        z: (zf - 0.009) * s,
        h: 0.003 * s,
        bevel: 0.002 * s,
        id: door,
        pat: 5,
        k: 0.006 * s,
      });
      q([dx - 0.018, y + 0.004, dx + 0.018, y + 0.004, dx + 0.018, y, dx - 0.018, y], {
        z: zf,
        h: 0.009,
        bevel: 0.002,
      });
    }
    const ww = 0.0165,
      wh = 0.024;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const wx = x + (w * (c + 0.5)) / cols - ww / 2,
          wy =
            y +
            h -
            ((h - (door || rows > 1 ? 0.046 : 0.02)) * (r + 0.5)) / rows -
            wh * 0.5 +
            (rows > 1 ? 0.004 : 0);
        if (door && r === rows - 1 && Math.abs(wx + ww / 2 - dx) < 0.024 && wy < y + 0.05) continue;
        window_(wx, wy, ww, wh, zf, shut);
      }
  };
  const pot = (x, y, z, k = 1) => {
      if (!only(x, 0)) return;
      q([x - 0.006 * k, y + 0.011 * k, x + 0.006 * k, y + 0.011 * k, x + 0.0042 * k, y, x - 0.0042 * k, y], {
        z,
        h: 0.007,
        bevel: 0.003,
      });
      for (const [a, b, c] of [
        [-0.0035, 0.015, 0.0048],
        [0.0038, 0.0155, 0.005],
        [0, 0.019, 0.0052],
      ])
        p.dome(X(x + a * k), Y(y + b * k), c * k * s, c * k * s, {
          z: (z + 0.002) * s,
          h: 0.006 * s,
          pat: 4,
          k: 0.004 * s,
        });
    },
    steps = (x, y, w, n, z, o = {}) => {
      const { rise = 0.0088, lean = 0, thin = 0 } = o;
      for (let i = 0; i < n; i++)
        q(
          [
            x + lean * i + thin * i,
            y + rise * (i + 1),
            x + w + lean * i - thin * i,
            y + rise * (i + 1),
            x + w + lean * i - thin * i,
            y + rise * i - 0.001,
            x + lean * i + thin * i,
            y + rise * i - 0.001,
          ],
          { z: z - i * 0.0024, h: 0.006, bevel: 0.0016 },
        );
    },
    lamp = (x, y, z) => {
      if (!only(x, 0)) return;
      p.rod(X(x), Y(y), X(x), Y(y + 0.036), 0.0016 * s, { z: z * s, h: 0.006 * s });
      q([x - 0.0052, y + 0.049, x + 0.0052, y + 0.049, x + 0.0036, y + 0.036, x - 0.0036, y + 0.036], {
        z,
        h: 0.009,
        bevel: 0.002,
      });
      q([x, y + 0.057, x, y + 0.057, x + 0.0072, y + 0.048, x - 0.0072, y + 0.048], {
        z,
        h: 0.01,
        bevel: 0.002,
      });
      q([x - 0.005, y + 0.003, x + 0.005, y + 0.003, x + 0.005, y, x - 0.005, y], {
        z,
        h: 0.008,
        bevel: 0.002,
      });
    },
    balcony = (x, y, w, z) => {
      if (!only(x, w)) return;
      q([x, y, x + w, y, x + w, y - 0.005, x, y - 0.005], { z, h: 0.013, bevel: 0.002 });
      const n = 9;
      for (let i = 0; i <= n; i++)
        p.rod(
          X(x + 0.001 + (i * (w - 0.002)) / n),
          Y(y),
          X(x + 0.001 + (i * (w - 0.002)) / n),
          Y(y + 0.015),
          0.0009 * s,
          { z: (z + 0.007) * s, h: 0.005 * s },
        );
      p.rod(X(x), Y(y + 0.0155), X(x + w), Y(y + 0.0155), 0.0013 * s, { z: (z + 0.008) * s, h: 0.005 * s });
    };
  const cypress = (x, y, h, id, z) => {
      if (!only(x, 0)) return;
      p.dome(X(x), Y(y + h * 0.5), h * 0.13 * s, h * 0.52 * s, {
        z: z * s,
        h: 0.026 * s,
        id,
        pat: 4,
        k: 0.01 * s,
      });
    },
    tree = (x, y, r, id, z) => {
      if (!only(x, 0)) return;
      p.rod(X(x), Y(y), X(x), Y(y + r), 0.0045 * s, { z: z * s, h: 0.008 * s });
      p.dome(X(x), Y(y + r * 1.7), r * s, r * 0.92 * s, {
        z: z * s,
        h: r * 0.85 * s,
        id,
        pat: 4,
        k: 0.015 * s,
      });
    };
  return { X, Y, q, house, cypress, tree, pot, steps, lamp, balcony, roofs, s };
}
// fruit
const apple = (p, x, y, r, id, lean = 0, z = 0.03) => {
  p.dome(x, y, r, r * 0.93, { z, h: r * 0.95, id, hand: 0 });
  p.dome(x + lean * r * 0.3, y - r * 0.66, r * 0.34, r * 0.13, { z: z + r * 0.52, h: -r * 0.1, id, hand: 0 });
  p.rod(x + lean * r * 0.3, y - r * 0.66, x + lean * r * 0.5 + r * 0.08, y - r * 1.16, r * 0.055, {
    z: z + r * 0.5,
    h: r * 0.12,
  });
};

const NAME = {
  red: [1, 0, 0],
  orange: [0.52, 0.48, 0],
  yellow: [0, 1, 0],
  green: [0, 0.56, 0.44],
  blue: [0, 0, 1],
  violet: [0.45, 0, 0.55],
};
export const parts = (c, n) => NAME[c].map((v) => v * n);

function first(A, H, tall) {
  const p = new Place(A, H),
    sill = tall ? 0.5 : 0.548,
    sky = coat(p, 'sky', 560, [0, 0, 560], [0, 0, 250], { spare: [0, 0, 1], calm: 1 });
  p.box(-0.2, tall ? 0.085 : 0.088, A + 0.4, sill + 0.2, {
    z: -0.012,
    h: 0.0005,
    bevel: 0.02,
    id: sky,
    hand: 2,
  });
  // sun and clouds
  const sun = coat(p, 'sun', 250, [0, 250, 0], [0, 230, 0], { spare: [0, 1, 0] }),
    sx = tall ? A * 0.8 : A * 0.715,
    sy = tall ? 0.185 : 0.205,
    sr = tall ? 0.04 : 0.058;
  p.ring(sx, sy, sr * 1.42, sr * 0.115, { z: -0.009, h: 0.019 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.2832,
      k = i % 2 ? 1.95 : 2.2;
    p.rod(
      sx + Math.cos(a) * sr * 1.62,
      sy + Math.sin(a) * sr * 1.62,
      sx + Math.cos(a) * sr * k,
      sy + Math.sin(a) * sr * k,
      sr * 0.105,
      { z: -0.009, h: 0.017, r1: sr * 0.045 },
    );
  }
  p.dome(sx, sy, sr, sr, { z: -0.008, h: sr * 0.55, id: sun, hand: 0 });
  const cloud = (x, y, s) => p.cloud(x, y, s, { z: -0.012, h: s * 0.5, hand: 0 });
  if (tall) {
    cloud(A * 0.24, 0.165, 0.034);
  } else {
    cloud(A * 0.13, 0.205, 0.046);
    cloud(A * 0.475, 0.165, 0.034);
    cloud(A * 0.925, 0.165, 0.03);
  }
  // hills
  for (const [x, y, rx, ry, k, z] of [
    [0.02, 0.62, 0.46, 0.28, 0.016, -0.012],
    [0.62, 0.64, 0.52, 0.235, 0.014, -0.01],
    [1.02, 0.62, 0.38, 0.25, 0.018, -0.012],
  ])
    p.dome(x * A, y * (sill / 0.548), rx * (tall ? 0.5 : 1), ry * (sill / 0.548), {
      z,
      h: 0.016,
      bevel: 0.02,
      flat: 0.75,
      pat: 7,
      k,
    });
  const s = tall ? Math.min(0.62, A * 1.05) : Math.min(1.02, A * 0.655),
    g = tall ? 0.5 : 0.548,
    w = tall ? A / s : 1,
    T = town(p, tall ? -0.012 : A * 0.028, g, s, { only: (x, w2) => x + w2 < w + 0.06 }),
    C = { roofs: [], doors: 0 };
  const roof = (n, o) =>
      coat(p, 'roof', (n = Math.round(n * (tall ? 0.9 : 0.6))), [n, 0, 0], o || [0, 0, 0], {
        spare: [1, 0, 0],
      }),
    green = (n) => coat(p, 'trees', n, [0, n * 0.56, n * 0.44], [0, 0, 0]),
    leaf = green(tall ? 150 : 170),
    leaf2 = green(tall ? 40 : 110),
    shutB = coat(p, 'shutters', 60, [0, 0, 60], [0, 0, 0]),
    shutY = coat(p, 'shutters', 60, [0, 60, 0], [0, 0, 0]),
    door = coat(p, 'doors', 45, [45, 0, 0], [0, 0, 0]),
    doorB = coat(p, 'doors', 40, [0, 0, 40], [0, 0, 0]),
    wallY = coat(p, 'house', 130, [0, 130, 0], [0, 0, 0]);
  const gnd = (x, y, rx, ry, z, h) =>
    p.dome(T.X(x), T.Y(y), rx * s, ry * s, { z: z * s, h: h * s, bevel: 0.03 * s, flat: 0.8, pat: 0 });
  gnd(0.46, 0.02, 0.72, 0.205, -0.006, 0.016);
  T.cypress(0.115, 0.16, 0.1, leaf, 0.006);
  T.house(0.18, 0.165, 0.085, 0.07, 0.006, { roof: roof(62), cols: 2 });
  T.cypress(0.29, 0.19, 0.085, leaf, 0.008);
  T.house(0.315, 0.205, 0.075, 0.07, 0.006, { roof: roof(52), shut: shutB, cols: 1 });
  // the church
  if (T && true) {
    const x = 0.43,
      y = 0.195,
      z = 0.008;
    T.house(x + 0.045, y, 0.115, 0.07, z, { roof: roof(80), cols: 3, stack: 0, sk: 0.012, sw: 0.02 });
    T.q([x, y + 0.175, x + 0.052, y + 0.175, x + 0.052, y, x, y], {
      z: z + 0.006,
      h: 0.026,
      pat: 2,
      k: 0.03,
    });
    T.q([x + 0.052, y + 0.175, x + 0.07, y + 0.17, x + 0.07, y, x + 0.052, y], {
      z: z + 0.012,
      h: 0.012,
      gx: -0.3,
    });
    T.q([x - 0.004, y + 0.181, x + 0.073, y + 0.181, x + 0.073, y + 0.173, x - 0.004, y + 0.173], {
      z: z + 0.008,
      h: 0.029,
      bevel: 0.003,
    });
    T.q([x + 0.03, y + 0.27, x + 0.03, y + 0.27, x + 0.072, y + 0.18, x - 0.003, y + 0.18], {
      z: z + 0.008,
      h: 0.024,
      id: roof(46),
      pat: 1,
      k: 0.01,
    });
    p.arch(T.X(x + 0.026), T.Y(y + 0.152), 0.0105 * s, 0.03 * s, {
      z: (z + 0.032) * s,
      h: -0.015 * s,
      bevel: 0.003 * s,
    });
    p.dome(T.X(x + 0.026), T.Y(y + 0.134), 0.0065 * s, 0.0075 * s, {
      z: (z + 0.018) * s,
      h: 0.009 * s,
      id: 0,
    });
    p.dome(T.X(x + 0.026), T.Y(y + 0.094), 0.0195 * s, 0.0195 * s, {
      z: (z + 0.03) * s,
      h: 0.005 * s,
      bevel: 0.002 * s,
      flat: 1,
    });
    p.dome(T.X(x + 0.026), T.Y(y + 0.094), 0.0165 * s, 0.0165 * s, {
      z: (z + 0.035) * s,
      h: -0.0034 * s,
      bevel: 0.0015 * s,
      flat: 1,
    });
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236,
        m = i % 3 ? 0.0137 : 0.0126;
      p.rod(
        T.X(x + 0.026 + Math.sin(a) * m),
        T.Y(y + 0.094 + Math.cos(a) * m),
        T.X(x + 0.026 + Math.sin(a) * 0.015),
        T.Y(y + 0.094 + Math.cos(a) * 0.015),
        (i % 3 ? 0.0005 : 0.0009) * s,
        { z: (z + 0.0318) * s, h: 0.0026 * s },
      );
    }
    p.dial = [T.X(x + 0.026), T.Y(y + 0.094), 0.0155 * s, (z + 0.0318) * s];
    p.rod(T.X(x + 0.03), T.Y(y + 0.268), T.X(x + 0.03), T.Y(y + 0.3), 0.0018 * s, {
      z: (z + 0.014) * s,
      h: 0.006 * s,
    });
    p.rod(T.X(x + 0.022), T.Y(y + 0.29), T.X(x + 0.038), T.Y(y + 0.29), 0.0018 * s, {
      z: (z + 0.014) * s,
      h: 0.006 * s,
    });
  }
  T.cypress(0.628, 0.185, 0.105, leaf, 0.008);
  T.house(0.645, 0.185, 0.09, 0.072, 0.006, { roof: roof(66), shut: shutY, cols: 2 });
  T.cypress(0.775, 0.15, 0.11, leaf, 0.008);
  T.house(0.8, 0.135, 0.08, 0.07, 0.006, { roof: roof(56), cols: 2 });
  T.tree(0.925, 0.125, 0.03, leaf2, 0.008);
  gnd(0.46, -0.055, 0.74, 0.19, 0.01, 0.014);
  T.house(0.055, 0.08, 0.11, 0.088, 0.018, {
    roof: roof(86),
    wall: wallY,
    door,
    dx: 0.74,
    cols: 2,
    shut: shutB,
  });
  T.cypress(0.218, 0.085, 0.115, leaf, 0.022);
  T.house(0.235, 0.092, 0.095, 0.1, 0.018, { roof: roof(72), rows: 2, cols: 2, shut: shutY });
  T.tree(0.375, 0.085, 0.026, leaf2, 0.022);
  T.house(0.405, 0.08, 0.12, 0.082, 0.018, { roof: roof(92), door: doorB, dx: 0.3, cols: 3 });
  T.house(0.575, 0.095, 0.095, 0.095, 0.018, { roof: roof(74), rows: 2, cols: 2, shut: shutB });
  T.cypress(0.712, 0.082, 0.12, leaf, 0.022);
  T.house(0.735, 0.062, 0.115, 0.088, 0.018, { roof: roof(86), door, dx: 0.25, cols: 2 });
  T.tree(0.905, 0.055, 0.034, leaf2, 0.02);
  gnd(0.46, -0.11, 0.8, 0.165, 0.022, 0.012);
  T.house(-0.012, 0.0, 0.125, 0.086, 0.032, { roof: roof(94), door: doorB, dx: 0.68, cols: 2, shut: shutY });
  T.house(0.16, 0.0, 0.13, 0.092, 0.032, { roof: roof(96), door, dx: 0.22, cols: 3 });
  // the bridge
  if (T) {
    T.q([0.325, 0.07, 0.625, 0.07, 0.625, 0, 0.325, 0], { z: 0.032, h: 0.016, pat: 2, k: 0.034 });
    T.q([0.322, 0.078, 0.628, 0.078, 0.628, 0.067, 0.322, 0.067], { z: 0.034, h: 0.022, bevel: 0.003 });
    for (let i = 0; i < 4; i++) {
      const x = 0.362 + i * 0.0745;
      if (x > w) break;
      p.ring(T.X(x), T.Y(0.028), 0.0275 * s, 0.003 * s, { z: 0.045 * s, h: 0.004 * s });
      p.arch(T.X(x), T.Y(0.028), 0.0245 * s, 0.04 * s, { z: 0.048 * s, h: -0.03 * s, bevel: 0.004 * s });
    }
  }
  if (!tall) (T.lamp(0.34, 0.078, 0.04), T.lamp(0.612, 0.078, 0.04));
  T.steps(0.627, 0, 0.03, 8, 0.054, { lean: -0.0006 });
  T.house(0.655, 0.0, 0.115, 0.082, 0.032, { roof: roof(84), cols: 2, door: doorB, dx: 0.5, shut: 0 });
  T.tree(0.838, 0.0, 0.036, leaf2, 0.036);
  T.balcony(0.241, 0.143, 0.084, 0.04);
  T.balcony(0.581, 0.143, 0.084, 0.04);
  for (const [x, y, z] of [
    [0.052, 0, 0.056],
    [0.094, 0, 0.056],
    [0.2065, 0, 0.056],
    [0.69, 0, 0.056],
    [0.736, 0, 0.056],
  ])
    T.pot(x, y, z, 1.05);
  if (T.X(0.9) < A) {
    T.steps(0.878, 0, 0.088, 5, 0.056, { thin: 0.0055, rise: 0.0092 });
    T.pot(0.872, 0, 0.052, 1.2);
    T.pot(0.974, 0, 0.052, 1.2);
  }
  p.perch = [
    [0.106, 0.213, 0.03],
    [0.372, 0.323, 0.03],
    [0.47, 0.209, 0.042],
    [0.638, 0.237, 0.042],
    [0.848, 0.252, 0.03],
    [0.7, 0.122, 0.056],
    [0.216, 0.139, 0.056],
  ]
    .filter((a) => T.X(a[0]) < A * 0.97)
    .map(([x, y, z]) => [T.X(x), T.Y(y), z * s]);
  p.hop = 0.0074 * s;
  // someone's washing, and someone's cat
  {
    const a = [0.862, 0.092],
      b = [0.985, 0.098],
      f = (t) => mix(a[1], b[1], t) - 0.052 * t * (1 - t),
      pt = (t) => [T.X(mix(a[0], b[0], t)), T.Y(f(t))];
    if (b[0] < w) {
      p.wash = [T.X(a[0]) + 0.006 * s, T.Y(0.09), (b[0] - a[0] - 0.012) * s, 0.062 * s];
      p.rod(T.X(b[0]), T.Y(0), T.X(b[0]), T.Y(0.106), 0.003 * s, { z: 0.034 * s, h: 0.01 * s });
      for (let i = 0; i < 8; i++) {
        const [x0, y0] = pt(i / 8),
          [x1, y1] = pt((i + 1) / 8);
        p.rod(x0, y0, x1, y1, 0.0011 * s, { z: 0.04 * s, h: 0.005 * s });
      }
      [
        [0.22, 'red', 0.018, 0.034],
        [0.42, 'yellow', 0.021, 0.024],
        [0.6, 'blue', 0.015, 0.038],
        [0.8, 'red', 0.021, 0.026],
      ].forEach(([t, k, a, b]) => {
        const [x, y] = pt(t);
        p.quad(
          [
            x - a * s * 0.46,
            y - 0.001,
            x + a * s * 0.46,
            y + 0.001,
            x + a * s * 0.54,
            y + b * s,
            x - a * s * 0.54,
            y + b * s,
          ],
          {
            z: 0.038 * s,
            h: 0.007 * s,
            bevel: 0.003 * s,
            id: coat(p, 'washing', 16, parts(k, 15), [0, 0, 0]),
          },
        );
      });
    }
    const cx = 0.478,
      cy = 0.079,
      e = 1.3;
    p.tail = [T.X(cx - 0.047), T.Y(cy + 0.052), 0.026 * s, 0.042 * s];
    const id = coat(p, 'cat', 40, parts('orange', 38), [0, 0, 0]),
      c = (x, y, rx, ry, h) =>
        p.dome(T.X(cx + x * e), T.Y(cy + y * e), rx * e * s, ry * e * s, {
          z: 0.046 * s,
          h: h * s,
          id,
          hand: 0,
        }),
      ear = (k) =>
        T.q(
          [
            [0.0062, 0.044],
            [0.0062, 0.044],
            [0.0102, 0.027],
            [-0.0006, 0.031],
          ].flatMap(([a, b]) => [cx + (0.012 + k * a) * e, cy + b * e]),
          { z: 0.05, h: 0.012, bevel: 0.0022, id, hand: 0 },
        );
    p.rod(T.X(cx - 0.013), T.Y(cy + 0.005), T.X(cx - 0.033), T.Y(cy + 0.012), 0.003 * s, {
      z: 0.046 * s,
      h: 0.007 * s,
      id,
      hand: 0,
    });
    p.rod(T.X(cx - 0.033), T.Y(cy + 0.012), T.X(cx - 0.03), T.Y(cy + 0.034), 0.003 * s, {
      z: 0.046 * s,
      h: 0.007 * s,
      r1: 0.0022 * s,
      id,
      hand: 0,
    });
    c(0, 0.01, 0.0155, 0.0125, 0.014);
    ear(-1);
    ear(1);
    c(0.012, 0.0245, 0.0098, 0.0088, 0.018);
    for (const k of [-1, 1])
      p.dome(T.X(cx + (0.0135 + k * 0.0036) * e), T.Y(cy + 0.0258 * e), 0.0017 * s, 0.0021 * s, {
        z: 0.063 * s,
        h: -0.006 * s,
        id,
        hand: 0,
      });
    p.dome(T.X(cx + 0.0135 * e), T.Y(cy + 0.0222 * e), 0.0015 * s, 0.001 * s, {
      z: 0.066 * s,
      h: 0.003 * s,
      id,
      hand: 0,
    });
  }
  // the still life on the sill, and the bare wall under it
  p.box(-0.2, sill + 0.01, A + 0.4, 1, { z: 0, h: 0.0005, bevel: 0.01, hand: 2 });
  p.hold;
  if (!tall) {
    const bx = A * 0.885,
      by = sill;
    const jug = coat(p, 'jug', 110, [0, 0, 110], [0, 0, 0]),
      ap = (n) => coat(p, 'apple', n, [n, 0, 0], [0, 0, 0]),
      lem = coat(p, 'lemon', 120, [0, 120, 0], [0, 0, 0]);
    const jx = A * 0.765;
    p.ring(jx + 0.052, by - 0.108, 0.026, 0.0075, { z: 0.02, h: 0.01 });
    p.dome(jx, by - 0.062, 0.054, 0.064, { z: 0.02, h: 0.052, id: jug, hand: 0 });
    p.quad([jx - 0.026, by - 0.168, jx + 0.026, by - 0.168, jx + 0.03, by - 0.1, jx - 0.03, by - 0.1], {
      z: 0.03,
      h: 0.034,
      bevel: 0.026,
      id: jug,
      hand: 0,
    });
    p.dome(jx, by - 0.168, 0.03, 0.0085, { z: 0.05, h: 0.016 });
    p.dome(jx, by - 0.1685, 0.023, 0.005, { z: 0.066, h: -0.014 });
    p.box(jx - 0.03, by - 0.01, 0.06, 0.01, { z: 0.03, h: 0.03, bevel: 0.008 });
    apple(p, bx - 0.05, by - 0.098, 0.039, ap(82), -0.6, 0.03);
    apple(p, bx + 0.046, by - 0.104, 0.041, ap(86), 0.5, 0.03);
    apple(p, bx - 0.004, by - 0.132, 0.04, ap(84), 0.2, 0.04);
    p.quad([bx - 0.112, by - 0.078, bx + 0.112, by - 0.078, bx + 0.052, by - 0.006, bx - 0.052, by - 0.006], {
      z: 0.04,
      h: 0.046,
      bevel: 0.052,
    });
    p.rod(bx - 0.11, by - 0.078, bx + 0.11, by - 0.078, 0.0075, { z: 0.058, h: 0.02 });
    p.box(bx - 0.046, by - 0.012, 0.092, 0.012, { z: 0.04, h: 0.03, bevel: 0.006 });
    p.dome(bx + 0.118, by - 0.024, 0.034, 0.0245, { rot: 0.18, z: 0.034, h: 0.03, id: lem, hand: 0 });
    p.dome(bx + 0.15, by - 0.029, 0.008, 0.006, { z: 0.036, h: 0.012, id: lem, hand: 0 });
  } else {
    const jx = A - 0.092,
      by = 0.832,
      jug = coat(p, 'jug', 110, [0, 0, 110], [0, 0, 0]);
    p.ring(jx + 0.034, by - 0.064, 0.017, 0.005, { z: 0.01, h: 0.008 });
    p.dome(jx, by - 0.036, 0.033, 0.038, { z: 0.01, h: 0.032, id: jug, hand: 0 });
    p.quad([jx - 0.016, by - 0.1, jx + 0.016, by - 0.1, jx + 0.019, by - 0.058, jx - 0.019, by - 0.058], {
      z: 0.016,
      h: 0.022,
      bevel: 0.016,
      id: jug,
      hand: 0,
    });
    p.dome(jx, by - 0.1, 0.0185, 0.0054, { z: 0.028, h: 0.011 });
    p.dome(jx, by - 0.1003, 0.0142, 0.0033, { z: 0.039, h: -0.009 });
    p.box(jx - 0.046, by, 0.108, 0.011, { z: 0, h: 0.036, bevel: 0.004 });
    p.box(jx - 0.03, by + 0.011, 0.076, 0.008, { z: 0, h: 0.022, bevel: 0.004 });
    const r = 0.0235,
      ap = (n) => coat(p, 'apple', n, [n, 0, 0], [0, 0, 0]),
      lem = coat(p, 'lemon', 90, [0, 90, 0], [0, 0, 0]);
    apple(p, A * 0.755, sill - r * 0.8, r, ap(80), -0.4, 0.044);
    apple(p, A * 0.86, sill - r * 0.8, r, ap(80), 0.4, 0.044);
    p.dome(A * 0.955, sill - r * 0.6, r * 0.92, r * 0.66, {
      rot: -0.15,
      z: 0.044,
      h: r * 0.7,
      id: lem,
      hand: 0,
    });
  }
  // the sill, its gutter, and a spout over every letter
  p.box(-0.2, sill, A + 0.4, 0.034, { z: 0.034, h: 0.026, bevel: 0.007 });
  p.rod(-0.2, sill + 0.013, A + 0.2, sill + 0.013, 0.0082, { z: 0.058, h: -0.018 });
  p.box(-0.2, sill + 0.034, A + 0.4, 0.012, { z: 0.012, h: 0.022, bevel: 0.01 });
  const cols = ['red', 'orange', 'yellow', 'green', 'blue', 'violet', 'blue', 'green', 'yellow', 'red'],
    n = tall ? 178 : 184;
  let c = 0;
  const hold = (ch) => {
    const k = cols[c++ % 10];
    return bowl(p, ch, n, [0, 0, 0], parts(k, n * 0.97), { letter: 1 });
  };
  const g1 = { y: sill + 0.013, x0: 0, x1: A };
  p.gutters.push(g1);
  const L1 = tall
    ? [
        ...p.letters('PRANAV', 0.028, A - 0.028, 0.567, 0.685, { hold, pen: 0.15, gap: 0.62 }),
        ...p.letters('GARG', 0.028, A - 0.028, 0.716, 0.834, {
          hold,
          pen: 0.15,
          gap: 0.62,
          align: -1,
          like: p.lines.at(-1)?.sx,
        }),
      ]
    : p.letters('PRANAV GARG', 0.06, A - 0.06, 0.62, 0.856, { hold, pen: 0.15, gap: 0.44 });
  p.after = () => {};
  for (const l of L1)
    if (!tall || l.c) {
      const x = l.x;
      if (!tall) {
        p.box(x - 0.0085, sill + 0.011, 0.017, 0.036, { z: 0.06, h: -0.016, bevel: 0.005 });
        p.quad(
          [x - 0.01, sill + 0.044, x + 0.01, sill + 0.044, x + 0.006, sill + 0.06, x - 0.006, sill + 0.06],
          { z: 0.022, h: 0.016, bevel: 0.006 },
        );
      }
    }
  // what is left runs off below
  feet(p, H - 0.055);
  return p;
}

// the gutter: a lip of plaster with a groove along it. mouths: where it lets go
const gutter = (p, y, { x0 = 0, x1 = p.A, mouths = [], outs, deep = 1 } = {}) => {
  p.box(x0 ? x0 : -0.2, y - 0.011, (x1 >= p.A ? p.A + 0.2 : x1) - (x0 || -0.2), 0.024, {
    z: 0.004,
    h: 0.03,
    bevel: 0.009,
  });
  p.rod(x0 ? x0 + 0.01 : -0.2, y, x1 >= p.A ? p.A + 0.2 : x1 - 0.01, y, 0.0072, { z: 0.034, h: -0.016 });
  for (const x of mouths) {
    p.box(x - 0.0085, y, 0.017, 0.016, { z: 0.036, h: -0.014, bevel: 0.005 });
    p.quad([x - 0.01, y + 0.012, x + 0.01, y + 0.012, x + 0.006, y + 0.028, x - 0.006, y + 0.028], {
      z: 0.01,
      h: 0.016,
      bevel: 0.006,
    });
  }
  p.gutters.push({ y, x0, x1, outs: outs || (mouths.length ? mouths : undefined) });
};
const plain = (p, y = 0) =>
  p.box(-0.2, y - 0.2, p.A + 0.4, p.H + 0.4, { z: 0, h: 0.0005, bevel: 0.01, hand: 2 });
const feet = (p, y, deep) => {
  p.box(-0.2, y, p.A + 0.4, 0.016, { z: 0, h: 0.026, bevel: 0.007 });
  p.rod(-0.2, y + 0.008, p.A + 0.2, y + 0.008, 0.0062, { z: 0.026, h: -0.012 });
  p.gutters.push({ y: y + 0.008, x0: 0, x1: p.A, outs: [0.18, 0.5, 0.82].map((f) => f * p.A) });
};
// words cut into the wall, one line each, and what each letter wants
const words = (p, rows, wish, cap, o = {}) => {
  let i = 0;
  return rows.map(([s, x0, x1, y0, y1, q]) =>
    p.letters(s, x0, x1, y0, y1, {
      pen: 0.15,
      gap: 0.44,
      hold: (ch) => {
        const w = wish(i++, ch);
        return bowl(
          p,
          ch,
          cap,
          [0, 0, 0],
          w.map((v) => v * cap * 0.975),
          { letter: 1, ...o },
        );
      },
      ...q,
    }),
  );
};

/* the studio: its mark, its bird, and a cat who could be more */
function fizz(p, x, y, s, blue, orange, eye) {
  const Y = (v) => y - v * s;
  for (const k of [-1, 1])
    p.dome(x + k * 0.15 * s, Y(0.035), 0.13 * s, 0.05 * s, { z: 0.03, h: 0.06 * s, id: orange, hand: 0 });
  for (const k of [-1, 1])
    p.dome(x + k * 0.345 * s, Y(0.52), 0.085 * s, 0.26 * s, {
      rot: k * 0.32,
      z: 0.024,
      h: 0.08 * s,
      id: blue,
      hand: 0,
    });
  p.dome(x, Y(0.45), 0.36 * s, 0.44 * s, { z: 0.03, h: 0.2 * s, id: blue, hand: 0 });
  p.dome(x, Y(0.98), 0.275 * s, 0.255 * s, { z: 0.034, h: 0.19 * s, id: blue, hand: 0 });
  p.dome(x, Y(0.38), 0.245 * s, 0.335 * s, { z: 0.03 + 0.13 * s, h: 0.1 * s, hand: 0 });
  for (const k of [-1, 1]) {
    p.dome(x + k * 0.095 * s, Y(1.0), 0.105 * s, 0.125 * s, { z: 0.034 + 0.11 * s, h: 0.09 * s, hand: 0 });
    p.dome(x + k * 0.07 * s, Y(0.995), 0.04 * s, 0.052 * s, {
      z: 0.034 + 0.185 * s,
      h: 0.03 * s,
      id: eye,
      hand: 0,
    });
  }
  p.quad([x - 0.085 * s, Y(0.945), x + 0.085 * s, Y(0.945), x + 0.005 * s, Y(0.8), x - 0.005 * s, Y(0.8)], {
    z: 0.034 + 0.15 * s,
    h: 0.08 * s,
    bevel: 0.05 * s,
    id: orange,
    hand: 0,
  });
}
function mark(p, cx, cy, R, disc, bomb, seed) {
  p.dome(cx, cy, R, R, { z: 0, h: 0.03, bevel: 0.016, flat: 1, hand: 0 });
  p.dome(cx, cy, R * 0.845, R * 0.845, { z: 0.03, h: -0.024, bevel: 0.008, flat: 1, hand: 0 });
  p.dome(cx, cy, R * 0.825, R * 0.825, { z: 0.006, h: 0.0005, bevel: 0.008, flat: 1, id: disc, hand: 0 });
  const bx = cx - 0.115 * R,
    by = cy + 0.125 * R,
    r = 0.565 * R,
    u = [0.53, -0.85],
    v = [0.85, 0.53],
    at = (a, b) => [bx + u[0] * a * R + v[0] * b * R, by + u[1] * a * R + v[1] * b * R],
    q = (a0, a1, w0, w1) => [...at(a1, -w1), ...at(a1, w1), ...at(a0, w0), ...at(a0, -w0)];
  p.quad(q(0.45, 0.8, 0.2, 0.165), { z: 0.02, h: 0.036, bevel: (0.03 * R) / 0.23, id: bomb, hand: 0 });
  p.dome(bx, by, r, r, { z: 0.008, h: r * 0.42, id: bomb, hand: 0 });
  const [fx, fy] = [cx + 0.47 * R, cy - 0.52 * R],
    [a, b] = at(0.78, 0);
  p.rod(a, b, fx, fy, 0.028 * R, { z: 0.05, h: 0.02, pat: 6, k: (0.02 * R) / 0.23 });
  // the crack
  const K = [
    [0.4, -0.31],
    [0.21, -0.2],
    [0.1, -0.24],
    [0.02, -0.13],
  ];
  for (let i = 0; i < 3; i++) {
    const [x0, y0] = K[i],
      [x1, y1] = K[i + 1];
    p.rod(
      cx + x0 * R,
      cy + y0 * R + 0.03 * R,
      cx + x1 * R,
      cy + y1 * R + 0.03 * R,
      [0.036, 0.028, 0.022][i] * R,
      { r1: [0.028, 0.022, 0.006][i] * R, z: 0.008 + r * 0.36, h: 0.016, hand: 0 },
    );
  }
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * 6.2832 + Math.PI / 6;
    p.rod(fx, fy, fx + Math.cos(g) * 0.245 * R, fy + Math.sin(g) * 0.245 * R, 0.062 * R, {
      z: 0.078,
      h: 0.024,
      hand: 0,
    });
  }
  p.dome(fx, fy, 0.058 * R, 0.058 * R, { z: 0.1, h: 0.01, id: seed, hand: 0 });
}
function studio(A, H, tall, w) {
  const p = new Place(A, H),
    one = w.studio?.line?.[0]?.replace(/[.!]+$/, '').toUpperCase() || 'GAMES',
    rows = one.split(' '),
    o = parts('orange', 1);
  plain(p);
  const n = one.replace(/ /g, '').length,
    k = rows[0].length,
    wish = (i) => (i < k ? [1, 0, 0] : [0, 0, 1]),
    cap = Math.round((5.6 * 118) / Math.max(k, n - k, 4));
  gutter(p, tall ? 0.026 : 0.04);
  if (tall) words(p, [[one, 0.03, A - 0.03, 0.056, 0.128]], wish, cap);
  else words(p, [[one, 0.05 * A, A * 0.95, 0.088, 0.272]], wish, cap);
  const disc = bowl(p, 'disc', 420, [0, 0, 0], parts('orange', 400), { round: 0.05, lit: [0, 0, 0] }),
    bomb = coat(p, 'bomb', 270, [0, 0, 0], [85, 85, 85], { lit: [0, 0, 0] }),
    seed = coat(p, 'spark', 14, [0, 0, 0], parts('orange', 12), { lit: [0, 0, 0] }),
    blue = coat(p, 'bird', 210, [0, 0, 0], [0, 0, 200]),
    eye = coat(p, 'eye', 12, [0, 0, 0], [4, 4, 4]),
    bill = coat(p, 'bill', 46, [0, 0, 0], [0, 0, 0], { lit: parts('orange', 44) });
  const R = tall ? Math.min(0.094, A * 0.21) : Math.min(0.232, A * 0.175),
    cx = tall ? 0.034 + R : A * 0.055 + R,
    cy = tall ? 0.178 + R : 0.625;
  gutter(p, tall ? 0.156 : 0.318, { outs: [cx] });
  mark(p, cx, cy, R, disc, bomb, seed);
  const y = tall ? cy + R + 0.022 : 0.372,
    x0 = tall ? 0.03 : A * 0.055 + 2 * R + A * 0.045,
    x1 = tall ? A - 0.03 : A - 0.05 * A - 0.15,
    t = Math.min((x1 - x0) / 5 - 0.012, tall ? 0.1 : 0.165),
    h = Math.min(t * (tall ? 0.96 : 1.12), 0.18),
    gx = tall ? (x1 - x0 - t * 5) / 4 : 0.014,
    X = (i) => x0 + i * (t + gx),
    s = tall ? R * 1.52 : 0.165;
  const ledge = y + h + 0.016;
  [...'CATER'].forEach((c, i) => {
    p.box(X(i), y, t, h, { z: 0, h: 0.034, bevel: 0.01 });
    p.letters(c, X(i) + t * 0.14, X(i) + t * 0.86, y + h * 0.15, y + h * 0.85, {
      z: 0.034,
      h: -0.03,
      pen: 0.17,
      hold: () =>
        i < 3
          ? bowl(p, c, 230, [0, 0, 0], [0, 225, 0], { letter: 1 })
          : bowl(p, c, 170, [0, 0, 0], [0, 0, 0], { letter: 1, lit: parts('orange', 165) }),
    });
  });
  gutter(p, ledge, tall ? {} : { x0: x0 - 0.03 });
  if (tall)
    (p.box(cx + R + 0.03, y - 0.02, A, 0.012, { z: 0, h: 0.04, bevel: 0.004 }),
      fizz(p, cx + R + (A - cx - R) * 0.54, y - 0.016, s, blue, bill, eye));
  else fizz(p, A - 0.05 * A - 0.055, ledge - 0.01, s, blue, bill, eye);
  feet(p, H - 0.055);
  return p;
}

/* the day job: a cloud with everything mixed up in it, and letters that sort it out */
function job(A, H, tall, w) {
  const p = new Place(A, H),
    N = (w.project || 'SEARCH').toUpperCase();
  plain(p);
  const cap = Math.round(2150 / N.length),
    wish = () => [1 / 3, 1 / 3, 1 / 3],
    c = coat(p, 'cloud', 960, [0, 0, 0], [290, 290, 290], { rain: 1, black: 1, tide: 1, spare: [1, 1, 1] });
  const cx = A * 0.5,
    cy = tall ? 0.185 : 0.235,
    s = tall ? A * 0.21 : 0.165;
  p.cloud(cx, cy, s, { z: -0.004, h: s * 0.36, id: c, hand: 0 });
  // a comb hangs beside it, because that is the trick
  const kx = A * 0.95 - 0.2,
    ky = 0.105,
    kw = 0.245,
    kh = 0.165;
  if (!tall) {
    p.box(kx, ky, kw * 0.82, 0.04, { z: 0, h: 0.026, bevel: 0.012 });
    for (let i = 0; i < 13; i++)
      p.rod(
        kx + 0.008 + (i * (kw * 0.82 - 0.016)) / 12,
        ky + 0.034,
        kx + 0.008 + (i * (kw * 0.82 - 0.016)) / 12,
        ky + kh,
        0.0058,
        { r1: 0.0026, z: 0, h: 0.024 },
      );
    p.ring(kx + kw * 0.41, ky - 0.012, 0.012, 0.003, { z: 0, h: 0.012 });
    p.dome(kx + kw * 0.41, ky - 0.024, 0.006, 0.006, { z: 0, h: 0.02 });
  }
  if (tall) {
    const a = N.length > 7 ? Math.floor(N.length * 0.4) : N.length,
      two = N.length > 7;
    words(
      p,
      two
        ? [
            [N.slice(0, a), 0.03, A - 0.03, 0.335, 0.475],
            [N.slice(a), 0.03, A - 0.03, 0.51, 0.65],
          ]
        : [[N, 0.03, A - 0.03, 0.35, 0.55]],
      wish,
      cap,
      { comb: 1 },
    );
  } else words(p, [[N, 0.05 * A, A * 0.95, 0.48, 0.745]], wish, cap, { comb: 1 });
  feet(p, H - 0.055);
  return p;
}

/* talks: what is said in one spills into the next */
function talks(A, H, tall, w, el) {
  const p = new Place(A, H);
  plain(p);
  const V = parts('violet', 1),
    Gr = parts('green', 1),
    O = parts('orange', 1),
    W = 'TALKS',
    wish = (i) => [V, Gr, O, V, Gr][i % 5];
  gutter(p, 0.04);
  words(
    p,
    [tall ? [W, 0.03, A - 0.115, 0.075, 0.2] : [W, 0.05 * A, A * 0.7, 0.095, 0.345, { align: -1 }]],
    wish,
    238,
  );
  // the microphone
  const mx = tall ? A - 0.05 : A * 0.845,
    my = tall ? 0.11 : 0.16,
    r = tall ? 0.036 : 0.072,
    m = coat(
      p,
      'mic',
      420,
      [0, 0, 0],
      O.map((v) => v * 400),
    );
  p.quad(
    [
      mx - r * 0.52,
      my + r * 0.8,
      mx + r * 0.52,
      my + r * 0.8,
      mx + r * 0.3,
      my + r * 3.0,
      mx - r * 0.3,
      my + r * 3.0,
    ],
    { z: 0, h: r * 0.5, bevel: r * 0.3 },
  );
  p.dome(mx, my, r, r * 1.02, { z: 0.01, h: r * 0.85, id: m, hand: 0, pat: 0 });
  p.box(mx - r * 0.8, my + r * 0.74, r * 1.6, r * 0.26, { z: 0.01, h: r * 0.75, bevel: r * 0.1 });
  p.box(mx - r * 0.16, my + r * 1.35, r * 0.32, r * 0.42, { z: r * 0.48, h: r * 0.1, bevel: r * 0.05 });
  const B = tall
      ? [
          [A * 0.33, 0.285],
          [A * 0.64, 0.375],
          [A * 0.34, 0.465],
        ]
      : [0, 1, 2].map((i) => [A * (0.05 + 0.148 + i * 0.305), 0.52 + i * 0.042]),
    rx = tall ? A * 0.29 : A * 0.138,
    ry = tall ? 0.036 : 0.082,
    cols = [Gr, O, V];
  let last = null;
  let px = mx,
    py = my + r * 3;
  const line = [
    [mx, my + r * 3],
    [mx + (tall ? 0.015 : 0.03), my + r * 3.6],
    [mx - (tall ? 0.02 : 0.02), tall ? 0.235 : 0.415],
    [A * 0.5, tall ? 0.232 : 0.418],
    [A * 0.2, tall ? 0.236 : 0.412],
    [-0.1, tall ? 0.23 : 0.42],
  ];
  for (const [x, y] of line.slice(1)) {
    p.rod(px, py, x, y, tall ? 0.0038 : 0.0052, { z: 0, h: 0.012, pat: 6, k: 0.012 });
    px = x;
    py = y;
  }
  B.forEach(([x, y], i) => {
    const id = bowl(
        p,
        'bubble',
        460,
        [0, 0, 0],
        cols[i].map((v) => v * 445),
        { round: 0.045, after: last, spout: [x + rx * (tall ? (i ? -0.8 : 0.8) : 0.92), y - ry * 0.2] },
      ),
      t = tall ? (i === 1 ? 0.55 : -0.55) : -0.62;
    p.dome(x, y, rx * 1.055, ry + rx * 0.055, { z: 0, h: 0.026, bevel: 0.012, flat: 1 });
    p.quad(
      [
        x + rx * t - 0.03,
        y + ry * 0.62,
        x + rx * t + 0.036,
        y + ry * 0.74,
        x + rx * t - 0.03,
        y + ry * 1.75,
        x + rx * t - 0.036,
        y + ry * 1.75,
      ],
      { z: 0, h: 0.026, bevel: 0.01 },
    );
    p.dome(x, y, rx, ry, { z: 0.026, h: -0.036, bevel: 0.012, flat: 1, id });
    last = id;
  });
  feet(p, H - 0.055);
  return p;
}

/* writing: three colours make black, and a line is drawn under everything */
function writing(A, H, tall, w, el) {
  const p = new Place(A, H);
  plain(p);
  const W = 'WRITING';
  gutter(p, 0.04);
  words(
    p,
    [tall ? [W, 0.03, A - 0.03, 0.075, 0.205] : [W, 0.05 * A, A * 0.95, 0.09, 0.335]],
    () => [1 / 3, 1 / 3, 1 / 3],
    288,
    { black: 1 },
  );
  const ly = tall ? 0.268 : 0.432;
  const pencil = (x0, x1, y, r, id, id2) => {
    const L = x1 - x0;
    p.quad([x0, y - r, x1 - r * 3.4, y - r, x1 - r * 3.4, y + r, x0, y + r], {
      z: 0.012,
      h: r * 1.3,
      bevel: r * 0.9,
      id,
      hand: 0,
    });
    p.box(x0 + L * 0.0, y - r * 1.04, r * 1.6, r * 2.08, { z: 0.012, h: r * 1.45, bevel: r * 0.8, hand: 0 });
    p.quad([x1 - r * 3.4, y - r, x1, y - r * 0.12, x1, y + r * 0.12, x1 - r * 3.4, y + r], {
      z: 0.012,
      h: r * 1.2,
      bevel: r * 0.8,
      hand: 0,
    });
    p.dome(x1 - r * 0.3, y, r * 0.55, r * 0.22, { z: 0.012 + r * 0.6, h: r * 0.5, id: id2, hand: 0 });
  };
  const yl = coat(p, 'pencil', 300, [0, 0, 0], [0, 290, 0], { run: 1 }),
    rd = coat(p, 'pencil', 330, [0, 0, 0], [320, 0, 0], { run: 1 }),
    tip = coat(p, 'lead', 9, [0, 0, 0], [3, 3, 3]);
  gutter(p, ly);
  const r = tall ? 0.0125 : 0.0165;
  pencil(tall ? 0.04 : A * 0.06, tall ? A * 0.6 : A * 0.42, ly - 0.011 - r * 0.8, r, yl, tip);
  pencil(tall ? A * 0.66 : A * 0.5, tall ? A * 0.96 : A * 0.74, ly - 0.011 - r * 0.8, r, rd, 0);
  // the bottle, and a feather in it
  const R = tall ? 0.074 : 0.118,
    bx = tall ? A * 0.62 : A * 0.95 - R - 0.01,
    by = tall ? 0.485 : ly + 0.47,
    ink = bowl(p, 'ink', 270, [0, 0, 0], [0, 0, 255], { round: R * 0.5 });
  const up = tall ? 0.145 : 0.34;
  p.rod(bx, by - R * 1.2, bx - R * 0.95, by - R * 1.2 - up * 0.8, R * 0.035, {
    z: 0.03,
    h: 0.014,
    r1: R * 0.02,
  });
  for (let i = 0; i < 26; i++)
    for (const k of [-1, 1]) {
      const f = 0.22 + (i / 26) * 0.76,
        x = bx - R * 0.95 * f,
        y = by - R * 1.2 - up * 0.8 * f,
        l = R * 0.46 * Math.sin(Math.min(1, (1 - f) * 2.6 + 0.12) * 1.5708) * Math.min(1, (f - 0.15) * 4);
      p.rod(x, y, x + k * l * 0.8 - R * 0.06, y - l * (0.8 + 0.3 * (k > 0)), R * 0.05, {
        r1: R * 0.018,
        z: 0.026,
        h: 0.016,
      });
    }
  p.box(bx - R, by - R * 1.35, R * 2, R * 1.35, { z: 0, h: 0.04, bevel: R * 0.22 });
  p.box(bx - R * 0.46, by - R * 1.66, R * 0.92, R * 0.36, { z: 0, h: 0.036, bevel: R * 0.1 });
  p.box(bx - R * 0.58, by - R * 1.78, R * 1.16, R * 0.17, { z: 0, h: 0.044, bevel: R * 0.07 });
  p.box(bx - R * 0.84, by - R * 1.19, R * 1.68, R * 1.03, {
    z: 0.04,
    h: -0.034,
    bevel: R * 0.1,
    id: ink,
    flat: R * 0.22,
  });
  p.box(bx - R * 1.25, by, R * 2.5, 0.012, { z: 0, h: 0.034, bevel: 0.006 });
  // a line under each thing written
  const G = el.rules || [];
  const each = Math.max(6, Math.round(66 / Math.max(1, G.length)));
  for (const [x0, x1, y] of G) {
    p.rod(x0, y, x1, y, 0.0052, { z: 0.004, h: -0.006 });
    p.rod(x0 + 0.002, y, x1 - 0.002, y, 0.0036, {
      z: -0.001,
      h: 0.002,
      id: coat(p, 'line', each, [0, 0, 0], [0, 0, each * 0.97], { run: 1 }),
      hand: 0,
    });
  }
  feet(p, H - 0.055);
  return p;
}

/* the end: all of it, counted */
function end(A, H, tall, w) {
  const p = new Place(A, H);
  plain(p);
  const c7 = ['red', 'violet', 'blue', 'green', 'yellow', 'orange', 'red', 'violet'],
    cap = 372,
    wish = (i) => parts(c7[i % 8], 1);
  gutter(p, 0.04);
  words(
    p,
    tall
      ? [
          ['SAY', 0.03, A * 0.7, 0.072, 0.16, { align: -1 }],
          ['HELLO', 0.03, A - 0.03, 0.184, 0.272],
        ]
      : [['SAY HELLO', 0.05 * A, A * 0.95, 0.088, 0.285]],
    wish,
    cap,
    { lit: [0, 0, 0] },
  );
  const gy = tall ? 0.306 : 0.335,
    jars = tall ? [0.18, 0.5, 0.82].map((f) => f * A) : [0.47, 0.665, 0.86].map((f) => f * A),
    jw = tall ? A * 0.135 : Math.min(0.115, A * 0.082),
    y0 = tall ? 0.365 : 0.425,
    y1 = tall ? 0.64 : 0.905;
  gutter(p, gy, { mouths: jars });
  jars.forEach((x, i) => {
    const m = [0, 0, 0];
    m[i] = EACH;
    const id = bowl(p, 'jar', EACH * 1.12, [0, 0, 0], [0, 0, 0], { round: jw * 0.8, lit: m }),
      h = y1 - y0;
    if (!tall) {
      p.ring(x + jw * 1.02, y0 + h * 0.42, h * 0.17, 0.016, { z: 0, h: 0.03 });
    }
    p.box(x - jw, y0 + 0.012, jw * 2, h - 0.012, { z: 0, h: 0.046, bevel: jw * 0.3, flat: jw * 0.1 });
    p.rod(x - jw * 0.98, y0 + 0.014, x + jw * 0.98, y0 + 0.014, 0.0125, { z: 0.026, h: 0.03 });
    p.rod(x - jw * 0.9, y1 - 0.01, x + jw * 0.9, y1 - 0.01, 0.011, { z: 0.026, h: 0.026 });
    p.box(x - jw * 0.84, y0 + 0.012 + h * 0.09, jw * 1.68, h * 0.85, {
      z: 0.046,
      h: -0.04,
      bevel: jw * 0.22,
      id,
      flat: jw * 0.26,
    });
    return id;
  });
  // the marks up the side of each, put exactly where 100 ml more brings the level; the long one is a litre
  const ids = jars.map(
    (x, i) =>
      p.holds.findIndex(
        (h, n) => h.name === 'jar' && p.holds.slice(0, n).filter((q) => q.name === 'jar').length === i,
      ) + 1,
  );
  p.done = (get) =>
    ids.forEach((id, i) => {
      const o = get(id);
      for (let k = 1; k <= 10; k++) {
        const y = o.at((k * 100) / o.cap),
          l = k === 10 ? 0.62 : k === 5 ? 0.34 : 0.2;
        p.box(jars[i] + jw * (0.7 - l), y - 0.0018, jw * l, 0.0036, {
          z: 0.01,
          h: k === 10 ? 0.052 : 0.046,
          bevel: 0.0018,
          hand: 0,
        });
      }
    });
  p.box(tall ? -0.2 : jars[0] - jw * 1.6, y1, tall ? A + 0.4 : A, 0.018, { z: 0, h: 0.04, bevel: 0.007 });
  return p;
}

/* a short strip of the same wall, for the other pages */
function band(A, H, tall, w, el) {
  const p = new Place(A, H);
  plain(p);
  const W = el.word || '',
    k = ['red', 'orange', 'blue', 'green', 'yellow', 'violet'];
  const spare = [1, 1, 1];
  if (W) {
    const n = W.length,
      cap = Math.floor((3000 / n) * 1.02),
      hue =
        n === 4
          ? [[1, 0, 0], parts('orange', 1), [0, 1, 0], [0, 0, 1]]
          : [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ],
      h = H * 0.56,
      wd = tall ? A - 0.06 : Math.min(A * 0.9, h * 3.4);
    words(
      p,
      [[W, tall ? 0.03 : 0.05 * A, tall ? A - 0.03 : 0.05 * A + wd, H * 0.24, H * 0.24 + h, { align: -1 }]],
      (i) => hue[i % hue.length],
      cap,
    );
    p.gutters.push({ y: 0.02, x0: 0, x1: A });
  } else {
    const y = H * 0.8,
      r = Math.min(0.05, H * 0.14),
      f = (n, v) => coat(p, n, 1000, [0, 0, 0], v),
      jug = f('jug', [0, 0, 960]),
      ap = f('apples', [960, 0, 0]),
      lem = f('lemons', [0, 960, 0]);
    p.box(-0.2, y, A + 0.4, 0.02, { z: 0, h: 0.045, bevel: 0.007 });
    const jx = tall ? A * 0.22 : A - 0.05 * A - r * 9.2;
    p.ring(jx + r * 1.02, y - r * 2.1, r * 0.5, r * 0.15, { z: 0.01, h: 0.012 });
    p.dome(jx, y - r * 1.2, r * 1.05, r * 1.22, { z: 0.01, h: r, id: jug, hand: 0 });
    p.quad(
      [
        jx - r * 0.5,
        y - r * 3.2,
        jx + r * 0.5,
        y - r * 3.2,
        jx + r * 0.58,
        y - r * 1.9,
        jx - r * 0.58,
        y - r * 1.9,
      ],
      { z: 0.02, h: r * 0.65, bevel: r * 0.5, id: jug, hand: 0 },
    );
    p.dome(jx, y - r * 3.2, r * 0.58, r * 0.17, { z: 0.04, h: 0.014 });
    p.dome(jx, y - r * 3.21, r * 0.45, r * 0.1, { z: 0.054, h: -0.012 });
    const ax = tall ? A * 0.52 : A - 0.05 * A - r * 5.2;
    for (const [a, b, l] of [
      [-1, 0, -0.6],
      [1, 0.02, 0.5],
      [0, 1.5, 0.2],
    ])
      apple(p, ax + a * r, y - r * 0.9 - b * r, r, ap, l, 0.016 + (b > 1 ? 0.01 : 0));
    const lx = tall ? A * 0.82 : A - 0.05 * A - r * 1.5;
    for (const [a, b, t] of [
      [-0.55, 0.55, 0.15],
      [0.95, 0.5, -0.25],
    ]) {
      p.dome(lx + a * r, y - b * r - r * 0.05, r * 0.82, r * 0.58, {
        rot: t,
        z: 0.014,
        h: r * 0.6,
        id: lem,
        hand: 0,
      });
      p.dome(
        lx + a * r + r * 0.78 * Math.cos(t),
        y - b * r - r * 0.05 + r * 0.78 * Math.sin(t),
        r * 0.2,
        r * 0.14,
        { z: 0.016, h: r * 0.3, id: lem, hand: 0 },
      );
    }
  }
  return p;
}
export const PLACES = { town: first, studio, job, talks, writing, end, band };
