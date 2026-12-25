// One fall that never ends: seven worlds, each really inside the one before, and the first inside the last.
// The camera is one point above a page. Every world is drawn from where that point is in its own units, so nothing is ever swapped.
import * as G from './worlds.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { write, ink, GLYPH } from './kit/strokes.js';
import words, { mixed, read, tiles as letterTiles } from './words.js';
{
  const G = GLYPH.G[1][0];
  GLYPH.G = [
    0.87,
    [
      G.slice(0, -2),
      [
        [0.87, 0],
        [0.87, 0.46],
        [0.53, 0.46],
      ],
    ],
  ];
} // wood type wants a G with a foot

const root = document.documentElement,
  qs = new URLSearchParams(location.search),
  band = document.querySelector('.porthole canvas'),
  pinned0 = qs.has('u') ? +qs.get('u') : null,
  still = qs.has('still'),
  calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  N = 7,
  TAN = 0.38;
if (band?.dataset.level === 'post') band.dataset.level = [2, 4, 6][[...band.dataset.title].length % 3];
const canvas = band || document.querySelector('.view'),
  stops = [...document.querySelectorAll('.stop')],
  $ = (s) => document.querySelector(s),
  mod = (g) => ((g % N) + N) % N,
  INKS = [
    [0.86, 0.155, 0.03],
    [0.035, 0.15, 0.5],
    [0.02, 0.3, 0.19],
    [0.5, 0.04, 0.19],
    [0.8, 0.38, 0.015],
  ];

