/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawings on one big page, the hatching, and the two pictures that need sharp edges: the name and the studio.
import { draw as stamp, loops } from '../marks.js';
import { gl, Program, picture, square } from './gl.js';
import { MAIN, SMALL } from './sheet.js';
import { drawings, draw } from './kinds.js';
import { pen } from './pen.js';
import { write } from '../kit/strokes.js';
import { rng, TAU, mix, clamp } from '../kit/shape.js';
export const LIST = drawings(MAIN);

const bits = [
  (p) =>
    p.l([
      [0, -0.8],
      [0, 0.8],
    ]) ||
    p.l([
      [-0.8, 0],
      [0.8, 0],
    ]),
  (p) => p.e(0, 0, 0.55),
  (p) => p.d(0, 0, 0.28),
  (p) =>
    p.l([
      [-0.6, -0.6],
      [0.6, 0.6],
    ]) ||
    p.l([
      [0.6, -0.6],
      [-0.6, 0.6],
    ]),
  (p) =>
    p.s([
      [-0.9, 0],
      [-0.45, -0.6],
      [0, 0],
      [0.45, 0.6],
      [0.9, 0],
    ]),
  (p) =>
    p.s(
      [
        [0, 0.8],
        [-0.8, 0.1],
        [-0.7, -0.6],
        [0, -0.3],
        [0.7, -0.6],
        [0.8, 0.1],
      ],
      { c: 1, f: 2 },
    ),
  (p) =>
    p.l(
      [
        [0, -0.9],
        [0.24, -0.24],
        [0.9, 0],
        [0.24, 0.24],
        [0, 0.9],
        [-0.24, 0.24],
        [-0.9, 0],
        [-0.24, -0.24],
      ],
      { c: 1, f: 1 },
    ),
  (p) =>
    p.l([
      [0.1, -0.9],
      [-0.4, 0.1],
      [0.2, 0],
      [-0.2, 0.9],
    ]),
  (p) => {
    for (const [a, b] of [
      [-0.5, 0.3],
      [0.1, -0.5],
      [0.5, 0.4],
    ])
      p.d(a, b, 0.17);
  },
  (p) =>
    p.s(Array.from({ length: 16 }, (_, i) => [Math.cos(i * 0.8) * i * 0.05, Math.sin(i * 0.8) * i * 0.05])),
  (p) =>
    p.l(
      [
        [-0.7, 0.6],
        [0, -0.7],
        [0.7, 0.6],
      ],
      { c: 1, f: 1 },
    ),
  (p) =>
    p.s(
      [
        [0, -0.9],
        [-0.55, 0.3],
        [0, 0.8],
        [0.55, 0.3],
      ],
      { c: 1, f: 1 },
    ),
  (p) => {
    p.l([
      [-0.8, 0],
      [0.8, 0],
    ]);
    p.l([
      [0.35, -0.45],
      [0.8, 0],
      [0.35, 0.45],
    ]);
  },
  (p) => {
    p.d(-0.3, -0.3, 0.13);
    p.d(0.3, -0.3, 0.13);
    p.s([
      [-0.5, 0.2],
      [0, 0.7],
      [0.5, 0.2],
    ]);
  },
  (p) => {
    for (let i = 0; i < 3; i++)
      p.l([
        [Math.cos(i * 1.047) * 0.8, Math.sin(i * 1.047) * 0.8],
        [-Math.cos(i * 1.047) * 0.8, -Math.sin(i * 1.047) * 0.8],
      ]);
  },
  (p) =>
    p.l(
      [
        [-0.6, -0.6],
        [0.6, -0.6],
        [0.6, 0.6],
        [-0.6, 0.6],
      ],
      { c: 1, f: 1 },
    ),
];
const sheet = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  return x;
};
const JOIN_F = `in vec2 vU; uniform sampler2D uA, uB, uC, uD; out vec4 col; void main(){ col = vec4(texture(uA, vU).r, texture(uB, vU).r, texture(uC, vU).r, texture(uD, vU).r); }`,
  V = `out vec2 vU; void main(){ vU = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(vU * 2. - 1., 0., 1.); }`;

