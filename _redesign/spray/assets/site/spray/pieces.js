// What gets painted, stop by stop: what is rolled on first, what is sprayed over it, and in which order.
import { Art, fit, lineUp, letters, cloud, gleam, box, boxOf, flat, at, SWING } from './art.js';
import { mix, TAU } from './gl.js';
import { FAT, BLOCK } from './letters.js';
import { MARK } from './mark.js';
import words from '../words.js';

export const hex = (c, k = 1) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) * k);
// roll a whole area: bands up and down, one beside the other, never quite straight and never quite to the edge
export function roll(
  A,
  [a, b, c, d],
  colour,
  t0,
  t1,
  { w = 118, dry = 0.35, gap = 0.93, across = false, loose = 1 } = {},
) {
  const o = A.o,
    L = across ? d - b : c - a,
    n = Math.max(1, Math.round(L / (w * gap))),
    s = L / n,
    e = (t1 - t0) / n,
    k = hex(colour);
  for (let i = 0; i < n; i++) {
    const x = (across ? b : a) + s * (i + 0.5) + (o() - 0.5) * 7 * loose,
      y0 = (across ? a : b) + (o() - 0.3) * w * 0.2 * loose,
      y1 = (across ? c : d) - (o() - 0.3) * w * 0.26 * loose,
      up = i % 2,
      p = [
        [x + (o() - 0.5) * 9 * loose, up ? y1 : y0],
        [x + (o() - 0.5) * 9 * loose, up ? y0 : y1],
      ];
    if (across) p.forEach((q) => q.reverse());
    A.ways.push({
      kind: 0,
      pts: p,
      w: s * 1.14 + 4,
      t0: t0 + e * i,
      t1: t0 + e * (i + 1),
      soft: dry * o(),
      rgb: k,
    });
  }
}
// a calm patch under the words, a little bigger than they are
const calm = (A, r, colour, t0, t1, B, pad = B.small ? 13 : 24) =>
  A.keep.push(r) &&
  roll(A, [r[0] - pad, r[1] - pad, r[2] + pad, r[3] + pad], colour, t0, t1, {
    w: B.small ? 60 : 92,
    across: true,
    dry: 0.12,
    loose: B.small ? 0.45 : 0.8,
  });
const grad = (x, a, b, c, d, list) => {
  const g = x.createLinearGradient(a, b, c, d);
  list.forEach(([t, k]) => g.addColorStop(t, k));
  return g;
};
const bubbles = (x, b, o, n, top = 0.42, k = 1) => {
  for (let i = 0; i < n; i++) {
    const r = (2.5 + o() ** 3 * 24) * k,
      u = b[0] + (b[2] - b[0]) * o(),
      v = b[1] + (b[3] - b[1]) * (top + o() * (1 - top));
    x.fillStyle = `rgba(255,255,255,${0.1 + o() * 0.22})`;
    x.beginPath();
    x.arc(u, v, r, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)';
    x.beginPath();
    x.arc(u - r * 0.32, v - r * 0.34, r * 0.2, 0, TAU);
    x.fill();
  }
};
// drips hang from the lowest edges
const drips = (A, L, n, kind, w, colour, t, long) => {
  const o = A.o,
    low = [];
  for (const g of L) {
    if (g.lines) {
      for (const l of g.lines) {
        const q = l.reduce((a, b) => (b[1] > a[1] ? b : a));
        low.push([
          [q[0] - g.thick * 0.4, q[1] + g.thick * 0.4],
          [q[0] + g.thick * 0.4, q[1] + g.thick * 0.4],
        ]);
      }
      continue;
    }
    for (const p of g.bars)
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length],
          dx = r[0] - q[0],
          dy = r[1] - q[1];
        if (Math.abs(dx) > 14 && Math.abs(dy) < Math.abs(dx) * 0.8 && dx < 0) low.push([q, r]);
      });
  }
  for (let i = 0; i < n && low.length; i++) {
    const [a, b] = low[Math.floor(o() * low.length)],
      k = 0.15 + 0.7 * o();
    A.run(
      mix(a[0], b[0], k),
      mix(a[1], b[1], k) - 3,
      long * (0.3 + o() * o() * 1.6),
      w * (0.7 + o() * 0.7),
      kind,
      t + o() * 0.4,
      colour,
    );
  }
};
const dots = (A, x0, y0, x1, y1, n, c, r) => {
  const f = A.f,
    o = A.o;
  f.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const k = r * (0.25 + o() ** 3 * 1.6);
    f.beginPath();
    f.arc(mix(x0, x1, o()), mix(y0, y1, o()), k, 0, TAU);
    f.fill();
  }
};