function begin() {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pinned0 != null,
  });
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
    throw 'no 3D here';
  gl.getExtension('OES_texture_float_linear');
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    T2 = gl.TEXTURE_2D;
  const make = (f) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, G.VERT],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      gl.attachShader(p, x);
      p.s = x;
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return p;
  };
  const done = (p) => p.u || !par || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR);
  const use = (p) => {
    if (!p.u) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw gl.getShaderInfoLog(p.s) || gl.getProgramInfoLog(p);
      p.u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i),
          n = a.name.replace('[0]', '');
        p.u[n] = [gl.getUniformLocation(p, n), a.type];
      }
    }
    gl.useProgram(p);
    return p;
  };
  const set = (p, o) => {
    for (const k in o) {
      const u = p.u[k],
        v = o[k];
      if (!u) continue;
      const [l, t] = u;
      if (t === gl.FLOAT) gl.uniform1f(l, v);
      else if (t === gl.INT || t === gl.SAMPLER_2D) gl.uniform1i(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else gl.uniform4fv(l, v);
    }
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const tex = (w, h, inner, fmt, type, data = null, wrap = gl.CLAMP_TO_EDGE, mip = false) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(T2, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(T2, 0, inner, w, h, 0, fmt, type, data);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    t.w = w;
    t.h = h;
    return t;
  };
  const bind = (unit, t) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(T2, t);
    },
    frame = (...ts) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, T2, t, 0));
      gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      return f;
    };
  const bake = (p, w, h, inner, type, wrap, o) => {
    const t = tex(w, h, inner, gl.RGBA, type, null, wrap, true),
      f = frame(t);
    gl.viewport(0, 0, w, h);
    use(p);
    set(p, o);
    gl.disable(gl.BLEND);
    tri();
    bind(7, t);
    gl.generateMipmap(T2);
    gl.deleteFramebuffer(f);
    return t;
  };

  /* letters as distances: draw them, then measure how far every point is from the nearest edge */
  const pad = document.createElement('canvas'),
    letters = (paint, box, W) => {
      // box: x, y (centre), half sizes, in the world's units
      const H = Math.round((W * box[3]) / box[2]),
        x = pad.getContext('2d', { willReadFrequently: true }),
        k = W / (2 * box[2]);
      pad.width = W;
      pad.height = H;
      x.fillStyle = '#000';
      x.fillRect(0, 0, W, H);
      x.strokeStyle = '#fff';
      paint(x, (a, b) => [(a - box[0] + box[2]) * k, (box[1] + box[3] - b) * k], k);
      const px = x.getImageData(0, 0, W, H).data,
        n = W * H,
        INF = 1e9,
        A = new Float32Array(n),
        B = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const a = px[i * 4] / 255;
        A[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2;
        B[i] = a <= 0 ? 0 : a >= 1 ? INF : Math.max(0, a - 0.5) ** 2;
      }
      const m = Math.max(W, H),
        f = new Float32Array(m),
        v = new Uint16Array(m),
        z = new Float32Array(m + 1);
      const line = (g, at, step, len) => {
        let q0 = 0;
        for (let q = 0; q < len; q++) f[q] = g[at + q * step];
        v[0] = 0;
        z[0] = -INF;
        z[1] = INF;
        for (let q = 1; q < len; q++) {
          let s;
          do {
            const r = v[q0];
            s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
          } while (s <= z[q0] && --q0 > -1);
          q0++;
          v[q0] = q;
          z[q0] = s;
          z[q0 + 1] = INF;
        }
        for (let q = 0, i = 0; q < len; q++) {
          while (z[i + 1] < q) i++;
          const r = v[i],
            d = q - r;
          g[at + q * step] = f[r] + d * d;
        }
      };
      for (const g of [A, B]) {
        for (let i = 0; i < W; i++) line(g, i, W, H);
        for (let i = 0; i < H; i++) line(g, i * W, 1, W);
      }
      const out = new Float32Array(n);
      for (let y = 0; y < H; y++)
        for (let i = 0; i < W; i++) {
          const j = y * W + i;
          out[(H - 1 - y) * W + i] = (Math.sqrt(B[j]) - Math.sqrt(A[j])) / k;
        }
      const t = tex(W, H, gl.R16F, gl.RED, gl.FLOAT, out);
      t.box = [box[0], box[1], 0.5 / box[2], 0.5 / box[3]];
      return t;
    };

  const P = {
      noise: make(G.NOISE),
      fibres: make(G.FIBRES),
      lens: make(G.LENS),
      down: make(G.DOWN),
      up: make(G.UP),
      film: make(G.FILM),
    },
    src = [G.W0, G.W1, G.W2, G.W3, G.W4, G.W5, G.W6],
    W = [];
  const want = (i) => W[i] || (W[i] = make(src[i]));
  let noise,
    fibre,
    tName,
    tWord,
    tGlyph,
    vw = 0,
    vh = 0,
    asp = 1,
    tall = false,
    scale = 1,
    B = null,
    plan = [],
    ready = false;
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    cpu = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  scale = pinned0 != null || still ? 1 : cpu ? 0.34 : 0.9;

  /* where everything is. The words are laid out by the page; the pictures measure them and make room */
  const layout = () => {
    vw = canvas.clientWidth;
    vh = canvas.clientHeight;
    asp = vw / vh;
    tall = asp < 0.95;
    const roomy = band ? 1 : Math.max(1, (tall ? 0.462 : 1.5) / asp);
    const H = (tall ? [1, 1.72, 1.5, 1.74, 1.5, 1.75, 1.62] : [1, 1, 1, 1.3, 1, 1.45, 1]).map(
      (h) => h * roomy,
    );
    const rest = H.map((h) => ({ x: 0, y: 0, z: h / TAN }));
    plan = [];
    for (const s of stops) s.style.transform = 'none';
    const spot = (e, i) => {
        const r = e.getBoundingClientRect(),
          k = (H[i] * 2) / vh;
        return [
          (r.left + r.width / 2 - vw / 2) * k,
          (vh / 2 - r.top - r.height / 2) * k,
          (r.width / 2) * k,
          (r.height / 2) * k,
        ];
      },
      S = (n) => stops.find((s) => +s.dataset.stop === n);
    // the page
    const aw = asp * roomy,
      m = tall ? 0.055 : 0.1,
      wide = Math.min(2 * (aw - m), tall ? 9 : 3.9),
      cap = tall ? 0.46 : 0.72,
      t1 = write('PRANAV', { gap: tall ? 0.36 : 0.33 }),
      t2 = write('GARG', { gap: tall ? 0.36 : 0.33 }),
      st = tall ? 0.044 : 0.15,
      sx = (wide - st) / t1.box.w,
      x0 = -wide / 2 + st / 2,
      y1 = tall ? 0.585 : 0.47,
      y2 = y1 - cap - st - (tall ? 0.05 : 0.055),
      g2 = t2.box.w * sx,
      r0 = tall ? 0.038 : 0.086,
      stop = [x0 + g2 + st / 2 + r0 + (tall ? 0.035 : 0.07), y2 - cap / 2 - st / 2 + r0, r0];
    const box = [0, (y1 + y2) / 2, wide / 2 + 0.08, (y1 - y2) / 2 + cap / 2 + st / 2 + 0.08];
    if (tName) gl.deleteTexture(tName);
    tName = letters(
      (x, at, k) => {
        for (const [t, cx, y] of [
          [t1, x0 + (t1.box.w * sx) / 2, y1],
          [t2, x0 + g2 / 2, y2],
        ])
          ink(x, t, ...at(cx, y), sx * k, cap * k, st * k);
      },
      box,
      tall ? 768 : 1024,
    );
    root.style.setProperty('--dot', vw / 2 + ((stop[0] + r0) * vh) / 2 / roomy + 'px');
    root.style.setProperty('--foot', vh / 2 - ((y2 - cap / 2 - st / 2) * vh) / 2 / roomy + 'px');
    const edge = [aw * 1.24 + 0.06, roomy * (tall ? 1.1 : 1.24)];
    plan[0] = {
      u: { uStop: [...stop, 0], uEdge: edge, uWb: tName.box },
      full: (c) => c.hx < edge[0] - 0.03 && c.hy < edge[1] - 0.03,
      fade: 0,
      ap: 0.03,
      front: 0.001,
      f: 0,
    };
    // the bomb
    const br = tall ? 0.5 : 0.53,
      b = tall ? [-0.14, 0.91] : [-asp * roomy * 0.48, 0.11],
      s1 = r0 / br,
      words1 = S(1)?.querySelector('.copy'),
      few = Math.min(1, 5 / Math.max(1, letterTiles.length)); // five tiles at full size, or more of them smaller
    plan[1] = {
      u: {
        uBomb: [...b, br, 0.1],
        uIn: [stop[0] - s1 * b[0], stop[1] - s1 * b[1], s1, 0],
        uArea: tall ? [0, 0, 1.75, 2.5] : [0, 0, 3.0, 1.95],
        uBox: words1 ? spot(words1, 1) : [9, 9, 0.1, 0.1],
        uStar: [b[0] + br * 1.46, b[1] + br * 1.24, 0.3],
        uBot: tall ? [0.31, 0.52, 0.07, 0.2] : [b[0] - 0.61, -0.8, 0.08, 0.26],
        uDog: tall ? [0.58, 0.5, 0.07, 0.19] : [b[0] + 0.76, -0.8, 0.08, 0.25],
        uWb: tName.box,
      },
      full: (c) => c.hx < plan[1].u.uArea[2] - 0.7 && c.hy < plan[1].u.uArea[3] - 0.75,
      front: 0.95,
      ap: 0.06,
      f: 0.12,
      tiles: tall
        ? { x: -0.55, y: 0.31, d: 0.255 * few, s: 0.11 * few }
        : { x: b[0] - 0.36, y: -0.7, d: 0.235 * few, s: 0.102 * few },
    };
    // the city
    const cc = [0.38, 0.205],
      b2 = plan[1].u.uBomb,
      s2 = (0.03 * br) / 0.55,
      z2 = b2[3] + br * Math.sqrt(1 - cc[0] ** 2 - cc[1] ** 2),
      p2 = [b[0] + cc[0] * br, b[1] + cc[1] * br, z2];
    const lines = (words.project || 'City')
        .split(tall ? /(?<=[a-z])(?=[A-Z])|\s+/ : /\s+/)
        .slice(0, 3)
        .map((s) => s.toUpperCase()),
      lw = tall ? 1.22 : 2.72 * Math.min(1, (asp * roomy) / 1.5),
      lh = tall ? 0.34 : 0.46,
      ls = tall ? 0.062 : 0.088,
      tw = lines.map((s) => write(s, { gap: 0.4 })),
      lx = Math.min((lw - ls) / Math.max(...tw.map((t) => t.box.w)), lh * 1.3),
      top = tall ? 1.05 : 0.5,
      gapY = lh + ls + 0.1;
    const wb = [
      0,
      top - ((lines.length - 1) * gapY) / 2,
      lw / 2 + 0.16,
      ((lines.length - 1) * gapY) / 2 + lh / 2 + ls + 0.12,
    ];
    if (tWord) gl.deleteTexture(tWord);
    tWord = letters(
      (x, at, k) => tw.forEach((t, i) => ink(x, t, ...at(0, top - i * gapY), lx * k, lh * k, ls * k)),
      wb,
      896,
    );
    const slab = S(2)?.querySelector('.copy'),
      dome = tall ? [0.36, -1.06, 0.15] : [asp * roomy * 0.56, -0.5, 0.2];
    plan[2] = {
      u: {
        uBox: slab ? spot(slab, 2).map((v, i) => (i > 1 ? v + 0.045 : v)) : [-0.7, -0.45, 0.5, 0.25],
        uDome: [...dome, 0],
        uWb: tWord.box,
        uBall: [(b2[0] - p2[0]) / s2, (b2[1] - p2[1]) / s2, (b2[3] - z2) / s2, br / s2],
      },
      at: [...p2, s2, 0],
      full: (c) => c.z < 0 || c.hx * c.hx + c.hy * c.hy < 2.4,
      front: 0,
      ap: 0.075,
      f: -0.1,
    };
    // the theatre, the leaf, the drop, the ladder
    const plant = tall ? [0.3, -0.93] : [0.78, -0.6],
      mic = tall ? [-0.5, 0.9] : [-0.86, 0.42];
    plan[3] = {
      u: { uPlant: [...plant, ...mic], uClap: [0, 0, 0, 0] },
      at: [dome[0], dome[1], 0, dome[2] / 2.86, 0],
      full: (c) => c.z < 0 || Math.hypot(c.hx, c.hy) < 2.8,
      front: 0.72,
      ap: 0.055,
      f: 0.05,
    };
    const door = tall ? [0.1, -0.86, 0.2] : [0.62, -0.42, 0.19];
    const D = [[...door, 0]];
    (S(4)?.querySelectorAll('.drops li') || []).forEach((e) => {
      const q = spot(e, 4);
      D.push([q[0], q[1], Math.max(q[2], q[3]) * 1.0, 0]);
    });
    const rnd = (i) => {
      const v = Math.sin(i * 127.1) * 43758.5453;
      return v - Math.floor(v);
    };
    for (let i = 0, k = 0; D.length < 12 && k < 80; k++) {
      const q = [
        (rnd(k) * 2 - 1) * 1.7 * (tall ? 0.55 : 1),
        (rnd(k + 50) * 2 - 1) * 1.1 * (tall ? 1.4 : 1),
        0.025 + 0.05 * rnd(k + 9) ** 2,
      ];
      if (D.every((d) => Math.hypot(d[0] - q[0], d[1] - q[1]) > d[2] + q[2] + 0.06)) {
        D.push([...q, 0]);
        i++;
      }
    }
    while (D.length < 12) D.push([0, 0, 0, 0]);
    plan[4] = {
      u: { uDrop: D.flat(), uBug: tall ? [0.2, 0.3, 0.4, 0.1] : [-0.2, 0.1, 0.5, 0.095] },
      at: [plant[0] + 0.015, plant[1] + 0.02, 0.115, 0.0232, 0.62],
      full: (c) => c.z < 0 || (c.hx < 3.0 && c.hy < 2.0),
      front: 0.001,
      ap: 0.05,
      f: 0,
    };
    const nuc = tall ? [0.1, 0.1, 0.34] : [0.16, -0.06, 0.3];
    plan[5] = {
      u: { uNuc: [...nuc, 0], uPull: [0, 0, 0, 0] },
      at: [door[0], door[1], 0, door[2] / 4.05, 0],
      full: (c) => c.z < 0 || Math.hypot(c.hx, c.hy) < 3.9,
      front: 0.12,
      ap: 0.045,
      f: 0,
    };
    const R = [];
    let lad = [0, tall ? 0.6 : 0.95];
    (S(6)?.querySelectorAll('[data-rung]') || []).forEach((e) => {
      const q = spot(e, 6);
      if (q[3] > 0) {
        R.push([
          q[1],
          q[3],
          ((parseFloat(getComputedStyle(e).rotate) || 0) * Math.PI) / 180,
          Math.sin(R.length * 2.7) * 0.5 + 0.5,
        ]);
        lad = [q[0], Math.max(...[...S(6).querySelectorAll('[data-rung]')].map((e) => spot(e, 6)[2]))];
      }
    });
    if (!R.length) for (let i = 0; i < 6; i++) R.push([0.62 - i * 0.24, 0.085, 0, 0]);
    const last = R[R.length - 1],
      pr = [last[0] - last[1] - (tall ? 0.16 : 0.125), tall ? 0.115 : 0.095, 0, 0];
    R.push(pr);
    const top6 = R[0][0] + R[0][1],
      low6 = pr[0] - pr[1];
    while (R.length < 8) R.push([0, 0, 0, 0]);
    plan[6] = {
      u: { uRung: R.slice(0, 8).flat(), uLad: [lad[0], lad[1], 0, 0], uSpan: [top6, low6] },
      at: [nuc[0], nuc[1], 0, nuc[2] / 4.2, -0.5],
      full: (c) => c.z < 0 || Math.hypot(c.hx, c.hy) < 4.05,
      front: 0.98,
      ap: 0.06,
      f: 0,
    };
    plan[6].u.uNote = [lad[0] - (tall ? 0 : lad[1] * 0.62), pr[0], (pr[1] * 0.93) / edge[1], 0.5];
    plan[6].u.uEdge = edge;
    plan[0].at = [lad[0] - (tall ? 0 : lad[1] * 0.62), pr[0], 0.0185, (pr[1] * 0.93) / edge[1], 0.5];
    plan[1].at = [plan[1].u.uIn[0], plan[1].u.uIn[1], 0, s1, 0];
    plan.forEach((p, i) => (p.rest = rest[i]));
    if (band) {
      const i = +band.dataset.level || 0;
      plan[i].rest = {
        ...plan[i].rest,
        z: i === 2 ? 1.4 / Math.hypot(asp, 1) / TAN : plan[i].rest.z * (asp > 2 ? 0.62 : 0.8),
      };
    }
    place();
    build();
  };
  const build = () => {
    const w = Math.max(16, Math.round(vw * Math.min(devicePixelRatio || 1, tall ? 2 : 1.6) * scale)),
      h = Math.max(16, Math.round((w * vh) / vw));
    canvas.width = w;
    canvas.height = h;
    if (B) for (const t of [B.c, B.k, ...B.chain.map((x) => x.t)]) gl.deleteTexture(t);
    if (B) for (const f of [B.f, ...B.chain.map((x) => x.f)]) gl.deleteFramebuffer(f);
    const c = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT),
      k = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    B = { w, h, c, k, f: frame(c, k), chain: [] };
    let x = w,
      y = h;
    for (let i = 0; i < 7 && x > 3 && y > 3; i++) {
      const t = tex(x, y, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
      B.chain.push({ t, f: frame(t), w: x, h: y });
      x >>= 1;
      y >>= 1;
    }
  };

  /* the camera */
  const out = (c, i) => {
      const [x, y, z, s, a] = plan[i].at,
        k = Math.cos(a),
        n = Math.sin(a);
      return { x: x + s * (c.x * k - c.y * n), y: y + s * (c.x * n + c.y * k), z: z + s * c.z, r: c.r + a };
    },
    into = (c, i) => {
      const [x, y, z, s, a] = plan[i].at,
        k = Math.cos(a),
        n = Math.sin(a),
        u = (c.x - x) / s,
        v = (c.y - y) / s;
      return { x: u * k + v * n, y: -u * n + v * k, z: (c.z - z) / s, r: c.r - a };
    };
  const cam = (z) => {
    const g = Math.floor(z),
      t = z - g,
      i = mod(g),
      j = mod(g + 1),
      a = { ...plan[i].rest, r: 0 },
      b = out({ ...plan[j].rest, r: 0 }, j),
      pz = plan[j].at[2],
      da = a.z - pz,
      db = b.z - pz,
      d = da * Math.pow(db / da, t),
      u = (da - d) / (da - db),
      fz = mix(plan[i].f, pz + plan[j].at[3] * plan[j].f, smooth(0.1, 0.75, t)),
      c = { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: pz + d, r: plan[j].at[4] * smooth(0.08, 0.92, t) };
    return { g, c, foc: c.z - fz, ap: mix(plan[i].ap, plan[j].ap, t) };
  };
  const seen = (c) => {
    const h = c.z * TAN,
      s = Math.abs(Math.sin(c.r)),
      k = Math.abs(Math.cos(c.r));
    return { z: c.z, hx: Math.abs(c.x) + h * (asp * k + s), hy: Math.abs(c.y) + h * (k + asp * s) };
  };

  /* what goes on in the pictures by itself */
  let t = 0,
    z = 0,
    off = 0,
    rush = 0,
    flash = 0;
  const tiles = letterTiles.map(({ i, late }) => ({
      i,
      late,
      x: 0,
      y: 0,
      z: -1,
      a: 0,
      s: 0,
      tip: 0,
      go: null,
    })),
    bomb = { at: -99, spark: 1, came: 0, times: 0 },
    bug = { fly: 0, on: -99, x: 0, y: 0, a: 0, seed: 1 },
    clap = { v: 0, to: 0 },
    beam = { x: 0, y: 0, k: 0 },
    mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const slot = (i) => {
    const L = plan[1].tiles;
    return [L.x + i * L.d, L.y + 0.012 * Math.sin(i * 2.4), 0.115, 0.1 * Math.sin(i * 3.1 + 1)];
  };
  const send = (q, to, wait, hop, spin = 0) => {
    q.go = { from: [q.x, q.y, q.z, q.a], to, t: -wait, d: 0.8 + hop * 0.5, hop, spin };
  };
  const deal = () => {
    for (const q of tiles.filter((l) => !l.late)) {
      [q.x, q.y, q.z, q.a] = slot(q.i);
      q.s = 1;
      q.go = null;
    }
    for (const q of tiles.filter((l) => l.late)) {
      q.s = 0;
      q.go = null;
    }
    bomb.came = 0;
    bomb.times = 0;
  };
  const come = () => {
    const b = plan[1].u.uBomb;
    bomb.came = 1;
    tiles
      .filter((l) => l.late)
      .forEach((q, i) => {
        q.x = b[0] + 0.1 * b[2];
        q.y = b[1] - 0.05 * b[2];
        q.z = b[3] + b[2] * 0.9;
        q.s = 0.01;
        send(q, slot(q.i), i * 0.55, 0.55, 3);
      });
  };
  const spell = (places, hop = 0.7) =>
    places.forEach((i, k) => send(tiles[i], slot(k), k * 0.05, hop, k % 2 ? 6.283 : -6.283));
  const news = $('.news'),
    blow = () => {
      if (t - bomb.at < 1.6) return;
      if (!bomb.came)
        tiles
          .filter((l) => l.late)
          .forEach((q) => {
            const b = plan[1].u.uBomb;
            q.x = b[0];
            q.y = b[1];
            q.z = 0.5;
            q.s = 1;
          });
      bomb.came = 1;
      bomb.at = t;
      if (!calm) flash = 0.5;
      const w = mixed(++bomb.times);
      spell(w, calm ? 0 : 1);
      if (calm)
        for (const q of tiles) {
          [q.x, q.y, q.z, q.a] = q.go.to;
          q.s = 1;
          q.go = null;
        }
      if (news) news.textContent = `It went off.${w.length ? ` The letters say ${read(w)} now.` : ''}`;
      boom();
      if (calm) draw();
    };
  const live = (dt) => {
    t += dt;
    const near = Math.abs(z - Math.round(z)) < 0.3 ? mod(Math.round(z)) : -1;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    flash *= Math.exp(-dt * 7);
    if (near === 1) {
      bomb.since = (bomb.since || 0) + dt;
      if (!bomb.came && bomb.since > 3.2) come();
    } else {
      bomb.since = 0;
      if (bomb.came && near === 4) deal();
    }
    for (const q of tiles) {
      const g = q.go;
      if (!g) continue;
      g.t += dt;
      if (g.t < 0) continue;
      const k = clamp(g.t / g.d),
        e = k * k * (3 - 2 * k);
      q.x = mix(g.from[0], g.to[0], e);
      q.y = mix(g.from[1], g.to[1], e);
      q.z = mix(g.from[2], g.to[2], k) + 4 * k * (1 - k) * g.hop;
      q.a = mix(g.from[3], g.to[3], e);
      q.tip = g.spin * (1 - e) * (k < 1 ? 1 : 0);
      q.s = Math.max(q.s, smooth(0, 0.3, k));
      if (k >= 1) q.go = null;
    }
    bomb.spark = 0.78 + 0.22 * Math.sin(t * 23) * Math.sin(t * 17.3) + 0.12 * Math.sin(t * 5.1);
    {
      bug.a += dt * (0.35 * Math.sin(t * 0.23) + 0.22 * Math.sin(t * 0.61));
      const lim = tall ? [0.55, 1.2] : [1.35, 0.8],
        v = bug.on > t - 3.2 ? 0 : 0.045;
      bug.x += Math.cos(bug.a) * v * dt;
      bug.y += Math.sin(bug.a) * v * dt;
      if (Math.abs(bug.x) > lim[0] || Math.abs(bug.y) > lim[1]) bug.a += dt * 1.4;
      if (bug.on < t - 3.2) {
        const o = plan[4].u,
          D = o.uDrop;
        for (let i = 0; i < 12; i++) {
          const dx = bug.x + o.uBug[0] - D[i * 4],
            dy = bug.y + o.uBug[1] - D[i * 4 + 1],
            d = Math.hypot(dx, dy),
            m = D[i * 4 + 2] + o.uBug[3] * 1.35;
          if (d < m && d > 0) {
            bug.x += (dx / d) * (m - d);
            bug.y += (dy / d) * (m - d);
            bug.a += dt * 1.6;
          }
        }
      }
      const f = t - bug.on;
      bug.fly = f < 3.2 ? smooth(0, 0.4, f) * (1 - smooth(2.7, 3.2, f)) : 0;
      if (f < 3.2 && f > 0.4) {
        const k = smooth(0.4, 2.7, f);
        bug.x = mix(bug.fx, bug.gx, k);
        bug.y = mix(bug.fy, bug.gy, k);
      }
    }
    clap.v += (clap.to - clap.v) * Math.min(1, dt * 2.5);
    clap.to = Math.max(0, clap.to - dt * 0.16);
    beam.k += ((mouse.on ? 1 : 0.75) - beam.k) * Math.min(1, dt * 2);
    if (!mouse.on) {
      beam.x = Math.sin(t * 0.21) * 1.1;
      beam.y = Math.cos(t * 0.27) * 0.6;
    }
  };

  /* draw what can be seen, outermost first */
  const uni = (g, c) => {
    const i = mod(g),
      u = { ...plan[i].u },
      lap = ((Math.floor(g / N) % INKS.length) + INKS.length) % INKS.length;
    u.uInk = INKS[lap];
    if (i === 1) {
      u.uTile = tiles.length ? tiles.flatMap((q) => [q.x, q.y, q.z, q.a]) : [0, 0, 0, 0];
      u.uTileB = tiles.length
        ? tiles.flatMap((q, k) => [k, k === 1 || q.late ? 1 : 0, q.s * plan[1].tiles.s, q.tip])
        : [0, 0, 0, 0];
      u.uSpark = bomb.spark;
      const f = t - bomb.at;
      u.uBoom = [plan[1].u.uBomb[0], plan[1].u.uBomb[1], f < 4 ? Math.max(f, 0.001) : 0, 0];
    }
    if (i === 2)
      u.uBeam = [
        mouse.on ? c.x + mouse.x * asp * c.z * TAN : beam.x,
        mouse.on ? c.y + mouse.y * c.z * TAN : beam.y,
        0.34,
        beam.k,
      ];
    if (i === 5) u.uPull = [c.x + mouse.x * asp * c.z * TAN, c.y + mouse.y * c.z * TAN, mouse.on ? 1 : 0, 0];
    if (i === 3) u.uClap = [clap.v, 0, 0, 0];
    if (i === 4) {
      u.uBug = [
        bug.x + plan[4].u.uBug[0],
        bug.y + plan[4].u.uBug[1],
        bug.a,
        plan[4].u.uBug[3] * (1 + bug.fly * 0.35),
      ];
      u.uFly = bug.fly;
    }
    return u;
  };
  const views = (z0) => {
    const v = cam(z0);
    let g = v.g,
      c = v.c,
      foc = v.foc;
    const first = { g, c };
    while (!plan[mod(g)].full(seen(c)) && g > first.g - 2) {
      foc *= plan[mod(g)].at[3];
      c = out(c, mod(g));
      g--;
    }
    const L = [];
    for (let k = 0; k < 5; k++) {
      L.push({ g, c, foc });
      const j = mod(g + 1),
        n = into(c, j);
      if (n.z < 0) break;
      foc /= plan[j].at[3];
      g++;
      c = n;
      if ((1.2 / (c.z * TAN)) * B.h < 3) break;
    }
    return { L, ap: v.ap };
  };
  function draw() {
    if (!B || !vw) return;
    const { L, ap } = views(z);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
    gl.viewport(0, 0, B.w, B.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let k = 0;
    for (const { g, c, foc } of L) {
      const i = mod(g),
        p = want(i);
      if (k++ && !done(p)) break;
      use(p);
      bind(0, noise);
      bind(1, i === 2 ? tWord : tName);
      bind(2, fibre);
      bind(3, tGlyph);
      const size = [0, 1.5, 2.2, 2.9, 4.6, 4.05, 4.2][i] / (c.z * TAN);
      set(p, {
        uRes: [B.w, B.h],
        uAp: [ap, 0.028],
        uC: [c.x, c.y, c.z],
        uTan: TAN,
        uFront: plan[i].front,
        uT: t,
        uRoll: c.r,
        uFoc: foc,
        uAA: size < 0.3 && k > 1 ? 2 : 1,
        uMouse: [mouse.x, mouse.y, 0, 0],
        uN: 0,
        uW: 1,
        uF: 2,
        uG: 3,
        ...uni(g, c),
      });
      if (k > 1 && c.z > 0) {
        const f = B.h / 2 / (c.z * TAN),
          a = -c.r,
          X = -c.x * Math.cos(a) + c.y * Math.sin(a),
          Y = -c.x * Math.sin(a) - c.y * Math.cos(a),
          r = [3.6, 4.2, 40, 2.95, 5.2, 4.1, 4.25][i] * f + 4;
        gl.enable(gl.SCISSOR_TEST);
        const x0 = clamp(Math.floor(B.w / 2 + X * f - r), 0, B.w),
          y0 = clamp(Math.floor(B.h / 2 + Y * f - r), 0, B.h);
        gl.scissor(
          x0,
          y0,
          clamp(Math.ceil(B.w / 2 + X * f + r), 0, B.w) - x0,
          clamp(Math.ceil(B.h / 2 + Y * f + r), 0, B.h) - y0,
        );
      }
      tri();
      gl.disable(gl.SCISSOR_TEST);
    }
    gl.disable(gl.BLEND);
    const ch = B.chain;
    use(P.lens);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ch[0].f);
    bind(0, B.c);
    bind(1, B.k);
    set(P.lens, { t: 0, k: 1, uAsp: asp, uMax: 0.028 });
    tri();
    use(P.down);
    for (let i = 1; i < ch.length; i++) {
      bind(0, ch[i - 1].t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ch[i].f);
      gl.viewport(0, 0, ch[i].w, ch[i].h);
      set(P.down, { t: 0, px: [1 / ch[i - 1].w, 1 / ch[i - 1].h], first: i === 1 ? 1 : 0 });
      tri();
    }
    use(P.up);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = ch.length - 1; i > 1; i--) {
      bind(0, ch[i].t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ch[i - 1].f);
      gl.viewport(0, 0, ch[i - 1].w, ch[i - 1].h);
      set(P.up, { t: 0, px: [1 / ch[i].w, 1 / ch[i].h] });
      tri();
    }
    gl.disable(gl.BLEND);
    use(P.film);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, B.w, B.h);
    bind(0, ch[0].t);
    bind(1, (ch[1] || ch[0]).t);
    set(P.film, {
      t: 0,
      b: 1,
      px: [1 / B.w, 1 / B.h],
      uT: calm ? 1 : t,
      uAsp: asp,
      uRush: calm ? 0 : Math.min(1, rush),
      uFlash: flash,
    });
    tri();
    if (!band) words_();
  }
  // the words go with the picture they stand in
  let openAt = -2;
  const words_ = () => {
    const v = cam(z);
    let c = out(v.c, mod(v.g)),
      g = v.g - 1;
    const got = new Set();
    for (let k = 0; k < 4; k++, c = into(c, mod(++g))) {
      const i = mod(g),
        s = stops.find((s) => +s.dataset.stop === i);
      if (!s || c.z <= 0 || got.has(s)) {
        continue;
      }
      const m = plan[i].rest.z / c.z,
        f = vh / 2 / (c.z * TAN),
        a = -c.r,
        X = c.x - plan[i].rest.x,
        Y = c.y - plan[i].rest.y,
        x = -(X * Math.cos(a) - Y * Math.sin(a)) * f,
        y = (X * Math.sin(a) + Y * Math.cos(a)) * f;
      if (m < 0.05 || m > 6.5) continue;
      got.add(s);
      s.style.visibility = 'visible';
      s.style.transform =
        Math.abs(m - 1) < 0.0008 && Math.abs(x) < 0.3 && Math.abs(y) < 0.3
          ? 'none'
          : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${c.r.toFixed(4)}rad) scale(${m.toFixed(4)})`;
      s.style.opacity = m > 2.4 ? clamp(1 - (m - 2.4) / 3.6) : 1;
      s.classList.toggle('on', m > 0.72 && m < 1.5);
    }
    for (const s of stops)
      if (!got.has(s)) {
        s.style.visibility = 'hidden';
        s.classList.remove('on');
      }
    const at = mod(Math.round(z));
    if (at !== openAt) {
      openAt = at;
      root.dataset.at = at;
    }
    tell();
  };
  const much = $('[data-much]'),
    tell = () => {
      if (!much) return;
      const v = cam(z);
      let m = plan[0].rest.z / v.c.z;
      const lap0 = Math.floor(z / N) * N;
      for (let g = lap0 + 1; g <= v.g; g++) m /= plan[mod(g)].at[3];
      const r =
          m < 9.5
            ? m.toFixed(1)
            : m < 9.5e5
              ? Math.round(+m.toPrecision(2)).toLocaleString('en')
              : m < 9.5e8
                ? +(m / 1e6).toPrecision(2) + ' million'
                : m < 9.5e11
                  ? +(m / 1e9).toPrecision(2) + ' billion'
                  : +(m / 1e12).toPrecision(2) + ' trillion',
        s = m < 1.05 && m > 0.95 ? (lap0 ? 'Life size again' : 'Life size') : `${r} times closer`;
      if (much.textContent !== s) much.textContent = s;
    };

  /* scrolling is falling. There is a long page under the picture, and its end is its beginning */
  let step = 1,
    goal = 0,
    hold = 0,
    idle = 0,
    last = 0,
    lastY = 0,
    slow = 0,
    held = null,
    pin = pinned0;
  const ease = (q) => {
    const g = Math.floor(q),
      f = q - g;
    return g + mix(f, smooth(0.06, 0.94, f), 0.82);
  };
  const place = () => {
      if (band) return;
      step = innerHeight * 1.5;
      $('.tail').style.height = step * N + innerHeight + 'px';
    },
    q = () => (pin != null ? pin : scrollY / step + off);
  const travel = (i) => {
      const now = q();
      let d = i - (((now % N) + N) % N);
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      return now + d;
    },
    visit = (i) => {
      off += travel(i) - q();
      goal = q();
      if (calm || Math.abs(ease(goal) - z) > 1.4) z = ease(goal);
      idle = 0;
      wake();
    };
  const spin = () => {
    const end = step * N;
    if (scrollY >= end - 1) {
      scrollTo({ top: Math.max(1, scrollY - end), behavior: 'instant' });
      off += N;
    }
  }; // the same place, one round deeper
  const advance = (dt) => {
    live(dt);
    if (band) {
      z = (+band.dataset.level || 0) + (calm ? 0 : 0.1 + 0.1 * Math.sin(t * 0.07));
      return;
    }
    if (pin != null || still) {
      z = pin ?? 0;
      return;
    }
    goal = ease(q());
    if (calm) {
      z = Math.round(goal);
      return;
    }
    idle += dt;
    const was = z;
    const busy =
      document.activeElement?.closest?.('.stop') ||
      (matchMedia('(hover: hover)').matches && document.querySelector('.stop.on .copy:hover')) ||
      String(getSelection());
    if (held) {
      hold = Math.min(1, hold + dt * 0.7);
      off += dt * 0.55 * hold * held.way;
      idle = 0;
    } else {
      if (hold > 0) {
        off += dt * 0.55 * hold * (bomb.way || 1);
        hold = Math.max(0, hold - dt * 1.3);
      }
      if (idle > 5 && !busy) {
        const f = Math.abs(q() - Math.round(q()));
        off += dt * mix(0.012, 0.085, smooth(0.03, 0.3, f)) * smooth(5, 9, idle);
      }
    }
    goal = ease(q());
    z += (goal - z) * (1 - Math.exp(-dt * 6));
    if (Math.abs(goal - z) < 1e-5) z = goal;
    const v = Math.abs(z - was) / Math.max(dt, 0.001);
    rush += (clamp((v - 0.55) * 0.9) - rush) * Math.min(1, dt * 8);
    if (Math.abs(z) > 700) {
      const k = Math.trunc(z / 35) * 35;
      z -= k;
      off -= k;
    }
    tone(v);
  };

  /* one sound that seems to fall for ever, if you ask for it */
  let au = null;
  const listen = $('[data-sound]'),
    boom = () => {
      if (!au || au.c.state !== 'running') return;
      const c = au.c,
        n = c.createBufferSource(),
        b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate),
        d = b.getChannelData(0),
        f = c.createBiquadFilter(),
        g = c.createGain();
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / c.sampleRate) * 5);
      n.buffer = b;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(900, c.currentTime);
      f.frequency.exponentialRampToValueAtTime(60, c.currentTime + 0.8);
      g.gain.value = 0.5;
      n.connect(f).connect(g).connect(au.out);
      n.start();
    };
  const tone = (v) => {
    if (!au || au.c.state !== 'running') return;
    const now = au.c.currentTime,
      n = au.v.length;
    au.v.forEach((o, i) => {
      const k = ((((i - z * 1.5) / n) % 1) + 1) % 1,
        f = 34 * Math.pow(2, k * n);
      o.o.frequency.setTargetAtTime(f, now, 0.03);
      o.g.gain.setTargetAtTime(Math.exp(-(((k - 0.42) / 0.19) ** 2)) * 0.5, now, 0.05);
    });
    au.out.gain.setTargetAtTime(au.on ? 0.05 + 0.1 * clamp(v * 1.6) : 0, now, 0.25);
  };
  listen?.addEventListener('click', () => {
    const on = listen.getAttribute('aria-pressed') !== 'true';
    if (on && !au) {
      const c = new (window.AudioContext || window.webkitAudioContext)(),
        o = c.createGain(),
        f = c.createBiquadFilter();
      o.gain.value = 0;
      f.type = 'lowpass';
      f.frequency.value = 1800;
      o.connect(f).connect(c.destination);
      au = {
        c,
        out: o,
        on: true,
        v: Array.from({ length: 8 }, () => {
          const a = c.createOscillator(),
            g = c.createGain();
          a.type = 'triangle';
          g.gain.value = 0;
          a.connect(g).connect(o);
          a.start();
          return { o: a, g };
        }),
      };
    }
    if (au) {
      au.on = on;
      on ? au.c.resume() : setTimeout(() => au.on || au.c.suspend(), 700);
      if (!on) au.out.gain.setTargetAtTime(0, au.c.currentTime, 0.1);
    }
    listen.setAttribute('aria-pressed', on);
    listen.textContent = on ? 'Sound off' : 'Sound on';
  });

  let run = 0;
  const seenNow = () => !document.hidden && !(band && scrollY > canvas.clientHeight),
    loop = (now) => {
      run = 0;
      const raw = Math.max(0, now - last) / 1000;
      last = now;
      if (!seenNow()) return;
      advance(clamp(raw, 0, 0.05));
      draw();
      if (raw < 1.5 && raw > 0 && !calm) {
        slow = raw > 1 / 36 ? slow + raw : Math.max(0, slow - raw * 0.6);
        if (slow > 1.2 && scale > 0.3) {
          scale = Math.max(0.3, scale * 0.8);
          slow = -0.9;
          build();
        }
      }
      if (!calm) wake();
    },
    wake = () => {
      if (!run && ready) run = requestAnimationFrame(loop);
    };
  if (!band) {
    addEventListener(
      'scroll',
      () => {
        if (scrollY !== lastY) idle = 0;
        const down = scrollY > lastY;
        if (down) spin();
        lastY = scrollY;
        wake();
      },
      { passive: true },
    );
    addEventListener(
      'wheel',
      (e) => {
        idle = 0;
        if (scrollY <= 0 && e.deltaY < 0 && !e.ctrlKey) {
          off -= N;
          scrollTo({ top: step * N - 2, behavior: 'instant' });
          lastY = scrollY;
        }
      },
      { passive: true },
    );
    let ty = 0;
    addEventListener(
      'touchstart',
      (e) => {
        ty = e.touches[0].clientY;
        idle = 0;
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      (e) => {
        idle = 0;
        if (scrollY <= 0 && e.touches[0].clientY > ty + 12) {
          off -= N;
          scrollTo({ top: step * N - 2, behavior: 'instant' });
          lastY = scrollY;
        }
      },
      { passive: true },
    );
    addEventListener('keydown', (e) => {
      idle = 0;
      if (scrollY <= 0 && ['ArrowUp', 'PageUp'].includes(e.key) && !e.target.closest?.('button')) {
        off -= N;
        scrollTo({ top: step * N - 2, behavior: 'instant' });
        lastY = scrollY;
      }
    });
    const world = (e) => {
      const i = mod(Math.round(z)),
        c = cam(z);
      let k = c.c;
      if (mod(c.g) !== i) k = into(k, i);
      const X = ((e.clientX / innerWidth) * 2 - 1) * asp * k.z * TAN,
        Y = (1 - (e.clientY / innerHeight) * 2) * k.z * TAN;
      return [i, k.x + X, k.y + Y];
    };
    const tap = (e) => {
      if (Math.abs(z - Math.round(z)) > 0.2) return;
      const [i, x, y] = world(e);
      if (i === 1) {
        const b = plan[1].u.uBomb;
        if (Math.hypot(x - b[0], y - b[1]) < b[2] * 1.25) return blow();
        const q = tiles.find(
          (q) => q.s > 0.5 && !q.go && Math.hypot(q.x - x, q.y - y) < plan[1].tiles.s * 1.4,
        );
        if (q) send(q, [q.x, q.y, 0.115, q.a], 0, 0.5, 6.283);
      }
      if (i === 3) clap.to = 1;
      if (i === 4 && t - bug.on > 3.4) {
        bug.on = t;
        bug.fx = bug.x;
        bug.fy = bug.y;
        bug.gx = x - plan[4].u.uBug[0];
        bug.gy = y - plan[4].u.uBug[1];
        bug.a = Math.atan2(bug.gy - bug.fy, bug.gx - bug.fx);
      }
      if (calm) {
        live(0.05);
        draw();
      }
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const at = performance.now();
      clearTimeout(held?.w);
      const me = { x: e.clientX, y: e.clientY, at, way: e.shiftKey ? -1 : 1 };
      me.w = setTimeout(() => {
        if (calm) return;
        held = me;
        bomb.way = me.way;
        root.classList.add('held');
        wake();
      }, 220);
      const end = (ev) => {
          clearTimeout(me.w);
          held = null;
          root.classList.remove('held');
          for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end);
          removeEventListener('pointermove', move);
          if (
            ev.type === 'pointerup' &&
            performance.now() - at < 230 &&
            Math.hypot(ev.clientX - me.x, ev.clientY - me.y) < 8
          )
            tap(ev);
        },
        move = (ev) => {
          if (!held && Math.hypot(ev.clientX - me.x, ev.clientY - me.y) > 9) clearTimeout(me.w);
        };
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end);
      addEventListener('pointermove', move, { passive: true });
    });
    canvas.addEventListener('contextmenu', (e) => {
      if (held) e.preventDefault();
    });
    $('[data-blow]')?.addEventListener('click', blow);
    for (const s of stops)
      s.addEventListener('focusin', () => {
        const i = +s.dataset.stop;
        if (mod(Math.round(z)) !== i || Math.abs(z - Math.round(z)) > 0.12) visit(i);
      });
    for (const a of document.querySelectorAll('a[href^="#"]'))
      a.addEventListener('click', (e) => {
        const s = $(a.getAttribute('href'));
        if (s?.dataset.stop) {
          e.preventDefault();
          visit(+s.dataset.stop);
          s.querySelector('a, button')?.focus({ preventScroll: true });
        }
      });
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      mouse.on = true;
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = 1 - (e.clientY / innerHeight) * 2;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    mouse.on = false;
    mouse.tx = mouse.ty = 0;
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    wake();
    if (au?.on) document.hidden ? au.c.suspend() : au.c.resume();
  });
  if (band) addEventListener('scroll', wake, { passive: true });

  const first = band ? +band.dataset.level || 0 : pin != null ? mod(Math.floor(pin)) : 0;
  want(first);
  if (!band) want(mod(first + 1));
  const start = () => {
    try {
      if (pin == null && par && ![P.noise, P.fibres, P.lens, P.down, P.up, P.film, W[first]].every(done))
        return setTimeout(start, 30);
      noise = bake(P.noise, 512, 512, gl.RGBA8, gl.UNSIGNED_BYTE, gl.REPEAT, {});
      const many = Math.max(1, letterTiles.length);
      tGlyph = letters(
        (x, at, k) =>
          letterTiles.forEach(({ letter: c, i }) =>
            ink(x, write(c), ...at(i + 0.5, 0.5), 0.52 * k, 0.52 * k, 0.155 * k),
          ),
        [many / 2, 0.5, many / 2, 0.5],
        160 * many,
      );
      tGlyph.box = 0;
      if (!band) root.classList.add('deep');
      layout();
      const u = plan[1].u,
        big = band || (cpu && pin == null) ? 1024 : 2048;
      fibre =
        band && first !== 1 && first !== 0
          ? noise
          : bake(
              P.fibres,
              big,
              Math.round((big * u.uArea[3]) / u.uArea[2]),
              gl.RGBA16F,
              gl.HALF_FLOAT,
              gl.CLAMP_TO_EDGE,
              { uArea: u.uArea },
            );
      deal();
      if (calm) {
        come();
        for (const q of tiles)
          if (q.go) {
            [q.x, q.y, q.z, q.a] = q.go.to;
            q.s = 1;
            q.go = null;
          }
        t = 7;
      }
      z = band ? first : (pin ?? 0);
      const i = stops.findIndex((s) => '#' + s.id === location.hash);
      ready = true;
      if (i > 0 && !band && pin == null) {
        off = +stops[i].dataset.stop - scrollY / step;
        z = q();
      }
      lastY = scrollY;
      advance(0.001);
      draw();
      root.classList.add('lit');
    } catch (e) {
      return fail(e);
    }
    let rz = 0;
    addEventListener('resize', () => {
      cancelAnimationFrame(rz);
      if (canvas.clientWidth === vw && canvas.clientHeight === vh) return;
      const f = band ? 0 : q();
      layout();
      if (!band && pin == null) off = f - scrollY / step;
      draw();
    });
    document.fonts?.ready.then(() => {
      layout();
      draw();
    });
    if (pin != null) {
      window.world = {
        run: (n) => {
          for (let i = 0; i < n; i++) advance(0.05);
          draw();
        },
        blow,
        tiles,
        bug,
        clap,
        mouse,
        go: (v) => {
          pin = v;
        },
      };
      window.photograph = (v, n = 20) => {
        pin = v;
        for (let i = 0; i < n; i++) advance(0.05);
        draw();
        return [mod(Math.floor(v)), B.w];
      };
      photograph(pin, +(qs.get('warm') || 20));
      document.title += ' ready';
      return;
    }
    if (still) return;
    last = performance.now();
    wake();
    if (!band && !calm) {
      let i = first + 1;
      const more = () => {
        if (i > first + 6) return;
        if (done(want(mod(i)))) i++;
        setTimeout(more, 60);
      };
      more();
    }
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail('lost');
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  setTimeout(start, 0);
}
const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  for (const s of stops) s.removeAttribute('style');
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    fail(e);
  }
};
if (canvas) go();
