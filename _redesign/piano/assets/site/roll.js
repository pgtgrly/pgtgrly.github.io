// What is on the paper. Every picture is cut as slots in 88 tracks, one for each note, and every slot plays when it passes the bar.
import { clamp, rng } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { MARK } from './mark.js';

export const TRACKS = 88,
  LOW = 21; // track 0 is the lowest A on a piano
// colours of tissue glued behind the cuts. 0 is a plain hole
export const TISSUE = ['#000', '#ff5a1f', '#fff2d2', '#ffb52e', '#58b9ff', '#1f52d8', '#ff4b52', '#9ff08a'];
const hex = new Map(TISSUE.map((c, i) => [c, i]));
const penta = (n) => {
  const o = Math.floor(n / 12) * 12,
    m = n - o;
  return o + [0, 0, 2, 2, 4, 4, 7, 7, 7, 9, 9, 12][m];
};

const word = (x, w, cx, cy, wide, high, bold, c = '#fff2d2', gap = 0.36) => {
  const t = write([w], { gap }),
    s = wide / t.box.w;
  x.strokeStyle = c;
  x.lineWidth = bold;
  x.lineJoin = 'round';
  x.lineCap = 'round';
  for (const k of t.strokes) {
    x.beginPath();
    k.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * s, cy - b * (high - bold)));
    x.stroke();
  }
};
const path = (x, d, c) => {
  x.fillStyle = c;
  x.fill(new Path2D(d));
};

