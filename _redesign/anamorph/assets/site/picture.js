// What the things add up to. The cloud hangs in the middle of the hall; every stop is a place on the ring round it, and from there the things fill a few shapes, each with the colours allowed inside it.
import { MARK } from './kit/studio.js';

// metres. The sun comes through the west wall (x0): one great window and a tall one on either side of it
export const HALL = {
  x0: -13,
  x1: 11,
  y: 15,
  z0: -15,
  z1: 15,
  eye: 1.65,
  top: 14.3,
  great: { z: 0, a: 6.9, sill: 0.5, spring: 11.6, rise: 2.6 },
  side: { z: 10.7, a: 2, sill: 0.5, spring: 8.6, rise: 2 },
};
// on a phone the things are cut down a little, so that the letters stay crisp
export const SMALLER = 0.7;
export const FRAME = { wide: [1600, 900], tall: [390, 844] };
const rr = (x, X, Y, w, h, a, b = a) => {
  const k = 0.45,
    L = [
      ['M', X + a, Y],
      ['L', X + w - b, Y],
      ['C', X + w - b * k, Y, X + w, Y + b * k, X + w, Y + b],
      ['L', X + w, Y + h - b],
      ['C', X + w, Y + h - b * k, X + w - b * k, Y + h, X + w - b, Y + h],
      ['L', X + a, Y + h],
      ['C', X + a * k, Y + h, X, Y + h - a * k, X, Y + h - a],
      ['L', X, Y + a],
      ['C', X, Y + a * k, X + a * k, Y, X + a, Y],
    ];
  for (const [c, ...p] of L) c === 'M' ? x.moveTo(...p) : c === 'L' ? x.lineTo(...p) : x.bezierCurveTo(...p);
  x.closePath();
};
const poly = (x, p) => {
    p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.closePath();
  },
  fillPoly = (x, p) => {
    x.beginPath();
    poly(x, p);
    x.fill();
  };
