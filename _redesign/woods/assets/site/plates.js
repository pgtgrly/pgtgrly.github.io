/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures the wood is made of: grown by a worker, then lit and developed a little at a time.
import { clamp, mix, smooth, rng, noise, TAU } from './kit/shape.js';
import { frame } from './see.js';
import { EYE, RAD, TR, PUFF, LOG, stoneAt, CAPS } from './plant.js';
import { SUN } from './woods.js';
import { gl, tall, phone, L, M, V, HOME, W, H, much, P } from './stage.js';
import { wake } from './scene.js';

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
export const FACES = [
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
export const room = new Map(),
  slot = (v) => {
    if (!room.has(v.id)) room.set(v.id, { v, things: null, plate: null, asked: false });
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
export const need = (s, wanted) => {
    if (s.asked || s.plate?.done) return;
    s.asked = true;
    s.wait = plantIt(s.v).then((out) => {
      if (wanted && !wanted(s.v)) {
        s.asked = false;
        return;
      }
      s.things = build(out);
      s.plate = L.plate(s.v.face == null ? W : 448, s.v.face == null ? H : 448, s.v.face != null);
      L.wipe(s.plate);
      wake();
    });
  },
  finish = (s) => {
    L.settle(s.plate, s.v.up);
    clear(s);
    s.asked = false;
    dirty.add(s.v.id);
  };
export const faces = [0, 1].map(() => {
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
export let based = 0;
export const cubeF = gl.createFramebuffer(),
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
export const light = (eve) => {
  const e = clamp(eve, 0, 1);
  return {
    tint: [0, 1, 2].map((i) => mix(1.05, [0.6, 0.7, 0.92][i] * 0.92, e ** 1.4)),
    wA: Array(3).fill(1.15 * (1 - smooth(0.25, 0.85, e))),
    wB: Array(3).fill(1.25 * smooth(0.28, 1, e)),
  };
};
export const develop = (s, eve, into) => {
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
export const cube = (s) => {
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
export const net = (() => {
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
  if ('filter' in y) {
    y.filter = 'blur(' + (N / 1024).toFixed(1) + 'px)';
    y.drawImage(c, 0, 0);
  } else {
    const half = document.createElement('canvas');
    half.width = half.height = Math.min(N, 512);
    half.getContext('2d').drawImage(c, 0, 0, half.width, half.width);
    y.imageSmoothingQuality = 'high';
    y.drawImage(half, 0, 0, N, N);
    half.width = half.height = 0;
  }
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, t);
  // The thread and the distance along it are the only channels sampled.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, b);
  b.width = b.height = c.width = c.height = 0;
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
})();
