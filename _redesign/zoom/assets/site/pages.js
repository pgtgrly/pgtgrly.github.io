/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is printed in each world: the letters of its page, laid out for this window, and its program.
import { state } from './state.js';
import { lowPower } from './surface.js';
import * as G from './worlds.js';
import { write, ink } from './kit/strokes.js';
import words, { tiles as letterTiles } from './speller.js';
import { root, band, pinned0, still, TAN, canvas, stops } from './zoom.js';
import { gl, make, tex, frame } from './gpu.js';
import { place } from './fall.js';

/* letters as distances: draw them, then measure how far every point is from the nearest edge */
export const pad = document.createElement('canvas'),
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
      // getImageData returned a private copy. The outside and inside
      // distances need two scalar fields. Each pixel becomes a float as
      // soon as its mask byte has been read.
      B = new Float32Array(px.buffer, px.byteOffset, n);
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
    // Flip in place while combining the two distances.
    for (let y = 0; y < H / 2; y++)
      for (let i = 0; i < W; i++) {
        const j = y * W + i,
          l = (H - y - 1) * W + i;
        const d = Math.sqrt(B[j]) - Math.sqrt(A[j]);
        A[j] = (Math.sqrt(B[l]) - Math.sqrt(A[l])) / k;
        A[l] = d / k;
      }
    const t = tex(W, H, gl.R16F, gl.RED, gl.FLOAT, A);
    if (n > 256 * 256) pad.width = pad.height = 1;
    t.box = [box[0], box[1], 0.5 / box[2], 0.5 / box[3]];
    return t;
  };

export const P = {
    noise: make(G.NOISE),
    fibres: make(G.FIBRES),
    lens: make(G.LENS),
    down: make(G.DOWN),
    up: make(G.UP),
    film: make(G.FILM),
  },
  src = [G.W0, G.W1, G.W2, G.W3, G.W4, G.W5, G.W6],
  W = [];
export const want = (i) => W[i] || (W[i] = make(src[i]));
export let tName,
  tWord,
  vw = 0,
  vh = 0,
  asp = 1,
  tall = false,
  B = null,
  plan = [];
export const card = gl.getExtension('WEBGL_debug_renderer_info'),
  cpu = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
state.scale = pinned0 != null || still ? 1 : cpu ? 0.34 : 0.9;

