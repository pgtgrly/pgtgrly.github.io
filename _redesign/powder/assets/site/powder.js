import { clamp, mix, smooth, rng, noise } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { M, MOVE, CHEM } from './rules.js';
import { LAMP, RAYS, PAINT, DOWN, POST, DOTS, DOT } from './paint.js';
import { plan } from './world.js';

const root = document.documentElement,
  qs = new URLSearchParams(location.search),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = qs.has('still') || calm,
  cv = document.querySelector('canvas.grains'),
  band = cv?.dataset.grains === 'band';
let pinned = qs.has('u') ? +qs.get('u') : null;
const hex = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);
// top, middle, bottom and speck colours of each chamber's back wall; then the glow of its air and how thick it is; then the least light it ever has
const ROOMS = [
  {
    pal: ['#141a4a', '#5b2a78', '#d1552f', '#ffb25e'],
    air: [0.1, 0.07, 0.17, 0.0022],
    low: [0.075, 0.07, 0.115],
  },
  {
    pal: ['#0a2f6e', '#1f6fb8', '#8fd4f0', '#e8fbff'],
    air: [0.16, 0.34, 0.62, 0.0026],
    low: [0.1, 0.13, 0.17],
  },
  {
    pal: ['#0d3b4a', '#2c8a7a', '#f0b45c', '#fff2a0'],
    air: [0.2, 0.3, 0.24, 0.0024],
    low: [0.09, 0.11, 0.1],
  },
  {
    pal: ['#0b0f24', '#1c1f4c', '#43265e', '#8fb4ff'],
    air: [0.035, 0.035, 0.07, 0.0044],
    low: [0.05, 0.05, 0.08],
  },
  {
    pal: ['#3b1d5e', '#d6486b', '#ffb35a', '#fff0c0'],
    air: [0.42, 0.2, 0.16, 0.0028],
    low: [0.1, 0.075, 0.09],
  },
];
const HAND = {
  sand: [M.sand, 0],
  water: [M.water, 0],
  oil: [M.oil, 0],
  lava: [M.lava, 0],
  acid: [M.acid, 0],
  seeds: [M.seed, 0],
  powder: [M.powder, 0],
  fire: [M.fire, 1],
  frost: [M.ice, 2],
};

