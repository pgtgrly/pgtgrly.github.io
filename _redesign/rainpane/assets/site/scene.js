// One window, one night. Scrolling turns the hours from nine in the evening to sunrise; a finger, yours or nobody's, writes on the fogged glass; the rain does the rest.
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { of } from './words.js';
import { Town, atlas } from './town.js';
import { Glass } from './glass.js';
import { Drops } from './drops.js';
import { sounds } from './sound.js';
import { Sill } from './sill.js';

const root = document.documentElement,
  cv = document.querySelector('.pane'),
  band = cv.dataset.pane === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const gx = new Glass(cv),
  gl = gx.gl,
  water = new Drops(),
  snd = sounds(),
  r = rng(21),
  sill = band ? null : new Sill(gx, rng(77), snd),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (soft && !still && !pinned) gx.scale = innerWidth < innerHeight ? 0.55 : 0.45;
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  document.documentElement.classList.remove('lit', 'drawn');
});
cv.addEventListener('webglcontextrestored', () => location.reload());
let W = 0,
  H = 0,
  A = 1,
  pin = pinned ? +q.get('u') : null,
  t = 0,
  u = 0,
  seen = -9,
  flash = 0,
  black = 0,
  icy = 0,
  dpr = 1;

/* the hours */
const HOURS = [
    // sky above, sky at the end of the street, lamps, lit windows, sun [height, strength], rain, how bright the fog is, its colour, how much of the town's colour it takes, exposure
    {
      top: [0.004, 0.017, 0.072],
      hor: [0.05, 0.115, 0.3],
      lamp: [1.5, 0.74, 0.26],
      win: 0.62,
      sun: [-0.02, 0.1],
      rain: 0.75,
      lum: 0.29,
      fog: [0.68, 0.98, 1.46],
      glow: 0.6,
      ex: 1.0,
    },
    {
      top: [0.003, 0.005, 0.02],
      hor: [0.026, 0.02, 0.078],
      lamp: [1.5, 0.74, 0.28],
      win: 0.62,
      sun: [-0.3, 0],
      rain: 0.95,
      lum: 0.235,
      fog: [0.86, 0.91, 1.46],
      glow: 0.75,
      ex: 1.0,
    },
    {
      top: [0.004, 0.004, 0.012],
      hor: [0.036, 0.016, 0.046],
      lamp: [1.35, 0.66, 0.25],
      win: 0.46,
      sun: [-0.3, 0],
      rain: 1.3,
      lum: 0.24,
      fog: [1.0, 0.94, 1.22],
      glow: 0.7,
      ex: 1.0,
    },
    {
      top: [0.007, 0.009, 0.022],
      hor: [0.034, 0.042, 0.08],
      lamp: [1.35, 0.72, 0.3],
      win: 0.2,
      sun: [-0.3, 0],
      rain: 1.5,
      lum: 0.225,
      fog: [0.78, 1.01, 1.2],
      glow: 0.6,
      ex: 1.0,
    },
    {
      top: [0.018, 0.038, 0.15],
      hor: [0.25, 0.13, 0.23],
      lamp: [0.95, 0.55, 0.26],
      win: 0.2,
      sun: [-0.04, 0.22],
      rain: 0.18,
      lum: 0.31,
      fog: [1.0, 0.95, 1.28],
      glow: 0.4,
      ex: 0.95,
    },
    {
      top: [0.24, 0.42, 0.82],
      hor: [1.3, 0.76, 0.38],
      lamp: [0.02, 0.015, 0.01],
      win: 0.03,
      sun: [0.095, 1],
      rain: 0,
      lum: 0.27,
      fog: [0.95, 0.97, 1.12],
      glow: 0.4,
      ex: 0.84,
    },
  ],
  now = {};
const hour = (u) => {
  const i = Math.min(4, Math.floor(u)),
    f = smooth(0.15, 0.85, u - i);
  for (const k in HOURS[0]) {
    const a = HOURS[i][k],
      b = HOURS[i + 1][k];
    now[k] = Array.isArray(a) ? a.map((v, j) => mix(v, b[j], f)) : mix(a, b, f);
  }
  return now;
};

const town = new Town();
gx.put(gx.atlas, atlas(), true);

/* the sign across the street: the studio's mark, as big as a floor of the building */
const sign = { at: [0.3, 0.13, 0.19, 0.19], gain: 0, moving: false },
  signC = document.createElement('canvas');
signC.width = signC.height = 512;
const mark = new Image();
mark.src = '/assets/site/studio-mark.svg';
const drawSign = () => {
  const x = signC.getContext('2d');
  x.clearRect(0, 0, 512, 512);
  x.drawImage(mark, 8, 8, 496, 496);
  gx.put(gx.signT, signC, true);
  gx.stale = true;
};
const marked = mark.decode().then(drawSign, () => {});
{
  const c = document.createElement('canvas'),
    n = 160;
  c.width = n * 5;
  c.height = n;
  const x = c.getContext('2d');
  x.strokeStyle = '#f00';
  x.lineWidth = 19;
  x.lineCap = x.lineJoin = 'round';
  [...'CATER'].forEach((k, i) => {
    const [w, st] = of(k),
      h = 88;
    for (const s of st) {
      x.beginPath();
      s.forEach((p, j) =>
        x[j ? 'lineTo' : 'moveTo'](n * (i + 0.5) + (p[0] - w / 2) * h, n * 0.5 - (p[1] - 0.5) * h),
      );
      x.stroke();
    }
  });
  gx.put(gx.abc, c);
}

/* handwriting: the letters are lines, and no two come out quite alike */
const parts = $$('.part'),
  text = document.createElement('canvas'),
  tx = text.getContext('2d');
let ts = 1;
const wob = (i, j) => {
  const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};