// each picture is painted flat, w tracks wide and as tall as its box, then read off track by track
const PICTURES = {
  name(x, w, h) {
    const b = w * 0.037,
      H = h * 0.478;
    word(x, 'PRANAV', w / 2, H / 2, w - b, H, b, '#000100', 0.5);
    word(x, 'GARG', w / 2, h - H / 2, w * 0.81, H, b, '#000100', 0.42);
  },
  cloud(x, w, h) {
    const g = h * 0.6,
      disc = (a, b, r, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.arc(w * a, g * b, w * r, 0, 7);
        x.fill();
      },
      out = (f) => {
        x.globalCompositeOperation = 'destination-out';
        f();
        x.globalCompositeOperation = 'source-over';
      };
    // the far side of the cloud in blue, the near side in cream, a gap of paper between them
    for (const [a, b, r] of [
      [0.62, 0.3, 0.12],
      [0.76, 0.4, 0.13],
      [0.88, 0.62, 0.1],
      [0.5, 0.34, 0.1],
    ])
      disc(a, b, r, '#58b9ff');
    const near = [
      [0.16, 0.72, 0.115],
      [0.3, 0.5, 0.155],
      [0.48, 0.58, 0.15],
      [0.64, 0.7, 0.12],
      [0.78, 0.76, 0.085],
    ];
    out(() => {
      for (const [a, b, r] of near) disc(a, b, r + 0.016, '#000');
      x.fillRect(w * 0.14, g * 0.72, w * 0.7, g);
    });
    for (const [a, b, r] of near) disc(a, b, r, '#fff2d2');
    x.fillStyle = '#fff2d2';
    x.fillRect(w * 0.16, g * 0.7, w * 0.62, g * 0.2);
    x.clearRect(0, g * 0.9, w * 0.84, h);
    x.clearRect(w * 0.8, g * 0.82, w, h);
    out(() => {
      x.lineWidth = 1.5;
      x.strokeStyle = '#000';
      for (const [a, b, r, p, z] of [
        [0.3, 0.52, 0.1, 3.5, 5.6],
        [0.48, 0.62, 0.095, 3.6, 5.5],
        [0.18, 0.76, 0.06, 3.4, 5.2],
      ]) {
        x.beginPath();
        x.arc(w * a, g * b, w * r, p, z);
        x.stroke();
      }
    });
    // lightning, and rain that leans in the wind
    x.fillStyle = '#ffb52e';
    x.beginPath();
    [
      [0.6, 0.58],
      [0.52, 0.77],
      [0.575, 0.77],
      [0.51, 0.99],
      [0.68, 0.71],
      [0.615, 0.71],
      [0.67, 0.58],
    ].forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](a * w, b * h));
    x.fill();
    const r = rng(5);
    for (let k = 0; k < 74; k++) {
      const X = Math.floor(w * (0.46 + 0.52 * (((k * 29) % 74) / 74))) + 0.5,
        Y = h * (0.6 + 0.37 * (((k * 17) % 74) / 74)),
        L = h * (0.03 + r() * 0.045);
      if (X > w * 0.49 && X < w * 0.7) continue;
      x.fillStyle = k % 4 ? '#58b9ff' : '#fff2d2';
      x.fillRect(X - 0.5, Y, 1, Math.min(L, h - Y));
    }
  },
  // an old microphone, and the voice going out from it on both sides
  mic(x, w, h) {
    const c = w / 2,
      m = Math.min(w, h * 1.05),
      R = m * 0.165,
      top = h * 0.02,
      body = h * 0.6,
      out = (f) => {
        x.globalCompositeOperation = 'destination-out';
        f();
        x.globalCompositeOperation = 'source-over';
      };
    const pill = (g, c2) => {
      x.fillStyle = c2;
      x.beginPath();
      x.roundRect(c - R - g, top - g, (R + g) * 2, body + g * 2, R + g);
      x.fill();
    };
    x.lineCap = 'round';
    for (let k = 0; k < 5; k++)
      for (const s of [0, Math.PI]) {
        x.strokeStyle = ['#ffb52e', '#ff5a1f', '#ffb52e', '#58b9ff', '#1f52d8'][k];
        x.lineWidth = m * (0.03 - k * 0.0025);
        x.beginPath();
        x.arc(c, top + body * 0.46, R + m * (0.115 + k * 0.062), s - 0.62 - k * 0.03, s + 0.62 + k * 0.03);
        x.stroke();
      }
    x.strokeStyle = '#ffb52e';
    x.lineWidth = m * 0.034;
    x.lineCap = 'butt';
    x.beginPath();
    x.arc(c, top + body - R, R + m * 0.062, 0, Math.PI);
    x.stroke();
    x.fillStyle = '#ffb52e';
    x.fillRect(c - m * 0.022, top + body + m * 0.055, m * 0.044, h * 0.92 - top - body - m * 0.05);
    x.beginPath();
    x.roundRect(c - R * 1.25, h * 0.925, R * 2.5, h * 0.07, [m * 0.05, m * 0.05, 0, 0]);
    x.fill();
    out(() => pill(m * 0.022, '#000'));
    pill(0, '#fff2d2');
    out(() => {
      for (let k = 1; k < 7; k++) {
        x.fillRect(c - R, top + body * (0.1 + k * 0.062), R * 0.62, m * 0.013);
        x.fillRect(c + R * 0.38, top + body * (0.1 + k * 0.062), R * 0.62, m * 0.013);
      }
      x.fillRect(c - R, top + body * 0.575, R * 2, m * 0.014);
      x.fillRect(c - R, top + body * 0.7, R * 2, m * 0.014);
    });
    x.fillStyle = '#ff5a1f';
    x.fillRect(c - R, top + body * 0.6, R * 2, body * 0.095);
  },
  // a quill, and the line it has just written
  quill(x, w, h) {
    const P = (t) => [w * (0.17 + 0.74 * t), h * (0.86 - 0.74 * t - 0.15 * Math.sin(t * Math.PI))],
      out = (f) => {
        x.globalCompositeOperation = 'destination-out';
        f();
        x.globalCompositeOperation = 'source-over';
      },
      wide = (t) =>
        Math.min(w * 0.115, h * 0.19) *
        Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, ((t - 0.2) / 0.8) * 0.93 + 0.035))), 0.62);
    const side = (s, c) => {
      x.fillStyle = c;
      x.beginPath();
      const n = 44;
      for (let i = 0; i <= n; i++) {
        const t = 0.22 + (0.78 * i) / n,
          [a, b] = P(t),
          [a2, b2] = P(t + 0.01),
          l = Math.hypot(a2 - a, b2 - b),
          nx = (-(b2 - b) / l) * s,
          ny = ((a2 - a) / l) * s,
          k = wide(t) * (s > 0 ? 0.86 : 1.06);
        if (!i) x.moveTo(a, b);
        x.lineTo(a + nx * k - ((a2 - a) / l) * k * 0.35, b + ny * k - ((b2 - b) / l) * k * 0.35);
      }
      const [ea, eb] = P(1.02);
      x.lineTo(ea, eb);
      for (let i = n; i >= 0; i--) x.lineTo(...P(0.22 + (0.78 * i) / n));
      x.fill();
    };
    side(1, '#ffb52e');
    side(-1, '#fff2d2');
    out(() => {
      x.lineWidth = Math.max(1.5, w * 0.014);
      x.lineCap = 'round';
      for (const [t, s, k] of [
        [0.4, 1, 1],
        [0.55, -1, 1],
        [0.68, 1, 1],
        [0.8, -1, 0.9],
        [0.33, -1, 1],
      ]) {
        const [a, b] = P(t),
          [a2, b2] = P(t + 0.01),
          l = Math.hypot(a2 - a, b2 - b),
          d = [(a2 - a) / l, (b2 - b) / l],
          K = wide(t) * 1.3 * k;
        x.beginPath();
        x.moveTo(a - d[1] * s * w * 0.02, b + d[0] * s * w * 0.02);
        x.lineTo(a - d[1] * s * K - d[0] * K * 0.55, b + d[0] * s * K - d[1] * K * 0.55);
        x.stroke();
      }
      x.lineWidth = w * 0.02;
      x.beginPath();
      for (let i = 0; i <= 30; i++) x[i ? 'lineTo' : 'moveTo'](...P(0.2 + (0.72 * i) / 30));
      x.stroke();
    });
    x.strokeStyle = '#ffb52e';
    x.lineCap = 'round';
    x.lineWidth = w * 0.02;
    x.beginPath();
    for (let i = 0; i <= 20; i++) x[i ? 'lineTo' : 'moveTo'](...P(0.04 + (0.4 * i) / 20));
    x.stroke();
    x.fillStyle = '#ff5a1f';
    x.beginPath();
    const [na, nb] = P(0.05);
    x.moveTo(na - w * 0.055, nb + h * 0.062);
    x.lineTo(na + w * 0.012, nb - h * 0.03);
    x.lineTo(na + w * 0.03, nb + h * 0.028);
    x.fill();
    // three words of nothing in particular, joined up
    x.strokeStyle = '#58b9ff';
    x.lineWidth = w * 0.017;
    x.lineJoin = 'round';
    x.beginPath();
    for (let i = 0; i <= 260; i++) {
      const t = i / 260,
        a = t * 58,
        big = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 9 + 1),
        gap = Math.abs(t - 0.34) < 0.018 || Math.abs(t - 0.7) < 0.018;
      const X = w * (0.16 + 0.8 * t) + Math.sin(a) * w * 0.014,
        Y = h * 0.935 - Math.cos(a) * h * (0.018 + 0.03 * big);
      x[i && !gap ? 'lineTo' : 'moveTo'](X, Y);
    }
    x.stroke();
  },
  // a hand held up. Five fingers, five notes
  hand(x, w, h) {
    const c = w * 0.5,
      m = Math.min(w * 0.92, h),
      out = (f) => {
        x.globalCompositeOperation = 'destination-out';
        f();
        x.globalCompositeOperation = 'source-over';
      },
      base = h * 0.985;
    const finger = (a, r0, r1, t, col) => {
      x.strokeStyle = col;
      x.lineCap = 'round';
      x.lineWidth = t;
      x.beginPath();
      x.moveTo(c + Math.sin(a) * r0, base - m * 0.3 - Math.cos(a) * r0);
      x.lineTo(c + Math.sin(a) * r1, base - m * 0.3 - Math.cos(a) * r1);
      x.stroke();
    };
    const F = [
      [-0.44, 0.16, 0.5, 0.08],
      [-0.15, 0.16, 0.615, 0.088],
      [0.13, 0.16, 0.6, 0.088],
      [0.41, 0.16, 0.5, 0.082],
    ];
    for (const [a, r0, r1, t] of F) finger(a, m * r0, m * r1, m * t, '#fff2d2');
    x.strokeStyle = '#fff2d2';
    x.lineWidth = m * 0.092;
    x.beginPath();
    x.moveTo(c - m * 0.1, base - m * 0.24);
    x.quadraticCurveTo(c - m * 0.24, base - m * 0.26, c - m * 0.37, base - m * 0.46);
    x.stroke();
    x.fillStyle = '#fff2d2';
    x.beginPath();
    x.roundRect(c - m * 0.185, base - m * 0.5, m * 0.37, m * 0.385, [m * 0.06, m * 0.06, m * 0.13, m * 0.13]);
    x.fill();
    out(() => {
      x.lineWidth = m * 0.012;
      x.strokeStyle = '#000';
      for (const [a, b, r, p, z] of [
        [-0.2, -0.12, 0.22, -1.05, 0.3],
        [0.02, -0.52, 0.2, 0.75, 2.2],
        [0.03, -0.45, 0.2, 0.85, 2.35],
      ]) {
        x.beginPath();
        x.arc(c + m * a, base + m * b, m * r, p, z);
        x.stroke();
      }
      x.fillRect(c - m * 0.3, base - m * 0.115, m * 0.6, m * 0.016);
    });
    x.fillStyle = '#ff5a1f';
    x.beginPath();
    x.roundRect(c - m * 0.165, base - m * 0.098, m * 0.33, m * 0.098, [m * 0.02, m * 0.02, 0, 0]);
    x.fill();
    x.lineCap = 'round';
    x.strokeStyle = '#58b9ff';
    for (const [s, k] of [
      [1, 0],
      [1, 1],
      [-1, 0],
      [-1, 1],
    ]) {
      x.lineWidth = m * 0.024;
      x.beginPath();
      const R = m * (0.6 + k * 0.085),
        a0 = s > 0 ? -Math.PI / 2 + 0.74 : -Math.PI / 2 - 0.74;
      x.arc(c, base - m * 0.3, R, a0 - 0.16, a0 + 0.16);
      x.stroke();
    }
  },
  mark(x, w, h) {
    const s = Math.min(w, h) / 64;
    x.save();
    x.translate((w - 64 * s) / 2, (h - 64 * s) / 2);
    x.scale(s, s);
    path(x, MARK[0][1], '#fff2d2');
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.arc(32, 32, 28.2, 0, 7);
    x.fill();
    x.globalCompositeOperation = 'source-over';
    path(x, MARK[1][1], '#ff5a1f');
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = 1.6;
    for (const i of [2, 3, 4, 8]) {
      x.fill(new Path2D(MARK[i][1]));
    }
    x.globalCompositeOperation = 'source-over';
    path(x, MARK[7][1], '#fff2d2');
    path(x, MARK[9][1], '#fff2d2');
    x.restore();
  },
  tiles(x, w, h) {
    const n = 5,
      g = w * 0.022,
      k = (w - g * (n - 1)) / n;
    [...'CATER'].forEach((l, i) => {
      const X = i * (k + g),
        c = i < 3 ? '#fff2d2' : '#ffb52e';
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(X, 0, k, h, [k * 0.2, k * 0.2]);
      x.fill();
      x.save();
      x.globalCompositeOperation = 'destination-out';
      word(x, l, X + k / 2, h / 2, k * 0.62, h * 0.74, k * 0.165, '#000');
      x.restore();
    });
  },
  penguin(x, w, h) {
    const e = (cx, cy, a, b, c, r = 0) => {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(cx * w, cy * h, a * w, b * h, r, 0, 7);
        x.fill();
      },
      cut = (f) => {
        x.globalCompositeOperation = 'destination-out';
        f();
        x.globalCompositeOperation = 'source-over';
      };
    e(0.15, 0.56, 0.085, 0.2, '#1f52d8', 0.35);
    e(0.86, 0.44, 0.085, 0.2, '#1f52d8', -2.5);
    e(0.5, 0.54, 0.34, 0.45, '#58b9ff');
    cut(() => e(0.5, 0.65, 0.265, 0.31, '#000'));
    e(0.5, 0.66, 0.235, 0.275, '#fff2d2');
    cut(() => {
      e(0.37, 0.31, 0.125, 0.115, '#000');
      e(0.63, 0.31, 0.125, 0.115, '#000');
    });
    e(0.37, 0.31, 0.1, 0.092, '#fff2d2');
    e(0.63, 0.31, 0.1, 0.092, '#fff2d2');
    cut(() => {
      e(0.39, 0.32, 0.042, 0.045, '#000');
      e(0.61, 0.32, 0.042, 0.045, '#000');
      e(0.5, 0.43, 0.115, 0.06, '#000');
    });
    e(0.5, 0.43, 0.085, 0.04, '#ffb52e');
    e(0.34, 0.975, 0.13, 0.026, '#ffb52e');
    e(0.66, 0.975, 0.13, 0.026, '#ffb52e');
  },
};
// box: where it sits on the paper in css px. pitch: width of a track. Returns slots
export function cut(kind, box, left, pitch) {
  const first = Math.max(0, Math.round((box.x - left) / pitch)),
    n = Math.min(TRACKS - first, Math.round(box.w / pitch)),
    k = 6,
    fine = 2,
    w = n * k,
    h = Math.max(8, Math.round(box.h * fine)),
    cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.scale(k, fine * pitch);
  const tall = box.h / pitch;
  kind.startsWith('word:')
    ? word(x, kind.slice(5), n / 2, tall / 2, n * 0.94, tall, n * 0.04, '#000100', 0.42)
    : PICTURES[kind](x, n, tall);
  const d = x.getImageData(0, 0, w, h).data,
    out = [],
    hw = pitch * 0.4;
  const pal = TISSUE.map((c) => [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16),
  ]);
  pal[0] = [0, 0, 0];
  const col = (o) => {
    if (d[o + 3] < 128) return -1;
    let b = 0,
      m = 1e9;
    pal.forEach((p, i) => {
      const q = (p[0] - d[o]) ** 2 + (p[1] - d[o + 1]) ** 2 + (p[2] - d[o + 2]) ** 2;
      if (q < m) {
        m = q;
        b = i;
      }
    });
    return b;
  };
  for (let t = 0; t < n; t++) {
    let c = -1,
      a = 0;
    const X = Math.floor((t + 0.5) * k),
      end = (j) => {
        if (c < 0) return;
        let y0 = a / fine,
          y1 = j / fine;
        if (kind !== 'cloud' && a > 0) y0 += c ? 0.8 : 0;
        if (y1 - y0 < hw * 1.1) {
          if (y1 - y0 < hw * 0.7) return;
          const m = (y0 + y1) / 2;
          y0 = m - hw;
          y1 = m + hw;
        }
        if (y1 - y0 < hw * 2) {
          const m = (y0 + y1) / 2;
          y0 = m - hw;
          y1 = m + hw;
        }
        // a long slot would let the paper tear, so it is left with small bridges
        const L = y1 - y0,
          most = pitch * (kind === 'name' ? 9 : 14),
          parts = Math.max(1, Math.ceil(L / most)),
          gap = Math.max(1.3, pitch * 0.16);
        for (let i = 0; i < parts; i++)
          out.push({
            t: first + t,
            a: box.y + y0 + (L * i) / parts + (i ? gap / 2 : 0),
            b: box.y + y0 + (L * (i + 1)) / parts - (i < parts - 1 ? gap / 2 : 0),
            c,
            n: penta(clamp(LOW + first + t, 31, 91)),
            v: 0.22,
            pic: i ? 2 : 1,
            k: kind,
            q: kind === 'tiles' ? Math.floor(((t + 0.5) / n) * 5) : 0,
          });
      };
    for (let j = 0; j < h; j++) {
      const v = col((j * w + X) * 4);
      if (v !== c) {
        end(j);
        c = v;
        a = j;
      }
    }
    end(h);
  }
  return out;
}