// all the drawings: line in frame 0, line in frame 1, body 0, body 1. Drawn a few at a time; look() puts what is ready on the card
export class Page {
  constructor(cell) {
    this.cell = cell;
    this.w = cell * 32;
    this.h = cell * 16;
    // Keep one row of scratch paper for each ink, including while work
    // is split across frames. The finished sheet only lives on the card.
    this.x = [0, 1, 2, 3].map(() => sheet(this.w, cell));
    this.strips = this.x.map(() => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, this.w, cell);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      return t;
    });
    this.row = -1;
    this.inked = false;
    this.done = 0;
    this.t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, this.w, this.h);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.join = new Program(V, JOIN_F);
    this.order = Array.from({ length: MAIN + SMALL }, (_, i) => (i < SMALL ? MAIN + i : i - SMALL));
  }
  one(slot, how) {
    const k = this.cell;
    const row = slot >> 5;
    if (row !== this.row) {
      this.transfer();
      this.row = row;
      for (const x of this.x) x.fillRect(0, 0, this.w, k);
    }
    this.inked = true;
    this.x.forEach((x, i) => {
      x.save();
      x.beginPath();
      x.rect((slot % 32) * k, 0, k, k);
      x.clip();
      x.translate(((slot % 32) + 0.5) * k, k * 0.5);
      x.scale(k * 0.435, k * 0.435);
      x.shadowColor = '#fff';
      how(x, i & 1, i < 2 ? 'ink' : 'body');
      x.restore();
    });
  }
  more(ms) {
    const t = performance.now();
    while (this.done < this.order.length && performance.now() - t < ms) {
      const s = this.order[this.done++];
      if (s >= MAIN)
        this.one(s, (x, f, m) => {
          x.scale(0.9, 0.9);
          bits[s - MAIN](pen(x, s, f, m, 0.16));
        });
      else this.one(s, (x, f, m) => draw(x, LIST[s], f, m));
    }
    return this.done >= this.order.length;
  }
  transfer() {
    if (!this.inked) return;
    this.inked = false;
    const T = this.strips;
    for (let i = 0; i < T.length; i++) {
      gl.bindTexture(gl.TEXTURE_2D, T[i]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.x[i].canvas);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, this.row * this.cell, this.w, this.cell);
    gl.disable(gl.BLEND);
    this.join.use({ uA: T[0], uB: T[1], uC: T[2], uD: T[3] });
    square();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  look() {
    this.transfer();
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (this.done < this.order.length || !this.f) return;
    gl.deleteFramebuffer(this.f);
    this.f = null;
    for (const t of this.strips) gl.deleteTexture(t);
    for (const x of this.x) x.canvas.width = 1;
    this.strips = this.x = null;
  }
}
// biro shading that repeats: red = one way, green = crossed, blue = scribbled solid, the rest = how the ink skips
export function hatching() {
  const N = 512,
    r = rng(3),
    lay = (f) => {
      const x = sheet(N, N);
      x.lineCap = 'round';
      x.strokeStyle = '#fff';
      const line = (p) => {
        for (const a of [-N, 0, N])
          for (const b of [-N, 0, N]) {
            x.beginPath();
            p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] + a, q[1] + b));
            x.stroke();
          }
      };
      f(x, line);
      return x;
    };
  const run = (x, line, turn, gap, w) => {
    const n = Math.round(N / gap);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 7; k++) {
        const a = i * gap + (r() - 0.5) * gap * 0.5,
          b = (k * N) / 7 + r() * 30,
          l = 66 + r() * 30,
          y = a;
        x.lineWidth = w * (0.75 + r() * 0.5);
        x.globalAlpha = 0.72 + r() * 0.28;
        const p = Array.from({ length: 5 }, (_, j) => [b + (l * j) / 4, y + Math.sin(j * 0.9 + i) * 1.6]);
        line(
          p
            .map(([u, v]) => (turn ? [u - v, u + v] : [u + v * 1, v - u + 0]))
            .map(([u, v]) => [((u % N) + N) % N > -1 ? u : u, v]),
        );
      }
  };
  const A = lay((x, l) => run(x, l, 0, 14, 4)),
    B = lay((x, l) => {
      run(x, l, 0, 13, 4.4);
      run(x, l, 1, 15, 4);
    }),
    C = lay((x, l) => {
      x.fillStyle = '#ddd';
      x.fillRect(0, 0, N, N);
      for (let i = 0; i < 260; i++) {
        const a = r() * N,
          b = r() * N,
          t = r() * 0.5 + 0.5;
        x.globalAlpha = 0.75;
        x.lineWidth = 5;
        x.strokeStyle = r() < 0.16 ? '#8a8a8a' : '#fff';
        l(
          Array.from({ length: 9 }, (_, j) => [
            a + j * 5 * t + (j % 2 ? 46 : 0),
            b + (j % 2 ? -40 : 0) + j * 2.4,
          ]),
        );
      }
    });
  const im = A.createImageData(N, N),
    n = Array.from({ length: 3 }, (_, o) => {
      const s = 16 << (o * 2),
        v = Array.from({ length: s * s }, r);
      return (u, w) => {
        const a = (u * s) / N,
          b = (w * s) / N,
          i = Math.floor(a),
          j = Math.floor(b),
          f = a - i,
          h = b - j,
          q = (c, d) => v[(d % s) * s + (c % s)];
        return mix(mix(q(i, j), q(i + 1, j), f), mix(q(i, j + 1), q(i + 1, j + 1), f), h);
      };
    }),
    [pa, pb, pc] = [A, B, C].map((x) => {
      const pixels = x.getImageData(0, 0, N, N).data;
      x.canvas.width = 0;
      return pixels;
    });
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      im.data[i] = pa[i];
      im.data[i + 1] = pb[i];
      im.data[i + 2] = pc[i];
      im.data[i + 3] = 255 * clamp((n[0](x, y) * 0.25 + n[1](x, y) * 0.3 + n[2](x, y) * 0.45) * 1.9 - 0.1);
    }
  return { t: picture(im, { wrap: 'REPEAT', flat: true }) };
}