// letters w wide and h high; v the thickness of the uprights, t of the bars
const G = {
  P(x, w, h, v, t, b = 0.6 * h) {
    x.beginPath();
    rr(x, 0, 0, w, b, 0.001, Math.min(b / 2, w * 0.46));
    rr(x, v, t, w - v * 2, b - t * 2, 0.001, Math.min(b / 2 - t, w * 0.26));
    x.fill('evenodd');
    x.fillRect(0, 0, v, h);
  },
  R(x, w, h, v, t) {
    G.P(x, w, h, v, t, 0.57 * h);
    fillPoly(x, [
      [w * 0.4, 0.57 * h - t * 0.6],
      [w * 0.4 + v * 1.12, 0.57 * h - t * 0.6],
      [w, h],
      [w - v * 1.16, h],
    ]);
  },
  A(x, w, h, v, t) {
    const a = v * 0.56,
      q = v * 1.08,
      e = (y) => (w / 2 - a) * (1 - y / h) + q,
      y0 = h * (1 - (w / 2 - q) / (w / 2 - a)),
      b0 = 0.655 * h,
      b1 = b0 + t * 0.84;
    x.beginPath();
    poly(x, [
      [w / 2 - a, 0],
      [w / 2 + a, 0],
      [w, h],
      [0, h],
    ]);
    poly(x, [
      [w / 2, y0],
      [w - e(b0), b0],
      [e(b0), b0],
    ]);
    poly(x, [
      [e(b1), b1],
      [w - e(b1), b1],
      [w - q, h],
      [q, h],
    ]);
    x.fill('evenodd');
  },
  V(x, w, h, v) {
    const a = v * 0.56,
      q = v * 1.08,
      y0 = (h * (w / 2 - q)) / (w / 2 - a);
    fillPoly(x, [
      [0, 0],
      [q, 0],
      [w / 2, y0],
      [w - q, 0],
      [w, 0],
      [w / 2 + a, h],
      [w / 2 - a, h],
    ]);
  },
  N(x, w, h, v) {
    x.fillRect(0, 0, v, h);
    x.fillRect(w - v, 0, v, h);
    fillPoly(x, [
      [0, 0],
      [v * 1.12, 0],
      [w, h],
      [w - v * 1.12, h],
    ]);
  },
  C(x, w, h, v, t) {
    const r = Math.min(w * 0.44, h * 0.34);
    x.beginPath();
    rr(x, 0, 0, w, h, r);
    rr(x, v, t, w - v * 2, h - t * 2, Math.max(0.05, r - v * 0.8));
    x.fill('evenodd');
    x.clearRect(w * 0.56, h * 0.34, w * 0.5, h * 0.32);
  },
  G(x, w, h, v, t) {
    const r = Math.min(w * 0.44, h * 0.32),
      y = h * 0.455,
      q = Math.max(0.05, r - v * 0.8);
    x.beginPath();
    rr(x, 0, 0, w, h, r, r * 0.7);
    rr(x, v, t, w - v * 2, h - t * 2, q, q * 0.6);
    x.fill('evenodd');
    x.clearRect(w * 0.5, t * 1.16, w, y - t * 1.16);
    x.fillRect(w * 0.47, y, w * 0.53, t * 0.95);
  },
  T(x, w, h, v, t) {
    x.fillRect(0, 0, w, t);
    x.fillRect(w / 2 - v / 2, 0, v, h);
  },
  E(x, w, h, v, t) {
    x.fillRect(0, 0, v, h);
    for (const y of [0, h / 2 - t * 0.48, h - t]) x.fillRect(0, y, y ? (y > h * 0.7 ? w : w * 0.9) : w, t);
  },
  H(x, w, h, v, t) {
    x.fillRect(0, 0, v, h);
    x.fillRect(w - v, 0, v, h);
    x.fillRect(0, h / 2 - t / 2, w, t);
  },
  I(x, w, h, v) {
    x.fillRect(w / 2 - v / 2, 0, v, h);
  },
};
// each letter on its own sheet, because C and G rub part of themselves out again
let pad;
const put = (x, g, X, Y, w, h, v, t) => {
  const m = x.getTransform(),
    k = Math.abs(m.a),
    q = (pad ||= document.createElement('canvas')),
    W = Math.ceil(w * k) + 4,
    H = Math.ceil(h * k) + 4;
  q.width = W;
  q.height = H;
  const y = q.getContext('2d');
  y.setTransform(k, 0, 0, k, 2, 2);
  y.fillStyle = '#fff';
  G[g](y, w, h, v, t);
  x.drawImage(q, 0, 0, W, H, X - 2 / k, Y - 2 / k, W / k, H / k);
};
const line = (x, s, X, Y, W, h, gap, v, t) => {
  const w = (W - gap * (s.length - 1)) / s.length;
  [...s].forEach((g, i) => put(x, g, X + i * (w + gap), Y, w, h, v, t));
};
const disc = (x, cx, cy, r, r2 = 0) => {
  x.beginPath();
  x.arc(cx, cy, r, 0, 2 * Math.PI);
  if (r2) {
    x.moveTo(cx + r2, cy);
    x.arc(cx, cy, r2, 0, 2 * Math.PI);
  }
  x.fill('evenodd');
};
const bar = (x, a, b, w, cap = 'butt') => {
  x.lineWidth = w;
  x.lineCap = cap;
  x.beginPath();
  x.moveTo(...a);
  x.lineTo(...b);
  x.stroke();
};
const mark = (x, cx, cy, s, on, off = []) => {
  x.save();
  x.translate(cx - s / 2, cy - s / 2);
  x.scale(s / 64, s / 64);
  for (const i of on) x.fill(new Path2D(MARK[i][1]));
  x.globalCompositeOperation = 'destination-out';
  for (const i of off) x.fill(new Path2D(MARK[i][1]));
  x.restore();
};
// Fizz: b body, w white parts, g beak and feet, e eyes
const fizz = (x, cx, cy, s, what) => {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  const E = (a, b, c, d, r = 0) => {
      x.beginPath();
      x.ellipse(a, b, c, d, r, 0, 7);
      x.fill();
    },
    cut = (f) => {
      x.globalCompositeOperation = 'destination-out';
      f();
      x.globalCompositeOperation = 'source-over';
    },
    white = () => {
      E(0, 0.17, 0.235, 0.27);
      E(-0.105, -0.2, 0.125, 0.13);
      E(0.105, -0.2, 0.125, 0.13);
    },
    gold = () => {
      fillPoly(x, [
        [-0.085, -0.13],
        [0.085, -0.13],
        [0, -0.015],
      ]);
      E(-0.13, 0.5, 0.12, 0.05);
      E(0.13, 0.5, 0.12, 0.05);
    };
  if (what === 'b') {
    E(0, 0.02, 0.345, 0.47);
    E(-0.35, 0.1, 0.075, 0.235, 0.42);
    E(0.35, 0.1, 0.075, 0.235, -0.42);
    cut(() => {
      white();
      gold();
    });
  }
  if (what === 'w') {
    white();
    cut(() => {
      gold();
      E(-0.09, -0.2, 0.052, 0.06);
      E(0.09, -0.2, 0.052, 0.06);
    });
  }
  if (what === 'g') gold();
  if (what === 'e') {
    E(-0.09, -0.2, 0.052, 0.06);
    E(0.09, -0.2, 0.052, 0.06);
  }
  x.restore();
};
const wave = (x, X, Y, W, n, a) => {
  x.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    x[i ? 'lineTo' : 'moveTo'](X + W * t, Y + Math.sin(t * n * 6.283) * a * (1 - 0.35 * t));
  }
  x.stroke();
};

