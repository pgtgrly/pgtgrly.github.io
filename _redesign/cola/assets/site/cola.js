// A glass of cola, close enough to fill the page. Scroll and you drink it.
import words, { before, after } from './words.js';
import { open, noise3 } from './glass.js';
import { FROTH, DEW } from './froth.js';
import { TOY, TOYV, CORD, CORDV, SPARK } from './toys.js';
import { QUAD } from './optics.js';
import { lay, away, mask } from './letters.js';
import { Fizz, rng } from './bubbles.js';
import { Flow } from './flow.js';
import { frozen, lime, sweet } from './pictures.js';
import * as S from './sound.js';
const band = document.querySelector('canvas.drink')?.dataset.drink === 'band',
  root = document.documentElement,
  $ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  canvas = document.querySelector('canvas.drink'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = q.has('still') || calm,
  pinned = q.has('u'),
  TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t, a = 0, b = 1) => ((t = clamp((t - a) / (b - a))), t * t * (3 - 2 * t));
const G = canvas && open(canvas);
if (G)
  try {
    begin();
  } catch (e) {
    root.classList.remove('js', 'on', 'lit');
    throw e;
  }
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing its words without the cola.');
}
function turned(a, b, c) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  return [
    cb * cc,
    cb * sc,
    -sb,
    sa * sb * cc - ca * sc,
    sa * sb * sc + ca * cc,
    sa * cb,
    ca * sb * cc + sa * sc,
    ca * sb * sc - sa * cc,
    ca * cb,
  ];
}
function begin() {
  const { gl, set, full, onto, P } = G,
    R = rng(11),
    rnd = (a, b) => a + (b - a) * Math.random();
  Object.assign(P, {
    froth: G.prog(QUAD, FROTH),
    dew: G.prog(QUAD, DEW),
    toy: G.prog(TOYV, TOY),
    cord: G.prog(CORDV, CORD),
    spark: G.prog(TOYV, SPARK),
  });
  const card = (() => {
      const e = gl.getExtension('WEBGL_debug_renderer_info');
      return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
    })(),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(card);
  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned && innerWidth > 700 ? 0.7 : 1,
    fine = soft && !still && !pinned ? 1.3e5 : innerWidth < 700 ? 3.8e5 : 5.2e5,
    asp = 1,
    phone = false,
    T = {},
    fresh = true,
    frame = 0,
    time = 0,
    last = null,
    pour = still || pinned || band ? 9 : 0,
    U = 0,
    near = [0, 0];
  const cam = { x: 0, y: 2.5, w: 0.86, d: 7 },
    was = { x: 0, y: 2.5, w: 0.86 };
  let lev = 3.15,
    lev0 = 3.15,
    name = null,
    tName = null,
    box = null,
    flow = new Flow(96, 60),
    tMap = null,
    stops = [],
    holes = [],
    film = 0,
    blur = 1;
  const fizz = new Fizz(5200, 5200),
    beads = G.many(11500),
    tN = G.cloud(48, noise3(48, R)),
    tWord = G.picture(frozen(words.project || '')),
    tLime = G.picture(lime(R)),
    tMark = G.picture(sweet());
  // --- the ice. Five little cubes carry letters, one big one the name of the thing I work on, two are only ice
  const cubes = Array.from({ length: 8 }, (_, i) => ({
    i,
    p: [0, 0, 0],
    h: 0.3,
    a: [0, 0, 0],
    o: [0, 0, 0],
    v: [0, 0, 0],
    r: [0, 0, 0],
    w: [0, 0, 0],
    s: i * 1.37 + 1,
    milk: i < 5 ? 0.12 : 0.75,
    crack: [0.18, 0, 0.2, 0, 0.15, 0.22, 1.2, 0.9][i],
    word: 0,
    beads: Array.from({ length: i < 5 ? 26 : 60 }, () => {
      const f = (R() * 5) | 0,
        a = R() * 1.7 - 0.85,
        b = R() * 1.7 - 0.85,
        r = 0.004 + 0.01 * R() ** 3;
      return f < 2 ? [a, b, 1.0, r] : f === 2 ? [a, 1.0, b, r] : f === 3 ? [-1.0, a, b, r] : [1.0, a, b, r];
    }),
  }));
  let extra = 0,
    longer = 0,
    flavour = 0; // how far the later letters are up; which drink it is
  const SIG = [
      [2.2, 3.7, 5.8],
      [2.9, 1.72, 4.9],
      [4.6, 2.35, 1.35],
      [1.32, 4.1, 3.5],
    ],
    TINT = [
      [1, 1, 1],
      [0.86, 1.06, 0.74],
      [0.72, 0.95, 1.32],
      [1.1, 0.8, 0.84],
    ],
    sig = [...SIG[0]],
    tint = [...TINT[0]];
  // where everything is at each of the six stops: camera, level, lamp, then the cubes [x, y, z, turn x, y, z, size]
  function plan(k) {
    const m = phone,
      L2 = 1.37;
    if (band) {
      const w = m ? 0.62 : 0.96,
        h = w * asp;
      return {
        y: 1.4,
        w,
        lev: 1.4 + h * (1 - 2 * Math.min(0.34, 74 / H)),
        sun: [0.2, -0.1, 1.75],
        flag: [0, 1.38, 0.5, 0.4, word ? 0.55 : 0.2],
        froth: 1,
        dew: 0,
        film: 0.5,
        lime: [w * 0.92, 1.4 + h * 0.55, -0.2, 0.24, 0.3, -0.5, 0.3],
        ice: [
          [-0.86 * w, 1.4 + h * 0.1, 0.1, 0.3, 0.5, 0.2, 0.17],
          [0.78 * w, 1.4 - h * 0.5, 0.1, 0.9, 0.3, 0.5, 0.17],
          [-0.5 * w, 1.4 - h * 1.1, -0.1, 0.4, 1.1, 0.3, 0.17],
          [0.55 * w, 1.4 - h * 1.15, 0.0, 0.5, 0.7, 1.2, 0.17],
          [0.3 * w, 1.4 + h * 0.5, -0.5, 0.2, 0.4, 0.3, 0.16],
          [-0.3 * w, 1.4 + h * 0.4, -0.6, 0.3, 0.5, 0.2, 0.2],
          [0.0, 0.7, -0.5, 0.4, 0.5, 0.2, 0.1],
          [0.0, 0.6, -0.5, 0.4, 0.5, 0.2, 0.1],
        ],
      };
    }
    if (k === 0) {
      const Y = m ? 3.6 : 2.5;
      return {
        y: Y,
        w: m ? 0.6 : 0.86,
        lev: m ? 5.05 : 3.15,
        sun: [0.1, -0.2, m ? 2.5 : 1.8],
        flag: [0, Y + 0.02, 0.66, 0.44, m ? 0.4 : 0.62],
        froth: 0,
        dew: 1,
        film: 0,
        lime: m ? [0.4, Y - 0.92, 0.1, 0.24, 0.5, -0.5, 0.2] : [0.78, Y + 0.32, -0.05, 0.26, 0.3, -0.55, 0.3],
        ice: (m
          ? [
              [-0.48, 1.2, 0.1, 0.3, 0.5, 0.2, 0.2],
              [0.1, 1.3, -0.2, 0.9, 0.3, 0.5, 0.2],
              [0.52, 1.12, 0.1, 0.4, 1.1, 0.3, 0.19],
              [-0.5, -0.72, 0.1, 0.5, 0.7, 1.2, 0.21],
              [0.06, -0.84, -0.1, 0.2, 0.4, 0.3, 0.22],
              [0.0, -0.5, -0.9, 1, 0.2, 0.8, 0.3],
              [-0.3, -1.16, 0.1, 0.4, 0.5, 0.2, 0.22],
              [0.44, -1.26, -0.1, 0.3, 0.3, 0.9, 0.24],
            ]
          : [
              [-0.8, 0.48, 0.1, 0.3, 0.5, 0.2, 0.2],
              [-0.4, 0.62, -0.2, 0.9, 0.3, 0.5, 0.22],
              [0.24, 0.6, -0.1, 0.4, 1.1, 0.3, 0.2],
              [-0.94, 0.0, -0.25, 0.5, 0.7, 1.2, 0.2],
              [0.95, -0.24, -0.2, 0.2, 0.4, 0.3, 0.21],
              [-0.74, -0.64, 0.0, 0.6, 0.5, 0.5, 0.27],
              [0.02, -0.7, -0.3, 0.4, 0.5, 0.2, 0.24],
              [0.7, -0.66, 0.05, 0.3, 0.3, 0.9, 0.25],
            ]
        ).map((c) => [c[0], c[1] + Y, ...c.slice(2)]),
      };
    }
    if (k === 1)
      return {
        y: m ? 1.62 : 1.5,
        w: m ? 0.6 : 0.74,
        lev: m ? 5.05 : 3.15,
        sun: [0.3, 0.1, 1.8],
        flag: m ? [0, 1.0, 0.6, 0.45, 0.5] : [-0.4, 1.56, 0.5, 0.4, 0.72],
        froth: 0,
        dew: 0.4,
        film: 0,
        lime: m ? [-0.36, 2.86, -0.1, 0.24, 0.4, -0.5, 0.2] : [0.05, 0.98, -0.35, 0.24, 0.4, -0.6, 0.4],
        ice: m
          ? [
              [-0.5, 2.72, 0.1, 0.3, 0.9, 0.2, 0.18],
              [0.45, 2.62, 0.1, 0.9, 0.3, 0.9, 0.18],
              [0.0, 2.86, -0.2, 0.4, 1.1, 0.3, 0.18],
              [-0.55, 0.56, -0.2, 0.5, 0.7, 1.2, 0.18],
              [0.42, 0.5, 0.0, 0.2, 0.4, 0.3, 0.18],
              [0.0, 2.06, 0.45, 0.08, -0.06, 0.05, 0.44],
              [-0.4, 0.4, -0.1, 0.4, 0.5, 0.2, 0.2],
              [0.46, 1.2, -0.6, 0.3, 0.3, 0.9, 0.22],
            ]
          : [
              [-0.62, 2.06, 0.1, 0.3, 0.5, 0.2, 0.17],
              [-0.86, 1.72, -0.2, 0.9, 0.3, 0.5, 0.17],
              [-0.2, 2.02, -0.2, 0.4, 1.1, 0.3, 0.17],
              [-0.7, 1.02, 0.1, 0.5, 0.7, 1.2, 0.17],
              [-0.28, 0.98, -0.1, 0.2, 0.4, 0.3, 0.17],
              [0.32, 1.5, 0.4, 0.08, -0.1, 0.05, 0.355],
              [0.86, 1.96, -0.3, 0.4, 0.5, 0.2, 0.22],
              [0.8, 1.0, -0.2, 0.3, 0.3, 0.9, 0.23],
            ],
      };
    const h = m ? mix(0.158, 0.108, longer) : mix(0.15, 0.135, longer),
      step = h * 2.13,
      x0 = m ? mix(-0.37, -0.452, longer) : mix(-0.02, -0.445, longer),
      y = L2 + h * 0.3,
      e = (longer - 1) * ((m ? 0.6 : 0.86) * asp + 0.26);
    if (k === 2)
      return {
        y: m ? 1.4 : 1.395,
        w: m ? 0.6 : 0.86,
        lev: L2,
        sun: [0.1, 0.16, 1.75],
        flag: [-0.4, 1.0, 0.9, 0.34, 0.5],
        froth: 1,
        dew: 0.15,
        film: 0.8,
        lime: [m ? -0.4 : -0.98, L2 - (m ? 0.2 : 0.02), -0.35, m ? 0.2 : 0.22, 0.3, 0.5, 0.5],
        ice: [
          [x0, y, 0.56, 0.03, 0.1, -0.05, h],
          [x0 + step, y + 0.01, 0.55, -0.02, -0.07, 0.04, h],
          [x0 + step * 2, y, 0.56, 0.03, 0.05, -0.02, h],
          [x0 + step * 3, y + e, 0.5, 0.02 + e, -0.1, 0.05 + e * 0.4, h],
          [x0 + step * 4, y + 0.008 + e * 1.12, 0.44, 0.02 - e, -0.14, -0.05, h],
          [m ? 0.22 : -0.62, m ? 0.5 : 0.72, -0.55, 0.4, 0.6, 0.3, m ? 0.22 : 0.25],
          [m ? -0.38 : 0.1, m ? 0.36 : 0.7, -0.35, 0.4, 0.5, 0.2, 0.22],
          [m ? 0.5 : 0.74, m ? 0.42 : 0.74, -0.1, 0.3, 0.3, 0.9, 0.21],
        ],
      };
    if (k === 3) {
      const b = plan(2);
      return {
        ...b,
        lev: 3.2,
        y: b.y - 0.02,
        sun: [-0.1, 0.3, 1.55],
        froth: 2,
        dew: 0,
        film: 1,
        flag: [0, 1.38, 2, 2, 0.3],
        ice: b.ice.map((c, i) => [c[0], c[1] - (i < 5 ? 0.5 : 0), c[2], ...c.slice(3)]),
      };
    }
    if (k === 4)
      return {
        y: m ? 1.22 : 0.94,
        w: m ? 0.6 : 0.86,
        lev: m ? 0.62 : 0.5,
        sun: [0.0, 0.24, 1.7],
        flag: [0, 0, 1, 1, 0],
        froth: 0.55,
        dew: 0.3,
        film: 1,
        lime: m ? [-0.36, 0.78, 0.1, 0.23, 0.35, 0.5, 0.3] : [0.8, 1.02, -0.1, 0.27, 0.25, -0.5, 0.3],
        ice: m
          ? [
              [-0.44, 0.52, 0.1, 0.3, 0.5, 0.2, 0.15],
              [-0.1, 0.4, 0.2, 0.9, 0.3, 0.5, 0.15],
              [0.24, 0.46, 0.1, 0.4, 1.1, 0.3, 0.15],
              [0.5, 0.34, 0.0, 0.5, 0.7, 1.2, 0.15],
              [-0.3, 0.22, 0.2, 0.2, 0.4, 0.3, 0.15],
              [0.22, 0.74, 0.15, 0.25, -0.5, 0.18, 0.24],
              [-0.02, 0.1, -0.3, 0.4, 0.5, 0.2, 0.2],
              [0.52, 0.72, -0.1, 0.3, 0.3, 0.9, 0.19],
            ]
          : [
              [-0.1, 0.6, 0.2, 0.3, 0.5, 0.2, 0.14],
              [0.86, 0.6, 0.1, 0.9, 0.3, 0.5, 0.14],
              [-0.42, 0.52, 0.1, 0.4, 1.1, 0.3, 0.14],
              [-0.72, 0.48, 0.0, 0.5, 0.7, 1.2, 0.14],
              [0.16, 0.34, 0.2, 0.2, 0.4, 0.3, 0.14],
              [0.42, 0.8, 0.2, 0.3, -0.45, 0.16, 0.27],
              [0.18, 0.42, -0.35, 0.4, 0.5, 0.2, 0.21],
              [0.7, 0.44, 0.0, 0.3, 0.3, 0.9, 0.21],
            ],
      };
    return {
      y: m ? 1.14 * asp - 0.537 : 0.56,
      w: m ? 1.14 : 1.34,
      lev: 0.055,
      sun: [0.0, m ? 0.6 : 0.1, m ? 2.1 : 1.7],
      flag: [0, 0, 1, 1, 0],
      froth: 0.3,
      dew: 0,
      film: 0.7,
      table: 1,
      lime: m ? [0.36, 0.5, 0.3, 0.25, 0.3, -0.45, 0.25] : [0.5, 0.46, 0.25, 0.26, 0.25, -0.45, 0.3],
      ice: [
        [-0.52, 0.115, 0.3, 0.1, 0.5, 0.1, 0.105],
        [-0.24, 0.11, 0.52, 0.05, 0.2, 0.02, 0.105],
        [0.62, 0.11, 0.2, 0.1, 1.1, 0.02, 0.105],
        [0.03, 0.1, -0.3, 0.02, 0.7, 0.1, 0.1],
        [0.34, 0.1, 0.6, 0.02, 0.4, 0.02, 0.1],
        [0.14, 0.22, 0.1, 0.04, -0.45, 0.03, 0.2],
        [-0.36, 0.3, -0.05, 0.4, 0.5, 0.2, 0.165],
        [0.3, 0.15, -0.4, 0.1, 0.3, 0.02, 0.15],
      ],
    };
  }
  const lerp = (a, b, t) =>
    a === undefined
      ? b
      : b === undefined
        ? a
        : Array.isArray(a)
          ? a.map((v, i) => lerp(v, b[i], t))
          : typeof a === 'number'
            ? mix(a, b, t)
            : a;
  const word = canvas.dataset.word || '';
  const at = (u) => {
    if (band) return { table: 0, ...plan(0) };
    const i = clamp(Math.floor(u), 0, 5),
      t = smooth(u - i);
    if (i > 4 || t === 0) return { table: 0, ...plan(i) };
    return lerp({ table: 0, ...plan(i) }, { table: 0, ...plan(i + 1) }, t);
  };
  let now = null;
  // --- size and letters
  function fit() {
    W = band ? canvas.clientWidth : innerWidth;
    H = canvas.clientHeight || innerHeight;
    if (!W || !H) return false;
    phone = W < 700 || W / H < 0.82;
    root.classList.toggle('phone', phone);
    asp = H / W;
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))) * scale;
    const w = Math.max(2, Math.round(W * dpr)),
      h = Math.max(2, Math.round(H * dpr));
    canvas.width = w;
    canvas.height = h;
    for (const k in T) T[k].drop();
    const k = Math.min(1, Math.sqrt(fine / (w * h))),
      a = Math.max(2, Math.round(w * k)),
      b = Math.max(2, Math.round(h * k));
    T = {
      raw: G.target(a, b),
      one: G.target(a, b, { mip: true }),
      two: G.target(a, b, { mip: true }),
      hdr: G.target(w, h),
      b1: G.target((w >> 2) + 1, (h >> 2) + 1),
      b2: G.target((w >> 2) + 1, (h >> 2) + 1),
      c1: G.target((w >> 4) + 1, (h >> 4) + 1),
      c2: G.target((w >> 4) + 1, (h >> 4) + 1),
    };
    fresh = true;
    last = null;
    const p0 = plan(0),
      seen = `${W} ${H}`;
    if (fit.seen !== seen) {
      fit.seen = seen;
      const nx = phone ? 44 : 96,
        ny = clamp(Math.round(nx * asp), 24, 110);
      if (flow.nx !== nx || flow.ny !== ny) {
        flow = new Flow(nx, ny);
        if (tMap) gl.deleteTexture(tMap);
        tMap = null;
      }
      const tall = phone ? Math.min(0.56, p0.w * asp * 0.42) : Math.min(0.4, p0.w * asp * 0.715),
        wide = p0.w * 2 * (phone ? 0.9 : 0.87),
        pen = phone ? 0.064 : Math.min(0.072, tall * 0.19);
      let top = p0.y + p0.w * asp * (phone ? 0.66 : 0.83),
        x0 = -wide / 2;
      if (band) {
        const h = p0.w * asp,
          L = word ? [word] : ['O'],
          t = Math.min(h * 1.12, (p0.w * 1.7) / (L[0].length * 0.66)),
          w = Math.min(p0.w * 1.7, t * 0.78 * L[0].length);
        name = lay(L, w, t * 0.07, t * 0.17, [t], 0);
        top = p0.y - h * 0.08 + t / 2;
        x0 = -w / 2;
      } else
        name = lay(
          ['PRANAV', 'GARG'],
          wide,
          pen * (phone ? 0.3 : 0.42),
          pen,
          [tall, tall],
          phone ? 0.05 : (0.045 * tall) / 0.4,
        );
      if (tName) gl.deleteTexture(tName);
      tName = G.picture(mask(name, phone ? 1024 : 2048, name.pen));
      box = [0, top - name.h / 2, name.w / 2 + name.pen, name.h / 2 + name.pen];
      if (!band || word)
        fizz.seat(
          (x, y) => away(name, x, y),
          name.w,
          name.h,
          x0,
          top,
          name.pen,
          Math.max((1.05 * p0.w) / (W / 2), pen * 0.022),
        );
    }
    measure();
    return true;
  }
  function measure() {
    stops = $('.stop').map((e) => {
      const b = e.getBoundingClientRect();
      return [b.top + scrollY, b.height];
    });
  }
  const place = (y) => {
    if (band) return 0;
    const n = stops.length;
    for (let i = 0; i < n; i++) {
      const [t, h] = stops[i],
        end = t + h - H;
      if (y < t && i) {
        const e0 = stops[i - 1][0] + stops[i - 1][1] - H;
        return i - 1 + clamp((y - e0) / Math.max(1, t - e0));
      }
      if (y <= end || i === n - 1) return i;
    }
    return n - 1;
  };
  const world = (x, y) => (
    (y += band ? scrollY : 0),
    [cam.x + ((x / W) * 2 - 1) * cam.w, cam.y + (1 - (y / H) * 2) * asp * cam.w]
  );
  // --- the sweet, the cord, the rush of foam, and what comes of it
  const bomb = { s: 'hang', t: 0, x: 0.6, y: 9, v: 0, a: 0, len: 1, burn: 0, size: 0.13 };
  let geyser = 0,
    hop = 0,
    hopV = 0,
    blink = 0,
    look = [0, 0],
    shook = 0,
    blown = 0,
    spill = 0;
  const drops = [];
  const hangY = () => 1.37 + (phone ? 0.5 : 0.345) + 1.1 * (1 - smooth(U, 1.5, 1.85) + smooth(U, 2.3, 2.7)),
    hangX = () => (phone ? 0.465 : 0.63);
  function fuse() {
    if (bomb.s !== 'hang') return;
    bomb.s = 'burn';
    bomb.burn = 0;
  }
  const LINES = ['And now it’s lime.', 'And now it’s blue.', 'And now it’s cherry.', 'And it’s cola again.'];
  function consequences() {
    flavour = (flavour + 1) % 4;
    up = !up;
    const p = document.querySelector('.after');
    if (p)
      p.textContent = `${after ? `${up ? after : `Back to ${before}`}. ` : ''}${LINES[(flavour + 3) % 4]}`;
  }
  let up = false;
  function splash(x, n, v) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-1, 1);
      drops.push({
        x: x + a * 0.06,
        y: lev + 0.01,
        z: rnd(-0.1, 0.3),
        r: rnd(0.003, 0.011),
        u: a * v * 0.42 + rnd(-0.1, 0.1),
        v: v * rnd(0.45, 1) * (1 - Math.abs(a) * 0.3),
        k: 3,
      });
    }
  }
  function moveBomb(dt) {
    const b = bomb;
    b.t += dt;
    const sway = Math.sin(time * 1.1) * 0.035;
    b.size = phone ? 0.118 : 0.128;
    if (b.s === 'hang' || b.s === 'burn') {
      b.x = hangX() + sway;
      b.y = hangY();
      b.a = sway * 1.6;
      if (b.s === 'burn') {
        b.burn += dt / 1.5;
        if (R() < dt * 60) {
          const [sx, sy] = spark();
          drops.push({
            x: sx,
            y: sy,
            z: 0,
            r: rnd(0.003, 0.008),
            u: rnd(-0.5, 0.5),
            v: rnd(-0.2, 0.7),
            k: 4,
            l: 0.35,
          });
        }
        if (b.burn >= 1) {
          b.s = 'fall';
          b.v = 0;
          b.t = 0;
        }
      }
    } else if (b.s === 'fall') {
      b.v -= 4.2 * dt;
      b.y += b.v * dt;
      b.a += dt * 1.4;
      if (b.y < lev) {
        b.s = 'sink';
        b.t = 0;
        b.v *= 0.35;
        splash(b.x, 46, 1.5);
        ripple = [0.05, b.x];
        S.plop();
        if (still) b.t = 9;
      }
    } else if (b.s === 'sink') {
      b.v += (-0.34 - b.v) * Math.min(1, dt * 4);
      b.y += b.v * dt;
      b.a += dt * 0.8;
      const n = Math.min(26, b.t * 40);
      for (let i = 0; i < n; i++)
        if (R() < dt * 22) {
          const a = R() * TAU;
          fizz.free(
            b.x + Math.cos(a) * b.size,
            b.y + Math.sin(a) * b.size,
            rnd(-0.05, 0.25),
            rnd(0.003, 0.013),
            Math.cos(a) * 0.3,
            0.3,
          );
        }
      if (b.t > 0.75 && !b.off) {
        b.off = true;
        geyser = 2.3;
        S.bang();
        consequences();
        near = [0, 0];
      }
      if (b.t > 2.6) {
        b.s = 'gone';
        b.t = 0;
        b.off = false;
      }
    } else if (b.s === 'gone' && b.t > 5) {
      b.s = 'back';
      b.t = 0;
      b.y = hangY() + 1.4;
    } else if (b.s === 'back') {
      b.x = hangX() + sway;
      b.y += (hangY() - b.y) * Math.min(1, dt * 2.2);
      b.a = sway * 1.6;
      if (Math.abs(b.y - hangY()) < 0.004) {
        b.s = 'hang';
      }
    }
    longer += ((up ? 1 : 0) - longer) * Math.min(1, dt * (geyser > 0.7 ? 0 : 1.7));
    if (geyser > 0) {
      geyser -= dt;
      const g = smooth(geyser, 0, 0.7),
        x = b.x + Math.sin(time * 9) * 0.02;
      flow.splat(x, lev + 0.05, phone ? 0.16 : 0.21, (k, w) => {
        flow.f[k] = Math.max(flow.f[k], Math.min(1.1, w * 2.2) * g);
        flow.v[k] += (4.0 * g - flow.v[k]) * w * Math.min(1, dt * 16);
        flow.u[k] += Math.sin(time * 23 + k) * w * dt * 3;
      });
      if (R() < dt * 50) splash(x, 7, 3.1 * g);
      hopV += dt * rnd(-2, 5) * g;
      for (const c of cubes) {
        c.v[1] += rnd(-1, 1.3) * dt * 2 * g;
        c.w[2] += rnd(-1, 1) * dt * 9 * g;
      }
      for (let i = 0; i < 6; i++)
        if (R() < dt * 40)
          fizz.free(x + rnd(-0.2, 0.2), lev - rnd(0.1, 0.7), rnd(-0.1, 0.4), rnd(0.003, 0.014), 0, 0.8);
    }
  }
  const spark = () => {
    const b = bomb,
      y0 = cam.y + cam.w * asp * 1.05,
      k = clamp(b.burn),
      x = hangX() * 1 + Math.sin(time * 1.1) * 0.035;
    return [mix(hangX(), x, k), mix(y0, b.y + b.size * 0.92, k)];
  };
  let ripple = [0, 0],
    slurp = 0;
  // --- hands
  const hand = { x: 0, y: 0, u: 0, v: 0, on: 0, turns: 0, sign: 0, cube: -1, moved: 0, down: false };
  const under = (x, y) => {
    let b = -1,
      z = -9;
    for (const c of cubes) {
      if (c.h < 0.03) continue;
      const f = (cam.d - 1) / (cam.d - c.p[2]),
        dx = (c.p[0] - cam.x) * f - (x - cam.x),
        dy = (c.p[1] - cam.y) * f - (y - cam.y);
      if (Math.max(Math.abs(dx), Math.abs(dy)) < c.h * 1.02 && c.p[2] > z) {
        z = c.p[2];
        b = c.i;
      }
    }
    return b;
  };
  function shake(n = 1) {
    if (shook > 0 && n < 9) return;
    shook = 1.6;
    for (let k = 0; k < fizz.n; k++)
      if (fizz.r[k] > 0 && R() < 0.97) {
        const x = fizz.x[k],
          y = fizz.y[k];
        fizz.free(x, y, 0, fizz.r[k], rnd(-0.5, 0.5), rnd(-0.1, 0.3));
        fizz.r[k] = 0;
        fizz.a[k] = -0.9 - R() * 1.7;
        fizz.say[k] = 8 + R() * 60;
      }
    for (let i = 0; i < 420; i++)
      fizz.free(
        rnd(-1, 1) * cam.w,
        cam.y + rnd(-1.1, 0.8) * cam.w * asp,
        rnd(-0.2, 0.8),
        0.003 + 0.013 * R() ** 3,
        rnd(-0.6, 0.6),
        rnd(-0.2, 0.4),
      );
    for (const c of cubes) {
      for (let j = 0; j < 3; j++) {
        c.v[j] += rnd(-1, 1) * 0.5;
        c.w[j] += rnd(-2, 2);
      }
    }
    ripple = [0.05, 0];
    spill = 1;
    S.clink();
    setTimeout(() => S.clink(0.7), 90);
  }
  function crack(c) {
    c.crack = Math.min(1.96, c.crack + 0.55);
    c.flash = 1;
    for (let j = 0; j < 3; j++) {
      c.v[j] += rnd(-0.3, 0.3);
      c.w[j] += rnd(-2.6, 2.6);
    }
    S.crack();
    for (let i = 0; i < 26; i++)
      fizz.free(
        c.p[0] + rnd(-1, 1) * c.h,
        c.p[1] + rnd(-1, 1) * c.h,
        rnd(0, 0.2),
        rnd(0.002, 0.01),
        rnd(-0.3, 0.3),
        0.1,
      );
  }
  const letterAt = (x, y) => {
    if (U < 0.6 && y < lev)
      for (let k = 0; k < fizz.n; k++)
        if (fizz.r[k] > 0 && Math.hypot(fizz.x[k] - x, fizz.y[k] - y) < 0.012) return true;
    return false;
  };
  function pop(x, y) {
    if (y > lev) {
      ripple = [0.012, x];
      return;
    }
    let b = -1,
      d = 1e9;
    for (let k = 0; k < fizz.n; k++) {
      const e = Math.hypot(fizz.x[k] - x, fizz.y[k] - y);
      if (fizz.r[k] > 0 && e < d) {
        d = e;
        b = k;
      }
    }
    if (d < 0.07) {
      const w = fizz.who[b];
      let n = 0;
      for (let k = 0; k < fizz.n; k++)
        if (fizz.who[k] === w && fizz.r[k] > 0) {
          n++;
          if (R() < 0.9) fizz.letGo(k, rnd(-0.12, 0.12));
        }
    }
    for (let i = 0; i < 16; i++)
      fizz.free(
        x + rnd(-0.03, 0.03),
        y + rnd(-0.03, 0.03),
        rnd(-0.05, 0.05),
        rnd(0.002, 0.009),
        rnd(-0.4, 0.4),
        rnd(-0.2, 0.3),
      );
    S.ping(0.006);
  }
  function addIce() {
    const c = cubes[extra++ % 2 ? 6 : 7];
    c.o = [rnd(-0.1, 0.1), cam.y + cam.w * asp + 0.5 - now.ice[c.i][1], 0];
    c.v = [0, 0, 0];
    c.fall = true;
    c.grow = 1;
    c.r = [rnd(-1, 1), rnd(-1, 1), 0];
    c.w = [rnd(-2, 2), 0, rnd(-3, 3)];
    if ((U > 0.5 && U < 5.5) || c.p[1] > lev) c.fall = true;
  }
  let drag = null;
  addEventListener(
    'pointermove',
    (e) => {
      const [x, y] = world(e.clientX, e.clientY),
        t = e.timeStamp,
        dt = Math.max(0.004, Math.min(0.1, (t - (hand.t || t - 16)) / 1000));
      if (hand.on) {
        hand.u = (x - hand.x) / dt;
        hand.v = (y - hand.y) / dt;
      }
      hand.x = x;
      hand.y = y;
      hand.t = t;
      hand.on = 1;
      hand.fresh = true;
      look = [clamp((e.clientX / W) * 2 - 1, -1, 1), clamp(1 - (e.clientY / H) * 2, -1, 1)];
      hand.moved += Math.hypot(hand.u, hand.v) * dt;
      const s = Math.sign(hand.u);
      if (Math.abs(hand.u) > 2.2 && s !== hand.sign) {
        hand.sign = s;
        hand.turns++;
        if (hand.turns > 5) {
          hand.turns = 0;
          shake();
        }
      }
      if (!drag) root.classList.toggle('over', e.target === canvas && under(x, y) >= 0);
    },
    { passive: true },
  );
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = world(e.clientX, e.clientY);
    hand.x = x;
    hand.y = y;
    hand.t = e.timeStamp;
    hand.moved = 0;
    if ([crewAt(0), crewAt(1)].some((f) => f && Math.hypot(x - f[0], y - f[1]) < f[2])) {
      hopV = 1.25;
      blink = 0;
      S.ping(0.02);
      return;
    }
    const b = under(x, y);
    if (b >= 0) {
      drag = { c: cubes[b], dx: x - cubes[b].p[0], dy: y - cubes[b].p[1], id: e.pointerId, x, y };
      root.classList.add('hold-ice');
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    } else drag = null;
    hand.down = [x, y];
  });
  const lift = (e) => {
    if (hand.down && hand.moved < 0.03 && e.type === 'pointerup') {
      if (drag && !letterAt(...hand.down)) crack(drag.c);
      else pop(...hand.down);
    }
    drag = null;
    if (still && hand.down) {
      settle(9);
      render(passesFor());
    }
    hand.down = false;
    root.classList.remove('hold-ice');
  };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  document.addEventListener('pointerleave', () => {
    hand.on = 0;
  });
  let tiltOn = false;
  const tilt = () => {
    if (tiltOn) return;
    tiltOn = true;
    let n = 0,
      s = 0;
    addEventListener('devicemotion', (e) => {
      const a = e.acceleration;
      if (!a) return;
      const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      n = Math.max(0, n - 0.04);
      if (m > 14 && Math.sign(a.x) !== s) {
        s = Math.sign(a.x);
        if (++n > 3) {
          n = 0;
          shake();
        }
      }
    });
  };
  if (window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission) tilt();
  const DO = {
    fuse,
    shake: () => {
      shake(9);
      if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission)
        DeviceMotionEvent.requestPermission()
          .then((r) => r === 'granted' && tilt())
          .catch(() => {});
    },
    ice: addIce,
    blow: () => {
      blown = 1.5;
    },
    sound: (b) => {
      const on = !S.sound.on;
      on ? S.start() : S.stop();
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'Sound off' : 'Sound on';
    },
    again: () => {
      flavour = 0;
      if (!still) pour = 0;
    },
  };
  addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]');
    if (!b) return;
    DO[b.dataset.do](b);
    document.querySelector('.hint')?.classList.add('gone');
    if (still) {
      settle({ shake: 13, blow: 14, ice: 34, fuse: 125 }[b.dataset.do] || 1);
      dress();
      render(passesFor());
    }
  });
  // where Botch (0) and Fetch (1) stand: x, y, how big, how far their ice leans
  const crewAt = (who) => {
    if (U < 1.2 || U > 2.8) return null;
    const s = phone ? 0.125 : 0.162,
      k = phone ? 0 : smooth(longer),
      seat = phone ? 0 : 1,
      a = cubes[who ? 1 - seat : seat],
      b = cubes[who ? 3 : 2];
    return [
      mix(a.p[0], b.p[0], k),
      mix(a.p[1] + a.h * 0.93, b.p[1] + b.h * 0.93, k) + s * (who ? 0.5 : 0.56) + hop * (who ? 0.6 : 1),
      s * (who ? 0.9 : 1),
      a.a[2],
    ];
  };
  // --- one step of time
  function advance(dt, jump = false) {
    time += dt;
    now = at(U);
    const p = now;
    if (pour < 9) pour += dt;
    const k = jump ? 1 : Math.min(1, dt * 9);
    cam.y = mix(cam.y, p.y, k);
    cam.w = mix(cam.w, p.w, k);
    let want = p.lev;
    const lo = p.y - p.w * asp;
    if (pour < 2.7) {
      want = mix(lo + (phone ? 0.5 : 0.3), p.lev, smooth(pour, -0.1, 2.6) ** 1.1);
      lev = want;
    } else lev = mix(lev, want, jump ? 1 : Math.min(1, dt * 7));
    const fell = (lev0 - lev) / Math.max(dt, 0.001);
    lev0 = lev;
    slurp += ((fell > 0.12 && U > 1.2 ? 1 : 0) - slurp) * Math.min(1, dt * 6);
    film = p.film;
    for (let j = 0; j < 3; j++) {
      sig[j] += (SIG[flavour][j] - sig[j]) * Math.min(1, jump ? 1 : dt * 1.5);
      tint[j] += (TINT[flavour][j] - tint[j]) * Math.min(1, jump ? 1 : dt * 1.5);
    }
    // cubes keep to their places on soft springs, bob, and can be thrown about
    const melt = 1 - 0.22 * smooth(time / 60, 1.5, 9);
    for (const c of cubes) {
      const h = p.ice[c.i],
        under_ = h[1] < lev;
      if (drag && drag.c === c) {
        const tx = hand.x - drag.dx - h[0],
          ty = hand.y - drag.dy - h[1];
        c.v[0] += ((tx - c.o[0]) * 90 - c.v[0] * 14) * dt;
        c.v[1] += ((ty - c.o[1]) * 90 - c.v[1] * 14) * dt;
        c.w[2] += hand.u * dt * 1.2;
      } else if (c.fall) {
        c.v[1] -= 4.4 * dt;
        if ((c.p[1] < lev && lev > lo) || c.o[1] <= 0) {
          c.fall = false;
          if (c.p[1] < lev + 0.05) {
            splash(c.p[0], 34, 1.3);
            ripple = [0.04, c.p[0]];
            S.plop();
          }
          c.v[1] *= 0.4;
          S.clink();
          for (let i = 0; i < 60; i++)
            fizz.free(
              c.p[0] + rnd(-1, 1) * c.h,
              c.p[1] + rnd(-0.8, 0.8) * c.h,
              rnd(-0.1, 0.2),
              rnd(0.002, 0.011),
              rnd(-0.3, 0.3),
              rnd(-0.4, 0.2),
            );
        }
      } else for (let j = 0; j < 3; j++) c.v[j] += (-c.o[j] * 9 - c.v[j] * 2.3) * dt;
      for (let j = 0; j < 3; j++) {
        c.o[j] += c.v[j] * dt;
        c.w[j] += (-c.r[j] * 5 - c.w[j] * 1.7) * dt;
        c.r[j] += c.w[j] * dt;
      }
      const b = c.i * 2.1,
        am = c.i < 5 && U > 1.5 && U < 2.5 ? 0.7 : 1;
      c.p = [
        h[0] + c.o[0] + Math.sin(time * 0.43 + b) * 0.006 * am,
        h[1] +
          c.o[1] +
          Math.sin(time * 0.71 + b * 1.7) * 0.01 * am +
          (under_ && U > 1.6 && U < 2.4 ? ripple[0] * Math.sin(time * 9 + b) * 0.5 : 0),
        h[2] + c.o[2],
      ];
      c.a = [
        h[3] + c.r[0] + Math.sin(time * 0.37 + b) * 0.03,
        h[4] + c.r[1] + Math.sin(time * 0.29 + b * 1.3) * 0.05 * am,
        h[5] + c.r[2] + Math.sin(time * 0.53 + b) * 0.025,
      ];
      c.h = h[6] * melt;
      const s = smooth(U, 1.35, 1.8) * (1 - smooth(U, 2.6, 3));
      c.word =
        c.i < 5
          ? c.i + 2 + 0.985 * s
          : c.i > 5
            ? 0
            : 1 + 0.985 * smooth(U, 0.35, 0.8) * (1 - smooth(U, 1.35, 1.7));
    }
    if (!jump)
      for (let i = 0; i < 8; i++)
        for (let j = i + 1; j < 8; j++) {
          const a = cubes[i],
            b = cubes[j],
            dx = a.p[0] - b.p[0],
            dy = a.p[1] - b.p[1],
            dz = a.p[2] - b.p[2],
            d = Math.hypot(dx, dy, dz),
            m = (a.h + b.h) * 0.96;
          if (d < m && d > 0.01 && (a === drag?.c || b === drag?.c || a.fall || b.fall)) {
            const f = ((m - d) / d) * 34 * dt;
            for (const [c, s] of [
              [a, 1],
              [b, -1],
            ]) {
              c.v[0] += dx * f * s;
              c.v[1] += dy * f * s;
              c.w[2] += dx * f * s * 2;
            }
            if (!(a.hit > time - 0.4)) {
              a.hit = b.hit = time;
              S.clink(0.7);
            }
          }
        }
    // liquid
    flow.place(cam.x - cam.w * 1.0, cam.y - cam.w * asp, cam.w * 2, cam.w * asp * 2);
    aim(p);
    if (jump) flow.w.set(flow.wet);
    if (hand.on && hand.fresh) {
      const u = clamp(hand.u, -5, 5),
        v = clamp(hand.v, -5, 5),
        sp = Math.hypot(u, v);
      flow.splat(hand.x, hand.y, 0.16, (i, w) => {
        flow.u[i] += (u * 0.55 - flow.u[i]) * w * 0.55;
        flow.v[i] += (v * 0.55 - flow.v[i]) * w * 0.55;
        flow.f[i] *= 1 - w * Math.min(0.5, sp * 0.1);
        flow.w[i] *= 1 - w * w * Math.min(0.95, sp * 0.5);
      });
      if (sp > 0.5)
        for (let i = 0; i < fizz.n; i++)
          if (fizz.r[i] > 0) {
            const d = Math.hypot(fizz.x[i] - hand.x, fizz.y[i] - hand.y);
            if (d < 0.045 && R() < sp * 0.1) fizz.letGo(i, u * 0.1);
          }
      hand.fresh = false;
    }
    hand.u *= 0.8;
    hand.v *= 0.8;
    hand.turns = Math.max(0, hand.turns - dt * 2.4);
    if (blown > 0) {
      blown -= dt;
      const [bx, b0] = tip(),
        by = Math.max(b0, fizz.low + 0.02);
      for (let i = 0; i < 3; i++)
        if (R() < dt * 34)
          fizz.free(bx + rnd(-0.03, 0.03), by, rnd(0, 0.3), rnd(0.012, 0.042), rnd(-0.4, 0.4), 0.5);
      flow.splat(bx, by + 0.1, 0.2, (i, w) => {
        flow.v[i] += (U > 3.3 ? 1.5 : 5) * w * dt;
        flow.u[i] += Math.sin(time * 17) * w * dt * 6;
      });
      if (R() < dt * 12) S.glug();
      if (lev < cam.y + cam.w * asp)
        for (const o of [-0.26, 0, 0.24])
          flow.splat(bx + o, lev + 0.02, 0.13, (i, w) => {
            if (flow.box[1] + ((i / flow.nx) | 0) * flow.hy > lev - 0.02)
              flow.f[i] = Math.min(0.9, flow.f[i] + w * dt * 2.4);
          });
    }
    moveBomb(dt);
    flow.step(dt, cam.x - was.x, cam.y - was.y, U > 2.55 && U < 3.5 ? 99 : lev, 0.9, U > 3.3 ? 1.5 : 0.34);
    was.x = cam.x;
    was.y = cam.y;
    ripple[0] *= Math.exp(-dt * 1.2);
    shook -= dt;
    spill *= Math.exp(-dt * 0.8);
    // new bubbles: strings of beads from a few points, and odd ones from below
    fizz.low = cam.y - cam.w * asp;
    const y0 = Math.max(fizz.low - 0.03, 0.01),
      flat = 1 - 0.45 * smooth(time / 60, 2, 10);
    for (const s of strings) {
      s.t -= dt * flat;
      if (s.t < 0 && y0 < lev) {
        s.t += s.p;
        const words_ =
            U < 0.6
              ? phone
                ? 0.4
                : -0.3
              : U < 1.5
                ? phone
                  ? 0.3
                  : 0
                : U > 1.5 && U < 2.5
                  ? phone
                    ? 0.5
                    : -0.1
                  : -9,
          x = s.x < -0.7 && !phone ? -0.835 : s.x;
        if (x < -0.8 || x > words_) fizz.free(x, Math.max(y0, s.y), s.z, s.r, 0, 0.1, 0.8);
      }
    }
    if (R() < dt * (11 + Math.max(0, shook) * 60) * flat && y0 < lev)
      fizz.free(
        (R() * 2 - 1) * cam.w,
        y0,
        R() < 0.22 ? -0.2 - R() * 0.4 : R() * 1.2,
        0.0025 + 0.012 * R() ** 4,
      );
    if (pour < 2.6)
      for (let i = 0; i < 5; i++)
        if (R() < dt * 60) {
          const x = pourX() + rnd(-0.25, 0.25);
          fizz.free(x, lev - rnd(0.02, 0.35), rnd(-0.1, 0.4), rnd(0.002, 0.012), rnd(-1, 1), rnd(-0.6, 0.2));
        }
    fizz.step(dt, (x, y) => flow.at(x, y), lev, pour < 5 ? 2.6 : flat, U < 1 && shook < 0, 1);
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.v -= (d.k === 4 ? 1.2 : 3.4) * dt;
      d.x += d.u * dt;
      d.y += d.v * dt;
      if (
        (d.l !== undefined && (d.l -= dt) < 0) ||
        (d.k === 3 && d.y < lev && d.v < 0) ||
        d.y < fizz.low - 0.1
      ) {
        if (d.k === 3 && R() < 0.3) S.ping(d.r);
        drops.splice(i, 1);
      }
    }
    if (drops.length > 260) drops.splice(0, drops.length - 260);
    hopV -= 4.6 * dt;
    hop += hopV * dt;
    if (hop < 0) {
      hop = 0;
      if (hopV < -0.4) cubes[1].v[1] += hopV * 0.25;
      hopV = 0;
    }
    blink -= dt;
    if (blink < -3.4 - R() * 3) blink = 0.16;
    S.level(
      0.12 + fizz.f / 2600 + spill * 0.4 + (geyser > 0 ? 0.5 : 0),
      geyser > 0 ? 0.6 : pour < 2.6 ? 0.4 : slurp * 0.35,
      geyser > 0 ? 500 : pour < 2.6 ? 420 : 900,
    );
    if (pour < 2.6 && R() < dt * 9) S.glug();
    if (slurp > 0.4 && R() < dt * 14) S.glug();
  }
  const pourX = () => (phone ? 0.12 : 0.16),
    tip = () => [phone ? 0.3 : 0.22, 0.1],
    strings = Array.from({ length: 9 }, (_, i) => ({
      x: [-0.71, -0.47, -0.12, 0.33, 0.57, 0.79, 0.05, -0.3, 0.92][i],
      y: 0,
      z: [0.02, 0.12, 0.3, 0.02, 0.5, 0.06, 0.02, 0.7, 0.3][i],
      p: 0.13 + 0.07 * (i % 4),
      t: 0,
      r: 0.0026 + 0.0007 * (i % 3),
    }));
  // what the froth and the dew are drawn towards
  function aim(p) {
    const { nx, ny, want, wet, hx, hy } = flow,
      [x0, y0] = flow.box,
      f = p.froth,
      cover = smooth(f, 1.02, 1.5),
      collar = phone ? Math.min(1, f) : smooth(f, 0.6, 1),
      risen = pour < 2.6 ? 1 : 0;
    if (cover > 0)
      holes = $('.talks .say > h2, .talks .say li').map((e) => {
        const b = e.getBoundingClientRect(),
          [a, c] = world(b.left, b.bottom),
          [d, g] = world(b.right, b.top);
        return [(a + d) / 2, (c + g) / 2, (d - a) / 2, (g - c) / 2];
      });

    for (let j = 0, k = 0; j < ny; j++) {
      const y = y0 + j * hy;
      for (let i = 0; i < nx; i++, k++) {
        const x = x0 + i * hx,
          d = y - lev;
        let v = 0;
        const lip = 0.03 + 0.05 * collar * x * x + risen * 0.2 + spill * 0.1 + (geyser > 0 ? 0.08 : 0);
        if (d > -lip * 0.45 && d < lip)
          v = Math.max(risen, collar, spill * 0.9) * (d > 0 ? 1 - (d / lip) ** 2 * 0.7 : 1);
        if (cover > 0) {
          let c = 1;
          const rag =
            (phone ? 0.4 : 1) *
            (0.034 * Math.sin(x * 7.3 + y * 3.1 + 0.6) +
              0.03 * Math.sin(y * 11.7 - x * 4.9 + 2.2) +
              0.018 * Math.sin(x * 19 - y * 13));
          for (const [a, b, w, h] of holes) {
            const ax = Math.max(0, Math.abs(x - a) - w),
              ay = Math.max(0, Math.abs(y - b) - h),
              e = Math.hypot(ax, ay) + rag;
            c = Math.min(c, clamp((e - 0.035) * 9));
          }
          const m = 0.5 + 0.5 * Math.sin(x * 5.1 + 1.3) * Math.sin(y * 6.3 + 0.4 + x * 2);
          c *= 0.62 + 0.5 * m;
          v = Math.max(v, c * cover);
        }
        if (p.table > 0 && Math.abs(x) > 0.93) v *= 1 - p.table;
        want[k] = v;
        const ex = Math.abs(x - cam.x) / cam.w,
          ey = Math.abs(y - cam.y) / (cam.w * asp);
        wet[k] =
          p.dew *
          (U < 1 ? smooth((y - cam.y) / (cam.w * asp), -0.72, -0.5) : 1) *
          smooth(Math.max(ex * (phone ? 0.95 : 1.03), ey * 0.96) + 0.35 * ex * ey, 0.86, 1.18);
      }
    }
  }
  // --- one picture
  function render(passes = 1) {
    if (!W || !now) return;
    const p = now,
      sun = [...p.sun, 1],
      base = {
        uCam: [cam.x, cam.y, cam.w, cam.d],
        uAsp: asp,
        uSig: sig,
        uSun: sun,
        uLevel: lev,
        uTime: time,
      },
      iceP = [],
      iceR = [],
      iceQ = [];
    for (const c of cubes) {
      iceP.push(...c.p, c.h);
      iceR.push(...turned(...c.a));
      iceQ.push(c.s, c.milk, c.crack, c.word);
    }
    const [lx, ly, lz, lr, la, lb, lc] = p.lime,
      [tx, ty] = tip(),
      dir = phone ? [0.36, 1, -0.14] : [0.14, 1, -0.2],
      dl = Math.hypot(...dir);
    let [A, B] = last || [T.one, T.two];
    const px = cam.w / (W / 2) / dpr;
    G.over(false);
    for (let i = 0; i < passes; i++) {
      onto(T.raw);
      set(P.trace, {
        ...base,
        uFrame: frame++,
        uLens: band
          ? 0.04
          : 0.05 - 0.022 * clamp(1.3 - Math.abs(U - 1) * 1.3) - 0.032 * clamp(1.3 - Math.abs(U - 2) * 1.3),
        uRes: [T.raw.w, T.raw.h],
        uWave: [0.0035, ripple[0], ripple[1], 0],
        uN: 8,
        uIceP: iceP,
        uIceR: iceR,
        uIceQ: iceQ,
        tN,
        tWord,
        tLime,
        uLimeP: [lx, ly + Math.sin(time * 0.6) * 0.008, lz, lr],
        uLimeR: turned(la, lb, lc + Math.sin(time * 0.4) * 0.04),
        uStrA: [tx, ty, 0.15, phone ? 0.04 : 0.052],
        uStrB: [dir[0] / dl, dir[1] / dl, dir[2] / dl, U > 2.6 ? 4 : 0],
        uFlag: p.flag.slice(0, 4),
        uFlagK: p.flag[4],
        uFoamy: smooth(p.froth, 0.1, 1),
        uFilm: film,
        uTable: p.table,
        uBase: U > 3.2 ? 0.0 : -10,
        uPour: [pourX(), 0.35, pour < 2.45 ? 0.055 * smooth(2.45 - pour, 0, 0.35) : 0, lev],
      });
      full();
      const m = fresh ? 1 : passes > 1 ? 1 / (i + 1) : blur;
      onto(B);
      set(P.mixin, {
        tNew: T.raw.t,
        tOld: A.t,
        uMix: m,
        uHold: passes > 1 ? 1 : 0,
        uShift: [
          (cam.x - seen.x) / seen.w / 2,
          (cam.y - seen.y) / seen.w / asp / 2,
          cam.w / seen.w,
          cam.w / seen.w,
        ],
      });
      full();
      Object.assign(seen, { x: cam.x, y: cam.y, w: cam.w });
      fresh = false;
      [A, B] = [B, A];
    }
    last = [A, B];
    gl.bindTexture(gl.TEXTURE_2D, A.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    const scene = { ...base, uPx: px, tScene: A.t };
    if (!tMap) {
      tMap = G.tex(flow.nx, flow.ny, null, { deep: false });
    }
    gl.bindTexture(gl.TEXTURE_2D, tMap);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, flow.nx, flow.ny, gl.RGBA, gl.UNSIGNED_BYTE, flow.bytes());
    const deep_ = sig.map((s) => Math.exp(-s));
    onto(T.hdr);
    set(P.flat, {
      tA: A.t,
      uDeep: deep_,
      uFoot:
        U < 1
          ? [band ? 0 : 1 - smooth(U, 0.2, 0.7), phone ? 1.35 : 0.5, phone ? 0.34 : 0.3, phone ? 0.01 : 0.66]
          : [
              (phone ? 0.55 : 0.8) * smooth(U, 1.5, 1.8) * (1 - smooth(U, 2.4, 2.7)),
              phone ? 1.35 : 0.6,
              phone ? 0.52 : 0.5,
              0.01,
            ],
    });
    full();
    G.over(true);
    if ((!band || word) && box[1] - box[3] < cam.y + cam.w * asp && U < 4) {
      set(P.etch, {
        ...scene,
        uBox: box,
        uAmt: 0.92,
        uCell: phone ? 0.0085 : 0.0125,
        uEmpty: 0,
        tMask: tName,
      });
      full();
    }
    if (U > 4.3 && !band) {
      const h = 1.34 * asp,
        k = phone ? 0.74 / (name.w / 2) : Math.min(0.36 / (name.w / 2), (0.2 * h) / (name.h / 2));
      set(P.etch, {
        ...scene,
        uBox: [
          phone ? -0.08 : -0.19,
          phone ? 1.14 * asp * 1.05 - 0.537 : 0.56 + 0.19 * h,
          (name.w / 2 + name.pen) * k,
          (name.h / 2 + name.pen) * k,
        ],
        uAmt: smooth(U, 4.4, 4.9),
        uCell: 1,
        uEmpty: 1,
        tMask: tName,
      });
      full();
    }
    set(P.bead, { ...scene, uGain: 1.3 });
    beads.draw(fizz.out, fizz.write(0.05, lev, onIce));
    const b = bomb,
      showBomb = U > 1.15 && U < 2.85 && b.s !== 'gone';
    if (showBomb) {
      const deep = Math.max(0, lev - b.y),
        veil = sig.map((s) => Math.exp(-s * deep * 1.3));
      if (b.s !== 'fall' && b.s !== 'sink') {
        set(P.cord, {
          ...base,
          uFrom: [b.x + b.a * b.size * 0.5, b.y + b.size * 0.9, hangX(), cam.y + cam.w * asp + 0.3],
          uWid: 0.0085,
          uSun: sun,
        });
        full();
      }
      set(P.toy, {
        ...base,
        uAt: [b.x, b.y, b.size, 0],
        uR: turned(
          b.s === 'sink' ? b.t : 0,
          Math.sin(time * 0.8) * 0.42 + (b.s === 'fall' ? b.t * 3 : 0),
          b.a,
        ),
        uKind: 1,
        uAct: [0, 0, 0, 0],
        tMark,
        uVeil: veil,
        uPxT: px / b.size,
      });
      full();
      if (b.s === 'burn') {
        const [sx, sy] = spark();
        set(P.spark, {
          ...base,
          uAt: [sx, sy, 0.07, 0],
          uAct: [time * 2.2, 0.8 + 0.4 * Math.sin(time * 47), 0, 0],
        });
        full();
      }
    }
    // Botch on one piece of ice, Fetch on the next
    [crewAt(0), crewAt(1)].forEach((at, i) => {
      if (!at) return;
      const glad = hop > 0.01;
      set(P.toy, {
        ...base,
        uAt: [at[0], at[1], at[2], 0],
        uR: turned(-hopV * 0.06, look[0] * 0.5, Math.sin(time * 1.3 + i) * 0.03 + at[3] * 0.5),
        uKind: i ? 2 : 0,
        uAct: [
          i
            ? time * (glad ? 1 : 0.35)
            : glad
              ? 0.8 + 0.2 * Math.sin(time * 26)
              : 0.75 + 0.18 * Math.sin(time * 5),
          clamp(blink / 0.05),
          look[0],
          look[1],
        ],
        tMark,
        uVeil: [1, 1, 1],
        uPxT: px / at[2],
      });
      full();
    });
    set(P.froth, {
      ...scene,
      tMap,
      tN,
      uTop: smooth(p.froth, 1.55, 2),
      uTint: tint,
      uCell: phone ? 0.03 : 0.034,
      uDrift: [Math.sin(time * 0.05) * 0.03, U > 2.5 && U < 3.5 ? time * 0.004 : lev, 0, 0],
    });
    full();
    if (drops.length) {
      let n = 0;
      const o = spray;
      for (const d of drops) {
        o[n++] = d.x;
        o[n++] = d.y;
        o[n++] = d.z;
        o[n++] = d.r * (d.l !== undefined ? clamp(d.l * 5) : 1);
        o[n++] = Math.abs(d.z) * 0.02;
        o[n++] = 0;
        o[n++] = d.k;
        const s = clamp(Math.abs(d.v) * 0.1, 0, 0.3);
        o[n++] = 1 - s;
      }
      set(P.bead, { ...scene, uGain: 1 });
      beads.draw(o, n / 8);
    }
    if (p.dew > 0.02) {
      set(P.dew, { ...scene, tMap, uCell: phone ? 0.034 : 0.04 });
      full();
    }
    G.over(false);
    const soften = (s, a, c, cut) => {
      onto(c);
      set(P.down, { tA: s.t, uD: [1 / a.w, 0], uCut: cut });
      full();
      onto(a);
      set(P.down, { tA: c.t, uD: [0, 1 / a.h], uCut: 0 });
      full();
    };
    soften(T.hdr, T.b1, T.b2, 1.6);
    soften(T.b1, T.c1, T.c2, 0);
    onto(null, canvas.width, canvas.height);
    set(P.finish, {
      tA: T.hdr.t,
      tB: T.b1.t,
      tC: T.c1.t,
      uTime: time,
      uDeep: deep_,
      uHead: band ? 0 : 1 - smooth(U, 1.57, 1.67) * (1 - smooth(U, 2.37, 2.47)) - smooth(U, 3.5, 3.6),
      uRes: [canvas.width, canvas.height],
    });
    full();
    root.classList.add('on', 'lit');
  }
  const seen = { x: 0, y: 2.3, w: 0.86 },
    spray = new Float32Array(300 * 8);
  function onIce(one) {
    for (const c of cubes) {
      const m = turned(...c.a);
      for (const [a, b, d, r] of c.beads) {
        const x = a * c.h,
          y = b * c.h,
          z = d * c.h,
          X = c.p[0] + m[0] * x + m[3] * y + m[6] * z,
          Y = c.p[1] + m[1] * x + m[4] * y + m[7] * z,
          Z = c.p[2] + m[2] * x + m[5] * y + m[8] * z,
          N = d > 0.99 ? m[8] : b > 0.99 ? m[5] : a > 0.99 ? m[2] : -m[2];
        if (N < 0.12 || Y > lev - 0.01) continue;
        const D = 1 - Z;
        if (D > -0.05) one(X, Y, Math.max(0.021, D), r, 1, 1);
      }
    }
  }
  // --- the page
  let ins = $('.stop .in');
  const pale = (u) => (u > 1.62 && u < 2.42) || u > 3.55;
  function dress() {
    ins.forEach((e, i) => {
      const d = Math.abs(U - i),
        o = i === 0 ? 1 - smooth(U, 0.15, 0.55) : 1 - smooth(d, 0.22, 0.5);
      e.style.setProperty('--o', o.toFixed(3));
      e.classList.toggle('off', o < 0.3);
    });
    root.classList.toggle('pale', pale(U));
    root.classList.toggle('instudio', U > 1.5 && U < 2.5);
    if (U > 0.4) document.querySelector('.hint')?.classList.add('gone');
  }
  addEventListener('focusin', (e) => {
    const s = e.target.closest?.('.stop');
    if (!s || !e.target.matches(':focus-visible')) return;
    const i = $('.stop').indexOf(s);
    if (Math.abs(U - i) > 0.2) scrollTo({ top: stops[i][0] + 2, behavior: 'instant' });
  });
  function settle(n = 70) {
    for (let i = 0; i < n; i++) advance(0.05, i < 2);
  }
  const passesFor = () => +q.get('n') || 14;
  let due = 0;
  const redraw = () => {
    if (due) return;
    due = requestAnimationFrame(() => {
      due = 0;
      U = Math.round(place(scrollY));
      settle(40);
      dress();
      render(passesFor());
    });
  };
  if (!fit()) {
    addEventListener('resize', function once() {
      if (fit()) {
        removeEventListener('resize', once);
        if (!G.busy()) go();
        else setTimeout(once, 200);
      }
    });
    return;
  }
  addEventListener('resize', () => {
    if (!fit()) return;
    if (still || pinned) {
      advance(0.01, true);
      render(passesFor());
    } else render(1);
  });
  window.world = {
    run: (n) => {
      for (let i = 0; i < n; i++) advance(0.05);
      render(pinned ? passesFor() : 1);
    },
    cam,
    fizz,
    flow,
    cubes,
    bomb,
    do: DO,
    shake,
    crack,
    pop,
    set: (k, v) => {
      if (k === 'longer') {
        up = !!v;
        longer = v;
      }
      if (k === 'flavour') {
        flavour = v;
      }
    },
    get state() {
      return { U, lev, time, pour, scale, fine, frame, f: fizz.f, n: fizz.n, longer, bomb: bomb.s, geyser };
    },
  };
  window.photograph = (u, w = 20) => {
    if (band) {
      settle(30);
      window.world.run(Math.max(1, w));
      return 0;
    }
    const i = Math.floor(u),
      y =
        u >= 5
          ? 1e7
          : mix(
              stops[i][0] + (u === i ? 2 : stops[i][1] - H),
              u === i ? stops[i][0] + 2 : stops[i + 1][0],
              u - i,
            );
    scrollTo({ top: y, behavior: 'instant' });
    U = u;
    settle(30);
    dress();
    window.world.run(Math.max(1, w));
    return 0;
  };
  // the graphics card may need a while to get ready. Until then the page shows its words and stays quick
  (function wait() {
    if (G.busy()) setTimeout(wait, 40);
    else
      try {
        go();
      } catch (e) {
        root.classList.remove('js', 'on', 'lit');
        throw e;
      }
  })();
  function go() {
    if (pinned) {
      root.classList.add('pinned');
      U = +q.get('u');
      photograph(U, +(q.get('warm') || 20));
      document.title += ' ready';
      return;
    }
    if (still) {
      U = Math.round(place(scrollY));
      settle(90);
      dress();
      render(passesFor());
      addEventListener('scroll', redraw, { passive: true });
      if (q.has('still')) document.title += ' ready';
      return;
    }
    let before = performance.now(),
      slow = 0,
      quick = 0;
    U = place(scrollY);
    advance(0.001, true);
    if (U > 0.6) pour = 9;
    if (band) fizz.full();
    requestAnimationFrame(function loop(t) {
      requestAnimationFrame(loop);
      const raw = Math.max(0, t - before) / 1000;
      before = t;
      if (document.hidden || (band && scrollY > H + 40)) return;
      const target = place(scrollY);
      U += (target - U) * Math.min(1, raw * 9);
      if (Math.abs(target - U) < 0.0005) U = target;
      const dt = Math.min(0.1, raw);
      for (let left = dt; left > 1e-4; left -= 0.034) advance(Math.min(0.034, left));
      dress();
      blur = clamp(1 - Math.exp(-dt / 0.11), 0.12, 0.5);
      render(1);
      if (raw < 1.5) {
        if (raw > 1 / 38) {
          slow += Math.min(raw, 0.5);
          quick = 0;
        } else {
          slow = Math.max(0, slow - raw * 0.5);
          quick += raw;
        }
        if (slow > 1.6) {
          slow = -1.5;
          if (fine > 1.4e5) {
            fine *= 0.6;
            fit();
          } else if (dpr > (phone ? 0.95 : 0.66)) {
            scale *= 0.82;
            fit();
          }
        }
      }
    });
  }
}