function write(e) {
  const b = e.getBoundingClientRect(),
    lines = e.dataset.write.split('|'),
    gap = 0.26,
    right = false,
    name = e.classList.contains('name'),
    wide = (l) => [...l].reduce((a, c) => a + of(c)[0] + gap, -gap),
    ww = Math.max(...lines.map(wide));
  let same = Math.min(
    b.width / (ww + 0.2),
    b.height / (lines.length * 1.0 + (lines.length - 1) * 0.36 + 0.22),
  );
  if (!name) same = Math.min(same, innerHeight * 0.19);
  else if (W >= H * 0.95) {
    const n = $('.note', e.parentElement).getBoundingClientRect();
    same = Math.min(
      b.width / (wide(lines[0]) + 0.2),
      b.height / 2.62,
      Math.max((n.top - b.top) / 2.62, (b.right - n.right - 36) / wide(lines[1])),
    );
  }
  const out = [],
    ky = name && W < H * 0.95 ? 1.62 : 1,
    hs = lines.map((l) =>
      name && W < H * 0.95 ? Math.min(b.width / (wide(l) + 0.2), (b.height * 0.5) / ky) : same,
    );
  let y = b.top + (name ? (ky > 1 ? same * 0.1 : same * 0.1) : same * 0.12),
    id = lines[0].length;
  lines.forEach((l, li) => {
    const h = hs[li];
    let x =
      b.left +
      (name
        ? W < H * 0.95
          ? (b.width - wide(l) * h) / 2
          : li
            ? b.width - wide(l) * h - h * 0.06
            : h * 0.06
        : h * 0.1);
    for (const c of l) {
      id++;
      const cap = 1,
        [w, st] = of(c),
        k = h,
        rot = wob(id, 1) * 0.1,
        dy = wob(id, 2) * 0.07 * h,
        big = 1 + wob(id, 3) * 0.08;
      for (const [si, s] of st.entries()) {
        const cx = w / 2,
          pts = [];
        let last = null;
        for (const p of s) {
          const n = last ? Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / 0.07)) : 1;
          for (let i = 1; i <= n; i++) {
            const f = i / n,
              px = last ? mix(last[0], p[0], f) : p[0],
              py = last ? mix(last[1], p[1], f) : p[1],
              lx = (px - cx) * big,
              ly = (py - 0.5) * big,
              a = pts.length * 0.31 + id * 3 + si;
            pts.push([
              x + (cx + lx * Math.cos(rot) - ly * Math.sin(rot) + 0.1 * ly + Math.sin(a) * 0.01) * k,
              y +
                dy +
                h * ky -
                k * ky * (0.5 + ly * Math.cos(rot) + lx * Math.sin(rot) + Math.cos(a * 1.3) * 0.009),
            ]);
          }
          last = p;
        }
        out.push({
          p: pts,
          w: h * (name ? 0.172 : 0.16) * mix(1, 0.9, 1 - cap) * (1 + wob(id, si + 5) * 0.12),
        });
      }
      x += (w + gap) * k;
    }
    y += h * (name ? (ky > 1 ? ky + 0.3 : 1.34) : 1.36);
  });
  return out;
}

/* little drawings, by the same finger. 0..1 in a square, y down */
const ring = (x, y, a, b = a, s = -90, e = 280, n = 34) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = ((s + ((e - s) * i) / n) / 360) * TAU;
    return [x + a * Math.cos(k), y + b * Math.sin(k)];
  });
const curve = (p) =>
  p.flatMap((b, i) => {
    if (!i) return [b];
    const a = p[i - 1],
      o = p[i - 2] || a,
      c = p[i + 1] || b;
    return [0.25, 0.5, 0.75, 1].map((t) =>
      [0, 1].map(
        (k) =>
          0.5 *
          (2 * a[k] +
            (b[k] - o[k]) * t +
            (2 * o[k] - 5 * a[k] + 4 * b[k] - c[k]) * t * t +
            (3 * a[k] - o[k] - 3 * b[k] + c[k]) * t ** 3),
      ),
    );
  });
const DOODLE = {
  lens: {
    s: [
      ring(0.42, 0.4, 0.27),
      [
        [0.615, 0.6],
        [0.86, 0.86],
      ],
    ],
    full: [[0.42, 0.4, 0.215]],
  },
  hole: { s: [ring(0.5, 0.5, 0.46, 0.46, -100, 262, 110)], full: [[0.5, 0.5, 0.455]] },
  sun: {
    s: [
      ring(0.5, 0.5, 0.3, 0.3, -90, 272),
      ...Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * TAU + 0.2;
        return [
          [0.5 + Math.cos(a) * 0.37, 0.5 + Math.sin(a) * 0.37],
          [0.5 + Math.cos(a) * (0.46 + (i % 2) * 0.05), 0.5 + Math.sin(a) * (0.46 + (i % 2) * 0.05)],
        ];
      }),
    ],
    full: [[0.5, 0.5, 0.295]],
  },
  bomb: {
    s: [
      ring(0.42, 0.6, 0.27, 0.27, -50, 305),
      [
        [0.6, 0.38],
        [0.66, 0.28],
        [0.76, 0.24],
      ],
      [
        [0.83, 0.1],
        [0.83, 0.3],
      ],
      [
        [0.745, 0.15],
        [0.915, 0.25],
      ],
      [
        [0.915, 0.15],
        [0.745, 0.25],
      ],
      [
        [0.52, 0.43],
        [0.45, 0.53],
        [0.55, 0.58],
        [0.47, 0.7],
      ],
      ring(0.31, 0.56, 0.022, 0.03, 0, 360, 8),
      ring(0.41, 0.6, 0.0, 0.0, 0, 10, 1),
    ],
  },
  fizz: {
    s: [
      ring(0.5, 0.5, 0.3, 0.42, -200, 190, 44),
      [
        [0.285, 0.74],
        ...ring(0.4, 0.3, 0.115, 0.115, 150, 330, 10),
        [0.5, 0.3],
        ...ring(0.6, 0.3, 0.115, 0.115, 210, 390, 10),
        [0.715, 0.74],
      ],
      ring(0.405, 0.29, 0.02, 0.028, 0, 360, 8),
      ring(0.595, 0.29, 0.02, 0.028, 0, 360, 8),
      [
        [0.43, 0.4],
        [0.5, 0.47],
        [0.57, 0.4],
        [0.43, 0.4],
      ],
      [
        [0.205, 0.46],
        [0.05, 0.3],
        [0.12, 0.52],
        [0.21, 0.6],
      ],
      [
        [0.795, 0.46],
        [0.95, 0.6],
        [0.84, 0.68],
        [0.79, 0.64],
      ],
      [
        [0.34, 0.95],
        [0.44, 0.92],
      ],
      [
        [0.56, 0.92],
        [0.66, 0.95],
      ],
    ],
    k: 1,
  },
  mic: {
    s: [
      [
        [0.36, 0.26],
        ...ring(0.5, 0.24, 0.14, 0.14, 180, 360, 12),
        [0.64, 0.42],
        ...ring(0.5, 0.42, 0.14, 0.14, 0, 180, 12),
        [0.36, 0.26],
      ],
      ring(0.5, 0.42, 0.24, 0.24, 170, 10, 20),
      [
        [0.5, 0.66],
        [0.5, 0.84],
      ],
      [
        [0.34, 0.86],
        [0.66, 0.86],
      ],
      [
        [0.12, 0.22],
        [0.06, 0.34],
        [0.12, 0.46],
      ],
      [
        [0.88, 0.22],
        [0.94, 0.34],
        [0.88, 0.46],
      ],
    ],
  },
  umbrella: {
    s: [
      [...ring(0.5, 0.48, 0.36, 0.32, 180, 360, 22)],
      [
        [0.14, 0.48],
        [0.26, 0.42],
        [0.38, 0.48],
        [0.5, 0.42],
        [0.62, 0.48],
        [0.74, 0.42],
        [0.86, 0.48],
      ],
      [
        [0.5, 0.16],
        [0.5, 0.1],
      ],
      [[0.5, 0.48], [0.5, 0.8], ...ring(0.43, 0.8, 0.07, 0.07, 0, 180, 9)],
    ],
  },
  bird: {
    s: [
      curve([
        [0.94, 0.37],
        [0.85, 0.33],
        [0.8, 0.24],
        [0.69, 0.2],
        [0.58, 0.27],
        [0.47, 0.39],
        [0.28, 0.49],
        [0.03, 0.56],
        [0.05, 0.65],
        [0.27, 0.65],
        [0.42, 0.76],
        [0.58, 0.79],
        [0.74, 0.7],
        [0.82, 0.55],
        [0.84, 0.43],
        [0.94, 0.37],
      ]),
      curve([
        [0.6, 0.43],
        [0.62, 0.56],
        [0.5, 0.64],
        [0.26, 0.6],
      ]),
      ring(0.725, 0.335, 0.012, 0.014, 0, 360, 8),
      [
        [0.54, 0.8],
        [0.52, 0.94],
        [0.61, 0.94],
      ],
      [
        [0.64, 0.78],
        [0.63, 0.92],
        [0.72, 0.92],
      ],
    ],
  },
  heart: {
    s: [
      [
        [0.5, 0.82],
        ...ring(0.3, 0.36, 0.2, 0.2, 150, 345, 14),
        ...ring(0.7, 0.36, 0.2, 0.2, 195, 390, 14),
        [0.5, 0.82],
      ],
    ],
  },
  smile: {
    s: [
      ring(0.5, 0.5, 0.36),
      ring(0.38, 0.42, 0.02, 0.04, 0, 360, 8),
      ring(0.62, 0.42, 0.02, 0.04, 0, 360, 8),
      ring(0.5, 0.52, 0.2, 0.18, 20, 160, 12),
    ],
  },
  fish: {
    s: [
      [
        [0.12, 0.34],
        [0.26, 0.5],
        ...ring(0.52, 0.5, 0.28, 0.2, 180, 360, 14),
        ...ring(0.52, 0.5, 0.28, 0.2, 0, 180, 14),
        [0.12, 0.68],
      ],
      ring(0.68, 0.45, 0.015, 0.02, 0, 360, 8),
    ],
  },
  boat: {
    s: [
      [
        [0.14, 0.58],
        [0.26, 0.78],
        [0.74, 0.78],
        [0.86, 0.58],
        [0.14, 0.58],
      ],
      [
        [0.5, 0.58],
        [0.5, 0.16],
        [0.78, 0.5],
        [0.5, 0.5],
      ],
    ],
  },
};
const doodle = (name, x, y, s, w) => {
  const D = DOODLE[name],
    m = D.s.map((p, i) => ({
      p: p.map(([a, b], j) => {
        const q = name === 'hole' ? 0.003 : 0.012;
        return [x + (a + wob(i + 3, j) * q) * s, y + (b + wob(j, i + 9) * q) * s];
      }),
      w,
    }));
  m.full = (D.full || []).map(([a, b, c]) => [x + a * s, y + b * s, c * s]);
  return m;
};
const run = (s) => {
  let l = 0;
  for (let i = 1; i < s.p.length; i++) l += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
  return Math.max(l, s.w);
};