/* Before anybody: buffs, other people's fat letters, half of it gone. */
function past(W, H, S, B) {
  const A = new Art(W, H, S, 77),
    o = A.o,
    f = A.f,
    g = B.ground,
    k = B.small ? 0.6 : B.scale;
  const buff = ['#b9b4a4', '#8f9a94', '#c9a98c', '#7f8c9a', '#d9d2bf', '#a7604a', '#6f7f6a'];
  for (let i = 0; i < 9; i++) {
    const x = o() * W * 0.9,
      y = o() * g * 0.8;
    roll(
      A,
      [x, y, x + W * (0.14 + 0.3 * o()), Math.min(g - 8, y + g * (0.2 + 0.4 * o()))],
      buff[i % 7],
      i / 9,
      (i + 1) / 9,
      { w: 90 * k + 20, dry: 0.8, across: o() < 0.5 },
    );
  }
  const set = [
    ['#e8b730', '#24456e'],
    ['#e6e0d0', '#7c1f3a'],
    ['#3f9a8c', '#1b1b20'],
    ['#d9654a', '#1d2c52'],
    ['#c8d2d4', '#2d2d2d'],
    ['#e39ab0', '#5a1838'],
  ];
  for (let i = 0; i < 6; i++) {
    const h = (150 + o() * 190) * k,
      x = [-0.06, 0.7, 0.3, 0.82, 0.02, 0.46][i] * W,
      y = [0.04, 0.02, 0.7, 0.52, 0.6, 0.3][i] * g,
      L = lineUp(['GOAP', 'QUR', 'BOGA', 'PAGO', 'ROUA', 'OGAP'][i], x, y, h, {
        set: FAT,
        tight: 0.82,
        bounce: 0.08,
        seed: i + 3,
      });
    letters(A, L, {
      line: 8 * k,
      block: [9 * k, 9 * k],
      side: () => set[i][1],
      fill(x, b) {
        x.fillStyle = grad(x, 0, b[1], 0, b[3], [
          [0, set[i][0]],
          [1, set[i][0]],
        ]);
        x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
      },
    });
  }
  f.globalCompositeOperation = 'source-atop';
  f.fillStyle = 'rgba(190,180,165,.30)';
  f.fillRect(0, 0, W, H);
  return { A, ink: ['#26262b', '#dcd8cc', '#dcd8cc'], metal: 0, fluo: 0, peel: 0.6, big: 0 };
}

