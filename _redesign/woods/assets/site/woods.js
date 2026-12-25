// A morning in one wood. You sit in one place and turn your head; scrolling is time passing. light.js takes the photographs,
// mind.js decides how they are seen, and this file keeps the day: where you look, what moves, what answers a hand.
import { clamp, mix, smooth, rng, noise, TAU } from './kit/shape.js';
import { makeLight } from './light.js';
import { frame, M4, norm, cross } from './see.js';
import * as SEEN from './mind.js';
import { KINDS, COLS } from './stuff.js';
import { before, after, tiles } from './words.js';
import {
  shapes,
  settle,
  nameField,
  project,
  high,
  EYE,
  RAD,
  EYES,
  TR,
  PUFF,
  CREW,
  LOG,
  puffAt,
  logAt,
  stoneAt,
  CAPS,
} from './plant.js';
import { font, loaded } from './faces.js';
await loaded;
const $ = (s, e = document) => e.querySelector(s),
  root = document.documentElement,
  canvas = $('.view'),
  bandIs = canvas?.dataset.view,
  band = !bandIs ? null : bandIs === 'post' ? [1, 5, 3][[...canvas.dataset.title].length % 3] : +bandIs,
  Q = new URLSearchParams(location.search),
  pin = Q.has('u') && !canvas?.dataset.view ? +Q.get('u') : null,
  still = Q.has('still');
const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  stops = [...document.querySelectorAll('.stop')],
  LAST = 6,
  memo = {
    get: (k) => {
      try {
        return localStorage.getItem('woods-' + k);
      } catch {}
    },
    set: (k, v) => {
      try {
        localStorage.setItem('woods-' + k, v);
      } catch {}
    },
  };
const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e?.stack || e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  for (const s of stops) s.removeAttribute('style');
};

const SUN = {
  a: { dir: [-0.26, 0.5, -0.95], col: [3.2, 2.65, 1.95], glow: [1, 0.92, 0.76], pool: [-0.1, -2.9, 3.0] },
  b: { dir: [0.46, 0.4, -0.815], col: [3.7, 2.05, 0.9], glow: [0.58, 0.39, 0.2], pool: [0, -2.7, 4.0] },
};
const views = (tall) => {
  const S = (a, b) => [
      { ...SUN.a, ...a },
      { ...SUN.b, ...b },
    ],
    e = new Float32Array(24);
  EYES.forEach((k, i) => e.set(k.p, i * 4));
  return [
    {
      named: true,
      yaw: 0,
      pitch: tall ? -24 : -19,
      fov: tall ? 62 : 52,
      centre: [0, 0.3, -3.2],
      reach: 4.6,
      focus: tall ? 3.2 : 2.6,
      ap: tall ? 0.004 : 0.006,
      mist: tall ? 5.4 : 0,
      fog: [0.036, 0.5, tall ? 2.3 : 1, 1],
      gap: [0, -2.6, 3.4],
      sun: S(tall ? { col: [4.3, 3.7, 2.7], pool: [0, -3.3, 4.6] } : {}),
    },
    {
      yaw: tall ? -56 : -69,
      pitch: tall ? -17 : -13,
      fov: tall ? 62 : 46,
      centre: [-2.1, 0.5, -1.2],
      reach: 3.6,
      focus: 2.1,
      ap: 0.01,
      gap: [-1.9, -1.2, 3.0],
      sun: S({ dir: [0.36, 0.62, -0.5], pool: [-1.9, -1.2, 2.1] }, { pool: [-1.9, -1.2, 2.1] }),
    },
    {
      puff: true,
      yaw: tall ? -105 : -112.5,
      pitch: tall ? -34 : -27,
      fov: tall ? 50 : 34,
      centre: [-1.5, 0.25, 0.55],
      reach: 2.0,
      focus: 1.6,
      ap: 0.011,
      gap: [-1.6, 0.6, 2.6],
      sun: S(
        { dir: [0.42, 0.66, -0.62], pool: [-1.5, 0.5, 1.25] },
        { dir: [-0.75, 0.5, -0.35], pool: [-1.5, 0.5, 1.1] },
      ),
    },
    {
      log: true,
      order: true,
      deep: true,
      yaw: -176,
      pitch: tall ? -12 : -14.5,
      fov: tall ? 56 : 39,
      centre: [-0.1, 0.5, 2.1],
      reach: 2.4,
      focus: 2.0,
      ap: tall ? 0.004 : 0.011,
      gap: [-0.1, 1.4, 2.6],
      sun: S(
        { dir: [0.55, 0.66, -0.42], pool: [-0.1, 1.7, 1.5] },
        { dir: [-0.62, 0.55, -0.4], pool: [-0.1, 1.7, 1.5] },
      ),
    },
    {
      up: true,
      yaw: -215,
      pitch: 85,
      fov: tall ? 84 : 72,
      centre: [0, 7, 0],
      reach: 9,
      focus: 8,
      ap: 0.004,
      gap: [0, 0, 5],
      fog: [0.012, 0.02, 0.3, 1],
      sun: S({ dir: [0.3, 0.84, -0.34], pool: [0, 0, 9] }, { dir: [-0.5, 0.7, -0.4], pool: [0, 0, 9] }),
    },
    {
      brook: true,
      deep: true,
      yaw: tall ? -260.5 : -257,
      pitch: tall ? -22 : -26,
      fov: tall ? 56 : 42,
      centre: [2.3, 0, 0.4],
      reach: 2.9,
      focus: 2.3,
      ap: 0.008,
      gap: [2.3, 0.4, 2.6],
      sun: S(
        { dir: [0.45, 0.62, -0.5], pool: [2.3, 0.4, 1.9] },
        { dir: [-0.3, 0.55, -0.42], pool: [2.4, 0.3, 1.7] },
      ),
    },
  ].map((v, id) => ({
    id,
    eye: EYE,
    eyes: e,
    fog: [0.036, 0.5, 1.0, 1],
    sky: [1.45, 1.5, 1.6],
    ...v,
    yaw: v.yaw * RAD,
    pitch: v.pitch * RAD,
    fov: v.fov * RAD,
  }));
};
// what each stop of the day does to you: colour, breath, flow, rims, trails, order, forms, twist, threads, tunnel, lids
const SELF = ['col', 'swell', 'flow', 'rim', 'trail', 'fold', 'form', 'twist', 'net', 'tun', 'lid'],
  DAY = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.06],
    [0.35, 0.55, 0.75, 0.2, 0.2, 0, 0, 0, 1, 0, 0.8],
    [0.55, 0.9, 0.45, 0.5, 0.6, 0, 0, 0, 0.22, 0, 0.9],
    [0.8, 0.9, 0.55, 0.75, 0.9, 0.2, 0, 1, 0.3, 0, 1],
    [1, 1, 0.6, 1, 1, 0, 0, 0, 0, 1, 1],
    [0.65, 0.7, 0.45, 0.5, 0.6, 0.46, 0, 0, 0.45, 0, 0.8],
    [0.14, 0.08, 0, 0, 0, 0, 0, 0, 0, 0, 0.06],
  ],
  EVE = [0, 0.1, 0.22, 0.36, 0.46, 0.74, 1];
const turnOf = (u) => {
  const i = Math.floor(clamp(u, 0, LAST - 1e-6)),
    f = u - i;
  return { a: i, b: i + 1, t: smooth(0.27, 0.73, f), f };
};