/* where everything is. The words are laid out by the page; the pictures measure them and make room */
export const layout = () => {
  vw = canvas.clientWidth;
  vh = canvas.clientHeight;
  asp = vw / vh;
  tall = asp < 0.95;
  const roomy = band ? 1 : Math.max(1, (tall ? 0.462 : 1.5) / asp);
  const H = (tall ? [1, 1.72, 1.5, 1.74, 1.5, 1.75, 1.62] : [1, 1, 1, 1.3, 1, 1.45, 1]).map((h) => h * roomy);
  const rest = H.map((h) => ({ x: 0, y: 0, z: h / TAN }));
  plan = [];
  for (const s of stops) {
    s.style.transform = 'none';
    s.style.top = '';
  }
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
    low = !tall && !band && vh <= 480, // a phone held sideways: the name on the left, the words in a column of their own
    wide = low ? 1.28 * aw : Math.min(2 * (aw - m), tall ? 9 : 3.9),
    left = low ? m - aw : -wide / 2,
    cap = tall ? 0.46 : 0.72,
    t1 = write(words.name.split(/\s+/)[0].toUpperCase(), { gap: tall ? 0.36 : 0.33 }),
    t2 = write(words.name.split(/\s+/).slice(1).join('').toUpperCase(), { gap: tall ? 0.36 : 0.33 }),
    st = tall ? 0.044 : low ? 0.12 : 0.15,
    sx = (wide - st) / t1.box.w,
    x0 = left + st / 2,
    // The name clears the links by another 22 CSS pixels, even on a short screen.
    y1 = (tall ? 0.585 : 0.47) - (low || band ? 0 : (44 * roomy) / vh),
    y2 = y1 - cap - st - (tall ? 0.05 : 0.055),
    g2 = t2.box.w * sx,
    r0 = tall ? 0.038 : 0.086,
    stop = [x0 + g2 + st / 2 + r0 + (tall ? 0.035 : 0.07), y2 - cap / 2 - st / 2 + r0, r0];
  const box = [left + wide / 2, (y1 + y2) / 2, wide / 2 + 0.08, (y1 - y2) / 2 + cap / 2 + st / 2 + 0.08];
  // Web fonts and the bottom bar settling can move the lettering without
  // changing a single stroke of the drawing. Move the box, keep the texture.
  const stamp = wide.toFixed(4) + '/' + st;
  if (tName?.stamp === stamp) {
    tName.box[0] = box[0];
    tName.box[1] = box[1];
  } else {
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
    tName.stamp = stamp;
  }
  root.style.setProperty('--dot', vw / 2 + ((stop[0] + r0) * vh) / 2 / roomy + 'px');
  root.style.setProperty('--side', vw / 2 + ((left + wide) * vh) / 2 / roomy + 'px');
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
  const words1 = S(1)?.querySelector('.copy'),
    box1 = words1 ? spot(words1, 1) : [9, 9, 0.1, 0.1],
    fit = tall && words1 ? Math.max(0.6, Math.min(1, (1.57 - box1[1] - box1[3] - 0.1) / 1.41)) : 1,
    level = (y) => 1.57 + (y - 1.57) * fit,
    br = tall ? 0.5 * fit : 0.53,
    // Leave a clear pocket beside the top line of links when the
    // entire label can only just fit on the shortest phone.
    leftPocket = Math.max(0, Math.min(1, (0.78 - fit) / 0.18)),
    b = tall ? [-0.14 - 0.35 * leftPocket, level(0.91)] : [-asp * roomy * 0.48, 0.11],
    s1 = r0 / br,
    few = Math.min(1, 5 / Math.max(1, letterTiles.length)); // five tiles at full size, or more of them smaller
  const shortSide = !tall && !band && vh <= 550 && vw <= 950;
  const interval = 0.195 * few;
  plan[1] = {
    u: {
      uBomb: [...b, br, 0.1],
      uIn: [stop[0] - s1 * b[0], stop[1] - s1 * b[1], s1, 0],
      uArea: tall ? [0, 0, 1.75, 2.5] : [0, 0, 3.0, 1.95],
      uBox: box1,
      uStar: [b[0] + br * 1.46, b[1] + br * 1.24, 0.3],
      uBot: tall
        ? [0.31, level(0.52), 0.07 * fit, 0.2 * fit]
        : shortSide
          ? [b[0] - 0.6, -0.49, 0.08, 0.25]
          : [b[0] - 0.61, -0.8, 0.08, 0.26],
      uDog: tall
        ? [0.58, level(0.5), 0.07 * fit, 0.19 * fit]
        : shortSide
          ? [b[0] + 0.55, -0.49, 0.08, 0.25]
          : [b[0] + 0.76, -0.8, 0.08, 0.25],
      uWb: tName.box,
    },
    full: (c) => c.hx < plan[1].u.uArea[2] - 0.7 && c.hy < plan[1].u.uArea[3] - 0.75,
    front: 0.95,
    ap: 0.06,
    f: 0.12,
    tiles: tall
      ? { x: -0.55, y: level(0.31), d: 0.255 * few, s: 0.11 * few * fit }
      : shortSide
        ? {
            x: b[0] - 0.5 * (letterTiles.length - 1) * interval,
            y: -0.626,
            d: interval,
            s: 0.082 * few,
          }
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
  const label = lw.toFixed(4) + '/' + tall;
  if (tWord?.stamp !== label) {
    if (tWord) gl.deleteTexture(tWord);
    tWord = letters(
      (x, at, k) => tw.forEach((t, i) => ink(x, t, ...at(0, top - i * gapY), lx * k, lh * k, ls * k)),
      wb,
      896,
    );
    tWord.stamp = label;
  }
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
  for (let k = 0; D.length < 12 && k < 80; k++) {
    const q = [
      (rnd(k) * 2 - 1) * 1.7 * (tall ? 0.55 : 1),
      (rnd(k + 50) * 2 - 1) * 1.1 * (tall ? 1.4 : 1),
      0.025 + 0.05 * rnd(k + 9) ** 2,
    ];
    if (D.every((d) => Math.hypot(d[0] - q[0], d[1] - q[1]) > d[2] + q[2] + 0.06)) {
      D.push([...q, 0]);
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
export const build = () => {
  // Keep the full-resolution lens pass and its bloom pyramid within a
  // practical area on high-density displays.
  const budget = Math.sqrt(
      (lowPower && pinned0 == null ? 970000 : tall ? 2300000 : 3750000) / Math.max(1, vw * vh),
    ),
    scale = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6, budget) * state.scale,
    w = Math.max(16, Math.round(vw * scale)),
    h = Math.max(16, Math.round((w * vh) / vw));
  if (B?.w === w && B.h === h) return;
  canvas.width = w;
  canvas.height = h;
  if (B) for (const t of [B.c, B.k, ...B.chain.map((x) => x.t)]) gl.deleteTexture(t);
  if (B) for (const f of [B.f, ...B.chain.map((x) => x.f)]) gl.deleteFramebuffer(f);
  const c = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT),
    // The lens reads just one signed radius per pixel.
    red = !!gl.getExtension('EXT_color_buffer_float');
  let k = red ? tex(w, h, gl.R16F, gl.RED, gl.HALF_FLOAT) : tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
  let f = frame(c, k);
  if (red && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(f);
    gl.deleteTexture(k);
    k = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    f = frame(c, k);
  }
  B = { w, h, c, k, f, chain: [] };
  let x = w,
    y = h;
  for (let i = 0; i < 7 && x > 3 && y > 3; i++) {
    const t = tex(x, y, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    B.chain.push({ t, f: frame(t), w: x, h: y });
    x >>= 1;
    y >>= 1;
  }
};