/* 0. The name. */
function name(W, H, S, B) {
  const A = new Art(W, H, S, 4),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale,
    g = B.name;
  roll(A, [sm ? 7 : W * 0.016, -20, W - (sm ? 6 : W * 0.013), B.ground - (sm ? 10 : 30)], '#d8ccb1', 0, 0.8, {
    w: sm ? 74 : 126,
    dry: 0.5,
  });
  calm(A, B.words[0][0], '#e6dcc4', 0.8, 1, B);
  const N = fit('PRANAV', ...g[0], { tilt: g.tilt, tight: 0.85, turn: sm ? 0.03 : 0.05, tall: sm }),
    G = fit('GARG', ...g[1], { tilt: g.tilt * 0.6, tight: 0.86, seed: 8, turn: sm ? 0.03 : 0.05, tall: sm }),
    all = [...N, ...G];
  const swing = (d, x, y, s, a, sy = s) => ({ ch: '', bars: [flat(d, at(x, y, s, sy, a))] }),
    vb = box(N[5].bars),
    gb = box(G[3].bars),
    pb = box(G[0].bars),
    a = sm ? 0.5 : 1.25 * k;
  const arrows = [
    swing(SWING.right, gb[2] - 40 * k, gb[1] + (gb[3] - gb[1]) * 0.86, a, 0.1),
    swing(SWING.tail, pb[0] + 34 * k, pb[1] + (pb[3] - pb[1]) * 0.56, a * 0.74, 0.3),
    swing(SWING.up, vb[2] - 76 * k, vb[1] + (vb[3] - vb[1]) * 0.84, a * 0.86, 0.42),
  ];
  cloud(
    A,
    all,
    sm ? 21 : 40 * k,
    grad(f, 0, 0, 0, H * 0.9, [
      [0, '#2b55d8'],
      [0.45, '#1c379f'],
      [1, '#101f63'],
    ]),
  );
  f.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < (sm ? 30 : 70); i++) {
    f.fillStyle = `rgba(${o() < 0.5 ? '70,150,255' : '10,16,60'},.35)`;
    f.beginPath();
    f.arc(o() * W, B.top + o() * (g[1][1] + g[1][3] - B.top), (6 + o() * 34) * k, 0, TAU);
    f.fill();
  }
  f.globalCompositeOperation = 'source-over';
  const style = {
    line: 14.5 * k,
    rim: 5.6 * k,
    block: g.block,
    side: (e) => (e < 0.64 ? '#ff4526' : '#b0142a'),
    shine: 5 * k,
    fill(x, b, q) {
      const h = b[3] - b[1];
      x.fillStyle = grad(
        x,
        b[0],
        b[1],
        b[0] + 40 * k,
        b[3],
        q.ch
          ? [
              [0, '#fff06a'],
              [0.24, '#d3ee7c'],
              [0.5, '#35cfc0'],
              [0.78, '#1187cc'],
              [1, '#0b4fae'],
            ]
          : [
              [0, '#ffe95e'],
              [0.6, '#ff9a2e'],
              [1, '#f1482a'],
            ],
      );
      x.fillRect(b[0] - 4, b[1] - 4, b[2] - b[0] + 8, h + 8);
      if (q.ch) bubbles(x, b, o, sm ? 8 : 15, 0.42, sm ? 0.55 : k);
    },
  };
  letters(A, [...arrows, ...all], { ...style, order: [2, 0, 1, 3, 5, 7, 4, 6, 8, 9, 11, 10, 12] });
  gleam(A, N[1].bars[2][0][0] + 62 * k, N[1].bars[2][0][1] - 4, 52 * k, 0.5);
  gleam(A, G[3].bars[0][0][0] - 12 * k, G[3].bars[0][0][1] - 26 * k, 40 * k, 0.6);
  gleam(A, vb[2] - 26 * k, vb[1] + 22 * k, 34 * k, 0.7);
  drips(A, all, sm ? 9 : 15, 2, 4.4 * Math.sqrt(k), '', 0.72, 86 * k);
  drips(A, all, 5, 1, 5 * k, '#0b4fae', 0.8, 60 * k);
  return {
    A,
    ink: ['#101018', '#fffdf2', '#fbf6e6'],
    metal: 0,
    fluo: 0,
    peel: 0.735,
    can: ['#35cfc0', '#101018', '#fffdf2'],
  };
}