/* what is on the glass now, and how far the finger has got */
const P = {
  i: -1,
  strokes: [],
  total: 0,
  at: 0,
  notes: [],
  full: [],
  done: false,
  hold: 0,
  fade: 1,
  tiles: null,
};
const wipes = new Float32Array(480);
let nw = 0;
function words(e) {
  const out = [],
    range = document.createRange(),
    walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode,
      st = getComputedStyle(n.parentElement),
      font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`,
      re = /\S+/g;
    let m;
    while ((m = re.exec(n.data))) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const b = range.getBoundingClientRect();
      if (b.width) out.push([m[0], b.left, b.top + b.height / 2, font, b]);
    }
  }
  return out;
}
function open(i, first) {
  P.i = i;
  P.feet = null;
  const g = parts[i].firstElementChild;
  if (i === 5) sill.layout(W, H, tall(), $('.note', g).getBoundingClientRect());
  parts.forEach((p, k) => p.firstElementChild.classList.toggle('on', k === i));
  P.strokes = [];
  P.full = [];
  P.tiles = null;
  const h = $('.write', g);
  P.strokes.push(...write(h));
  const cap = P.strokes[0].w;
  P.head = P.strokes.length;
  const d = $('.doodle', g);
  if (d && d.dataset.doodle) {
    const b = d.getBoundingClientRect(),
      s = Math.min(b.width, b.height) * (tall() ? 0.92 : 0.82);
    const name = d.dataset.doodle,
      k = DOODLE[name].k || 1;
    let fz = [],
      S = s,
      x = b.left + (b.width - s) / 2,
      y = b.top + (b.height - s) / 2;
    if (name === 'hole') {
      const z = Math.min(b.width * 0.168, H * 0.108),
        R = Math.min(b.width * (tall() ? 0.3 : 0.4), (b.height - z * (tall() ? 1.5 : 1.8)) / 2),
        V = gx.view,
        cx = b.right - R * 1.06,
        cy = b.top + R * 1.06,
        row = b.bottom - z * 0.62,
        F = tall()
          ? Math.min(b.width - R * 1.94, (b.height - z) * 0.84)
          : Math.min(b.width - R * 1.78, H * 0.33);
      SIGN_AT = [
        ((cx / W) * 2 - 1) * V[2] + V[0],
        (1 - (cy / H) * 2) * V[3] + V[1],
        (R / H) * 2 * V[3],
        (R / H) * 2 * V[3],
      ];
      S = R * 2.26;
      x = cx - S / 2;
      y = cy - S / 2;
      const Q = (P.tiles = {
        z: z / H,
        x: (b.left + z * 0.55 + Math.max(0, (b.width - z * 5.66) * (tall() ? 0.5 : 0.12))) / H,
        y: row / H,
        from: [cx / H, cy / H],
        w: 0,
        was: 0,
        hop: 9,
        er: still || pinned ? 9 : -1,
        tap: [9, 9, 9, 9, 9],
        t: 0,
      });
      fz = doodle(
        'fizz',
        Q.x * H + z * 0.5 - F * 0.5,
        row - z * 0.47 - F * 0.955,
        F,
        Math.max(4.6, F * 0.042),
      );
      fz.forEach((s) => (s.dry = 1));
    }
    if (name === 'sun') {
      const V = gx.view;
      S = H * (tall() ? 0.3 : 0.32);
      x = (((0.016 - V[0]) / V[2]) * 0.5 + 0.5) * W - S / 2;
      y = (0.5 - ((0.095 - V[1]) / V[3]) * 0.5) * H - S / 2;
    }
    if (name === 'sun' && !tall()) {
      const n = $('.note', g).getBoundingClientRect(),
        y0 = Math.max(...P.strokes.flatMap((z) => z.p.map((p) => p[1]))) + H * 0.035,
        s2 = Math.min(H * 0.4, (n.top - y0 - H * 0.03) / 0.8),
        x1 = H * sill.panes[0][2];
      if (s2 > H * 0.16)
        P.strokes.push(...doodle('bird', x1 * 0.56 - s2 * 0.5, y0 - s2 * 0.15, s2, cap * 0.62));
    }
    const m = doodle(name, x, y, S * k, Math.max(9, Math.min(s * 0.042, cap)));
    P.strokes.push(...m, ...fz);
    P.full = m.full;
  }
  P.total = P.strokes.reduce((a, s) => a + run(s), 0);
  P.at = 0;
  P.done = false;
  P.hold = 1;
  P.t = 0;
  P.clean = first ? 0 : 0.75;
  P.notes = $$('[data-text]', g).map((e) => ({ e, w: words(e), b: e.getBoundingClientRect() }));
  water.keep = P.notes.flatMap((n) => {
    const f = n.w;
    if (!f.length) return [];
    const x0 = Math.min(...f.map((w) => w[4].left)),
      x1 = Math.max(...f.map((w) => w[4].right)),
      y0 = Math.min(...f.map((w) => w[4].top)),
      y1 = Math.max(...f.map((w) => w[4].bottom));
    n.r = [x0, y0, x1, y1];
    return n.e.classList.contains('top')
      ? f.map((w) => [(w[4].left - 9) / H, (w[4].top - 5) / H, (w[4].right + 9) / H, (w[4].bottom + 5) / H])
      : [[(x0 - 16) / H, (y0 - 12) / H, (x1 + 16) / H, (y1 + 12) / H]];
  });
  {
    const y = P.strokes.slice(0, P.head).flatMap((z) => z.p),
      xs = y.map((p) => p[0]),
      ys = y.map((p) => p[1]);
    water.calm = [
      [
        Math.min(...xs) / H - 0.03,
        Math.min(...ys) / H - 0.04,
        Math.max(...xs) / H + 0.03,
        Math.max(...ys) / H + 0.03,
      ],
    ];
  }
  draw(0);
}
const tall = () => W < H * 0.95;
function draw(k) {
  const x = tx;
  x.setTransform(ts, 0, 0, ts, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  if (P.i < 0) return;
  x.globalCompositeOperation = 'lighter';
  x.lineCap = x.lineJoin = 'round';
  // breath: where the small print goes, the mist is thick for a hand's breadth around
  for (const n of P.notes) {
    if (!n.r) continue;
    const top = n.e.classList.contains('top'),
      far = 4000;
    x.save();
    x.fillStyle = '#0f0';
    x.shadowOffsetX = far * ts;
    for (const [a, b, c, d] of top ? n.w.map((w) => [w[4].left, w[4].top, w[4].right, w[4].bottom]) : [n.r])
      for (const [p, g, z] of top
        ? [
            [8, 16, 150],
            [14, 60, 120],
          ]
        : [
            [14, 40, 90],
            [34, 110, 100],
            [70, 220, 110],
          ]) {
        x.shadowColor = `rgb(0,${z},0)`;
        x.shadowBlur = g * ts;
        x.beginPath();
        x.roundRect(a - p - far, b - p * 0.7, c - a + p * 2, d - b + p * 1.4, p + 14);
        x.fill();
      }
    x.restore();
  }
  let left = k * P.total;
  for (const [col, wide] of [
    ['#00006a', 1.14],
    ['#0000ff', 0.84],
  ]) {
    left = k * P.total;
    x.strokeStyle = col;
    for (const s of P.strokes) {
      if (left <= 0) break;
      const l = run(s);
      x.lineWidth = s.w * wide;
      x.beginPath();
      x.moveTo(...s.p[0]);
      let g = 0;
      for (let i = 1; i < s.p.length; i++) {
        const d = Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
        if (g + d > left) {
          const f = (left - g) / d;
          x.lineTo(mix(s.p[i - 1][0], s.p[i][0], f), mix(s.p[i - 1][1], s.p[i][1], f));
          P.tip = [mix(s.p[i - 1][0], s.p[i][0], f), mix(s.p[i - 1][1], s.p[i][1], f)];
          break;
        }
        x.lineTo(...s.p[i]);
        g += d;
      }
      if (s.p.length < 3) x.lineTo(s.p[0][0] + 0.1, s.p[0][1]);
      x.stroke();
      left -= l;
    }
  }
  if (k >= 1)
    for (const [a, b, c] of P.full) {
      x.globalCompositeOperation = 'lighten';
      x.fillStyle = '#000088';
      x.beginPath();
      x.arc(a, b, c, 0, TAU);
      x.fill();
    }
  gx.put(gx.text, text);
}
// water gathers at the foot of a stroke, and then it goes
const drip = (n, now_) => {
  const all = P.strokes.slice(0, P.head),
    feet = (P.feet ||= P.strokes
      .filter((s) => !s.dry)
      .map((s) => s.p.reduce((a, b) => (b[1] > a[1] ? b : a)).concat(s.w))
      .filter(
        (f) =>
          !all.some((s) =>
            s.p.some((p, k) => {
              const o = s.p[Math.max(0, k - 1)],
                y = (p[1] + o[1]) / 2;
              return (
                Math.min(p[0], o[0]) - f[2] * 1.1 < f[0] &&
                Math.max(p[0], o[0]) + f[2] * 1.1 > f[0] &&
                y > f[1] + f[2] &&
                y < f[1] + H * 0.3
              );
            }),
          ),
      ));
  for (let i = 0; i < n; i++) {
    const f = feet[(r() * feet.length) | 0];
    if (!f || water.dry(f[0] / H, (f[1] + f[2]) / H)) continue;
    water.drop(
      (f[0] + (r() - 0.5) * f[2] * 0.6) / H,
      (f[1] + f[2] * 0.42) / H,
      mix(0.0045, 0.0085, r()) * clamp(f[2] / H / 0.02, 0.75, 1.5),
      { wait: now_ ? r() * 1.5 : r() * 7, slow: 0.03 + r() * 0.1, odd: 0.4 },
    );
  }
};

/* where the mist is thin enough to show the lamps: [across, down, half width, half height], for a wide pane and a tall one */
const THIN = [
    [
      [0.74, 0.97, 0.46, 0.3],
      [0.24, 0.97, 0.4, 0.25],
      [0.76, 0.98, 0.46, 0.25],
      [0.22, 0.99, 0.4, 0.22],
      [0.76, 0.98, 0.42, 0.26],
      [0.24, 0.5, 0.36, 0.22],
    ],
    [
      [0.56, 0.625, 0.6, 0.15],
      [0.1, 0.6, 0.4, 0.11],
      [0.55, 0.605, 0.62, 0.085],
      [0.98, 0.57, 0.42, 0.1],
      [0.98, 0.46, 0.45, 0.12],
      [0.5, 0.15, 0.5, 0.1],
    ],
  ],
  thin = [...THIN[0][0]];
// the magnifier looks for something, and stays with it: a car, a tram, somebody's umbrella
const aim = [0.5, 0.4];
let prey = null;
const seek = (dt) => {
  if (P.i !== 1) {
    prey = null;
    return;
  }
  const V = gx.view,
    to = (p) => [
      (((p[0] - 1.2) / p[2] - V[0]) / V[2]) * 0.5 + 0.5,
      (((p[1] - 10.5) / p[2] - V[1]) / V[3]) * 0.5 + 0.5,
    ],
    where = () => [
      prey.s ? prey.s * prey.x * town.K : (prey.away ? 1 : -1) * (prey.out ? 5.7 : 3.0),
      prey.s ? 1.4 : 0.9,
      prey.z,
    ];
  if (!prey || prey.z < 30 || prey.z > 95) {
    const L = town.cars.filter((c, i) => c.z > 34 && c.z < 85 && i < 18 && !(c.out && town.K < 1));
    prey = L[0] || town.folk.find((f) => f.z > 32 && f.z < 60) || town.folk[0];
  }
  const a = to(where()),
    k = still || pinned ? 1 : Math.min(1, dt * 1.8);
  aim[0] = mix(aim[0], a[0], k);
  aim[1] = mix(aim[1], a[1] + 0.012, k);
};
// lightning: one crooked line, twice in a blink, and long pauses between
// the pane is shown once the card has really finished the first picture; until then the plain words stand there
let drawn = 0,
  seenIt;
const pic = new Promise((k) => (seenIt = k)),
  shown = () => {
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const look = () => {
      if (gl.isContextLost()) return;
      if (!f || gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) {
        root.classList.add('drawn');
        seenIt();
      } else setTimeout(look, 30);
    };
    setTimeout(look, 30);
  };
let clap = -1,
  nextClap = 3;
const storm = (dt) => {
  const near = smooth(0.75, 0.3, Math.abs(u - 3));
  if (still || pinned) {
    if (near > 0.5 && !band) {
      if (!town.bolt) town.strike(tall() ? 0.05 : -0.13);
      town.bolt.g = 0.8;
      flash = Math.max(flash, 0.13);
    } else town.bolt = null;
    return;
  }
  if (clap >= 0) {
    clap += dt;
    const g = Math.exp(-clap * 7) + (clap > 0.16 ? 0.7 * Math.exp(-(clap - 0.16) * 5) : 0);
    town.bolt.g = g;
    flash = Math.max(flash, g * 0.34);
    if (clap > 1.6) {
      clap = -1;
      town.bolt = null;
    }
  } else if (near > 0.4 && (nextClap -= dt) < 0) {
    nextClap = 9 + r() * 7;
    clap = 0;
    town.strike(mix(-0.06, 0.1, r()));
    snd.thunder(0.7 + r() * 1.6);
  }
};
// a fingertip pushes the water to the sides and to the end of the stroke, where it stands in beads
const squeeze = () => {
    for (const s of P.strokes) {
      const R = s.w / H / 2;
      for (let i = 1; i < s.p.length; i++) {
        const a = s.p[i - 1],
          b = s.p[i],
          x = b[0] / H,
          y = b[1] / H,
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          nx = -(b[1] - a[1]) / l,
          ny = (b[0] - a[0]) / l;
        water.rub(a[0] / H, a[1] / H, x, y, R * 0.92, 1, 1);
        water.near(x, y, R * 1.15, (d) => {
          d.gone = 1;
        });
        s.edge ||= [];
        for (const k of [-1, 1])
          if (r() < 0.62)
            s.edge.push([
              x + nx * k * R * mix(0.98, 1.14, r()),
              y + ny * k * R * mix(0.98, 1.14, r()),
              R * mix(0.045, 0.16, r() ** 2),
            ]);
      }
      const e = s.p.at(-1);
      for (let k = 0; k < 4; k++)
        (s.edge ||= []).push([
          e[0] / H + (r() - 0.5) * R * 1.8,
          e[1] / H + R * mix(0.5, 1.1, r()),
          R * mix(0.1, 0.24, r()),
        ]);
    }
  },
  beads = () => {
    for (const s of P.strokes) {
      for (const [x, y, R] of s.edge || []) if (!water.dry(x, y)) water.bead(x, y, Math.min(R, 0.004));
      s.edge = null;
    }
  };

/* one moment */
const place = () => {
  if (band) return 1;
  if (pin != null) return pin;
  let i = 0;
  const y = scrollY;
  while (i < 5 && y >= tops[i + 1] - 1) i++;
  const f = i < 5 ? clamp((y - tops[i]) / (tops[i + 1] - tops[i])) : 0;
  return i + (reduced ? (f > 0.6 ? 1 : 0) : f);
};
let tops = [],
  cityKey = '',
  nextDrip = 6,
  idle = 0,
  doodles = 0,
  dark = 0,
  boomAt = -99;
const go = (k) => scrollTo({ top: tops[k] + (k ? 4 : 0), behavior: reduced ? 'instant' : 'smooth' });
// the sign throws an E and an R after CAT; every time after that the five letters come down as another word
const WORDS = ['CATER', 'CRATE', 'TRACE', 'REACT', 'CARET'],
  slot = (w, k) => WORDS[w].indexOf('CATER'[k]);
function boom() {
  const T = P.tiles;
  if (T) {
    if (T.er < 0) T.er = 0;
    else {
      T.was = T.w;
      T.w = (T.w + 1) % 5;
      T.hop = 0;
    }
  }
  boomAt = t;
  P.blown = 1;
  if (still) {
    if (T) {
      T.er = T.hop = 9;
    }
    run_(2);
    return;
  }
  flash = 1;
  black = 1;
  dark = 1.5;
  water.shake();
  snd.bang();
}
function step(dt, blind) {
  t += dt;
  const to = place(),
    was = u;
  u = seen < -1 || still ? to : u + (to - u) * Math.min(1, dt * 4);
  seen = u;
  const n = hour(clamp(u, 0, 5)),
    i = Math.round(u),
    away = Math.abs(u - i);
  if (!band) {
    if (P.i !== i && (away < 0.38 || P.i < 0)) {
      if (P.i < 0 || P.fade <= 0.02 || still) {
        open(i);
        P.fade = 1;
      }
    }
    const leave = P.i !== i || away > 0.4;
    P.fade = clamp(P.fade + (leave ? -dt * 3.2 : dt * 4));
    if (still && P.i === i) P.fade = 1;
    if (P.clean > 0)
      for (const [a, b, c, d] of water.keep) {
        const h = (d - b) / 2,
          n = Math.max(1, Math.ceil(h / 0.05));
        for (let j = 0; j < n; j++) {
          const y = b + ((j + 0.5) * (d - b)) / n;
          const i = nw++ * 8;
          if (i < wipes.length) wipes.set([a, y, c, y, (h / n) * 1.15, Math.min(0.6, dt * 9), 0, 0], i);
        }
      }
    P.clean = Math.max(0, P.clean - dt);
    if (P.fade > 0.3 && P.i === i && !P.done && P.clean < 0.2) {
      P.at += dt * (P.i ? 1 / 1.7 : 1 / 2.3) * (still ? 99 : 1);
      draw(Math.min(1, P.at));
      if (P.at >= 1) {
        P.done = true;
        P.t = 0;
        squeeze();
        P.beads = 1;
        drip(P.i ? 7 : 14, true);
      } else if (P.tip && r() < 0.22)
        water.near(P.tip[0] / H, P.tip[1] / H, 0.03, (d) => {
          d.gone = 1;
        });
    }
    P.t += dt;
    if (P.beads && P.t > 0.05) {
      P.beads = 0;
      beads();
    }
    const show = clamp((P.at - 0.25) / 0.75);
    for (const m of P.notes) {
      m.e.style.setProperty('--p', (show * P.fade).toFixed(3));
      m.e.style.opacity = P.fade.toFixed(3);
    }
    if (P.done && P.fade > 0.9 && (nextDrip -= dt) < 0) {
      nextDrip = 2.5 + r() * 5;
      drip(1, true);
    }
  }
  // the studio's sign, and the short in it
  sign.moving = false;
  const want = smooth(0.55, 0.12, Math.abs(u - 2));
  dark = Math.max(0, dark - dt);
  if (dark <= 0) black = Math.max(0, black - dt * 0.55);
  const sg =
    want *
    (black > 0.55 ? 0 : 1) *
    (t - boomAt < 5 && Math.sin(t * 37) * Math.sin(t * 11) > 0.3 ? 0.2 : 1) *
    (!still && !pinned && Math.sin(t * 2.3) > 0.992 ? 0.3 : 1);
  if (Math.abs(sg - sign.gain) > 0.015) {
    sign.gain = sg;
    sign.moving = true;
  }
  sign.at = SIGN_AT;
  if (!still && !pinned && want > 0.95 && P.done && P.t > 4.5 && !P.blown && P.i === 2) boom();
  if (P.i !== 2) P.blown = 0;
  // and the power comes back in the colours of the word game, for a while
  const cold = still ? +(boomAt > 0) : smooth(1.4, 1.6, t - boomAt) * smooth(17, 13, t - boomAt);
  icy = Math.round(cold * smooth(0.8, 0.3, Math.abs(u - 2)) * 12) / 12;
  const key = (Math.round(u * 50) / 50).toFixed(2) + black.toFixed(2) + icy.toFixed(2);
  if (key !== cityKey) {
    cityKey = key;
    const f = 1;
    gx.city({
      uTop: n.top,
      uHor: n.hor,
      uLamp: n.lamp.map((v) => v * (1 - black * 0.97)),
      uWin: n.win,
      uIcy: icy,
      uBlack: black,
      uT: t,
      uK: town.K,
      uDay: smooth(4.3, 5, u),
      uSun: [0.016, n.sun[0], 0, n.sun[1]],
    });
  }
  storm(dt);
  town.go(dt, t, u, snd);
  town.shine(n, t, u, 1 - black, icy);
  // tiles of water for the word game
  const T5 = [];
  let ta = 0;
  water.a = water.a.filter((d) => !d.fixed);
  if (P.tiles && P.i === 2) {
    const Q = P.tiles;
    Q.t += dt * (P.at > 0.3 ? 1 : 0);
    if (Q.er >= 0) Q.er += dt;
    Q.hop += dt;
    ta = P.fade * clamp(Q.t * 2 + (still || pinned ? 1 : 0));
    for (let k = 0; k < 5; k++) {
      const late = k > 2,
        e = Q.er - (k - 3) * 0.16,
        f = late ? clamp(e / 0.85) : 1,
        h = clamp((Q.hop - k * 0.05) / 0.8),
        hh = h * h * (3 - 2 * h),
        to = Q.x + mix(slot(Q.was, k), slot(Q.w, k), hh) * Q.z * 1.14,
        tp = (Q.tap[k] += dt),
        up =
          Math.sin(h * Math.PI) * Q.z * (Q.was === Q.w ? 0 : 1.05 + 0.5 * wob(k, 4)) +
          Math.max(0, Math.sin(clamp(tp / 0.5) * Math.PI)) * Q.z * 0.45 +
          (late && e > 0.85
            ? Math.abs(Math.sin((e - 0.85) * 11)) * Math.exp(-(e - 0.85) * 6) * Q.z * 0.5
            : 0);
      if (f <= 0) {
        T5.push(0, 0, 1, 0);
        continue;
      }
      const x = mix(Q.from[0], to, f),
        y = mix(Q.from[1], Q.y, f * f) - Math.sin(f * Math.PI) * 0.1 * (late ? 1 : 0) - up,
        z = Q.z * 0.5 * (late ? mix(0.35, 1, clamp(f * 2)) : 1);
      if (late && f < 1 && Q['x' + k]) water.rub(Q['x' + k], Q['y' + k], x, y, z * 0.55, 0.9, 0);
      Q['x' + k] = x;
      Q['y' + k] = y;
      T5.push(x, y, z, late ? 2 : 1);
      water.a.push({
        x,
        y,
        R: (z / 0.98) * (ta < 1 ? smooth(0.1, 0.9, ta) + 0.001 : 1),
        fixed: 1,
        s: 0,
        seed: 0,
        odd: 0,
        age: 9,
      });
    }
  } else for (let k = 0; k < 20; k++) T5.push(0);
  water.wind = mix(water.wind, Math.sin(t * 0.13) * 0.07 + tilt * 0.8, Math.min(1, dt));
  water.step(dt, A, n.rain * (tall() ? 0.8 : 1));
  if (n.rain < 0.1) for (const d of water.a) if (!d.fixed && d.R < 0.006) d.R -= dt * 0.00012;
  gx.beads(water.small, water.ns, 0.012 * dt);
  water.ns = 0;
  gx.rub(water.rubs, water.nr);
  water.nr = 0;
  gx.wipe(wipes, Math.min(nw, 60));
  nw = 0;
  if (breath > 0) {
    breath -= dt;
  }
  gx.fog(
    mix(0.985, 0.8, smooth(4.2, 5, u)),
    Math.min(1, dt * (P.clean > 0 ? 6 : P.fade < 0.9 ? 2.4 : breath > 0 ? 1.8 : 0.06)),
    Math.min(1, dt * 0.012),
    P.i >= 0 && !band ? P.fade * P.fade * (P.clean > 0.2 ? 0 : 1) : 0,
  );
  if (!still && !pinned && !band && (idle += dt) > 14 && P.done && P.i === i && i < 5) {
    idle = 4;
    ghost();
  }
  if (ghosts.length) scribble(dt);
  flash *= Math.exp(-dt * 5);
  if (sill?.panes || u > 4) {
    if (!sill.panes) {
      const n = $('.note', parts[5]).getBoundingClientRect();
      sill.layout(W, H, tall(), n);
    }
    sill.step(dt, { on: smooth(4.4, 4.92, u), dry: P.i === 5 && P.done, hand: point });
    if ((still || pinned) && P.i === 5 && !P.sat) {
      P.sat = 1;
      sill.settle(1);
      sill.say(1);
    }
    if (P.i !== 5) P.sat = 0;
  }
  if (blind) return;
  seek(dt);
  gx.street(town.L, town.nl, town.B, town.nb, town.M, town.nm, sign, t);
  const a = THIN[tall() ? 1 : 0][clamp(i, 0, 5)],
    z = P.i === 1 && P.full[0] && P.at > 0.5 ? P.full[0] : null;
  for (let k = 0; k < 4; k++) thin[k] = still || pinned ? a[k] : mix(thin[k], a[k], Math.min(1, dt * 1.6));
  gx.pane(water.buf, water.pack(), {
    uT: t % 100,
    uLum: n.lum * (1 - black * 0.25),
    uFlash: flash,
    uWarm: 1 - smooth(4, 5, u),
    uExpo: n.ex,
    uWords: band ? 0 : P.fade,
    uTiles: ta,
    uTile: T5,
    uFogA: n.fog,
    uGlow: n.glow,
    uRain: n.rain,
    uThin: [thin[0] * A, thin[1], thin[2] * A, thin[3]],
    uThinK: 1,
    uLens: z ? [z[0] / H, z[1] / H, (z[2] / H) * 1.02, 2.3] : [0, 0, 0, 0],
    uAim: aim,
    uSunD: [0.016, n.sun[0], smooth(0.5, 1, n.sun[1])],
    uBand: +band,
    ...(sill ? sill.uniforms : { uFrame: 0 }),
  });
  if (!drawn) {
    drawn = 1;
    shown();
  }
}

/* somebody draws while you are not looking */
const ghosts = [],
  ghost = () => {
    const names = ['heart', 'smile', 'fish', 'boat'],
      s = H * mix(0.12, 0.19, r());
    for (let k = 0; k < 14; k++) {
      const x = r() * (W - s),
        y = H * 0.1 + r() * (H * 0.85 - s);
      const box = [x / H, y / H, (x + s) / H, (y + s) / H];
      if (water.keep.some((b) => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1])) continue;
      if (
        P.strokes.some((z) =>
          z.p.some((p) => p[0] > x - 20 && p[0] < x + s + 20 && p[1] > y - 20 && p[1] < y + s + 20),
        )
      )
        continue;
      const m = doodle(names[doodles++ % 4], x, y, s, s * 0.07);
      for (const z of m) ghosts.push({ s: z, i: 0 });
      return;
    }
  };
const scribble = (dt) => {
  const g = ghosts[0];
  let n = Math.max(1, Math.round(dt * 34));
  while (n-- && g.i < g.s.p.length - 1) {
    const a = g.s.p[g.i],
      b = g.s.p[++g.i];
    water.rub(a[0] / H, a[1] / H, b[0] / H, b[1] / H, g.s.w / H / 2, 1, 1);
  }
  if (g.i >= g.s.p.length - 1) {
    const e = g.s.p.reduce((a, b) => (b[1] > a[1] ? b : a));
    if (r() < 0.5) water.drop(e[0] / H, e[1] / H, 0.005, { wait: r() * 2, slow: 0.05 });
    ghosts.shift();
  }
};

/* your finger */
let breath = 0,
  tilt = 0,
  point = null;
if (sill) gx.guests = (to, soft) => sill.draw(to, soft);
const hands = new Map(),
  at = (e) => [e.clientX / H, e.clientY / H];
if (!band) {
  addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('a,button')) return;
    let [x, y] = at(e);
    idle = 0;
    point = [x, y];
    const W5 = sill.hit(x, y);
    if (W5 === 'rail') {
      swing();
      return;
    }
    if (W5 === 'air') {
      sill.near(x, y);
      if (still) run_(1);
      return;
    }
    if (W5 === 'bar') return;
    y += W5;
    hands.set(e.pointerId, [x, y, 0]);
    const R = e.pointerType === 'mouse' ? 0.017 : 0.021;
    water.rub(x, y, x, y, R, 1, 1);
    water.near(x, y, R * 1.3, (d) => {
      d.gone = 1;
    });
    const T = P.tiles;
    if (T && P.i === 2) {
      if (Math.hypot(x - signAt()[0], y - signAt()[1]) < signAt()[2]) boom();
      else
        for (let k = 0; k < 5; k++)
          if ((k < 3 || T.er > 1) && Math.hypot(x - T.x - slot(T.w, k) * T.z * 1.14, y - T.y) < T.z * 0.6) {
            T.tap[k] = 0;
            snd.squeak(0.2);
          }
    }
    if (still) requestAnimationFrame(() => step(0.016));
  });
  addEventListener('pointermove', (e) => {
    const h = hands.get(e.pointerId);
    let [x, y] = at(e);
    point = [x, y];
    const W5 = sill.hit(x, y);
    y += +W5 || 0;
    if (h && isNaN(W5)) {
      h[0] = x;
      h[1] = y;
      return;
    }
    if (!h) {
      if (e.pointerType === 'mouse')
        water.near(x, y, 0.03, (d) => {
          if (!d.run && d.R > 0.0048) {
            d.run = true;
            d.tick = 0;
          }
        });
      return;
    }
    idle = 0;
    const l = Math.hypot(x - h[0], y - h[1]);
    if (l < 0.001) return;
    const R =
      (e.pointerType === 'mouse' ? 0.017 : 0.021) *
      (e.pressure > 0 && e.pointerType === 'pen' ? 0.6 + e.pressure : 1);
    water.rub(h[0], h[1], x, y, R, 1, 1);
    water.near(x, y, R * 1.2, (d) => {
      h[2] += d.R ** 3;
      d.gone = 1;
    });
    h[2] += l * 2.2e-6;
    if (h[2] > 3.4e-7 && r() < 0.3) {
      water.drop(x + (r() - 0.5) * R, y + R * 0.9, Math.min(0.012, Math.cbrt(h[2])), {
        wait: 0.3 + r() * 2,
        slow: 0.05 + r() * 0.14,
        odd: 0.4,
      });
      h[2] = 0;
    }
    snd.squeak(l);
    h[0] = x;
    h[1] = y;
    if (still) requestAnimationFrame(() => step(0.016));
  });
  for (const k of ['pointerup', 'pointercancel'])
    addEventListener(k, (e) => {
      hands.delete(e.pointerId);
      if (e.pointerType !== 'mouse')
        setTimeout(() => {
          point = null;
        }, 2500);
    });
  root.addEventListener('pointerleave', () => {
    point = null;
  });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma != null) tilt = clamp(e.gamma / 45, -1, 1);
  });
  addEventListener('focusin', (e) => {
    const p = e.target.closest?.('.part');
    if (p && e.target.closest('.note, .top')) {
      const k = +p.dataset.part;
      if (Math.abs(place() - k) > 0.3) go(k);
    }
  });
  $('.skip').addEventListener('click', (e) => {
    e.preventDefault();
    go(1);
    const h = $('#h1');
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  });
  $('a[href="#top"]').addEventListener('click', (e) => {
    e.preventDefault();
    go(0);
  });
  $('[data-breathe]').addEventListener('click', () => {
    breath = 1.6;
    for (let i = 0; i < 260; i++) {
      const x = r() * A,
        y = r();
      if (!water.dry(x, y)) water.bead(x, y, 0.0008 + r() ** 3 * 0.002);
    }
    snd.breath();
    if (still) step(1);
  });
  $('[data-boom]').addEventListener('click', boom);
  const wb = $('[data-window]'),
    cb = $('[data-crumbs]'),
    swing = () => {
      sill.touched = 1;
      sill.say(sill.open());
      if (still) {
        sill.settle(sill.want);
        run_(1);
      }
    };
  sill.say = (k) => {
    wb.textContent = k ? 'Close the window' : 'Open the window';
    cb.style.visibility = k ? 'visible' : 'hidden';
  };
  wb.addEventListener('click', swing);
  cb.addEventListener('click', () => {
    sill.touched = 1;
    sill.feed();
    if (still) run_(1);
  });
  $$('[data-sound]').forEach((b) =>
    b.addEventListener('click', () => {
      const on = snd.toggle();
      $$('[data-sound]').forEach((b) => {
        b.textContent = on ? 'Sound off' : 'Sound on';
        b.setAttribute('aria-pressed', on);
      });
    }),
  );
}
let SIGN_AT = [0.265, 0.15, 0.215, 0.215];
const signAt = () => {
  const V = gx.view,
    s = SIGN_AT;
  return [(((s[0] - V[0]) / V[2]) * 0.5 + 0.5) * A, 0.5 - ((s[1] - V[1]) / V[3]) * 0.5, (s[2] / V[3]) * 0.5];
};

/* the frame around it */
const fit = () => {
  W = cv.clientWidth;
  H = cv.clientHeight;
  if (!W || !H) return;
  A = W / H;
  dpr = Math.min(devicePixelRatio, soft && !still && !pinned ? 1 : 2, 1900 / Math.max(W, H));
  town.K = A < 1 ? 0.66 : 1;
  const fresh = gx.size(W, H, dpr);
  gx.stale = true;
  cityKey = '';
  ts = Math.min(dpr * (soft ? 1 : 1), 2048 / Math.max(W, H));
  if (!band) {
    text.width = Math.round(W * ts);
    text.height = Math.round(H * ts);
    if (P.i >= 0) {
      const k = P.at,
        d = P.done;
      open(P.i, true);
      P.at = k;
      P.done = d;
      draw(Math.min(1, k));
    }
    tops = parts.map((p) => p.getBoundingClientRect().top + scrollY);
  }
  return fresh;
};
const start = () => {
    fit();
    if (!band) {
      u = place();
      hour(u);
      open(Math.round(u), true);
    }
    water.max = A < 1 ? 200 : (260 * A) | 0;
    water.soak(A, ((A < 1 ? 130 : 150 * A) * mix(0.5, 1, clamp(1.4 - u / 5))) | 0, (6800 * Math.sqrt(A)) | 0);
    gx.fog(1, 1, 1, 0);
    if (band) {
      for (let i = 0; i < 26; i++) {
        const x = r() * A,
          y = r() * 0.5;
        water.drop(x, y, 0.014 + r() * 0.006, { run: true });
      }
    }
  },
  prime = (n) => {
    for (let i = 1; i < n; i++) step(0.05, true);
  };
let last = 0,
  slow = 0;
const adapt = (raw) => {
  if (document.hidden || raw > 1.5) return;
  if (raw > 1 / 38) slow += Math.min(raw, 0.5);
  else slow = Math.max(0, slow - raw * 0.5);
  const low = Math.max(0.4, Math.min(1, 560 / Math.max(W, H) / dpr));
  if (slow > 1.3 && gx.scale > low) {
    slow = -1;
    gx.scale = Math.max(low, gx.scale * 0.8);
    fit();
  }
};
// never more than two pictures on their way to the card: a slow one would fall further and further behind
const inFlight = [],
  frame = (now) => {
    requestAnimationFrame(frame);
    while (inFlight.length && gl.getSyncParameter(inFlight[0], gl.SYNC_STATUS) === gl.SIGNALED)
      gl.deleteSync(inFlight.shift());
    if (inFlight.length > 1 && now - last < 3000) return;
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (band && scrollY > H + 40) return;
    step(Math.min(0.05, raw));
    adapt(raw);
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (f) inFlight.push(f);
    gl.flush();
  },
  run_ = (n) => {
    prime(n);
    step(0.016);
  };
if (still || pinned) cv.style.transition = 'none';
root.classList.add('lit');
start();
addEventListener('resize', () => {
  const f = fit();
  if (f) water.soak(A, 150 * A, (6800 * Math.sqrt(A)) | 0);
  if (still) run_(2);
});
document.fonts?.ready.then(() => {
  if (!band && P.i >= 0) fit();
});
window.world = {
  run: run_,
  water,
  gx,
  town,
  boom,
  now: () => ({
    u,
    i: P.i,
    at: P.at,
    scale: gx.scale,
    flash,
    bolt: town.bolt?.g || 0,
    drops: water.a.length,
  }),
  P,
  ghost,
  go,
  sill,
};
if (pinned) {
  await marked;
  if (!band) scrollTo({ top: tops[Math.round(pin)] || 0, behavior: 'instant' });
  run_(+(q.get('warm') || 80));
  window.photograph = (v, n = 80) => {
    pin = v;
    seen = -9;
    P.fade = 0;
    if (!band) scrollTo({ top: tops[Math.round(v)] || 0, behavior: 'instant' });
    run_(n);
    return [water.a.length, town.nl];
  };
  await pic;
  document.title += ' ready';
} else if (still) {
  await marked;
  run_(soft ? 30 : 130);
  let qd = 0;
  addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(qd);
      qd = requestAnimationFrame(() => run_(P.i === Math.round(place()) ? 2 : 26));
    },
    { passive: true },
  );
} else {
  prime(12);
  step(0.016);
  last = performance.now();
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => (last = performance.now()));
}
