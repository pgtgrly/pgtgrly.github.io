// What is printed on the sheet: the name on one side, and small marks on both that only make sense once the paper is folded. Everything is drawn here.
export const FRONT = '#ff5a26',
  BACK = '#1a2157',
  IVORY = '#fff3df',
  GOLD = '#ffc531';

/* letters made like a folded strip of paper: straight bands with their corners turned over. [points, is it the band on top] in a box w wide and h high, y down */
export const LETTER = {
  P: (w, h, t, m = h * 0.58) => [
    [
      [0, 0],
      [t, 0],
      [t, h],
      [0, h],
    ],
    [[t, 0], [w - t, 0], [w, t], [w - t, t], [t, t], 1],
    [[w - t, 0], [w, t], [w, m - t], [w - t, m], 0],
    [[w, m - t], [w - t, m], [t, m], [t, m - t], [w - t, m - t], 1],
  ],
  R: (w, h, t, m = h * 0.55) => [
    [[w * 0.36, m - 1e-3], [w * 0.36 + t * 1.12, m - 1e-3], [w, h], [w - t * 1.12, h], 1],
    ...LETTER.P(w, h, t, m),
  ],
  A: (w, h, t, m = h * 0.6) => [
    [[0, t], [t, 0], [t, h], [0, h], 0],
    [[t, 0], [w - t, 0], [w, t], [w - t, t], [t, t], 1],
    [[w - t, 0], [w, t], [w, h], [w - t, h], 0],
    [[t, m], [w - t, m], [w - t, m + t], [t, m + t], 1],
  ],
  N: (w, h, t) => [
    [[0, 0], [t, 0], [t, h], [0, h], 0],
    [[w - t, 0], [w, 0], [w, h], [w - t, h], 0],
    [[0, 0], [t * 1.15, 0], [w, h], [w - t * 1.15, h], 1],
  ],
  V: (w, h, t, c = w / 2, s = t * 1.06) => [
    [[w - s, 0], [w, 0], [c + s * 0.5, h], [c - s * 0.5, h], 1],
    [[0, 0], [s, 0], [c + s * 0.5, h], [c - s * 0.5, h], 0],
  ],
  G: (w, h, t, m = h * 0.5) => [
    [[t, 0], [w - t, 0], [w, t], [w, t * 1.9], [w - t, t * 1.9], [w - t, t], [t, t], 1],
    [[t, 0], [0, t], [0, h - t], [t, h], 0],
    [[0, h - t], [t, h], [w - t, h], [w, h - t], [t, h - t], 1],
    [[w, h - t], [w - t, h], [w - t, m], [w, m], 0],
    [[w * 0.5, m], [w, m], [w, m + t], [w * 0.5, m + t], 1],
  ],
};
const trace = (c, P) => {
  c.beginPath();
  P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
};
function word(c, text, x, y, w, h, t, gap) {
  const lw = (w - gap * (text.length - 1)) / text.length;
  [...text].forEach((ch, i) => {
    c.save();
    c.translate(x + i * (lw + gap), y);
    const D = LETTER[ch](lw, h, t).map((p) => [p.filter(Array.isArray), p.at(-1) === 1]);
    c.lineWidth = 0.0016;
    c.lineJoin = 'round';
    for (const [P, top] of D)
      if (!top) {
        trace(c, P);
        c.fillStyle = c.strokeStyle = '#ffe6ca';
        c.fill();
        c.stroke();
      }
    for (const [P, top] of D)
      if (top)
        for (const [Q, under] of D)
          if (!under) {
            c.save();
            trace(c, Q);
            c.clip();
            trace(c, P);
            c.shadowColor = 'rgba(176,58,16,.8)';
            c.shadowBlur = t * 0.42 * c.canvas.width;
            c.fillStyle = '#fff';
            c.fill();
            c.restore();
          } // the shade one band throws on the next
    for (const [P, top] of D)
      if (top) {
        trace(c, P);
        c.fillStyle = c.strokeStyle = '#fffdf8';
        c.fill();
        c.stroke();
      }
    c.restore();
  });
}
// the poster side. The canvas is the sheet, name the right way up
export function drawName(c, N) {
  c.clearRect(0, 0, N, N);
  c.save();
  c.scale(N, N);
  word(c, 'PRANAV', 0.055, 0.07, 0.89, 0.415, 0.0445, 0.017);
  word(c, 'GARG', 0.055, 0.515, 0.89, 0.415, 0.064, 0.024);
  c.restore();
}