/* 1. The studio: a sprayed disc, and a stencil held over it. */
function studio(W, H, S, B) {
  const A = new Art(W, H, S, 11),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale,
    [cx, cy, R] = B.disc;
  roll(
    A,
    [sm ? 5 : W * 0.02, sm ? 8 : 14, W - (sm ? 6 : W * 0.02), B.ground - (sm ? 8 : 24)],
    '#9fd3e8',
    0,
    0.72,
    { w: sm ? 80 : 132, dry: 0.45 },
  );
  B.words[1].forEach((r, i) => calm(A, r, '#e4f1f3', 0.72 + i * 0.14, 0.86 + i * 0.14, B));
  // the disc goes on freehand, round and round
  const g = f.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#ff7f35');
  g.addColorStop(0.6, '#ff5a1f');
  g.addColorStop(1, '#d93f0c');
  f.fillStyle = '#f4f0e6';
  f.beginPath();
  f.arc(cx, cy, R, 0, TAU);
  f.fill();
  f.fillStyle = g;
  f.beginPath();
  f.arc(cx, cy, R * 0.84, 0, TAU);
  f.fill();
  const spin = (r, w, t0, t1) =>
    A.way(
      1,
      Array.from({ length: 41 }, (_, i) => [
        cx + Math.cos((i / 40) * TAU - 2) * r,
        cy + Math.sin((i / 40) * TAU - 2) * r,
      ]),
      w,
      t0,
      t1,
    );
  spin(R * 0.93, R * 0.34, 0, 0.34);
  spin(R * 0.62, R * 0.52, 0.3, 0.66);
  spin(R * 0.25, R * 0.62, 0.62, 0.92);
  for (let i = 0; i < 9; i++) {
    const a = o() * TAU,
      r = R * (1.12 + o() * 0.35);
    dots(
      A,
      cx + Math.cos(a) * r - 40 * k,
      cy + Math.sin(a) * r - 40 * k,
      cx + Math.cos(a) * r + 40 * k,
      cy + Math.sin(a) * r + 40 * k,
      9,
      '#ff5a1f',
      3.4 * k,
    );
  }
  // the stencil: the black comes first, and little bridges hold its loose parts in place
  const s = (R * 2) / 64,
    on = (x) => {
      x.translate(cx - R, cy - R);
      x.scale(s, s);
    },
    path = (i) => new Path2D(MARK[i][1]);
  A.ink('#f00', (x) => {
    on(x);
    x.globalCompositeOperation = 'source-over';
    for (let i = 2; i < 6; i++) x.fill(path(i));
    x.fill(path(8));
  });
  A.wipe((x) => {
    on(x);
    x.fill(path(6));
    x.fill(path(7));
    x.fill(path(9));
    x.fill(path(10));
    x.lineWidth = 0.85;
    for (const [a, b, c, d] of [
      [10, 41, 21, 38.5],
      [26, 55, 27.5, 44],
      [47, 37, 39, 36.5],
      [31, 25.5, 35.5, 18.5],
      [47, 2, 47, 9],
      [38, 23, 42.5, 18],
    ]) {
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, d);
      x.stroke();
    }
  });
  // the edge of the card, where the spray went past it
  A.ink('#f00', (x) => {
    on(x);
    x.lineWidth = 1.5;
    x.filter = `blur(${1.6 * s * A.S}px)`;
    x.globalAlpha = 0.62;
    x.strokeRect(5, 0.5, 57, 58);
    x.filter = 'none';
  });
  A.ink('#0f0', (x) => {
    on(x);
    x.fill(path(7));
    x.fill(path(9));
  });
  A.wipe((x) => {
    on(x);
    x.fill(path(10));
  });
  A.scan(2, [cx - R, cy - R, cx + R, cy + R], R * 0.36, 0.12, 0.72);
  A.way(
    3,
    [
      [cx + R * 0.1, cy - R * 0.1],
      [cx + R * 0.2, cy + R * 0.05],
    ],
    R * 0.5,
    0.0,
    0.1,
  );
  A.way(
    3,
    [
      [cx + R * 0.3, cy - R * 0.5],
      [cx + R * 0.62, cy - R * 0.5],
    ],
    R * 0.8,
    0.12,
    0.3,
  );
  if (sm) A.run(cx - R * 0.5, cy + R * 0.9, 34, 3, 1, 0.8, '#ff5a1f');
  else
    for (let i = 0; i < 6; i++) {
      const a = 0.5 + i * 0.42;
      A.run(
        cx + Math.cos(a) * R * 0.97,
        cy + Math.sin(a) * R * 0.97,
        30 + o() * 130,
        3.6,
        1,
        0.8,
        i % 2 ? '#f4f0e6' : '#ff5a1f',
      );
    }
  return {
    A,
    ink: ['#121216', '#f4f0e6', '#ffffff'],
    metal: 0,
    fluo: 0,
    peel: 0.735,
    can: ['#ff5a1f', '#121216', '#f4f0e6'],
  };
}

