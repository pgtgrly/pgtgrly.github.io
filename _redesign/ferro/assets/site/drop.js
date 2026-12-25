// One litre of magnetic liquid on a sheet of polished orange. The words are pools of it, standing up in spikes;
// the drop hangs over them, drinks each word as you scroll and pours the next one. The pointer is a magnet.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { write } from './kit/strokes.js';
import words, { before as now, after as later } from './words.js';
import { open } from './gpu.js';
import { QUAD, SPLATV, SPLAT, SKIN, TALL, STAIN, SHEET, BLENDIN, BLUR, FINISH } from './light.js';
import { DROP, SHADE, SEEDS } from './forms.js';
import { PAIR } from './crew.js';
import { seats, Liquid } from './liquid.js';

const root = document.documentElement,
  canvas = document.querySelector('.drop'),
  band = canvas.dataset.drop === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u'),
  still = reduced || q.has('still');
const acts = [...document.querySelectorAll('.act')],
  split = (s) =>
    s
      .replace(/[.,]/g, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toUpperCase()
      .trim()
      .split(/[\s|]+/)
      .filter(Boolean);
const FORM = { ball: 0, bomb: 1, cat: 2, wave: 3, nib: 4, pool: 5, lens: 6 },
  scenes = band
    ? [{ form: 'ball', rows: canvas.dataset.wall ? [canvas.dataset.wall] : [] }]
    : acts.map((a) => ({
        form: a.dataset.form,
        rows: a.dataset.wall.includes('|') ? a.dataset.wall.split('|') : split(a.dataset.wall),
      })),
  after = split(words.studio?.line?.[1] || 'Bang');
// where things stand on the screen (-1 to 1 both ways): each line of a word [left, right, top, foot], then the drop [x, y, size, how high it hangs]
const WIDE = {
  ball: {
    rows: [
      [-0.92, 0.9, 0.765, 0.27],
      [-0.92, 0.3, 0.14, -0.43],
    ],
    drop: [0.66, -0.31, 0.86, 1.5],
    pitch: 50,
  },
  bomb: {
    rows: [
      [-0.92, 0.24, 0.84, 0.4],
      [-0.92, 0.24, 0.28, -0.18],
    ],
    alt: [
      [-0.92, 0.24, 0.84, 0.46],
      [-0.92, 0.3, 0.36, 0.04],
    ],
    drop: [0.62, 0.02, 0.86, 1.7],
    crew: [0.45, -0.72, 0.74, -0.76, 0.33], // where the robot stands, where the dog sits, how tall: parts of the picture
    pitch: 48,
  },
  lens: {
    rows: [
      [-0.92, 0.36, 0.84, 0.36],
      [-0.92, 0.52, 0.24, -0.3],
    ],
    drop: [0.34, 0.2, 0.84, 1.0],
    pitch: 54,
  },
  wave: { rows: [[-0.92, 0.3, 0.82, 0.06]], drop: [0.64, 0.2, 0.84, 1.5], pitch: 46 },
  nib: { rows: [[-0.92, 0.42, 0.82, 0.16]], drop: [0.66, 0.06, 0.84, 1.9], pitch: 50 },
  pool: {
    rows: [
      [-0.92, -0.12, 0.84, 0.38],
      [-0.92, 0.22, 0.26, -0.22],
    ],
    drop: [0.63, 0.1, 0.84, 0.55],
    pitch: 50,
  },
};
const TALL_ = {
  ball: {
    rows: [
      [-0.9, 0.9, 0.8, 0.52],
      [-0.9, 0.9, 0.42, 0.12],
    ],
    drop: [0.02, -0.21, 0.96, 0.62],
    pitch: 56,
  },
  bomb: {
    rows: [
      [-0.9, 0.9, 0.86, 0.66],
      [-0.9, 0.9, 0.58, 0.36],
    ],
    alt: [
      [-0.9, 0.9, 0.86, 0.7],
      [-0.9, 0.9, 0.63, 0.48],
    ],
    drop: [-0.1, 0.085, 0.64, 0.36],
    crew: [0.49, -0.05, 0.75, -0.07, 0.155],
    pitch: 52,
  },
  lens: {
    rows: [
      [-0.9, 0.9, 0.84, 0.46],
      [-0.9, 0.9, 0.36, -0.1],
    ],
    drop: [0.1, 0.35, 0.86, 1.1],
    pitch: 58,
  },
  wave: { rows: [[-0.9, 0.9, 0.82, 0.54]], drop: [0, 0.22, 0.8, 1.3], pitch: 52 },
  nib: { rows: [[-0.9, 0.9, 0.82, 0.56]], drop: [0.16, 0.2, 0.78, 1.6], pitch: 52 },
  pool: {
    rows: [
      [-0.9, 0.3, 0.84, 0.6],
      [-0.9, 0.9, 0.52, 0.26],
    ],
    drop: [0, -0.06, 0.84, 0.4],
    pitch: 54,
  },
};

function begin() {
  const G = open(canvas, pin);
  if (!G) throw 'no 3D here';
  const { gl, set, full, onto } = G;
  const P = {
    splat: G.prog(SPLATV, SPLAT),
    skin: G.prog(QUAD, SKIN),
    tall: G.prog(QUAD, TALL),
    stain: G.prog(QUAD, STAIN),
    shade: G.prog(QUAD, SHADE),
    sheet: G.prog(QUAD, SHEET),
    drop: G.prog(QUAD, DROP),
    pair: G.prog(QUAD, PAIR),
    mixin: G.prog(QUAD, BLENDIN),
    blur: G.prog(QUAD, BLUR),
    finish: G.prog(QUAD, FINISH),
  };
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const R = rng(7),
    N = band ? 900 : 3400,
    liquid = new Liquid(N, R),
    draw = G.many(N);
  let W = 0,
    H = 0,
    w = 0,
    h = 0,
    asp = 1,
    tall = false,
    scale = still || pin ? 1 : soft ? 0.4 : 0.85,
    tops = [];
  // the short word and the long one as distances, for the shape the drop takes after the bang
  const catTex = (() => {
    const W = 832,
      H = 416,
      s = W / 5.2,
      a = new Uint8Array(W * H),
      seg = [now, later].map((w, n) => {
        const gap = n ? 0.34 : 0.42,
          t = write(w, { height: Math.min(0.92, 4.7 / Math.max(1, write(w, { gap }).box.w)), gap }),
          out = [];
        for (const st of t.strokes)
          for (let i = 1; i < st.length; i++)
            out.push([...st[i - 1], st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]]);
        return out;
      });
    for (let n = 0; n < 2; n++)
      for (let j = 0; j < H / 2; j++)
        for (let i = 0; i < W; i++) {
          const x = (i + 0.5) / s - 2.6,
            y = ((j + 0.5) / (H / 2) - 0.5) * 1.3;
          let m = 1e9;
          for (const [ax, ay, dx, dy] of seg[n]) {
            const l = dx * dx + dy * dy || 1e-9,
              k = clamp(((x - ax) * dx + (y - ay) * dy) / l),
              ex = x - ax - dx * k,
              ey = y - ay - dy * k,
              d = ex * ex + ey * ey;
            if (d < m) m = d;
          }
          a[i + (j + (n * H) / 2) * W] = clamp(Math.sqrt(m) / 1.2 + 0.5) * 255;
        }
    return G.grey(W, H, a);
  })();

  // where the spikes of the ball and the bomb stand
  let spots = null;
  const spread = () => {
    const p = G.prog(QUAD, SEEDS);
    spots = [320, 220].map((n) => {
      const t = G.target(512, 512);
      onto(t);
      set(p, { uN: n });
      full();
      return t;
    });
  };

  /* the camera, and finding places on the sheet through it */
  const K = 0.34,
    cam = { eye: [0, 0, 0], m: new Float32Array(9), pitch: 0, eye0: [0, 0, 0], m0: new Float32Array(9) },
    dist = () => (tall ? 13.6 : band ? 6.4 : 9 * Math.max(1, 1.5 / asp));
  const aim = (deg, yaw = 0, sway = [0, 0]) => {
    const p = ((deg + sway[1]) * Math.PI) / 180,
      y = yaw + sway[0],
      D = dist(),
      c = Math.cos(p),
      s = Math.sin(p),
      sy = Math.sin(y),
      cy = Math.cos(y);
    return {
      eye: [D * sy * c, D * s, D * cy * c],
      m: [cy, 0, -sy, -sy * s, c, -cy * s, sy * c, s, cy * c],
      pitch: p,
    };
  };
  const ray = (C, x, y) => {
    const a = x * K * asp,
      b = y * K,
      m = C.m,
      d = [m[0] * a + m[3] * b - m[6], m[1] * a + m[4] * b - m[7], m[2] * a + m[5] * b - m[8]];
    return d;
  };
  const at = (C, x, y, lift = 0) => {
    const d = ray(C, x, y),
      t = (lift - C.eye[1]) / Math.min(-0.02, d[1]);
    return [C.eye[0] + d[0] * t, lift, C.eye[2] + d[2] * t];
  };
  const see = (C, p) => {
    const v = [p[0] - C.eye[0], p[1] - C.eye[1], p[2] - C.eye[2]],
      m = C.m,
      X = m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
      Y = m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
      Z = -(m[6] * v[0] + m[7] * v[1] + m[8] * v[2]);
    return [X / Z / K / asp, Y / Z / K, Z];
  };

  /* what each stop looks like at this size of window */
  let set_ = [],
    extra = null;
  const plan = (s) => {
    if (band) {
      const word = s.rows.length;
      return {
        rows: [[-0.5, asp < 1.6 ? 0.5 : 0.42, 0.62, -0.4]],
        drop: asp < 1.6 ? [0.58, -0.42, 0.46, 0.9] : [word ? 0.62 : 0.5, -0.16, 0.72, 1.3],
        pitch: 56,
      };
    }
    return (tall ? TALL_ : WIDE)[s.form];
  };
  const lay = (s, rows, boxes, opt = {}) => {
    const p = plan(s),
      C = aim(p.pitch),
      d = at(C, p.drop[0], p.drop[1], p.drop[3]),
      foot = [d[0], d[2]];
    return seats(
      rows.map((r, i) => {
        const b = boxes[Math.min(i, boxes.length - 1)],
          a = at(C, b[0], b[3]),
          c = at(C, b[1], b[3]),
          top = at(C, 0, b[2]);
        return { s: r, x0: a[0], x1: c[0], top: top[2], base: a[2], gap: r.length > 9 ? 0.34 : 0.42 };
      }),
      foot,
      rng(3),
      { across: tall ? 1.55 : 1.62, written: s.form === 'nib', max: band ? 860 : 3000, ...opt },
    );
  };
  const layout = () => {
    set_ = scenes.map((s) => {
      const p = plan(s),
        C = aim(p.pitch);
      return {
        s,
        p,
        C,
        made: null,
        get word() {
          return (this.made ||= s.rows.length ? lay(s, s.rows, p.rows) : { list: [], sp: 0.15 });
        },
      };
    });
    const b = scenes.findIndex((s) => s.form === 'bomb');
    extra =
      b < 0
        ? null
        : {
            made: null,
            get word() {
              return (this.made ||= lay(scenes[b], after, plan(scenes[b]).alt));
            },
          };
  };
  let T = {};
  const HX = () => (band || !tall ? [2048, 1312] : [1024, 1920]);
  const fit = () => {
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight;
    if (!cw || !ch) return false;
    const d = Math.min(devicePixelRatio, tall ? 2 : 1.75);
    W = Math.round(cw * d);
    H = Math.round(ch * d);
    canvas.width = W;
    canvas.height = H;
    const wasTall = tall,
      was = asp;
    asp = W / H;
    tall = !band && asp < 0.82;
    w = Math.max(2, Math.round(W * scale));
    h = Math.max(2, Math.round(H * scale));
    for (const t of Object.values(T)) t.drop?.();
    const [a, b] = HX(),
      k = soft && !pin && !still ? 0.5 : 1,
      hw = Math.round(a * k),
      hh = Math.round(b * k);
    T = {
      splat: G.target(hw, hh),
      skin: G.target(hw, hh, { mip: true }),
      m0: G.target(hw >> 3, hh >> 3),
      m1: G.target(hw >> 3, hh >> 3),
      m2: G.target(hw >> 5, hh >> 5),
      stain: G.target(hw >> 1, hh >> 1),
      shade: G.target(192, 192, { mip: true }),
      now: G.target(w, h, { depth: true }),
      a: G.target(w, h),
      b: G.target(w, h),
      b1: G.target(w >> 2, h >> 2),
      b2: G.target(w >> 2, h >> 2),
      c1: G.target(w >> 4, h >> 4),
      c2: G.target(w >> 4, h >> 4),
    };
    fresh = 1;
    for (const c of document.querySelectorAll('.copy')) c.style.setProperty('--h', c.offsetHeight + 'px');
    tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
    if (wasTall !== tall || Math.abs(was - asp) > 0.01 || !set_.length) {
      layout();
      return 2;
    }
    return true;
  };

  /* the visitor, the magnet, the drops that come loose, the bang */
  let pinned = +q.get('u') || 0,
    fresh = 1,
    t = 0,
    u = -9,
    here = -1,
    box = [0, 0, 1, 1],
    boom = 0,
    bang0 = -99,
    stay = 0,
    long = 0,
    cat = 0,
    own = null,
    ownT = 0,
    press = 0,
    hold = 0,
    pulse = [0, 0, 0],
    seen = 0,
    lift = 0,
    power = 1,
    power0 = 1,
    front = 99,
    glow = 1;
  const m = { x: 0.3, y: 0.2, on: 0, down: 0 },
    ptr = [0, 0, 0],
    mag = [0.5, 0.4, 0.6],
    sway = [0, 0],
    pos = [0, 2, 0, 1],
    drops = Array.from({ length: 12 }, (_, i) => ({
      a: R() * TAU,
      b: R() * TAU,
      s: 0.3 + R() * 0.5,
      R: 0.035 + R() * 0.06,
      p: [0, 0, 0],
      v: [0, 0, 0],
      i,
    })),
    bombAt = scenes.findIndex((s) => s.form === 'bomb');
  const place = () => {
    if (band) return 0;
    if (pin) return pinned;
    let i = 0;
    const y = scrollY;
    while (i < acts.length - 1 && y >= tops[i + 1]) i++;
    const a = tops[i],
      b = i < acts.length - 1 ? tops[i + 1] : a + 1,
      k = clamp((y - a) / (b - a));
    return Math.min(acts.length - 1, i + (reduced ? Math.round(k) : smooth(0.3, 0.98, k)));
  };
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    m.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    m.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    m.on = 4;
  };
  const atBomb = () => bombAt >= 0 && Math.abs(u - bombAt) < 0.3,
    nearDrop = () => {
      const s = see(cam, pos);
      return Math.hypot((m.x - s[0]) * asp, m.y - s[1]) < (pos[3] * 1.35) / (s[2] * K);
    };
  addEventListener(
    'pointermove',
    (e) => {
      point(e);
      if (still) again();
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest?.('a,button,input')) return;
      point(e);
      m.on = 6;
      m.down = 1;
      ring();
      if (atBomb() && nearDrop()) bang();
    },
    { passive: true },
  );
  for (const e of ['pointerup', 'pointercancel', 'blur'])
    addEventListener(e, () => {
      m.down = 0;
    });
  const ring = () => {
    pulse = [ptr[0], ptr[1], 0.01];
    const f = at(cam, m.x, m.y, 0.1);
    pulse[0] = f[0];
    pulse[1] = f[2];
  };
  const bang = () => {
    if (still) {
      cat = 1 - cat;
      again(true);
      return;
    }
    if (t - bang0 < 2.6) return;
    bang0 = t;
    const f = [pos[0], pos[2]];
    liquid.blast(f[0], f[1], 9);
    for (const d of drops) {
      const z = R() * 2 - 1,
        a = R() * TAU,
        k = Math.sqrt(1 - z * z),
        v = 3.2 + R() * 3.6;
      d.p = [0, 0, 0];
      d.v = [Math.cos(a) * k * v, z * v, Math.sin(a) * k * v * 0.5];
    }
  };
  document.querySelector('[data-do=bang]')?.addEventListener('click', bang);
  // with the magnet off there is nothing to hold the spikes up; the change runs outwards from the drop
  const onoff = document.querySelector('[data-do=magnet]'),
    magnet = (v) => {
      power0 = power;
      power = v;
      front = 0;
      if (onoff) onoff.textContent = v ? onoff.dataset.off : onoff.dataset.on;
      if (still) {
        power0 = v;
        glow = v;
        again(true);
      }
    };
  onoff?.addEventListener('click', () => magnet(1 - power));
  // type a word and the liquid writes it
  addEventListener('keydown', (e) => {
    if (
      band ||
      still ||
      (pin && !world.live) ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (e.key.length !== 1 && e.key !== 'Backspace') ||
      here > 0
    )
      return;
    const f = document.activeElement;
    if (
      (f && f !== document.body && (e.key === ' ' || !/^(A|BUTTON)$/.test(f.tagName))) ||
      (e.key === ' ' && !own)
    )
      return;
    const c = e.key.toUpperCase();
    if (e.key !== 'Backspace' && !/^[A-Z0-9 !+&'-]$/.test(c)) return;
    if (e.key === ' ') e.preventDefault();
    own = e.key === 'Backspace' ? (own || '').slice(0, -1) : ((own || '') + c).slice(0, 12);
    ownT = t;
    const L = own.trim().split(/\s+/).filter(Boolean);
    if (!L.length) {
      own = null;
      liquid.become(set_[0].word, true);
      liquid.fill = 1;
      return;
    }
    const s = set_[0];
    liquid.become(lay(s.s, L.slice(0, 2), s.p.rows), true);
    liquid.fill = 1;
  });

  const rotI = (a, y, z) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c * y - s * z, s * y + c * z];
  };
  function advance(dt) {
    t += dt;
    m.on = Math.max(0, m.on - dt);
    if (!W) return;
    const go = place();
    u = u < -1 || still || pin ? go : u + (go - u) * Math.min(1, dt * 7);
    const i = clamp(Math.floor(u), 0, scenes.length - 1),
      j = Math.min(scenes.length - 1, i + 1),
      f = u - i,
      near = clamp(Math.round(u), 0, scenes.length - 1),
      S = set_[near],
      k = smooth(0.2, 0.8, f),
      A = set_[i].p,
      B = set_[j].p;
    const idle = m.on > 0 ? 0 : 1;
    sway[0] += ((idle ? Math.sin(t * 0.21) * 0.018 : -m.x * 0.035) - sway[0]) * Math.min(1, dt * 1.6);
    sway[1] += ((idle ? Math.sin(t * 0.17) * 0.7 : m.y * 1.6) - sway[1]) * Math.min(1, dt * 1.6);
    const C = aim(mix(A.pitch, B.pitch, k), 0, pin ? [0, 0] : sway);
    cam.eye0 = cam.eye;
    cam.m0.set(cam.m);
    cam.eye = C.eye;
    cam.m.set(C.m);
    cam.pitch = C.pitch;
    /* which word lies there, and how much of it */
    if (near !== here) {
      const first = here < 0;
      here = near;
      own = null;
      if (!power) magnet(1);
      if (near === bombAt) {
        bang0 = -99;
        cat = still ? cat : 0;
      }
      liquid.become(S.word);
      if (first && !pin && !still) liquid.fill = 0;
      stay = 0;
    }
    stay += dt;
    if (own !== null && t - ownT > 7) {
      own = null;
      liquid.become(set_[0].word, true);
      liquid.fill = 1;
    }
    if (near === bombAt) {
      const s = t - bang0,
        alt = s > 0.05 && s < 11.6;
      if (!still) {
        const now = liquid.word === extra.word;
        if (alt !== now) {
          liquid.become(alt ? extra.word : S.word, true);
          liquid.fill = 1;
        }
        cat = s < 0.1 || !later ? 0 : s < 11 ? 1 : 1 - smooth(11, 12.4, s);
        long = smooth(4.4, 5.4, s);
        if (stay > 9 && s > 20 && Math.abs(u - near) < 0.1) bang();
      } else {
        long = 1;
        const want = cat ? extra.word : S.word;
        if (liquid.word !== want) {
          liquid.become(want, true);
          liquid.settle([0, 0]);
        }
      }
    }
    boom = ((s) => (s < 2.8 ? smooth(0, 0.11, s) * (1 - smooth(1.5, 2.7, s)) * 1.3 : 0))(t - bang0);
    const off = Math.abs(u - near),
      full_ = 1 - smooth(0.16, 0.46, off);
    /* the drop */
    const d = [
      mix(A.drop[0], B.drop[0], k),
      mix(A.drop[1], B.drop[1], k),
      mix(A.drop[2], B.drop[2], k),
      mix(A.drop[3], B.drop[3], k),
    ];
    {
      const c = tall ? [0, 0.12, 0.7, 0.5] : [0.6, -0.22, 0.64, 1.4],
        a =
          (i === bombAt || j === bombAt) && near === bombAt
            ? smooth(0, 0.6, cat) * (1 - smooth(0.1, 0.5, off))
            : 0;
      for (let b = 0; b < 4; b++) d[b] = mix(d[b], c[b], a);
    }
    let goal = at(C, d[0], d[1], d[3] + Math.sin(t * 0.9) * 0.05),
      up = liquid.flow * 0.45,
      size = d[2] * (1 + 0.17 * Math.cbrt(liquid.in / N) - 0.1) * (1 + liquid.flow * 0.05 * Math.sin(t * 15)),
      quick = 4;
    const writing =
        S.s.form === 'nib' && off < 0.3 && liquid.fill < 0.995 && !still && !(pin && !world?.live),
      form = u > near ? S.s.form : S.s.form;
    if (form === 'lens' && off < 0.4) {
      const b = S.word.box,
        x0 = b[0].x0,
        x1 = Math.max(...b.map((r) => r.cx + (r.t.box.w * r.sx) / 2)),
        z0 = b[0].top,
        z1 = b.at(-1).base,
        z = (z0 + z1) / 2,
        sx = pin && !world?.live ? 0.97 : 0.5 + 0.5 * Math.sin(t * 0.42);
      let X = mix(x0 + 0.7, x1 + (tall ? -1.15 : 0.1), sx),
        Z = z + (pin && !world?.live ? 0.16 : Math.sin(t * 0.63) * 0.2) * (z1 - z0);
      if (!idle && m.y > -0.55) {
        X = tall ? clamp(ptr[0], x0 + 0.5, x1 - 1.1) : ptr[0];
        Z = clamp(ptr[1], z0, z1);
      }
      const v = [goal[0], goal[1], goal[2]],
        g = smooth(0.4, 0.1, off);
      goal = [mix(v[0], X, g), mix(v[1], d[3], g), mix(v[2], Z + 0.5, g)];
      quick = 2.6;
    }
    if (writing) {
      const L = S.word.list,
        tip = L[Math.min(L.length - 1, Math.floor(liquid.fill * L.length))] || L[0],
        tl = [-0.6 * size, ...rotI(-C.pitch * 0.85, -1.34 * size, 0.1 * size)];
      goal = [tip.x - tl[0], 0.1 - tl[1] + 0.02, tip.z - tl[2]];
      quick = 16;
    }
    if (!writing) goal[1] += up;
    for (let a = 0; a < 3; a++)
      pos[a] = seen ? pos[a] + (goal[a] - pos[a]) * Math.min(1, dt * quick) : goal[a];
    pos[3] = seen ? pos[3] + (size - pos[3]) * Math.min(1, dt * 6) : size;
    seen = 1;
    /* the magnet: your pointer, or a slow one of its own when you do nothing */
    const fl = idle
        ? (() => {
            const b = S.word.box;
            if (!b) return [Math.sin(t * 0.5) * 2, 0, 0];
            const r = b[Math.floor(t / 9) % b.length],
              v = (t % 9) / 9,
              x = mix(r.x0 - 0.4, r.cx + (r.t.box.w * r.sx) / 2 + 0.5, 0.5 - 0.5 * Math.cos(v * TAU));
            return [x, 0, r.cz + Math.sin(t * 0.8) * 0.3];
          })()
        : at(C, m.x, m.y, 0.12),
      pw = idle ? 0.55 : 1;
    for (const [a, b] of [
      [0, 0],
      [1, 2],
    ])
      ptr[a] += (fl[b] - ptr[a]) * Math.min(1, dt * (idle ? 2.5 : 14));
    ptr[2] += (pw * full_ * power - ptr[2]) * Math.min(1, dt * 4);
    front += dt * 7.5;
    if (front > 14) power0 = power;
    glow += (power - glow) * Math.min(1, dt * 5);
    hold = m.down === 1 ? hold + dt : 0;
    press += ((m.down ? 1 : 0) - press) * Math.min(1, dt * 7);
    if (pulse[2]) {
      pulse[2] += dt * 4.6;
      if (pulse[2] > 9) pulse[2] = 0;
    }
    {
      const s = see(C, pos),
        I =
          idle && !pin
            ? [Math.sin(t * 0.5) * 0.8, 0.35 + Math.sin(t * 0.37) * 0.5]
            : idle
              ? [-0.2, 0.7]
              : [(m.x - s[0]) * asp, m.y - s[1]],
        a = [I[0], I[1], 0.62],
        l = Math.hypot(...a),
        g = Math.min(1, dt * 4);
      for (let b = 0; b < 3; b++) mag[b] += (a[b] / l - mag[b]) * g;
    }
    /* the liquid */
    const foot = writing
        ? (() => {
            const L = S.word.list,
              p = L[Math.min(L.length - 1, Math.floor(liquid.fill * L.length))];
            return [p.x, p.z];
          })()
        : [pos[0], pos[2]],
      sw =
        form === 'lens' && off < 0.4
          ? [pos[0], pos[2] - 0.55 * pos[3] * 0.5, pos[3] * 0.98, 1.7 * full_, 1]
          : null;
    liquid.step(dt, {
      foot,
      fill: full_,
      rate: S.s.form === 'nib' ? 0.26 : 0.85,
      ptr,
      press: power && hold > 0.16 ? hold : 0,
      feed: !idle && nearDrop(),
      ring: [pulse[0], pulse[1], pulse[2], 1.9 * Math.exp(-pulse[2] * 0.3)],
      waves: form === 'wave' ? 1 : 0,
      front: [power0, power, front],
      swell: sw,
      t,
      run: tall ? 8 : 7,
    });
    drops.forEach((d) => {
      const w = t * d.s + d.a,
        r = 1.42 + 0.3 * Math.sin(t * 0.4 + d.b),
        g = [Math.cos(w) * r, Math.sin(w * 0.7 + d.b) * 0.62 + 0.34, Math.sin(w) * r * 0.6];
      for (let j = 0; j < 3; j++) {
        d.v[j] += ((g[j] - d.p[j]) * 5 - d.v[j] * 2) * dt;
        d.p[j] += d.v[j] * dt;
      }
    });
    shapes = (() => {
      const a = set_[i].s.form,
        b = set_[j].s.form,
        x = i === bombAt ? (cat > 0.5 ? 'cat' : 'bomb') : a,
        y = j === bombAt ? (cat > 0.5 ? 'cat' : 'bomb') : b;
      if ((near === bombAt && cat > 0 && cat < 1) || (near === bombAt && t - bang0 < 1.4))
        return [FORM.bomb, FORM.cat, cat];
      return i === j || f < 0.001 ? [FORM[x], FORM[x], 0] : [FORM[x], FORM[y], smooth(0.28, 0.72, f)];
    })();
    lift = liquid.flow * (writing ? 0 : 1);
  }
  const REACH = [1.72, 1.95, 2.3, 1.55, 1.85, 1.85, 2.5];
  let shapes = [0, 0, 0];

  /* one frame */
  const LIGHT = (() => {
      const v = [-0.62, 1, -0.5],
        l = Math.hypot(...v);
      return v.map((a) => a / l);
    })(),
    SX = (() => {
      const l = Math.hypot(LIGHT[2], LIGHT[0]);
      return [LIGHT[2] / l, 0, -LIGHT[0] / l];
    })(),
    SY = [
      LIGHT[1] * SX[2] - LIGHT[2] * SX[1],
      LIGHT[2] * SX[0] - LIGHT[0] * SX[2],
      LIGHT[0] * SX[1] - LIGHT[1] * SX[0],
    ],
    halton = (i, b) => {
      let f = 1,
        r = 0;
      while (i) {
        f /= b;
        r += f * (i % b);
        i = Math.floor(i / b);
      }
      return r;
    };
  let turn = 0;
  function liquidPass(dt) {
    // the part of the sheet that holds liquid
    const C = cam,
      a = at(C, -1.02, tall ? 0.9 : 0.9),
      b = at(C, 1.02, tall ? 0.9 : 0.9),
      near = at(C, 0, -1.02),
      z0 = a[2] - 0.2,
      z1 = Math.min(near[2], z0 + (tall ? 16 : 9)),
      hx = Math.min(tall ? 4.4 : 7, Math.max(-a[0], b[0])),
      bx = [-hx, z0, 1 / (2 * hx), 1 / (z1 - z0)];
    if (!box.k || Math.abs(box[0] - bx[0]) > 0.12 || Math.abs(box[1] - bx[1]) > 0.12 || fresh) {
      box = Object.assign([bx[0] - 0.1, bx[1] - 0.1, 1 / (2 * hx + 0.2), 1 / (z1 - z0 + 0.2)], { k: 1 });
      fresh = fresh || 2;
    }
    const cell = 1 / box[2] / T.skin.w;
    onto(T.splat);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    set(P.splat, { uBox: box });
    draw(liquid.data, liquid.count);
    gl.disable(gl.BLEND);
    onto(T.skin);
    set(P.skin, { tA: T.splat, uPx: [1 / T.splat.w, 1 / T.splat.h], uCell: cell });
    full();
    T.skin.mips();
    onto(T.m0);
    set(P.tall, { tA: T.skin, uHow: 0 });
    full();
    onto(T.m1);
    set(P.tall, { tA: T.m0, uHow: 1 });
    full();
    onto(T.m2);
    set(P.tall, { tA: T.m1, uHow: 2 });
    full();
    onto(T.stain);
    if (fresh) {
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    const k = Math.exp(-dt / 2.6);
    gl.enable(gl.BLEND);
    gl.blendColor(k, k, k, k);
    gl.blendFunc(gl.ONE, gl.CONSTANT_COLOR);
    set(P.stain, { tA: T.skin, uAmt: 1 - k });
    full();
    gl.disable(gl.BLEND);
    return cell;
  }
  // Botch and Fetch, out of the sheet while the bomb is near; they look at the magnet, and jump up when it goes off
  function company(C, jit) {
    const up = bombAt < 0 ? 0 : smooth(0.62, 0.22, Math.abs(u - bombAt)),
      Q = up > 0 && set_[bombAt].p.crew;
    if (!Q) return null;
    const a = at(C, Q[0], Q[1]),
      b = at(C, Q[2], Q[3]),
      high = (Q[4] * K * see(C, a)[2]) / Math.cos(Math.abs(C.pitch)) / 1.2,
      face = (p) => Math.atan2((m.on > 0 ? ptr[0] : C.eye[0]) - p[0], 2.6),
      since = t - bang0;
    return {
      uJit: jit,
      uBot: [a[0], 0, a[2], high],
      uDog: [b[0], 0, b[2], high],
      uUp: [up * (2 - up), smooth(0, 0.35, up), smooth(0, 0.15, since) * smooth(2.4, 1.6, since)],
      uFace: [face(a), face(b)],
    };
  }
  function render(dt, passes = 1) {
    if (!W) return;
    const cell = liquidPass(dt),
      se = pos[3] * 2.3,
      com = {
        uEye: cam.eye,
        uLight: LIGHT,
        uCam: cam.m,
        uLens: [K * asp, K],
        uBox: box,
        uAt: pos,
        tH: T.skin,
        uT: t,
        uPress: press,
        uPow: glow,
        uPulse: 0,
        uBoom: boom,
        uLong: long,
        uK: shapes[2],
        uFa: shapes[0],
        uFb: shapes[1],
        uNeck: lift,
        uTilt: -cam.pitch * 0.85,
        uFoot: [pos[0], 0, pos[2]],
        uYaw: [Math.sin(t * 0.4) * 0.22, 0],
        uMag: mag,
        uB: drops.flatMap((d) => [
          ...d.p,
          d.R * (shapes[1] === 5 || shapes[0] === 5 ? 0 : 1) * (shapes[0] === 6 ? 0.6 : 1) * (1 + boom * 2.4),
        ]),
        uCat: catTex,
        tSa: spots[0],
        tSb: spots[1],
        uSx: SX,
        uSy: SY,
        uLoose: t - bang0 < 3.2 ? 1 : 0,
        uReach: lift > 0.004 || boom > 0 ? 2.75 : 2.3,
        uSkin: Math.max(REACH[shapes[0]], REACH[shapes[1]]) + (boom ? 1 : 0),
        uSe: se,
        uJit: [0, 0],
      };
    onto(T.shade);
    set(P.shade, com, { uNeck: 0 });
    full();
    T.shade.mips();
    for (let i = 0; i < passes; i++) {
      turn = (turn % 64) + 1;
      const jit = [(halton(turn, 2) - 0.5) / w, (halton(turn, 3) - 0.5) / h];
      onto(T.now);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.ALWAYS);
      set(P.sheet, com, {
        uJit: jit,
        tM: T.m1,
        tN: T.m2,
        tS: T.shade,
        tW: T.stain,
        uTop: liquid.top,
        uCell: cell,
        uSeed: halton(turn, 5),
        uShade: tall ? 0.74 : 0.92,
        uPtr: [ptr[0], ptr[1], 0.55 * ptr[2] * (1 + press * 0.5), 0],
      });
      full();
      const two = company(cam, jit);
      if (two) {
        // their shadow darkens the sheet that is already there
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE);
        set(P.pair, com, two, { uUnder: 1 });
        full();
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
      gl.depthFunc(gl.LESS);
      set(P.drop, com, { uJit: jit });
      full();
      if (two) {
        set(P.pair, com, two, { uUnder: 0 });
        full();
      }
      gl.disable(gl.DEPTH_TEST);
      const [a, b] = turn & 1 ? [T.a, T.b] : [T.b, T.a];
      onto(b);
      set(P.mixin, com, {
        tNew: T.now,
        tOld: a,
        uMix: fresh ? 1 : passes > 1 ? 1 / (i + 1) : 0.16,
        uHold: passes > 1 ? 1 : 0,
        uEye0: cam.eye0,
        uCam0: cam.m0,
      });
      full();
      T.last = b;
      T.keep = 1;
      fresh = 0;
    }
    show(T.last);
  }
  const show = (L) => {
    const bl = (from, to, dx, dy, cut) => {
      onto(to);
      set(P.blur, { tA: from, uD: [dx, dy], uCut: cut });
      full();
    };
    bl(L, T.b1, 1.6 / T.b1.w, 0, 1.05);
    bl(T.b1, T.b2, 0, 1.6 / T.b1.h, 0);
    bl(T.b2, T.c1, 1.4 / T.c1.w, 0, 0);
    bl(T.c1, T.c2, 0, 1.4 / T.c1.h, 0);
    // the burning end of the fuse
    const lit = (shapes[0] === 1 ? 1 - shapes[2] : 0) + (shapes[1] === 1 && shapes[0] !== 1 ? shapes[2] : 0),
      yaw = Math.sin(t * 0.4) * 0.22,
      e = [0.9 * Math.cos(yaw), 1.22, -0.9 * Math.sin(yaw)],
      [ey, ez] = rotI(-cam.pitch * 0.85, e[1], e[2]),
      s = see(cam, [pos[0] + e[0] * pos[3], pos[1] + ey * pos[3], pos[2] + ez * pos[3]]);
    onto(null, W, H);
    set(P.finish, {
      tA: L,
      tB: T.b2,
      tC: T.c2,
      uPx: [1 / w, 1 / h],
      uT: t,
      uAsp: asp,
      uFar: 1e3,
      uSpark: lit > 0.6 ? (lit - 0.6) * 2 * clamp(1 - boom * 3) * 0.8 : 0,
      uTip: [s[0] * 0.5 + 0.5, s[1] * 0.5 + 0.5, (0.24 * pos[3] * 5.4) / s[2]],
    });
    full();
  };

  /* still pictures get finished over a few frames */
  let more = 0,
    busy = 0;
  const again = (hard) => {
    more = soft ? 2 : hard ? 10 : Math.max(more, 6);
    if (!busy) {
      busy = 1;
      requestAnimationFrame(function go() {
        if (more-- <= 0) {
          busy = 0;
          return;
        }
        const at0 = u;
        advance(0.016);
        if (Math.round(at0) !== Math.round(u) || hard) {
          liquid.settle([0, 0], 1);
          seen = 0;
          for (let i = 0; i < 40; i++) advance(0.05);
          hard = 0;
        }
        render(0.016, soft ? 3 : 4);
        requestAnimationFrame(go);
      });
    }
  };
  const settle = (n = 40) => {
      seen = 0;
      advance(0.016);
      liquid.settle([pos[0], pos[2]], smoothFill());
      for (let i = 0; i < n; i++) advance(0.05);
    },
    smoothFill = () => 1 - smooth(0.16, 0.46, Math.abs(u - Math.round(u)));
  let last = 0,
    slow = 0;
  const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!(band && scrollY > canvas.clientHeight) && !document.hidden) {
      const dt = Math.min(0.2, raw),
        n = Math.max(1, Math.ceil(dt / 0.022));
      for (let i = 0; i < n; i++) advance(dt / n);
      render(dt);
      if (raw < 1.5) {
        slow = raw > 1 / 38 ? slow + Math.min(raw, 0.2) : Math.max(0, slow - raw * 0.5);
        if (slow > 1.2 && scale > 0.36) {
          scale = Math.max(0.36, scale * 0.8);
          slow = -1.5;
          fit();
        }
      }
    }
    requestAnimationFrame(frame);
  };
  const start = () => {
    if (!pin && G.busy(P)) return setTimeout(start, 40);
    if (!fit()) return addEventListener('resize', start, { once: true });
    spread();
    addEventListener('resize', () => {
      const r = fit();
      if (r === 2) {
        here = -1;
        const f = liquid.fill;
        advance(0.016);
        liquid.settle([pos[0], pos[2]], Math.min(f || 1, smoothFill()));
      }
      if (still && r) again(true);
    });
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    document.fonts?.ready.then(() => {
      for (const c of document.querySelectorAll('.copy')) c.style.setProperty('--h', c.offsetHeight + 'px');
      tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
    });
    Object.assign(world, { advance, liquid, cam, pos, m, bang, live: 0, see: (p) => see(cam, p) });
    Object.defineProperty(world, 'state', {
      get() {
        return {
          t,
          u,
          here,
          fill: liquid.fill,
          count: liquid.count,
          inside: liquid.in,
          flow: liquid.flow,
          held: liquid.held.length,
          cat,
          scale,
          top: liquid.top,
          eaten: liquid.eaten,
          own,
        };
      },
    });
    if (pin) {
      root.classList.add('pinned');
      const PASS = +(q.get('n') || 12);
      world.run = (n, passes = PASS) => {
        for (let i = 0; i < n; i++) advance(0.05);
        render(0.05, passes);
      };
      world.settle = settle;
      world.to = (v) => {
        world.live = 1;
        pinned = v;
      };
      world.hand = (x, y, down) => {
        m.x = x;
        m.y = y;
        m.on = 99;
        if (down !== undefined) m.down = down;
      };
      window.photograph = (v, w = 20) => {
        pinned = v;
        scrollTo({
          top: (tops[Math.min(acts.length - 1, Math.floor(v))] || 0) + (v ? 40 : 0),
          behavior: 'instant',
        });
        here = -1;
        settle(Math.max(1, w));
        fresh = 1;
        render(0.05, PASS);
        return [0, 0];
      };
      photograph(pinned, +(q.get('warm') || 30));
      root.classList.add('lit');
      document.title += ' ready';
      return;
    }
    if (still) {
      settle();
      render(0.016, soft ? 4 : 8);
      root.classList.add('lit');
      more = 2;
      addEventListener('scroll', () => again(), { passive: true });
      again();
      return;
    }
    if (scrollY > innerHeight) {
      settle(20);
    }
    last = performance.now();
    advance(0.016);
    render(0.016);
    root.classList.add('lit');
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (last = performance.now()));
  };
  start();
}
const world = (window.world = {});
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The drop could not start, so the page is showing its words alone.',
      String(e).slice(0, 2400),
    );
    root.classList.remove('js', 'lit');
  }
};
go();
