// The player piano: feeds the paper as you scroll, presses a key for every cut that crosses the bar, and listens when you play.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { VERT, ENV, CASE, ACT, KEYS, PAPER, CANDLE, UNDER, STAMP, GLOW, LOOK } from './shaders.js';
import { INSIDE, ABOVE, LENS } from './shots.js';
import { cut, waltz, garland, TISSUE, TRACKS, LOW, TILENOTES } from './roll.js';
import { sound, start, stop, strike, damp, knock, rustle, bang } from './sound.js';

const root = document.documentElement,
  canvas = document.querySelector('.piano'),
  band = canvas.dataset.piano === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  r = rng(7),
  D = 24,
  YK = -9.6,
  ZB = 1.5,
  OFF = 1700;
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
  wide = gl && gl.getExtension('EXT_color_buffer_float'),
  half = gl && (wide || gl.getExtension('EXT_color_buffer_half_float'));
if (half) begin();
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing the paper without the piano.');
}

function begin() {
  const par = gl.getExtension('KHR_parallel_shader_compile');
  gl.getExtension('OES_texture_float_linear');
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, VERT);
  gl.compileShader(vs);
  const make = (f) => {
    const p = gl.createProgram(),
      h = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(h, f);
    gl.compileShader(h);
    gl.attachShader(p, vs);
    gl.attachShader(p, h);
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, h, u: null };
  };
  const done = (x) => !par || gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR),
    use = (x) => {
      if (!x.u) {
        if (!gl.getProgramParameter(x.p, gl.LINK_STATUS))
          throw new Error(
            (gl.getShaderInfoLog(x.h) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(x.p) || '').slice(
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
      return { b, t, w, h };
    },
    drop = (s) => {
      if (s) {
        s.t.forEach((t) => gl.deleteTexture(t));
        gl.deleteFramebuffer(s.b);
      }
    };
  const P = {
    env: make(ENV),
    case: make(CASE),
    act: make(ACT),
    keys: make(KEYS),
    paper: make(PAPER),
    candle: make(CANDLE),
    stamp: make(STAMP),
    under: band ? null : make(UNDER),
    glow: make(GLOW),
    look: make(LOOK),
    ...(band ? {} : { ins: make(INSIDE), top: make(ABOVE), lens: make(LENS) }),
  };
  const lean = wide ? { fmt: gl.R11F_G11F_B10F, src: gl.RGB, type: gl.UNSIGNED_INT_10F_11F_11F_REV } : {},
    NEAR = { min: gl.NEAREST, mag: gl.NEAREST };

  // noise, letters for the tiles, the state of every key
  const tN = (() => {
    const n = 64,
      a = new Uint8Array(n * n),
      g = rng(3);
    for (let i = 0; i < a.length; i++) a[i] = g() * 256;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    return tex(n, n, { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE, wrap: gl.REPEAT, data: a });
  })();
  const tAb = (() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillRect(0, 0, 640, 128);
    x.strokeStyle = '#fff';
    x.lineWidth = 19;
    x.lineCap = x.lineJoin = 'round';
    [...'CATER'].forEach((l, i) => {
      const t = write([l]);
      for (const s of t.strokes) {
        x.beginPath();
        s.forEach(([a, b], j) => x[j ? 'lineTo' : 'moveTo'](i * 128 + 64 + a * 70, 64 + b * -70));
        x.stroke();
      }
    });
    const d = x.getImageData(0, 0, 640, 128).data,
      a = new Uint8Array(640 * 128);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4];
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    return tex(640, 128, { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE, data: a });
  })();
  const K = new Float32Array(128 * 4 * 4),
    tK = tex(128, 4, { fmt: gl.RGBA32F, type: gl.FLOAT, ...NEAR, data: K });
  const tE = tex(512, 256, { min: gl.LINEAR_MIPMAP_LINEAR }),
    envT = target(512, 256, tE);
  const TIS = new Float32Array(
    TISSUE.flatMap((c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.1)),
  );

  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned ? 0.5 : 1,
    phone = false,
    U = 50,
    eye = 0,
    hp = 8,
    yl = -8.8,
    ly = 600,
    l1 = 630,
    PW = 800,
    PL = 0,
    ty = 30,
    by = 600,
    yr = 84,
    bar = 11,
    pit = 9,
    mar = 20,
    ya = -6,
    yp = -1,
    T3 = null,
    T4 = null,
    TZ = null,
    TS = null,
    TF = null,
    pan = 0,
    deep = 0,
    tG = null,
    wax = null,
    tH = null,
    rows = 1,
    long = 1000,
    roll = $('.roll')[0],
    paper = $('.paper')[0],
    C = [],
    fl = [],
    boxes = {},
    spool = [1, 1];
  const px2 = (x, y, z) => {
      const k = (U * D) / (D - z);
      return [W / 2 + x * k, eye - y * k];
    },
    unpx = (sx, sy, z) => [(((sx - W / 2) / U) * (D - z)) / D, (((eye - sy) / U) * (D - z)) / D, z];
  /* where everything stands */
  function layout() {
    phone = W < 700 || W < H * 0.82;
    U = band ? Math.min(W / 24, 46) : phone ? clamp(W / 13, 26, 46) : Math.min(W / 28.8, H / 17.6);
    const front = band ? H + 60 : H - (phone ? 12 : U * 0.5);
    eye = front - ((9.6 * D) / (D - 7.7)) * U;
    yl = YK + (phone ? 1.45 : 0.86);
    ly = eye - yl * U;
    l1 = eye - (yl * U * D) / (D - ZB);
    PW = Math.round(phone ? Math.min(W - 26, 640) : Math.min(W * 0.6, (ly - 40) * 1.52));
    PL = Math.round((W - PW) / 2);
    hp = PW / 2 / U;
    const bandH = phone ? 66 : 0;
    ty = phone ? 26 : U * 0.62;
    by = phone ? ly - bandH - U * 1.0 : ly - U * 0.62;
    bar = phone ? 8 : U * 0.22;
    yr = ty + (phone ? 30 : U * 1.02);
    mar = phone ? 7 : 20;
    pit = (PW - mar * 2) / TRACKS;
    ya = unpx(0, phone ? ly - 40 : ly - U * 3.1, -2.5)[1];
    yp = phone ? 99 : unpx(0, U * 2.7, -5.3)[1];
    const w = W / 2 / U,
      a = hp + 1.18,
      b = w - 0.95,
      stand = phone || band,
      cu = U * (phone ? 0.46 : band ? 0.52 : 0.6),
      cx = phone ? w - 0.72 : (a + b) / 2,
      cy = stand ? ly + 6 - cu * 4.27 : U * 3.9;
    fl = [-1, 1].map((s) => [W / 2 + s * cx * U, cy, cu]);
    C = fl.map(([x, y]) => unpx(x, y - cu * 0.9, phone ? 4 : 4.6));
    boxes.arm = stand || b - a < 1.4 ? 0 : ((cx - a + 0.3) * U) / cu;
    boxes.act = phone
      ? [[0, ly - bandH, W, ly]]
      : b > a
        ? [
            [W / 2 - b * U, 0, W / 2 - a * U, ly],
            [W / 2 + a * U, 0, W / 2 + b * U, ly],
          ]
        : [];
    boxes.paper = [
      phone ? 0 : W / 2 - (hp + 0.3) * U,
      0,
      phone ? W : W / 2 + (hp + 0.3) * U,
      phone ? ly - bandH : ly,
    ];
    boxes.keys = [0, l1, W, H];
    deep = band ? 0 : Math.round(Math.min(H * 0.74, eye + (21.1 * U * D) / (D - 6) - H));
    boom.at = phone ? [W * 0.26, ly - 27, 1.12] : [W / 2 - ((a + b) / 2) * U - U * 0.55, ly - U * 1.55, 1.02];
    const s = root.style;
    for (const [k, v] of Object.entries({
      pl: PL,
      pw: PW,
      wt: yr + bar * 0.74,
      wb: by,
      bt: l1,
      bh: eye - (YK * U * D) / (D - ZB) - l1,
      ky: eye - ((YK + 0.5) * U * D) / (D - ZB),
      lk: ly,
      wh: by - yr - bar * 0.74,
      sy: eye + (10.42 * U * D) / (D - 8.1),
      sh: (2.28 * U * D) / (D - 8.1),
    }))
      s.setProperty('--' + k, v.toFixed(1) + 'px');
  }

  /* the roll */
  let slots = [],
    by_t = [],
    notesN = 0,
    blown = still,
    burnt = [],
    pins = [],
    burnFor = 0;
  const mine = [];
  function punchAll() {
    if (band) {
      const w = canvas.dataset.word;
      long = 900;
      slots = [];
      if (w) slots = cutWord(w);
      else slots = waltz(0, 900, 24, () => false);
    } else {
      const o = paper.getBoundingClientRect(),
        at = (e) => {
          const b = e.getBoundingClientRect();
          return { x: b.left - o.left, y: b.top - o.top + OFF, w: b.width, h: b.height };
        };
      long = o.height;
      slots = $('[data-cut]').flatMap((e) => cut(e.dataset.cut, at(e), mar, pit));
      // E and R are not in the paper yet, only pricked out. The bomb blows them through
      burnt = [];
      pins = [];
      const box5 = $('[data-cut="tiles"]')[0];
      if (!blown && box5) {
        const b = at(box5);
        burnt = slots.filter((s) => s.q > 2).sort((p, q) => p.t - q.t);
        slots = slots.filter((s) => !(s.q > 2));
        const ts = [...new Set(burnt.map((s) => s.t))];
        for (const q of [3, 4]) {
          const w = ts.filter((t) => burnt.some((s) => s.t === t && s.q === q));
          w.forEach((t, i) => {
            const rim = i === 0 || i === w.length - 1;
            if (rim)
              for (let y = b.y + b.h * 0.16; y < b.y + b.h * 0.86; y += pit * 1.7)
                pins.push({ t, a: y, b: y + pit * 0.8 });
            else if (i % 2 === 0)
              for (const y of [b.y, b.y + b.h - pit * 0.8]) pins.push({ t, a: y, b: y + pit * 0.8 });
          });
        }
        for (const s of pins) Object.assign(s, { c: 3, n: s.t + LOW, v: 0.06, pic: 2 });
        slots.push(...pins);
      }
      const ink = $('.paper h2, .paper h3, .paper p, .paper li, .paper [data-cut], .paper button, .paper .lk')
          .map(at)
          .filter((b) => b.w > 2 && b.h > 2),
        busy = (t, a, b) => {
          const x = mar + t * pit;
          return ink.some(
            (k) => a < k.y + k.h + 6 && b > k.y - 6 && x > k.x - pit * 1.6 && x < k.x + k.w + pit * 0.8,
          );
        };
      slots.push(...waltz(OFF - 330, OFF + long + 300, phone ? 21 : 27, busy), ...mine.filter((m) => m.b));
      {
        const flat = ink.map((k) => [k.y - 26, k.y + k.h + 26]).sort((a, b) => a[0] - b[0]);
        let y = OFF - 40;
        const bare = [];
        for (const [a, b] of [...flat, [OFF + long + 60, 0]]) {
          if (a - y > 150) bare.push([y, a]);
          y = Math.max(y, b);
        }
        const inBare = (a, b) => bare.some(([c, d]) => b > c && a < d);
        slots = slots.filter((s) => s.pic || !inBare(s.a, s.b));
        for (const [a, b] of bare) {
          const run = garland(a + 8, b - 8, pit, (t, y0, y1) => false),
            full = new Set(run.map((s) => s.t));
          slots.push(
            ...run,
            ...waltz(a, b, phone ? 21 : 27, (t, y0, y1) =>
              run.some((s) => s.t === t && s.a < y1 && s.b > y0),
            ),
          );
        }
      }
      const t = $(phone ? '.studio .say' : '[data-cut="tiles"]')[0],
        P = $('[data-cut="penguin"]')[0];
      if (t && P) {
        const b = at(t),
          p = at(P),
          L = Math.min(pit * 5, ((phone ? p.y : p.y + p.h * 0.9) - b.y - b.h - 34) / 5.4);
        TILENOTES.forEach((n, i) => {
          const a = b.y + b.h + 20 + (i > 2 ? L * 2.2 : 0);
          slots.push({
            t: n - LOW,
            a,
            b: a + L * (i > 2 ? 3 : 5.2),
            c: i > 2 ? 3 : 2,
            n,
            v: 0.7,
            pic: 0,
            tile: i,
          });
        });
      }
    }
    by_t = Array.from({ length: TRACKS }, () => []);
    for (const s of slots) by_t[s.t]?.push(s);
    by_t.forEach((l) => l.sort((a, b) => a.a - b.a));
    rows = Math.min(4096, Math.ceil((long + OFF + 400) / 4));
    const d = new Float32Array(TRACKS * rows * 4);
    by_t.forEach((l, t) => column(l, t, d, TRACKS));
    if (tH) gl.deleteTexture(tH);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    tH = tex(TRACKS, rows, { fmt: gl.RGBA32F, type: gl.FLOAT, ...NEAR, data: d });
    notesN = slots.length;
  }
  function column(l, t, d, w, x = t) {
    if (!l.length) return;
    let i = 0;
    for (let j = 0; j < rows; j++) {
      const y = j * 4 + 2,
        far = (s) => Math.max(s.a - y, y - s.b, 0);
      while (i < l.length - 1 && far(l[i + 1]) <= far(l[i])) i++;
      const s = l[i],
        o = (j * w + x) * 4;
      d[o] = s.a;
      d[o + 1] = s.b;
      d[o + 2] = s.c;
    }
  }
  function recolumn(t) {
    by_t[t].sort((a, b) => a.a - b.a);
    const d = new Float32Array(rows * 4);
    column(by_t[t], t, d, 1, 0);
    gl.bindTexture(gl.TEXTURE_2D, tH);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, t, 0, 1, rows, gl.RGBA, gl.FLOAT, d);
    fresh.paper = true;
  }
  function cutWord(w) {
    const h = (by - yr) * 0.62,
      y = OFF + (by - yr - h) / 2,
      b = { x: mar + pit * 6, y, w: pit * 76, h };
    return cut('word:' + w, b, mar, pit);
  }

  /* keys, hammers, strings */
  const N = 128,
    held = new Float32Array(N),
    dep = new Float32Array(N),
    ang = new Float32Array(N),
    av = new Float32Array(N),
    vib = new Float32Array(N),
    pun = new Float32Array(TRACKS),
    mineDown = new Map(),
    whites = [0, 2, 4, 5, 7, 9, 11],
    midi = (w) => 60 + 12 * Math.floor(w / 7) + whites[((w % 7) + 7) % 7];
  const fresh = { keys: true, act: true, paper: true, under: true, all: true };
  const range = () => {
    const h = ((W / 2 / U) * (D - 7)) / D;
    return [midi(Math.ceil(-h)), midi(Math.floor(h) - 1)];
  };
  let see = [36, 84];
  const there = () => (view.z >= 3 ? view.at : 0),
    NOTES = { 1: [48, 77] };
  // a hole off the end of the keys you can see plays the same note where you can see it
  const fold = (n) => {
    while (n < see[0]) n += 12;
    while (n > see[1]) n -= 12;
    return clamp(n, 0, 127);
  };
  let wrong = 0,
    wrongFor = 0;
  const bent = (n) =>
    wrong === 1 ? clamp(124 - n, 22, 106) : wrong === 3 ? n + [3, -2, 4, 1, -3][n % 5] : n;
  function hit(n, v, seen = fold(n)) {
    av[seen] = 13 + v * 10;
    vib[seen] = Math.max(vib[seen], 0.35 + v);
    if (ang[seen] > 0.2) ang[seen] = 0.12;
    strike(n, v, wrong === 2 ? { back: true } : wrong === 3 ? { bend: ((n % 3) - 1) * 0.8 } : {});
  }

  let pos = 0,
    last = 0,
    feed = 0,
    auto = false,
    shift = 0,
    pull = 0;
  const tiles = [0, 0, 0, 0, 0],
    on = new Uint8Array(TRACKS),
    who = new Int16Array(TRACKS),
    lit = [1, 1],
    litTo = [1, 1],
    wind = [0, 0],
    blow = [0, 0],
    tape = { s: 'idle', y: 0, end: 0, rest: 0 },
    boom = { fuse: -1, t: 99, at: [0, 0, 1], done: false, hurt: 0, flash: 0, cut: 0, next: 1 };
  const base = () => -(phone ? 10 : U * 0.3),
    end = () => (way ? way.end : Math.max(1, long));
  function read(dt) {
    // what the bar feels
    const y0 = last + OFF,
      y1 = pos + OFF,
      quiet = tape.s === 'back' || tape.s === 'home' || tape.s === 'rec';
    let n = 0;
    if (y1 === y0 && !fresh.first) return;
    fresh.first = false;
    held.fill(0);
    const want = new Uint8Array(TRACKS),
      rush = Math.abs(y1 - y0) > 260;
    for (let t = 0; t < TRACKS; t++) {
      const l = by_t[t];
      if (!l || !l.length) continue;
      let lo = 0,
        hi = l.length - 1;
      while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        l[m].a <= y1 ? (lo = m) : (hi = m - 1);
      }
      const s = l[lo];
      if (quiet) {
        on[t] = 0;
        continue;
      }
      const inside = s.a <= y1 && s.b >= y1;
      const crossed = !inside && !rush && y1 > y0 && s.a > y0 && s.a <= y1;
      if (!inside && !crossed) {
        on[t] = 0;
        continue;
      }
      const k = fold(bent(s.n));
      if (inside) {
        held[k] = 1;
        pun[t] = 1;
      }
      if (!on[t] || who[t] !== lo) {
        if (n++ < 11) {
          hit(bent(s.n), s.v * (s.pic === 2 ? 0.35 : 1), k);
          pun[t] = 1;
        }
        if (s.tile != null) say(s.tile);
      }
      on[t] = inside ? 1 : 0;
      who[t] = lo;
      want[t] = 1;
    }
  }
  const say = (i) => {
    if (i === 0) tiles.fill(0);
    tiles.go = Math.max(tiles.go || 0, i + 1);
    tiles.hold = 9;
  };

  /* the way through. Scrolling feeds the paper, then flies through a hole in it, looks about, and comes back out through another */
  let way = null,
    se = 0;
  const view = { z: 1, at: 0, k: 0, hole: null, pos: 0, pan: 0 },
    ease = (x) => x * x * x * (x * (x * 6 - 15) + 10),
    lerp3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  function plan() {
    const cy = (yr + by) / 2,
      o = paper.getBoundingClientRect(),
      of = (kind) => {
        const b = $(`[data-cut="${kind}"]`)[0].getBoundingClientRect();
        return {
          x: b.left - o.left + b.width / 2,
          y: b.top - o.top + OFF + b.height / 2,
          h: b.height,
          w: b.width,
        };
      },
      posOf = (m) => m.y - OFF + yr - cy,
      hole = (kind, fx, fy) => {
        const m = of(kind),
          X = m.x + fx * Math.min(m.w, m.h),
          Y = m.y + fy * m.h,
          d = (s) => Math.hypot(mar + (s.t + 0.5) * pit - X, (s.a + s.b) / 2 - Y);
        const l = slots.filter((s) => s.k === kind && s.b - s.a > pit * 1.7).sort((a, b) => d(a) - d(b))[0];
        return { x: mar + (l.t + 0.5) * pit, y: (l.a + l.b) / 2 };
      };
    const M = of('mic'),
      Q = of('quill'),
      h = Math.max(520, H),
      a = h * 0.2,
      w = {
        zm: Math.max(W / 2 / (pit * 0.36), H / 2 / (pit * 0.8)) * 1.35,
        z1: phone ? 1.06 : 1.2,
        pM: posOf(M),
        pQ: posOf(Q),
        pH: posOf(of('hand')),
        hM: hole('mic', 0, -0.13),
        hQ: hole('quill', 0.05, -0.02),
        hH: hole('hand', 0.02, 0.12),
        Q,
        a,
      };
    w.s0 = w.pM - base();
    w.s1 = w.s0 + a + h * 0.95;
    w.s2 = w.s1 + h * 1.7;
    w.s3 = w.s2 + h * 0.8;
    w.s4 = w.s3 + h * 0.12;
    w.s5 = w.s4 + h * 0.8;
    w.s6 = w.s5 + h * 1.6;
    w.s7 = w.s6 + h * 0.95;
    w.end = w.s7 + h * 0.3;
    w.stops = [0, 0, 0, mix(w.s1, w.s2, 0.5), mix(w.s5, w.s6, 0.42), w.end, w.end + deep];
    const top = (e) => {
      const b = $(e)[0].getBoundingClientRect();
      return clamp(b.top - o.top - base() - (phone ? 6 : 10), 0, w.s0);
    };
    w.stops[1] = top('.day');
    w.stops[2] = top('.studio');
    way = w;
  }
  function along(s) {
    const w = way,
      r = { z: 1, at: 0, k: 0, hole: w.hM, pos: 0, pan: clamp(s - w.end, 0, deep) },
      part = (a, b) => clamp((s - a) / (b - a)),
      up = Math.log(w.zm),
      lo = Math.log(w.z1);
    if (s <= w.s1) {
      r.pos = s < w.s0 - w.a ? s + base() : s < w.s0 + w.a ? w.pM - (w.s0 + w.a - s) ** 2 / (4 * w.a) : w.pM;
      r.at = 1;
      r.z = Math.exp(up * ease(part(w.s0 + w.a * 0.2, w.s1)));
    } else if (s <= w.s2) {
      r.at = 1;
      r.k = part(w.s1, w.s2);
      r.z = w.zm;
      r.pos = mix(w.pM, w.pQ, smooth(0.04, 0.96, r.k));
      r.hole = r.k < 0.5 ? w.hM : w.hQ;
    } else if (s <= w.s5) {
      r.hole = w.hQ;
      r.pos = w.pQ;
      r.at = s < w.s4 ? 1 : 2;
      r.k = s < w.s4 ? 1 : 0;
      r.z = Math.exp(s < w.s3 ? mix(up, lo, ease(part(w.s2, w.s3))) : mix(lo, up, ease(part(w.s4, w.s5))));
    } else if (s <= w.s6) {
      r.at = 2;
      r.k = part(w.s5, w.s6);
      r.z = w.zm;
      r.pos = r.k < 0.8 ? w.pQ + 200 * r.k : mix(w.pQ + 160, w.pH, smooth(0.8, 1, r.k));
      r.hole = r.k < 0.5 ? w.hQ : w.hH;
    } else {
      r.at = 2;
      r.k = 1;
      r.pos = w.pH;
      r.hole = w.hH;
      r.z = Math.exp(up * (1 - ease(part(w.s6, w.s7))));
    }
    if (r.z < 1.0005) r.z = 1;
    if (r.z > w.zm * 0.999) r.z = w.zm;
    if (still) r.z = r.z > Math.sqrt(w.zm) ? w.zm : 1;
    return r;
  }
  // where the camera is, once it is through
  function inside() {
    const { z, k, hole } = view,
      c = [PL + hole.x, hole.y - OFF - pos + yr],
      n = ease(clamp(Math.log(z) / Math.log(way.zm))),
      m = [mix(c[0], W / 2, n), mix(c[1], H * 0.5, n)],
      hx = (c[0] - W / 2) / U,
      hy = (eye - c[1]) / U,
      dy = hy - 0.4,
      w = still ? 1 : smooth(0.02, 0.3, k) * (1 - smooth(0.78, 0.98, k)),
      go = clamp((k - 0.1) / 0.8),
      px = m_.x,
      py = m_.y;
    const front = [hx - hx / z, 0.4 + (0 - hy) / z, D / z],
      one = phone ? [mix(-3.0, -1.6, go), 3.3, 2.9] : [mix(-6.3, -4.3, go), 2.35, 1.75],
      look = phone
        ? [mix(-0.6, 0.8, go) + px * 0.3, -1.9 + py * 0.3, -3.9]
        : [mix(-1.0, 1.2, go) + px * 0.5, -2.0 + py * 0.3, -3.9],
      C = lerp3(front, one, w),
      T = lerp3([front[0], front[1], -6], look, w),
      foc = mix(U * D, phone ? H * 0.92 : Math.max(W * 0.72, H * 1.02), w);
    return {
      C,
      aim: aimAt(C, T),
      foc,
      mid: [mix(W / 2 + m[0] - c[0], W / 2, w), mix(eye + m[1] - c[1], H * 0.5, w)],
      go: [W / 2 - PL, pos + OFF - yr + eye - U * dy, U, 0],
      focus: mix(C[2] + 3.4, Math.hypot(C[0] + 1.4, C[1], C[2] + 3.3), w),
      m,
      c,
      hy,
    };
  }
  const aimAt = (C, T) => {
      const n = (v) => {
          const l = Math.hypot(...v);
          return v.map((a) => a / l);
        },
        b = n(C.map((v, i) => v - T[i])),
        r = n([b[2], 0, -b[0]]),
        u = [b[1] * r[2] - b[2] * r[1], b[2] * r[0] - b[0] * r[2], b[0] * r[1] - b[1] * r[0]];
      return [...r, ...u, ...b];
    },
    m_ = { x: 0, y: 0 };
  const keysAt = () => ({ n: phone ? 8.8 : 21, y: phone ? H * 0.7 : H * 0.545 });
  function above() {
    const { z, k, hole } = view,
      a = keysAt(),
      kp = W / a.n,
      foc = U * D,
      e = ease(clamp(Math.log(z) / Math.log(way.zm))),
      far = still ? 1 : 1 + (1 - e) * 1.6 + 0.1 * (1 - smooth(0, 0.3, k)),
      d = (foc / kp) * far,
      c = [PL + hole.x, hole.y - OFF - pos + yr],
      m = [mix(c[0], W / 2, e), mix(c[1], H * 0.5, e)],
      C = [m_.x * 0.25 * e, d, (H / 2 - a.y) / kp + m_.y * 0.15 * e],
      roll = still ? 0 : (1 - e) * 0.22 * (k < 0.5 ? 1 : -1),
      cr = Math.cos(roll),
      sr = Math.sin(roll),
      Q = way.Q,
      ys = Q.h / 6.1;
    return {
      C,
      aim: [cr, 0, sr, sr, 0, -cr, 0, 1, 0],
      foc,
      mid: [W / 2, H / 2],
      go: [PW / 2, Q.y + (pos - way.pQ - 84) * 1.1 - 3.0 * ys, PW / (phone ? 8.6 : 13.4), ys],
      focus: d - 0.1,
      m,
      c,
    };
  }

  /* the bomb in the bass, and what it does to the tune */
  const fuse = (s) => {
      if (boom.t < 20 || boom.fuse > 0) return;
      boom.fuse = s;
    },
    SAY = [
      '',
      'Now high is low and low is high.',
      'Now the keys go up and every note comes in backwards.',
      'Now the paper has slipped and the tune has slipped with it.',
    ];
  function off() {
    boom.fuse = -1;
    boom.t = 0;
    boom.flash = 1;
    boom.hurt = 1;
    boom.cut = 0.75;
    bang();
    for (let n = 0; n < N; n++) {
      if (r() < 0.7) {
        av[n] = 10 + r() * 22;
        vib[n] = r();
      }
    }
    litTo[0] = 0;
    relight = 3.2;
    blow[1] = 3;
    wrong = boom.next;
    boom.next = (boom.next % 3) + 1;
    wrongFor = 26;
    const e = $('.after')[0];
    if (e) e.textContent = SAY[wrong];
    tiles.fill(0);
    tiles.go = 0;
    tiles.more = 1.1;
    if (!blown) {
      blown = true;
      burnFor = 0.001;
      for (const t of new Set(pins.map((s) => s.t))) {
        by_t[t] = by_t[t].filter((s) => !pins.includes(s));
        recolumn(t);
      }
    }
  }
  // the two letters burn through from left to right, and each new hole sounds its string
  function burn(dt) {
    burnFor += dt;
    const f = burnt[0]?.t,
      n = burnFor / 0.055,
      now = burnt.filter((s) => s.t - f <= n);
    burnt = burnt.slice(now.length);
    let last = -1;
    for (const s of now) {
      by_t[s.t].push(s);
      pun[s.t] = 1.5;
      if (s.t !== last) {
        if (last >= 0) recolumn(last);
        hit(s.n, 0.18);
        last = s.t;
      }
    }
    if (last >= 0) recolumn(last);
    if (!burnt.length) burnFor = 0;
  }
  let relight = 0;

  /* playing it yourself */
  const CLEAN = -OFF + 90,
    MOST = 1180,
    speed = () => (phone ? 62 : 74);
  function down(n, v = 0.6) {
    if (mineDown.has(n)) return;
    if (view.z > 1.02) {
      mineDown.set(n, { ghost: true });
      hit(n, v, fold(n));
      knock(1900, 0.08, 0.02);
      return;
    }
    if (auto) play(false);
    if (tape.s !== 'rec') {
      for (const o of mine) by_t[o.t] = by_t[o.t].filter((k) => !k.me);
      const old = new Set(mine.map((o) => o.t));
      mine.length = 0;
      old.forEach(recolumn);
      tape.s = 'rec';
      tape.y = CLEAN;
      tape.at = CLEAN;
      knock(240, 0.3, 0.12);
    }
    tape.rest = 0;
    const k = clamp(n - LOW, 0, TRACKS - 1),
      s = { t: k, a: tape.y + OFF, b: tape.y + OFF + pit * 0.8, c: 0, n, v, pic: 0, me: true };
    if (mine.length < 400) {
      mine.push(s);
      by_t[k].push(s);
      recolumn(k);
    }
    mineDown.set(n, s);
    pun[k] = 1.6;
    hit(n, v, fold(n));
    knock(1900, 0.08, 0.02);
  }
  function up(n) {
    const s = mineDown.get(n);
    if (!s) return;
    mineDown.delete(n);
    if (s.ghost) {
      fresh.first = true;
      damp(n);
      return;
    }
    s.b = Math.max(s.a + pit * 0.8, tape.y + OFF);
    recolumn(s.t);
    damp(n);
  }

  function play(b) {
    auto = b;
    const e = $('[data-do="play"]')[0];
    if (e) {
      e.textContent = b ? 'Stop the roll' : 'Play the roll';
      e.setAttribute('aria-pressed', b);
    }
    feed = scrollY;
    if (b && scrollY > end() - 4) {
      scrollTo({ top: 0, behavior: 'instant' });
      feed = 0;
    }
  }

  // the treadles go up and down while the paper is moving, or under your own foot
  const ped = [0.06, 0.06];
  let foot = 0,
    step = 0,
    stepV = 0;
  function pedal(dt) {
    if (band) return;
    const go = auto ? 1 : pan > 4 ? 0.7 : clamp(Math.abs(pos - last) / Math.max(dt, 0.001) / 200);
    stepV += ((go || foot > 0 ? 1 : 0) - stepV) * Math.min(1, dt * 3);
    foot -= dt;
    step += dt * 4.4 * stepV;
    const a = 0.06 + 0.17 * stepV * Math.sin(step),
      b = 0.06 - 0.17 * stepV * Math.sin(step);
    if (Math.abs(a - ped[0]) > 0.001) {
      ped[0] = a;
      ped[1] = b;
      fresh.under = true;
    }
  }
  let t = 0,
    sec = 0;
  const m = { x: -999, y: -999, vx: 0, on: 0 };
  function advance(dt, jump) {
    t += dt;
    if (auto) {
      feed += speed() * dt * (view.z > 1.02 && view.z < way.zm ? 3.4 : 1) * (1 + 0.05 * Math.sin(t * 1.4));
      if (Math.abs(feed - scrollY) > 60) feed = scrollY;
      scrollTo({ top: feed, behavior: 'instant' });
      if (feed >= end()) play(false);
    }
    last = pos;
    let want = pos;
    if (way) {
      se = still || jump ? scrollY : se + (scrollY - se) * Math.min(1, dt * (auto ? 60 : 11));
      if (Math.abs(se - scrollY) < 0.05) se = scrollY;
      Object.assign(view, along(se));
      want = view.pos;
      see =
        there() === 1
          ? NOTES[1]
          : there() === 2
            ? [midi(Math.ceil(-keysAt().n / 2)), midi(Math.floor(keysAt().n / 2) - 1)]
            : range();
      away();
    }
    if (deep && way) {
      const p = view.pan;
      if (Math.abs(p - pan) > 0.1) {
        pan = p;
        root.style.setProperty('--pan', -p.toFixed(1) + 'px');
      }
    }
    if (tape.s === 'rec') {
      tape.y += speed() * dt;
      tape.rest += mineDown.size ? 0 : dt;
      for (const [, s] of mineDown) {
        if (s.ghost) continue;
        s.b = Math.max(s.b, tape.y + OFF);
        if (t - (s.up || 0) > 0.07) {
          s.up = t;
          recolumn(s.t);
        }
      }
      if (tape.rest > 1.4 || tape.y > CLEAN + MOST) {
        for (const n of [...mineDown.keys()]) up(n);
        tape.end = tape.y - tape.rest * speed() + 40;
        tape.s = 'back';
        tape.y = CLEAN - 40;
        knock(300, 0.3, 0.1);
      }
    } else if (tape.s === 'back') {
      if (Math.abs(pos - tape.y) < 3) {
        tape.s = 'again';
        knock(300, 0.3, 0.1);
      }
    } else if (tape.s === 'again') {
      tape.y += speed() * dt;
      if (tape.y > tape.end) tape.s = 'home';
    } else if (tape.s === 'home' && Math.abs(pos - want) < 2) tape.s = 'idle';
    const goal = tape.s === 'idle' || tape.s === 'home' ? want : tape.y,
      gap = goal - pos;
    pos = still
      ? want
      : jump
        ? goal
        : pos +
          clamp(
            gap * Math.min(1, dt * (tape.s === 'idle' ? 60 : Math.abs(gap) < 12 ? 40 : 9)),
            -9000 * dt,
            9000 * dt,
          );
    if (Math.abs(goal - pos) < 0.02) pos = goal;
    tape.far = Math.abs(goal - pos) > 40;
    read(dt);
    pedal(dt);
    rustle(clamp(Math.abs(pos - last) / Math.max(dt, 0.001) / 9000, 0, 0.1));
    pull = mix(pull, clamp((pos - last) / 40, -1, 1), Math.min(1, dt * 8));
    for (const [n] of mineDown) held[fold(n)] = 1;
    for (let n = 0; n < N; n++) {
      const w = held[n],
        d0 = dep[n],
        sgn = wrong === 2 ? -0.75 : 1;
      dep[n] += (w * sgn - dep[n]) * Math.min(1, dt * (w ? 38 : 17));
      if (Math.abs(dep[n]) < 0.002) dep[n] = 0;
      if (dep[n] !== d0) fresh.keys = true;
      if (d0 > 0.5 && w === 0 && dep[n] <= 0.5) damp(n);
      const a0 = ang[n];
      av[n] += ((w ? 0.15 : 0) - ang[n]) * 420 * dt - av[n] * 16 * dt;
      ang[n] += av[n] * dt;
      if (ang[n] > 0.46) {
        ang[n] = 0.46;
        av[n] = -av[n] * 0.45;
      }
      if (ang[n] < 0) {
        ang[n] = 0;
        av[n] *= -0.2;
      }
      if (Math.abs(ang[n] - a0) > 0.0015) fresh.act = true;
      if (vib[n]) {
        vib[n] *= Math.exp(-dt * (w ? 0.9 : 3.4));
        if (vib[n] < 0.03) vib[n] = 0;
        fresh.act = true;
      }
    }
    for (let i = 0; i < TRACKS; i++)
      if (pun[i]) {
        pun[i] = Math.max(0, pun[i] - dt * 7);
        fresh.paper = true;
      }
    // tiles on the keys: C, A, T first. E and R come a beat later
    if (burnFor) burn(dt);
    if (tiles.more > 0) {
      const o = tiles.more;
      tiles.more -= dt;
      if (o > 0.8 && tiles.more <= 0.8) {
        tiles.go = 3;
        tiles.hold = 9;
      }
      if (tiles.more <= 0) tiles.go = 5;
    }
    tiles.hold = Math.max(0, (tiles.hold || 0) - dt);
    if (tiles.hold <= 0) tiles.go = 0;
    for (let i = 0; i < 5; i++) {
      const o = tiles[i];
      tiles[i] = clamp(o + (i < (tiles.go || 0) ? dt * 2.6 : -dt * 3.5));
      if (o < 1 && tiles[i] >= 1) knock(1300, 0.25, 0.05);
      if (o !== tiles[i]) fresh.keys = true;
    }
    // the bomb
    if (!still && !band) {
      if (boom.fuse > 0) {
        boom.fuse -= dt;
        fresh.act = true;
        if (boom.fuse <= 0) off();
      }
      boom.t += dt;
      boom.flash = Math.max(0, boom.flash - dt * 3.4);
      boom.hurt = Math.max(0, boom.hurt - dt * 1.6);
      if (boom.t > 9 && boom.cut > 0) {
        boom.cut = Math.max(0, boom.cut - dt * 0.075);
        fresh.act = true;
      }
      if (wrong && (wrongFor -= dt) < 0) {
        wrong = 0;
        const e = $('.after')[0];
        if (e) e.textContent = 'It has put itself right.';
      }
      const k = boxes.mark;
      if (k && !boom.done && pos > k[0] && pos < k[1]) {
        boom.done = true;
        fuse(3.4);
      }
    }
    const sk = wrong === 3 ? pit * 2.4 + Math.sin(t * 1.3) * pit * 1.2 : 0;
    shift += (sk - shift) * Math.min(1, dt * 5);
    if (Math.abs(shift) > 0.05) fresh.paper = true;
    // flames
    if (relight > 0 && (relight -= dt) <= 0) litTo[0] = 1;
    for (let i = 0; i < 2; i++) {
      lit[i] += (litTo[i] - lit[i]) * Math.min(1, dt * (litTo[i] ? 3 : 14));
      const dx = m.x - fl[i][0],
        dy = m.y - fl[i][1] + 20,
        near = Math.exp(-(dx * dx + dy * dy) / 9000) * m.on;
      blow[i] += (-wind[i] * 60 - blow[i] * 5 + m.vx * near * 1.5) * dt;
      wind[i] += blow[i] * dt;
      wind[i] = clamp(wind[i], -1.4, 1.4);
    }
    m.vx *= Math.exp(-dt * 6);
    m.on = Math.max(0, m.on - dt);
    if (Math.abs(pos - last) > 0.01) fresh.paper = true;
    if (!band)
      paper.style.transform = `translate3d(${shift.toFixed(2)}px,${(yr - roll.offsetTop - pos).toFixed(2)}px,0)`;
    m_.x += (m_.tx - m_.x) * Math.min(1, dt * 3);
    m_.y += (m_.ty - m_.y) * Math.min(1, dt * 3);
  }
  m_.tx = m_.ty = 0;
  // the words that belong to each place, and where the gold menu goes meanwhile
  const shotsEl = { in: $('.talks')[0], up: $('.writing')[0] };
  let was = '';
  function away() {
    const { z, at, k } = view,
      full = z >= way.zm,
      on = (k) => (still ? +full : full ? smooth(0.1, 0.24, k) * (1 - smooth(0.8, 0.92, k)) : 0),
      a = at === 1 ? on(k) : 0,
      b = at === 2 ? on(k) : 0;
    const now = [z.toFixed(4), a.toFixed(3), b.toFixed(3), pos.toFixed(1)].join();
    if (now === was) return;
    was = now;
    for (const [e, v] of [
      [shotsEl.in, a],
      [shotsEl.up, b],
    ]) {
      e.style.opacity = v.toFixed(3);
      e.classList.toggle('here', v > 0.5);
    }
    root.classList.toggle('near', z > 1.02);
    root.classList.toggle('through', z > 9);
    root.classList.toggle('over', at === 2 && full);
    if (z > 1 && z < 9) {
      const s = at === 1 ? inside() : above(),
        x = s.c[0],
        y = s.c[1];
      roll.style.transformOrigin = '0 0';
      roll.style.transform = `translate(${(s.m[0] - x * z + roll.offsetLeft * (z - 1)).toFixed(2)}px,${(s.m[1] - y * z + roll.offsetTop * (z - 1)).toFixed(2)}px) scale(${z.toFixed(4)})`;
      roll.style.opacity = (1 - smooth(2, 7, z)).toFixed(3);
    } else {
      roll.style.transform = roll.style.opacity = '';
    }
  }

  /* drawing */
  const cam = () => ({
      uR: [W, H],
      uDpr: dpr,
      uU: U,
      uEye: eye,
      uPh: phone ? 1 : 0,
      uT: t,
      uYl: yl,
      uHp: hp,
      uC0: C[0],
      uC1: C[1],
    }),
    box = ([a, b, c, d]) => [clamp(a / W), clamp(1 - d / H), clamp(c / W), clamp(1 - b / H)];
  function keysUp() {
    for (let w = -40; w < 40; w++) {
      K[(w + 40) * 4] = dep[clamp(midi(w), 0, 127)];
      K[(128 + w + 40) * 4] = dep[clamp(midi(w) - 1, 0, 127)];
    }
    for (let n = 0; n < N; n++) {
      const o = (256 + n) * 4;
      K[o] = ang[n];
      K[o + 2] = vib[n];
      K[o + 3] = held[n];
    }
    for (let i = 0; i < TRACKS; i++) K[(384 + i) * 4] = Math.min(1.5, pun[i]);
    gl.bindTexture(gl.TEXTURE_2D, tK);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 4, gl.RGBA, gl.FLOAT, K);
  }
  // what is on the other side of the hole, and the hole itself drawn from near by
  let shot = null,
    seen = -9;
  const tz = () => (TZ ? { tX: TZ.t[0], tY: TZ.t[1], tZ: TZ.t[2], tI: TF.t[0] } : {});
  let lazyQ = 1;
  function through(gone, lazy) {
    let u;
    const cw = canvas.width,
      ch = canvas.height;
    lazyQ = lazy ? 0.7 : 1;
    if (!TZ) {
      TZ = target(cw, ch, ...[0, 1, 2].map(() => tex(cw, ch)));
      const w = Math.round(cw * lazyQ),
        h = Math.round(ch * lazyQ);
      TS = target(w, h, tex(w, h));
      TF = target(w, h, tex(w, h));
      seen = -9;
    }
    gl.disable(gl.BLEND);
    const at = view.at === 2;
    shot = at ? above() : inside();
    if (view.z > 1.25 && !(lazy && turn - seen < 2)) {
      seen = turn;
      const free = {
        uR: [W, H],
        uDpr: TS.w / W,
        uU: U,
        uEye: eye,
        uPh: phone ? 1 : 0,
        uT: t,
        uYl: yl,
        uHp: hp,
        uC0: C[0],
        uC1: C[1],
        uBox: FULL,
        uCam: shot.C,
        uFoc: shot.foc,
        uMid: shot.mid,
        uGo: shot.go,
        uPitch: pit,
        uMar: mar,
        uRows: rows,
      };
      gl.bindFramebuffer(gl.FRAMEBUFFER, TS.b);
      gl.viewport(0, 0, TS.w, TS.h);
      u = use(at ? P.top : P.ins);
      f(u, {
        ...free,
        uSteps: at ? 0 : lazy ? 9 : 22,
        uOf: -2,
        uLamp: 1,
        uCut: boom.cut,
        uBomb: [0, 0, 0, 0],
      });
      if (at) {
        const k = keysAt(),
          kp = W / k.n,
          x = k.n / 2 - (phone ? -0.45 : 1.75),
          z = phone ? -1.1 : -1.75,
          w = (i) =>
            still
              ? 1
              : 1 +
                0.05 * Math.sin(t * 9.1 + i * 2) +
                0.035 * Math.sin(t * 17.3 + i) +
                0.03 * Math.sin(t * 5.3 + i * 4);
        f(u, {
          uA0: [-x, 0, z],
          uA1: [x, 0, z],
          uLit: [w(0) * lit[0], w(1) * lit[1]],
          uLid: phone ? k.n / 2 - 0.22 : k.n / 2 - 2.95,
        });
        gl.uniform1fv(u.uTile, [0, 0, 0, 0, 0]);
      }
      gl.uniformMatrix3fv(u.uAim, false, shot.aim);
      gl.uniform3fv(u.uTis, TIS);
      bind(u, { tE, tN, tH, tK, tAb });
      draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, TF.b);
      u = use(P.lens);
      f(u, {
        uR: [W, H],
        uDpr: TF.w / W,
        uBox: FULL,
        uFocus: shot.focus,
        uAp: at ? H * 0.55 : H * 0.085,
        uMost: H * (at ? 0.006 : 0.016),
      });
      bind(u, { tC: TS.t[0] });
      draw();
    }
    if (!gone) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, TZ.b);
      gl.viewport(0, 0, cw, ch);
      u = use(P.paper);
      paperIs(u);
      f(u, {
        uBox: FULL,
        uZz: view.z,
        uZc: [...shot.c, ...shot.m],
        uSoft: 0.55 + 9 * smooth(6, way.zm * 0.6, view.z) * dpr,
      });
      draw();
      fresh.paper = true;
    }
  }
  function paperIs(u) {
    const k = clamp(pos / Math.max(1, way ? way.pH : 900)),
      R0 = U * 0.62,
      R1 = U * (phone ? 0.95 : 1.25),
      rt = Math.sqrt(mix(R0 * R0, R1 * R1, k)),
      rb = Math.sqrt(mix(R1 * R1, R0 * R0, k));
    f(u, {
      ...cam(),
      uZz: 1,
      uSoft: 0.55,
      uEnd: boxes.paper[3],
      uP: [PL, PW, yr, pos + OFF],
      uRoll: [ty, rt, by, rb],
      uSp: [mar, bar, ty + (by - ty) * (phone ? 0.42 : 0.52), (by - ty) * (phone ? 0.8 : 0.7)],
      uPit: pit,
      uRows: rows,
      uSkew: shift,
      uPull: pull,
    });
    gl.uniform3fv(u.uTis, TIS);
    bind(u, { tE, tN, tH, tK });
  }
  let turn = 0;
  const aa = () => ((soft && !pinned && !still) || dpr > 1.6 ? 1 : 2);
  function render() {
    let u;
    keysUp();
    turn++;
    const lazy = soft && !pinned && !still,
      thr = !band && way && view.z > 1,
      gone = thr && view.z >= way.zm;
    if (thr) through(gone, lazy);
    if (!gone) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, T3.b);
      gl.viewport(0, 0, T3.w, T3.h);
      gl.disable(gl.BLEND);
      let over = false;
      if (fresh.all) {
        u = use(P.case);
        f(u, { ...cam(), uBox: FULL });
        bind(u, { tE, tN });
        draw();
      }
      if (fresh.all || (fresh.act && (!lazy || turn % 3 === 0))) {
        u = use(P.act);
        f(u, {
          ...cam(),
          uYa: ya,
          uYp: yp,
          uOf: phone ? 0 : 9,
          uCut: boom.cut,
          uBomb:
            still || boom.t > 16 || boom.fuse > 0
              ? [...unpx(boom.at[0], boom.at[1], -1.2), boom.at[2] * 0.62]
              : [0, 0, 0, 0],
        });
        bind(u, { tE, tN, tK });
        if (!band)
          for (const b of boxes.act) {
            f(u, { uBox: box(b) });
            draw();
          }
        fresh.act = false;
        over = true;
      }
      if (fresh.all || fresh.paper) {
        u = use(P.paper);
        paperIs(u);
        f(u, { uBox: box(boxes.paper) });
        draw();
        fresh.paper = false;
        over = true;
      }
      if (fresh.all || (fresh.keys && (!lazy || turn % 2 === 0))) {
        u = use(P.keys);
        f(u, { ...cam(), uBox: box(boxes.keys) });
        gl.uniform1fv(
          u.uTile,
          still
            ? [1, 1, 1, 1, 1].map(
                (v) => v * (boxes.tile && pos > boxes.tile[0] && pos < boxes.tile[1] ? 1 : 0),
              )
            : tiles.slice(0, 5),
        );
        gl.uniform1i(u.uAA, aa());
        bind(u, { tE, tN, tK, tAb });
        draw();
        fresh.keys = false;
      }
      if (over) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        u = use(P.stamp);
        fl.forEach((c, i) => {
          f(u, { uBox: box(wax.box[i]) });
          bind(u, { tA: wax.t[0], tL: wax.t[1], tR: wax.t[2] });
          draw();
        });
        gl.disable(gl.BLEND);
      }
      if (deep && fresh.under && (pan > 0 || pinned) && (!lazy || turn % 2 === 0)) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, T4.b);
        gl.viewport(0, 0, T4.w, T4.h);
        u = use(P.under);
        f(u, { ...cam(), uBox: FULL, uPed: ped, uP2: deep, uStep: step * 0.5 });
        bind(u, { tE, tN });
        draw();
        fresh.under = false;
      }
      fresh.all = false;
    }
    const wob = (i) =>
        lit[i] *
        (still
          ? 1
          : 1 +
            0.05 * Math.sin(t * 9.1 + i * 2) +
            0.035 * Math.sin(t * 17.3 + i) +
            0.03 * Math.sin(t * 5.3 + i * 4) -
            Math.abs(wind[i]) * 0.25),
      sp = boom.fuse > 0 ? 1 - clamp(boom.fuse / 3.4) : 0,
      [bx, byy, bs] = boom.at,
      S = U * bs * 0.62 * 0.93,
      spark =
        still || band
          ? [0, 0, 1, 0]
          : [
              bx + mix(0.86, 0.5, sp) * S,
              byy - mix(1.36, 1.05, sp) * S,
              U * (phone ? 0.2 : 0.26),
              boom.fuse > 0 ? 1 + 0.3 * Math.sin(t * 40) : 0,
            ];
    const all = {
        ...cam(),
        uBox: FULL,
        uF0: [...fl[0], still ? 0.1 : wind[0]],
        uF1: [...fl[1], still ? -0.08 : wind[1]],
        uLit: [wob(0), wob(1)],
        uAmb: 1,
        uFlash: boom.flash * boom.flash * 1.4,
        uHurt: boom.hurt * boom.hurt,
        uBoom: still ? 0 : boom.t,
        uBo: [bx, byy, U * (phone ? 1.2 : 2), 0],
        uSpark: spark,
        uWind: [0, 0],
        uStill: still ? 1 : 0,
        uPan: pan,
        uP2: deep,
        uZz: thr ? view.z : 1,
        uZm: way ? way.zm : 1e9,
        uZc: thr ? [...shot.c, ...shot.m] : [0, 0, 0, 0],
      },
      tx = deep ? { tU: T4.t[0], tV: T4.t[1], tW: T4.t[2] } : { tU: T3.t[0], tV: T3.t[1], tW: T3.t[2] };
    gl.bindFramebuffer(gl.FRAMEBUFFER, tG.b);
    gl.viewport(0, 0, tG.w, tG.h);
    u = use(P.glow);
    f(u, all);
    bind(u, { tA: T3.t[0], tL: T3.t[1], tR: T3.t[2], tN, tE, ...tx, ...tz() });
    draw();
    gl.bindTexture(gl.TEXTURE_2D, tG.t[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    u = use(P.look);
    f(u, all);
    bind(u, { tA: T3.t[0], tL: T3.t[1], tR: T3.t[2], tG: tG.t[0], tN, tE, ...tx, ...tz() });
    draw();
  }
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    const most = Math.sqrt(3.4e6 / (w * h));
    dpr = Math.min(devicePixelRatio, 2, most) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    dpr = canvas.width / W;
    layout();
    see = range();
    drop(T3);
    drop(T4);
    drop(tG);
    drop(TZ);
    drop(TS);
    drop(TF);
    T4 = TZ = TS = TF = null;
    if (deep) {
      const h4 = Math.round(deep * dpr);
      T4 = target(canvas.width, h4, ...[0, 1, 2].map(() => tex(canvas.width, h4, lean)));
    }
    T3 = target(canvas.width, canvas.height, ...[0, 1, 2].map(() => tex(canvas.width, canvas.height, lean)));
    const gw = Math.ceil(((canvas.width / 3 / dpr) * Math.min(1.5, dpr)) / 1),
      gh = Math.ceil((gw * H) / W);
    tG = target(gw, gh, tex(gw, gh, { min: gl.LINEAR_MIPMAP_LINEAR }));
    // the candles never change, so they are made once
    if (wax) drop(wax);
    const cu = fl[0][2],
      bw = [Math.max(1.3, boxes.arm + 0.9) * cu, 6.3 * cu],
      ww = Math.ceil(canvas.width),
      hh = Math.ceil(canvas.height);
    wax = target(ww, hh, ...[0, 1, 2].map(() => tex(ww, hh)));
    wax.box = [];
    gl.viewport(0, 0, ww, hh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const u = use(P.candle);
    f(u, cam());
    bind(u, { tE, tN });
    fl.forEach(([x, y, k], i) => {
      const s = i ? 1 : -1,
        b = [x - (i ? bw[0] : 1.3 * k), y - k, x + (i ? 1.3 * k : bw[0]), y + bw[1]];
      wax.box[i] = b;
      f(u, { uBox: box(b), uSc: [x, y, k, boxes.arm * s], uSide: s });
      draw();
    });
    if (!band) {
      document.body.style.height = 'auto';
      roll.style.transform = roll.style.opacity = was = '';
      punchAll();
      plan();
      document.body.style.height = Math.ceil(end() + H + deep) + 'px';
      const rel = (s) => {
        const e = $(s)[0];
        if (!e) return null;
        const a = e.getBoundingClientRect(),
          o = paper.getBoundingClientRect();
        return [a.top - o.top, a.bottom - o.top];
      };
      boxes.mark = rel('[data-cut="mark"]');
      boxes.tile = rel('[data-cut="tiles"]');
      if (boxes.tile) boxes.tile[1] += 300;
      if (boxes.mark) {
        boxes.mark[0] += (boxes.mark[1] - boxes.mark[0]) * 0.15;
      }
    } else punchAll();
    for (const k in fresh) fresh[k] = true;
  }

  function hands() {
    const keyAt = (sx, sy) => {
        if (view.z > 1.02) {
          if (there() !== 2) return null;
          const a = keysAt(),
            kp = W / a.n,
            X = (sx - W / 2) / kp,
            z = (sy - a.y) / kp;
          if (z < 0 || z > 6.3) return null;
          const b = Math.floor(X + 0.5),
            k = ((b % 7) + 7) % 7;
          return z < 3.9 && k !== 0 && k !== 3 && Math.abs(X - b) < 0.3 ? midi(b) - 1 : midi(Math.floor(X));
        }
        sy += pan;
        const y = (eye - sy) / U,
          x = (sx - W / 2) / U,
          s = YK / y,
          z = D * (1 - s) - ZB;
        if (z < -0.6 || z > 6.6) return null;
        const X = x * s,
          s2 = (YK + 0.5) / y,
          X2 = x * s2,
          z2 = D * (1 - s2) - ZB,
          b = Math.floor(X2 + 0.5),
          k = ((b % 7) + 7) % 7;
        if (z2 < 3.9 && k !== 0 && k !== 3 && Math.abs(X2 - b) < 0.3) return midi(b) - 1;
        return midi(Math.floor(X));
      },
      keys = $('.keys')[0],
      who = new Map();
    keys.addEventListener('pointerdown', (e) => {
      const n = keyAt(e.clientX, e.clientY);
      if (n == null) return;
      who.set(e.pointerId, n);
      down(n, 0.5 + 0.35 * clamp((e.clientY - l1) / (H - l1)));
      if (still) redraw();
    });
    addEventListener(
      'pointermove',
      (e) => {
        m.vx = clamp(m.vx + e.movementX * 0.05, -5, 5);
        m.x = e.clientX;
        m.y = e.clientY;
        m.on = 1;
        if (e.pointerType !== 'touch') {
          m_.tx = (e.clientX / W) * 2 - 1;
          m_.ty = 1 - (e.clientY / H) * 2;
        }
        if (!who.has(e.pointerId)) {
          canvas.style.cursor =
            (pan > deep * 0.4 && e.clientY + pan > eye + 19.5 * U) ||
            fl.some(([x, y]) => Math.hypot(e.clientX - x, e.clientY - y + 20) < 34) ||
            Math.hypot(e.clientX - boom.at[0], e.clientY - boom.at[1]) < U * 0.7
              ? 'pointer'
              : '';
          return;
        }
        const n = keyAt(e.clientX, e.clientY),
          o = who.get(e.pointerId);
        if (n !== o) {
          up(o);
          if (n != null) {
            who.set(e.pointerId, n);
            down(n, 0.5);
          } else who.delete(e.pointerId);
        }
      },
      { passive: true },
    );
    const lift = (e) => {
      if (who.has(e.pointerId)) {
        up(who.get(e.pointerId));
        who.delete(e.pointerId);
        if (still) redraw();
      }
    };
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, lift);
    canvas.addEventListener('click', (e) => {
      if (view.z > 1.02) return;
      if (pan > deep * 0.4 && e.clientY + pan > eye + 13 * U * 1.5) {
        foot = 1.2;
        knock(120, 0.4, 0.2);
        if (!still) setTimeout(() => play(true), 700);
        return;
      }
      fl.forEach(([x, y], i) => {
        if (Math.hypot(e.clientX - x, e.clientY + pan - y + 20) < 40) {
          litTo[i] = litTo[i] ? 0 : 1;
          if (still) {
            lit[i] = litTo[i];
            redraw();
          }
        }
      });
      if (Math.hypot(e.clientX - boom.at[0], e.clientY + pan - boom.at[1]) < U * 0.8) fuse(2);
    });
    const map = 'awsedftgyhujkolp',
      typed = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return -1;
        return map.indexOf(e.key.toLowerCase());
      };
    addEventListener('keydown', (e) => {
      const i = typed(e);
      if (i < 0 || e.repeat || e.key.length > 1) return;
      down(60 + i, 0.6);
      if (still) redraw();
    });
    addEventListener('keyup', (e) => {
      const i = map.indexOf(e.key.toLowerCase());
      if (i >= 0 && e.key.length === 1) up(60 + i);
    });
    addEventListener('blur', () => {
      for (const n of [...mineDown.keys()]) up(n);
    });
    for (const b of $('[data-do]'))
      b.addEventListener('click', () => {
        const d = b.dataset.do;
        if (d === 'play') play(!auto);
        if (d === 'sound') {
          sound.on ? stop() : start();
          b.textContent = sound.on ? 'Sound off' : 'Sound on';
          b.setAttribute('aria-pressed', sound.on);
          if (sound.on) [53, 57, 60].forEach((n, i) => setTimeout(() => hit(n, 0.4), i * 90));
        }
        if (d === 'fuse') {
          fuse(3.4);
          boom.done = true;
        }
      });
    for (const k of ['wheel', 'touchmove'])
      addEventListener(
        k,
        () => {
          if (auto) play(false);
          if (tape.s !== 'idle') {
            for (const n of [...mineDown.keys()]) up(n);
            tape.s = 'home';
          }
        },
        { passive: true },
      );
    addEventListener('keydown', (e) => {
      if (auto && /Arrow|Page|Home|End/.test(e.key)) play(false);
    });
    // the words live in a window, so the browser is told where they are when it looks for one
    const bring = (e) => {
      const b = e.getBoundingClientRect(),
        a = roll.offsetTop,
        z = a + roll.clientHeight;
      if (b.top < a + 10 || b.bottom > z - 20)
        scrollTo({ top: scrollY + b.top - a - roll.clientHeight * 0.35, behavior: 'instant' });
    };
    addEventListener('focusin', (e) => {
      roll.scrollTop = 0;
      const place = e.target.closest('.shot');
      if (place) {
        if (!place.classList.contains('here')) {
          scrollTo({ top: way.stops[place.dataset.shot === 'in' ? 3 : 4], behavior: 'instant' });
          advance(0, true);
        }
        return;
      }
      if (roll.contains(e.target)) {
        if (scrollY > way.s0) scrollTo({ top: way.s0 - 10, behavior: 'instant' });
        advance(0, true);
        bring(e.target);
      } else if (e.target.closest('.slip')) scrollTo({ top: 1e6, behavior: 'instant' });
    });
    roll.addEventListener('scroll', () => {
      const s = roll.scrollTop;
      if (s) {
        roll.scrollTop = 0;
        scrollTo({ top: scrollY + s, behavior: 'instant' });
      }
    });
    for (const a of $('a[href^="#"]'))
      a.addEventListener('click', (e) => {
        const x = document.getElementById(a.hash.slice(1));
        if (!x) return;
        e.preventDefault();
        if (a.hash === '#top') scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
        else {
          scrollTo({ top: way.stops[1], behavior: 'instant' });
          x.focus({ preventScroll: true });
        }
      });
  }

  let before = 0,
    slow = 0,
    rq = 0;
  const redraw = () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      advance(0, true);
      for (let n = 0; n < N; n++) {
        dep[n] = held[n];
        ang[n] = held[n] * 0.15;
      }
      fresh.keys = fresh.act = fresh.paper = true;
      render();
    });
  };
  function frame(now) {
    const raw = Math.max(0, now - before) / 1000;
    before = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > H + 40)) return;
    advance(Math.min(0.05, raw));
    if (band) pos += Math.min(0.05, raw) * 0;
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
  // the far places are got ready quietly, once the first picture is up
  const later = ['ins', 'top', 'lens'],
    warm = () => {
      if (!P.ins) return;
      if ((soft && way && pos < way.pM - H * 1.4) || !later.every((k) => done(P[k])))
        return setTimeout(warm, 400);
      const s = target(4, 4, tex(4, 4));
      gl.viewport(0, 0, 4, 4);
      gl.disable(gl.BLEND);
      for (const k of later) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, s.b);
        const u = use(P[k]);
        f(u, { uBox: FULL, uR: [4, 4], uDpr: 1, uFoc: 4, uMid: [2, 2], uRows: rows, uPitch: 8, uFocus: 1 });
        bind(u, { tE, tN, tH, tK, tAb, tC: tE });
        draw();
      }
      drop(s);
    };
  const ready = () => {
    const front = Object.entries(P)
      .filter(([k, p]) => p && !later.includes(k))
      .map(([, p]) => p);
    if (!pinned && !front.every(done)) return setTimeout(ready, 30);
    try {
      front.forEach(use);
      gl.bindFramebuffer(gl.FRAMEBUFFER, envT.b);
      gl.viewport(0, 0, 512, 256);
      const u = use(P.env);
      f(u, { uBox: FULL });
      draw();
      gl.bindTexture(gl.TEXTURE_2D, tE);
      gl.generateMipmap(gl.TEXTURE_2D);
      root.classList.add('lit');
      fit();
    } catch (e) {
      root.classList.remove('js', 'lit');
      console.info('The piano would not start, so the page is showing the paper without it.', e.message);
      return;
    }
    if (!W) {
      addEventListener('resize', ready, { once: true });
      return;
    }
    if (!band) hands();
    addEventListener('resize', () => {
      const w = canvas.clientWidth;
      if (w !== W || Math.abs(canvas.clientHeight - H) > 130) {
        const k = scrollY / Math.max(1, end());
        fit();
        if (way) scrollTo({ top: k * end(), behavior: 'instant' });
        advance(0, true);
        render();
      }
    });
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
    se = scrollY;
    pos = last = way ? along(se).pos : base();
    if (!pinned && !still && scrollY < 5) pos = last = base() - 150;
    advance(0, still || pinned);
    render();
    root.classList.add('on');
    window.world = {
      run: (n) => {
        for (let i = 0; i < n; i++) {
          advance(0.05);
          if (i > n - 3) render();
        }
      },
      down,
      up,
      off,
      fuse,
      play,
      get state() {
        return {
          pos,
          scale,
          view: { ...view },
          way,
          soft,
          end: end(),
          long,
          slots: notesN,
          wrong,
          tape: tape.s,
          held: [...held].flatMap((v, i) => (v ? [i] : [])),
          fuse: boom.fuse,
          boom: boom.t,
          see,
          U,
          W,
          H,
        };
      },
    };
    window.photograph = (u, w = 20) => {
      const S = way.stops,
        i = Math.min(5, Math.floor(u));
      scrollTo({ top: mix(S[i], S[i + 1], clamp(u - i)), behavior: 'instant' });
      advance(0, true);
      world.run(Math.max(4, w));
    };
    if (pinned) {
      canvas.style.transition = roll ? (roll.style.transition = 'none') : 'none';
      if (!band) photograph(+q.get('u'), +(q.get('warm') || 10));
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
    setTimeout(warm, 600);
    document.addEventListener('visibilitychange', () => (before = performance.now()));
  };
  ready();
}