/* marks, placed in the finished model and carried back to the flat sheet */
const inside = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++)
      if (
        P[i][1] > y !== P[j][1] > y &&
        x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
      )
        c = !c;
    return c;
  },
  app = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2], M[3] * p[0] + M[4] * p[1] + M[5]];
export const toSheet = (p, N) => [((p[0] + p[1]) / 2 + 0.5) * N, (0.5 - (p[1] - p[0]) / 2) * N];
// which piece of the finished model shows at a place, seen from the front (or from behind)
export function showing(m, x, y, front = true) {
  const list = m.end.map((g, i) => [i, g]);
  if (front) list.reverse();
  for (const [i, g] of list)
    if (
      inside(
        g.P.map((p) => app(g.M, p)),
        x,
        y,
      )
    )
      return i;
  return -1;
}
const faces = (m, side) =>
  m.end
    .map((g, i) => i)
    .filter((i) => {
      const M = m.end[i].M;
      return (M[0] * M[4] - M[1] * M[3]) * side > 0;
    });
function stamp(m, C, box, draw, front = true, pick, side = 0) {
  const hit = new Set(pick),
    [x0, y0, x1, y1] = box || [];
  if (!pick)
    for (let i = 0; i <= 14; i++)
      for (let j = 0; j <= 14; j++) {
        const k = showing(m, x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * j) / 14, front);
        if (k >= 0) hit.add(k);
      }
  for (const k of hit) {
    const { P, M } = m.end[k],
      D = M[0] * M[4] - M[1] * M[3];
    if (D * side < 0) continue;
    const c = C[D > 0 === front ? 0 : 1],
      N = c.canvas.width;
    c.facet = k;
    c.save();
    c.beginPath();
    P.forEach((p, i) => {
      const q = toSheet(p, N);
      i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
    });
    c.closePath();
    c.lineWidth = N * 0.004;
    c.clip();
    // model -> paper -> canvas, as one transform
    const o = [0, 0],
      inv = (q) => {
        const x = q[0] - M[2],
          y = q[1] - M[5];
        return toSheet([(M[4] * x - M[1] * y) / D, (M[0] * y - M[3] * x) / D], N);
      },
      a = inv(o),
      b = inv([1, 0]),
      d = inv([0, 1]);
    c.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
    draw(c);
    c.restore();
  }
}
const dot = (c, x, y, r, f, ry = r, a = 0) => {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, r, ry, a, 0, 7);
    c.fill();
  },
  poly = (c, P, f) => {
    c.fillStyle = f;
    trace(c, P);
    c.fill();
  },
  line = (c, P, w, f) => {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
  };
export const star = (c, x, y, r, w, f, turn = 0) => {
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI) / 3;
    line(
      c,
      [
        [x - Math.cos(a) * r, y - Math.sin(a) * r],
        [x + Math.cos(a) * r, y + Math.sin(a) * r],
      ],
      w,
      f,
    );
  }
};
// a letter tile, for the bomb and the penguin
const TILE = {
    C: [
      [0.72, 0.3],
      [0.5, 0.2],
      [0.28, 0.35],
      [0.28, 0.65],
      [0.5, 0.8],
      [0.72, 0.7],
    ],
    A: [
      [0.24, 0.8],
      [0.5, 0.2],
      [0.76, 0.8],
    ],
    T: [
      [0.24, 0.24],
      [0.76, 0.24],
    ],
    E: [
      [0.7, 0.22],
      [0.32, 0.22],
      [0.32, 0.78],
      [0.7, 0.78],
    ],
    R: [
      [0.3, 0.8],
      [0.3, 0.22],
      [0.58, 0.22],
      [0.7, 0.36],
      [0.58, 0.52],
      [0.3, 0.52],
    ],
  },
  MORE = {
    A: [
      [0.36, 0.6],
      [0.64, 0.6],
    ],
    T: [
      [0.5, 0.24],
      [0.5, 0.8],
    ],
    E: [
      [0.32, 0.5],
      [0.62, 0.5],
    ],
    R: [
      [0.5, 0.52],
      [0.72, 0.8],
    ],
  };