/* 2. The day job, in chrome. A name with a capital inside may break there. */
const broken = (w, small) => {
  const p = w.split(/(?<=[a-z0-9])(?=[A-Z])|\s+/).filter(Boolean);
  return (small && p.length > 1) || (w.length > 13 && p.length > 1) ? [p[0], p.slice(1).join('')] : [w];
};
function work(W, H, S, B) {
  const A = new Art(W, H, S, 21),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.014, sm ? 8 : 14, W - (sm ? 5 : W * 0.018), B.ground - (sm ? 8 : 22)],
    '#243a63',
    0,
    0.8,
    { w: sm ? 78 : 130, dry: 0.4 },
  );
  calm(A, B.words[2][0], '#131a2b', 0.8, 1, B);
  const T = broken(words.project || 'Search', sm).map((t) => t.toUpperCase()),
    [x, y, w, h] = B.word,
    n = T.length,
    L = T.flatMap((t, i) =>
      fit(
        t,
        x + (n > 1 && !sm ? i * w * 0.04 : 0),
        y + ((i * h) / n) * 1.02,
        w * (n > 1 && !sm ? 0.94 : 1),
        (h / n) * (n > 1 ? (sm ? 0.95 : 0.84) : 1),
        {
          set: BLOCK,
          tall: sm,
          tight: 0.99,
          bounce: 0.018,
          turn: 0.012,
          tilt: sm ? 0 : -0.012,
          grow: 0.02,
          seed: i + 5,
        },
      ),
    );
  // a halo of blue fog and a red one, straight from a fat cap
  const b = boxOf(L);
  for (const [c, r, e] of [
    ['#1f74d6', 92, 0],
    ['#e5265c', 58, 1],
  ]) {
    const t = document.createElement('canvas'),
      z = 1 / 8;
    t.width = W * z;
    t.height = H * z;
    const y = t.getContext('2d');
    y.scale(z, z);
    y.strokeStyle = c;
    y.lineCap = y.lineJoin = 'round';
    for (const g of L)
      for (const l of g.lines) {
        y.lineWidth = g.thick + r * k;
        A.path(
          y,
          l.map((q) => [q[0] + (e ? 26 * k : 0), q[1] + (e ? 34 * k : 0)]),
          false,
        );
        y.stroke();
      }
    const v = document.createElement('canvas');
    v.width = t.width;
    v.height = t.height;
    const u = v.getContext('2d');
    u.filter = `blur(${26 * k * z}px)`;
    u.drawImage(t, 0, 0);
    f.save();
    f.globalAlpha = 0.98;
    f.imageSmoothingQuality = 'high';
    f.drawImage(v, 0, 0, W, H);
    f.restore();
  }
  letters(A, L, {
    line: (sm ? 13 : 12) * k,
    rim: (sm ? 6 : 6) * k,
    block: [(sm ? 24 : 22) * k, (sm ? 26 : 30) * k],
    side: () => '#0c0c12',
    shine: 4 * k,
    fill(x, b) {
      x.fillStyle = grad(x, 0, b[1], 0, b[3], [
        [0, '#ededf0'],
        [0.46, '#cfcfd3'],
        [0.52, '#8c8c90'],
        [0.6, '#a9a9ad'],
        [1, '#f2f2f4'],
      ]);
      x.fillRect(b[0] - 9, b[1] - 9, b[2] - b[0] + 18, b[3] - b[1] + 18);
    },
  });
  gleam(A, b[0] + (b[2] - b[0]) * 0.115, b[1] + 16 * k, 60 * k, 0.4);
  gleam(A, b[2] - 30 * k, b[1] + (b[3] - b[1]) * 0.3, 44 * k, 0.6);
  drips(A, L, sm ? 7 : 13, 1, 4.2 * k, '#c4c4c6', 0.75, 80 * k);
  return {
    A,
    ink: ['#0b0b10', '#ffffff', '#f3f6ff'],
    metal: 1,
    fluo: 0,
    peel: 0.72,
    can: ['#c8c8ca', '#0b0b10', '#ffffff'],
  };
}