const shop = (t, m, z) => [
  {
    f: [0],
    draw: (x) => {
      mark(x, ...m, [1], [2, 8]);
      mark(x, ...m, [7]);
    },
  },
  { f: [1], solid: 1, back: 1, draw: (x) => mark(x, ...m, [2, 8], [7, 9]) },
  {
    f: [3],
    draw: (x) => {
      mark(x, ...m, [0], [1, 8]);
      mark(x, ...m, [9]);
    },
  },
  {
    f: [4],
    solid: 1,
    draw: (x) => {
      x.beginPath();
      rr(x, ...t, t[3] * 0.16);
      x.fill();
    },
  },
  { f: [2], draw: (x) => fizz(x, ...z, 'b') },
  { f: [3], draw: (x) => fizz(x, ...z, 'w') },
  { f: [0, 4], draw: (x) => fizz(x, ...z, 'g') },
  { f: [1], draw: (x) => fizz(x, ...z, 'e') },
];
const inkOut = (x, f) => {
  x.save();
  x.globalCompositeOperation = 'destination-out';
  f();
  x.restore();
};
// an eye behind a magnifying glass. r: the inside of the ring
const almond = (x, cx, cy, r, k = 1) => {
  x.beginPath();
  x.moveTo(cx - r * 0.93 * k, cy + r * 0.06);
  x.bezierCurveTo(
    cx - r * 0.45,
    cy - r * 0.74 * k,
    cx + r * 0.45,
    cy - r * 0.74 * k,
    cx + r * 0.93 * k,
    cy + r * 0.06,
  );
  x.bezierCurveTo(
    cx + r * 0.45,
    cy + r * 0.72 * k,
    cx - r * 0.45,
    cy + r * 0.72 * k,
    cx - r * 0.93 * k,
    cy + r * 0.06,
  );
  x.fill();
};
const lens = (cx, cy, r, w, a, h) => [
  { f: [0, 4], draw: (x) => disc(x, cx, cy, r + w, r) },
  {
    f: [1],
    draw: (x) => {
      bar(
        x,
        [cx + Math.cos(a) * (r + w * 0.9), cy + Math.sin(a) * (r + w * 0.9)],
        [cx + Math.cos(a) * h, cy + Math.sin(a) * h],
        w * 1.9,
        'butt',
      );
      inkOut(x, () => disc(x, cx, cy, r + w));
    },
  },
  {
    f: [3],
    draw: (x) => {
      almond(x, cx, cy, r);
      inkOut(x, () => disc(x, cx, cy, r * 0.44));
      x.save();
      disc(x, cx - r * 0.14, cy - r * 0.15, r * 0.1);
      x.restore();
    },
  },
  {
    f: [2],
    draw: (x) => {
      x.save();
      disc(x, cx, cy, r * 0.44, r * 0.2);
      x.restore();
      inkOut(x, () => disc(x, cx - r * 0.14, cy - r * 0.15, r * 0.1));
    },
  },
  {
    f: [1],
    solid: 1,
    draw: (x) => {
      disc(x, cx, cy, r * 0.2);
      inkOut(x, () => disc(x, cx - r * 0.14, cy - r * 0.15, r * 0.1));
    },
  },
];
// a mouth, wide open. 1 unit is half its width
const P2 = (x, cx, cy, s, d) => {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.fill(new Path2D(d));
  x.restore();
};
const OUT =
    'M-.9-.02C-.78-.24-.52-.6-.28-.64-.15-.66-.07-.59 0-.55.07-.59.15-.66.28-.64.52-.6.78-.24.9-.02.76.42.44.74 0 .74-.44.74-.76.42-.9-.02Z',
  IN = 'M-.71 0C-.5-.27-.26-.4 0-.38.26-.4.5-.27.71 0 .56.34.32.52 0 .52-.32.52-.56.34-.71 0Z',
  TEETH = 'M-.5-.21C-.32-.33-.16-.39 0-.38.16-.39.32-.33.5-.21.47-.12.3-.1 0-.1-.3-.1-.47-.12-.5-.21Z',
  TONGUE = 'M-.36.42C-.3.26-.14.24 0 .29.14.24.3.26.36.42.24.5.12.52 0 .52-.12.52-.24.5-.36.42Z';
