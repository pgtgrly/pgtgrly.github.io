// A kaleidoscope. Mirrors, an end cap full of things, and your hand on the tube.
import {
  GEMS,
  TINT,
  GLYPH,
  Bench,
  RECIPES,
  setLetter,
  NAME,
  SIDE,
  CELL,
  TAU,
  clamp,
  mix,
  smooth,
  rng,
} from './things.js';
import { QUAD, THING, GEM, BEAD, BAKED, OIL, TUBE, DOWN, LOOK } from './shaders.js';
import { Chamber, rot } from './chamber.js';
import { MARK } from './mark.js';
import { sound, start, stop, chime, bang } from './sound.js';

const root = document.documentElement,
  canvas = document.querySelector('.tube'),
  band = canvas.dataset.tube === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  r = rng(11);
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
})();
if (gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')))
  begin();
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing its words without the mirrors.');
}

function begin() {
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    sh = (k, s) => {
      const x = gl.createShader(k);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      return x;
    },
    V = sh(gl.VERTEX_SHADER, QUAD),
    VT = sh(gl.VERTEX_SHADER, THING);
  const make = (v, f) => {
      const p = gl.createProgram(),
        h = sh(gl.FRAGMENT_SHADER, f);
      gl.attachShader(p, v);
      gl.attachShader(p, h);
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      return { p, h, u: null };
    },
    done = (x) => !par || gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR);
  const use = (x) => {
    if (!x.u) {
      if (!gl.getProgramParameter(x.p, gl.LINK_STATUS))
        throw new Error(
          (
            gl.getShaderInfoLog(x.h) ||
            gl.getShaderInfoLog(V) ||
            gl.getShaderInfoLog(VT) ||
            gl.getProgramInfoLog(x.p) ||
            ''
          ).slice(0, 900),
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
    },
    draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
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
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, src, type, data);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, min],
        [gl.TEXTURE_MAG_FILTER, mag],
        [gl.TEXTURE_WRAP_S, wrap],
        [gl.TEXTURE_WRAP_T, wrap],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    },
    B8 = { fmt: gl.RGBA8, type: gl.UNSIGNED_BYTE },
    MIP = { min: gl.LINEAR_MIPMAP_LINEAR };
  const target = (w, h, o) => {
      const t = tex(w, h, o),
        b = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { b, t, w, h };
    },
    drop = (s) => {
      if (s) {
        gl.deleteTexture(s.t);
        gl.deleteFramebuffer(s.b);
      }
    };
  const P = {
    gem: make(VT, GEM),
    bead: make(VT, BEAD),
    baked: make(VT, BAKED),
    oil: make(V, OIL),
    tube: make(V, TUBE),
    down: make(V, DOWN),
    look: make(V, LOOK),
  };

  /* the pictures of things are made a few at a time, so the page never stops */
  const bench = new Bench(),
    side = SIDE * CELL,
    tA = tex(side, side, { ...B8, ...MIP }),
    tB = tex(side, side, { ...B8, ...MIP });
  let sent = 0;
  const send = () => {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, side);
    for (; sent < bench.n; sent++) {
      const x = (sent % SIDE) * CELL,
        y = ((sent / SIDE) | 0) * CELL;
      gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
      for (const [t, d] of [
        [tA, bench.A],
        [tB, bench.B],
      ]) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, CELL, CELL, gl.RGBA, gl.UNSIGNED_BYTE, d);
      }
    }
    for (const k of [gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH]) gl.pixelStorei(k, 0);
    for (const t of [tA, tB]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  };
  const word = (canvas.dataset.word || '').split(''),
    first = band ? [...new Set(word)] : NAME,
    todo = [
      ...first.map((l) => [l, (b) => setLetter(b, l)]),
      ...RECIPES.filter(([n]) => !band || /cog|wire|foil|feather|moon/.test(n)),
    ];

  /* the things */
  const cap = new Chamber(),
    T = cap.all,
    tints = Object.values(TINT),
    names = Object.keys(TINT),
    jewel = (i) => tints[[0, 1, 2, 3, 6, 1, 4, 0, 5, 9, 2, 3, 6, 7, 1, 8, 0][i % 17]],
    one = [[0, 0, 0.92]],
    KINDS = [
      ['gem', 'Jewels'],
      ['bead', 'Beads'],
      ['name', 'The name'],
      ['cog', 'Cogs'],
      ['wire', 'Wire'],
      ['feather', 'Feathers'],
      ['foil', 'Foil stars'],
      ['tile', 'Letter tiles'],
      ['bomb', 'Bombs'],
      ['fizz', 'A penguin'],
    ];
  const small = () => W < 700 || W < H * 0.82,
    LET = {
      cs: [
        [0, -0.52, 0.4],
        [0, 0.52, 0.4],
        [0, 0, 0.4],
        [-0.34, 0.5, 0.3],
        [0.34, 0.5, 0.3],
        [-0.3, -0.5, 0.3],
        [0.3, -0.5, 0.3],
      ],
      reach: 1.1,
      sink: 20,
    };
  function fill() {
    const m = band ? 0.6 : small() ? 0.74 : 1,
      some = (n, g) => {
        for (let i = 0; i < Math.round(n * m); i++) cap.add(g(i));
      };
    some(62, (i) => {
      const k = [0, 1, 4, 2, 0, 3, 5, 6, 1, 0, 4][i % 11];
      return {
        kind: 'gem',
        set: 'gem',
        gem: k,
        col: jewel(i),
        base: (k === 6 ? 40 : 24 + 21 * r() ** 1.4) * (i % 9 === 0 ? 1.25 : 1),
        cs:
          k === 1
            ? [
                [0, 0, 0.72],
                [-0.35, 0, 0.62],
                [0.35, 0, 0.62],
              ]
            : k === 6
              ? [
                  [-0.45, 0, 0.36],
                  [0, 0, 0.4],
                  [0.45, 0, 0.36],
                ]
              : [[0, 0, 0.86]],
        sink: 16 + r() * 16,
        layer: i % 3 ? 1 : 0,
        lit: 1,
      };
    });
    some(30, (i) => ({
      kind: 'bead',
      set: 'bead',
      bead: [0, 1, 0, 2, 0, 1][i % 6],
      col: jewel(i * 3 + 1),
      col2: [
        [1, 0.93, 0.8],
        [1, 0.62, 0.08],
        [0.02, 0.1, 0.5],
        [1, 0.2, 0.1],
      ][i % 4],
      base: 10 + r() * 10,
      cs: [[0, 0, 0.97]],
      sink: 14 + r() * 14,
      layer: i % 2,
    }));
    some(8, (i) => ({
      kind: 'baked',
      set: 'cog',
      pic: 'cog' + (1 + (i % 3)),
      base: [48, 30, 24, 36, 40, 20, 28, 33][i],
      cs: one,
      sink: 26,
      layer: i % 2,
      heavy: 1.6,
    }));
    some(4, (i) => ({
      kind: 'baked',
      set: 'wire',
      pic: 'wire' + (1 + (i % 2)),
      base: 32 + r() * 12,
      cs: [[0, 0, 0.75]],
      sink: 9,
      layer: i % 2,
    }));
    some(3, (i) => ({
      kind: 'baked',
      set: 'feather',
      pic: 'feather',
      base: 74 - i * 9,
      cs: [
        [-0.5, 0, 0.22],
        [0, 0.03, 0.2],
        [0.45, 0, 0.1],
      ],
      sink: 2,
      layer: 0,
    }));
    some(12, (i) => ({
      kind: 'baked',
      set: 'foil',
      pic: i % 4 === 3 ? 'moon' : 'foil',
      base: 11 + r() * 9,
      cs: [[0, 0, 0.7]],
      sink: 4 + r() * 6,
      layer: i % 2,
    }));
    if (band) {
      word.forEach((l, i) =>
        cap.add({
          kind: 'baked',
          set: 'name',
          pic: 'L' + l,
          slot: i,
          col: [1, 0.9, 0.7],
          base: 40,
          ...LET,
          layer: 1,
        }),
      );
      return;
    }
    [...'PRANAVGARG'].forEach((l, i) =>
      cap.add({
        kind: 'baked',
        set: 'name',
        pic: 'L' + l,
        slot: i,
        col: [1, 0.9, 0.7],
        base: 40,
        ...LET,
        layer: 1,
      }),
    );
    [...'CATER'].forEach((l, i) =>
      cap.add({
        kind: 'baked',
        set: 'tile',
        pic: 'T' + l,
        slot: i,
        base: 27,
        cs: [[0, 0, 0.9]],
        flat: 0.9,
        sink: 18,
        layer: 1,
      }),
    );
    some(2, (i) => ({
      kind: 'baked',
      set: 'bomb',
      pic: 'bomb',
      base: 34 - i * 6,
      cs: [
        [-0.1, 0.2, 0.74],
        [0.35, -0.35, 0.3],
      ],
      sink: 30,
      layer: 1,
      heavy: 1.5,
    }));
    cap.add({ kind: 'baked', set: 'bomb', pic: 'mark', base: 46, cs: one, sink: 24, layer: 1, heavy: 1.8 });
    cap.add({
      kind: 'baked',
      set: 'fizz',
      pic: 'fizz',
      base: 40,
      cs: [
        [0, 0.1, 0.7],
        [0, -0.3, 0.6],
      ],
      sink: 7,
      layer: 1,
    });
  }

  /* where the mirrors stand. n of them, for stop i */
  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned ? 0.5 : 1,
    mx = 0,
    my = 0,
    phone = false,
    short = false,
    hole = 500,
    stopH = 900,
    cell = null,
    view = null,
    half = null,
    ext = [500, 400],
    uE = [500, 400],
    U = 1,
    picked = -1,
    aim = 0;
  const secs = $('.stop'),
    ins = secs.map((s) => $('.in', s)[0]),
    nOf = (i) => (picked >= 0 ? picked : aim ? 6 : +(secs[i]?.dataset.mirrors ?? 4));
  function mirrors(i, n = nOf(i)) {
    if (band) {
      const s = word.join(''),
        b = H * 0.4;
      if (!s)
        return {
          walls: Array.from({ length: 6 }, (_, k) => [
            Math.cos((k / 6) * TAU),
            Math.sin((k / 6) * TAU),
            Math.min(H * 0.43, W * 0.3),
          ]),
          round: 0,
          tilt: 0,
        };
      const a = Math.min(W * 0.47, advOf(s) * b * 0.68 + 34);
      return {
        walls: [
          [1, 0, a],
          [-1, 0, a],
          [0, 1, b],
          [0, -1, b],
        ],
        round: 0,
        tilt: 0,
      };
    }
    const reg = (n, R, o) =>
        Array.from({ length: n }, (_, k) => {
          const a = o + (k / n) * TAU;
          return [Math.cos(a), Math.sin(a), R];
        }),
      up = -TAU / 4;
    let walls,
      round = 0;
    if (short) {
      const a = W * 0.41,
        b = H * 0.43,
        s = Math.sin(0.5),
        c = Math.cos(0.5);
      if (n === 0) {
        round = H * 0.47;
        walls = reg(8, round, 0);
      } else if (n === 4)
        walls = [
          [1, 0, a],
          [-1, 0, a],
          [0, 1, b],
          [0, -1, b],
        ];
      else if (n === 3)
        walls = [
          [0, -1, b],
          [c, s, a * 0.94],
          [-c, s, a * 0.94],
          [0, 1, b * 1.25],
        ];
      else
        walls = [
          [0, 1, b],
          [0, -1, b],
          [c, s, a],
          [-c, s, a],
          [c, -s, a],
          [-c, -s, a],
        ];
    } else if (phone) {
      const a = W * 0.468,
        b = i === 2 ? H * 0.372 : i === 0 ? H * 0.226 : i === 5 ? H * 0.2 : H * 0.285;
      const s = Math.sin(0.5),
        c = Math.cos(0.5);
      if (n === 3) walls = reg(3, W * 0.455, up);
      else if (n === 4)
        walls = [
          [1, 0, a],
          [-1, 0, a],
          [0, 1, b],
          [0, -1, b],
        ];
      else if (n === 5)
        walls = [
          [1, 0, a],
          [-1, 0, a],
          [0, -1, b],
          [s, c, b * 1.05],
          [-s, c, b * 1.05],
        ];
      else if (n === 6)
        walls = [
          [1, 0, a],
          [-1, 0, a],
          [s, c, b * 1.02],
          [-s, c, b * 1.02],
          [s, -c, b * 1.02],
          [-s, -c, b * 1.02],
        ];
      else if (n === 8) {
        const d = (a + b) * 0.7071 - W * 0.07;
        walls = [
          [1, 0, a],
          [-1, 0, a],
          [0, 1, b],
          [0, -1, b],
          ...[
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ].map(([x, y]) => [x * 0.7071, y * 0.7071, d]),
        ];
      } else {
        walls = reg(8, W * 0.46, 0);
        round = W * 0.46;
      }
    } else {
      const h = Math.min(H, W * 0.66);
      if (n === 3) walls = reg(3, h * (i === 1 ? 0.235 : 0.27), up);
      else if (n === 4)
        walls = i
          ? reg(4, h * 0.33, 0)
          : [
              [1, 0, Math.min(W * 0.37, h * 0.6)],
              [-1, 0, Math.min(W * 0.37, h * 0.6)],
              [0, 1, h * 0.35],
              [0, -1, h * 0.35],
            ];
      else if (n === 0) {
        round = h * (i === 5 ? 0.27 : 0.36);
        walls = reg(8, round, 0);
      } else
        walls = reg(n, h * ({ 5: 0.335, 6: 0.39, 8: 0.35 }[n] || 0.35), n % 2 ? up : n === 8 ? TAU / 16 : 0);
    }
    if (aim) {
      const k = phone ? 0.62 : 0.54;
      walls = walls.map(([x, y, d]) => [x, y, d * k]);
      round *= k;
    }
    return { walls, round, tilt: 0 };
  }
  const corners = (w) => {
    let a = 0,
      b = 0,
      A = 0;
    const s = w.map(([x, y, d]) => [Math.atan2(y, x), x, y, d]).sort((p, q) => p[0] - q[0]),
      pts = s.map((p, i) => {
        const q = s[(i + 1) % s.length],
          D = p[1] * q[2] - p[2] * q[1];
        return [(p[3] * q[2] - q[3] * p[2]) / D, (p[1] * q[3] - q[1] * p[3]) / D];
      });
    pts.forEach(([x, y], i) => {
      a = Math.max(a, Math.abs(x));
      b = Math.max(b, Math.abs(y));
      const [u, v] = pts[(i + 1) % pts.length];
      A += (x * v - y * u) / 2;
    });
    return [a, b, Math.abs(A)];
  };

  /* words are solid, and the mirrors can see them */
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: false }),
    tT = tex(4, 4, { ...B8, ...MIP });
  let boxes = [],
    calm = [0, 0, 0, 0],
    tx = [100, 100],
    homes = {},
    seen = -1;
  function readWords(i) {
    seen = i;
    const el = ins[i];
    if (!el) return;
    const box = el.getBoundingClientRect(),
      d = Math.min(1.5, dpr);
    tx = [Math.ceil(Math.min(W, box.width + 80)), Math.ceil(Math.min(H * 1.2, box.height + 80))];
    const cx = box.left + box.width / 2,
      cy = box.top + box.height / 2;
    tx = [
      2 * Math.max(Math.abs(box.left - mx), Math.abs(box.right - mx)) + 20,
      2 * Math.max(Math.abs(box.top - my), Math.abs(box.bottom - my)) + 20,
    ].map(Math.ceil);
    pen.canvas.width = Math.ceil(tx[0] * d);
    pen.canvas.height = Math.ceil(tx[1] * d);
    pen.setTransform(d, 0, 0, d, (tx[0] / 2) * d, (tx[1] / 2) * d);
    boxes = [];
    const lines = [],
      walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      g = document.createRange();
    let n;
    let bb = [1e9, 1e9, -1e9, -1e9];
    while ((n = walk.nextNode())) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest('h1')) continue;
      const cs = getComputedStyle(p);
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      pen.fillStyle = cs.color;
      if ('letterSpacing' in pen)
        pen.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const re = /\S+/g;
      let m;
      while ((m = re.exec(n.data))) {
        g.setStart(n, m.index);
        g.setEnd(n, m.index + m[0].length);
        const c = g.getBoundingClientRect();
        if (!c.width) continue;
        const z = pen.measureText(m[0]),
          as = z.fontBoundingBoxAscent,
          de = z.fontBoundingBoxDescent,
          x = c.left - mx,
          y = c.top - my + (c.height - as - de) / 2 + as;
        pen.fillText(m[0], x, y);
        if (p.tagName === 'A') {
          pen.globalAlpha = 0.7;
          pen.fillRect(x, y + 4, c.width, 1.3);
          pen.globalAlpha = 1;
        }
        const l = lines.at(-1),
          Y = c.top - my;
        if (l && Math.abs(l[1] - Y) < 6 && x - l[2] < 40 && x > l[0]) {
          l[2] = x + c.width;
          l[3] = Math.max(l[3], Y + c.height);
        } else lines.push([x, Y, x + c.width, Y + c.height]);
      }
    }
    for (const b of $('button', el)) {
      const c = b.getBoundingClientRect();
      lines.push([c.left - mx, c.top - my, c.right - mx, c.bottom - my]);
      pen.strokeStyle = '#ffd98a';
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.roundRect(c.left - mx, c.top - my, c.width, c.height, 20);
      pen.stroke();
    }
    for (const [a, b, c, e] of lines) {
      boxes.push([a - 9, b - 1, c + 9, e + 1]);
      bb = [Math.min(bb[0], a), Math.min(bb[1], b), Math.max(bb[2], c), Math.max(bb[3], e)];
    }
    if (lines.length && i !== 2) boxes.push([bb[0] - 9, bb[1] - 2, bb[2] + 9, bb[3] + 9]);
    if (i === 2) {
      const c = $('.maker', el)[0].getBoundingClientRect(),
        e = $('.game', el)[0].getBoundingClientRect();
      boxes.push([bb[0] - 9, c.top - my - 6, bb[2] + 9, e.bottom - my + 6]);
    }
    calm = lines.length
      ? [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, (bb[2] - bb[0]) / 2, (bb[3] - bb[1]) / 2]
      : [0, 0, 0, 0];
    homes = {};
    for (const s of $('[data-home]', el)) {
      const c = s.getBoundingClientRect();
      homes[s.dataset.home] = [c.left - mx + c.width / 2, c.top - my + c.height / 2, c.width, c.height];
    }
    gl.bindTexture(gl.TEXTURE_2D, tT);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const advOf = (s) => [...s].reduce((a, l) => a + GLYPH[l][0], 0) + 0.085 * (s.length - 1);
  function lineUp(str, cx, cy, h, from, tall) {
    let x = cx - (advOf(str) * h) / 2;
    [...str].forEach((l, i) => {
      const w = GLYPH[l][0] * h,
        t = T.find((t) => t.set === 'name' && t.slot === from + i);
      if (t) {
        t.home = { x: x + w / 2, y: cy, a: 0 };
        t.size = h / 1.86;
        t.stretch = tall;
      }
      x += w + 0.085 * h;
    });
  }
  function place(i) {
    // what belongs where at this stop
    const m = mirrors(i),
      [a, b, A] = corners(m.walls);
    U =
      Math.max(phone ? 0.58 : 0.6, Math.sqrt(A) / 700) *
      (i === 0 ? 1 : i === 1 && !phone && !short ? 1.22 : phone ? 0.92 : 0.97);
    for (const t of T) {
      t.home = null;
      t.size = (t.set === 'name' ? 26 : t.base) * U;
      t.stretch = 1;
      t.keep = false;
    }
    if (band) {
      const s = word.join('');
      if (s) lineUp(s, 0, 0, Math.min(b * 1.36, (a * 1.8) / advOf(s)), 0, 1);
      return;
    }
    if (i === secs.length - 1 && nOf(i) === 0) round();
    if (i === 0) {
      const n = nOf(0),
        k = n === 4 ? 1 : 0.74,
        R = m.walls[0][2],
        tall = phone && n !== 3 && n ? 1.72 : 1,
        gap = short ? 7 : phone ? 12 : 16,
        x = n === 3 ? R * 1.12 : a * k,
        h = Math.min(
          (x * 2 - (phone ? 22 : 64)) / advOf('PRANAV'),
          n === 3 ? R * 0.5 : (b * k * 2 - (short ? 92 : phone ? 118 : 138)) / 2 / tall,
        ),
        y0 =
          n === 3 ? -R + 14 : n === 4 ? -b + (short ? 10 : phone ? 16 : 22) : -(h * tall * 2 + gap + 80) / 2;
      lineUp('PRANAV', 0, y0 + (h * tall) / 2, h, 0, tall);
      lineUp('GARG', 0, y0 + h * tall * 1.5 + gap, h, 6, tall);
      root.style.setProperty('--by', (y0 + h * tall * 2 + gap + (phone ? 14 : 16)).toFixed(1) + 'px');
    }
  }
  const round = (s) => {
    const R = M0?.round || mirrors(5).round,
      k = 0.74,
      h = R * (phone ? 0.27 : 0.25);
    for (const [w, from, mid, dir] of [
      ['PRANAV', 0, -TAU / 4, 1],
      ['GARG', 6, TAU / 4, -1],
    ]) {
      const total = advOf(w) * h,
        Q = R * k;
      let a = mid - (dir * total) / 2 / Q;
      [...w].forEach((l, i) => {
        const v = GLYPH[l][0] * h,
          t = T.find((t) => t.set === 'name' && t.slot === from + i),
          c = a + (dir * v) / 2 / Q;
        t.home = { x: Math.cos(c) * Q, y: Math.sin(c) * Q, a: c + (dir > 0 ? TAU / 4 : -TAU / 4) };
        t.size = h / 1.86;
        a += (dir * (v + 0.085 * h)) / Q;
      });
    }
  };
  function settleHomes() {
    if (cur !== 2 || (picked >= 0 && 0)) return;
    const g = homes;
    if (g.mark) {
      const t = T.find((t) => t.pic === 'mark');
      t.home = { x: g.mark[0], y: g.mark[1] };
      t.size = Math.min(g.mark[2], g.mark[3]) / 2;
      t.keep = true;
    }
    if (g.tiles) {
      const w = Math.min(g.tiles[2] / 5, g.tiles[3]);
      for (const t of T)
        if (t.set === 'tile') {
          t.size = w * 0.565;
          t.home = t.slot < 3 || er > 0 ? { x: g.tiles[0] + (t.slot - 2) * w, y: g.tiles[1] } : null;
        }
    }
    if (g.fizz) {
      const t = T.find((t) => t.set === 'fizz');
      t.size = g.fizz[3] / 2;
      t.home = { x: g.fizz[0], y: g.fizz[1] };
    }
  }

  /* the page itself, and the pointer, as things to look at */
  let tP = null;
  const trail = [],
    PW = 1024,
    PH = 1024;
  function printPage() {
    const c = document.createElement('canvas'),
      k = phone ? 1 : 1.5;
    c.width = c.height = PW * k;
    const x = c.getContext('2d');
    x.scale(k, k);
    x.fillStyle = '#f6ecd6';
    x.fillRect(0, 0, PW, PH);
    const lines = $('h1, h2, h3, main p:not(.go), main a, main span, .bio')
      .map((e) => [e.textContent.trim(), /^H/.test(e.tagName) ? 2 : e.tagName === 'A' ? 1 : 0])
      .filter(([s]) => s);
    let y = 0,
      i = 0;
    const cols = ['#b3101e', '#14258f', '#0a6b43', '#12100e', '#c4480a'];
    while (y < PH + 40) {
      const [s, k] = lines[i++ % lines.length],
        z = k === 2 ? 76 : k ? 34 : 24;
      x.font = `${k ? 800 : 500} ${z}px Futura, "Trebuchet MS", sans-serif`;
      x.fillStyle = k === 2 ? cols[i % 5] : k ? '#14258f' : '#12100e';
      y += z * 1.12;
      let X = -((i * 137) % 300);
      const w = x.measureText(s + '   ').width;
      while (X < PW) {
        x.fillText(s, X, y);
        X += w;
      }
      if (i % 4 === 1) {
        x.fillStyle = cols[(i + 2) % 5];
        x.fillRect(0, y + 10, PW, 12);
        y += 18;
      }
    }
    for (const [a, b, s] of [
      [250, 300, 150],
      [780, 760, 180],
      [820, 160, 90],
      [130, 850, 100],
    ]) {
      x.save();
      x.translate(a - s, b - s);
      x.scale(s / 32, s / 32);
      for (const [col, d] of MARK) {
        x.fillStyle = col;
        x.fill(new Path2D(d));
      }
      x.restore();
    }
    tP = tex(4, 4, { ...B8, ...MIP, wrap: gl.REPEAT });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    pageK = k;
  }
  let pageK = 1;
  const pg = [0, 0],
    pgTo = [0, 0];

  /* time */
  let t = 0,
    cur = 0,
    phi = 0,
    was = 0,
    drag = 0,
    dragTo = 0,
    idle = 0,
    om = 0,
    M0 = null,
    open = 0,
    openTo = 0,
    fuse = -1,
    flash = 0,
    crack = 0,
    crackTo = 0,
    updown = 0,
    er = 0,
    mv = 0,
    extra = 0,
    times = 0,
    stirV = null,
    shown = -1,
    lampAt = 0.6,
    ready_ = false,
    hinted = 0;
  const m = { x: -1e4, y: 0, vx: 0, vy: 0, on: 0 },
    after = $('.after')[0],
    hint = $('.hint')[0];
  const symm = () => {
      const n = nOf(cur);
      return n === 0 ? TAU : phone && n !== 3 ? TAU / 2 : cur === 0 && n === 4 ? TAU / 2 : TAU / n;
    },
    spin = (u) => {
      const i = Math.floor(u),
        k = u - i;
      return (
        TAU * (i + smooth(0.24, 0.76, k)) +
        0.22 * (k < 0.24 ? k : k > 0.76 ? k - 1 : mix(0.24, -0.24, (k - 0.24) / 0.52))
      );
    };
  const say = (s) => {
    if (after) {
      after.textContent = s;
      if (hint) hint.hidden = !!s;
      clearTimeout(say.t);
      if (s) say.t = setTimeout(() => say(''), 9000);
    }
  };
  const light = (s = 2.6) => {
    if (fuse <= 0) {
      fuse = s;
      chime(0.4, 900);
    }
  };
  function blow() {
    fuse = -1;
    flash = 1;
    bang();
    er = 16;
    const c = T.filter((t) => t.set === 'bomb' && t.k > 0.5),
      b = c.find((t) => t.home) || c[0] || { x: 0, y: 0 };
    for (const t of T) {
      const dx = t.x - b.x,
        dy = t.y - b.y,
        d = Math.hypot(dx, dy) + 30;
      if (d < 34) continue;
      const v = (90000 / (d + 70)) * U;
      t.vx += (dx / d) * v * (0.7 + r() * 0.6);
      t.vy += (dy / d) * v * (0.7 + r() * 0.6);
      t.w += (r() - 0.5) * 12;
      t.loose = 0.55 + r() * 0.3;
    }
    for (const t of T)
      if (t.set === 'tile' && t.slot > 2) {
        t.x = b.x;
        t.y = b.y;
      }
    const k = times++ % 3;
    if (k === 0) {
      crackTo = 1;
      crack = 1;
      say('The mirrors have cracked. They mend.');
    }
    if (k === 1) {
      updown = 8;
      say('Now down is up.');
    }
    if (k === 2) {
      extra = 9;
      say('It has knocked another mirror in.');
    }
  }
  function turn(d) {
    dragTo += d;
    idle = 0;
  }
  function advance(dt, real = dt) {
    t += dt;
    idle += dt;
    const u = band ? 0 : clamp(scrollY / stopH, 0, secs.length - 1),
      c = Math.round(u),
      k = u - c;
    if (c !== cur || !M0) {
      if (c !== cur && picked >= 0) {
        picked = -1;
        $('[data-n]').forEach((x) => x.setAttribute('aria-pressed', false));
      }
      cur = c;
      er = 0;
      place(c);
      if (!band)
        secs.forEach((s, i) => {
          s.classList.toggle('now', i === c);
          if (i !== c) ins[i].style.opacity = 0;
        });
      if (!band) readWords(c);
      settleHomes();
    }
    const n0 = nOf(cur),
      nn = extra > 0 && n0 ? n0 + 1 : n0;
    M0 =
      extra > 0 && n0
        ? (() => {
            const w = mirrors(cur, n0);
            const [a, b] = corners(w.walls);
            return {
              ...w,
              walls: [
                ...w.walls.slice(0, 7),
                [
                  Math.cos(0.5),
                  Math.sin(0.5),
                  Math.min(a, b) * (1.02 - 0.3 * smooth(9, 8, extra) * smooth(0, 1, extra)),
                ],
              ],
            };
          })()
        : mirrors(cur, n0);
    // turning: scrolling goes once round between two stops, and your hand does the rest
    if (!grabbing.turn) {
      const s = symm();
      const goal = Math.round(dragTo / s) * s;
      dragTo += (goal - dragTo) * Math.min(1, dt * (idle > 0.25 ? 3.2 : 0));
    }
    drag += (dragTo - drag) * Math.min(1, dt * (grabbing.turn ? 22 : 7));
    const ph = (band ? 0 : spin(u)) + drag + (still ? 0 : 0.018 * Math.sin(t * 0.31));
    if (Math.abs(ph - phi) > 2.4 && still) was = ph;
    const w = (ph - phi) / Math.max(dt, 1e-3);
    om += (clamp(w, -7, 7) - om) * (dt > 0 ? Math.min(1, dt * 14) : 0);
    phi = ph;
    if (!still && !pinned && !band && idle > 17 && (cur === 0 || cur === 5) && !grabbing.turn && aim === 0) {
      idle = 0;
      auto = TAU / 2;
    }
    if (auto > 0) {
      const s = Math.min(auto, dt * 1.35);
      auto -= s;
      dragTo += s;
      idle = Math.min(idle, 0.2);
    }
    const dev = Math.abs(phi - 0.018 * Math.sin(t * 0.31) - Math.round(phi / symm()) * symm()),
      vis = band ? 1 : smooth(0.3, 0.235, Math.abs(k)) * smooth(0.3, 0.12, dev) * (1 - open) * (aim ? 0 : 1);
    shown = still ? (1 - open) * (aim ? 0 : 1) : vis;
    if (!band) {
      if (hint && !hinted && (cur || (Math.abs(dragTo) > 1.2 && auto <= 0))) {
        hinted = 1;
        hint.classList.add('gone');
      }
      const v = shown.toFixed(3);
      if (ins[cur].style.opacity !== v) {
        ins[cur].style.opacity = v;
        ins[cur].classList.toggle('off', shown < 0.5);
      }
    }
    open += (openTo - open) * Math.min(1, dt * 3.4);
    flash = Math.max(0, flash - dt * 2.6);
    crack = Math.max(0, crack - dt * 0.13 * (crack > 0.85 ? 0.5 : 1.6));
    updown = Math.max(0, updown - dt);
    extra = Math.max(0, extra - dt);
    if (fuse > 0 && (fuse -= dt) <= 0) blow();
    if (er > 0 && (er -= dt) <= 0) {
      er = 0;
    }
    if (cur === 2) settleHomes();
    lampAt += dt * 0.1 + (m.on ? m.vx * 0.0006 : 0);
    m.on = Math.max(0, m.on - dt * 3);
    const g = m.on > 0 ? fold(m.x, m.y) : null;
    stirV =
      g && !grabbing.turn
        ? { x: g[0], y: g[1], vx: g[2] * m.vx * 14, vy: g[3] * m.vy * 14, r: 92 * U }
        : null;
    m.vx *= Math.exp(-dt * 9);
    m.vy *= Math.exp(-dt * 9);
    if (grabbing.thing) {
      const p = fold(m.x, m.y);
      grabbing.thing.grab = { x: p[0], y: p[1] };
    }
    mv = band || still ? 0 : smooth(0.2, 0.5, Math.abs(k));
    const c0 = Math.cos(phi),
      s0 = Math.sin(phi),
      near = 1 - mv * 0.44,
      walls = M0.walls.map(([x, y, d]) => [x * c0 - y * s0, x * s0 + y * c0, d * near]),
      solid = (shown > 0.3 && !still) || still ? boxes : [];
    const steps = dt > 0.034 ? 2 : 1;
    for (let i = 0; i < steps; i++)
      cap.step(dt / steps, {
        walls,
        round: M0.round * near,
        boxes: solid,
        om,
        pull: mv,
        down: updown > 0 ? -1.6 : 1,
        stir: stirV,
      });
    if (cap.knock > 90 && sound.on) chime(clamp(cap.knock / 700, 0.06, 0.6));
    for (let i = 0; i < 2; i++) pg[i] += (pgTo[i] - pg[i]) * Math.min(1, dt * 5);
    if (aim === 1 && !still) {
      pgTo[0] += dt * 9;
      pgTo[1] += dt * 5;
    }
    if (aim === 2) {
      const p = fold(
        m.x < -999 ? mx + 90 * Math.cos(t * 0.7) : m.x,
        m.x < -999 ? my + 70 * Math.sin(t * 0.9) : m.y,
      );
      arrows(p, dt);
    }
  }
  let auto = 0;
  const grabbing = { turn: false, thing: null };
  function arrows(p, dt) {
    const h = trail[0],
      d = h ? Math.hypot(p[0] - h.x, p[1] - h.y) : 99;
    if (!h || d > 26 * U)
      trail.unshift({ x: p[0], y: p[1], a: h ? Math.atan2(p[1] - h.y, p[0] - h.x) * 0.0 : 0, age: 0 });
    else {
      h.x = p[0];
      h.y = p[1];
    }
    if (trail.length > 44) trail.length = 44;
    for (const a of trail) a.age += dt;
  }
  // the same path the light takes, worked out for one point: where in the end cap is the thing you see there?
  function fold(sx, sy) {
    let x = sx - mx,
      y = sy - my,
      px = 0,
      py = 0;
    const c0 = Math.cos(phi),
      s0 = Math.sin(phi),
      dx0 = x * c0 + y * s0,
      dy0 = -x * s0 + y * c0;
    let dx = dx0,
      dy = dy0,
      left = 1,
      a = 1,
      b = 0,
      c = 0,
      d = 1;
    if (!M0) return [x, y, 1, 1];
    for (let k = 0; k < 15 && open < 0.5; k++) {
      let hit = -1,
        best = left;
      if (M0.round) {
        const A = dx * dx + dy * dy,
          B = px * dx + py * dy,
          C = px * px + py * py - M0.round ** 2,
          u = (-B + Math.sqrt(Math.max(0, B * B - A * C))) / Math.max(A, 1e-9);
        if (u < best) {
          best = u;
          hit = 99;
        }
      } else
        M0.walls.forEach(([nx, ny, w], i) => {
          const dn = dx * nx + dy * ny;
          if (dn > 1e-6) {
            const u = (w - px * nx - py * ny) / dn;
            if (u < best && u > 1e-6) {
              best = u;
              hit = i;
            }
          }
        });
      px += dx * best;
      py += dy * best;
      left -= best;
      if (hit < 0) break;
      const [nx, ny] = hit === 99 ? [px / M0.round, py / M0.round] : M0.walls[hit],
        q = 2 * (dx * nx + dy * ny);
      dx -= q * nx;
      dy -= q * ny;
    }
    if (open >= 0.5) {
      px = dx0;
      py = dy0;
    }
    return [px * c0 - py * s0, px * s0 + py * c0, Math.sign(dx * dx0 || 1), Math.sign(dy * dy0 || 1)];
  }

  /* drawing */
  const HOUR = (() => {
      const h = new Date().getHours() + new Date().getMinutes() / 60,
        d = smooth(5, 9, h) * smooth(20, 16.5, h);
      return pinned || still ? 0.55 : d;
    })(),
    KEY = [1.18, mix(0.84, 1.02, HOUR), mix(0.52, 0.9, HOUR)];
  const common = () => ({
    uC: [uE[0], uE[1], Math.cos(phi), Math.sin(phi)],
    uE,
    uLamp: [lampAt * 1.3 + phi, 0, 0, 0],
    uKey: KEY,
  });
  function thing(o, k, pad = 1.42) {
    // o: a thing. k: pixels to a unit
    const s = o.s * (o.kind === 'baked' && o.stretch > 1 ? o.stretch : 1);
    if (s < 0.6 || (o.kind === 'baked' && !bench.at[o.pic])) return;
    const hot = fuse > 0 && o.set === 'bomb' ? 0.7 + 0.5 * Math.sin(t * 47) : 0,
      lit = (o.layer === 0 && !o.home ? 0.72 : 1) * (o.lit || 1);
    let u;
    const base = {
      ...common(),
      uO: [o.x, o.y, o.s, 0],
      uPad: pad * (o.stretch > 1 ? o.stretch : 1),
      uPx: 1 / (o.s * k),
      uLit: lit,
      uSeed: o.seed || 0,
      uT: t,
    };
    if (o.kind === 'gem') {
      u = use(P.gem);
      f(u, { ...base, uCol: o.col, uIor: 1.72 });
      const g = GEMS[o.gem];
      gl.uniform4fv(u.uP, new Float32Array(g.flat()));
      gl.uniform1i(u.uN, g.length);
      gl.uniform1i(u.uDeep, soft && !pinned && !still ? 3 : 5);
      gl.uniformMatrix3fv(u.uR, false, o.m);
      bind(u, { tBack: half.t });
    } else if (o.kind === 'bead') {
      u = use(P.bead);
      f(u, { ...base, uCol: o.col, uCol2: o.col2, uKind: o.bead });
      gl.uniformMatrix3fv(u.uR, false, o.m);
      bind(u, { tBack: half.t });
    } else {
      u = use(P.baked);
      const lean = o.home || o.pic === 'arrow' ? 0.0 : 0.42,
        z = o.set === 'foil' ? 0.9 : lean;
      f(u, {
        ...base,
        uUV: [...bench.at[o.pic], 1 / SIDE, o.pic === 'mark' ? 2 : 1],
        uTurn: [Math.cos(-o.a), Math.sin(-o.a), Math.sin(o.tx || 0) * z, Math.sin(o.ty || 0) * z],
        uCol: o.col || [1, 1, 1],
        uHot: hot,
        uTall: o.stretch || 1,
      });
      bind(u, { tA, tB, tBack: half.t });
    }
    draw();
  }
  let turnN = 0;
  function render(poster) {
    turnN++;
    const k = cell.w / (2 * uE[0]);
    gl.disable(gl.BLEND);
    let u;
    if (aim !== 1) {
      // the end cap
      gl.bindFramebuffer(gl.FRAMEBUFFER, half.b);
      gl.viewport(0, 0, half.w, half.h);
      u = use(P.down);
      f(u, { uPx: [1 / half.w, 1 / half.h] });
      bind(u, { tI: cell.t });
      draw();
      gl.bindTexture(gl.TEXTURE_2D, half.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cell.b);
      gl.viewport(0, 0, cell.w, cell.h);
      u = use(P.oil);
      f(u, {
        ...common(),
        uOil: [t * 0.012, t * 0.007, phi * 0.9, 0],
        uCalm: calm.map((v, i) => (i > 1 ? v * (shown > 0.5 ? 1 : 0) : v)),
        uT: still ? 3 : t,
        uDpr: k,
      });
      draw();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (aim === 2) {
        const n = trail.length;
        for (let i = n - 1; i >= 0; i--) {
          const a = trail[i];
          if (i)
            thing(
              {
                kind: 'gem',
                gem: [0, 4, 2, 3][i % 4],
                col: jewel(i),
                x: a.x,
                y: a.y,
                s: (30 - i * 0.5) * U,
                m: (() => {
                  const m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
                  rot(m, Math.sin(a.age + i) * 0.5, Math.cos(a.age * 0.8 + i) * 0.5, a.age * 0.7 + i);
                  return m;
                })(),
                seed: i,
              },
              k,
            );
        }
        if (n)
          thing(
            {
              kind: 'baked',
              pic: 'arrow',
              x: trail[0].x + 10 * U,
              y: trail[0].y + 16 * U,
              s: 46 * U,
              a: 0,
              seed: 0,
            },
            k,
          );
      } else {
        const L = T.filter((o) => o.k > 0.03).sort(
          (a, b) =>
            (a.home ? 2 : 0) + (a.grab ? 3 : 0) + a.layer - ((b.home ? 2 : 0) + (b.grab ? 3 : 0) + b.layer) ||
            a.seed - b.seed,
        );
        for (const o of L) thing(o, k);
      }
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, cell.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    // the mirrors
    gl.bindFramebuffer(gl.FRAMEBUFFER, view.b);
    gl.viewport(0, 0, view.w, view.h);
    u = use(P.tube);
    const wl = M0.walls.slice(0, 8),
      away = still ? 1 : 1 - mv * 0.6;
    f(u, {
      uR: [W, H],
      uE,
      uMid: [mx, my],
      uH: 1500,
      uHole: hole,
      uTilt: M0.tilt,
      uCrack: crack,
      uT: t,
      uOpen: Math.max(open, 0),
      uSoft: 1 / dpr,
      uRound: M0.round * away,
      uText: poster ? 0 : shown * (aim ? 0 : 1),
      uPage: aim === 1 ? 1 : 0,
      uPhi: [Math.cos(phi), Math.sin(phi)],
      uPg: pg,
      uHit: [0, 0, 0, Math.log2(k / dpr)],
      uTx: tx,
      uTexK: pageK,
    });
    const F = new Float32Array(32);
    wl.forEach(([x, y, d], i) => F.set([x, y, d * away, 0], i * 4));
    gl.uniform4fv(u.uW, F);
    gl.uniform1i(u.uN, wl.length);
    bind(u, { tC: cell.t, tT, tP: tP || tT });
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, glow.b);
    gl.viewport(0, 0, glow.w, glow.h);
    u = use(P.down);
    f(u, { uPx: [1 / glow.w, 1 / glow.h] });
    bind(u, { tI: view.t });
    draw();
    gl.bindTexture(gl.TEXTURE_2D, glow.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    u = use(P.look);
    f(u, {
      uR: [W, H],
      uMid: [mx, my],
      uT: t,
      uFlash: flash * flash * 2.4,
      uStill: still ? 1 : 0,
      uHole: hole,
      uCalm: calm.map((v, i) => (i > 1 ? v * (shown > 0.5 ? 1 : 0) : v)),
    });
    bind(u, { tI: view.t, tG: glow.t });
    draw();
  }
  let glow = null;
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    short = !band && H < 540 && W > H * 1.2;
    phone = small() && !band && !short;
    const most = Math.sqrt(3.2e6 / (w * h));
    dpr = Math.min(devicePixelRatio, 2, most) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    dpr = canvas.width / W;
    mx = Math.round(W / 2);
    my = Math.round(band ? H * 0.5 : phone ? H * 0.465 : H * 0.485);
    hole = band ? W : short ? W * 0.48 : phone ? H * 0.6 : Math.min(H * 0.76, W * 0.5);
    stopH = secs[0] ? secs[0].offsetHeight : H;
    root.style.setProperty('--mx', mx + 'px');
    root.style.setProperty('--my', my + 'px');
    let a = 0,
      b = 0;
    for (let i = 0; i < Math.max(1, secs.length); i++)
      for (const n of band ? [4] : [3, 4, 5, 6, 8, 0]) {
        if (n !== nOf(i) && n === 3) continue;
        const c = corners(mirrors(i, n).walls);
        a = Math.max(a, c[0]);
        b = Math.max(b, c[1]);
      }
    uE = [Math.ceil(a) + 4, Math.ceil(b) + 4];
    const kc = Math.min(
      dpr * 1.5,
      Math.sqrt((soft && !pinned && !still ? 3e5 : 2.7e6) / (4 * uE[0] * uE[1])),
    );
    for (const s of [cell, view, half, glow]) drop(s);
    const F = { ...MIP };
    cell = target(Math.round(uE[0] * 2 * kc), Math.round(uE[1] * 2 * kc), F);
    half = target(Math.max(8, cell.w >> 1), Math.max(8, cell.h >> 1), F);
    view = target(canvas.width, canvas.height);
    glow = target(Math.max(8, canvas.width >> 2), Math.max(8, canvas.height >> 2), F);
    for (const s of [cell, half]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.b);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    M0 = null;
    if (!band) place(clamp(Math.round(scrollY / stopH), 0, secs.length - 1));
  }

  /* your hands */
  function hands() {
    const ang = (e) => Math.atan2(e.clientY - my, e.clientX - mx);
    let a0 = 0,
      id = -1,
      moved = 0,
      hit = null,
      held = 0;
    if (hint && matchMedia('(pointer: coarse)').matches)
      hint.textContent = 'Swipe to turn it. Hold to catch something.';
    const under = (x, y) => {
      const p = fold(x, y);
      let b = null,
        d = 1e9;
      for (const t of T) {
        if (t.k < 0.5) continue;
        const e = Math.hypot(t.x - p[0], t.y - p[1]) / t.s;
        if (e < 0.95 && e < d) {
          d = e;
          b = t;
        }
      }
      return b;
    };
    addEventListener('pointerdown', (e) => {
      if (
        e.button ||
        e.target.closest('a, button, .tray') ||
        (e.pointerType !== 'touch' && e.target.closest('.in p, .in h2, .in h3, .in li'))
      )
        return;
      idle = 0;
      auto = 0;
      id = e.pointerId;
      moved = 0;
      m.x = e.clientX;
      m.y = e.clientY;
      const t = aim === 0 ? under(e.clientX, e.clientY) : null;
      hit = t;
      clearTimeout(held);
      if (t && e.pointerType !== 'touch') grabbing.thing = t;
      else {
        grabbing.turn = true;
        a0 = ang(e);
        if (t)
          held = setTimeout(() => {
            if (id >= 0 && moved < 9) {
              grabbing.turn = false;
              grabbing.thing = t;
              t.vy -= 120;
              chime(0.4);
            }
          }, 260);
      }
      root.classList.add('hand');
    });
    addEventListener(
      'touchmove',
      (e) => {
        if (grabbing.thing) e.preventDefault();
      },
      { passive: false },
    );
    addEventListener(
      'pointermove',
      (e) => {
        const dx = e.clientX - m.x,
          dy = e.clientY - m.y;
        if (m.x > -999) {
          m.vx = clamp(m.vx + dx * 0.5, -40, 40);
          m.vy = clamp(m.vy + dy * 0.5, -40, 40);
        }
        m.x = e.clientX;
        m.y = e.clientY;
        m.on = 1;
        if (aim === 1) {
          pgTo[0] = (e.clientX - mx) * 1.5;
          pgTo[1] = (e.clientY - my) * 1.5;
        }
        if (e.pointerId === id) {
          moved += Math.abs(dx) + Math.abs(dy);
          if (grabbing.turn) {
            if (e.pointerType === 'touch') dragTo += dx * 0.009;
            else if (Math.hypot(e.clientX - mx, e.clientY - my) < 70) {
              dragTo += dx * 0.008;
              a0 = ang(e);
            } else {
              let d = ang(e) - a0;
              d -= Math.round(d / TAU) * TAU;
              a0 = ang(e);
              dragTo += d;
            }
            idle = 0;
          }
        } else if (!still) canvas.style.cursor = '';
        if (still && (aim || grabbing.thing || grabbing.turn)) redraw();
      },
      { passive: true },
    );
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = -1;
      clearTimeout(held);
      const t = grabbing.thing || (moved < 8 ? hit : null);
      if (t) {
        t.grab = null;
        if (moved < 8) {
          if (t.set === 'bomb') light();
          else {
            t.vy -= 260;
            t.w += 5;
            chime(0.4);
          }
        }
      }
      grabbing.thing = null;
      grabbing.turn = false;
      root.classList.remove('hand');
      if (still) {
        settle(60);
        redraw();
      }
    };
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up);
    addEventListener('selectstart', (e) => {
      if (id >= 0) e.preventDefault();
    });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
      const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (s) {
        e.preventDefault();
        auto = 0;
        dragTo = Math.round(dragTo / symm()) * symm() + s * symm();
        idle = 0;
        if (still) {
          drag = dragTo;
          redraw();
        }
      }
    });
    const b = (s) => $(`[data-do="${s}"]`)[0],
      tray = $('.tray')[0],
      pick = $('.pick')[0];
    b('cap').addEventListener('click', () => {
      const o = tray.hidden;
      tray.hidden = !o;
      openTo = o && aim === 0 ? 1 : 0;
      b('cap').setAttribute('aria-expanded', o);
      b('cap').textContent = o ? 'Put it back' : 'Take the cap off';
      if (o && !pick.children.length) faces(pick);
      root.classList.toggle('capless', o);
      if (still) {
        open = openTo;
        redraw();
      }
    });
    b('keep').addEventListener('click', () => {
      const s = shown;
      shown = 0;
      render(true);
      canvas.toBlob((x) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(x);
        a.download = 'kaleidoscope.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        say('Kept. It is in your downloads.');
      });
      shown = s;
    });
    b('sound').addEventListener('click', (e) => {
      sound.on ? stop() : start();
      e.target.textContent = sound.on ? 'Sound off' : 'Sound on';
      e.target.setAttribute('aria-pressed', sound.on);
      if (sound.on) [1318, 1568, 2093].forEach((v, i) => setTimeout(() => chime(0.6, v), i * 90));
    });
    b('fuse').addEventListener('click', () => {
      if (still) {
        times = 0;
        blow();
        crack = 0;
        flash = 0;
        settle(120);
        redraw();
      } else light();
    });
    for (const a of $('[data-aim]'))
      a.addEventListener('click', () => {
        aim = +a.dataset.aim;
        if (aim === 1 && !tP) printPage();
        trail.length = 0;
        M0 = null;
        openTo = aim === 0 ? 1 : 0;
        $('[data-aim]').forEach((x) => x.setAttribute('aria-pressed', x === a));
        if (still) {
          open = openTo;
          redraw();
        }
      });
    for (const a of $('[data-n]'))
      a.addEventListener('click', () => {
        picked = +a.dataset.n;
        openTo = 0;
        $('[data-n]').forEach((x) => x.setAttribute('aria-pressed', x === a));
        hint?.classList.add('gone');
        M0 = null;
        if (still) {
          open = 0;
          settle(90);
          redraw();
        }
      });
    document.addEventListener('focusin', (e) => {
      const s = e.target.closest?.('.stop');
      if (s) {
        const i = secs.indexOf(s);
        if (Math.abs(scrollY - i * stopH) > stopH * 0.2) scrollTo({ top: i * stopH, behavior: 'instant' });
      }
    });
    for (const a of $('a[href^="#"]'))
      a.addEventListener('click', (e) => {
        const x = document.getElementById(a.hash.slice(1));
        if (!x) return;
        e.preventDefault();
        const i = Math.max(0, secs.indexOf(x));
        scrollTo({
          top: i * stopH,
          behavior: reduced || a.classList.contains('skip') ? 'instant' : 'smooth',
        });
        if (i) x.focus({ preventScroll: true });
      });
  }
  function faces(el) {
    // the buttons in the tray show the things themselves
    const n = 88,
      F = target(n, n),
      out = new Float32Array(n * n * 4),
      E0 = uE,
      p0 = phi;
    uE = [n / 2, n / 2];
    phi = 0;
    for (const [set, label] of KINDS) {
      const o = T.find((t) => t.set === set && (t.kind !== 'baked' || bench.at[t.pic]));
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', true);
      if (o) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, F.b);
        gl.viewport(0, 0, n, n);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        thing(
          {
            ...o,
            x: 0,
            y: 0,
            s: 36,
            a: 0,
            home: 1,
            layer: 1,
            stretch: 1,
            m: [0.9, 0.2, -0.38, -0.1, 0.96, 0.26, 0.42, -0.2, 0.88],
          },
          1,
        );
        gl.disable(gl.BLEND);
        gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, out);
        const c = document.createElement('canvas');
        c.width = c.height = n;
        c.setAttribute('aria-hidden', 'true');
        const x = c.getContext('2d'),
          d = x.createImageData(n, n);
        for (let y = 0; y < n; y++)
          for (let i = 0; i < n; i++) {
            const s = ((n - 1 - y) * n + i) * 4,
              e = (y * n + i) * 4,
              a = Math.max(1e-3, out[s + 3]);
            for (let j = 0; j < 3; j++) {
              const v = Math.max(0, out[s + j] / a) * 1.2;
              d.data[e + j] =
                255 * Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)) ** (1 / 2.2);
            }
            d.data[e + 3] = out[s + 3] * 255;
          }
        x.putImageData(d, 0, 0);
        b.append(c);
      }
      const s = document.createElement('span');
      s.textContent = label;
      b.append(s);
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on);
        for (const t of T)
          if (t.set === set) {
            t.in = on;
            if (on) {
              t.x = (r() - 0.5) * uE[0] * 0.8;
              t.y = -uE[1] * 0.6;
            }
          }
        chime(0.5);
        if (still) {
          settle(80);
          redraw();
        }
      });
      el.append(b);
    }
    uE = E0;
    phi = p0;
    drop(F);
  }

  function settle(n) {
    const keep = still;
    for (let i = 0; i < n; i++) advance(0.04);
  }
  let before = 0,
    slow = 0,
    rq = 0;
  const redraw = () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      const c = clamp(Math.round(scrollY / stopH), 0, secs.length - 1);
      if (c !== cur) {
        advance(0);
        settle(90);
      } else advance(0.02);
      render();
      render();
    });
  };
  function frame(now) {
    const raw = Math.max(0, now - before) / 1000;
    before = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > H + 40)) return;
    advance(Math.min(0.05, raw), raw);
    render();
    if (raw < 1.5) {
      if (raw > 1 / 36) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.5 && scale > 0.5) {
        slow = -2;
        scale = Math.max(0.5, scale * 0.8);
        fit();
      }
    }
  }
  const ready = () => {
    if (!pinned && !Object.values(P).every(done)) return setTimeout(ready, 30);
    try {
      Object.values(P).forEach(use);
    } catch (e) {
      root.classList.remove('js');
      console.info('The kaleidoscope would not start, so the page is showing its words.', e.message);
      return;
    }
    fit();
    if (!W) {
      addEventListener('resize', ready, { once: true });
      return;
    }
    fill();
    for (const t of T) {
      t.x = (r() * 2 - 1) * uE[0] * 0.7;
      t.y = (r() * 2 - 1) * uE[1] * 0.55;
    }
    place(band ? 0 : clamp(Math.round(scrollY / stopH), 0, secs.length - 1));
    for (const t of T) {
      t.s = t.size;
      if (t.home) {
        t.x = t.home.x;
        t.y = t.home.y;
        t.a = t.home.a || 0;
      }
    }
    const bake = (n) => {
        while (n-- > 0 && todo.length) todo.shift()[1](bench);
        send();
        if (!todo.length) ready_ = true;
      },
      go = () => {
        root.classList.add('lit');
        place(band ? 0 : clamp(Math.round(scrollY / stopH), 0, secs.length - 1));
        M0 = null;
        settle(pinned || still ? 100 : 60);
        render();
        root.classList.add('on');
        if (!band) hands();
      };
    bake(pinned || still ? 99 : first.length);
    go();
    const more = () => {
      if (!todo.length) return;
      bake(1);
      setTimeout(more, soft ? 60 : 16);
    };
    setTimeout(more, 60);
    addEventListener('resize', () => {
      const w = canvas.clientWidth;
      if (w !== W || Math.abs(canvas.clientHeight - H) > 130) {
        const k = scrollY / stopH;
        fit();
        if (!band) scrollTo({ top: k * stopH, behavior: 'instant' });
        M0 = null;
        advance(0);
        if (still) settle(80);
        render();
      }
    });
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'on', 'js'));
    document.fonts?.ready.then(() => {
      if (!band) {
        readWords(cur);
        settleHomes();
      }
    });
    window.world = {
      run: (n) => {
        for (let i = 0; i < n; i++) {
          advance(0.05);
          if (i > n - 3) render();
        }
      },
      turn,
      light,
      cap,
      aim: (n) => {
        aim = n;
        M0 = null;
        if (n === 1 && !tP) printPage();
      },
      mouse: (x, y) => {
        m.vx = x - m.x;
        m.vy = y - m.y;
        m.x = x;
        m.y = y;
        m.on = 1;
      },
      mirrors: (n) => {
        picked = n;
        M0 = null;
      },
      get state() {
        return {
          boxes,
          cur,
          phi,
          om,
          shown,
          crack,
          scale,
          n: T.length,
          U,
          cell: [cell.w, cell.h],
          uE,
          picked,
        };
      },
    };
    window.photograph = (u, w = 20) => {
      scrollTo({ top: u * stopH, behavior: 'instant' });
      phi = spin(u) + drag;
      om = 0;
      settle(110);
      phi = spin(u) + drag;
      world.run(Math.max(3, w));
    };
    if (pinned) {
      canvas.style.transition = 'none';
      if (!band) photograph(+q.get('u'), +(q.get('warm') || 10));
      else world.run(8);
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
  ready();
}