export function tile(c, ch, x, y, s, gold) {
  const at = (p) => [x + (p[0] - 0.5) * s, y - (p[1] - 0.5) * s],
    r = s * 0.2,
    h = s * 0.47;
  const box = (dy, f) => {
    c.fillStyle = f;
    c.beginPath();
    c.roundRect(x - h, y - h + dy, h * 2, h * 2, r);
    c.fill();
  };
  box(-s * 0.07, gold ? '#d9910f' : '#b9c4e4');
  box(0, gold ? GOLD : '#fff');
  line(c, TILE[ch].map(at), s * 0.13, BACK);
  if (MORE[ch]) line(c, MORE[ch].map(at), s * 0.13, BACK);
}

export const MARKS = {
  crane(m, C) {
    for (const f of [true, false])
      stamp(m, C, [0.62, 0.3, 0.8, 0.62], (c) => dot(c, 0.705, 0.505, 0.017, BACK), f);
  },
  fox(m, C) {
    stamp(
      m,
      C,
      [-0.5, -0.98, 0.5, -0.33],
      (c) => {
        for (const q of [-1, 1]) {
          poly(
            c,
            [
              [q * 0.5, -0.5],
              [q * 0.02, -0.98],
              [q * 0.02, -0.8],
              [q * 0.2, -0.6],
              [q * 0.37, -0.5],
            ],
            IVORY,
          );
          c.save();
          c.scale(q, 1);
          poly(
            c,
            [
              [0.1, -0.6],
              [0.19, -0.485],
              [0.31, -0.47],
              [0.24, -0.575],
            ],
            BACK,
          );
          dot(c, 0.215, -0.515, 0.013, IVORY);
          c.restore();
        }
      },
      true,
      undefined,
      1,
    );
    stamp(m, C, [-0.5, -0.45, 0.5, 0.2], (c) => {
      for (const q of [-1, 1])
        poly(
          c,
          [
            [q * 0.37, 0.06],
            [q * 0.2, -0.24],
            [q * 0.41, -0.32],
          ],
          BACK,
        );
    });
  },
  boat(m, C) {
    stamp(m, C, [-0.95, -0.28, 0.95, 0], (c) => {
      for (const x of [-0.24, 0, 0.24]) {
        dot(c, x, -0.13, 0.045, IVORY);
        dot(c, x, -0.13, 0.027, FRONT);
      }
    });
    stamp(m, C, [-0.6, 0.02, 0.7, 0.66], (c) => {
      poly(
        c,
        [
          [-0.02, 0.58],
          [-0.02, 0.4],
          [0.23, 0.4],
          [0.13, 0.58 - 0.1],
        ],
        IVORY,
      );
      for (let i = 0; i < 2; i++)
        line(
          c,
          [
            [-0.6, 0.25 - i * 0.09],
            [0.9, 0.25 - i * 0.09],
          ],
          0.03,
          IVORY,
        );
    });
  },
  frog(m, C) {
    const y = -0.2;
    stamp(m, C, [-0.3, -0.42, 0.3, -0.13], (c) => {
      for (const q of [-1, 1]) {
        dot(c, q * 0.135, y, 0.062, IVORY);
        dot(c, q * 0.135, y + 0.008, 0.034, BACK);
        dot(c, q * 0.12, y + 0.024, 0.011, IVORY);
      }
      line(
        c,
        [
          [-0.05, y + 0.035],
          [0, y + 0.028],
          [0.05, y + 0.035],
        ],
        0.01,
        BACK,
      );
    });
    stamp(m, C, [-0.55, -0.9, 0.55, -0.3], (c) => {
      for (const [px, py, r] of [
        [0, -0.42, 0.042],
        [-0.09, -0.52, 0.026],
        [0.08, -0.55, 0.032],
        [0.26, -0.52, 0.026],
        [-0.27, -0.5, 0.03],
        [0.3, -0.62, 0.018],
        [-0.33, -0.6, 0.018],
        [0, -0.62, 0.02],
        [0.42, -0.62, 0.022],
        [-0.42, -0.62, 0.022],
        [0.4, -0.74, 0.015],
        [-0.4, -0.74, 0.015],
      ])
        dot(c, px, py, r, BACK);
    });
  },
  bomb(m, C) {
    stamp(m, C, [-0.45, -0.9, 0.45, 0], (c) => {
      line(
        c,
        [
          [0.17, -0.1],
          [0.1, -0.19],
          [0.2, -0.27],
          [0.11, -0.37],
        ],
        0.032,
        IVORY,
      );
      line(
        c,
        [
          [0.2, -0.27],
          [0.29, -0.29],
        ],
        0.021,
        IVORY,
      );
      [...'CAT'].forEach((l, i) => {
        c.save();
        c.translate([-0.222, 0, 0.222][i], [-0.585, -0.605, -0.58][i]);
        c.rotate([0.05, -0.04, 0.06][i]);
        tile(c, l, 0, 0, 0.205, i === 1);
        c.restore();
      });
      line(
        c,
        [
          [-0.33, -0.4],
          [-0.31, -0.3],
          [-0.25, -0.21],
          [-0.17, -0.14],
        ],
        0.036,
        IVORY,
      );
    });
    stamp(m, C, [-0.3, 0.01, 0.6, 0.5], (c) => {
      for (let i = 0; i < 9; i++)
        line(
          c,
          [
            [-0.4, 0.04 + i * 0.062],
            [0.6, 0.13 + i * 0.062],
          ],
          0.016,
          IVORY,
        );
    });
  },
  penguin(m, C) {
    const belly = faces(m, 1);
    stamp(
      m,
      C,
      0,
      (c) => {
        poly(
          c,
          [
            [-0.9, 0.75],
            [0.9, 0.75],
            [0.9, -0.42],
            [0.32, -0.575],
            [0, -0.53],
            [-0.32, -0.575],
            [-0.9, -0.42],
          ],
          IVORY,
        );
        for (const q of [-1, 1])
          for (const d of [-0.09, 0, 0.09])
            line(
              c,
              [
                [q * 0.19 + d, -0.7],
                [q * 0.19 + d * 0.8, -0.655],
              ],
              0.012,
              BACK,
            );
        [...'CATER'].forEach((l, i) => tile(c, l, -0.155 + i * 0.14, -0.1, 0.132, i % 2 === 1));
      },
      true,
      belly,
    );
    const hood = new Set();
    for (const [x, y] of [
      [0, 0.3],
      [0.12, 0.5],
      [-0.12, 0.5],
      [0.25, 0.55],
      [-0.25, 0.55],
      [0.03, 0.4],
      [-0.03, 0.4],
      [0.15, 0.4],
      [-0.15, 0.4],
    ])
      hood.add(showing(m, x, y));
    stamp(
      m,
      C,
      0,
      (c) => {
        for (const q of [-1, 1]) {
          dot(c, q * 0.135, 0.475, 0.062, IVORY);
          dot(c, q * 0.12, 0.47, 0.033, BACK);
          dot(c, q * 0.108, 0.486, 0.011, IVORY);
        }
        poly(
          c,
          [
            [-0.1, 0.37],
            [0.1, 0.37],
            [0, 0.18],
          ],
          GOLD,
        );
      },
      true,
      hood,
    );
  },
};

