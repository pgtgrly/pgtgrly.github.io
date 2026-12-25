// One lamp, some glasses, a long table. The photons of the light words fly from glass to glass as you scroll and land where solve.js says.
import {
  VERT,
  OBJ,
  PHOTON,
  PHOTONF,
  LAND,
  MESH,
  MESHF,
  WAVE,
  BURN,
  SMALL,
  TABLE,
  STAND,
  GLOW,
  LOOK,
} from './glass.js';
import { NX, NY, solve, pair } from './solve.js';
import { MARK, GLYPHS } from './letters.js';
import words from './words.js';
import { sound, start, stop, ting, clink, bang, hiss } from './ring.js';

const root = document.documentElement,
  canvas = document.querySelector('.light'),
  band = canvas.dataset.light === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  $ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
const gl = (() => {
    try {
      return canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return null;
    }
  })(),
  wide = gl && gl.getExtension('EXT_color_buffer_float');
if (wide) begin();
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing the words without the light.');
}

function begin() {
  const par = gl.getExtension('KHR_parallel_shader_compile');
  gl.getExtension('OES_texture_float_linear');
  gl.getExtension('EXT_float_blend');
  const sh = (t, s) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      return h;
    },
    vs = sh(gl.VERTEX_SHADER, VERT),
    make = (f, v) => {
      const p = gl.createProgram(),
        h = sh(gl.FRAGMENT_SHADER, f),
        w = v ? sh(gl.VERTEX_SHADER, v) : vs;
      gl.attachShader(p, w);
      gl.attachShader(p, h);
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      return { p, h, w, u: null };
    };
  const done = (x) => !par || gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR),
    use = (x) => {
      if (!x.u) {
        if (!gl.getProgramParameter(x.p, gl.LINK_STATUS))
          throw new Error(
            (gl.getShaderInfoLog(x.h) || gl.getShaderInfoLog(x.w) || gl.getProgramInfoLog(x.p) || '').slice(
              0,
              900,
            ),
          );
        x.u = {};
        const n = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) {
          const a = gl.getActiveUniform(x.p, i);
          x.u[a.name.replace('[0]', '')] = gl.getUniformLocation(x.p, a.name);
        }
      }
      gl.useProgram(x.p);
      return x.u;
    };
  const f = (u, o) => {
      for (const k in o)
        if (u[k]) {
          const v = o[k];
          Array.isArray(v) ? gl['uniform' + v.length + 'f'](u[k], ...v) : gl.uniform1f(u[k], v);
        }
    },
    bind = (u, o) => {
      let i = 0;
      for (const k in o) {
        if (!u[k]) continue;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, o[k]);
        gl.uniform1i(u[k], i++);
      }
    };
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
    FULL = [0, 0, 1, 1];
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const tex = (
    w,
    h,
    {
      fmt = gl.RGBA16F,
      src = gl.RGBA,
      type = gl.HALF_FLOAT,
      min = gl.LINEAR,
      mag = gl.LINEAR,
      wrap = gl.CLAMP_TO_EDGE,
      data = null,
    } = {},
  ) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, src, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const target = (w, h, ...t) => {
      const b = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      t.forEach((x, i) =>
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0),
      );
      gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { b, t, w, h };
    },
    drop = (s) => {
      if (s) {
        s.t.forEach((t) => gl.deleteTexture(t));
        gl.deleteFramebuffer(s.b);
      }
    },
    on = (s) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.b);
      gl.viewport(0, 0, s.w, s.h);
    };
  const NEAR = { min: gl.NEAREST, mag: gl.NEAREST },
    F32 = { fmt: gl.RGBA32F, type: gl.FLOAT, ...NEAR },
    ONE = { fmt: gl.RG32F, src: gl.RG, type: gl.FLOAT, ...NEAR },
    HALF = { fmt: gl.RG16F, src: gl.RG, type: gl.FLOAT };
  const tN = (() => {
    const a = new Uint8Array(4096);
    let s = 9;
    for (let i = 0; i < 4096; i++) {
      s = (s * 16807) % 2147483647;
      a[i] = s & 255;
    }
    return tex(64, 64, { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE, wrap: gl.REPEAT, data: a });
  })();
  const P = {
    land: make(LAND),
    mesh: make(MESHF, MESH),
    wave: make(WAVE),
    small: make(SMALL),
    table: make(TABLE),
    stand: make(STAND),
    glow: make(GLOW),
    look: make(LOOK),
    burn: make(BURN),
  };

  /* what stands on the table: how big a part of the picture each one takes, how far its shadow and light reach, how wide a beam to send through it (all in units of its own height) */
  const KIND = {
    slab: {
      k: 0,
      part: (w) => [-w - 0.12, -0.84, w + 0.12, 0.2],
      reach: (w) => [-w - 0.5, -0.25, w + 0.7, 1.7],
      beam: (w) => [-w - 0.1, -0.72, w + 0.1, 0.72],
      grid: [200, 60],
      lam: 3,
    },
    tumbler: {
      k: 1,
      part: () => [-0.56, -1.14, 0.56, 0.44],
      reach: () => [-1.2, -0.5, 1.5, 2.2],
      beam: () => [-0.5, -0.78, 0.5, 0.78],
      grid: [150, 220],
      lam: 3,
    },
    wine: {
      k: 2,
      part: () => [-0.42, -1.2, 0.42, 0.32],
      reach: () => [-1, -0.4, 1.4, 2.0],
      beam: () => [-0.38, -0.8, 0.38, 0.9],
      grid: [150, 260],
      lam: 3,
    },
    crystal: {
      k: 3,
      part: () => [-0.64, -0.86, 0.64, 0.52],
      reach: () => [-2.0, -1.0, 2.2, 2.8],
      beam: () => [-0.56, -0.66, 0.56, 0.5],
      grid: [190, 190],
      lam: 5,
    },
    lens: {
      k: 4,
      part: () => [-0.72, -0.66, 1.32, 1.16],
      reach: () => [-0.9, -0.7, 1.5, 1.5],
      beam: () => [-0.56, -0.62, 0.6, 0.3],
      grid: [170, 170],
      lam: 3,
    },
  };
  const LAMS = {
    3: [
      [-1, 0, 1, 0, 0],
      [1, 0, 0, 0, 0.7, 0, 0, 0, 0.4, 0, 0, 0, 0, 0, 0],
    ],
    5: [
      [-1, -0.5, 0, 0.5, 1],
      [0.62, 0.02, 0, 0.36, 0.2, 0, 0.04, 0.36, 0.04, 0, 0.12, 0.24, 0.06, 0, 0.34],
    ],
  };
  const prog = {},
    things = $('.stand').map((el) => ({
      el,
      name: el.dataset.glass,
      ...KIND[el.dataset.glass],
      ox: 0,
      oy: 0,
      spin: 0,
      vs: 0,
      lamp: 0,
      dirty: true,
      crack: 0,
      base: +el.dataset.gain || 1,
    }));
  for (const o of things) prog[o.name] ||= { v: make(OBJ(o.k)), p: make(PHOTONF, PHOTON(o.k)) };

  /* the words, and the worker that shapes the glass for them */
  const JOB = ((words.project || '').match(/[A-Z][a-z]+$|[A-Za-z]+$/)?.[0] || '').toUpperCase(),
    able = JOB && JOB.length < 11 && [...JOB].every((c) => GLYPHS[c]) ? JOB : 'WORK'; // what the day job is about, in light: the last word of the project's name
  const WORDS = {
    name: { word: ['PRANAV', 'GARG'], pad: 0.055, gap: 0.09 },
    job: { word: [able], pad: 0.12 },
    cat: { scene: 'cat', two: true },
    wait: { scene: 'wait', two: true },
    flung: { scene: 'flung', two: true },
    penguin: { scene: 'penguin' },
    talks: { word: ['TALKS'], pad: 0.12 },
    writing: { word: ['WRITING'], pad: 0.12 },
    blog: { word: ['BLOG'], pad: 0.12 },
    lost: { word: ['404'], pad: 0.12 },
    star: { pic: 'star' },
    name2: { word: ['GRANAV', 'PARG'], pad: 0.055, gap: 0.09 },
    talks2: { word: ['STALK'], pad: 0.12 },
    writing2: { word: ['WIRTING'], pad: 0.12 },
  };
  const SQUARE = { star: 1 },
    GAME = ['cat', 'wait', 'penguin', 'flung'],
    made = new Map(),
    flat = new Float32Array(NX * NY * 2);
  let worker = null,
    waiting = 0;
  const blank = () => ({
      f: new Float32Array(NX * NY * 2),
      to: null,
      a: tex(NX, NY, { ...ONE, data: flat }),
      b: tex(NX, NY, { ...HALF, data: flat }),
      c: tex(1, 1, { fmt: gl.RGBA8, type: gl.UNSIGNED_BYTE, data: new Uint8Array([255, 219, 167, 255]) }),
      st: -1,
      k: 0,
    }),
    NONE = blank();
  const got = (m) => {
    const w = made.get(m.key);
    if (!w) return;
    if (m.st === 5) waiting--;
    w.st = m.st;
    w.to = m.f;
    w.k = 0;
    gl.bindTexture(gl.TEXTURE_2D, w.c);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, m.c);
    if (pinned || still) {
      settle(w, 1);
      if (still && !pinned) redraw();
    }
  };
  const settle = (w, k) => {
    if (!w.to) return;
    for (let i = 0; i < w.f.length; i++) w.f[i] += (w.to[i] - w.f[i]) * k;
    if (k >= 1 || (w.k += k) > 6) {
      w.f.set(w.to);
      w.to = null;
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.bindTexture(gl.TEXTURE_2D, w.a);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RG, gl.FLOAT, w.f);
    gl.bindTexture(gl.TEXTURE_2D, w.b);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RG, gl.FLOAT, w.f);
  };
  const alone = (jobs) => {
    const j = jobs.shift();
    if (!j) return;
    setTimeout(() => {
      const r = solve(j.what, j.w);
      got({ key: j.key, f: pair(r.exact, r.f), c: r.c, st: 5 });
      alone(jobs);
    }, 20);
  };
  const ask = (jobs) => {
    if (!jobs.length) return;
    waiting += jobs.length;
    if (worker === null)
      try {
        worker = new Worker(new URL('./solve.js', import.meta.url), { type: 'module' });
        worker.onmessage = (e) => got(e.data);
        worker.onerror = () => {
          worker = false;
          alone([...made].filter(([, w]) => w.st < 5).map(([key, w]) => ({ key, ...w.job })));
        };
      } catch {
        worker = false;
      }
    if (worker) worker.postMessage(jobs);
    else alone(jobs);
  };
  const id = (key, w) => key + '@' + w.toFixed(2),
    wordOf = (key, w) => {
      const k = id(key, w);
      if (!made.has(k)) {
        const b = blank();
        b.job = { what: WORDS[key], w };
        made.set(k, b);
        ask([{ key: k, what: WORDS[key], w, show: ['name', 'blog', 'lost'].includes(key) }]);
      }
      return made.get(k);
    };

  const COLS = [1.25, 0.46, 0.74, 1.15, 0.52];
  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned ? 0.5 : 1,
    U = 100,
    page = 1,
    T1 = null,
    T2 = null,
    TL = null,
    TM = null,
    TG = null,
    TB = null,
    phone = false,
    edges = [0, 1e6, 1e6, 1e6, 1e6, 1e6],
    print = [],
    glows = [],
    says = [],
    sy = 0;
  const LANDT = () => target(NX, NY, tex(NX, NY, F32), tex(NX, NY, F32)),
    flock = LANDT(),
    net = LANDT();
  let wa = target(128, 64, tex(128, 64)),
    wb = target(128, 64, tex(128, 64));
  const mesh = gl.createBuffer();
  {
    const a = new Uint32Array((NX - 1) * (NY - 1) * 6);
    let n = 0;
    for (let y = 0; y < NY - 1; y++)
      for (let x = 0; x < NX - 1; x++) {
        const i = y * NX + x;
        a.set([i, i + 1, i + NX, i + 1, i + NX + 1, i + NX], n);
        n += 6;
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
  }
  const grids = {};
  const gridOf = ([a, b]) =>
    (grids[a + ',' + b] ||= (() => {
      const g = gl.createBuffer(),
        i = new Uint32Array((a - 1) * (b - 1) * 6);
      let n = 0;
      for (let y = 0; y < b - 1; y++)
        for (let x = 0; x < a - 1; x++) {
          const k = y * a + x;
          i.set([k, k + 1, k + a, k + 1, k + a + 1, k + a], n);
          n += 6;
        }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
      return { g, n };
    })());

  function measure() {
    const r = (e) => {
      const b = e.getBoundingClientRect();
      return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
    };
    page = Math.max(root.scrollHeight, H);
    edges = [0, 1e6, 1e6, 1e6, 1e6, 1e6];
    if (!band)
      $('[data-cloth]').forEach((e) => {
        edges[+e.dataset.cloth] = r(e).y;
      });
    glows = $('.glow').map((el) => ({
      el,
      key: el.dataset.word,
      ...r(el),
      cloth: +(el.closest('[data-cloth]')?.dataset.cloth || 0),
    }));
    for (const g of glows) g.gain = +g.el.dataset.gain || COLS[g.cloth];
    for (const o of things) {
      const b = r(o.el);
      o.S = b.h;
      o.x = b.x;
      o.y = b.y;
      o.wide = o.name === 'slab' ? Math.min(2.4, ((phone ? 0.84 : +o.el.dataset.wide) * W) / b.h / 2) : 0;
      o.part = KIND[o.name].part(o.wide);
      o.reach = KIND[o.name].reach(o.wide);
      o.beam = KIND[o.name].beam(o.wide);
    }
    print = $('.say, .nav, .foot').map(r);
    says = $('.say > *, .say li')
      .filter((e) => e.tagName !== 'UL')
      .map((el) => ({ el, ...r(el), l: -1 }));
  }
  const boxOf = (g, key) => {
      const a = SQUARE[key];
      if (!a) return [g.x, g.y, g.w, g.h];
      const h = g.h,
        w = h * a;
      return [g.x + (g.w - w) / 2, g.y + (g.h - h) / 2, w, h];
    },
    asp = (b) => Math.round((b[2] / b[3]) * 20) / 20;
  function bake(o) {
    // the eye's view of a glass, its shadow, and the light it throws: made once, and again when it turns
    const p = prog[o.name];
    if (!done(p.v) || !done(p.p)) return false;
    const s =
        o.S *
        dpr *
        (o.fine ? 2.4 / Math.sqrt(dpr) : still ? 1 : soft && !pinned ? 0.8 : Math.max(1.2, 2 / dpr)),
      w = Math.max(8, Math.round((o.part[2] - o.part[0]) * s)),
      h = Math.max(8, Math.round((o.part[3] - o.part[1]) * s)),
      rs = o.S * Math.min(dpr, 1.5) * 0.8,
      rw = Math.round((o.reach[2] - o.reach[0]) * rs),
      rh = Math.round((o.reach[3] - o.reach[1]) * rs);
    if (!o.T || o.T.w !== w || o.T.h !== h) {
      drop(o.T);
      drop(o.R);
      const M = { min: gl.LINEAR_MIPMAP_LINEAR };
      o.T = target(w, h, tex(w, h, M), tex(w, h, M), tex(w, h, M));
      o.R = target(rw, rh, tex(rw, rh));
    }
    const same = { uSpin: o.spin, uWide: o.wide, uCrack: o.crack, uWave: 26 },
      tF = o.k === 0 && glows[0] ? wordOf(glows[0].key, asp(boxOf(glows[0], glows[0].key))).b : NONE.b;
    gl.disable(gl.BLEND);
    on(o.T);
    let u = use(p.v);
    f(u, { ...same, uBox: FULL, uPart: o.part, uMode: 0 });
    bind(u, { tN, tF });
    draw();
    for (const x of o.T.t) {
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    on(o.R);
    f(u, { uPart: o.reach, uMode: 1 });
    draw();
    u = use(p.p);
    const g = gridOf(o.grid),
      n = o.lam,
      [lam, col] = LAMS[n];
    f(u, {
      ...same,
      uPart: o.reach,
      uBeam: o.beam,
      uPx: [(o.reach[2] - o.reach[0]) / rw, (o.reach[3] - o.reach[1]) / rh],
      uFar: o.k === 3 ? 0.1 : 0.055,
    });
    gl.uniform2i(u.uGrid, ...o.grid);
    gl.uniform1fv(u.uLam, lam);
    gl.uniform3fv(u.uCol, n === 5 ? col.map((v, i) => v * [0.86, 0.92, 1.0][i % 3]) : col);
    bind(u, { tN, tF });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.colorMask(true, true, true, false);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.g);
    gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0, n);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.BLEND);
    o.dirty = false;
    return true;
  }

  /* the visitor and the clock */
  let t = 0,
    cur = 0,
    from = null,
    to = null,
    s = 1,
    rise = 1,
    push = [],
    hold = null,
    gather = 0,
    hot = 0,
    smoke = 0,
    smokeAt = [0, 0],
    crack = 0,
    crackFor = 0,
    flash = 0,
    hurt = 0,
    fuse = -1,
    oops = 0,
    wait = 0,
    later = 0,
    chip = 0,
    game = 'cat',
    focus = 1,
    bold = 0.85,
    lastBurn = 0,
    dim = 0;
  const m = { x: -999, y: -999, px: 0, py: 0, on: false };
  const keyOf = (g) => {
      if (g.key === 'cat') return game;
      const k = g.key + '2';
      return oops > 0 && WORDS[k] && made.get(id(k, asp(boxOf(g, g.key))))?.st === 5 ? k : g.key;
    },
    spot = (g) => ({ g, key: keyOf(g) }),
    same = (a, b) => a && b && a.g === b.g && a.key === b.key;
  const near = () => {
    let b = 0,
      d = 1e9;
    glows.forEach((g, i) => {
      const e = Math.abs(g.y + g.h / 2 - scrollY - H * 0.5) * (i === cur ? 0.8 : 1);
      if (e < d) {
        d = e;
        b = i;
      }
    });
    return b;
  };
  const speed = () => 1 / 1.7;
  function ignite() {
    if (fuse > 0 || later > 0 || crackFor > 0) return;
    if (game !== 'cat' && game !== 'wait') game = 'cat';
    wait = 0;
    fuse = 2.4;
    hiss(2.4);
  }
  function boom() {
    fuse = -1;
    crack = 1;
    crackFor = 1.5;
    later = 1.1;
    chip = 12;
    flash = 1;
    hurt = 1;
    bang();
    oops = 45;
    for (const o of things)
      if (o.name === 'tumbler') {
        o.crack = 1;
        o.dirty = true;
      }
    const e = $('.after')[0];
    if (e) e.textContent = 'That broke the light. It mends, but it may forget how to spell.';
    for (const k of ['name', 'talks', 'writing']) {
      const g = glows.find((g) => g.key === k);
      if (g) wordOf(k + '2', asp(boxOf(g, k)));
    }
  }
  function stir(x = 0.5, y = 0.5, k = 0.5, r = 0.09) {
    push.push([x, y, k, r]);
  }
  function advance(dt, snap, real = dt) {
    // real: the time that truly passed, so a slow machine still gets its words soon
    t += dt;
    sy = scrollY;
    cur = near();
    const g = glows[cur],
      want = spot(g);
    if (!to) from = to = want;
    for (const w of made.values()) if (w.to) settle(w, pinned || still ? 1 : 1 - Math.exp(-real * 9));
    if (snap) {
      from = to = want;
      s = 1;
    } else if (s >= 1 && !same(want, to)) {
      from = to;
      to = want;
      s = 0;
    } else if (s < 1) {
      s = Math.min(1, s + Math.min(real, 0.12) * speed() * (same(want, to) ? 1 : 2.6));
      if (s >= 1) from = to;
    }
    const ready = wordOf(to.key, asp(boxOf(to.g, to.key))).st;
    rise +=
      ((ready >= 0 ? (ready >= 3 ? 0 : 0.1) : 0.5) - rise) *
      (snap || pinned || still ? 1 : 1 - Math.exp(-real * 3.4));
    if (g.key === 'cat' && s >= 1 && !still) {
      wait += dt;
      if (fuse <= 0 && !later && wait > { cat: 6, wait: 7, flung: 8, penguin: 6 }[game])
        ((game = { cat: 'wait', wait: 'penguin', flung: 'penguin', penguin: 'cat' }[game]), (wait = 0));
    } else if (g.key !== 'cat') wait = 0;
    if (still && rise < 0.02)
      for (const o of things) if (!o.fine && Math.abs(o.y - sy - H / 2) < H) o.fine = o.dirty = true; // a picture that stays still can afford finer glass, once the words are there
    if (still && game === 'cat') game = 'wait';
    if (later > 0 && (later -= dt) <= 0) {
      later = 0;
      game = 'flung';
      wait = 0;
    }
    for (const o of things) {
      const a = o.y + o.oy - sy,
        seen = a > -H * 0.5 && a < H * 1.5,
        l = to.g && Math.abs(o.y - to.g.y) < H * 0.75 ? 1 : 0.22;
      o.lamp = snap || pinned ? l : mix(o.lamp, l, 1 - Math.exp(-dt * 2));
      if (Math.abs(o.vs) > 0.02) {
        o.spin += o.vs * dt;
        o.vs *= Math.exp(-dt * 1.8);
        if (!soft) o.dirty = true;
        else if (Math.abs(o.vs) < 0.05) o.dirty = true;
      }
      if (!hold || hold.o !== o) {
        if (!seen) {
          o.ox *= 0.9;
          o.oy *= 0.9;
        }
      }
    }
    // a finger on the glass
    if (hold && !hold.o) {
      const e = 1 - Math.exp(-dt * 3);
      gather = mix(gather, 0.93, e);
    } else gather = mix(gather, 0, 1 - Math.exp(-dt * 4));
    if (gather < 0.004) gather = 0;
    if (hold && !hold.o && gather > 0.62) {
      const y = m.y + sy,
        cloth = edges.reduce((a, e, i) => (y > e ? i : a), 0);
      hot = Math.min(1, hot + dt * 1.2);
      if (cloth !== 2 && t - lastBurn > 0.05 && hot > 0.3) {
        lastBurn = t;
        scorch(m.x, y, U * 0.13, 0.05 + 0.1 * hot);
        smoke = Math.min(1, smoke + 0.06);
        smokeAt = [m.x, y];
      }
      if (to.key === 'cat' || to.key === 'wait') {
        const b = boxOf(to.g, to.key),
          X = b[0] + b[2] * 0.5 + b[3] * MARK.r * 0.92 * 0.47,
          Y = b[1] + b[3] * (MARK.y - MARK.r * 0.92 * 0.52);
        if (Math.hypot(m.x - X, y - Y) < b[3] * 0.09) ignite();
      }
    } else hot = Math.max(0, hot - dt * 1.6);
    smoke = Math.max(0, smoke - dt * 0.28);
    if (fuse > 0) {
      fuse -= dt;
      if (fuse <= 0) boom();
    }
    if (crackFor > 0) {
      crackFor -= dt;
      if (crackFor <= 0) crackFor = 0;
    } else crack = Math.max(0, crack - dt * 0.5);
    if (chip > 0 && (chip -= dt) <= 0)
      for (const o of things)
        if (o.crack) {
          o.crack = 0;
          o.dirty = true;
        }
    flash = Math.max(0, flash - dt * 2.6);
    hurt = Math.max(0, hurt - dt * 1.8);
    if (oops > 0) {
      oops -= dt;
      if (oops <= 0) {
        const e = $('.after')[0];
        if (e) e.textContent = '';
      }
    }
    focus = still ? 1.05 : 1.05 + 0.012 * Math.sin(t * 0.53) + 0.008 * Math.sin(t * 1.31);
    bold =
      (still ? 0.97 : 0.95 + 0.05 * Math.sin(t * 0.37 + 1.2)) *
      (SQUARE[to.key] ? 0.55 : to.g.key === 'cat' ? 0.6 : 1);
    if (!still) {
      const n = Math.min(3, Math.max(1, Math.round(dt * 60)));
      for (let i = 0; i < n; i++) wave();
    }
    if (g !== undefined) lightText(dt, snap);
  }
  function wave() {
    const p = push.shift() || [0, 0, 0, 1],
      b = to ? boxOf(to.g, to.key) : [0, 0, 2, 1];
    on(wb);
    gl.disable(gl.BLEND);
    const u = use(P.wave);
    f(u, { uBox: FULL, uPush: p, uAsp: b[2] / b[3] });
    bind(u, { tW: wa.t[0], tN });
    draw();
    [wa, wb] = [wb, wa];
  }
  function scorch(x, y, r, k) {
    on(TB);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const u = use(P.burn);
    f(u, { uBox: [(x - r) / W, (y - r) / page, (x + r) / W, (y + r) / page], uHeat: k });
    bind(u, { tN });
    draw();
    gl.disable(gl.BLEND);
  }
  // the printed words are lit by whatever light is near them
  let lately = 0;
  function lightText(dt, snap) {
    lately += dt;
    if (lately < 0.06 && !snap) return;
    lately = 0;
    const a = boxOf(from.g, from.key),
      b = boxOf(to.g, to.key),
      k = smooth(0, 1, s),
      y = mix(a[1] + a[3] / 2, b[1] + b[3] / 2, k),
      x = mix(a[0] + a[2] / 2, b[0] + b[2] / 2, k);
    for (const e of says) {
      const d = Math.hypot(((e.x + e.w / 2 - x) / W) * 0.7, ((e.y + e.h / 2 - y) / H) * 1.25),
        l = Math.round(clamp(Math.exp(-d * d * 1.7) * (1.15 + 0.5 * Math.sin(3.14 * s))) * 20) / 20;
      if (l !== e.l) {
        e.l = l;
        e.el.style.setProperty('--l', l * 100 + '%');
      }
    }
  }

  /* the picture */
  let turn = 0;
  function render() {
    if (!W || !to) return;
    turn++;
    const full = [W, H],
      a = boxOf(from.g, from.key),
      b = boxOf(to.g, to.key),
      wA = wordOf(from.key, asp(a)),
      wB = wordOf(to.key, asp(b)),
      off = (o) => [0, -sy, 0, 0],
      A = [a[0], a[1] - sy, a[2], a[3]],
      B = [b[0], b[1] - sy, b[2], b[3]],
      slab = things[0]?.name === 'slab' ? things[0] : null;
    for (const [g, X] of [
      [from.g, A],
      [to.g, B],
    ])
      if (slab && g === glows[0]) {
        X[0] += slab.ox;
        X[1] += slab.oy;
      }
    for (const o of things) {
      const y = o.y + o.oy - sy;
      o.seen = y + o.reach[3] * o.S > -40 && y + Math.min(o.part[1], o.reach[1]) * o.S < H + 40;
      if (o.dirty && (o.seen || (!pinned && !o.T && turn % 40 === 7 && turn > 90))) bake(o);
    }
    gl.disable(gl.BLEND);
    const still0 = still ? 0 : 1,
      uH = [U, H];
    let u = use(P.land);
    on(flock);
    const G = (hold && !hold.o) || gather ? [m.x, m.y, Math.max(b[3] * 0.62, U * 1.7), gather] : [0, 0, 1, 0];
    f(u, {
      uBox: FULL,
      uA: A,
      uB: B,
      uS: s,
      uT: still ? 3 : t,
      uK: focus,
      uM: [bold, still ? 0 : 0.06],
      uH,
      uCrack: crack,
      uCalm: still ? 0 : U * 0.01,
      uRise: rise,
      uWavy: U * 9,
      uNet: 0,
      uG: G,
    });
    bind(u, { tA: wA.a, tB: wB.a, cA: wA.c, cB: wB.c, tW: wa.t[0], tN });
    draw();
    const p0 = edges[2] - sy,
      p1 = edges[3] - sy,
      pool = !band && p0 < H && p1 > 0,
      NB = [-60, Math.max(p0, -60), W + 120, Math.min(p1, H + 60) - Math.max(p0, -60)];
    if (pool) {
      on(net);
      f(u, { uA: NB, uNet: U * 0.105, uH0: [0, sy], uWavy: U * 4 });
      draw();
    }
    on(TL);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    u = use(P.mesh);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh);
    const k = smooth(0, 1, s),
      gain =
        mix(from.g.gain, to.g.gain, k) *
        (1 + 0.35 * Math.sin(3.14 * s)) *
        (fuse > 0 ? 1 + 0.25 * Math.sin(t * 40) : 1) *
        (1 + flash * 2) *
        (band ? 0.95 : 1);
    f(u, {
      uR: full,
      uCell: mix(a[2] * a[3], b[2] * b[3], k) / 255 / 127,
      uDis:
        mix(
          [0.055, 0.045, 0.04, 0.11, 0.045][from.g.cloth],
          [0.055, 0.045, 0.04, 0.11, 0.045][to.g.cloth],
          k,
        ) *
        (1 - 0.62 * Math.sin(3.14 * clamp(s, 0, 1))),
      uGain: gain,
      uMost: 40,
    });
    bind(u, { tP: flock.t[0], tC: flock.t[1] });
    gl.drawElementsInstanced(gl.TRIANGLES, 255 * 127 * 6, gl.UNSIGNED_INT, 0, 3);
    if (pool) {
      const h = TL.h / H;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        0,
        Math.max(0, Math.floor(TL.h - Math.min(p1, H) * h)),
        TL.w,
        Math.max(0, Math.ceil((Math.min(p1, H) - Math.max(p0, 0)) * h)),
      );
      f(u, {
        uCell: (NB[2] * NB[3]) / 255 / 127,
        uDis: 0.1,
        uGain: mix(0.26, 0.15, to.g.key === 'cat' ? k : from.g.key === 'cat' ? 1 - k : 0),
        uMost: 16,
      });
      bind(u, { tP: net.t[0], tC: net.t[1] });
      gl.drawElementsInstanced(gl.TRIANGLES, 255 * 127 * 6, gl.UNSIGNED_INT, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
    }
    gl.disable(gl.BLEND);
    on(TM);
    u = use(P.small);
    f(u, { uBox: FULL });
    bind(u, { tI: TL.t[0], tN });
    draw();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TM.t[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
    // the table
    const vis = things
        .filter((o) => (o.seen && o.R && !o.dirty) || (o.R && o.seen))
        .sort((p, q) => Math.abs(p.y - sy - H * 0.4) - Math.abs(q.y - sy - H * 0.4))
        .slice(0, 2),
      flick = still ? 1 : 1 + 0.03 * Math.sin(t * 7.3) + 0.02 * Math.sin(t * 13.1),
      reg = (o) =>
        o
          ? [
              o.x + o.ox + o.reach[0] * o.S,
              o.y + o.oy - sy + o.reach[1] * o.S,
              o.x + o.ox + o.reach[2] * o.S,
              o.y + o.oy - sy + o.reach[3] * o.S,
            ]
          : [0, 0, 1, 1],
      pl = (o) =>
        o ? [o.x + o.ox, o.y + o.oy - sy, o.S * (o.k === 0 ? 1.9 : 1.35), o.lamp * flick] : [0, 0, 1, 0];
    on(T1);
    u = use(P.table);
    f(u, {
      uBox: FULL,
      uR: full,
      uY: sy,
      uT: still ? 3 : t,
      uU: U,
      uDay: 1,
      uPool: 1,
      uFlash: flash * 0.5,
      uO0: reg(vis[0]),
      uO1: reg(vis[1]),
      uP0: pl(vis[0]),
      uP1: pl(vis[1]),
      uK: [vis[0] ? vis[0].lamp * vis[0].base * flick : 0, vis[1] ? vis[1].lamp * vis[1].base * flick : 0],
      uHot: [m.x, m.y, U * 0.16, hot * gather * 0.9],
      uPage: page,
      uW0: A,
      uW1: B,
      uWs: k,
    });
    const tx = new Float32Array(56);
    let n = 0;
    for (const p of print) {
      const y = p.y - sy;
      if (y < H + 40 && y + p.h > -40 && n < 14)
        tx.set([p.x - 6, y - 4, p.x + p.w + 6, y + p.h + 4], 4 * n++);
    }
    gl.uniform4fv(u.uTx, tx);
    gl.uniform1fv(u.uEd, new Float32Array(edges));
    bind(u, {
      tL: TL.t[0],
      tM: TM.t[0],
      tBu: TB.t[0],
      tO0: vis[0]?.R.t[0] || NONE.c,
      tO1: vis[1]?.R.t[0] || NONE.c,
      tN,
    });
    draw();
    // the glasses
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T1.b);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T2.b);
    gl.blitFramebuffer(0, 0, T1.w, T1.h, 0, 0, T2.w, T2.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    on(T2);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = use(P.stand);
    for (const o of things)
      if (o.seen && o.T) {
        const X = o.x + o.ox,
          Y = o.y + o.oy - sy;
        f(u, {
          uBox: [
            (X + o.part[0] * o.S) / W,
            1 - (Y + o.part[3] * o.S) / H,
            (X + o.part[2] * o.S) / W,
            1 - (Y + o.part[1] * o.S) / H,
          ],
          uPart: o.part,
          uAt: [X, Y, o.S, 0],
          uR: full,
          uLamp: (0.35 + 0.65 * o.lamp) * flick,
          uDay: 1,
        });
        bind(u, { tI: T1.t[0], t0: o.T.t[0], t1: o.T.t[1], t2: o.T.t[2], tN });
        draw();
      }
    gl.disable(gl.BLEND);
    on(TG);
    u = use(P.glow);
    f(u, { uBox: FULL });
    bind(u, { tI: T2.t[0], tN });
    draw();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TG.t[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    u = use(P.look);
    f(u, {
      uBox: FULL,
      uR: full,
      uT: t,
      uStill: still ? 1 : 0,
      uHurt: hurt,
      uSmoke: [smokeAt[0], smokeAt[1] - sy, U * 1.1, smoke],
    });
    bind(u, { tI: T2.t[0], tG: TG.t[0], tN });
    draw();
  }
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    phone = W < 700;
    U = clamp(W / 12.8, 56, 130);
    const most = Math.sqrt(3e6 / (w * h));
    dpr = Math.min(devicePixelRatio, 2, most) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    dpr = canvas.width / W;
    measure();
    const cw = canvas.width,
      ch = canvas.height,
      MIP = { min: gl.LINEAR_MIPMAP_LINEAR };
    for (const x of [T1, T2, TL, TM, TG, TB]) drop(x);
    T1 = target(cw, ch, tex(cw, ch));
    T2 = target(cw, ch, tex(cw, ch));
    TL = target(cw, ch, tex(cw, ch));
    const mw = Math.ceil(cw / 4),
      mh = Math.ceil(ch / 4);
    TM = target(mw, mh, tex(mw, mh, MIP));
    TG = target(mw, mh, tex(mw, mh, MIP));
    const bw = Math.ceil(W / 2),
      bh = Math.min(4096, Math.ceil(page / 2));
    TB = target(bw, bh, tex(bw, bh, { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE }));
    for (const o of things) o.dirty = true;
    for (const g of glows) {
      for (const k of g.key === 'cat' ? GAME : [g.key]) wordOf(k, asp(boxOf(g, k)));
    }
    if (to) {
      const g = glows.find((x) => x.el === to.g.el) || glows[0];
      from = to = { g, key: to.key };
    }
  }

  function hands() {
    const hit = (x, y) =>
      things.find(
        (o) =>
          o.seen &&
          o.T &&
          (() => {
            const a = (x - o.x - o.ox) / o.S,
              b = (y - (o.y + o.oy - sy)) / o.S;
            return o.k === 0
              ? Math.abs(a) < o.wide && b > -0.75 && b < 0.12
              : o.k === 4
                ? Math.hypot(a, b / 0.76) < 0.6 || (a > 0.3 && a < 1.2 && Math.abs(b - a * 0.86) < 0.16)
                : Math.hypot(a / 0.44, (b + 0.32) / 0.72) < 1;
          })(),
      );
    const lens = (x, y) => {
      const b = boxOf(to.g, to.key);
      return [(x - b[0]) / b[2], (y + sy - b[1]) / b[3]];
    };
    addEventListener(
      'pointermove',
      (e) => {
        const x = e.clientX,
          y = e.clientY,
          dx = x - m.x,
          dy = y - m.y;
        m.x = x;
        m.y = y;
        if (!m.on) {
          m.on = true;
          return;
        }
        if (hold?.o) {
          const o = hold.o;
          o.ox = clamp(o.ox + dx, -W * 0.4, W * 0.4);
          o.oy = clamp(o.oy + dy, -H * 0.25, H * 0.3);
          hold.far += Math.abs(dx) + Math.abs(dy);
          if (o.name === 'crystal') {
            o.spin += dx * 0.012;
            if (!soft) o.dirty = true;
          }
          if (still) redraw();
          return;
        }
        const [u, v] = lens(x, y),
          k = Math.min(0.12, Math.hypot(dx, dy) * 0.0035);
        if (u > -0.1 && u < 1.1 && v > -0.1 && v < 1.1 && push.length < 6) push.push([u, v, -k, 0.055]);
        canvas.style.cursor = hit(x, y) ? 'grab' : '';
      },
      { passive: true },
    );
    canvas.addEventListener('pointerdown', (e) => {
      m.x = e.clientX;
      m.y = e.clientY;
      m.on = true;
      const o = hit(m.x, m.y);
      hold = { o, far: 0 };
      if (o) canvas.style.cursor = 'grabbing';
    });
    const up = () => {
      if (!hold) return;
      const o = hold.o;
      if (o) {
        canvas.style.cursor = '';
        if (hold.far < 7) tap(o);
        else if (soft) o.dirty = true;
      } else if (gather) {
        const [u, v] = lens(m.x, m.y);
        push.push([u, v, 0.5 * gather, 0.1]);
      }
      hold = null;
      if (still) redraw();
    };
    for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, up);
    const tap = (o) => {
      ting(o.name, o.k);
      if (o.name === 'tumbler') {
        o.vs += 2.6;
        clink();
      }
      if (o.name === 'crystal') o.vs += 1.5;
      stir(0.5, 0.1, 0.55, 0.16);
      if (soft) o.dirty = true;
    };
    for (const b of $('[data-do]'))
      b.addEventListener('click', () => {
        const d = b.dataset.do;
        if (d === 'stir') {
          for (let i = 0; i < 7; i++)
            stir(0.1 + 0.8 * ((i * 0.618) % 1), 0.15 + 0.7 * ((i * 0.38) % 1), i % 2 ? -0.5 : 0.5, 0.1);
          ting('stir', 1);
        }
        if (d === 'fuse')
          still ? (boom(), (game = 'flung'), (later = crack = crackFor = 0), redraw()) : ignite();
        if (d === 'take' && fuse <= 0 && !later) {
          game = 'penguin';
          wait = 0;
          stir(0.5, 0.8, 0.8, 0.2);
        }
        if (d === 'sound') {
          sound.on ? stop() : start();
          b.textContent = sound.on ? 'Sound off' : 'Sound on';
          b.setAttribute('aria-pressed', sound.on);
          if (sound.on) ting('wine', 2);
        }
      });
  }

  let before = 0,
    slow = 0,
    rq = 0;
  const redraw = () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      advance(0.0, true);
      render();
    });
  };
  function frame(now) {
    const raw = Math.max(0, now - before) / 1000;
    before = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > H + 40)) return;
    advance(Math.min(0.05, raw), false, Math.min(0.5, raw));
    render();
    if (raw < 1.5) {
      if (raw > 1 / 34) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.6 && scale > 0.5) {
        slow = -2;
        scale = Math.max(0.5, scale * 0.8);
        fit();
      }
    }
  }
  const ready = () => {
    if (!Object.values(P).every(done) && !pinned) return setTimeout(ready, 30);
    try {
      Object.values(P).forEach(use);
      fit();
    } catch (e) {
      root.classList.remove('js', 'lit');
      console.info('The light would not start, so the page is showing the words without it.', e.message);
      return;
    }
    if (!W) {
      addEventListener('resize', ready, { once: true });
      return;
    }
    const go = () => {
      root.classList.add('lit');
      measure();
      if (!band) hands();
      advance(0, true);
      if (!pinned && !still) rise = 1.1;
      render();
      root.classList.add('on');
      addEventListener('resize', () => {
        const w = canvas.clientWidth;
        if (w !== W || Math.abs(canvas.clientHeight - H) > 130) {
          fit();
          advance(0, true);
          render();
        }
      });
      canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
      window.world = {
        run: (n) => {
          for (let i = 0; i < n; i++) {
            advance(0.05);
            if (i > n - 3) render();
          }
        },
        boom,
        ignite,
        stir,
        at: (k) => {
          game = k;
          wait = 0;
        },
        things,
        m,
        hold: (x, y) => {
          if (x == null) {
            hold = null;
            return;
          }
          m.x = x;
          m.y = y;
          hold = { o: null, far: 0 };
        },
        get state() {
          return {
            cur,
            key: to?.key,
            s,
            rise,
            game,
            crack,
            oops,
            gather,
            hot,
            waiting,
            scale,
            st: [...made].map(([k, w]) => k + ':' + w.st).join(' '),
            W,
            H,
            page,
          };
        },
      };
      window.photograph = (u, w = 20) => {
        const i = clamp(Math.floor(u), 0, glows.length - 1),
          k = u - i,
          y = (j) => {
            const g = glows[Math.min(glows.length - 1, j)];
            return j
              ? clamp(
                  g.y + g.h / 2 - H * (g.key === 'cat' ? (phone ? 0.55 : 0.6) : phone ? 0.42 : 0.52),
                  0,
                  page - H,
                )
              : 0;
          };
        scrollTo({ top: u >= glows.length ? page : mix(y(i), y(i + 1), k), behavior: 'instant' });
        advance(0, true);
        if (k > 0.01 && i + 1 < glows.length) {
          from = spot(glows[i]);
          to = spot(glows[i + 1]);
          s = k;
          render();
          return;
        }
        world.run(Math.max(4, w));
      };
      if (pinned) {
        canvas.style.transition = 'none';
        if (!band) photograph(+q.get('u'), +(q.get('warm') || 10));
        else world.run(6);
        document.title += ' ready';
        return;
      }
      if (still) {
        addEventListener('scroll', redraw, { passive: true });
        redraw();
        return;
      }
      before = performance.now();
      requestAnimationFrame(frame);
      document.addEventListener('visibilitychange', () => (before = performance.now()));
    };
    if (pinned) {
      const w8 = () => {
        if (waiting > 0 || !Object.values(prog).every((p) => done(p.v) && done(p.p)))
          return setTimeout(w8, 60);
        go();
      };
      w8();
    } else go();
  };
  ready();
}