/* the name and the studio, one above the other on one canvas; see cat.js for what the colours mean */
const D = (t, g = 0, b = 0, a = 1) =>
  `rgba(${Math.round(t * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
const BOMB = [
    'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
    'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
    'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
  ],
  CRACK = 'M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z',
  SPARK =
    'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z';
export class Patch {
  constructor() {
    this.x = document.createElement('canvas').getContext('2d');
    this.size = [0, 0];
  }
  // rects: where the two pictures lie on the sheet; k = dots for each square
  shape(rects, k) {
    this.r = rects;
    this.rects = new Float32Array(rects.flat());
    this.k = k;
    const w = Math.max(...rects.map((r) => r[2] - r[0])) * k,
      h = Math.max(...rects.map((r) => r[3] - r[1])) * k;
    const c = this.x.canvas;
    this.half = Math.round(h);
    if (c.width !== Math.round(w)) c.width = Math.round(w);
    if (c.height !== this.half * 2) c.height = this.half * 2;
  }
  // draw picture n; f gets a pen measured in squares, from its own top left corner
  put(n, f) {
    const x = this.x,
      r = this.r[n],
      c = x.canvas;
    x.save();
    x.beginPath();
    x.rect(0, n * this.half, c.width, this.half);
    x.clip();
    x.clearRect(0, n * this.half, c.width, this.half);
    x.translate(0, n * this.half);
    x.scale(c.width / (r[2] - r[0]), this.half / (r[3] - r[1]));
    x.lineCap = x.lineJoin = 'round';
    f(x);
    x.restore();
  }
  look(all = false) {
    const c = this.x.canvas;
    if (!this.t || this.size[0] !== c.width || this.size[1] !== c.height) {
      if (this.t) gl.deleteTexture(this.t);
      this.t = picture(c);
      this.size = [c.width, c.height];
      return;
    }
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    // Only the bottom half of the margin changes with the chosen ink.
    const y = all ? 0 : this.half;
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, c.width, c.height - y, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
}
// block letters the way they get drawn in a margin: a fat face, an outline, and a side in red hatching. box is [x, y, w, h] in squares
export function block(
  x,
  lines,
  box,
  {
    fat = 0.2,
    side = [3, 3],
    face = [0.8],
    edge = [0.99],
    deep = [0.55, 1],
    tilt = 0,
    lead = 1.26,
    solid = 0,
    bare = 0,
    gap = 1.42,
  } = {},
) {
  const t = write(lines, { height: 1, gap: fat * gap, lead }),
    n = lines.length,
    W = t.box.w + fat,
    H = 1 + (n - 1) * lead + fat,
    sx = (box[2] - side[0]) / W,
    sy = (box[3] - side[1]) / H,
    s = Math.min(sx, sy),
    cx = box[0] + (box[2] - side[0]) / 2,
    cy = box[1] + (box[3] - side[1]) / 2,
    w = fat * s;
  const path = t.strokes.map((q, k) => {
    const p = new Path2D(),
      l = t.letters[t.of[k]],
      a = tilt * (((t.of[k] * 7) % 5) - 2) * 0.5,
      c = Math.cos(a),
      d = Math.sin(a),
      lx = cx + l.x * sx,
      ly = cy - l.y * sy;
    q.forEach(([u, v], i) => {
      const px = (u - l.x) * sx,
        py = -(v - l.y) * sy;
      p[i ? 'lineTo' : 'moveTo'](lx + px * c - py * d, ly + px * d + py * c);
    });
    return p;
  });
  const all = (col, wide, dx = 0, dy = 0) => {
      x.save();
      x.translate(dx, dy);
      x.strokeStyle = D(...col);
      x.lineWidth = wide;
      path.forEach((p) => x.stroke(p));
      x.restore();
    },
    e = Math.max(0.32, s * 0.022),
    m = Math.ceil(Math.max(...side) * 3);
  if (side[0] || side[1]) {
    for (let i = m; i > 0; i--) all(edge, w + e, (side[0] * i) / m, (side[1] * i) / m);
    for (let i = m; i > 0; i--) all(deep, w - e, (side[0] * i) / m, (side[1] * i) / m);
  }
  if (solid) all(face, w);
  else {
    all(edge, w + e * 1.6);
    if (!bare) all([0], w - e);
    all(face, w - e * (bare ? 1.2 : 3.4));
  }
  return { cx, cy, w: W * sx, h: H * sy };
}
export function bomb(x, cx, cy, size, { spark = 1, gone = 0 } = {}) {
  x.save();
  x.translate(cx, cy);
  x.scale(size / 64, size / 64);
  x.translate(-32, -32);
  const disc = (r, c) => {
    x.fillStyle = D(...c);
    x.beginPath();
    x.arc(32, 32, r, 0, TAU);
    x.fill();
  };
  disc(31.8, [0.98, 1, 1]);
  disc(30.6, [0]);
  disc(26.6, [0.98, 1, 1]);
  disc(25.8, [0.5, 1]);
  if (gone) {
    x.strokeStyle = D(0.9, 1, 1);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        r0 = 3 + ((i * 7) % 9),
        r1 = r0 + 4 + ((i * 5) % 11);
      x.lineWidth = 1.6 - (i % 3) * 0.4;
      x.beginPath();
      x.moveTo(28.5 + Math.cos(a) * r0, 36 + Math.sin(a) * r0);
      x.lineTo(28.5 + Math.cos(a) * r1, 36 + Math.sin(a) * r1);
      x.stroke();
    }
  } else {
    for (const p of BOMB) {
      x.strokeStyle = D(0);
      x.lineWidth = 3.4;
      x.stroke(new Path2D(p));
    }
    for (const p of BOMB) {
      x.fillStyle = D(1, 1, 1);
      x.fill(new Path2D(p));
    }
    x.fillStyle = D(0);
    x.fill(new Path2D(CRACK));
    x.strokeStyle = D(0.0);
    x.lineWidth = 1.8;
    x.beginPath();
    x.arc(28.5, 36, 12.6, 3.35, 4.1);
    x.stroke();
  }
  x.translate(47, 15.5);
  x.rotate(spark);
  x.scale(1.06, 1.06);
  x.translate(-47, -15.5);
  const s = new Path2D(SPARK);
  x.strokeStyle = D(0.98, 1, 1);
  x.lineWidth = 2.6;
  x.stroke(s);
  x.fillStyle = D(0);
  x.fill(s);
  x.restore();
}
// the bang: k goes 0 to 1
export function bang(x, cx, cy, r, k) {
  const star = (s, n, col, edge, w, t) => {
      x.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = (i * Math.PI) / n + t,
          R = s * (i % 2 ? 0.56 + 0.05 * Math.sin(i * 7) : 0.92 + 0.14 * Math.sin(i * 11));
        x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      x.closePath();
      x.fillStyle = D(...col);
      x.strokeStyle = D(...edge);
      x.lineWidth = w;
      x.fill();
      x.stroke();
    },
    e = 1 - (1 - Math.min(1, k * 3.2)) ** 3,
    o = r * e;
  star(o, 15, [0.8, 1], [0.99, 1, 1], r * 0.035, 0.1);
  star(o * 0.74, 13, [0.4, 1], [0.8, 1], r * 0.02, 0.3);
  star(o * 0.46, 11, [0], [0.99, 1, 1], r * 0.02, 0.2);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      d = r * e * (1.02 + (i % 5) * 0.07);
    x.strokeStyle = D(0.98, 1, 1);
    x.lineWidth = r * 0.022;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
    x.lineTo(cx + Math.cos(a) * d * 1.13, cy + Math.sin(a) * d * 1.13);
    x.stroke();
  }
}
// a letter tile
export function tile(x, c, cx, cy, s, turn = 0, red = 0) {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  const h = s / 2,
    q = s * 0.2,
    box = (o, col) => {
      x.fillStyle = D(...col);
      x.beginPath();
      x.roundRect(-h + o, -h + o, s - o * 2, s - o * 2, q - o * 0.6);
      x.fill();
    };
  for (let i = 6; i > 0; i--) {
    x.save();
    x.translate(i * s * 0.02, i * s * 0.02);
    box(0, [0.98, 1, 1]);
    x.restore();
  }
  box(0, [0.98, 1, 1]);
  box(s * 0.035, red ? [0.12, 1] : [0.12]);
  block(x, [c], [-h * 0.62, -h * 0.66, s * 0.64, s * 0.68], {
    fat: 0.27,
    side: [0, 0],
    face: [0.8, red],
    solid: 1,
  });
  x.restore();
}
// The big drawing in the margin. Thick blue outlines with a fan of narrow strokes along the side.
// Even a solid area resolves into hundreds of individual ink drawings as the reader goes closer.
export function margin(x, app, cx, cy, size, pen) {
  const colours = [
    [0.92, 1, 0],
    [0.94, 0, 0],
    [0.92, 0, 1],
  ];
  x.save();
  x.translate(cx, cy);
  x.scale(size / 100, size / 100);
  const outline = new Path2D();
  for (const ring of loops(app, 1.25)) {
    for (let i = 0; i < ring.length; i++) {
      const [u, v] = ring[i];
      const n = 0.09 * Math.sin(i * 1.42);
      outline[i ? 'lineTo' : 'moveTo'](100 * u + n, -100 * v + n * 0.3);
    }
    outline.closePath();
  }
  for (let k = 8; k >= 0; --k) {
    x.save();
    x.translate(k * 0.62, k * 0.72);
    x.lineWidth = 7.5;
    x.strokeStyle = D(1, 1, 1);
    x.stroke(outline);
    if (k) {
      x.lineWidth = 4.2;
      x.strokeStyle = D(0.57, ...colours[(pen + 2) % 3].slice(1));
      x.stroke(outline);
    }
    x.restore();
  }
  x.strokeStyle = D(0.02);
  x.lineWidth = 4;
  x.stroke(outline);
  x.fillStyle = D(...colours[pen]);
  stamp(x, app, 0, 0, 100);
  x.save();
  x.clip(outline, 'evenodd');
  x.strokeStyle = D(0.13);
  for (let j = -75; j <= 75; j += 5) {
    x.beginPath();
    x.moveTo(-60, j + 38);
    x.quadraticCurveTo(1, j + Math.sin(j), 60, j - 40);
    x.lineWidth = 0.62;
    x.stroke();
  }
  x.restore();
  x.restore();
}