async function start() {
  const gl = cv.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pinned !== null || still,
  });
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
    throw new Error('This browser cannot run the grains.');
  gl.getExtension('OES_texture_float_linear');
  const VS = `#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
  const prog = (f, v = VS) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(p, o);
      p.sh = [...(p.sh || []), o];
    }
    gl.linkProgram(p);
    return p;
  };
  const P = {
    move: prog(MOVE),
    chem: prog(CHEM),
    lamp: prog(LAMP),
    rays: prog(RAYS),
    paint: prog(PAINT),
    down: prog(DOWN),
    post: prog(POST),
    dots: prog(DOT, DOTS),
  };
  // let the driver build the shaders in the background; the words are already on the page
  const bg = gl.getExtension('KHR_parallel_shader_compile');
  if (bg)
    while (Object.values(P).some((p) => !gl.getProgramParameter(p, bg.COMPLETION_STATUS_KHR)))
      await new Promise((r) => setTimeout(r, 25));
  for (const [k, p] of Object.entries(P)) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(k + ' ' + p.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p));
    p.u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name.replace('[0]', '');
      p.u[n] = gl.getUniformLocation(p, n);
    }
  }
  const tex = (w, h, f, lv = 1, filter = gl.NEAREST) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, lv, f, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, lv > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.w = w;
    t.h = h;
    return t;
  };
  const fbo = (...ts) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    f.w = ts[0].w;
    f.h = ts[0].h;
    f.t = ts;
    return f;
  };
  const kill = (f) => {
      if (!f) return;
      f.t.forEach((t) => gl.deleteTexture(t));
      gl.deleteFramebuffer(f);
    },
    sam = (p, n, t, u) => {
      if (!p.u[n]) return;
      gl.activeTexture(gl.TEXTURE0 + u);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(p.u[n], u);
    },
    tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(gl.createVertexArray());
  gl.disable(gl.DITHER);

  // a tile of soft noise for the painter, four at once, and the five letters of CATER
  const nz = (() => {
    const n = 256,
      d = new Uint8Array(n * n * 4),
      lat = Array.from({ length: 4 }, (_, k) => {
        const r = rng(k + 5);
        return [16, 32, 64, 128].map((m) => ({ m, v: Float32Array.from({ length: m * m }, r) }));
      });
    for (let c = 0; c < 4; c++) {
      const f = new Float32Array(n * n);
      let a = 0.5;
      for (const { m, v } of lat[c]) {
        const s = n / m;
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            const X = x / s,
              Y = y / s,
              i = X | 0,
              j = Y | 0;
            let u = X - i,
              w = Y - j;
            u = u * u * (3 - 2 * u);
            w = w * w * (3 - 2 * w);
            const g = (p, q) => v[(p % m) + (q % m) * m];
            f[x + y * n] +=
              a *
              ((g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) +
                (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w);
          }
        a *= 0.5;
      }
      for (let i = 0; i < f.length; i++) d[i * 4 + c] = clamp((f[i] - 0.47) * 1.7 + 0.5) * 255;
    }
    const t = tex(n, n, gl.RGBA8, 9, gl.LINEAR);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return t;
  })();
  const glyphs = (() => {
    const c = document.createElement('canvas'),
      n = 128;
    c.width = n * 5;
    c.height = n;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, n * 5, n);
    x.strokeStyle = '#fff';
    [...'CATER'].forEach((l, i) => {
      const t = write([l], { height: 1 });
      ink(x, t, n * (i + 0.5), n / 2, Math.min(72, 50 / t.box.w), 62, 19);
    });
    const t = tex(n * 5, n, gl.RGBA8, 1, gl.LINEAR);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    return t;
  })();

  let W,
    H,
    C,
    vw,
    vh,
    S,
    A,
    B,
    HM,
    LE,
    LC,
    HDR,
    BL,
    w,
    tall,
    scale = 1,
    top = 0,
    wide = 0;
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE),
    dpr = Math.min(devicePixelRatio || 1, 2);
  let fine = 1;
  const flat = new Float32Array(32 * 3),
    air = new Float32Array(32),
    lowL = new Float32Array(32),
    caveU = new Float32Array(32);
  function layout() {
    vw = band ? cv.clientWidth : root.clientWidth;
    vh = band ? cv.clientHeight : innerHeight;
    wide = vw;
    tall = vw < vh * 0.8;
    const box = document.querySelector(band ? '.mast' : 'body'),
      O = band ? cv.getBoundingClientRect() : { left: 0, top: -scrollY },
      docH = band ? vh : box.scrollHeight;
    C = Math.max(Math.sqrt((vw * vh) / (band ? 130000 : tall ? 190000 : 400000)), docH / max, 1) * fine;
    W = Math.ceil(vw / C);
    H = Math.ceil(docH / C);
    S = ((tall ? 390 / 1.35 : 1280 / 1.6) / 800) * (W / (tall ? 390 / 1.35 : 1280 / 1.6));
    S = clamp(tall ? W / 430 : W / 800, 0.5, 1.4);
    const rect = (e, p = 0) => {
      const r = e.getBoundingClientRect();
      return {
        x0: (r.left - O.left - p) / C,
        x1: (r.right - O.left + p) / C,
        y0: (r.top - O.top - p) / C,
        y1: (r.bottom - O.top + p) / C,
        e,
      };
    };
    const caves = $('.cave').map((e) => rect(e)),
      slabs = $('.slab').map((e) => rect(e, 14)),
      texts = $('.copy:not(.slab)').map((e) => rect(e, 6)),
      words = $('[data-word]')
        .filter((e) => e.offsetWidth)
        .map((e) => ({
          ...rect(e),
          text: e.dataset.word,
          name: e.dataset.name || 'name',
          stuff: STUFF[e.dataset.stuff],
          thick: +e.dataset.thick || 0,
          gap: +e.dataset.gap || 0.2,
        }));
    const shafts = band
      ? []
      : caves.slice(1).map((c, i) => ({
          x: W * (tall ? 0.955 : +(caves[i].e.dataset.shaft || 0.82)),
          y0: caves[i].y1 - 26 * S,
          y1: c.y0 + 34 * S,
          w: tall ? 5.5 : 9 * S,
        }));
    const spot = {};
    for (const e of $('[data-spot]')) spot[e.dataset.spot] = rect(e);
    w = plan({
      W,
      H,
      S,
      tall,
      band,
      caves,
      slabs,
      texts,
      shafts,
      words,
      things: (k) => things({ ...k, spot, slabs, shafts }),
    });
    w.caves = caves;
    w.spot = spot;
    w.shafts = shafts;
    [A, B, HM].forEach(kill);
    const up = (d) => {
      const t = tex(W, H, gl.RGBA8UI);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, d);
      return fbo(t);
    };
    A = up(w.st);
    B = up(w.st);
    HM = up(w.home);
    if (range && !band) range.rows = w.st.slice(range.T * W * 4, Math.ceil(range.c.y1 + 30) * W * 4);
    w.st = w.home = null;
    const Lw = Math.ceil(W / 48) * 16,
      Lh = Math.ceil((vh / C + 130) / 48) * 16 + 16;
    [LE, LC?.[0], LC?.[1]].forEach(kill);
    const lv = Math.floor(Math.log2(Math.max(Lw, Lh))) + 1;
    LE = fbo(tex(Lw, Lh, gl.RGBA16F, lv, gl.LINEAR), tex(Lw, Lh, gl.RGBA16F, lv, gl.LINEAR));
    LC = [0, 1].map(() => fbo(tex(Lw * 2, Lh * 2, gl.RGBA16F, 1, gl.LINEAR)));
    caveU.fill(0);
    caves.forEach((c, i) => caveU.set([c.x0, c.y0, c.x1, c.y1], i * 4));
    ROOMS.forEach((r, i) => {
      r.pal.forEach((c, k) => flat.set(hex(c), (i * 4 + k) * 3));
      air.set(r.air, i * 4);
      lowL.set([...r.low, w.low[i] || 0], i * 4);
    });
    if (band) {
      const r = ROOMS[+cv.dataset.room || 0];
      r.pal.forEach((c, k) => flat.set(hex(c), k * 3));
      air.set(r.air, 0);
      lowL.set([...r.low, 0], 0);
    }
    size();
    acts.length = 0;
    $('.room').forEach((e) => acts.push(e.getBoundingClientRect().top + scrollY));
    reset();
  }
  function size() {
    const pw = Math.max(1, Math.round(vw * dpr)),
      ph = Math.max(1, Math.round(vh * dpr));
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw;
      cv.height = ph;
    }
    kill(HDR);
    BL?.forEach(kill);
    const hw = Math.max(8, Math.round(pw * scale)),
      hh = Math.max(8, Math.round(ph * scale));
    HDR = fbo(tex(hw, hh, gl.RGBA16F, 1, gl.LINEAR));
    BL = [];
    let a = hw,
      b = hh;
    for (let i = 0; i < 4; i++) {
      a = Math.max(2, a >> (i ? 1 : 2));
      b = Math.max(2, b >> (i ? 1 : 2));
      BL.push(fbo(tex(a, b, gl.RGBA16F, 1, gl.LINEAR)));
    }
  }
  const acts = [];

  // what the letters are made of: [stuff] or [glass, what is in it, its dye]
  const STUFF = {
    name1: [[M.wood], [M.ice], [M.wax], [M.stone], [M.plant], [M.glass, M.water, 0]],
    name2: [[M.ice], [M.charge], [M.stone], [M.glass, M.lava]],
    bone: [[M.bone]],
    ice: [[M.ice]],
    wood: [[M.wood]],
    ink: [1, 3, 4, 2, 5, 6, 1].map((d) => [M.glass, M.water, d]),
    wax: [[M.wax]],
  };
  function things(k) {
    const {
      put,
      at,
      each,
      pool,
      floor,
      spout,
      line,
      meadow,
      lamps,
      marks,
      caves,
      W,
      S,
      tall,
      R,
      spot,
      slabs,
    } = k;
    let sun;
    const L = (x, y, r, c, s = 1, o = 0) => {
      lamps.push({ x, y, r, c: c.map((v) => v * s), o });
    };
    if (band) return inner(k);
    {
      // the name: a lake of lava under it, a spring that runs along the ledge and falls in, a cold hole in the roof
      const c = caves[0],
        h = c.y1 - c.y0,
        sl = slabs[0],
        lx = tall ? c.x0 : sl.x1 + 2,
        lv = (tall ? c.y1 - h * 0.05 : c.y1 - h * 0.085) | 0;
      pool(lx - 40 * S, c.x1 + 6, lv, c.y1 + 30, M.lava);
      each(c.x1 - 26 * S, lv - 5, c.x1 + 10, lv - 2, (x, y) => {
        if (at(x, y) === M.rock && (at(x - 1, y) === 0 || at(x - 2, y) === 0)) put(x, y, M.drain);
      });
      if (!tall) {
        const sx0 = sl.x1 - 34 * S,
          sy0 = floor(sx0 | 0, sl.y0 - 40, sl.y0 + 40);
        for (let q = 0; q < 3; q++)
          for (let x = 0; x < 5 * S; x++)
            put(sx0 + x, sy0 - 30 * S - q, M.spout, M.water, 0, true, q ? 0 : 210);
        for (let y = 0; y < 33 * S; y++) for (let x = -3; x < 0; x++) put(sx0 + x, sy0 - y - 1, M.wood);
        for (let x = -3; x < 8 * S; x++)
          for (let y = 0; y < 3; y++) put(sx0 + x, sy0 - 32 * S - y - 1, M.wood);
      }
      const sky = W * (tall ? 0.8 : 0.86);
      each(sky - 60 * S, c.y0 - 10, sky + 60 * S, c.y0 + h * 0.16, (x, y) => {
        if (at(x, y) === M.rock && at(x, y + 1) === 0) put(x, y, M.spout, M.snow, 0, true, 7);
      });
      L(sky, c.y0 + h * 0.03, h * 0.075, [0.55, 0.95, 1.75], 0.34);
      L(W * 0.06, c.y0 + h * 0.08, h * 0.05, [1.4, 0.5, 1.1], 0.14);
      const m = marks.name;
      if (m) {
        const a = m[2],
          x = a.cx | 0;
        for (let y = 0; y < 9 * S; y++)
          for (let i = -1; i < 2; i++)
            put(x + i, a.y0 - y, M.spout, M.fire, 0, true, y > 9 * S - 2 ? 230 : 20);
        L(x, a.y0 - 15 * S, 5 * S, [3.2, 1.35, 0.35], 0.5, 1);
        const n = m[3];
        for (let i = 0; i < 7; i++) spout(mix(n.x0, n.x1, 0.1 + 0.13 * i), a.y1 + 1, M.sand, 3, 8);
        const v = m[4];
        for (let i = 0; i < 130; i++) {
          const X = mix(v.x0, v.x1, R()) | 0,
            Y = mix(v.y0, v.y1, R()) | 0;
          if (at(X, Y) === M.plant) {
            const r = 1.2 + R() * 2.2 * S,
              g = (R() * 256) | 0;
            for (let j = -3; j <= 3; j++)
              for (let q = -3; q <= 3; q++)
                if (q * q + j * j < r * r && at(X + q, Y + j) === M.plant) put(X + q, Y + j, M.petal, g);
          }
        }
        for (const q of [1, 6]) {
          const l = m[q];
          for (let i = 0; i < 3; i++) spout(mix(l.x0, l.x1, 0.2 + 0.3 * i), l.y1 + 1, M.water, 4);
        }
      }
      if (!tall) meadow(sl.x0, sl.x1 - 60 * S, sl.y0 - 60, sl.y0 + 30, 120, 6, 34 * S);
    }
    if (spot.bomb) {
      // the studio's bomb, full of powder, on its orange disc
      const r = spot.bomb,
        cx = (r.x0 + r.x1) / 2,
        cy = (r.y0 + r.y1) / 2,
        q = Math.min(r.x1 - r.x0, r.y1 - r.y0) / 64,
        X = (v) => cx + (v - 32) * q,
        Y = (v) => cy + (v - 32) * q,
        bx = X(28.5),
        by = Y(36),
        br = 16.5 * q,
        wl = Math.max(3, 5 * S);
      each(bx - br - 1, by - br - 1, bx + br + 1, by + br + 1, (x, y) => {
        const d = Math.hypot(x - bx, y - by);
        if (d < br) put(x, y, d > br - wl ? M.iron : M.charge, -1, 1);
      });
      const col = (ax, ay, bX, bY, w2, id) => {
        const l = Math.hypot(bX - ax, bY - ay),
          ux = (bX - ax) / l,
          uy = (bY - ay) / l;
        each(
          Math.min(ax, bX) - w2 - 2,
          Math.min(ay, bY) - w2 - 2,
          Math.max(ax, bX) + w2 + 2,
          Math.max(ay, bY) + w2 + 2,
          (x, y) => {
            const t = (x - ax) * ux + (y - ay) * uy,
              s = Math.abs((x - ax) * -uy + (y - ay) * ux);
            if (t >= 0 && t <= l && s < w2) put(x, y, id);
          },
        );
      };
      col(X(36), Y(24.5), X(40), Y(17.6), 5.2 * q, M.iron);
      const z = [
        [41, 25.6],
        [38.4, 30.2],
        [34.4, 30],
        [31.2, 34.6],
        [27.6, 33.4],
        [24.8, 38],
      ].map(([a, b]) => [X(a), Y(b)]);
      line(z, Math.max(1, 1.1 * q), M.bone);
      const F = [];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        F.push([
          X(40.2) + Math.sin(t * 2.7) * 15 * q + t * 3 * q,
          Y(17) - Math.sin(t * 3.0) * 11 * q - (1 - Math.cos(t * 1.4)) * 4 * q,
        ]);
      }
      line(F, Math.max(1, 1.25 * q), M.bone);
      bomb = { x: bx, y: by, r: br, F, q, cx, cy };
      disc.set([cx, cy, 26 * q, 1]);
      L(cx, cy, 27 * q, [1.5, 0.42, 0.1], 0.06);
    }
    if (spot.tiles) {
      const c = caves[1],
        h = c.y1 - c.y0;
      for (let x = c.x0 | 0; x < c.x1; x++) {
        const f = floor(x, c.y1 - 26 * S, c.y1 + 40),
          t = (16 + noise((x * 0.012) / S, 3, 1) * 12 + noise(x * 0.06, 7, 1) * 2) * S;
        for (let q = 1; q < t; q++) put(x, f - q, M.drift);
      }
      each(c.x0, c.y0 - 10, c.x1, c.y0 + h * 0.3, (x, y) => {
        if (at(x, y) === M.rock && at(x, y + 1) === 0 && R() < 0.8) put(x, y, M.spout, M.snow, 0, true, 6);
        if (at(x, y) === M.rock && at(x, y + 1) === 0 && R() < 0.1) {
          const l = (8 + R() * 34) * S;
          for (let q = 1; q < l; q++)
            for (let i = 0; i < (1 - q / l) * 5 * S; i++)
              if (at(x + i, y + q) === 0) put(x + i, y + q, M.ice);
        }
      });
      L(mix(c.x0, c.x1, tall ? 0.2 : 0.3), c.y0 + h * 0.05, 26 * S, [1.3, 1.9, 2.4], 0.3);
      L(c.x1 - 60 * S, c.y1 - h * 0.3, 18 * S, [0.8, 1.2, 1.9], 0.12);
      L(mix(c.x0, c.x1, 0.5), c.y1 - h * 0.16, 16 * S, [0.9, 1.3, 1.9], 0.1);
      for (const l of [...(marks.small || []), ...(marks.games || [])])
        for (let x = l.x0; x <= l.x1; x++) {
          let y = l.y0 - 4;
          while (y < l.y1 && at(x, y) === 0) y++;
          if (y < l.y0 + 3) for (let q = 1; q < 4 * S + noise(x * 0.1, 1, 1) * 3; q++) put(x, y - q, M.drift);
        }
    }
    {
      const c = caves[2];
      if (c) {
        const h = c.y1 - c.y0,
          lv = c.y1 - h * 0.11;
        k.low[2] = lv;
        each(c.x0, c.y0 - 10, c.x1, c.y0 + h * 0.3, (x, y) => {
          if (at(x, y) === M.rock && at(x, y + 1) === 0) {
            if (x > W * 0.12 && x < W * 0.74 && R() < 0.6) put(x, y, M.spout, M.water, 0, true, 8);
            if (R() < 0.05) {
              let px = x,
                l = (20 + R() * 90) * S;
              const g = (R() * 60) | 0;
              for (let q = 1; q < l; q++) {
                px += (R() - 0.5) * 0.9;
                if (at(px, y + q) !== 0) break;
                put(px, y + q, M.plant, g + R() * 90, 0, false);
                if (R() < 0.16)
                  for (let i = 1; i < 4 * S; i++)
                    put(px + (q & 1 ? i : -i), y + q + i * 0.5, M.plant, g + 90, 0, false);
              }
            }
          }
        });
        pool(c.x0, W * 0.46, lv, c.y1 + 40, M.water);
        meadow(W * 0.36, c.x1, c.y1 - 60, c.y1 + 40, tall ? 320 : 950, 8 * S, 46 * S);
        meadow(W * 0.36, c.x1, c.y1 - 60, c.y1 + 40, tall ? 60 : 170, 40 * S, 165 * S);
        meadow(c.x0, W * 0.1, c.y1 - 70, c.y1 + 40, 90, 60 * S, 150 * S);
        for (const l of marks.talks || []) {
          for (let i = 0; i < 9; i++) {
            const x = mix(l.x0, l.x1, R()) | 0;
            let y = (l.y0 - 3) | 0;
            while (y < l.y1 && at(x, y) !== M.wood) y++;
            if (y < l.y1) k.stem(x, y - 1, (8 + R() * 30) * S);
          }
        }
        for (let i = 0; i < 160; i++)
          put(
            mix(W * 0.3, c.x1, R()),
            floor(mix(W * 0.3, c.x1, R()) | 0, c.y0 + h * 0.5, c.y1) - 8 - R() * 20,
            M.seed,
            -1,
            40,
            false,
          );
        L(W * 0.82, c.y0 + h * 0.04, 30 * S, [2.3, 1.8, 0.9], 0.42);
        L(W * 0.22, c.y1 - h * 0.24, 10 * S, [2.2, 1.6, 0.5], 0.4, 1);
        L(W * 0.6, c.y1 - h * 0.2, 9 * S, [2.2, 1.6, 0.5], 0.4, 1);
      }
    }
    {
      const c = caves[3];
      if (c) {
        const h = c.y1 - c.y0;
        const n = tall ? 3 : 5;
        for (let i = 0; i < n; i++) {
          const x = mix(c.x0, c.x1, (i + 0.5) / n) | 0,
            f = floor(x, c.y0 + h * 0.7, c.y1 + 40),
            t = (18 + (22 * ((i * 7) % 5)) / 4) * S;
          each(x - 8 * S, f - t, x + 8 * S, f + 4, (X, Y) => put(X, Y, M.wax));
          for (let y = 0; y < 7 * S; y++)
            for (let q = -1; q < 2; q++)
              put(x + q, f - t - 1 - y, M.spout, M.fire, 0, true, y > 7 * S - 2 ? 240 : 10);
          L(x, f - t - 16 * S, 7 * S, [3.4, 2.1, 1.1], 2.6, 1);
        }
        each(c.x0, c.y1 - h * 0.03, c.x1, c.y1 + 30, (x, y) => {
          if (at(x, y) === 0) put(x, y, M.sand, -1, 236, false);
        });
      }
    }
    {
      const c = caves[4];
      if (c) {
        const h = c.y1 - c.y0,
          lv = c.y0 + h * (tall ? 0.78 : 0.76);
        k.low[4] = lv;
        pool(c.x0, c.x1 + 8, lv, c.y1 + 40, M.water);
        layers();
        const names = document.querySelectorAll('h1 [data-word]'),
          [n1, n2] = [...names].map((e) => e.dataset.word),
          foot = lv - 2 * S,
          tl = tall ? h * 0.19 : h * 0.4,
          sh = tall ? h * 0.055 : 0,
          l0 = W * (tall ? 0.05 : 0.075),
          l1 = W * (tall ? 0.95 : 0.925),
          mid = l0 + (l1 - l0) * 0.615,
          g = tall ? 0 : 30 * S;
        range = k.hills(
          tall
            ? [
                { text: n1, x0: l0, x1: l1, y0: foot - tl * 2 - sh, y1: foot - tl - sh, shelf: sh * 0.55 },
                {
                  text: n2,
                  x0: l0 + W * 0.05,
                  x1: l1 - W * 0.05,
                  y0: foot - tl,
                  y1: foot,
                  last: 1,
                  shelf: 2,
                },
              ]
            : [
                { text: n1, x0: l0, x1: mid - g, y0: foot - tl, y1: foot, last: 1, shelf: 2 },
                { text: n2, x0: mid + g, x1: l1, y0: foot - tl, y1: foot, last: 1, shelf: 2 },
              ],
          c.x0 + 6 * S,
          c.x1 - 6 * S,
          foot,
          (n, a, s) => {
            if (a > 38 && !(still || (pinned >= 4 && !qs.has('build')))) return;
            const i = clamp((a + (s >> 4) - 8) >> 3, 0, 31) * 2;
            k.raw(n, M.pack, (R() * 256) | 0, mixU[i], clamp(mixU[i + 1] + R() * 12, 0, 255));
          },
        );
        range.c = c;
        range.lv = lv;
        sun = [tall ? W * 0.5 : mid, foot - tl * (tall ? 2.35 : 1.02) - sh, h * (tall ? 0.075 : 0.1)];
        if (tall) {
          L(l0, foot - tl * 0.8, 9 * S, [2.8, 1.15, 0.42], 0.16);
          L(l1, foot - tl * 0.8, 9 * S, [2.8, 1.15, 0.42], 0.16);
        }
        for (const [x, wd, hh] of [
          [0.03, 0.1, 0.12],
          [0.97, 0.1, 0.1],
        ]) {
          const X0 = W * x,
            WW = W * wd;
          each(X0 - WW, lv - h * hh, X0 + WW, c.y1 + 40, (X, Y) => {
            const t = lv - h * hh * (1 - (Math.abs(X - X0) / WW) ** 1.4) + noise(X * 0.03, 2, 2) * 5;
            if (Y > t + h * 0.12 && [0, M.water].includes(at(X, Y)))
              put(X, Y, M.sand, -1, clamp(20 + (Y - t) * 0.55 + noise(X * 0.02, 1, 1) * 18, 0, 255), false);
          });
        }
        L(...sun, [2.8, 1.15, 0.42], tall ? 0.1 : 0.12);
        L(W * 0.2, c.y0 + 30, 26 * S, [1.2, 0.5, 1.1], 0.2);
        each(c.x0, c.y1 - 6, c.x1, c.y1 + 20, () => {});
      }
    }
  }
  function inner(k) {
    const { put, at, each, pool, heap, spout, meadow, lamps, caves, S } = k,
      c = caves[0],
      h = c.y1 - c.y0,
      L = (x, y, r, c2, s, o = 0) => lamps.push({ x, y, r, c: c2.map((v) => v * s), o });
    const x0 = mix(c.x0, c.x1, 0.5),
      lv = c.y1 - h * 0.16;
    pool(x0, c.x1 + 8, lv, c.y1 + 20, M.lava);
    heap(mix(c.x0, c.x1, 0.3) | 0, c.y0 + h * 0.4, c.y1 + 20, 60 * S, 34 * S, M.sand, 4);
    spout(mix(c.x0, c.x1, 0.3) | 0, c.y0 + h * 0.02, M.sand, 90, 20);
    meadow(c.x0, mix(c.x0, c.x1, 0.46), c.y0 + h * 0.4, c.y1 + 20, 46, 6, 40 * S);
    L(mix(c.x0, c.x1, 0.2), c.y0 + h * 0.16, h * 0.1, [0.55, 0.95, 1.75], 0.3);
    each(c.x0, c.y0 - 6, x0, c.y0 + h * 0.3, (x, y) => {
      if (at(x, y) === M.rock && at(x, y + 1) === 0) put(x, y, M.spout, M.snow, 0, true, 4);
    });
  }

  // ---- the show ----
  let range = null;
  const disc = new Float32Array(4),
    star = new Float32Array(4),
    fizz = new Float32Array(4),
    tileU = new Float32Array(24),
    tileC = new Float32Array(24),
    grow = new Float32Array(8).fill(0.35),
    bu = new Float32Array(40),
    bp = new Float32Array(40),
    wu = new Float32Array(16),
    wd = new Float32Array(16);
  let level = 0,
    poured = 0,
    built = -1,
    calls = [],
    seeds = 0;
  const mixU = new Int32Array(64);
  let bomb = null,
    brushes = [],
    winds = [],
    tick = 0,
    moves = 0,
    time = 0,
    tiltT = 0,
    tilt = 0,
    flash = 0,
    bursts = [],
    lit = 0,
    bombT = -1,
    stage = 'idle',
    tiles = null,
    seen = new Set(),
    hue = 0;
  function reset() {
    brushes = [];
    winds = [];
    bombT = -1;
    stage = 'idle';
    grow.fill(0.35);
    star[3] = 0;
    bursts = [];
    seen.clear();
    calls = [];
    seeds = 0;
    level = still ? 1 : 0.15;
    const r = w.spot.tiles;
    tiles = null;
    if (r) {
      const s = Math.min((r.x1 - r.x0) / 5.5, r.y1 - r.y0),
        fl = r.y1;
      tiles = {
        s,
        x: r.x0,
        fl,
        k: [0, 1, 2, 3, 4].map((i) => ({
          x: r.x0 + i * s * 1.1,
          y: fl - s,
          v: 0,
          on: i < 3 ? 1 : 0,
          w: i > 2 ? 1 : 0,
        })),
        t: 0,
        say: 'idle',
        walk: r.x1,
        word: 'CAT',
        back: 0,
        jump: 0,
        up: 0,
        blows: 0,
      };
      const e = w.spot.fizz;
      tiles.f = e;
    }
  }
  const brush = (x, y, r, id, p, mode, h2 = 0, bw = 0) => {
    if (brushes.length < 10) brushes.push([x, y, r, id, p, mode, h2, bw]);
  };
  const near = (i) => {
    const c = w.caves[i];
    return c && top + vh / C > c.y0 + 20 && top < c.y1 - 20;
  };
  function light() {
    if (stage !== 'idle' || !bomb) return;
    stage = 'fuse';
    bombT = 0;
    seen.add('bomb');
    say('data-fuse', 'It’s lit');
  }
  const say = (a, t) =>
    $(`[${a}]`).forEach((e) => {
      e.textContent = t;
    });
  function bang(x, y, r, room) {
    flash = 1;
    brush(x, y, r, 0, 1, 3);
    winds.push({ x, y, r: r * 1.6, s: 1.3, t: 0.55, dx: 0, dy: 0, out: 1 });
    bursts.push({ x, y, v: r * 1.9, t: 0, k: 0, s: Math.random() * 99 });
    bursts.push({ x, y, v: r * 1.1, t: 0, k: 0, s: Math.random() * 99 });
    sound?.boom();
  }
  // the blast throws the letters up, and they never come down as the word they were
  const HEAP = ['ACT', 'REACT', 'CRATE', 'TRACE'],
    spell = (word, up) => {
      const t = tiles;
      t.word = word;
      t.t = 0;
      [...'CATER'].forEach((c, i) => {
        const k = t.k[i],
          in_ = word.includes(c);
        if (in_ && !k.on)
          Object.assign(k, { on: 1, x: t.x + word.indexOf(c) * t.s * 1.1, y: t.fl - t.s * 3, v: 0 });
        else if (!in_ && k.on) {
          k.on = 0;
          brush(k.x + t.s / 2, k.y + t.s / 2, t.s * 0.48, M.snow, 1, 4, 0, t.s * 0.48);
        }
        if (up && in_) k.v = -(430 + 90 * ((i * 3) % 5)) * S;
      });
    };
  // grains run down from the roof on to whatever part of the range is lowest, and the heap comes up to meet them
  function heapUp(dt) {
    const c = range.c,
      seen4 = top + vh / C > range.lv - 30 * S && top < range.lv;
    if (top + vh / C < c.y0 - 60 && level > 0.2 && poured - built > 0.6) {
      layers();
      again();
      level = 0.15;
      seeds = 0;
      calls = [];
      return;
    }
    if (!seen4) return;
    if (level < 1.02) {
      if (built !== poured) layers();
      level += dt / (level < 0.3 ? 6 : 9);
      while (calls.length < (tall ? 3 : 5)) {
        const q = range.runs[(Math.random() * range.runs.length) | 0];
        if (!q) break;
        calls.push({ x: q[0], y: q[1], t: 0.25 + Math.random() * 0.7 });
      }
      const i = clamp(Math.floor(level * 32), 0, 31) * 2;
      for (const s of calls) {
        s.t -= dt;
        brush(s.x, s.y + 2, 2.2 * S, mixU[i], 0.5, 6, mixU[i + 1], 2);
      }
      calls = calls.filter((s) => s.t > 0);
    } else if (seeds < 3.5) {
      seeds += dt;
      for (let j = 0; j < 3; j++) {
        const q = range.runs[(Math.random() * range.runs.length) | 0];
        if (q) brush(q[0], q[1] + 2, 3, M.seed, 0.12, 6, 0, 2);
      }
    }
  }
  function again() {
    const y0 = range.T,
      n = range.rows;
    for (const f of [A, B]) {
      gl.bindTexture(gl.TEXTURE_2D, f.t[0]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, W, n.length / 4 / W, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, n);
    }
  }
  function act(dt) {
    // the bomb, the tiles, the penguin
    if (bomb) {
      if (stage === 'idle' && !seen.has('bomb') && near(1) && !still) {
        bombT += dt;
        if (bombT > 1.6) light();
      }
      if (stage === 'fuse') {
        grow[1] = 0;
        bombT += dt;
        const T = 7.5,
          u = clamp(1 - bombT / T),
          n = u * (bomb.F.length - 1),
          i = Math.floor(n),
          a = bomb.F[i],
          b = bomb.F[Math.min(i + 1, bomb.F.length - 1)],
          x = mix(a[0], b[0], n - i),
          y = mix(a[1], b[1], n - i);
        star.set([x, y, 5.6 * bomb.q, 1]);
        brush(x, y, 2.4 * bomb.q, 0, 1, 5);
        if (Math.random() < 0.5) brush(x, y - 2, 3, 0, 0.2, 1);
        if (u <= 0) {
          stage = 'blown';
          bombT = 0;
          star[3] = 0;
          bang(bomb.x, bomb.y, bomb.r * (tall ? 2.9 : 3.7));
          if (tiles && tiles.say === 'idle') {
            spell(HEAP[tiles.blows++ % 4], true);
            tiles.back = 13;
            tiles.jump = -520 * S;
          }
          say('data-fuse', 'It grows back');
        }
      } else if (stage === 'blown') {
        bombT += dt;
        grow[1] = bombT < 5 ? 0 : Math.min(3.2, (bombT - 5) * 0.8);
        if (bombT > 15) {
          stage = 'idle';
          bombT = 0;
          grow[1] = 0.35;
          say('data-fuse', 'Light the fuse');
        }
      } else if (!star[3]) star.set([...bomb.F.at(-1), 5.6 * bomb.q, 1]);
    }
    if (tiles) {
      const t = tiles;
      t.t += dt;
      const g = 900 * S;
      if (t.back > 0 && t.say === 'idle' && (t.back -= dt) <= 0) spell('CAT', false);
      for (const [i, k] of t.k.entries()) {
        if (k.on) {
          k.x += (t.x + t.word.indexOf('CATER'[i]) * t.s * 1.1 - k.x) * Math.min(1, dt * 6);
          k.v += g * dt;
          k.y += k.v * dt;
          if (k.y > t.fl - t.s) {
            k.y = t.fl - t.s;
            if (k.v > 220 * S) {
              winds.push({ x: k.x + t.s / 2, y: t.fl, r: t.s * 0.9, s: 0.9, t: 0.12, dx: 0, dy: -1, out: 1 });
              sound?.tap(i);
            }
            k.v = k.v > 120 * S ? -k.v * 0.22 : 0;
          }
        }
      }
      if (t.say === 'cat' || t.say === 'cater') {
        if (t.word !== (t.say === 'cat' ? 'CAT' : 'CATER')) {
          t.back = 0;
          if (t.word !== 'CAT' || t.say === 'cat') {
            spell(t.say.toUpperCase(), false);
          }
          t.word = t.say.toUpperCase();
        }
        const n = t.say === 'cat' ? 3 : 5;
        if (t.say === 'cater' && !t.k[4].on) {
          if (t.t > 0.35 && !t.k[3].on) Object.assign(t.k[3], { on: 1, y: t.fl - t.s * 2.6, v: 0 });
          if (t.t > 0.9) Object.assign(t.k[4], { on: 1, y: t.fl - t.s * 2.6, v: 0 });
        }
        if (t.t > (n === 3 ? 0.15 : 2.1)) {
          for (let i = 0; i < n; i++) {
            const k = t.k[i];
            if (!k.on) continue;
            k.on = 0;
            brush(k.x + t.s / 2, k.y + t.s / 2, t.s * 0.48, k.w ? M.snow : M.gold, 1, 4, 0, t.s * 0.48);
            bursts.push({
              x: k.x + t.s / 2,
              y: k.y + t.s / 2,
              v: t.s * (n === 5 ? 5.5 : 3.2),
              t: 0,
              k: 1,
              s: i * 7 + 1,
            });
          }
          winds.push({
            x: t.k[n >> 1].x + t.s / 2,
            y: t.fl,
            r: t.s * (n === 5 ? 4 : 2.4),
            s: 1,
            t: n === 5 ? 0.4 : 0.2,
            dx: 0,
            dy: 0,
            out: 1,
          });
          flash = Math.max(flash, n === 5 ? 0.22 : 0.08);
          t.say = 'wait';
          t.t = 0;
          sound?.chime(n);
        }
      } else if (t.say === 'wait' && t.t > 3.2) {
        const i = t.k.findIndex((k, j) => j < 3 && !k.on);
        t.word = 'CAT';
        if (i < 0) t.say = 'idle';
        else {
          Object.assign(t.k[i], { on: 1, y: t.fl - t.s * 2.6, v: 0 });
          t.t = 2.7;
        }
      }
      const f = t.f;
      if (f) {
        const want = t.say !== 'idle' ? 1 : 0.62 + 0.38 * Math.sin(1.2 + time * 0.22);
        const x = mix(f.x0, f.x1, want);
        t.walk += clamp(x - t.walk, -170 * S * dt, 170 * S * dt);
        const sz = (f.y1 - f.y0) / 2.25;
        t.jump += 1500 * S * dt;
        t.up = Math.min(0, t.up + t.jump * dt);
        const seat = tall && t.k[4].on && t.k[4].v === 0 ? -t.s : 0;
        if (t.up >= seat) {
          t.up += (seat - t.up) * Math.min(1, dt * 9);
          if (t.up > -0.5) t.up = 0;
          t.jump = 0;
        }
        fizz.set([
          t.walk,
          f.y1 - sz * 1.08 + t.up,
          sz,
          Math.sin(time * 5) * 0.5 + (Math.abs(x - t.walk) > 1 ? Math.sin(time * 9) * 0.6 : 0),
        ]);
      }
      t.k.forEach((k, i) => {
        tileU.set(
          k.on ? [Math.round(k.x), Math.round(k.y), Math.round(t.s), Math.round(t.s)] : [0, 0, 0, 0],
          i * 4,
        );
        tileC.set([i, k.w, 1, 0], i * 4);
      });
    }
    if (range && !still) heapUp(dt);
    for (const x of winds) x.t -= dt;
    winds = winds.filter((x) => x.t > 0).slice(-4);
    for (const b of bursts) b.t += dt;
    bursts = bursts.filter((b) => b.t < 2.6).slice(-8);
    flash *= Math.exp(-dt * 5.5);
    tilt += (tiltT - tilt) * Math.min(1, dt * 6);
  }

  function sim(n) {
    const r0 = Math.max(0, Math.floor(top - 90)),
      r1 = Math.min(H, Math.ceil(top + vh / C + (vh / C) * 0.42)),
      g = Math.sin(tilt);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, r0, W, r1 - r0);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    for (let q = 0; q < n; q++) {
      let a = A,
        b = B;
      const m = P.move;
      gl.useProgram(m);
      gl.uniform4i(m.u.uReg, 0, r0, W, r1);
      gl.uniform2f(m.u.uG, g, Math.cos(tilt));
      gl.uniform1i(m.u.uNw, winds.length);
      winds.forEach((x, i) => {
        wu.set([x.x, x.y, x.r, x.s], i * 4);
        wd.set([x.dx, x.dy, x.out, 0], i * 4);
      });
      if (winds.length) {
        gl.uniform4fv(m.u.uW, wu);
        gl.uniform4fv(m.u.uWd, wd);
      }
      const tl = tiles && near(1) ? 5 : 0;
      gl.uniform1i(m.u.uNt, tl);
      if (tl) gl.uniform4fv(m.u.uTile, tileU);
      for (let i = 0; i < 9; i++) {
        const o = [
          [0, 0],
          [1, 1],
          [1, 0],
          [0, 1],
        ][moves++ & 3];
        gl.uniform2i(m.u.uOff, ...o);
        gl.uniform1i(m.u.uT, moves & 0xfffff);
        sam(m, 'uS', a.t[0], 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, b);
        tri();
        [a, b] = [b, a];
      }
      const c = P.chem;
      gl.useProgram(c);
      gl.uniform4i(c.u.uReg, 0, r0, W, r1);
      gl.uniform1i(c.u.uT, tick++ + 555);
      gl.uniform1fv(c.u.uGrow, grow);
      gl.uniform1f(c.u.uLevel, range ? Math.min(1, level) : 0);
      if (range) gl.uniform2iv(c.u.uMix, mixU);
      gl.uniform1i(c.u.uNb, brushes.length);
      brushes.forEach((k, i) => {
        bu.set(k.slice(0, 4), i * 4);
        bp.set(k.slice(4), i * 4);
      });
      if (brushes.length) {
        gl.uniform4fv(c.u.uB, bu);
        gl.uniform4fv(c.u.uBp, bp);
      }
      gl.uniform1i(c.u.uNt, tl);
      if (tl) gl.uniform4fv(c.u.uTile, tileU);
      sam(c, 'uS', a.t[0], 0);
      sam(c, 'uH', HM.t[0], 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      tri();
      brushes = [];
    }
    gl.disable(gl.SCISSOR_TEST);
  }
  const lampU = new Float32Array(48),
    lampC = new Float32Array(36);
  function draw(relight = true) {
    const Lw = LE.w,
      Lh = LE.h,
      ox = -Math.round((Lw * 3 - W) / 2),
      oy = Math.floor((top - 62) / 48) * 48;
    gl.disable(gl.BLEND);
    if (relight || lit !== oy) {
      lit = oy;
      const p = P.lamp,
        on = w.lamps
          .filter((l) => l.y > top - 150 && l.y < top + vh / C + 150)
          .slice(0, 10)
          .map((l) => ({
            ...l,
            k: l.o ? 0.8 + 0.2 * Math.sin(time * 9 + l.x) + 0.15 * Math.sin(time * 23.7 + l.x * 2) : 1,
          }));
      if (star[3] && stage === 'fuse')
        on.push({
          x: star[0],
          y: star[1],
          r: star[2] * 1.3,
          c: [1.7, 1.05, 0.5],
          k: 0.7 + 0.3 * Math.random(),
        });
      if (flash > 0.02 && bomb && near(1))
        on.push({ x: bomb.x, y: bomb.y, r: bomb.r * 1.6, c: [4, 1.8, 0.6], k: flash * 1.6 });
      on.forEach((l, i) => {
        lampU.set([l.x, l.y, l.r, 1], i * 4);
        lampC.set(
          l.c.map((v) => v * l.k),
          i * 3,
        );
      });
      gl.useProgram(p);
      gl.uniform2f(p.u.uO, ox, oy);
      gl.uniform2f(p.u.uWH, W, H);
      gl.uniform1i(p.u.uNl, on.length);
      gl.uniform4fv(p.u.uLamp, lampU);
      gl.uniform3fv(p.u.uLampC, lampC);
      gl.uniform4fv(p.u.uAir, air);
      gl.uniform1i(p.u.uNt, tiles ? 5 : 0);
      gl.uniform4fv(p.u.uTile, tileU);
      sam(p, 'uS', A.t[0], 0);
      sam(p, 'uH', HM.t[0], 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, LE);
      gl.viewport(0, 0, Lw, Lh);
      tri();
      for (const t of LE.t) {
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      const r = P.rays;
      gl.useProgram(r);
      gl.uniform2f(r.u.uL, Lw, Lh);
      gl.uniform1i(r.u.uTop, 4);
      sam(r, 'uE', LE.t[0], 0);
      sam(r, 'uX', LE.t[1], 1);
      gl.viewport(0, 0, Lw * 2, Lh * 2);
      for (let i = 4; i >= 0; i--) {
        gl.uniform1i(r.u.uI, i);
        sam(r, 'uUp', LC[(i + 1) & 1].t[0], 2);
        gl.bindFramebuffer(gl.FRAMEBUFFER, LC[i & 1]);
        tri();
      }
    }
    const p = P.paint,
      hw = HDR.w,
      hh = HDR.h,
      px = vw / C / hw;
    gl.useProgram(p);
    sam(p, 'uS', A.t[0], 0);
    sam(p, 'uH', HM.t[0], 1);
    sam(p, 'uE', LE.t[0], 2);
    sam(p, 'uX', LE.t[1], 3);
    sam(p, 'uC', LC[0].t[0], 4);
    sam(p, 'uN', nz, 5);
    sam(p, 'uGl', glyphs, 6);
    gl.uniform2f(p.u.uO, ox, lit);
    gl.uniform2f(p.u.uL, Lw, Lh);
    gl.uniform2f(p.u.uView, 0, top);
    gl.uniform2f(p.u.uRes, hw, hh);
    gl.uniform2f(p.u.uWH, W, H);
    gl.uniform1f(p.u.uPx, px);
    gl.uniform1f(p.u.uTime, time % 1000);
    gl.uniform4fv(p.u.uCave, caveU);
    gl.uniform3fv(p.u.uPal, flat);
    gl.uniform4fv(p.u.uLow, lowL);
    gl.uniform1i(p.u.uNt, tiles ? 5 : 0);
    gl.uniform4fv(p.u.uTile, tileU);
    gl.uniform4fv(p.u.uTileC, tileC);
    gl.uniform4fv(p.u.uFizz, fizz);
    gl.uniform4fv(p.u.uDisc, disc);
    gl.uniform4fv(p.u.uStar, star);
    gl.bindFramebuffer(gl.FRAMEBUFFER, HDR);
    gl.viewport(0, 0, hw, hh);
    tri();
    if (bursts.length) {
      const d = P.dots;
      gl.useProgram(d);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform2f(d.u.uView, 0, top);
      gl.uniform2f(d.u.uRes, hw, hh);
      gl.uniform1f(d.u.uPx, px);
      for (const b of bursts) {
        gl.uniform4f(d.u.uFrom, b.x, b.y, b.v, 420 * S);
        gl.uniform1f(d.u.uAge, b.t);
        gl.uniform1f(d.u.uSeed, b.s % 10);
        gl.uniform1i(d.u.uKind, b.k);
        gl.drawArrays(gl.POINTS, 0, b.k ? 260 : 1500);
      }
      gl.disable(gl.BLEND);
    }
    gl.useProgram(P.down);
    let src = HDR.t[0];
    BL.forEach((b, i) => {
      sam(P.down, 'uT', src, 0);
      gl.uniform2f(P.down.u.uR, b.w, b.h);
      gl.uniform1f(P.down.u.uK, i ? 0 : 0.5);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      gl.viewport(0, 0, b.w, b.h);
      tri();
      src = b.t[0];
    });
    const q = P.post;
    gl.useProgram(q);
    sam(q, 'uT', HDR.t[0], 0);
    BL.forEach((b, i) => sam(q, 'uB' + i, b.t[0], i + 1));
    gl.uniform2f(q.u.uR, cv.width, cv.height);
    gl.uniform1f(q.u.uFlash, flash * 0.38);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    tri();
  }

  // ---- the hand ----
  let tool = 'sand',
    sound = null;
  const hands = new Map(),
    front = !band;
  const pick = (b) => {
    tool = b.dataset.tool;
    $('[data-tool]').forEach((e) => e.setAttribute('aria-pressed', e === b));
    root.dataset.hand = tool;
  };
  // the hills at the bottom are made of what fell from the rooms above, and on top of that whatever the visitor poured, in the order it was poured
  const FELL = [
      [M.rubble, 0, 3],
      [M.sand, 96, 3],
      [M.ash, 0, 1],
      [M.sand, 62, 4],
      [M.sand, 224, 1],
      [M.sand, 34, 3],
      [M.gold, 0, 1],
      [M.sand, 88, 4],
      [M.powder, 0, 1],
      [M.sand, 8, 3],
      [M.sand, 160, 2],
      [M.sand, 224, 1],
      [M.sand, 70, 3],
      [M.snow, 0, 2],
    ],
    LEFT = {
      water: [M.sand, 146],
      oil: [M.powder, 0],
      lava: [M.rubble, 0],
      acid: [M.sand, 192],
      seeds: [M.seed, 0],
      powder: [M.powder, 0],
      fire: [M.ash, 0],
      frost: [M.snow, 0],
    };
  const mine = [],
    keep = (k, dt) => {
      const m = mine.at(-1),
        h = k === 'sand' ? hue : 0;
      if (m && m.k === k && Math.abs(m.h - h) < 34) m.t += dt;
      else {
        mine.push({ k, h, t: dt });
        if (mine.length > 9) {
          const i = mine.reduce((a, b, j) => (b.t < mine[a].t && j < mine.length - 1 ? j : a), 0);
          mine.splice(i, 1);
        }
      }
      poured += dt;
    };
  const layers = () => {
    const out = [],
      add = (id, h, n) => {
        for (let i = 0; i < n; i++) out.push(id, h);
      },
      sum = mine.reduce((a, m) => a + m.t, 0),
      n = sum > 0.15 ? Math.max(mine.length, Math.round((20 * sum) / (sum + 3))) : 0,
      rest = 32 - n;
    let s = 0,
      c = 0;
    for (const [id, h, k] of FELL) {
      s += (k * rest) / 32;
      const v = Math.round(s) - c;
      c += v;
      add(id, h, v);
    }
    s = c = 0;
    mine.forEach((m, i) => {
      s += (m.t / sum) * n;
      const v = Math.max(i + 1, Math.round(s)) - c;
      c += v;
      add(...(LEFT[m.k] || [M.sand, m.h]), v);
    });
    mixU.set(out.slice(-64));
    built = poured;
    const e = document.querySelector('.mine');
    if (e) {
      const all = [...new Set(mine.map((m) => m.k))];
      if (n)
        e.textContent = `The top layers are the ${all.length > 1 ? all.slice(0, -1).join(', ') + ' and ' + all.at(-1) : all[0]} you poured.`;
    }
  };
  const pour = (x, y, dx, dy, dt) => {
    const X = x / C,
      Y = y / C + top;
    hue = (hue + dt * 13) % 256;
    if (tool === 'wind') {
      const l = Math.hypot(dx, dy),
        k = l > 0.5;
      winds.push({
        x: X,
        y: Y,
        r: 62 * S,
        s: 1.15,
        t: 0.09,
        dx: k ? dx / l : 0,
        dy: k ? dy / l : -1,
        out: 0,
      });
      sound?.hiss(0.5, 500);
      return;
    }
    if (tool === 'tilt') return;
    keep(tool, dt);
    const [id, mode] = HAND[tool],
      r = (mode ? 13 : tool === 'seeds' ? 7 : 8) * S;
    brush(
      X,
      Y,
      r,
      id,
      tool === 'seeds' ? 0.02 : mode ? 0.3 : tool === 'lava' ? 0.5 : 0.32,
      mode,
      tool === 'seeds' ? 30 : hue,
    );
    sound?.hiss(
      tool === 'fire' ? 0.7 : 0.4,
      { sand: 4200, water: 900, lava: 220, fire: 600, frost: 6500, powder: 3000 }[tool] || 1800,
    );
  };
  if (front) {
    $('[data-tool]').forEach((b) =>
      b.addEventListener('click', (e) => {
        pick(b);
        if (!e.detail && b.dataset.tool !== 'tilt') {
          for (let i = 0; i < 26; i++) setTimeout(() => pour(vw * 0.62, vh * 0.3, 0, 0, 0.03), i * 33);
        }
        if (b.dataset.tool === 'tilt') {
          tiltT = tiltT ? 0 : 0.5;
          b.setAttribute('aria-pressed', !!tiltT);
        }
      }),
    );
    const down = (e) => {
        if (e.button || e.target.closest('a,button,.tray') || still) return;
        if (
          e.pointerType === 'mouse' &&
          e.target.closest('p,li') &&
          getComputedStyle(e.target).userSelect !== 'none' &&
          e.detail > 1
        )
          return;
        hands.set(e.pointerId, { x: e.clientX, y: e.clientY, dx: 0, dy: 0, sx: e.clientX, t0: tiltT });
        if (e.pointerType === 'mouse') {
          e.preventDefault();
          getSelection()?.removeAllRanges();
        }
        wake();
      },
      up = (e) => {
        hands.delete(e.pointerId);
      };
    addEventListener('pointerdown', down);
    addEventListener('pointermove', (e) => {
      const h = hands.get(e.pointerId);
      if (!h) return;
      h.dx = h.dx * 0.6 + (e.clientX - h.x);
      h.dy = h.dy * 0.6 + (e.clientY - h.y);
      h.px = h.x;
      h.py = h.y;
      h.x = e.clientX;
      h.y = e.clientY;
      if (tool === 'tilt') tiltT = clamp(h.t0 + ((e.clientX - h.sx) / vw) * 1.8, -0.85, 0.85);
    });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    addEventListener('blur', () => hands.clear());
    addEventListener('keydown', (e) => {
      if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        tiltT = clamp(tiltT + (e.key === 'ArrowLeft' ? -0.2 : 0.2), -0.85, 0.85);
        wake();
      }
    });
    $('[data-fuse]').forEach((b) =>
      b.addEventListener('click', () => {
        if (stage === 'idle') light();
      }),
    );
    $('[data-take]').forEach((b) =>
      b.addEventListener('click', () => {
        if (tiles?.say === 'idle') {
          tiles.say = b.dataset.take;
          tiles.t = 0;
        }
      }),
    );
    const sb = document.querySelector('[data-sound]');
    sb?.addEventListener('click', () => {
      const on = sb.getAttribute('aria-pressed') !== 'true';
      sb.setAttribute('aria-pressed', on);
      sb.textContent = on ? 'Sound off' : 'Sound on';
      on ? (sound = noises(sound)) : (sound?.stop(), (sound = null));
    });
  }
  function noises() {
    const a = new (window.AudioContext || window.webkitAudioContext)(),
      out = a.createGain(),
      n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
      d = n.getChannelData(0);
    out.gain.value = 0.5;
    out.connect(a.destination);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    src.buffer = n;
    src.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.8;
    g.gain.value = 0;
    src.connect(f).connect(g).connect(out);
    src.start();
    const one = (freq, len, vol, type) => {
      const t = a.currentTime,
        e = a.createGain();
      e.gain.setValueAtTime(vol, t);
      e.gain.exponentialRampToValueAtTime(0.001, t + len);
      e.connect(out);
      if (type) {
        const o = a.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        o.connect(e);
        o.start();
        o.stop(t + len);
        return o;
      }
      const s = a.createBufferSource(),
        q = a.createBiquadFilter();
      s.buffer = n;
      q.type = 'lowpass';
      q.frequency.setValueAtTime(freq, t);
      q.frequency.exponentialRampToValueAtTime(60, t + len);
      s.connect(q).connect(e);
      s.start();
      s.stop(t + len);
    };
    return {
      hiss(v, fr) {
        const t = a.currentTime;
        f.frequency.setTargetAtTime(fr, t, 0.05);
        g.gain.cancelScheduledValues(t);
        g.gain.setTargetAtTime(v * 0.25, t, 0.03);
        g.gain.setTargetAtTime(0, t + 0.09, 0.08);
      },
      boom() {
        one(2400, 1.9, 1.1);
        one(70, 0.9, 0.9, 'sine').frequency.exponentialRampToValueAtTime(28, a.currentTime + 0.9);
      },
      tap(i) {
        one(420 + i * 90, 0.12, 0.25, 'triangle');
      },
      chime(n2) {
        for (let i = 0; i < n2; i++)
          setTimeout(() => one(520 * 2 ** ([0, 4, 7, 11, 12][i] / 12), 0.5, 0.22, 'triangle'), i * 60);
      },
      stop() {
        a.close();
      },
    };
  }

  // ---- time ----
  let last = 0,
    raf = 0,
    slow = 0,
    acc = 0,
    n = 0,
    warmed = new Set(),
    live = true;
  const place = () => {
    top = band ? 0 : clamp(scrollY / C, 0, Math.max(0, H - vh / C));
  };
  const step = (dt, ticks) => {
    time += dt;
    for (const h of hands.values()) {
      const s =
        h.px === undefined ? 1 : Math.min(4, 1 + Math.floor(Math.hypot(h.x - h.px, h.y - h.py) / (12 * S)));
      for (let i = 0; i < s; i++)
        pour(mix(h.px ?? h.x, h.x, (i + 1) / s), mix(h.py ?? h.y, h.y, (i + 1) / s), h.dx, h.dy, dt / s);
      h.px = h.x;
      h.py = h.y;
      h.dx *= 0.8;
      h.dy *= 0.8;
    }
    act(dt);
    if (ticks) sim(ticks);
  };
  function frame(t) {
    raf = 0;
    if (!live || document.hidden) return;
    const gap = Math.max(0, t - last),
      dt = clamp(gap / 1000, 0.004, 0.05);
    last = t;
    n++;
    if (gap < 1500 && n > 3) {
      slow = slow * 0.9 + gap * 0.1;
      if (n === 14 && slow > 42 && fine === 1) {
        fine = band ? 1.4 : 1.7;
        layout();
      } else if (gap < 1500 && slow > 30 && scale > 0.5 && n % 12 === 0) {
        scale = Math.max(0.5, scale * 0.84);
        size();
      }
    }
    place();
    acc = Math.min(acc + dt, 0.05);
    const k = clamp(Math.floor(acc * 60), 0, slow > 40 ? 1 : 3);
    acc -= k / 60;
    step(dt, k);
    draw(slow < 24 || n % 2 === 0);
    if (front && Math.abs(tilt) + Math.abs(tiltT) > 0.001)
      document.body.style.setProperty('--tilt', (tilt * 4.2).toFixed(2) + 'deg');
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!raf && live && !document.hidden && !still && pinned === null) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  const shot = () => {
    place();
    const i = front ? w.of(top + (vh / C) * 0.4) : 0;
    if (!warmed.has(i)) {
      warmed.add(i);
      for (let k = 0; k < 14; k++) step(0.03, 1);
    }
    draw();
  };
  layout();
  root.classList.add('lit');
  let rt = 0;
  addEventListener('resize', () => {
    const nw = band ? cv.clientWidth : root.clientWidth;
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (Math.abs(nw - wide) > 1 || band) {
        warmed.clear();
        layout();
      } else {
        vh = innerHeight;
        size();
      }
      if (still || pinned !== null) shot();
      else wake();
    }, 160);
  });
  if (still) {
    shot();
    if (front)
      addEventListener(
        'scroll',
        () => {
          if (!raf)
            raf = requestAnimationFrame(() => {
              raf = 0;
              shot();
            });
        },
        { passive: true },
      );
    document.title += pinned !== null || qs.has('still') ? ' ready' : '';
  }
  document.addEventListener('visibilitychange', wake);
  if (band)
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      wake();
    }).observe(cv);
  document.fonts?.ready.then(() => {
    if (front && Math.abs(document.body.scrollHeight / C - H) > 3) {
      layout();
      still && shot();
    }
  });
  if (pinned !== null) {
    const go = (v) => {
      const i = Math.min(acts.length - 1, Math.floor(v));
      scrollTo(0, mix(acts[i], acts[i + 1] ?? root.scrollHeight, v - i));
      place();
    };
    window.world = {
      run(k) {
        for (let i = 0; i < k; i++) step(1 / 30, 1);
        draw();
      },
      brush,
      pour: (x, y, t) => {
        tool = t || tool;
        pour(x, y, 0, 0, 0.03);
      },
      light,
      tiles: () => tiles,
      wind: (w2) => winds.push(w2),
      tilt: (v) => {
        tiltT = tilt = v;
      },
    };
    window.photograph = (v, k = 20) => {
      pinned = v;
      go(v);
      world.run(k);
      return C.toFixed(2) + ' ' + W + 'x' + H;
    };
    photograph(pinned, +(qs.get('warm') || 20));
    document.title += ' ready';
  } else wake();
}
const fail = (e) => {
  console.info('The grains could not start, so the page is showing its words alone. ' + e.message);
  root.classList.remove('js', 'lit');
};
function go() {
  if (!cv) return;
  if (!innerWidth || !innerHeight || !cv.clientWidth) {
    addEventListener('resize', go, { once: true });
    return;
  }
  start().catch(fail);
}
go();