/* 3. Talks, at night, in paint that keeps some daylight for itself. */
function talks(W, H, S, B) {
  const A = new Art(W, H, S, 31),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 5 : W * 0.02, sm ? 6 : 12, W - (sm ? 6 : W * 0.015), B.ground - (sm ? 9 : 26)],
    '#2b2338',
    0,
    0.78,
    { w: sm ? 82 : 128, dry: 0.4 },
  );
  calm(A, B.words[3][0], '#17131f', 0.78, 1, B);
  const [x, y, w, h] = B.talk,
    L = fit('TALKS', x, y, w, h, {
      set: FAT,
      tall: sm,
      tight: 0.92,
      bounce: 0.06,
      turn: 0.06,
      tilt: sm ? 0 : 0.015,
      seed: 6,
    }),
    all = L;
  cloud(
    A,
    all.map((g) => ({ bars: g.lines })),
    (sm ? 30 : 64) * k,
    grad(f, x, y, x + w, y + h, [
      [0, '#173f9c'],
      [0.5, '#0d8f86'],
      [1, '#1d6b2d'],
    ]),
    9,
  );
  letters(A, L, {
    line: 13 * k,
    rim: 6.5 * k,
    block: [20 * k, 22 * k],
    side: (e) => (e < 0.5 ? '#5a1fd0' : '#331080'),
    shine: 7 * k,
    order: [0, 4, 1, 3, 2],
    fill(x, b) {
      x.fillStyle = grad(x, b[0], b[1], b[0] + 30, b[3], [
        [0, '#fff04a'],
        [0.34, '#ff9a2b'],
        [0.62, '#ff3d74'],
        [1, '#f0149a'],
      ]);
      x.fillRect(b[0] - 4, b[1] - 4, b[2] - b[0] + 8, b[3] - b[1] + 8);
      bubbles(x, b, o, sm ? 6 : 12, 0.5, sm ? 0.6 : k);
    },
  });
  const b = boxOf(L);
  gleam(A, b[0] + 60 * k, b[1] + 46 * k, 54 * k, 0.4);
  drips(A, L, sm ? 6 : 12, 1, 5 * k, '#f0149a', 0.72, 96 * k);
  drips(A, L, 4, 2, 4 * k, '', 0.8, 60 * k);
  return {
    A,
    ink: ['#0d0b12', '#fffef0', '#8dff3a'],
    metal: 0,
    fluo: 1,
    peel: 0.715,
    can: ['#ff3d74', '#0d0b12', '#8dff3a'],
  };
}