/* The music, written for this roll: a waltz that keeps changing its mind. Beats of paper, notes by number, 60 is middle C */
const CH = {
  C: [36, 48, 52, 55],
  Am: [33, 45, 48, 52],
  F: [41, 48, 53, 57],
  G: [43, 47, 50, 53],
  Dm: [38, 50, 53, 57],
  Em: [40, 47, 52, 55],
  E: [40, 47, 50, 56],
  Bb: [34, 46, 50, 53],
  Fm: [41, 48, 53, 56],
};
const BARS = ['C', 'Am', 'F', 'G', 'C', 'E', 'F', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'Fm', 'G', 'C'];
const TUNE = [
  // one bar each: [beat, note, how long]
  [
    [0, 76, 1.8],
    [2, 79, 0.8],
  ],
  [[0, 72, 2.6]],
  [
    [0, 69, 0.9],
    [1, 72, 0.9],
    [2, 77, 0.9],
  ],
  [
    [0, 74, 1.8],
    [2, 71, 0.8],
  ],
  [
    [0, 76, 0.9],
    [1, 79, 0.9],
    [2, 84, 0.9],
  ],
  [
    [0, 83, 1.4],
    [1.5, 80, 0.4],
    [2, 76, 0.9],
  ],
  [
    [0, 81, 0.9],
    [1, 77, 0.9],
    [2, 72, 0.9],
  ],
  [[0, 74, 2.7]],
  [
    [0, 72, 0.4],
    [0.5, 76, 0.4],
    [1, 81, 1.8],
  ],
  [
    [0, 79, 0.4],
    [0.5, 76, 0.4],
    [1, 71, 1.8],
  ],
  [
    [0, 69, 0.4],
    [0.5, 72, 0.4],
    [1, 77, 0.9],
    [2, 76, 0.9],
  ],
  [[0, 72, 2.6]],
  [
    [0, 74, 0.9],
    [1, 77, 0.9],
    [2, 81, 0.9],
  ],
  [
    [0, 80, 1.8],
    [2, 77, 0.8],
  ],
  [
    [0, 79, 0.4],
    [0.5, 77, 0.4],
    [1, 74, 0.4],
    [1.5, 71, 0.4],
    [2, 67, 0.9],
  ],
  [[0, 72, 2.4]],
];
export function waltz(from, to, beat, busy) {
  const out = [],
    put = (y, n, len, v) => {
      const a = y,
        b = y + Math.max(beat * 0.3, len * beat - beat * 0.16);
      if (b < to && !busy(n - LOW, a - 8, b + 8)) out.push({ t: n - LOW, a, b, c: 0, n, v, pic: 0 });
    };
  for (let bar = 0; from + bar * 3 * beat < to; bar++) {
    const y = from + bar * 3 * beat,
      k = bar % 16,
      round = (bar / 16) | 0,
      c = CH[BARS[k]];
    put(y, c[0], 0.8, 0.5);
    for (const q of [1, 2]) c.slice(1).forEach((n) => put(y + q * beat, n, 0.5, 0.28));
    TUNE[k].forEach(([b, n, l], i) => {
      put(y + b * beat, n, l, 0.62);
      if (round % 2 && !(i % 2)) put(y + b * beat, n - 12, l, 0.4);
      if (round > 1 && k % 4 === 3) put(y + (2 + i * 0.25) * beat, n + 12, 0.22, 0.3);
    });
  }
  return out;
}
// runs up and down the whole keyboard, laid like garlands wherever the paper would be bare
export function garland(from, to, pitch, busy) {
  const out = [],
    L = pitch * 0.95,
    n = Math.floor((to - from) / L);
  if (n < 14) return out;
  const put = (t, y, len, c, v) => {
    t = Math.round(t);
    if (t < 2 || t > TRACKS - 3 || busy(t, y - 6, y + len + 6)) return;
    out.push({ t, a: y, b: y + len, c, n: penta(clamp(LOW + t, 33, 96)), v, pic: 2 });
  };
  for (let i = 0; i < n; i++) {
    const y = from + i * L,
      k = i / n,
      sw = Math.sin(Math.PI * k),
      a = i * 0.115;
    for (const [s, c, o] of [
      [1, 2, 0],
      [-1, 2, 0],
      [1, 3, 0.5],
      [-1, 4, 0.5],
    ]) {
      const t = 43.5 + s * (39 * sw * Math.sin(a + o) + 0);
      if (o ? i % 2 : 1) put(t, y, pitch * (o ? 0.8 : 1.5), c, 0.1);
    }
  }
  return out;
}
export const TILEKEYS = [-4, -2, 0, 2, 4],
  TILENOTES = [53, 57, 60, 64, 67]; // F A C, then E and G on top of it
