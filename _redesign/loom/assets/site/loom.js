// The loom. The page is one length of cloth: scrolling winds it up, and whatever has not been woven yet gets woven as it comes into sight.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { Draft, CLOTHS, PAL, I } from './draft.js';
import { VERT, spin, hang, BITS_V, BITS_F } from './shaders.js';

const root = document.documentElement,
  canvas = document.querySelector('.loom'),
  band = canvas.dataset.loom === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  pinned = q.has('u'),
  r = rng(5);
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
if (gl) begin();
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing its words on plain cloth.');
}

function begin() {
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    make = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
        p[t] = h;
      }
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      return p;
    };
  const look = (p) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(
        (
          gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) ||
          gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) ||
          gl.getProgramInfoLog(p)
        ).slice(0, 700),
      );
    const u = {},
      n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
    }
    return u;
  };
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    ),
    pSpin = make(VERT, spin(I.fuse)),
    pHang = make(VERT, hang(I.fuse)),
    pBits = make(BITS_V, BITS_F);
  let US, UH, UB;
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ib = gl.createBuffer();
  const tex = (min = gl.NEAREST, wrap = gl.CLAMP_TO_EDGE) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const tP = tex(),
    tA = tex(gl.LINEAR, gl.REPEAT),
    tB = tex(gl.LINEAR, gl.REPEAT),
    tW = tex(gl.LINEAR),
    fb = gl.createFramebuffer();
  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned ? 0.5 : 1,
    D = null,
    pitch = 4,
    side = 14,
    END = 0,
    beam = 0,
    labels = [],
    parts = [],
    ring = 0,
    WD = 0,
    have = [0, 0],
    fell = 0,
    t = 0,
    phone = false,
    bot = 54,
    top0 = 0;
  const m = { x: 0, y: 0, on: 0, vx: 0, vy: 0, down: null },
    glass = { x: 0, y: 0, s: 78, on: !band && innerWidth >= 640, held: false, zoom: 5 },
    holes = Array.from({ length: 6 }, () => ({ x: 0, y: 0, a: 0, h: 5, st: 0, t: 0 })),
    pull = { x: 0, y: 0, a: 0, tx: 0, ty: 0, v: 0, held: false },
    was = { x: 0, y: 0, a: 0 },
    ember = { x: 0, y: 0, k: 0 },
    bits = [];
  let burn = 0,
    flash = 0,
    wind = 0,
    cut = band ? 1 : 0,
    loomOut = 0,
    burnT = -3,
    cater = 0,
    caterT = 0,
    dirty = [];
  const shut = { x: 0, y: 0, dir: 1 },
    beat = { p: 1, len: 0.5, add: 0, rest: 0 };
  let reed = 1,
    shed = 0.3,
    sheds = 1;

  /* reading the page: how long the cloth is, where the labels and the woven words go */
  const at = (e) => {
    const b = e.getBoundingClientRect();
    return { x: b.left, y: b.top + top0, w: b.width, h: b.height };
  };
  function wordsIn(el, y0) {
    const out = [];
    for (const h of $('.woven', el)) {
      const cs = getComputedStyle(h),
        size = parseFloat(cs.fontSize) / pitch,
        font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`,
        walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());)
        for (const g of n.data.matchAll(/\S+/g)) {
          const R = document.createRange();
          R.setStart(n, g.index);
          R.setEnd(n, g.index + g[0].length);
          const b = R.getBoundingClientRect(),
            x = document.createElement('canvas').getContext('2d');
          x.font = font;
          const mt = x.measureText('Hg'),
            a = mt.fontBoundingBoxAscent ?? size * 0.9,
            d = mt.fontBoundingBoxDescent ?? size * 0.2;
          out.push({
            text: g[0],
            font,
            x: b.left / pitch,
            y: (b.top + top0 - y0 + b.height / 2) / pitch + (a - d) / 2,
          });
        }
    }
    return out;
  }
  function draft() {
    top0 = scrollY;
    phone = W < 640;
    pitch = band ? (phone ? 2.2 : 3) : phone ? 2.1 : W > 1700 ? 3.6 : 3;
    side = phone ? 7 : 16;
    beam = band ? 0 : 56;
    bot = 60;
    glass.s = phone ? 58 : 84;
    const nx = Math.ceil(W / pitch) + 1,
      max = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    parts = [];
    labels = [];
    if (band) {
      END = canvas.clientHeight - (phone ? 66 : 84);
      const ny = Math.ceil(END / pitch),
        word = canvas.dataset.word;
      D = new Draft(nx, ny);
      const e = {
        nx,
        narrow: phone,
        edge: phone ? 10 : 30,
        word: word || ' ',
        name: {
          x: nx * 0.5 - (word ? ny * 1.02 : 1) / 1,
          y: ny * 0.3,
          w: 0,
          h: ny * 0.46,
          t: ny * (phone ? 0.1 : 0.115),
          gap: 0,
        },
      };
      if (word) {
        const w = Math.min(nx * 0.8, ny * 1.75),
          h = Math.min(ny * 0.5, w * (phone ? 0.42 : 0.34));
        e.name = { x: (nx - w) / 2, y: (ny - h) * 0.56, w, h, t: h * (phone ? 0.145 : 0.2), gap: 0 };
      } else e.name.h = 0;
      CLOTHS.name(D, 0, ny, word ? e : { ...e, name: { x: -900, y: 0, w: 1, h: 1, t: 1, gap: 0 } });
    } else {
      const S = $('.cloth'),
        foot = document.querySelector('.after');
      END = at(foot).y;
      if (END / pitch > max) pitch = END / max + 0.01;
      const ny = Math.ceil(END / pitch);
      D = new Draft(nx, ny);
      const P = (v) => v / pitch;
      S.forEach((el, k) => {
        const b = at(el),
          y0 = Math.round(P(b.y)),
          y1 = k === S.length - 1 ? ny : Math.round(P(at(S[k + 1]).y)),
          kind = el.dataset.cloth,
          e = { nx, narrow: phone, words: wordsIn(el, y0 * pitch), kind, el, y0, n: y1 - y0 },
          box = (s) => {
            const h = el.querySelector(s);
            if (!h) return null;
            const z = at(h);
            return { x: P(z.x), y: P(z.y) - y0, w: P(z.w), h: P(z.h) };
          };
        e.art = box('.art');
        if (kind === 'name') {
          const n = box('.name'),
            gap = n.h * 0.1;
          e.edge = phone ? 11 : 38;
          e.name = {
            x: n.x,
            y: n.y,
            w: n.w,
            h: (n.h - gap) / 2 - 1,
            gap: gap + ((n.h - gap) / 2) * 0.0,
            t: Math.max(4, n.w * (phone ? 0.046 : 0.0315)),
          };
          e.name.gap = gap;
        }
        if (kind === 'bomb') {
          const s = box('.spark'),
            f = box('.fizz');
          e.spark = { x: s.x + s.w / 2, y: s.y + s.h / 2 };
          e.sway = phone ? 0.5 : 1;
          e.art2 = box('.tiles');
          e.tile = Math.min(e.art2.w / 5.6, e.art2.h);
          e.blur = phone ? 1.3 : 2;
          e.fizz = [f.x + f.w / 2, f.y + f.h * 0.5, f.h / 2.8];
          e.done = still && !pinned;
        }
        CLOTHS[kind](D, y0, e.n, e);
        parts.push(e);
      });
      labels = $('.label').map((el) => ({
        ...at(el),
        el,
        c: hexRGB(el.dataset.c || '#efe4cc'),
        k: +(el.dataset.k || 0),
      }));
    }
    gl.bindTexture(gl.TEXTURE_2D, tP);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, D.nx, D.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, D.a);
  }
  const hexRGB = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)),
    part = (k) => parts.find((p) => p.kind === k);
  const sendRows = (j0, j1) => {
    j0 = Math.max(0, j0 | 0);
    j1 = Math.min(D.ny, Math.ceil(j1));
    if (j1 <= j0) return;
    gl.bindTexture(gl.TEXTURE_2D, tP);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j0, D.nx, j1 - j0, gl.RGBA, gl.UNSIGNED_BYTE, D.a, j0 * D.nx * 4);
    dirty.push([0, j0 * pitch - 6, W, j1 * pitch + 6]);
  };

  /* spinning: only rows that have not been drawn yet, or that changed */
  const pal = (u) => {
    gl.uniform4fv(u.uPal, PAL);
    gl.uniform2i(u.uN, D.nx, D.ny);
    gl.uniform1f(u.uPitch, pitch);
    gl.uniform1f(u.uBurn, burn);
    const h = new Float32Array(24);
    holes.forEach((o, i) => h.set([o.x / pitch, o.y / pitch, o.a, o.h], i * 4));
    gl.uniform4fv(u.uHole, h);
  };
  function paint(x0, y0, x1, y1) {
    // in cloth pixels
    const a = Math.max(have[0], Math.floor(y0 * dpr)),
      b = Math.min(have[1], Math.ceil(y1 * dpr)),
      l = clamp(Math.floor(x0 * dpr), 0, WD),
      rr = clamp(Math.ceil(x1 * dpr), 0, WD);
    if (b <= a || rr <= l) return;
    gl.useProgram(pSpin);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, WD, ring);
    gl.disable(gl.BLEND);
    gl.enableVertexAttribArray(0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tP);
    gl.uniform1i(US.tP, 0);
    pal(US);
    const L = new Float32Array(56),
      T = new Float32Array(56);
    let n = 0;
    for (const o of labels)
      if (n < 14 && o.y < y1 + 40 && o.y + o.h > y0 - 40) {
        L.set([o.x, o.y, o.w, o.h], n * 4);
        T.set([...o.c, o.k], n * 4);
        n++;
      }
    gl.uniform4fv(US.uLab, L);
    gl.uniform4fv(US.uTint, T);
    for (let s = a; s < b;) {
      const m0 = ((s % ring) + ring) % ring,
        e = Math.min(b, s + ring - m0),
        m1 = m0 + e - s;
      gl.uniform4f(US.uBox, l / WD, m0 / ring, rr / WD, m1 / ring);
      gl.uniform4f(US.uArea, l / dpr, s / dpr, rr / dpr, e / dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      s = e;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const Y = () => (band ? 0 : scrollY);
  function cover() {
    const y = Y(),
      a = Math.floor((y - 24) * dpr),
      b = Math.min(a + ring, Math.ceil((y + H + 24) * dpr));
    if (have[1] <= a || have[0] >= b || have[1] === have[0]) {
      have = [a, b];
      paint(0, a / dpr, W, b / dpr);
      dirty = [];
      return;
    }
    if (b > have[1]) {
      const o = have[1];
      have = [Math.max(have[0], a), b];
      paint(0, o / dpr, W, b / dpr);
    }
    if (a < have[0]) {
      const o = have[0];
      have = [a, Math.min(have[1], b)];
      paint(0, a / dpr, W, o / dpr);
    }
    have = [Math.max(have[0], a), Math.min(have[1], b)];
    if (dirty.length) {
      for (const d of dirty.splice(0, 12)) paint(...d);
    }
  }
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    dpr = Math.min(devicePixelRatio, 2) * scale;
    canvas.width = WD = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    dpr = WD / W;
    ring = Math.ceil((H + 80) * dpr);
    for (const x of [tA, tB]) {
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, WD, ring, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tA, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tB, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    have = [0, 0];
  }

  /* the cloth gives: a small sheet of springs, stirred by the air and by your hand */
  const gx = 72,
    gy = 48,
    hgt = new Float32Array(gx * gy),
    vel = new Float32Array(gx * gy),
    out = new Float32Array(gx * gy * 4);
  let lastY = 0;
  function push(x, y, rad, f) {
    const cx = (x / W) * (gx - 1),
      cy = (y / H) * (gy - 1),
      rx = (rad / W) * gx,
      ry = (rad / H) * gy;
    for (let j = Math.max(1, (cy - ry * 2) | 0); j < Math.min(gy - 1, cy + ry * 2 + 1); j++)
      for (let i = Math.max(1, (cx - rx * 2) | 0); i < Math.min(gx - 1, cx + rx * 2 + 1); i++) {
        const a = (i - cx) / rx,
          b = (j - cy) / ry;
        vel[j * gx + i] += f * Math.exp(-(a * a + b * b));
      }
  }
  function waves(dt) {
    const y = Y(),
      d = Math.round(((y - lastY) / H) * (gy - 1));
    if (d) {
      lastY += (d * H) / (gy - 1);
      if (Math.abs(d) >= gy) {
        hgt.fill(0);
        vel.fill(0);
      } else
        for (const a of [hgt, vel]) {
          a.copyWithin(d > 0 ? 0 : -d * gx, d > 0 ? d * gx : 0, d > 0 ? gy * gx : (gy + d) * gx);
          if (d > 0) a.fill(0, (gy - d) * gx);
          else a.fill(0, 0, -d * gx);
        }
    }
    const n = 2,
      h = Math.min(dt, 0.034) / n,
      k = 900;
    for (let s = 0; s < n; s++) {
      for (let j = 1; j < gy - 1; j++)
        for (let i = 1; i < gx - 1; i++) {
          const o = j * gx + i;
          vel[o] +=
            ((hgt[o - 1] + hgt[o + 1] + hgt[o - gx] + hgt[o + gx] - 4 * hgt[o]) * k - hgt[o] * 14) * h;
          vel[o] *= 1 - 1.9 * h;
        }
      for (let o = 0; o < hgt.length; o++) hgt[o] = clamp(hgt[o] + vel[o] * h, -3, 3);
    }
    for (let j = 0; j < gy; j++)
      for (let i = 0; i < gx; i++) {
        const o = j * gx + i,
          l = i ? o - 1 : o,
          rr = i < gx - 1 ? o + 1 : o,
          u = j ? o - gx : o,
          v = j < gy - 1 ? o + gx : o;
        out[o * 4] = hgt[o];
        out[o * 4 + 1] = (hgt[rr] - hgt[l]) * 0.9;
        out[o * 4 + 2] = (hgt[v] - hgt[u]) * 0.9;
      }
    gl.bindTexture(gl.TEXTURE_2D, tW);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gx, gy, 0, gl.RGBA, gl.FLOAT, out);
  }
  const bit = (x, y, vx, vy, len, c, life, hot = 0) => {
    if (bits.length < 170)
      bits.push({ x, y, vx, vy, len, c, life, a: 0, r: r() * TAU, w: (r() - 0.5) * 5, hot });
  };
  const colourAt = (x, y, warp) => {
    const i = clamp((x / pitch) | 0, 0, D.nx - 1),
      j = clamp((y / pitch) | 0, 0, D.ny - 1),
      k = D.a[(j * D.nx + i) * 4 + (warp ? 0 : 1)];
    return [PAL[k * 4], PAL[k * 4 + 1], PAL[k * 4 + 2]].map((v) => Math.sqrt(v) * 0.85);
  };

  /* snip: the weft lets go, the hole runs, and then somebody darns it in gold */
  let nextHole = 0;
  function snip(x, y) {
    const o = holes[nextHole++ % 6];
    if (o.a) dirty.push([o.x - 230, o.y - 60, o.x + 230, o.y + 60]);
    Object.assign(o, { x, y, a: 0.01, h: 5 + r() * 3.5, st: 1, t: 0, max: (phone ? 13 : 19) + r() * 9 });
    const c = colourAt(x, y);
    for (let i = 0; i < 16; i++)
      bit(
        x + (r() - 0.5) * 60,
        y - Y() + (r() - 0.5) * 18,
        (r() - 0.5) * 160,
        -40 - r() * 120,
        5 + r() * 22,
        c,
        1.6 + r(),
      );
    push(x, y - Y(), 60, 26);
    clack(0.5, 1900);
  }
  function mend(dt) {
    for (const o of holes) {
      if (!o.st) continue;
      o.t += dt;
      const a = o.a;
      if (o.st === 1) {
        o.a = o.max * (1 - Math.exp(-o.t * 3.2));
        if (o.t > 2.6) {
          o.st = 2;
          o.t = 0;
        }
      } else if (o.st === 2) {
        if (o.t > 1) {
          o.st = 3;
          o.t = 0;
        }
      } else if (o.st === 3) {
        o.a = -(o.max + 1.5);
        o.st = 0;
      }
      if (a !== o.a && Math.abs(a - o.a) > 0.15) {
        const w = Math.max(Math.abs(a), Math.abs(o.a)) * pitch * 1.6 + 12;
        dirty.push([o.x - w, o.y - o.h * pitch - 12, o.x + w, o.y + o.h * pitch + 12]);
      }
    }
  }

  /* the fuse */
  function fuse(dt) {
    const e = part('bomb');
    if (!e?.fuse) return;
    const y0 = e.y0 * pitch,
      on = fell > y0 + e.n * pitch * 0.8 && Y() < y0 + e.n * pitch && Y() + H > y0;
    if (!on && burnT < 0) {
      ember.k = Math.max(0, ember.k - dt * 3);
      return;
    }
    if (still && !pinned) return;
    burnT += dt;
    const T0 = 8,
      N = e.fuse.length - 1;
    let b = clamp(burnT / T0);
    if (burnT > 0 && burnT < T0) {
      const p = e.fuse[Math.round((1 - b) * N)];
      ember.x = p[0] * pitch;
      ember.y = p[1] * pitch + y0;
      ember.k = 1;
      if (b - burn > 0.004) {
        burn = b;
        dirty.push([ember.x - 40, ember.y - 40, ember.x + 40, ember.y + 40]);
      }
      if (r() < dt * 40)
        bit(
          ember.x,
          ember.y - Y(),
          (r() - 0.5) * 170,
          -50 - r() * 150,
          2 + r() * 5,
          [3, 1.2 + r(), 0.3],
          0.3 + r() * 0.5,
          1,
        );
    } else if (burnT >= T0 && burnT - dt < T0) {
      const [x, y, s] = e.heart;
      ember.x = x * pitch;
      ember.y = y * pitch + y0;
      flash = 1;
      ember.k = 0;
      push(ember.x, ember.y - Y(), 90, 150);
      clack(1, 90, 1.1);
      wind = 1.6;
      for (let i = 0; i < 110; i++) {
        const a = r() * TAU,
          v = 90 + r() * 420;
        bit(
          ember.x + Math.cos(a) * 30,
          ember.y - Y() + Math.sin(a) * 30,
          Math.cos(a) * v,
          Math.sin(a) * v - 60,
          6 + r() * 26,
          r() < 0.5 ? [0.95, 0.32, 0.1] : r() < 0.5 ? [0.1, 0.1, 0.12] : [0.92, 0.88, 0.8],
          1.4 + r() * 1.6,
        );
      }
      damage(e, x, y, s);
    } else if (burnT > T0 + 3.4) repair(e, dt);
  }
  // after the bang the picture comes back wrong: rows slip sideways, then the loom sets them right one at a time
  let keep = null,
    row = 0;
  const slip = [
    [7, 11],
    [4, -23],
    [13, 6],
  ];
  let times = 0;
  function damage(e, x, y, s) {
    const [step, shift] = slip[times++ % 3];
    e.paint(...e.rows, 1);
    cater = 1;
    undo = 0;
    keep = D.a.slice(e.y0 * D.nx * 4, (e.y0 + e.n) * D.nx * 4);
    const j0 = Math.max(0, Math.min(e.rows[0], Math.floor(y - s * 2.1))),
      j1 = Math.min(e.n, Math.max(e.rows[1], Math.ceil(y + s * 2.1)));
    e.hurt = [j0, j1];
    row = j0;
    for (let j = j0; j < j1; j++) {
      const o = Math.round(Math.sin(j / step) * shift + (((j / step) | 0) % 3) * shift * 0.4);
      for (let i = 0; i < D.nx; i++) {
        const a = (i + o + D.nx) % D.nx,
          k = ((e.y0 + j) * D.nx + i) * 4,
          z = (j * D.nx + a) * 4,
          d = Math.hypot(i - x, j - y) / s;
        for (let c = 0; c < 3; c++) D.a[k + c] = keep[z + c];
        D.a[k + 3] = 0;
        if (d < 0.55 + 0.4 * Math.sin(i * 1.7) * Math.sin(j * 2.3) && (i * 7 + j * 5) % 3) {
          D.a[k + 1] = I.fuse;
          D.a[k + 3] = 1;
        }
      }
    }
    sendRows(e.y0 + j0, e.y0 + j1);
  }
  function repair(e, dt) {
    if (!keep) return;
    const n = Math.max(1, Math.round(dt * 34)),
      a = row,
      b = Math.min(e.hurt[1], row + n);
    D.a.set(keep.subarray(a * D.nx * 4, b * D.nx * 4), (e.y0 + a) * D.nx * 4);
    if (b >= e.hurt[1]) {
      D.a.set(keep, e.y0 * D.nx * 4);
      keep = null;
      burn = 0;
      burnT = -10;
      clack(0.4, 700);
      sendRows(e.y0, e.y0 + e.n);
    } else {
      sendRows(e.y0 + a, e.y0 + b);
      row = b;
      ember.k = 0;
    }
  }
  // the bang puts two letters in; before the next fuse is lit somebody unpicks them again
  let undo = 0;
  function unpick(dt) {
    const e = part('bomb');
    if (!e?.paint || !cater || keep || burnT < -3 || burnT > 7) return;
    const [a, b] = e.rows,
      k = Math.min(b, Math.max(undo, a) + Math.max(1, Math.round(dt * 90)));
    e.paint(Math.max(undo, a), k, 0);
    sendRows(e.y0 + Math.max(undo, a), e.y0 + k);
    undo = k;
    if (k === b) {
      cater = 0;
      undo = 0;
    }
  }

  /* sound: wood on wood, only when asked */
  let ac = null,
    loud = false,
    nb;
  function clack(v, f, long = 0.09) {
    if (!loud || !ac) return;
    const n = ac.currentTime,
      s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = nb;
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = 2.4;
    g.gain.setValueAtTime(v, n);
    g.gain.exponentialRampToValueAtTime(0.001, n + long);
    s.connect(b);
    b.connect(g);
    g.connect(ac.destination);
    s.start(n, r());
    s.stop(n + long + 0.02);
  }
  function sound(b) {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    loud = !loud;
    ac.resume();
    b.textContent = loud ? 'Sound off' : 'Sound on';
    b.setAttribute('aria-pressed', loud);
  }

  /* weaving */
  const fellAt = () => H * (phone ? 0.82 : 0.8),
    html = $('main, .after');
  function weaving(dt) {
    const y = Y(),
      want = Math.min(END, y + fellAt() + Math.min(18, beat.rest * 1.4));
    loomOut = clamp((y + fellAt() - END) / 150);
    cut = smooth(0.25, 1, loomOut);
    if (still || Math.abs(want - fell) > H * 1.1) fell = want;
    if (fell > want + 40) fell = Math.max(want, fell - (fell - want) * Math.min(1, dt * 14));
    fell = Math.max(fell, want - H * 0.42);
    const lag = want - fell;
    if (beat.p >= 1) {
      reed = mix(reed, 1, Math.min(1, dt * 7));
      beat.rest += dt;
      if (lag > pitch) {
        beat.p = 0;
        beat.add = Math.max(pitch * 2, lag > 60 ? lag * 0.4 : lag * 0.7);
        beat.len = lag > 90 ? 0.3 : 0.52;
        shut.dir *= -1;
        sheds *= -1;
        if (lag > 30) beat.rest = 0;
      }
    } else {
      const o = beat.p;
      beat.p = Math.min(1, beat.p + dt / beat.len);
      const p = beat.p,
        S = phone ? 0.7 : 1,
        rest = side + (phone ? 84 : 176),
        a = shut.dir > 0 ? rest : W - rest,
        z = W - a;
      shut.x = mix(a, z, smooth(0, 0.62, p));
      reed = p < 0.5 ? 1 : p < 0.74 ? 1 - smooth(0.5, 0.74, p) : smooth(0.74, 1, p);
      if (o < 0.74 && p >= 0.74) {
        fell = Math.min(want, fell + beat.add);
        push(W * (0.3 + r() * 0.4), clamp(fell - y - 30, 0, H), 200, -7);
        clack(0.5, 240, 0.12);
        if (r() < 0.7)
          bit(r() * W, fell - y + 10, (r() - 0.5) * 20, -10 - r() * 25, 4 + r() * 6, [0.8, 0.78, 0.7], 3);
      }
      if (o < 0.1 && p >= 0.1) clack(0.16, 1300, 0.05);
    }
    shed = mix(shed, sheds * (beat.p < 1 ? 1 : 0.25), Math.min(1, dt * 12));
    shut.y = fell + (phone ? 32 : 42);
    if (beat.p >= 1) {
      const e = side + (phone ? 84 : 176);
      shut.x = shut.dir > 0 ? W - e : e;
    }
  }
  function clip() {
    if (band) return;
    const F = fell;
    for (const e of html) {
      if (reduced || e.className === 'after') continue;
      const b = e.getBoundingClientRect().top + Y(),
        h = e.offsetHeight,
        v = cut > 0.2 ? 0 : Math.max(0, h - (F - b));
      const s = v ? `inset(0 -50vw ${v.toFixed(0)}px -50vw)` : '';
      if (e.dataset.c !== s) {
        e.style.clipPath = s;
        e.dataset.c = s;
      }
    }
  }

  function advance(dt) {
    t += dt;
    m.on = Math.max(0, m.on - dt);
    if (!band) weaving(dt);
    else {
      fell = END;
      cut = 1;
    }
    if (m.on > 0 && (m.vx || m.vy) && !glass.held) {
      push(m.x, m.y, 70, clamp(Math.hypot(m.vx, m.vy) * 0.16, 0, 12));
      m.vx = m.vy = 0;
    }
    if (r() < dt * 0.55) push(r() * W, r() * H, 170, (r() - 0.5) * 16);
    wind = Math.max(0, wind - dt * 0.5);
    flash = Math.max(0, flash - dt * 2.6);
    if (!pull.held && pull.a > 0) {
      pull.v += (-pull.a * 90 - pull.v * 7) * dt;
      pull.a += pull.v * dt;
      if (pull.a < 0) {
        was.x = pull.x;
        was.y = pull.y;
        was.a = 0.5;
        pull.a = 0;
        pull.v = 0;
        push(pull.x, pull.y - Y(), 60, 14);
      }
    }
    was.a = Math.max(0, was.a - dt * 0.16);
    if (!band) {
      mend(dt);
      fuse(dt);
      unpick(dt);
    }
    waves(dt);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.a += dt;
      if (b.a > b.life) {
        bits.splice(i, 1);
        continue;
      }
      const d = Math.exp(-dt * (b.hot ? 1.5 : 2.4));
      b.vx = b.vx * d + Math.sin(t * 2 + i) * 14 * dt;
      b.vy = b.vy * d + (b.hot ? 260 : 70) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.w * dt;
    }
    if (bits.length < 14)
      bit(
        r() * W,
        r() * H * 0.8,
        (r() - 0.5) * 10,
        -4 - r() * 8,
        1.5 + r() * 2.5,
        [0.62, 0.55, 0.44],
        6 + r() * 6,
      );
  }
  const arr = new Float32Array(170 * 8);
  function render() {
    if (!W) return;
    cover();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(pHang);
    gl.disable(gl.BLEND);
    gl.enableVertexAttribArray(0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    [tP, tA, tB, tW].forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
    });
    const U = UH,
      y = Y(),
      S = phone ? 0.7 : 1;
    gl.uniform1i(U.tP, 0);
    gl.uniform1i(U.tA, 1);
    gl.uniform1i(U.tB, 2);
    gl.uniform1i(U.tW, 3);
    pal(U);
    gl.uniform4f(U.uBox, 0, 0, 1, 1);
    gl.uniform2f(U.uR, W, H);
    const f = (n, ...v) => U[n] && gl['uniform' + v.length + 'f'](U[n], ...v),
      out = loomOut * H * 0.5;
    f('uDpr', dpr);
    f('uRing', ring);
    f('uY', y);
    f('uT', still ? 1.3 : t);
    f('uFell', fell);
    f('uEnd', END);
    f('uCut', cut);
    f('uBeam', beam);
    f('uSide', side);
    f('uReed', fell + 3 + mix(10, phone ? 74 : 84, reed) * 1 + out * 2);
    f('uShed', shed);
    f('uScale', S);
    f('uBand', band ? 1 : 0);
    f('uLoom', band || loomOut >= 1 ? 0 : 1);
    f('uFlash', flash);
    f('uBase', H - bot + out * 0.0);
    f('uWind', wind);
    f('uShut', shut.x, shut.y + out * 2, shut.dir, cut > 0.05 ? 0 : 1);
    const c = D ? weftColour() : [1, 1, 1];
    f('uShutC', ...c);
    f('uBg', ...BG);
    f('uGlass', glass.x, glass.y, glass.on ? glass.s : 0, glass.zoom);
    f('uPull', pull.x, pull.y, Math.max(0, pull.a), 0);
    f('uPull2', was.x, was.y, was.a, 0);
    f('uTip', pull.tx, pull.ty);
    f('uEmber', ember.x, ember.y, ember.k, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (bits.length && !still) {
      gl.useProgram(pBits);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      bits.forEach((b, i) => {
        const k = smooth(0, 0.15, b.a) * smooth(b.life, b.life * 0.6, b.a),
          h = b.hot ? 2 : 1;
        arr.set(
          [
            b.x,
            b.y,
            b.hot ? Math.atan2(b.vy, b.vx) : b.r,
            b.len,
            b.c[0] * k,
            b.c[1] * k,
            b.c[2] * k,
            b.hot ? 2 * k : k * 0.9,
          ],
          i * 8,
        );
      });
      gl.uniform2f(UB.uR, W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, bits.length * 8), gl.DYNAMIC_DRAW);
      for (const [i, o] of [
        [1, 0],
        [2, 16],
      ]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bits.length);
    }
    clip();
  }
  const BG = (() => {
    const c = getComputedStyle(document.body)
      .backgroundColor.match(/[\d.]+/g)
      .slice(0, 3)
      .map((v) => Math.pow(v / 255, 2.2));
    const inv = (v) => {
      let a = 0,
        b = 6;
      for (let i = 0; i < 30; i++) {
        const x = (a + b) / 2,
          k = x * 1.1;
        (k * (2.51 * k + 0.03)) / (k * (2.43 * k + 0.59) + 0.14) < v ? (a = x) : (b = x);
      }
      return a;
    };
    return c.map(inv);
  })();
  function weftColour() {
    const j = clamp((fell / pitch + 2) | 0, 0, D.ny - 1),
      i = (D.nx * 0.37) | 0,
      k = D.a[(j * D.nx + i) * 4 + 1];
    return [PAL[k * 4], PAL[k * 4 + 1], PAL[k * 4 + 2]];
  }
  const step = (dt) => {
    advance(dt);
    render();
  };

  /* your hands */
  const inGlass = (x, y) => glass.on && Math.max(Math.abs(x - glass.x), Math.abs(y - glass.y)) < glass.s + 8,
    onCloth = (x, y) => {
      const c = y + Y();
      return c < Math.min(fell, END) && x > side && x < W - side && c > beam;
    };
  let homed = false;
  function home() {
    const a = document.querySelector('.glass-spot');
    if (!a) {
      glass.on = false;
      return;
    }
    const b = a.getBoundingClientRect();
    if (!homed) {
      glass.x = b.left + b.width / 2;
      glass.y0 = b.top + scrollY + b.height / 2;
    }
    glass.y = glass.y0 - scrollY;
  }
  function hands() {
    const pg = document.querySelector('[data-do="glass"]');
    if (pg) pg.setAttribute('aria-pressed', glass.on);
    addEventListener(
      'pointermove',
      (e) => {
        const x = e.clientX,
          y = e.clientY + (band ? scrollY : 0);
        m.vx += x - m.x;
        m.vy += y - m.y;
        m.x = x;
        m.y = y;
        m.on = 0.5;
        if (glass.held) {
          glass.x = x + glass.dx;
          glass.y = y + glass.dy;
          glass.y0 = glass.y + scrollY;
          homed = true;
          if (still) redraw();
        } else if (pull.held) {
          const dx = x - m.down[0],
            dy = y - m.down[1],
            d = Math.hypot(dx, dy);
          pull.tx = x;
          pull.ty = y + Y();
          pull.a = Math.min(1.25, d / 130);
          if (d > 190) {
            pull.held = false;
            pull.a = 0;
            snip(pull.x, pull.y);
          }
        } else canvas.style.cursor = inGlass(x, y) ? 'grab' : '';
      },
      { passive: true },
    );
    canvas.addEventListener('pointerdown', (e) => {
      const x = e.clientX,
        y = e.clientY + (band ? scrollY : 0);
      m.down = [x, y];
      if (inGlass(x, y)) {
        glass.held = true;
        glass.dx = glass.x - x;
        glass.dy = glass.y - y;
        canvas.style.touchAction = 'none';
        canvas.setPointerCapture?.(e.pointerId);
        return;
      }
      if (still || !(band || onCloth(x, y))) return;
      Object.assign(pull, { x, y: y + Y(), a: 0.02, v: 0, tx: x, ty: y + Y(), held: true });
      push(x, y, 60, 16);
    });
    canvas.addEventListener(
      'touchstart',
      (e) => {
        const p = e.touches[0];
        if (inGlass(p.clientX, p.clientY)) e.preventDefault();
      },
      { passive: false },
    );
    const up = () => {
      glass.held = false;
      pull.held = false;
      canvas.style.touchAction = '';
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    for (const b of $('[data-do]'))
      b.addEventListener('click', () => {
        const d = b.dataset.do;
        if (d === 'sound') sound(b);
        if (d === 'snip') {
          const y = Y(),
            x = W * (0.25 + r() * 0.5);
          snip(x, y + H * (0.2 + r() * 0.4));
          if (still) {
            for (const o of holes)
              if (o.st) {
                o.a = -(o.max + 1.5);
                o.st = 0;
              }
            have = [0, 0];
            redraw();
          }
        }
        if (d === 'glass') {
          glass.on = !glass.on;
          if (glass.on) {
            glass.x = W * 0.5;
            glass.y = H * 0.42;
            glass.y0 = glass.y + scrollY;
            homed = true;
          }
          b.setAttribute('aria-pressed', glass.on);
          if (still) redraw();
        }
      });
    addEventListener('keydown', (e) => {
      if (!glass.on || !homed || !/^Arrow(Left|Right)$/.test(e.key)) return;
      glass.x = clamp(glass.x + (e.key === 'ArrowLeft' ? -14 : 14), 0, W);
      if (still) redraw();
    });
  }

  /* every frame */
  let last = 0,
    slow = 0,
    rq = 0;
  const redraw = () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      place();
      if (still) step(0);
    });
  };
  const place = () => {
    if (!homed) home();
    else if (!glass.held) glass.y = glass.y0 - scrollY;
  };
  function frame(now) {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > H + 40)) return;
    place();
    step(Math.min(0.05, raw));
    if (raw < 1.5) {
      if (raw > 1 / 36) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.4 && scale > 0.5) {
        slow = -1;
        scale = Math.max(0.5, scale * 0.82);
        fit();
        render();
      }
    }
  }
  let built = '',
    timer = 0;
  const rebuild = () => {
    fit();
    if (!W) return;
    draft();
    homed = homed && !band;
    home();
    have = [0, 0];
    fell = Math.min(END, Y() + fellAt());
    keep = null;
    burn = 0;
    burnT = -3;
    cater = 0;
    caterT = 0;
    holes.forEach((o) => {
      o.a = 0;
      o.st = 0;
    });
    built = W + 'x' + document.documentElement.scrollHeight;
  };
  const ready = () => {
    if (
      par &&
      !pinned &&
      [pSpin, pHang, pBits].some((p) => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))
    )
      return setTimeout(ready, 30);
    try {
      US = look(pSpin);
      UH = look(pHang);
      UB = look(pBits);
    } catch (e) {
      root.classList.remove('js');
      console.info('The loom would not start, so the page is showing its words on plain cloth.', e.message);
      return;
    }
    rebuild();
    if (!W) {
      addEventListener('resize', ready, { once: true });
      return;
    }
    hands();
    addEventListener('resize', () => {
      const w = canvas.clientWidth;
      if (w !== W || Math.abs(canvas.clientHeight - H) > 130) {
        rebuild();
        step(0);
      }
    });
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (built !== W + 'x' + document.documentElement.scrollHeight) {
          rebuild();
          step(0);
        }
      }, 60);
    }).observe(document.body);
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
    for (let i = 0; i < (pinned ? 4 : 1); i++) advance(0.03);
    step(0.016);
    if (pinned || still) canvas.style.transition = 'none';
    root.classList.add('lit');
    const stops = [...$('.cloth'), document.querySelector('.after')],
      go = (u) => {
        const a = clamp(Math.floor(u), 0, stops.length - 1),
          y = at2(stops[a]),
          z = stops[a + 1] ? at2(stops[a + 1]) : document.documentElement.scrollHeight;
        scrollTo({ top: y - (a ? 24 : 0) + (z - y) * (u - a), behavior: 'instant' });
      },
      at2 = (e) => e.getBoundingClientRect().top + scrollY;
    window.world = {
      run: (n) => {
        for (let i = 1; i < n; i++) {
          place();
          advance(0.05);
          if (dirty.length > 8) cover();
        }
        place();
        step(0.016);
      },
      snip,
      go,
      get state() {
        return { fell, burnT, cater, holes, scale };
      },
    };
    window.photograph = (u, w = 20) => {
      go(u);
      have = [0, 0];
      world.run(Math.max(2, w));
      return [0, 0];
    };
    if (pinned) {
      if (!band) photograph(+q.get('u'), +(q.get('warm') || 20));
      document.title += ' ready';
      return;
    }
    if (still) {
      addEventListener('scroll', redraw, { passive: true });
      return;
    }
    last = performance.now();
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (last = performance.now()));
  };
  ready();
}