/* 4. Rain. Five fat stripes for five posts, and an umbrella that works. */
export const STRIPES = ['#7d1518', '#0c4f63', '#54306e', '#1b5236', '#77390c'];
function written(W, H, S, B) {
  const A = new Art(W, H, S, 41),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.013, sm ? 7 : 12, W - (sm ? 5 : W * 0.02), B.ground - (sm ? 9 : 24)],
    '#6d7f8c',
    0,
    0.5,
    { w: sm ? 80 : 130, dry: 0.5 },
  );
  const [h, ...L] = B.words[4];
  calm(A, h, '#1d2630', 0.5, 0.58, B, sm ? 9 : 16);
  const n = L.length - 1,
    x0 = sm ? 4 : W * 0.012;
  L.forEach((r, i) => {
    const last = i === n,
      c = last ? '#1d2630' : STRIPES[i % 5],
      m = sm ? 5 : 9,
      y = (r[1] + r[3]) / 2,
      w = r[3] - r[1] + m * 2,
      p = [
        [last ? r[0] - 16 : x0 - 10, y + (o() - 0.5) * 3],
        [
          last
            ? r[2] + 18
            : Math.max(r[2] + (sm ? 10 : 40), W * (sm ? 0.9 : 0.585)) + (sm ? 0 : (o() - 0.4) * W * 0.035),
          y + (o() - 0.5) * 3,
        ],
      ];
    A.ways.push({
      kind: 0,
      pts: p,
      w: w * 1.16,
      t0: 0.58 + (i * 0.42) / (n + 1),
      t1: 0.58 + ((i + 1) * 0.42) / (n + 1),
      soft: 0.28,
      rgb: hex(c),
    });
    if (!last)
      for (let j = 0; j < (sm ? 2 : 4); j++)
        A.run(
          mix(p[0][0] + 30, p[1][0] - 20, o()),
          y + w * 0.45,
          (14 + o() * 60) * (sm ? 0.5 : 1),
          sm ? 2.4 : 3.6,
          1,
          0.5 + o() * 0.4,
          c,
        );
  });
  // the umbrella: eight ribs, a hooked stick, and a colour for every panel
  const [ux, uy, ur] = B.brolly,
    top = [ux, uy - ur * 0.62],
    P = 8,
    C = ['#ffc21a', '#f2402a'],
    edge = (i) => {
      const a = Math.PI * (1 - i / P);
      return [ux + Math.cos(a) * ur, uy + Math.sin(a) * ur * 0.1 * 0];
    };
  const rib = (i) => {
    const e = edge(i),
      m = (i / P - 0.5) * 2;
    return [[...top], [ux + m * ur * 0.72, uy - ur * 0.56], [e[0], uy]];
  };
  const side = (i) => {
    const [a, c, d] = rib(i),
      out = [];
    for (let j = 0; j <= 14; j++) {
      const t = j / 14,
        u = 1 - t;
      out.push([
        u * u * a[0] + 2 * u * t * c[0] + t * t * d[0],
        u * u * a[1] + 2 * u * t * c[1] + t * t * d[1],
      ]);
    }
    return out;
  };
  const ribs = Array.from({ length: P + 1 }, (_, i) => side(i));
  const stick = [
    [ux, uy - ur * 0.2],
    [ux, uy + ur * 0.74],
    ...Array.from({ length: 11 }, (_, i) => [
      ux + ur * 0.115 * (1 - Math.cos((i / 10) * Math.PI)),
      uy + ur * 0.74 + ur * 0.13 * Math.sin((i / 10) * Math.PI),
    ]),
  ];
  f.strokeStyle = '#a05a1e';
  f.lineCap = 'round';
  f.lineJoin = 'round';
  f.lineWidth = 15 * k;
  A.path(f, stick, false);
  f.stroke();
  A.ink('#f00', (x) => {
    x.lineWidth = 26 * k;
    x.lineJoin = 'round';
    A.path(x, stick, false);
    x.stroke();
  });
  A.wipe((x) => {
    x.lineWidth = 14 * k;
    x.lineJoin = 'round';
    A.path(x, stick, false);
    x.stroke();
  });
  const skirt = (i) => {
    const a = ribs[i].at(-1),
      b = ribs[i + 1].at(-1);
    return [a, [(a[0] + b[0]) / 2, uy - ur * 0.085], b];
  };
  const panel = (i) => {
    const [a, m, b] = skirt(i),
      q = [];
    for (let j = 0; j <= 10; j++) {
      const t = j / 10,
        u = 1 - t;
      q.push([
        u * u * a[0] + 2 * u * t * m[0] + t * t * b[0],
        u * u * a[1] + 2 * u * t * m[1] + t * t * b[1],
      ]);
    }
    return [...ribs[i], ...q, ...[...ribs[i + 1]].reverse()];
  };
  for (let i = 0; i < P; i++) {
    const p = panel(i),
      b = box([p]);
    f.fillStyle = grad(
      f,
      0,
      b[1],
      0,
      uy,
      i % 2
        ? [
            [0, '#ff7a3a'],
            [1, '#d3202a'],
          ]
        : [
            [0, '#fff0a0'],
            [0.5, '#ffd21f'],
            [1, '#ff9d14'],
          ],
    );
    A.path(f, p);
    f.fill();
    A.way(1, p, ur * 0.3, (i / P) * 0.9, ((i + 1) / P) * 0.9 + 0.05);
  }
  const whole = [
    ...ribs[0],
    ...Array.from({ length: P }, (_, i) => panel(i).slice(15, 26)).flat(),
    ...[...ribs[P]].reverse(),
  ];
  A.wipe((x) => {
    A.path(x, whole);
    x.fill();
  });
  A.ink('#f00', (x) => {
    x.lineJoin = 'round';
    x.lineWidth = 11 * k;
    A.path(x, whole);
    x.stroke();
    x.lineWidth = 5 * k;
    for (let i = 1; i < P; i++) {
      A.path(x, ribs[i], false);
      x.stroke();
    }
    x.beginPath();
    x.lineWidth = 12 * k;
    x.moveTo(ux, top[1]);
    x.lineTo(ux, top[1] - ur * 0.13);
    x.stroke();
  });
  A.way(2, whole, 60 * k, 0.05, 0.6);
  for (let i = 1; i < P; i++) A.way(2, ribs[i], 50 * k, 0.5 + i * 0.03, 0.56 + i * 0.03);
  A.way(2, stick, 60 * k, 0.8, 1);
  A.ink('#0f0', (x) => {
    x.lineCap = 'round';
    x.lineWidth = 7 * k;
    for (const i of [1, 2, 4]) {
      const p = ribs[i].slice(3, 9).map((q) => [q[0] + 13 * k, q[1] + 6 * k]);
      A.path(x, p, false);
      x.stroke();
    }
  });
  A.way(3, ribs[2], 60 * k, 0.1, 0.3);
  A.ink('#00f', (x) => {
    x.lineJoin = 'round';
    x.lineWidth = 24 * k;
    A.path(x, whole);
    x.stroke();
  });
  A.wipe((x) => {});
  const over = A.l.canvas;
  void over;
  if (!sm)
    for (let i = 0; i < 4; i++) A.run(edge(1 + i * 2)[0], uy + 2, 26 + o() * 70, 3.6 * k, 2, 0.6 + o() * 0.4);
  return {
    A,
    ink: ['#11141a', '#ffffff', '#dfe8ee'],
    metal: 0,
    fluo: 0,
    peel: 0.7,
    can: ['#ffd21f', '#11141a', '#ffffff'],
  };
}

