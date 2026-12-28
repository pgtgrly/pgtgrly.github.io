/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What isn’t rooted: where a finger points, what is lifted and dropped, the letters’ caps, spores and dust.
import { state } from './state.js';
import { rng } from './kit/shape.js';
import { frame, norm } from './see.js';
import { COLS, WIDE, ROWS } from './stuff.js';
import { tiles, list } from './speller.js';
import { draw } from './marks.js';
import { nameField, project, high, EYE, RAD, TR, CREW, puffAt, logAt } from './plant.js';
import { font } from './faces.js';
import { gl, vw, vh, asp, tall, L, M, HOME } from './stage.js';

/* where things are on the glass, and what a finger points at */
export const cam = { yaw: 0, pitch: 0, fov: 1, F: 0, R: 0, U: 0 },
  aim = (yaw, pitch, fov) => {
    Object.assign(cam, frame(yaw, pitch), { yaw, pitch, fov, ty: Math.tan(fov / 2) });
    cam.tx = cam.ty * asp;
  },
  ray = (nx, ny) => norm([0, 1, 2].map((i) => cam.F[i] + cam.R[i] * nx * cam.tx + cam.U[i] * ny * cam.ty)),
  onto = (v, p) => {
    const [x, y, w] = project(v, ...p);
    return [(x * 0.5 + 0.5) * vw, (0.5 - y * 0.5) * vh, vh / 2 / (w * Math.tan(v.fov / 2)), w];
  };
export const ground = (d) => {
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
export const meet = (nx, ny) => {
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
  if (list.length) {
    const p = puffAt();
    ball(p.at, p.r * 1.12, { puff: true });
  }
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
export const dyn = (kind, mesh, n) => {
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
    puff: dyn('solid', 'puff', 1),
    pod: dyn('solid', 'pod', 1),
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
export const caps = (() => {
  const f = nameField(asp, tall, HOME.nameRows),
    r = rng(23),
    out = [];
  aim(HOME.yaw, HOME.pitch, HOME.fov);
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
export const ND = 3700,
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

export const dot = (x, y, z, s, r, g, b, a) => {
  if (state.nd >= ND) return;
  const i = state.nd * 4;
  dA[i] = x;
  dA[i + 1] = y;
  dA[i + 2] = z;
  dA[i + 3] = s;
  dB[i] = r;
  dB[i + 1] = g;
  dB[i + 2] = b;
  dB[i + 3] = a;
  state.nd++;
};
export const glyphs = (() => {
  const c = document.createElement('canvas');
  c.width = 128 * WIDE;
  c.height = 128 * ROWS;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff';
  x.font = font(100, 700);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const cx = (i) => (i % WIDE) * 128 + 64,
    cy = (i) => Math.floor(i / WIDE) * 128 + 64;
  tiles.forEach(({ letter, i }) => x.fillText(letter, cx(i), cy(i) + 6));
  list.forEach((app, i) => draw(x, app, cx(i + COLS), cy(i + COLS), 126));
  const t = L.tex(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, { mip: true });
  L.bind(15, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  c.width = c.height = 1;
  return t;
})();