/* the fibre: a small picture that repeats without a seam. r: cloud, g: hairs */
export function fibre(N = 512) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true });
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#808080';
  c.fillRect(0, 0, N, N);
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * N,
      y = rnd() * N,
      r = 6 + rnd() ** 3 * 60,
      v = rnd() < 0.5 ? 0 : 255;
    for (const ox of [-N, 0, N])
      for (const oy of [-N, 0, N]) {
        if (x + ox + r < 0 || x + ox - r > N || y + oy + r < 0 || y + oy - r > N) continue;
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, `rgba(${v},0,0,.07)`);
        g.addColorStop(1, `rgba(${v},0,0,0)`);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = g;
        c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
  }
  const h = document.createElement('canvas');
  h.width = h.height = N;
  const d = h.getContext('2d', { willReadFrequently: true });
  d.fillStyle = '#808080';
  d.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * N,
      y = rnd() * N,
      a = rnd() * 6.3,
      l = 6 + rnd() * 34,
      b = a + (rnd() - 0.5) * 1.6;
    d.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)';
    d.lineWidth = 0.6 + rnd() * 1.1;
    for (const ox of [-N, 0, N])
      for (const oy of [-N, 0, N]) {
        if (x + ox < -45 || x + ox > N + 45 || y + oy < -45 || y + oy > N + 45) continue;
        d.beginPath();
        d.moveTo(x + ox, y + oy);
        d.quadraticCurveTo(
          x + ox + Math.cos(a) * l * 0.5,
          y + oy + Math.sin(a) * l * 0.5,
          x + ox + Math.cos(b) * l,
          y + oy + Math.sin(b) * l,
        );
        d.stroke();
      }
  }
  const A = c.getImageData(0, 0, N, N),
    B = d.getImageData(0, 0, N, N).data;
  for (let i = 0; i < A.data.length; i += 4) A.data[i + 1] = B[i];
  c.putImageData(A, 0, 0);
  return cv;
}