/* 5. Morning. A clean wall, a sketch of three letters, and the cans. */
function last(W, H, S, B) {
  const A = new Art(W, H, S, 51),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.016, sm ? 8 : 12, W - (sm ? 6 : W * 0.014), B.ground - (sm ? 9 : 24)],
    '#cfcabf',
    0,
    0.8,
    { w: sm ? 82 : 134, dry: 0.3 },
  );
  calm(A, B.words[5][0], '#e9e4d6', 0.8, 1, B);
  const [x, y, w, h] = B.you,
    L = fit('YOU', x, y, w, h, {
      set: FAT,
      tall: sm,
      tight: B.small ? 1.12 : 1,
      bounce: 0.05,
      turn: 0.05,
      seed: 12,
    });
  letters(A, L, { line: 7 * k, order: [0, 2, 1] }); // only an outline: colour it in
  A.ink('#f00', (c) => {
    c.globalAlpha = 0.5;
    c.lineWidth = 2.6 * k;
    c.lineCap = 'round';
    for (const e of [-0.06, 1.06]) {
      c.beginPath();
      c.moveTo(x - 20 * k, y + h * e + 8);
      c.lineTo(x + w + 26 * k, y + h * e - 6);
      c.stroke();
    }
  });
  return {
    A,
    ink: ['#c23222', '#ffffff', '#ffffff'],
    metal: 0,
    fluo: 0,
    peel: 0.74,
    can: ['#cfcabf', '#c23222', '#ffffff'],
  };
}
export const PIECES = [name, studio, work, talks, written, last],
  PAST = past;