const mouth = (cx, cy, s) => [
  {
    f: [0, 4],
    draw: (x) => {
      P2(x, cx, cy, s, OUT);
      inkOut(x, () => P2(x, cx, cy, s, IN));
      P2(x, cx, cy, s, TONGUE);
    },
  },
  {
    f: [1],
    solid: 1,
    draw: (x) => {
      P2(x, cx, cy, s, IN);
      inkOut(x, () => {
        P2(x, cx, cy, s, TEETH);
        P2(x, cx, cy, s, TONGUE);
      });
    },
  },
  { f: [3], draw: (x) => P2(x, cx, cy, s, TEETH) },
];
// a pencil l long and w wide, its point at x, y, and the line it has just drawn
const pencil = (X, Y, a, w, l, ln) => {
  const on = (f) => (x) => {
    x.save();
    x.translate(X, Y);
    x.rotate(a);
    f(x);
    x.restore();
  };
  return [
    { f: [0, 4], draw: on((x) => x.fillRect(-w / 2, -l * 0.84, w, l * 0.84 - w * 1.05)) },
    {
      f: [3],
      draw: on((x) => {
        fillPoly(x, [
          [-w / 2, -w * 1.05],
          [w / 2, -w * 1.05],
          [w * 0.2, -w * 0.42],
          [-w * 0.2, -w * 0.42],
        ]);
        x.fillRect(-w / 2, -l * 0.9, w, l * 0.06);
      }),
    },
    {
      f: [1],
      draw: on((x) =>
        fillPoly(x, [
          [-w * 0.2, -w * 0.42],
          [w * 0.2, -w * 0.42],
          [0, 0],
        ]),
      ),
    },
    {
      f: [2],
      draw: (x) => {
        on((x) => {
          x.beginPath();
          rr(x, -w / 2, -l, w, l * 0.1, w * 0.3, w * 0.3);
          x.fill();
        })(x);
        ln(x);
      },
    },
  ];
};
const scrawl = (x, X, Y, W, n, a, w) => {
  x.lineWidth = w;
  x.lineCap = 'round';
  wave(x, X, Y, W, n, a);
};