function begin() {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw Error('no WebGL2');
  const info = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '',
    ),
    weak = (soft && pin == null && !still) || (navigator.deviceMemory || 8) < 3;
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('no float pictures');
  let vw = band == null ? innerWidth : canvas.clientWidth,
    vh = canvas.clientHeight || innerHeight,
    asp = vw / vh;
  const tall = band == null && asp < 0.8;
  settle(tall);
  const phone = Math.min(vw, vh) < 700;
  const L = makeLight(gl, { big: weak ? 1024 : phone ? 1536 : 2048 }),
    M = shapes(L),
    V = views(tall);
  if (tall) V[5].fov = 2 * Math.atan(Math.tan(28 * RAD) * Math.min(1, 0.462 / asp));
  if (band != null) {
    const v = V[band];
    v.named = false;
    v.fov = Math.min(v.fov * 1.15, 2 * Math.atan(Math.tan(42 * RAD) / asp));
    v.pitch = [-14, -4, -27, -9, 85, -25][band] * RAD;
    v.yaw = [0, -58, -106, -176, -215, -257][band] * RAD;
  }
  const HOME = { eye: EYE, yaw: V[0].yaw, pitch: V[0].pitch, fov: V[0].fov, asp };
  for (const v of V) {
    v.asp = asp;
    v.fr = frame(v.yaw, v.pitch);
  }
  HOME.fr = V[0].fr;
  const budget = weak ? 3.2e5 : band != null ? 9e5 : phone ? 1.15e6 : 1.7e6,
    dpr = Math.min(devicePixelRatio || 1, 2.5),
    full = Math.min(dpr, Math.sqrt(budget / (vw * vh))),
    W = Math.round(vw * full),
    H = Math.round(vh * full),
    WANT = +(Q.get('n') || (weak ? 10 : pin != null || still ? 22 : phone ? 40 : 56)),
    much = weak ? 0.35 : phone ? 0.8 : 1;
  canvas.width = W;
  canvas.height = H;
  const P = {
    dev: L.make(SEEN.QUAD, SEEN.DEVELOP, 'develop'),
    face: L.make(SEEN.QUAD, SEEN.FACE, 'face'),
    see: L.make(SEEN.QUAD, SEEN.SEE, 'see'),
    film: L.make(SEEN.QUAD, SEEN.FILM, 'film'),
    dots: L.make(SEEN.DOTS_V, SEEN.DOTS_F, 'dots'),
    leaf: L.make(KINDS.leaf.v, KINDS.leaf.f + SEEN.LIVE, 'live leaf'),
    solid: L.make(KINDS.solid.v, KINDS.solid.f + SEEN.LIVE, 'live solid'),
  };

  /* planting, off to one side */
  let worker = null,
    here = null;
  const asked = new Map();
  try {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      asked.get(e.data.id)?.(e.data.out);
      asked.delete(e.data.id);
    };
    worker.onerror = () => {
      worker = null;
      for (const [id, f] of asked) grow(id).then(f);
      asked.clear();
    };
  } catch {}
  const sendable = (v) => {
      const { fr, ...o } = v;
      return o;
    },
    grow = async (id) => {
      here ||= await import('./plant.js');
      return here.plant(sendable(byId(id)), sendable(HOME), much);
    },
    plantIt = (v) =>
      new Promise((r) => {
        if (!worker) return grow(v.id).then(r);
        asked.set(v.id, r);
        worker.postMessage({ v: sendable(v), home: sendable(HOME), much });
      });
  const FACES = [
      [90, 0],
      [-90, 0],
      [0, 90],
      [0, -90],
      [180, 0],
      [0, 0],
    ].map(([y, p], i) => ({
      id: 'face' + i,
      face: i,
      rough: true,
      named: i > 2,
      up: i === 2,
      puff: true,
      log: true,
      brook: true,
      yaw: y * RAD,
      pitch: p * RAD,
      fov: 94 * RAD,
      asp: 1,
      eye: EYE,
      eyes: V[0].eyes,
      fog: i === 2 ? V[4].fog : V[0].fog,
      sky: V[0].sky,
      centre: i === 2 ? [0, 7, 0] : [0, 0.4, 0],
      reach: i === 2 ? 9 : 7.5,
      focus: 3,
      ap: 0,
      gap: [0, 0, 4],
      sun: [
        { ...SUN.a, dir: [0.05, 0.62, -0.7], pool: [0, 0, 5] },
        { ...SUN.b, pool: [0, 0, 5] },
      ],
    })),
    byId = (id) => V.find((v) => v.id === id) || FACES.find((v) => v.id === id);
  const room = new Map(),
    slot = (v) => {
      if (!room.has(v.id)) room.set(v.id, { v, things: null, plate: null, asked: false, used: 0 });
      return room.get(v.id);
    },
    build = (out) =>
      out.map((g) => {
        const t = L.many(g.kind, g.mesh ? M[g.mesh] : L.shape(...g.geo), g.data);
        t.own = !g.mesh;
        return t;
      }),
    clear = (s) => {
      for (const t of s.things || []) {
        t.drop();
        if (t.own) {
          t.m.b.forEach((b) => gl.deleteBuffer(b));
          gl.deleteBuffer(t.m.i);
        }
      }
      s.things = null;
    };
  const need = (s) => {
      if (s.asked || s.plate?.done) return;
      s.asked = true;
      s.wait = plantIt(s.v).then((out) => {
        s.things = build(out);
        s.plate = L.plate(s.v.face == null ? W : 448, s.v.face == null ? H : 448);
        L.wipe(s.plate);
        wake();
      });
    },
    finish = (s) => {
      L.settle(s.plate);
      clear(s);
      s.asked = false;
      dirty.add(s.v.id);
    };
  const faces = [0, 1].map(() => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    for (let i = 0; i < 6; i++)
      gl.texImage2D(
        gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
        0,
        gl.R11F_G11F_B10F,
        384,
        384,
        0,
        gl.RGB,
        gl.HALF_FLOAT,
        null,
      );
    for (const [k, x] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, k, x);
    return t;
  });
  let based = 0;
  const cubeF = gl.createFramebuffer(),
    pic = (w, h, mip) => {
      const t = L.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { mip });
      return { t, f: L.fbo([t]), w, h };
    },
    photo = [pic(W, H, true), pic(W, H, true)],
    small = pic(448, 448),
    dirty = new Set();
  photo.forEach((p) => {
    p.of = null;
    p.eve = -1;
  });
  const light = (eve) => {
    const e = clamp(eve, 0, 1);
    return {
      tint: [0, 1, 2].map((i) => mix(1.05, [0.6, 0.7, 0.92][i] * 0.92, e ** 1.4)),
      wA: Array(3).fill(1.15 * (1 - smooth(0.25, 0.85, e))),
      wB: Array(3).fill(1.25 * smooth(0.28, 1, e)),
    };
  };
  const develop = (s, eve, into) => {
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into.f);
    gl.viewport(0, 0, into.w, into.h);
    s.plate.A.forEach((a, i) => L.bind(4 + i, a));
    L.use(P.dev);
    L.set(P.dev, { a: 4, b: 5, c: 6, k: s.plate.n.map((n) => 1 / Math.max(1, n)), ...light(eve) });
    L.tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  const cube = (s) => {
    const v = s.v,
      fr = frame(v.yaw, v.pitch),
      T = Math.tan(v.fov / 2);
    [0, 1].forEach((e) => {
      develop(s, e, small);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cubeF);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_CUBE_MAP_POSITIVE_X + v.face,
        faces[e],
        0,
      );
      gl.viewport(0, 0, 384, 384);
      L.bind(4, small.t);
      L.use(P.face);
      L.set(P.face, { t: 4, face: v.face, uF: fr.F, uR: fr.R, uU: fr.U, uTan: [T, T] });
      L.tri();
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    s.plate.drop();
    s.plate = null;
    clear(s);
    s.over = true;
    based++;
  };

  /* threads under the ground: from tree to tree, to the mushrooms, to the name and to every word */
  const net = (() => {
    const N = phone ? 1024 : 2048,
      c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d'),
      k = N / 11,
      r = rng(5),
      pt = (X, Z) => [(X / 11 + 0.5) * N, (Z / 11 + 0.5) * N];
    x.fillStyle = '#000';
    x.fillRect(0, 0, N, N);
    x.globalCompositeOperation = 'lighten';
    x.lineCap = 'round';
    let ph = 0;
    const run = (a, b, w, deep = 0) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(6, Math.round(d / 0.05)),
        nx = -(b[1] - a[1]) / d,
        nz = (b[0] - a[0]) / d,
        s = r() * 99;
      ph += 0.137;
      let p = a,
        q;
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          e = Math.sin(t * Math.PI),
          o =
            e *
            d *
            (0.16 * noise(t * 2.2, s, 1) + 0.05 * noise(t * 7, s, 4) + 0.02 * noise(t * 22, s, 9)) *
            1.6;
        q = [mix(a[0], b[0], t) + nx * o, mix(a[1], b[1], t) + nz * o];
        const g = Math.round(((ph + t * d * 0.1) % 1) * 255);
        x.strokeStyle = `rgb(255,${g},0)`;
        x.lineWidth = Math.max(1.1, w * k * (1 - 0.45 * e) * (0.7 + 0.5 * noise(t * 9, s, 2) + 0.3));
        x.beginPath();
        x.moveTo(...pt(...p));
        x.lineTo(...pt(...q));
        x.stroke();
        if (deep < 2 && r() < (deep ? 0.05 : 0.16)) {
          const an = Math.atan2(q[1] - p[1], q[0] - p[0]) + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.8),
            l = (0.25 + r() * 0.7) * (deep ? 0.5 : 1);
          run(q, [q[0] + Math.cos(an) * l, q[1] + Math.sin(an) * l], w * 0.55, deep + 1);
        }
        p = q;
      }
    };
    const near = TR.filter((t) => t.d < 9),
      join = new Set();
    for (const t of near) {
      const o = near
        .filter((u) => u !== t)
        .sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z))
        .slice(0, 3);
      for (const u of o) {
        const key = [t.i, u.i].sort().join();
        if (!join.has(key)) {
          join.add(key);
          run([t.x, t.z], [u.x, u.z], 0.013);
        }
      }
    }
    const oak = TR[0],
      at = (y, d) => [Math.sin(y * RAD) * d, -Math.cos(y * RAD) * d],
      ends = [
        ...CAPS.map((s) => at(s[0], s[1])),
        at(PUFF.yaw, PUFF.d),
        at(LOG.yaw, LOG.d),
        [-1.0, -2.4],
        [-0.3, -2.6],
        [0.4, -2.5],
        [1.1, -2.3],
        ...[0, 1, 2, 3, 4].map((i) => {
          const s = stoneAt(i);
          return [s[0], s[2]];
        }),
        at(tall ? -56 : -92, 1.3),
        at(tall ? -48 : -84, 1.25),
      ];
    for (const e of ends) {
      const o = near
        .slice()
        .sort((a, b) => Math.hypot(a.x - e[0], a.z - e[1]) - Math.hypot(b.x - e[0], b.z - e[1]));
      run([o[0].x, o[0].z], e, 0.01);
      if (Math.hypot(e[0] - oak.x, e[1] - oak.z) < 3.5 && o[0] !== oak) run([oak.x, oak.z], e, 0.01);
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      run(
        [oak.x + Math.cos(a) * 0.4, oak.z + Math.sin(a) * 0.4],
        [oak.x + Math.cos(a) * (1.3 + r()), oak.z + Math.sin(a) * (1.3 + r())],
        0.014,
      );
    }
    const b = document.createElement('canvas');
    b.width = b.height = N;
    const y = b.getContext('2d');
    y.filter = `blur(${(N / 1024).toFixed(1)}px)`;
    y.drawImage(c, 0, 0);
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  })();

  /* where things are on the glass, and what a finger points at */
  const cam = { yaw: 0, pitch: 0, fov: 1, F: 0, R: 0, U: 0 },
    aim = (yaw, pitch, fov) => {
      Object.assign(cam, frame(yaw, pitch), { yaw, pitch, fov, ty: Math.tan(fov / 2) });
      cam.tx = cam.ty * asp;
    },
    ray = (nx, ny) => norm([0, 1, 2].map((i) => cam.F[i] + cam.R[i] * nx * cam.tx + cam.U[i] * ny * cam.ty)),
    onto = (v, p) => {
      const [x, y, w] = project(v, ...p);
      return [(x * 0.5 + 0.5) * vw, (0.5 - y * 0.5) * vh, vh / 2 / (w * Math.tan(v.fov / 2)), w];
    };
  const ground = (d) => {
    let t = 0.5;
    for (let i = 0; i < 200; i++) {
      const p = EYE.map((e, k) => e + d[k] * t),
        h = p[1] - high(p[0], p[2]);
      if (h < 0.002) return p;
      t += Math.max(0.004, h * 0.6);
      if (t > 14) return null;
    }
    return null;
  };
  const meet = (nx, ny) => {
    const d = ray(nx, ny),
      near = [],
      ball = (c, r, what) => {
        const o = EYE.map((e, i) => e - c[i]),
          b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2],
          q = b * b - (o[0] ** 2 + o[1] ** 2 + o[2] ** 2) + r * r;
        if (q > 0 && b < 0) near.push([-b - Math.sqrt(q), what]);
      };
    for (const t of TR) {
      if (t.d > 11) continue;
      const a = d[0] ** 2 + d[2] ** 2,
        b = -(t.x * d[0] + t.z * d[2]),
        c = t.d ** 2 - (t.r * 1.15) ** 2,
        q = b * b - a * c;
      if (q > 0) {
        const s = (-b - Math.sqrt(q)) / a;
        if (s > 0 && EYE[1] + d[1] * s > high(t.x, t.z) - 0.1) near.push([s, { tree: t }]);
      }
    }
    const p = puffAt();
    ball(p.at, p.r * 1.12, { puff: true });
    const l = logAt();
    ball(l.at, l.r * 0.9, { log: true });
    for (const o of CREW) {
      const f = [Math.sin(o.yaw * RAD) * o.d, 0, -Math.cos(o.yaw * RAD) * o.d];
      ball([f[0], high(f[0], f[2]) + o.s * 0.55, f[2]], o.s * 0.5, { crew: true });
    }
    const g = ground(d);
    if (g) near.push([Math.hypot(g[0], g[1] - EYE[1], g[2]) + 0.03, { ground: g }]);
    near.sort((a, b) => a[0] - b[0]);
    return near[0]?.[1] || {};
  };

  /* the parts of the scene that move */
  const dyn = (kind, mesh, n) => {
      const d = new Float32Array(n * 12),
        g = L.many(kind, M[mesh], d);
      g.d = d;
      g.count = 0;
      return g;
    },
    G = {
      shrooms: dyn('solid', 'shroom', 60),
      leaves: dyn('leaf', 'leaf', 120),
      tiles: dyn('solid', 'tile', 40),
    },
    put = (g, x, y, z, s, q, a = 0, b = 0, c = 0, e = 0) => {
      const o = g.count++ * 12;
      g.d.set([x, y, z, s, ...q, a, b, c, e], o);
    },
    turnq = (ax, a) => {
      const s = Math.sin(a / 2),
        n = norm(ax);
      return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)];
    },
    mulq = (a, b) => [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  const caps = (() => {
    const f = nameField(asp, tall),
      r = rng(23),
      out = [],
      keep = aim(HOME.yaw, HOME.pitch, HOME.fov);
    for (let k = 0; k < 9000 && out.length < (tall ? 30 : 38); k++) {
      const nx = r() * 2 - 1,
        ny = r() * 2 - 1;
      if (f.d(nx, ny) < (tall ? 0.004 : 0.011)) continue;
      if (out.some((o) => Math.hypot((o.nx - nx) * asp, o.ny - ny) < 0.11)) continue;
      const p = ground(ray(nx, ny));
      if (!p) continue;
      out.push({
        nx,
        ny,
        p,
        up: 0.03 + 0.008 * p[2] * -0.6,
        s: (0.05 + 0.05 * r()) * (tall ? 0.9 : 1),
        q: mulq(turnq([r() - 0.5, 0, r() - 0.5], 0.16), turnq([0, 1, 0], r() * 6)),
        at: 1.4 + r() * 11,
        seed: r() * 90,
      });
      if (r() < 0.35) {
        const c = out[out.length - 1];
        out.push({
          ...c,
          p: [c.p[0] + (r() - 0.5) * 0.07, c.p[1], c.p[2] + 0.03 * r()],
          s: c.s * (0.45 + 0.3 * r()),
          at: c.at + 1 + r(),
          seed: r() * 90,
        });
      }
    }
    return out;
  })();
  // the dots: spores and dust
  const ND = 3700,
    dA = new Float32Array(ND * 4),
    dB = new Float32Array(ND * 4),
    dva = gl.createVertexArray(),
    db = [dA, dB].map((a, i) => {
      const b = gl.createBuffer();
      gl.bindVertexArray(dva);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0);
      return b;
    });
  gl.bindVertexArray(null);
  let nd = 0;
  const dot = (x, y, z, s, r, g, b, a) => {
    if (nd >= ND) return;
    dA.set([x, y, z, s], nd * 4);
    dB.set([r, g, b, a], nd * 4);
    nd++;
  };
  const glyphs = (() => {
    const c = document.createElement('canvas');
    c.width = 128 * COLS;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, c.width, 128);
    x.fillStyle = '#fff';
    x.font = font(100, 700);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    tiles.forEach(({ letter, i }) => x.fillText(letter, i * 128 + 64, 70));
    const t = L.tex(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, { mip: true });
    L.bind(15, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  })();

  /* the state of the day */
  const S = {
    u: pin ?? band ?? 0,
    T: 40,
    open: 1,
    plain: memo.get('plain') === '1',
    still: 0,
    rush: 0,
    look: [0.5, 0.5],
    lookT: [0.5, 0.5],
    att: 0,
    gaze: [0, 0],
    hand: null,
    lids: new Float32Array(6),
    dev: 0,
    born: 0,
    since: 0,
    bang: null,
    spelt: before.length, // how many letters lie there
    found: false,
    dyaw: 0,
    dpitch: 0,
    cur: 0,
    clock: 0,
  };
  if (S.plain) S.open = 0;
  const mouse = { x: 0, y: 0, on: false, touch: false },
    scatter = (() => {
      const r = rng(88);
      return Array.from({ length: 2600 }, () => {
        const a = r() * TAU,
          y = r() * 2 - 1,
          q = Math.sqrt(1 - y * y);
        return { d: [q * Math.cos(a), y, q * Math.sin(a)], m: r(), k: r(), j: r(), t: r() * COLS };
      });
    })();
  const PF = puffAt(),
    tileAt = (() => {
      const v = V[2],
        fr = frame(v.yaw, v.pitch),
        out = [];
      const few = Math.min(1, 5 / COLS), // five at full size, or more of them smaller
        part = (i) => (COLS > 1 ? i / (COLS - 1) : 0.5);
      for (let i = 0; i < COLS; i++) {
        aim(v.yaw, v.pitch, v.fov);
        const nx = tall ? mix(-0.74, 0.74, part(i)) : mix(0.03, 0.86, part(i)),
          ny = tall ? 0.02 + 0.03 * Math.sin(i * 2) : -0.5 + 0.03 * Math.sin(i * 2.1),
          p = ground(ray(nx, ny)) || [0, 0, 0];
        out.push({
          p: [p[0], p[1] + 0.05, p[2]],
          q: mulq(
            turnq(fr.R, 0.62 + 0.05 * Math.sin(i * 3)),
            turnq([0, 1, 0], -v.yaw + 0.1 * Math.sin(i * 2.7 + 1)),
          ),
          s: (tall ? 0.088 : 0.092) * few,
        });
      }
      return out;
    })();
  const bang = () => {
    if (S.bang && S.bang.t < 7) return;
    S.bang = { t: 0, from: S.spelt };
    S.pop = 1;
    puffSound();
    wake();
  };
  // the shape a bang has in a drawing
  const spike = (a, y) => {
    const k = 8,
      f = Math.abs((((((a / TAU) * k + 0.5) % 1) + 1) % 1) - 0.5) * 2;
    return 0.52 + 0.6 * f ** 1.15;
  };

  const level = () => {
    const u = S.u,
      i = Math.round(u),
      far = Math.abs(u - i),
      k = 1 - smooth(0.1, 0.26, far),
      o = {};
    SELF.forEach((n, j) => (o[n] = DAY[i][j] * k * S.open * (1 - 0.55 * S.rush)));
    o.lid = DAY[i][10] * k * S.open;
    o.k = k * S.open;
    o.vis = 1 - smooth(0.12, 0.26, far);
    return o;
  };
  function advance(dt) {
    if (calm) {
      const i = Math.round(S.u);
      if (i !== S.cur) {
        S.cur = i;
        S.hand = null;
      }
      S.open = S.plain ? 0 : 1;
      S.dev = 1;
      S.lids.fill(level().lid * 0.92);
      return;
    }
    S.T += dt;
    S.since += dt;
    S.open += ((S.plain ? 0 : 1) - S.open) * (1 - Math.exp(-dt / 1.1));
    S.dev = Math.min(1, S.dev + dt / 2.4);
    const i = Math.round(S.u);
    if (i !== S.cur) {
      S.cur = i;
      S.since = 0;
      S.hand = S.queue = null;
    }
    S.rush *= Math.exp(-dt / 1.6);
    S.still += dt;
    const want = S.open * smooth(1.2, 7, S.still) * (mouse.on ? 1 : 0.8) * (i === 0 ? 0.6 : 1);
    S.att += (want - S.att) * (1 - Math.exp(-dt / (want < S.att ? 0.5 : 1.2)));
    if (!mouse.on && S.still > 3) {
      const d = [
        [0.3, 0.55],
        [0.62, 0.4],
        [0.62, 0.45],
        [0.5, 0.5],
        [0.5, 0.5],
        [0.55, 0.5],
        [0.4, 0.6],
      ][i];
      S.lookT = [d[0] + 0.12 * Math.sin(S.T * 0.13), d[1] + 0.1 * Math.cos(S.T * 0.11)];
    }
    S.look = S.look.map((v, k) => v + (S.lookT[k] - v) * (1 - Math.exp(-dt / 0.5)));
    const L_ = level(),
      gx = mouse.on ? mouse.x : 0.8 * Math.sin(S.T * 0.19),
      gy = mouse.on ? mouse.y : 0.3 * Math.sin(S.T * 0.13) - 0.2;
    S.gaze = S.gaze.map((v, k) => v + (clamp([gx, gy][k], -1, 1) - v) * (1 - Math.exp(-dt / 0.45)));
    for (let k = 0; k < 6; k++) {
      const b = (S.T * 0.13 + k * 0.37) % 1,
        wink = 1 - smooth(0.955, 0.97, b) * (1 - smooth(0.985, 1, b)),
        to = L_.lid * smooth(0.6 + k * 1.1, 2.4 + k * 1.1, S.since) * wink;
      S.lids[k] += (to - S.lids[k]) * (1 - Math.exp(-dt / (to < S.lids[k] ? 0.1 : 0.5)));
    }
    if (S.hand) {
      const h = S.hand;
      h.t = (h.t || 0) + dt;
      h.r += dt * 1.5;
      const to = h.out || h.t > 7 ? 0 : 1;
      h.k = (h.k || 0) + (to - (h.k || 0)) * (1 - Math.exp(-dt / (to ? 0.5 : 0.8)));
      if (!to && h.k < 0.02) {
        S.hand = null;
        if (S.queue) {
          const q = S.queue;
          S.queue = null;
          hand(q);
        }
      }
    }
    S.pop = Math.max(0, (S.pop || 0) - dt * 0.8);
    if (S.bang) {
      S.bang.t += dt;
      if (S.bang.t > 14) S.bang = null;
    }
    if (i === 2 && !S.bang && !S.auto && S.since > 3.2 && !S.plain && pin == null && !calm) {
      S.auto = true;
      bang();
    }
    S.clock += dt;
    if (S.up?.gone) S.up.gone += dt;
    voice(dt, L_);
  }

  /* drawing */
  const scene = (() => {
    const mk = (w, h) => {
      const t = L.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT),
        z = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, z);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      const f = L.fbo([t]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return {
        t,
        f,
        z,
        w,
        h,
        drop() {
          gl.deleteTexture(t);
          gl.deleteFramebuffer(f);
          gl.deleteRenderbuffer(z);
        },
      };
    };
    return { mk, now: mk(W, H) };
  })();
  let scale = 1;
  const rescale = (k) => {
    scale = k;
    scene.now.drop();
    scene.now = scene.mk(Math.round(W * k), Math.round(H * k));
  };
  const pickPhoto = (id, not) =>
    photo.find((p) => p.of === id) || photo.find((p) => p !== not && p.of !== not?.of) || photo[0];
  const NONE = [0, 0, 0],
    EX = [3.0, 2.7, 2.4, 2.6, 2.6, 2.5, 3.1];
  function draw() {
    const { a, b, t } = turnOf(S.u),
      va = V[a % 6],
      vb = V[b % 6],
      ka = slot(va),
      kb = slot(vb),
      eve = mix(EVE[a], EVE[b], t);
    const at = t < 0.5 ? ka : kb,
      other = t < 0.5 ? kb : ka,
      main = at.v;
    const span = b === 6 ? vb.yaw - TAU : vb.yaw,
      bump = 4 * t * (1 - t);
    aim(mix(va.yaw, span, t), mix(va.pitch, vb.pitch, t), mix(va.fov, vb.fov, t) + bump * 0.1);
    S.main = main;
    const pa = at.plate?.k ? pickPhoto(main.id, null) : null,
      dev = (s, p) => {
        if (p.of !== s.v.id || Math.abs(p.eve - eve) > 0.002 || dirty.has(s.v.id)) {
          develop(s, eve, p);
          L.bind(15, p.t);
          gl.generateMipmap(gl.TEXTURE_2D);
          p.of = s.v.id;
          p.eve = eve;
          dirty.delete(s.v.id);
        }
      };
    if (pa) dev(at, pa);
    const pb = t > 0 && t < 1 && other.plate?.k ? photo.find((p) => p !== pa) : null;
    if (pb) dev(other, pb);
    at.used = other.used = performance.now();
    const slide = [
      clamp(((cam.yaw - (S.yaw0 ?? cam.yaw)) / cam.tx) * 1.1, -0.4, 0.4),
      clamp(((cam.pitch - (S.pitch0 ?? cam.pitch)) / cam.ty) * 1.1, -0.4, 0.4),
    ];
    S.yaw0 = cam.yaw;
    S.pitch0 = cam.pitch;
    if (pin != null || calm) slide[0] = slide[1] = 0;
    slide[0] += bump * 0.1 * (slide[0] < 0 ? -1 : 1);
    const O = level(),
      sc = scene.now,
      C = cam,
      one = t === 0 || t === 1,
      p = at.plate,
      sh = shade(t, a, b);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sc.f);
    gl.viewport(0, 0, sc.w, sc.h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const T = Math.tan(main.fov / 2),
      o = pb ? other.v : main,
      T2 = Math.tan(o.fov / 2),
      seenA = pin != null || calm ? 1 : smooth(0, 1, at.fade || 0),
      seenB = pin != null || calm ? 1 : smooth(0, 1, other.fade || 0),
      wa = pa ? (1 - smooth(0.6, 1, t < 0.5 ? t : 1 - t)) * seenA : 0,
      wb = pb ? seenB * smooth(0, 0.45, t < 0.5 ? t : 1 - t) : 0,
      X = C.R.map((v) => v * C.tx),
      Y = C.U.map((v) => v * C.ty),
      mid = MID[main.id],
      hand = S.hand ? [S.hand.x, S.hand.z, S.hand.r] : NONE,
      lg = logAt();
    {
      [
        pa?.t || photo[0].t,
        pb?.t || photo[1].t,
        p?.G || null,
        p?.N || null,
        p?.D || null,
        p?.E || null,
        net,
      ].forEach((x, i) => L.bind(3 + i, x));
      L.bind(0, L.noise);
      gl.activeTexture(gl.TEXTURE10);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, faces[0]);
      gl.activeTexture(gl.TEXTURE11);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, faces[1]);
      L.use(P.see);
      L.set(P.see, {
        tPh: 3,
        tPh2: 4,
        tG: 5,
        tNo: 6,
        tD: 7,
        tE: 8,
        tNet: 9,
        uN: 0,
        tB0: 10,
        tB1: 11,
        uRay: [...X, ...Y, ...C.F],
        uEye: EYE,
        uF: main.fr.F,
        uR: main.fr.R,
        uU: main.fr.U,
        uTan: [T * asp, T],
        uF2: o.fr.F,
        uR2: o.fr.R,
        uU2: o.fr.U,
        uTan2: [T2 * asp, T2],
        uW: [one ? (pa ? seenA : 0) : Math.min(wa, 0.998), wb],
        uSlide: one ? [0, 0] : slide,
        uMip: Math.max(0, -Math.log2(scale)),
        uT: S.T,
        uEve: eve,
        uBase: based === 6 ? 1 : 0,
        uC: mid.c,
        uCT: mid.t,
        uCB: mid.b,
        uHand: hand,
        uGaze: S.gaze,
        uLook: S.look,
        uEyes: main.eyes,
        uLid: S.lids,
        uCol: O.col,
        uSwell: O.swell,
        uFlow: O.flow,
        uRim: O.rim,
        uFold: O.fold,
        uForm: O.form,
        uTwist: O.twist,
        uHeld: (S.hand?.k || 0) * O.k,
        uHush: S.bang ? smooth(0, 0.7, S.bang.t) * (1 - smooth(3.4, 5.6, S.bang.t)) * O.k : 0,
        uNet: Math.max(O.net, S.hand ? 0.01 : 0),
        uTun: O.tun * (still || calm || pin != null ? 0.9 : smooth(0.5, 9, S.since)),
        uAt: calm ? 0 : S.att * 0.8,
        uWater: main.brook ? O.vis : 0,
        uPop: (S.pop || 0) ** 2 * 0.035,
        uPuff: [...PF.at, PF.r / 0.155],
        uLog: [...lg.at, lg.r],
        uAsp: asp,
        uShade: sh.slice(0, 4),
        uDark: sh[4] * (one ? 1 : 1),
      });
      L.tri();
    }
    if (pa && one && seenA > 0.98) alive(O, eve, p, sc, main);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, W, H);
    L.bind(3, sc.t);
    L.use(P.film);
    L.set(P.film, {
      t: 3,
      ex: mix(EX[a], EX[b], t),
      sd: calm ? 0 : (S.T % 7) * 31,
      open: calm || pin != null ? 1 : smooth(0, 1, S.dev),
      px: [(1 / sc.w) * scale, (1 / sc.h) * scale],
    });
    L.tri();
    words_();
  }
  // ground in the middle of each view, where patterns start from
  const MID = V.map((v) => {
    aim(v.yaw, v.pitch, v.fov);
    const c = ground(ray(0, tall && v.brook ? -0.8 : -0.35)) || [v.fr.F[0] * 2, 0.2, v.fr.F[2] * 2],
      e = 0.1,
      n = norm([
        high(c[0] - e, c[2]) - high(c[0] + e, c[2]),
        2 * e,
        high(c[0], c[2] - e) - high(c[0], c[2] + e),
      ]),
      t = norm(cross(v.fr.F, n)),
      b = cross(n, t);
    return { c, t, b };
  });
  // shade falls where there are words
  const SHADE =
      band != null
        ? Array(7).fill([0.5, 0.5, 1, 1, 0])
        : tall
          ? [
              [0.5, 0.19, 1.1, 0.3, 0.6],
              [0.5, 0.17, 1.2, 0.34, 0.8],
              [0.5, 0.2, 1.25, 0.44, 0.84],
              [0.5, 0.5, 1, 1, 0],
              [0.5, 0.5, 1, 1, 0],
              [0.5, 0.12, 1.1, 0.24, 0.6],
              [0.5, 0.15, 1.1, 0.27, 0.72],
            ]
          : [
              [0.36, 0.07, 0.46, 0.17, 0.55],
              [0.22, 0.42, 0.46, 0.52, 0.62],
              [0.19, 0.47, 0.5, 0.8, 0.8],
              [0.5, 0.5, 1, 1, 0],
              [0.5, 0.5, 1, 1, 0],
              [0.17, 0.1, 0.3, 0.22, 0.5],
              [0.3, 0.08, 0.44, 0.2, 0.66],
            ],
    shade = (t, a, b) => {
      const k = t < 0.5 ? a : b,
        s = SHADE[k].slice();
      s[4] *= 1 - smooth(0, 0.5, Math.min(t, 1 - t) * 1.6);
      return s;
    };
  function alive(O, eve, p, sc, v) {
    for (const k in G) G[k].count = 0;
    nd = 0;
    const i = Math.round(S.u),
      T = S.T,
      li = light(eve),
      sun = v.sun[eve > 0.5 ? 1 : 0],
      w = eve > 0.5 ? li.wB[0] : li.wA[0],
      VP = M4.mul(M4.lens(cam.ty, asp, 0.06, 60, 0, 0), M4.view(cam.R, cam.U, cam.F, EYE));
    if (i === 0 || i === 6)
      for (const c of caps) {
        const k =
          i === 6 || calm || (pin != null && !Q.has('grow'))
            ? 1
            : smooth(0, 1, clamp((S.clock - c.at) / 3.6, 0, 1));
        if (k <= 0.01) continue;
        put(
          G.shrooms,
          c.p[0],
          c.p[1] + c.up * 0.6 - 0.02 * (1 - k),
          c.p[2],
          c.s * (0.25 + 0.75 * k) * O.vis,
          c.q,
          c.seed,
        );
      }
    // leaves coming down, and one that has it the wrong way round
    if (i !== 4) {
      const n = 9,
        tr = O.trail > 0.15 ? 5 : 0;
      for (let q = 0; q < n; q++) {
        const back = i === 6 && q === 0;
        if (back && S.up?.gone > 9) continue;
        const r = (h) => {
            const x = Math.sin(q * 127.1 + h * 311.7 + v.id * 74.7) * 43758.5453;
            return x - Math.floor(x);
          },
          life = 9 + 5 * r(1);
        for (let k = tr; k >= 0; k--) {
          const tm = T - k * 0.16,
            z = (((tm / life + r(2)) % 1) + 1) % 1,
            dist = back ? 2.1 : 1.5 + 1.8 * r(3),
            side = back ? 0.42 * cam.tx * dist : (r(4) - 0.5) * 1.5 * cam.tx * dist,
            F = v.fr.F,
            Rr = v.fr.R,
            bx = (F[0] / Math.hypot(F[0], F[2])) * dist + Rr[0] * side,
            bz = (F[2] / Math.hypot(F[0], F[2])) * dist + Rr[2] * side,
            h0 = high(bx, bz);
          let grow_ = 1,
            y = h0 + (1 - z) * 2.2,
            sway = Math.sin(tm * 1.5 + q * 2) * 0.16;
          if (back) {
            const f_ = (tm / 11) % 1,
              top = EYE[1] + 2.1 * Math.tan(V[0].pitch + V[0].fov * 0.5) - 0.16;
            y = mix(h0 + 0.1, top, f_);
            grow_ = S.up?.gone ? 1 : smooth(0, 0.07, f_) * (1 - smooth(0.93, 1, f_));
            if (S.up?.gone) y = Math.max(h0 + 0.02, S.up.y - 0.32 * Math.max(0, S.up.gone - k * 0.16));
            S.upAt = k ? S.upAt : [bx + sway * Rr[0], y, bz + sway * Rr[2]];
          }
          const al = k ? 0.34 * O.trail * (1 - k / (tr + 1)) : O.vis;
          if (al < 0.02) continue;
          put(
            G.leaves,
            bx + sway * Rr[0],
            y,
            bz + sway * Rr[2],
            back ? 0.088 * grow_ : 0.062 + 0.02 * r(5),
            mulq(
              turnq([r(6) - 0.5, r(7) - 0.5, r(8) - 0.5], tm * (0.8 + r(9)) + q),
              turnq([1, 0, 0], 0.6 * Math.sin(tm * 1.5 + q)),
            ),
            3 + q * 1.7,
            0,
            1,
            0.2,
          );
          G.leaves.alpha ||= [];
          G.leaves.alpha[G.leaves.count - 1] = al;
        }
      }
    }
    // dust in the light
    if (i !== 4)
      for (let q = 0; q < (phone ? 60 : 110); q++) {
        const r = (h) => {
            const x = Math.sin(q * 91.7 + h * 47.3 + v.id * 13.1) * 43758.5453;
            return x - Math.floor(x);
          },
          d = 0.8 + 2.6 * r(1),
          nx = (r(2) * 2 - 1) * 1.05 + 0.05 * Math.sin(T * 0.1 + q),
          ny = ((((r(3) + T * 0.006 * (r(4) - 0.3)) % 1) + 1) % 1) * 2 - 1,
          D = ray(nx, ny);
        dot(
          EYE[0] + D[0] * d,
          EYE[1] + D[1] * d,
          EYE[2] + D[2] * d,
          0.0026 * (1 + r(6)),
          1.1,
          0.85,
          0.55,
          (0.06 + 0.22 * (0.5 + 0.5 * Math.sin(T * (0.4 + r(5)) + q))) * w * 0.7 * O.vis,
        );
      }
    if (i === 2) studio(T, O);
    const lit = {
      tD: 7,
      tG1: 1,
      uSun: norm(sun.dir),
      uSunC: sun.col.map((c) => c * w * 0.95),
      uSkyC: li.tint.map((c) => c * 0.62),
      uEyeP: EYE,
      uRes: [sc.w, sc.h],
      uVP: VP,
      uN: 0,
      uPoolL: sun.pool,
      uBias: 0.02,
      uA: 1,
      uEm: NONE,
      uGl: 12,
      uEyes: v.eyes,
    };
    L.bind(1, L.gobo);
    L.bind(7, p.D);
    L.bind(12, glyphs);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    for (const [g, pr] of [
      [G.shrooms, P.solid],
      [G.tiles, P.solid],
    ]) {
      if (!g.count) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, g.ib);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.d, 0, g.count * 12);
      L.use(pr);
      L.set(pr, lit);
      gl.bindVertexArray(g.va);
      gl.drawElementsInstanced(gl.TRIANGLES, g.m.n, g.m.type, 0, g.count);
    }
    if (G.leaves.count) {
      const g = G.leaves;
      gl.bindBuffer(gl.ARRAY_BUFFER, g.ib);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.d, 0, g.count * 12);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      L.use(P.leaf);
      gl.bindVertexArray(g.va);
      const al = g.alpha;
      let s = 0;
      while (s < g.count) {
        let e = s;
        while (e < g.count && al[e] === al[s]) e++;
        for (let q = 0; q < 3; q++) gl.vertexAttribPointer(4 + q, 4, gl.FLOAT, false, 48, q * 16 + s * 48);
        L.set(P.leaf, { ...lit, uA: al[s] });
        gl.depthMask(al[s] === 1);
        gl.drawElementsInstanced(gl.TRIANGLES, g.m.n, g.m.type, 0, e - s);
        s = e;
      }
      gl.depthMask(true);
    }
    if (nd) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      [dA, dB].forEach((a, q) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, db[q]);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, a, 0, nd * 4);
      });
      L.use(P.dots);
      L.set(P.dots, { uVP: VP, uRes: [sc.w, sc.h], uEyeP: EYE, tD: 7 });
      gl.bindVertexArray(dva);
      gl.drawArrays(gl.POINTS, 0, nd);
      gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }
  function studio(T, O) {
    const b = S.bang,
      t = b?.t ?? 99,
      tip = PF.tip,
      fl = 0.8 + 0.2 * Math.sin(T * 5) * Math.sin(T * 3.1);
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4 + Math.floor(T * 3) * 0.9,
        q = (T * 1.3 + k * 0.37) % 1,
        l = 0.045 * q;
      dot(
        tip[0] + Math.cos(a) * l * V[2].fr.R[0],
        tip[1] + Math.sin(a) * l + 0.012 * q,
        tip[2] + Math.cos(a) * l * V[2].fr.R[2],
        0.007 * (1.2 - q),
        3.2,
        1.7,
        0.5,
        (1 - q) * fl,
      );
    }
    dot(...tip, 0.075, 1.5, 0.62, 0.15, 0.55 * fl);
    dot(...tip, 0.022, 4, 2.6, 1.2, fl);
    // a quiet puff now and then
    if (!b && !calm)
      for (let k = 0; k < 90; k++) {
        const s = scatter[k],
          q = (T * 0.07 + s.m) % 1,
          y = q * 0.34;
        dot(
          PF.at[0] + s.d[0] * 0.05 * (1 + q * 3) + 0.03 * Math.sin(T * 0.6 + k),
          PF.at[1] + PF.r * 0.95 + y,
          PF.at[2] + s.d[2] * 0.05 * (1 + q * 3),
          0.006,
          0.55,
          0.4,
          0.22,
          0.2 * (1 - q) * smooth(0, 0.1, q),
        );
      }
    const F = V[2].fr;
    if (b) {
      const c = [0, 1, 2].map(
          (i) => PF.at[i] + F.F[i] * 0.03 + F.U[i] * (tall ? 0.17 : 0.185) + F.R[i] * (tall ? 0.02 : 0.045),
        ),
        out = 1 - Math.exp(-t * 3.0),
        fall = smooth(2.7, 5.0, t);
      for (const s of scatter) {
        const a = Math.atan2(s.d[1], s.d[0]),
          ring = s.k < 0.54 ? 1 : s.k < 0.86 ? 0.6 : 0.6 * s.j,
          r =
            spike(a + 0.2 + (ring < 1 ? 0.35 : 0), 0) *
            (tall ? 0.25 : 0.285) *
            ring *
            (0.982 + 0.036 * s.m) *
            out *
            (1 + 0.035 * Math.sin(t * 1.6 + s.t)),
          dx = Math.cos(a),
          dy = Math.sin(a),
          dz = s.d[2] * 0.03,
          P0 = [0, 1, 2].map((i) => c[i] + (F.R[i] * dx + F.U[i] * dy) * r + F.F[i] * dz * r);
        const q = Math.floor(s.t),
          k = tileAt[q],
          e = smooth(s.m * 0.35, 0.65 + s.m * 0.35, fall) * (q >= before.length ? smooth(4.6, 6.4, t) : 1),
          g = [k.p[0] + (s.k - 0.5) * k.s, k.p[1] + 0.01, k.p[2] + (s.j - 0.5) * k.s],
          hang = Math.sin(Math.PI * e) * 0.05;
        const X = P0.map(
          (v, i) =>
            mix(v, g[i], e) +
            (i === 1 ? hang : 0) +
            (0.003 + 0.02 * smooth(2.2, 3.4, t)) * Math.sin(T * 0.9 + s.m * 40 + i * 2) * (1 - e),
        );
        const done = smooth(q > 2 ? 6.0 : 4.9, q > 2 ? 7.0 : 6.0, t);
        if (done >= 1) continue;
        const y = q === 1;
        const hot = s.k < 0.5;
        dot(
          ...X,
          0.0085 + 0.004 * s.j,
          mix(hot ? 1.5 : 1.3, y ? 1.0 : 1, e),
          mix(hot ? 1.15 : 0.95, y ? 0.55 : 1, e),
          mix(hot ? 0.62 : 0.3, y ? 0.08 : 0.95, e),
          0.85 * (1 - done) * smooth(0, 0.25, t),
        );
      }
      if (t > 7.2) S.spelt = after.length;
      const soft = smooth(0, 0.5, t) * (1 - smooth(2.6, 4.4, t));
      if (soft > 0.01)
        for (let k = 0; k < 420; k++) {
          const s = scatter[k + 900],
            a = s.k * TAU,
            f = k < 290,
            r =
              spike(a + 0.2, 0) *
              (tall ? 0.25 : 0.285) *
              Math.sqrt(s.j) *
              (f ? 0.92 : 0.54) *
              out *
              (1 + 0.03 * Math.sin(t * 1.4 + s.t));
          dot(
            ...[0, 1, 2].map(
              (i) => c[i] + (F.R[i] * Math.cos(a) + F.U[i] * Math.sin(a)) * r + F.F[i] * (f ? 0.02 : 0.0),
            ),
            (f ? 0.062 : 0.055) * (1.15 - 0.75 * s.j) * (0.8 + 0.5 * s.m),
            f ? 1.05 : 1.3,
            f ? 0.26 : 0.78,
            f ? 0.025 : 0.06,
            (f ? 0.42 : 0.4) * soft,
          );
        }
    }
    for (let q = 0; q < tiles.length; q++) {
      const k = tileAt[q];
      let s;
      if (b) {
        const old = q < b.from ? 1 - smooth(0.05, 0.45, t) : 0,
          neu = tiles[q].late ? smooth(6.0, 6.9, t) : smooth(4.7, 5.6, t);
        s = Math.max(old, neu);
      } else s = q < S.spelt ? 1 : 0;
      if (s < 0.02) continue;
      const br = 1 + 0.03 * O.swell * Math.sin(T * 0.95 + q * 0.6);
      put(
        G.tiles,
        k.p[0],
        k.p[1] + 0.004 * Math.sin(T * 0.95 + q) * O.swell,
        k.p[2],
        k.s * s * br * O.vis,
        k.q,
        0.5,
        0,
        q,
        q === 1 ? 1 : 0,
      );
    }
  }

  /* the words */
  const at5 = $('.stones') ? [...document.querySelectorAll('.stones li')] : [];
  function words_() {
    if (band != null) return;
    const u = S.u;
    for (const s of stops) {
      const d = Math.abs(u - s.dataset.stop),
        o = 1 - smooth(0.12, 0.3, d);
      s.style.opacity = o.toFixed(3);
      s.classList.toggle('on', o > 0.5);
    }
    const i = Math.round(u);
    if (root.dataset.at !== String(i)) root.dataset.at = i;
  }
  function layout() {
    if (band != null) return;
    const l = logAt(),
      v = V[3],
      [cx, cy, k] = onto(v, l.at),
      R = k * l.r,
      svg = $('.rings');
    svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    const base = clamp(R * (tall ? 0.078 : 0.066), 14, 25),
      cuts = tall
        ? [
            [0.865, 0.755],
            [0.605, 0.495],
            [0.345, 0.245],
          ]
        : [
            [0.84, 0.745],
            [0.585, 0.49],
            [0.335, 0.24],
          ];
    cuts.forEach(([a, b], j) => {
      for (const [n, q] of [
        ['a', a],
        ['b', b],
      ]) {
        const r = R * q;
        $(`#ring-${n}${j}`).setAttribute(
          'd',
          `M ${cx - 0.01} ${cy + r} A ${r} ${r} 0 1 1 ${cx + 0.01} ${cy + r}`,
        );
      }
    });
    const ta = [...svg.querySelectorAll('.ta')],
      tb = [...svg.querySelectorAll('.tb')];
    ta.forEach((t, j) => {
      t.style.fontSize = base + 'px';
      const w = t.getComputedTextLength?.() || 0,
        room = R * cuts[j][0] * TAU * 0.74;
      if (w > room) t.style.fontSize = (base * room) / w + 'px';
    });
    tb.forEach((t, j) => {
      const f = base * 0.88;
      t.style.fontSize = f + 'px';
      const w = t.getComputedTextLength?.() || 0,
        room = R * cuts[j][1] * TAU * 0.74;
      if (w > room) t.style.fontSize = (f * room) / w + 'px';
    });
    const mid = $('.rings .mid');
    mid.setAttribute('x', cx);
    mid.setAttribute('y', cy + base * 1.9);
    mid.style.fontSize = base * 1.35 + 'px';
    at5.forEach((li, j) => {
      const s = stoneAt(j),
        [x, y, q] = onto(V[5], [s[0], s[1] + s[4] * 0.62, s[2]]);
      li.style.left = x + 'px';
      li.style.top = y + 'px';
      li.style.width = q * s[3] * 1.62 + 'px';
      li.style.setProperty('--k', clamp((q * s[3] * 1.62) / 13.5, 13.5, 23) + 'px');
      li.style.setProperty('--r', [-3, 2, -1.5, 3, -2][j] + 'deg');
    });
    step = vh * 1.25;
    $('.tail').style.height = step * LAST + vh + 'px';
  }
  let step = vh * 1.25;

  /* sound, all of it made here: wind, water, one bird, and a chord they slowly agree on */
  let au = null;
  const say = $('[data-sound]');
  const CHORD = [146.83, 220, 293.66, 369.99, 440, 554.37];
  const voice = (dt, O) => {
    if (!au?.on) return;
    const t = au.c.currentTime,
      tune = clamp((O.col + O.swell) * 0.5, 0, 1);
    au.out.gain.setTargetAtTime(0.55, t, 0.8);
    au.wind.frequency.setTargetAtTime(420 + 260 * Math.sin(S.T * 0.21) + 200 * Math.sin(S.T * 0.057), t, 0.6);
    au.windG.gain.setTargetAtTime((0.1 + 0.06 * Math.sin(S.T * 0.17)) * (1 - 0.45 * tune), t, 0.6);
    au.waterG.gain.setTargetAtTime(S.main?.brook ? 0.16 : 0.035, t, 0.8);
    au.comb.forEach((g, i) =>
      g.gain.setTargetAtTime(tune * (0.55 + 0.45 * Math.sin(S.T * 0.95 + i)) * 0.9, t, 0.7),
    );
    if ((au.next -= dt) < 0) {
      au.next = 4 + 7 * Math.random();
      bird(tune);
    }
  };
  const bird = (tune) => {
    const { c } = au,
      t0 = c.currentTime + 0.05,
      n = 3 + Math.floor(Math.random() * 4),
      base = tune > 0.4 ? CHORD[3 + Math.floor(Math.random() * 3)] * 4 : 2100 + Math.random() * 900,
      pan = c.createStereoPanner?.(),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    g.gain.value = 0;
    for (let i = 0; i < n; i++) {
      const s = t0 + i * 0.21 + Math.random() * 0.03,
        f =
          tune > 0.4
            ? (CHORD[Math.floor(Math.random() * 6)] * (base > 1600 ? 8 : 6)) / 1.5
            : base * (1 + 0.22 * Math.sin(i * 2.3));
      o.frequency.setValueAtTime(f * 1.12, s);
      o.frequency.exponentialRampToValueAtTime(f, s + 0.09);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.035, s + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, s + 0.17);
    }
    o.connect(g);
    if (pan) {
      pan.pan.value = Math.random() * 1.6 - 0.8;
      g.connect(pan).connect(au.out);
    } else g.connect(au.out);
    g.connect(au.verb);
    o.start(t0);
    o.stop(t0 + n * 0.24 + 0.3);
  };
  const puffSound = () => {
      if (!au?.on) return;
      const { c } = au,
        s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain(),
        t = c.currentTime;
      s.buffer = au.buf;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(900, t);
      f.frequency.exponentialRampToValueAtTime(90, t + 1.1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.9, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      s.connect(f).connect(g).connect(au.out);
      g.connect(au.verb);
      s.start(t);
      s.stop(t + 1.8);
    },
    touchSound = () => {
      if (!au?.on) return;
      const { c } = au,
        t = c.currentTime;
      [0, 2, 4].forEach((k, i) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'triangle';
        o.frequency.value = CHORD[k];
        g.gain.setValueAtTime(0, t + i * 0.28);
        g.gain.linearRampToValueAtTime(0.05, t + i * 0.28 + 0.2);
        g.gain.exponentialRampToValueAtTime(0.0006, t + i * 0.28 + 3);
        o.connect(g).connect(au.verb);
        o.start(t + i * 0.28);
        o.stop(t + i * 0.28 + 3.1);
      });
    };
  const loud = () => {
    const on = say.getAttribute('aria-pressed') !== 'true';
    if (on && !au) {
      const c = new (window.AudioContext || window.webkitAudioContext)(),
        out = c.createGain(),
        n = c.sampleRate * 4,
        buf = c.createBuffer(1, n, c.sampleRate),
        d = buf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < n; i++) {
        b0 = 0.985 * b0 + 0.12 * (Math.random() * 2 - 1);
        d[i] = b0;
      }
      for (let i = 0; i < 4000; i++) d[i] = mix(d[n - 4000 + i], d[i], i / 4000);
      out.gain.value = 0;
      out.connect(c.destination);
      const src = () => {
          const s = c.createBufferSource();
          s.buffer = buf;
          s.loop = true;
          s.loopEnd = 3.9;
          s.start(0, Math.random() * 3);
          return s;
        },
        wind = c.createBiquadFilter(),
        windG = c.createGain(),
        wat = c.createBiquadFilter(),
        waterG = c.createGain(),
        ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate),
        verb = c.createConvolver(),
        vg = c.createGain();
      for (let k = 0; k < 2; k++) {
        const q = ir.getChannelData(k);
        for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2;
      }
      verb.buffer = ir;
      vg.gain.value = 0.5;
      verb.connect(vg).connect(out);
      wind.type = 'bandpass';
      wind.Q.value = 0.5;
      windG.gain.value = 0;
      src().connect(wind).connect(windG).connect(out);
      wat.type = 'bandpass';
      wat.frequency.value = 1500;
      wat.Q.value = 0.8;
      waterG.gain.value = 0;
      src().connect(wat).connect(waterG).connect(out);
      const cs = src(),
        comb = CHORD.map((f) => {
          const a = c.createBiquadFilter(),
            g = c.createGain();
          a.type = 'bandpass';
          a.frequency.value = f;
          a.Q.value = 70;
          g.gain.value = 0;
          cs.connect(a).connect(g);
          g.connect(out);
          g.connect(verb);
          return g;
        });
      au = { c, out, buf, wind, windG, waterG, verb, comb, next: 2 };
    }
    if (au) {
      au.on = on;
      on
        ? au.c.resume()
        : (au.out.gain.setTargetAtTime(0, au.c.currentTime, 0.2),
          setTimeout(() => au.on || au.c.suspend(), 900));
    }
    say.setAttribute('aria-pressed', on);
    say.textContent = on ? 'Sound off' : 'Sound on';
    wake();
  };
  say?.addEventListener('click', loud);

  /* hands */
  const plainB = $('[data-plain]'),
    showPlain = () => {
      if (!plainB) return;
      plainB.setAttribute('aria-pressed', S.plain);
      plainB.textContent = S.plain ? 'Let it move' : 'Just the wood';
    };
  plainB?.addEventListener('click', () => {
    S.plain = !S.plain;
    memo.set('plain', S.plain ? '1' : '0');
    showPlain();
    if (calm) {
      S.open = S.plain ? 0 : 1;
      draw();
    }
    wake();
  });
  showPlain();
  const hand = (t) => {
      if (S.plain) return;
      if (S.hand && !calm) {
        if (S.hand.i !== t.i) {
          S.queue = t;
          S.hand.out = true;
        }
        return;
      }
      if (calm) {
        S.hand = S.hand?.i === t.i ? null : { x: t.x, z: t.z, r: 16, k: 1, i: t.i };
        return draw();
      }
      S.hand = { x: t.x, z: t.z, r: 0.1, i: t.i };
      touchSound();
      wake();
    },
    tap = (e) => {
      const nx = (e.clientX / vw) * 2 - 1,
        ny = 1 - (e.clientY / vh) * 2,
        h = meet(nx, ny),
        i = Math.round(S.u);
      if (i === 6 && S.upAt && !S.up?.gone) {
        const [x, y] = onto(V[0], S.upAt);
        if (Math.hypot(x - e.clientX, y - e.clientY) < 52) {
          S.up = { gone: 0.01, y: S.upAt[1] };
          const f = $('[data-find]');
          f.textContent = 'That was it. The leaf was falling up.';
          return wake();
        }
      }
      if (h.tree) hand(h.tree);
      else if (h.puff && i === 2) $('[data-puff]').click();
      else if (h.ground && !S.plain) {
        S.still = 5;
        if (!S.hand) S.hand = { x: h.ground[0], z: h.ground[2], r: 0 };
        wake();
      }
    };
  let run = 0,
    last = 0,
    ready = false,
    slow = 0,
    tick = 0,
    shown = false;
  const seen = () => !document.hidden && (band == null || scrollY < vh),
    visit = (i) => {
      if (pin != null) return;
      scrollTo({ top: step * i, behavior: calm ? 'instant' : 'smooth' });
    };
  // light for whichever plate needs it most
  const jobs = () => {
    const i = Math.round(S.u),
      id = i % 6,
      order = [V[id]];
    if (band == null) order.push(...FACES, ...(weak ? [] : [V[(id + 1) % 6], V[(id + 5) % 6]]));
    return order;
  };
  function work(n = 1) {
    if (!shown && !L.done(P.see)) return true;
    for (const v of jobs()) {
      const s = slot(v);
      if (s.over || s.plate?.done) continue;
      if (!s.things) {
        need(s);
        if (v === V[Math.round(S.u) % 6]) return true;
        continue;
      }
      const want = v.face != null ? (weak ? 2 : 8) : WANT;
      for (let k = 0; k < n && s.plate.k < want; k++) L.expose(s.plate, s.v, s.things);
      dirty.add(v.id);
      if (s.plate.k >= want) v.face != null ? cube(s) : finish(s);
      tidy();
      return true;
    }
    return false;
  }
  const tidy = () => {
    const keep = phone ? 3 : 4,
      P_ = [...room.values()].filter((s) => s.v.face == null && s.plate);
    if (P_.length > keep) {
      const old = P_.filter((s) => s.v !== S.main).sort((a, b) => a.used - b.used)[0];
      if (old) {
        old.plate.drop();
        clear(old);
        room.delete(old.v.id);
        photo.forEach((p) => {
          if (p.of === old.v.id) p.of = null;
        });
      }
    }
  };
  const show = () => {
    if (!shown) {
      shown = true;
      S.clock = 0;
      S.dev = 0;
      root.classList.add('lit');
    }
  };
  const loop = (now) => {
      run = 0;
      const raw = Math.max(0, now - last) / 1000;
      last = now;
      if (!seen() || !ready) return;
      const u = band ?? clamp(scrollY / step, 0, LAST),
        moving = Math.abs(u - S.u) > 0.0005;
      if (moving) {
        S.rush = Math.min(1, S.rush + Math.abs(u - S.u) * 1.2);
        S.still = 0;
      }
      S.u = calm
        ? Math.round(u)
        : Math.abs(u - S.u) < 0.0004
          ? u
          : S.u + (u - S.u) * (1 - Math.exp(-Math.min(raw, 0.1) / 0.11));
      advance(clamp(raw, 0, 0.05));
      S.dev = Math.min(1, S.dev + clamp(raw - 0.05, 0, 0.6) / 2.4);
      for (const s of room.values())
        if (s.plate?.k >= Math.min(3, WANT)) s.fade = Math.min(1, (s.fade || 0) + clamp(raw, 0, 0.25) / 0.55);
      tick++;
      const cur = slot(V[Math.round(S.u) % 6]),
        busy =
          (!moving || !cur.plate?.k) && (soft ? tick % 3 === 0 || !cur.plate?.k : true)
            ? work(cur.plate && cur.plate.k < 3 && !soft ? 2 : 1)
            : true;
      if (cur.plate?.k >= Math.min(3, WANT)) show();
      if (shown) draw();
      if (raw < 1.5 && raw > 0 && shown) {
        slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.7);
        if (slow > 1.6 && scale > 0.45 && !busy) {
          rescale(Math.max(0.45, scale * 0.8));
          slow = -1;
        }
      }
      if (!calm || busy || S.u !== u) wake();
    },
    wake = () => {
      if (!run && ready && pin == null && !still) run = requestAnimationFrame(loop);
    };

  const point = (e, down) => {
    const x = e.clientX / vw,
      y = 1 - e.clientY / vh,
      d = Math.hypot(x * vw - (mouse.px ?? x * vw), y * vh - (mouse.py ?? y * vh));
    if (d > 3 && !down) {
      S.still = Math.min(S.still, 0.4);
      S.rush = Math.min(1, S.rush + (d / vw) * 0.6);
    }
    mouse.px = x * vw;
    mouse.py = y * vh;
    S.lookT = [x, y];
    mouse.x = x * 2 - 1;
    mouse.y = y * 2 - 1;
  };
  if (pin == null) {
    addEventListener('scroll', wake, { passive: true });
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        mouse.on = true;
        point(e);
        wake();
      },
      { passive: true },
    );
    root.addEventListener('pointerleave', () => {
      mouse.on = false;
    });
    let dn = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      dn = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (e.pointerType === 'touch') point(e, true);
    });
    canvas.addEventListener('pointerup', (e) => {
      if (dn && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 9 && e.timeStamp - dn.t < 900) tap(e);
      dn = null;
    });
    let over = 0;
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        const now = performance.now();
        if (now - over < 120) return;
        over = now;
        const h = meet((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2);
        canvas.style.cursor = h.tree || (h.puff && Math.round(S.u) === 2) ? 'pointer' : '';
        if (h.tree && h.tree.d < 7) {
          if (S.on !== h.tree.i) {
            S.on = h.tree.i;
            if (!S.hand && !calm) hand(h.tree);
          }
        } else S.on = null;
      },
      { passive: true },
    );
    for (const s of stops)
      s.addEventListener('focusin', (e) => {
        if (e.target === s) return;
        const i = +s.dataset.stop;
        if (Math.abs(S.u - i) > 0.15) visit(i);
      });
    for (const a of document.querySelectorAll('a[href^="#"]'))
      a.addEventListener('click', (e) => {
        const s = $(a.getAttribute('href'));
        if (s?.dataset.stop) {
          e.preventDefault();
          visit(+s.dataset.stop);
          s.focus({ preventScroll: true });
        }
      });
  }
  $('[data-puff]')?.addEventListener('click', () => {
    if (calm) {
      S.spelt = S.spelt === after.length ? before.length : after.length;
      draw();
    } else bang();
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    wake();
    if (au?.on) document.hidden ? au.c.suspend() : au.c.resume();
  });
  if (pin != null || still) for (const e of [canvas, $('h1')]) if (e) e.style.transition = 'none';
  addEventListener('resize', () => {
    const w = band == null ? innerWidth : canvas.clientWidth,
      h = canvas.clientHeight || innerHeight;
    if (!w || !h || (w === vw && Math.abs(h - vh) < 2)) return;
    clearTimeout(S.rz);
    S.rz = setTimeout(() => (band == null || w !== vw ? location.reload() : 0), 350);
  });
  root.classList.add('deep');
  layout();
  words_();
  document.fonts?.ready.then(layout);
  const takeAll = async (u) => {
    const { a, b, t } = turnOf(u),
      list = t === 0 ? [V[a % 6]] : t === 1 ? [V[b % 6]] : [V[a % 6], V[b % 6]];
    if (t > 0 && t < 1 && !Q.has('nobase')) list.push(...FACES);
    for (const v of list) {
      const s = slot(v);
      if (s.over || s.plate?.done) continue;
      need(s);
      await s.wait;
      const want = v.face != null ? 6 : WANT;
      while (s.plate.k < want) {
        L.expose(s.plate, s.v, s.things);
        if (s.plate.k % 4 === 0) {
          gl.finish();
          await new Promise((r) => setTimeout(r));
        }
      }
      v.face != null ? cube(s) : finish(s);
      tidy();
    }
  };
  const photograph = async (u, warm = 0) => {
    S.u = u;
    await takeAll(u);
    if (Math.round(u) !== S.cur) {
      S.cur = Math.round(u);
      S.since = 0;
    }
    S.dev = 1;
    for (let i = 0; i < warm; i++) advance(0.05);
    draw();
    show();
    return [S.main.id, scale];
  };
  window.world = {
    peek: (x, y) => {
      const s = room.get(S.main.id),
        p = s.plate,
        o = {},
        X = Math.round(x * p.w),
        Y = Math.round((1 - y) * p.h);
      for (const [k, f] of [
        ['G', p.fG],
        ['N', p.fN],
        ['D', p.fD],
      ]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        const a = k === 'N' ? new Uint8Array(4) : new Float32Array(4);
        gl.readPixels(X, Y, 1, 1, gl.RGBA, k === 'N' ? gl.UNSIGNED_BYTE : gl.FLOAT, a);
        o[k] = [...a].map((v) => +v.toFixed(3)).join();
      }
      return JSON.stringify(o);
    },
    EYES,
    run: (n) => {
      for (let i = 0; i < n; i++) advance(0.05);
      draw();
    },
    S,
    bang,
    V,
    onto,
    hand: (i) => hand(TR[i]),
    photograph,
  };
  window.photograph = photograph;
  last = performance.now();
  ready = true;
  if (pin != null || still) {
    photograph(pin ?? 0, +(Q.get('warm') || 20))
      .then(() => {
        document.title += ' ready';
      })
      .catch(fail);
    return;
  }
  const near = () => {
    if (band != null) return;
    S.u = clamp(scrollY / step, 0, LAST);
    if (calm) S.u = Math.round(S.u);
  };
  near();
  if (calm && band == null) $('[data-find]').textContent = 'It’s just a wood again.';
  wake();
}
canvas?.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail('lost');
});
canvas?.addEventListener('webglcontextrestored', () => location.reload());
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    fail(e);
  }
};
if (canvas) setTimeout(go, 0);