const D = Math.PI / 180;
// where you stand: phi, how far round the cloud (0 is south of it, 90 east); R, how far from its middle; F, how long the lens is; cx, cy, where in the frame the middle and the horizon lie
const E = (phi, R, F, cx, cy) => ({ phi: phi * D, R, F, cx, cy });
export const put3 = (e, o = {}) => {
  o.x = Math.sin(e.phi) * e.R;
  o.z = Math.cos(e.phi) * e.R;
  o.y = HALL.eye;
  o.yaw = -e.phi;
  return o;
};
// colours: 0 red to orange, 1 black, 2 blue and green, 3 ivory, 4 yellow, 5 yellow, but small, and black behind. solid: things that fill their own outline first. back: light things may hang behind this sun: the shadow on the wall is the picture; y, z, w, h say where on the wall, in metres
// the two boards the game's letter tiles are painted on, before the bang and after: x, y, w, h in the frame of the studio's stop
export const TILES = {
  wide: [
    [700, 466, 692, 176],
    [690, 482, 862, 140],
  ],
  tall: [
    [16, 270, 358, 96],
    [12, 284, 366, 72],
  ],
};
export const PENGUIN = { wide: [1330, 262, 320], tall: [306, 164, 160] }; // his middle, and how big he is
export const STOPS = {
  wide: [
    {
      id: 'name',
      eye: E(0, 11.6, 1150, 800, 650),
      parts: [
        { f: [0, 4], draw: (x) => line(x, 'PRANAV', 160, 84, 1280, 216, 26, 60, 43) },
        { f: [2, 5], solid: 1, draw: (x) => line(x, 'GARG', 160, 324, 1280, 284, 34, 78, 52) },
      ],
    },
    { id: 'work', eye: E(33, 11.4, 1080, 590, 640), parts: lens(640, 356, 250, 64, 2.55, 560) },
    {
      id: 'studio',
      eye: E(146, 11.2, 1080, 1100, 660),
      parts: shop(TILES.wide[0], [900, 250, 384], PENGUIN.wide),
    },
    { id: 'talks', eye: E(206, 11.4, 1080, 540, 640), parts: mouth(530, 346, 452) },
    {
      id: 'blog',
      eye: E(230, 11.4, 1080, 640, 630),
      parts: pencil(560, 602, -41 * D, 122, 690, (x) => scrawl(x, 560, 634, 720, 4.5, 28, 32)),
    },
    { id: 'links', sun: true, eye: E(270, 9.2, 1400, 560, 742), wall: { z: 1.3, y: 1.35, w: 11.2, h: 4.75 } },
    {
      id: 'cater',
      eye: E(146, 11.2, 1080, 1100, 660),
      parts: shop(TILES.wide[1], [900, 250, 384], PENGUIN.wide),
    },
  ],
  tall: [
    {
      id: 'name',
      eye: E(0, 11.6, 760, 195, 730),
      parts: [
        { f: [0, 4], solid: 1, draw: (x) => line(x, 'PRANAV', 13, 70, 364, 166, 12.5, 13.5, 16) },
        { f: [2, 5], solid: 1, draw: (x) => line(x, 'GARG', 13, 256, 364, 214, 14, 21, 21) },
      ],
    },
    { id: 'work', eye: E(18, 11.4, 780, 195, 790), parts: lens(212, 214, 116, 31, 2.3, 266) },
    {
      id: 'studio',
      eye: E(162, 11.2, 780, 195, 800),
      parts: shop(TILES.tall[0], [116, 156, 196], PENGUIN.tall),
    },
    { id: 'talks', eye: E(180, 11.4, 780, 195, 800), parts: mouth(195, 222, 196) },
    {
      id: 'blog',
      eye: E(198, 11.4, 780, 195, 800),
      parts: pencil(190, 344, -36 * D, 56, 330, (x) => scrawl(x, 40, 374, 320, 4, 15, 16)),
    },
    { id: 'links', sun: true, eye: E(270, 9.2, 840, 141, 430), wall: { z: 1.3, y: 1.5, w: 8.5, h: 3.9 } },
    {
      id: 'cater',
      eye: E(162, 11.2, 780, 195, 800),
      parts: shop(TILES.tall[1], [116, 156, 196], PENGUIN.tall),
    },
  ],
};
export const SUN = [
  [33, 9],
  [26, 8.5],
  [14, 11],
  [6, 13],
  [0, 14],
  [-4, 14.6],
].map((a) => a.map((v) => v * D)); // which way it shines and how high it stands, stop by stop: an evening going by
export const sunAt = (i, o = [0, 0, 0]) => {
  const a = Math.floor(Math.min(i, 4.999)),
    t = Math.min(i, 5) - a,
    y = SUN[a][0] + (SUN[a + 1][0] - SUN[a][0]) * t,
    e = SUN[a][1] + (SUN[a + 1][1] - SUN[a][1]) * t;
  o[0] = -Math.cos(y) * Math.cos(e);
  o[1] = Math.sin(e);
  o[2] = Math.sin(y) * Math.cos(e);
  return o;
}; // towards the sun
export const drawName = (x, h) => {
  const k = h.h / 4.75,
    a = 1.98 * k,
    g = 0.28 * k;
  line(x, 'PRANAV', 0, 0, h.w, a, 0.23 * k, 0.46 * k, 0.41 * k);
  line(x, 'GARG', 0, a + g, h.w, h.h - g - a, 0.3 * k, 0.64 * k, 0.45 * k);
}; // in metres, for the shadow
