/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Underground. The nest is one solid block of earth with rooms subtracted from it, cut open down the front.
import * as T from './kit/three.min.js';
import {
  clamp,
  mix,
  smooth,
  rng,
  noise,
  smin,
  smax,
  egg,
  hypot,
  stitch,
  nets,
  sampler,
  TAU,
} from './shape.js';
import { stand } from './insects.js';
import { levels, pieces, thrifty } from './lighter.js';
import { earth } from './look.js';
import { rock } from './land.js';
import { Ant } from './ants.js';

const V = (x = 0, y = 0, z = 0) => ({ x, y, z }),
  Q = [0, 0, 0, 1];
export const ROOM = {
  first: [1.5, -17, -2, 5.6, 3.1, 5],
  nursery: [-10, -34, -2.5, 9, 4.8, 6],
  garden: [10, -54, -3.4, 11.5, 7, 7],
  honey: [36, -67, -3, 10, 5.8, 6.5],
  a: [17, -27, -4, 4.4, 2.5, 3.6],
  b: [-25, -48, -4, 4.8, 2.8, 3.6],
  c: [-15, -66, -4, 5.2, 3, 4],
  d: [25, -41, -5, 3.6, 2.2, 3],
};
const TUN = [
  // tunnels, each a run of points; the last number is the radius
  [[0, 1, 0], [0.4, -7, -0.6], [0.2, -12, -1.2], [1, -16, -2], 1.35],
  [[-2, -18, -2], [-7.5, -21.5, -0.1], [-6.4, -25, 0.1], [-9.5, -28.4, 0], [-9, -32, -2.2], 1.1],
  [[5, -17.5, -2], [10, -19.6, -0.2], [12, -23, -0.3], [15.5, -26, -3], 1],
  [[19, -28, -3.4], [20.4, -33, -0.3], [23.4, -36.5, -0.4], [24.4, -40, -3.6], 0.95],
  [[24, -42, -4], [22.4, -46, -0.3], [18, -47.6, -0.2], [14, -50, -3], 1],
  [[-4, -35.5, -2.2], [1, -38.4, 0.1], [1.2, -42.4, 0.1], [5.6, -45.4, 0], [7, -49.5, -2.8], 1.2],
  [[-17, -36, -2.6], [-22, -38.6, -0.2], [-25.5, -42.4, -0.3], [-25, -46, -3], 0.95],
  [[-25, -50, -3.4], [-22.4, -55, -0.2], [-18, -59.4, -0.2], [-16, -64, -3], 0.95],
  [[-11, -66, -3.4], [-5, -64.4, -0.2], [-1.4, -61, -0.2], [2.4, -57.6, -2.8], 1],
  [[20, -56.4, -2.8], [23, -58.6, 0], [26.4, -59.4, 0.1], [30, -64, -2.4], 1],
  [[40, -63, -3], [47, -55, -3], [50, -40, -3], [53, -20, -3], 1.1],
];
const LO = [-44, -86, -13],
  CUT = 0.9,
  CELL = 0.5,
  N = [212, 172, 33];
const ROOMS = Object.values(ROOM),
  // every straight piece of a tunnel: where it begins, where it goes, that squared, and how wide it is
  PIECES = TUN.flatMap((t) =>
    t.slice(1, -1).map((b, i) => {
      const [x, y, z] = t[i],
        [dx, dy, dz] = [b[0] - x, b[1] - y, b[2] - z];
      return [x, y, z, dx, dy, dz, dx * dx + dy * dy + dz * dz, t.at(-1)];
    }),
  );
const hollow = (x, y, z) => {
  let d = 1e3;
  for (let i = 0; i < ROOMS.length; i++) {
    const q = ROOMS[i],
      a = q[0],
      b = q[1],
      c = q[2],
      r = q[3],
      s = q[4],
      t = q[5];
    if (Math.abs(x - a) > r + 4 || Math.abs(y - b) > s + 4) continue;
    let e = egg(x, y, z, a, b, c, r, s, t);
    const floor = b - s * 0.62;
    e = smax(e, (floor - y) * 0.9, 1.6);
    d = smin(d, e, 1.2);
  }
  for (let i = 0; i < PIECES.length; i++) {
    const p = PIECES[i],
      X = x - p[0],
      Y = y - p[1],
      Z = z - p[2],
      up = p[4];
    if (up > 0 ? Y > up + 3 || Y < -3 : Y > 3 || Y < up - 3) continue;
    const k = clamp((X * p[3] + Y * up + Z * p[5]) / p[6]);
    d = smin(d, hypot(X - p[3] * k, Y - up * k, Z - p[5] * k) - p[7], 1.1);
  }
  return d;
};
const solid = (x, y, z) => {
  const h = hollow(x, y, z),
    face = z - CUT - 0.5 * noise(x * 0.12, y * 0.12, 2) - 0.1 * noise(x * 0.8, y * 0.8, 5);
  let d = Math.max(-h, face);
  if (d > -3 && d < 3)
    d +=
      0.55 * noise(x * 0.38, y * 0.38, z * 0.38) * (h < 1.2 ? 1 : 0.25) +
      0.14 * noise(x * 1.25, y * 1.25, z * 1.25);
  return d;
};

export class Nest {
  constructor(look) {
    this.look = look;
    this.group = new T.Group();
    this.group.visible = false;
  }
  *dig() {
    const [nx, ny, nz] = N,
      g = new Float32Array(nx * ny * nz);
    // Blocks of four: one look into the middle, and point by point only where that is near a wall
    for (let k = 0; k < nz; k += 4)
      for (let j = 0; j < ny; j += 4) {
        for (let i = 0; i < nx; i += 4) {
          const d = solid(LO[0] + (i + 1.5) * CELL, LO[1] + (j + 1.5) * CELL, LO[2] + (k + 1.5) * CELL),
            near = Math.abs(d) < 2.8;
          for (let z = k; z < Math.min(nz, k + 4); z++)
            for (let y = j; y < Math.min(ny, j + 4); y++)
              for (let x = i, at = (z * ny + y) * nx + i; x < Math.min(nx, i + 4); x++, at++)
                g[at] = near ? solid(LO[0] + x * CELL, LO[1] + y * CELL, LO[2] + z * CELL) : d;
        }
        if (j % 32 === 28) yield;
      }
    this.s = sampler({ g, nx, ny, nz, min: LO, cell: CELL });
    yield;
    const r = stitch(g, nx, ny, nz, LO, CELL, this.s.at, 0.3);
    yield;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(r.pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(r.nor, 3));
    geo.setIndex(new T.BufferAttribute(r.idx, 1));
    const mat = earth(this.look, {
      kind: 'tri',
      scale: 0.19,
      wet: 0.5,
      key: 'nest',
      extra: `float band=vW.y+3.*wn(vec3(vW.x*.06,1.,3.));vec3 clay=mix(vec3(1.35,1.14,.95),vec3(1.72,1.16,.76),smoothstep(-8.,-34.,band));clay=mix(clay,vec3(1.5,1.2,.93),smoothstep(-44.,-66.,band));diffuseColor.rgb*=clay;float inside=smoothstep(.6,-3.5,vW.z);extraO*=mix(1.,.5,inside);diffuseColor.rgb*=mix(.92,1.,inside);`,
    });
    // in squares, so that only the rooms near the camera are drawn
    pieces(geo, 14, (g) => {
      const m = new T.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      this.group.add(m);
    });
    yield;
    // stones caught in the cut face, and roots coming down through the rooms
    const R = rng(8),
      M = new T.Matrix4(),
      q = new T.Quaternion(),
      E = new T.Euler(),
      stone = new T.MeshStandardMaterial({ roughness: 0.75 }),
      shape = levels([3, 2, 1].map((n) => rock(12, n))),
      // the few large ones are the finest, and the upper and the lower half are drawn apart
      lots = [0, 0, 1, 1].map((level) => thrifty(new T.InstancedMesh(shape, stone, 150), level)),
      C = new T.Color();
    for (const st of lots) st.count = 0;
    let c = 0;
    for (let t = 0; t < 900 && c < 150; t++) {
      const x = mix(-40, 58, R()),
        y = mix(-84, -2, R()),
        s = 0.25 + 1.5 * R() ** 3;
      if (hollow(x, y, CUT) < s + 0.5) continue;
      M.compose(
        new T.Vector3(x, y, CUT - s * 0.45),
        q.setFromEuler(E.set(R() * 6, R() * 6, R() * 6)),
        new T.Vector3(s, s * 0.8, s * 0.75),
      );
      const k = 0.5 + R() * 0.6,
        st = lots[(s > 0.7 ? 0 : 2) + (y > -42 ? 0 : 1)];
      st.setMatrixAt(st.count, M);
      st.setColorAt(st.count++, C.setRGB(0.42 * k, 0.34 * k, 0.27 * k));
      c++;
    }
    for (const st of lots) {
      if (!st.count) continue;
      st.castShadow = st.receiveShadow = true;
      st.computeBoundingSphere();
      this.group.add(st);
    }
    yield;
    const root = new T.MeshStandardMaterial({ color: '#a88560', roughness: 0.75 });
    for (let i = 0; i < 44; i++) {
      const k = Object.values(ROOM)[i % 4],
        x = k[0] + (R() - 0.5) * k[3] * 1.8,
        z = k[2] + (R() - 0.85) * k[5] * 0.8,
        top = k[1] + k[4] + 1.5,
        len = 3 + R() * k[4] * 1.4,
        pts = Array.from(
          { length: 9 },
          (_, j) =>
            new T.Vector3(
              x + noise(j * 0.8, i, 1) * j * 0.16,
              top - (len * j) / 8,
              z + noise(j * 0.8, i, 7) * j * 0.14,
            ),
        ),
        rr = 0.016 + R() * R() * 0.055,
        tg = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, rr, 5),
        tp = tg.attributes.position,
        tn = tg.attributes.normal;
      for (let v = 0; v < tp.count; v++) {
        const k = Math.floor(v / 6) / 28,
          s = rr * (0.92 * k + 0.1 * Math.sin(k * 40 + i));
        tp.setXYZ(v, tp.getX(v) - tn.getX(v) * s, tp.getY(v) - tn.getY(v) * s, tp.getZ(v) - tn.getZ(v) * s);
      }
      const m = new T.Mesh(tg, root);
      m.castShadow = m.receiveShadow = true;
      this.group.add(m);
      if (i % 12 === 11) yield;
    }
  }
  // the wall nearest to p
  snap(p, n) {
    const s = this.s;
    for (let i = 0; i < 2; i++) {
      const d = s.at(p.x, p.y, p.z);
      s.slope(p.x, p.y, p.z, n);
      const k = clamp(d, -0.6, 0.6);
      p.x -= n.x * k;
      p.y -= n.y * k;
      p.z -= n.z * k;
    }
  }
  drop(x, y, z, down = -1) {
    const p = V(x, y, z);
    for (let i = 0; i < 60; i++) {
      if (this.s.at(p.x, p.y, p.z) < 0.12) break;
      p.y += down * 0.2;
    }
    const n = V();
    this.snap(p, n);
    return { p, n };
  }
}

/* ---------- small pale things ---------- */
const milk = (color = '#f2e6c8', glow = 0.16) => {
  const m = new T.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    sheen: 0.3,
  });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*${glow.toFixed(2)}*(.35+.65*saturate(dot(normal,directionalLights[0].direction)*.5+.5))*vec3(1.,.82,.6);\n#endif`,
    );
  };
  return m;
};
function grubGeo() {
  const P = [],
    I = [],
    n = 16,
    m = 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = (t - 0.5) * 2.3,
      r =
        0.19 *
        Math.pow(Math.sin(Math.PI * clamp(0.05 + t * 0.92)), 0.6) *
        (0.72 + 0.5 * t) *
        (1 + 0.07 * Math.cos(t * n * 2.6)),
      cx = 0,
      cy = 0.42 * Math.cos(a) - 0.26,
      cz = 0.42 * Math.sin(a);
    for (let j = 0; j < m; j++) {
      const b = (j / m) * TAU,
        u = Math.cos(b) * r,
        v = Math.sin(b) * r;
      P.push(cx + u, cy + v * Math.cos(a), cz + v * Math.sin(a));
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j,
        b = i * m + ((j + 1) % m);
      I.push(a, a + m, b, b, a + m, b + m);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
export class Lots {
  // many of one shape, placed by hand each frame or once
  constructor(parent, geo, mat, cap, shadow = true) {
    const m = (this.m = new T.InstancedMesh(geo, mat, cap));
    if (geo.spans) thrifty(m);
    m.count = 0;
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(m);
    this.M = new T.Matrix4();
    this.q = new T.Quaternion();
    this.p = new T.Vector3();
    this.s = new T.Vector3();
    this.cap = cap;
  }
  begin() {
    this.m.count = 0;
    return this;
  }
  add(x, y, z, sx, sy = sx, sz = sx, q = null) {
    const i = this.m.count;
    if (i >= this.cap) return i;
    q ? this.q.set(q[0], q[1], q[2], q[3]) : this.q.identity();
    this.M.compose(this.p.set(x, y, z), this.q, this.s.set(sx, sy, sz));
    this.m.setMatrixAt(i, this.M);
    this.m.count = i + 1;
    return i;
  }
  tint(i, r, g, b) {
    this.m.setColorAt(i, COL.setRGB(r, g, b));
    return this;
  }
  end() {
    this.m.visible = this.m.count > 0;
    this.m.instanceMatrix.needsUpdate = true;
    if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
  }
  // for what never moves again: left out when it's off screen
  settle() {
    this.end();
    this.m.computeBoundingSphere();
    this.m.frustumCulled = true;
  }
}
const COL = new T.Color();
const wander = (a, dt, surf, home, reach, speed, pull = 1) => {
  a.t = (a.t || 0) - dt;
  if (a.t < 0) {
    a.t = 0.8 + Math.random() * 2.4;
    a.turnBy = (Math.random() - 0.5) * 2.4;
    a.pause = Math.random() < 0.3;
  }
  if (a.pause) {
    a.rest(dt);
    surf.snap(a.p, a.n);
    return;
  }
  const { d, n, p } = a,
    sx = n.y * d.z - n.z * d.y,
    sy = n.z * d.x - n.x * d.z,
    sz = n.x * d.y - n.y * d.x,
    k = a.turnBy * 0.55,
    hx = home[0] - p.x,
    hy = home[1] - p.y,
    hz = home[2] - p.z,
    far = Math.hypot(hx, hy, hz),
    g = (smooth(reach * 0.7, reach, far) * 3 * pull) / (far || 1);
  a.step(
    dt,
    surf,
    d.x + sx * k + hx * g,
    d.y + sy * k + hy * g,
    d.z + sz * k + hz * g - (p.z > 0.2 ? 0.9 : 0),
    speed,
    4,
  );
};

/* ---------- traffic in the tunnels ---------- */
export class Traffic {
  constructor(nest, n = 80) {
    this.nest = nest;
    this.ants = [];
    const R = rng(33),
      runs = TUN.slice(0, 10).map((t) => t.slice(0, -1));
    const busy = [0, 1, 1, 1, 2, 3, 4, 5, 5, 5, 6, 7, 8, 9, 9];
    for (let i = 0; i < n; i++) {
      const a = new Ant('atta', 0.72 + 0.4 * R(), R() * 10),
        run = runs[busy[i % busy.length]];
      a.run = run;
      a.i = 1 + ((R() * (run.length - 1)) | 0);
      a.dir = R() < 0.5 ? 1 : -1;
      const f = run[a.i - 1],
        t = run[a.i],
        k = R(),
        an = R() * TAU;
      a.p.x = mix(f[0], t[0], k) + Math.cos(an) * 0.8;
      a.p.y = mix(f[1], t[1], k);
      a.p.z = Math.min(0.2, mix(f[2], t[2], k) - Math.abs(Math.sin(an)) * 0.8);
      a.speed = 1.6 + R() * 1.4;
      a.leaf = R() < 0.3 ? 0.75 : 0;
      a.lean = R() - 0.5;
      nest.snap(a.p, a.n);
      this.ants.push(a);
    }
  }
  update(dt, y) {
    for (const a of this.ants) {
      if (Math.abs(a.p.y - y) > 26) {
        a.hide = true;
        continue;
      }
      a.hide = false;
      const w = a.run[a.i],
        dx = w[0] - a.p.x,
        dy = w[1] - a.p.y,
        dz = w[2] - a.p.z,
        l = Math.hypot(dx, dy, dz);
      if (l < 1.9) {
        a.i += a.dir;
        if (a.i < 0 || a.i >= a.run.length) {
          a.dir *= -1;
          a.i += a.dir * 2;
          a.leaf = a.dir > 0 && Math.random() < 0.4 ? 0.75 : 0;
        }
      }
      a.swing = (a.swing || a.seed) + dt;
      const s = Math.sin(a.swing * 1.3) * 0.35;
      a.step(
        dt,
        this.nest,
        dx / l + a.n.z * s,
        dy / l,
        dz / l - a.n.x * s - (a.p.z > 0.3 ? 0.8 : 0),
        a.speed,
        5,
      );
    }
  }
  draw(herd, bits, t) {
    for (const a of this.ants)
      if (!a.hide) {
        a.draw(herd);
        if (a.leaf) bits.held(a, a.leaf, a.lean, t);
      }
  }
}

/* ---------- day one: a queen by herself ---------- */
export class First {
  constructor(nest) {
    this.nest = nest;
    const [x, y, z] = ROOM.first;
    this.at = nest.drop(x + 0.3, y, z + 0.6);
    const a = (this.queen = new Ant('queen', 3.1, 0.37));
    Object.assign(a.p, this.at.p);
    Object.assign(a.n, this.at.n);
    a.d = V(0.82, 0, 0.57);
    this.g = new T.Group();
    nest.group.add(this.g);
    this.eggs = new Lots(this.g, new T.SphereGeometry(1, 14, 10), milk('#fbf3dd', 0.22), 60);
    this.puff = new T.Mesh(fluff(0.55, 3, 0.1), fungusMaterial());
    this.puff.castShadow = this.puff.receiveShadow = true;
    const f = nest.drop(x + 3.2, y, z + 2.2);
    this.puff.position.set(f.p.x, f.p.y + 0.25, f.p.z);
    this.g.add(this.puff);
    this.pile = nest.drop(x + 2.4, y, z + 2.9).p;
    this.kids = Array.from({ length: 5 }, (_, i) => {
      const k = new Ant('atta', 0.52, i * 0.71 + 0.2);
      const s = nest.drop(x + 1.6 + i * 0.5, y, z + 2.4 - i * 0.3);
      Object.assign(k.p, s.p);
      Object.assign(k.n, s.n);
      k.o.pale = 0.55;
      return k;
    });
    this.t = 0;
  }
  update(dt, u) {
    this.t += dt;
    const a = this.queen,
      w = Math.sin(this.t * 0.37),
      go = Math.max(0, Math.sin(this.t * 0.23)) * 0.5;
    a.o.gaster = 0.08 * Math.sin(this.t * 0.9);
    a.o.jaw = 0.15 + 0.12 * Math.sin(this.t * 1.4);
    a.o.touch = 0.6;
    a.o.pitch = 0.12 + 0.08 * Math.sin(this.t * 0.7);
    const tx = this.pile.x - a.p.x,
      tz = this.pile.z - a.p.z;
    if (go > 0.3) a.step(dt, this.nest, tz * w + tx * 0.4, 0, -tx * w + tz * 0.4, 0.28, 0.5);
    else a.rest(dt);
    const [hx, , hz] = ROOM.first;
    a.p.x += (hx + 0.3 - a.p.x) * dt * 0.3;
    a.p.z += (hz + 0.6 - a.p.z) * dt * 0.3;
    this.nest.snap(a.p, a.n);
    const n = Math.round(mix(5, 46, smooth(-0.4, 0.7, u)));
    this.eggs.begin();
    for (let i = 0; i < n; i++) {
      const r = 0.13 * Math.sqrt(i),
        b = i * 2.4;
      this.eggs.add(
        this.pile.x + Math.cos(b) * r,
        this.pile.y + 0.1 + 0.42 * Math.max(0, 1 - r / 0.95),
        this.pile.z + Math.sin(b) * r,
        0.09,
        0.09,
        0.14,
        qa(b * 1.7, i),
      );
    }
    this.eggs.end();
    this.puff.scale.setScalar(mix(0.5, 1.2, smooth(-0.4, 0.7, u)));
    this.out = Math.round(5 * smooth(0.3, 0.75, u));
    for (let i = 0; i < this.out; i++)
      wander(this.kids[i], dt, this.nest, [this.pile.x - 0.3, this.pile.y, this.pile.z - 0.4], 1.9, 0.8);
  }
  draw(herd) {
    this.queen.draw(herd);
    for (let i = 0; i < this.out; i++) this.kids[i].draw(herd);
  }
}
const qa = (a, s) => {
  const x = Math.sin(s * 3.1) * 0.5,
    l = 1 / Math.hypot(x, Math.sin(a / 2), 0.3, Math.cos(a / 2));
  return [x * l, Math.sin(a / 2) * l, 0.3 * l, Math.cos(a / 2) * l];
};

/* ---------- the nursery ---------- */
export class Nursery {
  constructor(nest) {
    this.nest = nest;
    const [x, y, z] = ROOM.nursery,
      R = rng(4),
      g = (this.g = new T.Group());
    nest.group.add(g);
    const s = nest.drop(x - 1.6, y, z + 0.4),
      q = (this.queen = new Ant('queen', 4.3, 0.61));
    Object.assign(q.p, s.p);
    Object.assign(q.n, s.n);
    q.d = V(0.93, 0, 0.36);
    this.t = 0;
    this.court = Array.from({ length: 13 }, (_, i) => {
      const b = (i / 13) * TAU,
        a = new Ant('atta', 0.7 + 0.25 * R(), R() * 10);
      a.b = b;
      return a;
    });
    this.eggs = new Lots(g, new T.SphereGeometry(1, 12, 8), milk('#fbf3dd', 0.22), 260);
    this.grubs = new Lots(g, grubGeo(), milk('#f0e2c0', 0.2), 130);
    this.piles = [
      [4.2, 2.6, 'egg', 120],
      [5.8, 0.6, 'grub', 46],
      [-6, 2.6, 'grub', 34],
      [2.6, -2.2, 'pupa', 15],
      [6.6, 3, 'pupa', 9],
    ].map(([dx, dz, kind, n]) => ({ p: nest.drop(x + dx, y, z + dz).p, kind, n }));
    this.pupae = [];
    for (const l of this.piles)
      if (l.kind === 'pupa')
        for (let i = 0; i < l.n; i++) {
          const b = i * 2.4,
            r = 0.42 * Math.sqrt(i),
            a = new Ant('atta', 0.74 + 0.14 * R(), R() * 10);
          const f = nest.drop(l.p.x + Math.cos(b) * r, y, l.p.z + Math.sin(b) * r);
          a.p = V(f.p.x, f.p.y + 0.12 + 0.3 * Math.max(0, 1 - r / 1.4), f.p.z);
          a.d = V(Math.cos(b * 1.7), 0.1, Math.sin(b * 1.7));
          a.n = V(Math.sin(b * 1.7) * 0.8, 0.55, -Math.cos(b * 1.7) * 0.8);
          a.o.tuck = 1;
          a.o.pale = 1;
          a.born = R();
          this.pupae.push(a);
        }
    this.nurses = Array.from({ length: 26 }, (_, i) => {
      const a = new Ant('atta', 0.55 + 0.5 * R(), R() * 10),
        f = nest.drop(x + (R() - 0.5) * 14, y, z + (R() - 0.4) * 6);
      Object.assign(a.p, f.p);
      Object.assign(a.n, f.n);
      a.to = this.piles[i % this.piles.length];
      a.from = this.piles[(i + 1) % 3];
      a.speed = 1.3 + R();
      a.o.pale = R() < 0.3 ? 0.5 : 0;
      return a;
    });
  }
  update(dt, u) {
    this.t += dt;
    const q = this.queen,
      t = this.t;
    q.rest(dt);
    q.o.gaster = -0.05 + 0.1 * Math.sin(t * 0.8);
    q.o.touch = 0.3;
    q.o.yaw = 0.3 * Math.sin(t * 0.31);
    q.o.swell = 0.06 + 0.03 * Math.sin(t * 0.8);
    q.go = 0.12;
    q.ph += dt * 0.05;
    this.nest.snap(q.p, q.n);
    this.court.forEach((a, i) => {
      const b = a.b + 0.12 * Math.sin(t * 0.4 + i),
        r = q.size * (0.42 + 0.2 * Math.abs(Math.cos(b - 0.37))) + 0.55 + 0.14 * Math.sin(t * 0.9 + i * 2),
        gx = q.p.x - q.d.x * 0.5,
        gz = q.p.z - q.d.z * 0.5,
        px = gx + Math.cos(b) * r,
        pz = gz + Math.sin(b) * r,
        dx = px - a.p.x,
        dz = pz - a.p.z;
      if (!a.set) {
        const f = this.nest.drop(px, ROOM.nursery[1], pz);
        a.p = f.p;
        a.n = f.n;
        a.set = 1;
        a.d = V(gx - px, 0, gz - pz);
      }
      a.step(dt, this.nest, gx - a.p.x, 0, gz - a.p.z, 0.0, 3);
      a.p.x += dx * dt * 1.5;
      a.p.z += dz * dt * 1.5;
      a.go = clamp(Math.hypot(dx, dz) * 2);
      a.ph += Math.hypot(dx, dz) * dt * 2;
      a.o.touch = 1;
      a.o.pitch = 0.1 + 0.15 * Math.sin(t * 2.4 + i);
    });
    const grow = smooth(-0.5, 0.8, u);
    this.eggs.begin();
    this.grubs.begin();
    for (const l of this.piles) {
      const n = Math.round(l.n * mix(0.45, 1, grow));
      if (l.kind === 'egg')
        for (let i = 0; i < n; i++) {
          const r = 0.115 * Math.sqrt(i),
            b = i * 2.4;
          this.eggs.add(
            l.p.x + Math.cos(b) * r,
            l.p.y + 0.1 + 0.6 * Math.max(0, 1 - (r / 1.3) ** 2),
            l.p.z + Math.sin(b) * r * 0.9,
            0.085,
            0.085,
            0.135,
            qa(b * 1.7, i),
          );
        }
      if (l.kind === 'grub')
        for (let i = 0; i < n; i++) {
          const r = 0.3 * Math.sqrt(i),
            b = i * 2.4 + 0.3,
            w = 0.1 * Math.sin(t * 2.3 + i * 1.9),
            k = 0.62 + 0.5 * ((i * 0.37) % 1);
          this.grubs.add(
            l.p.x + Math.cos(b) * r,
            l.p.y + 0.16 + 0.55 * Math.max(0, 1 - (r / 1.9) ** 2),
            l.p.z + Math.sin(b) * r * 0.9,
            k,
            k,
            k * (1 + w),
            qa(b * 1.7 + w, i),
          );
        }
    }
    for (const a of this.nurses) {
      const goal = a.load ? a.to.p : a.from.p,
        dx = goal.x - a.p.x,
        dy = goal.y - a.p.y,
        dz = goal.z - a.p.z,
        l = Math.hypot(dx, dy, dz);
      a.wait -= dt;
      if (l < 1.5 && a.wait < 0) {
        a.wait = 0.8 + Math.random() * 1.6;
        if (a.load) (([a.from, a.to] = [a.to, a.from].reverse()), (a.load = 0));
        else a.load = 1;
      }
      let sx = 0,
        sz = 0;
      const qx = a.p.x - q.p.x + q.d.x * 0.8,
        qz = a.p.z - q.p.z + q.d.z * 0.8,
        qr = Math.hypot(qx, qz);
      if (qr < 3.6) {
        sx = (qx / qr) * 1.4 + qz / qr;
        sz = (qz / qr) * 1.4 - qx / qr;
      }
      if (a.wait > 0) {
        a.o.touch = 1;
        a.o.pitch = -0.2;
        a.rest(dt);
      } else {
        a.o.touch = 0;
        a.o.pitch = a.load ? 0.25 : 0;
        a.step(
          dt,
          this.nest,
          dx / l + sx,
          (dy / l) * 0.3,
          dz / l + sz - (a.p.z > 0.2 ? 0.8 : 0),
          a.speed,
          4.5,
        );
      }
      if (a.load && a.wait < 0) {
        const { p, d, n } = a,
          s = a.size;
        stand(Q, d.x, d.y, d.z, n.x, n.y, n.z);
        this.grubs.add(
          p.x + d.x * 0.5 * s + n.x * 0.24 * s,
          p.y + d.y * 0.5 * s + n.y * 0.24 * s,
          p.z + d.z * 0.5 * s + n.z * 0.24 * s,
          0.55,
          0.55,
          0.55,
          Q,
        );
      }
    }
    this.eggs.end();
    this.grubs.end();
    for (const a of this.pupae) a.o.pale = a.born < u * 0.5 ? 0.55 : 1;
  }
  draw(herd) {
    this.queen.draw(herd);
    for (const l of [this.court, this.nurses, this.pupae]) for (const a of l) a.draw(herd);
  }
}

/* ---------- the farm ---------- */
function fluff(r, seed, cell = 0.22, box = null) {
  const f = (x, y, z) => {
      const k = 1.9 / r,
        g =
          Math.sin(x * k * 1.7 + seed) * Math.cos(y * k * 1.7) +
          Math.sin(y * k * 1.7) * Math.cos(z * k * 1.7) +
          Math.sin(z * k * 1.7) * Math.cos(x * k * 1.7 + seed);
      return (
        smax(
          Math.hypot(x, y * 1.15, z) - r + r * 0.2 * noise(x * k, y * k, z * k + seed),
          (-g - 0.55) / (k * 2.2),
          0.1 * r,
        ) +
        0.03 * r * noise(x * k * 5, y * k * 5, z * k * 5)
      );
    },
    b = r * 1.3,
    m = nets(f, [-b, -b, -b], [b, b, b], cell);
  return fungusGeo(m, f, r * 0.3);
}
function fungusGeo(m, f, e) {
  const g = new T.BufferGeometry(),
    O = new Float32Array(m.pos.length / 3);
  for (let i = 0; i < O.length; i++) {
    const p = m.pos,
      n = m.nor,
      j = i * 3;
    O[i] = clamp(0.12 + (0.9 * f(p[j] + n[j] * e, p[j + 1] + n[j + 1] * e, p[j + 2] + n[j + 2] * e)) / e);
  }
  g.setAttribute('position', new T.BufferAttribute(m.pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(m.nor, 3));
  g.setAttribute('aO', new T.BufferAttribute(O, 1));
  g.setIndex(new T.BufferAttribute(m.idx, 1));
  return g;
}
function fungusMaterial() {
  const m = new T.MeshPhysicalMaterial({
    color: '#cbbd9e',
    roughness: 1,
    sheen: 1,
    sheenRoughness: 0.5,
    sheenColor: '#fff6e2',
  });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aO;varying float vO;varying vec3 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=aO;vL=position;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying float vO;varying vec3 vL;float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}
float fur(vec3 p){return wn(p*9.)*.5+wn(p*23.)*.35+wn(p*vec3(61.,40.,61.))*.25;}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat fz=fur(vL);vec3 old=vec3(.24,.17,.10),fresh=vec3(.80,.78,.71);float k=smoothstep(.25,.95,vO)*(.45+.8*fz);diffuseColor.rgb=mix(old,mix(vec3(.50,.44,.34),fresh,smoothstep(.3,.85,k)),smoothstep(.05,.5,k));`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `{float e=.012;vec3 g=vec3(fur(vL+vec3(e,0,0)),fur(vL+vec3(0,e,0)),fur(vL+vec3(0,0,e)))-fz;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*2.2);}`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=vO*vO;{float rim=pow(1.-saturate(dot(normal,geometryViewDir)),2.5);reflectedLight.directDiffuse+=vec3(1.,.93,.8)*rim*vO*.35;
#if NUM_DIR_LIGHTS>0
reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*.10*vO;
#endif
}`,
      );
  };
  return m;
}
export class Garden {
  constructor(nest) {
    this.nest = nest;
    this.t = 0;
  }
  *grow(look) {
    const nest = this.nest,
      [x, y, z] = ROOM.garden,
      floor = nest.drop(x, y, z).p.y,
      f = (this.f = (a, b, c) => {
        a += 0.5 * noise(a * 0.5, b * 0.5, c * 0.5 + 9);
        const k = 2.15,
          g =
            Math.sin(a * k) * Math.cos(b * k) +
            Math.sin(b * k) * Math.cos(c * k) +
            Math.sin(c * k) * Math.cos(a * k),
          e = egg(a, b, c, 0, 3.4, 0, 7.6, 4.5, 4.4) + 0.55 * noise(a * 0.7, b * 0.7, c * 0.7);
        return (
          smax(e, (Math.abs(g - 0.15) - 0.62) / 3.2, 0.3) +
          0.1 * noise(a * 3.1, b * 3.1, c * 3.1) +
          0.05 * noise(a * 7, b * 7, c * 7)
        );
      });
    const lo = [-8.6, -1.4, -5.4],
      cell = 0.19,
      nx = 92,
      ny = 54,
      nz = 58,
      g = new Float32Array(nx * ny * nz);
    let n = 0;
    for (let k = 0; k < nz; k++) {
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) g[n++] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
      if (k % 8 === 7) yield;
    }
    this.s = sampler({ g, nx, ny, nz, min: lo, cell });
    const m = stitch(g, nx, ny, nz, lo, cell, this.s.at, 0.15);
    yield;
    // the shadow comes from one half as fine
    const half = new Float32Array((g.length / 8) | 0);
    n = 0;
    for (let k = 0; k < nz; k += 2)
      for (let j = 0; j < ny; j += 2) for (let i = 0; i < nx; i += 2) half[n++] = g[i + nx * (j + ny * k)];
    const plain = stitch(half, nx / 2, ny / 2, nz / 2, lo, cell * 2, this.s.at, 0.15);
    yield;
    const G = (this.g = new T.Group());
    G.position.set(x + 0.4, floor - 0.25, z - 0.2);
    nest.group.add(G);
    const mesh = thrifty(
      new T.Mesh(levels([m, plain].map((v) => fungusGeo(v, this.s.at, 0.9))), fungusMaterial()),
    );
    mesh.castShadow = mesh.receiveShadow = true;
    G.add(mesh);
    yield;
    const R = rng(17),
      pearls = new Lots(G, new T.IcosahedronGeometry(1, 1), milk('#ffffff', 0.3), 2600, false),
      V3 = m.pos.length / 3;
    for (let i = 0; i < 9000 && pearls.m.count < 2600; i++) {
      const v = ((R() * V3) | 0) * 3,
        a = m.pos[v],
        b = m.pos[v + 1],
        c = m.pos[v + 2];
      if (
        c < -1.5 ||
        noise(a * 0.9, b * 0.9, c * 0.9 + 5) < 0.12 ||
        this.s.at(a + m.nor[v] * 0.6, b + m.nor[v + 1] * 0.6, c + m.nor[v + 2] * 0.6) < 0.42
      )
        continue;
      const s = 0.025 + 0.05 * R();
      pearls.add(
        a + m.nor[v] * s * 0.6 + (R() - 0.5) * 0.1,
        b + m.nor[v + 1] * s * 0.6,
        c + m.nor[v + 2] * s * 0.6,
        s,
      );
    }
    pearls.settle();
    yield;
    this.tops = [];
    for (let i = 0; i < 4000 && this.tops.length < 90; i++) {
      const v = ((R() * V3) | 0) * 3;
      if (m.pos[v + 1] < 4.2 || m.nor[v + 1] < 0.25 || m.pos[v + 2] < -2) continue;
      this.tops.push({
        p: [m.pos[v], m.pos[v + 1], m.pos[v + 2]],
        n: [m.nor[v], m.nor[v + 1], m.nor[v + 2]],
        seed: R() * 10,
        r: R(),
      });
    }
    this.tiny = Array.from({ length: 64 }, (_, i) => {
      const a = new Ant('atta', 0.36 + 0.2 * R(), R() * 10),
        v = ((R() * V3) | 0) * 3;
      a.p = V(m.pos[v], m.pos[v + 1], Math.abs(m.pos[v + 2]));
      a.d = V(R() - 0.5, R() - 0.5, R() - 0.5);
      this.snap(a.p, a.n);
      return a;
    });
    this.crew = Array.from({ length: 16 }, (_, i) => {
      const a = new Ant(
          i === 3 || i === 11 ? 'major' : 'atta',
          i === 3 || i === 11 ? 1.7 : 0.85 + 0.3 * R(),
          R() * 10,
        ),
        s = nest.drop(x + (R() - 0.5) * 19, y, z + 3 + R() * 2.4);
      Object.assign(a.p, s.p);
      Object.assign(a.n, s.n);
      a.leaf = i % 4 === 3 ? 0 : R() < 0.6 ? 0.85 : 0;
      a.lean = R() - 0.5;
      return a;
    });
  }
  snap(p, n) {
    const s = this.s;
    for (let i = 0; i < 2; i++) {
      const d = s.at(p.x, p.y, p.z);
      s.slope(p.x, p.y, p.z, n);
      const k = clamp(d, -0.4, 0.4);
      p.x -= n.x * k;
      p.y -= n.y * k;
      p.z -= n.z * k;
    }
  }
  update(dt, u) {
    this.t += dt;
    const [x, y, z] = ROOM.garden;
    this.k = mix(0.5, 1, smooth(-0.7, 0.75, u));
    this.g.scale.setScalar(this.k);
    for (const a of this.tiny) {
      a.o.touch = 0.7;
      wander(a, dt, this, [0, 4, 3.2], 6.5, 0.7, 0.6);
    }
    for (const a of this.crew)
      wander(a, dt, this.nest, [x + (a.seed - 5) * 1.6, y - 4, z + 4], 4, a.leaf ? 1.3 : 1.7);
    this.cut = Math.round(this.tops.length * smooth(-0.6, 0.6, u));
  }
  draw(herd, bits, t) {
    const k = this.k,
      G = this.g.position;
    for (const a of this.tiny) {
      const { p, d, n } = a;
      stand(Q, d.x, d.y, d.z, n.x, n.y, n.z);
      herd.put(
        'atta',
        G.x + p.x * k,
        G.y + p.y * k,
        G.z + p.z * k,
        Q[0],
        Q[1],
        Q[2],
        Q[3],
        a.size,
        a.ph,
        a.go,
        a.seed,
        a.o,
      );
    }
    for (const a of this.crew) {
      a.draw(herd);
      if (a.leaf) bits.held(a, a.leaf, a.lean, t);
    }
    for (let i = 0; i < this.cut; i++) {
      const l = this.tops[i],
        [a, b, c] = l.n,
        h = bits.X.set(Math.cos(l.seed), 0.2, Math.sin(l.seed)),
        n = bits.Z.set(a, b, c);
      h.addScaledVector(n, -h.dot(n)).normalize();
      const w = bits.Y.crossVectors(n, h).addScaledVector(n, 0.35).normalize();
      bits.Z.crossVectors(h, w);
      bits.put(G.x + l.p[0] * k, G.y + l.p[1] * k, G.z + l.p[2] * k, 0.34 + 0.3 * l.r, l.seed);
    }
  }
}

/* ---------- next door: the larder ---------- */
const AMBER = {
  vertexShader: `varying vec3 vN,vV,vL,vP;attribute float iWob;
#include <common>
void main(){vec3 p=position;vL=p;float w=iWob;p.x+=w*.12*p.y;p.y*=1.+w*.08;vec4 m=instanceMatrix*vec4(p,1.);vP=(modelMatrix*m).xyz;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vV=normalize(cameraPosition-vP);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
  fragmentShader: `varying vec3 vN,vV,vL,vP;uniform vec3 uL;uniform float uI,uT;
void main(){vec3 N=normalize(vN),V=normalize(vV);float nv=max(dot(N,V),0.),th=nv;vec3 R=refract(-V,N,.72);float focus=pow(max(dot(R,-uL)*-1.,0.),6.)*2.6+pow(max(dot(N,-normalize(uL-V*dot(uL,V)*.6)),0.),2.2)*1.15;
vec3 abs1=vec3(.2,.95,3.4);vec3 c=exp(-abs1*(.35+1.5*th))*(.34+focus*1.35);c+=vec3(.55,.17,.015)*.22;float swirl=.5+.5*sin(vL.x*3.+sin(vL.y*4.+uT*.2)*1.4+vL.z*2.);c*=.86+.22*swirl;
float a=vL.y*1.02,pl=0.;for(int i=0;i<4;i++){float y=.78-float(i)*.42,ang=atan(vL.x,vL.z);float band=abs(a-y)-(.055-.012*float(i))*(.55+.45*cos(ang*2.));pl=max(pl,smoothstep(.02,-.02,band)*step(.12,length(vL.xz)));}c=mix(c,vec3(.075,.026,.008),pl*.93);
float fr=pow(1.-nv,4.);vec3 H=normalize(uL+V);c+=fr*vec3(.5,.36,.22)*.6;c+=vec3(1.,.93,.8)*(pow(max(dot(N,H),0.),900.)*7.+pow(max(dot(N,H),0.),60.)*.12);c*=.55+.45*smoothstep(-1.,.4,N.y+.6);gl_FragColor=vec4(c*uI,1.);}`,
};
export class Larder {
  constructor(nest, L) {
    this.nest = nest;
    this.t = 0;
    const [x, y, z] = ROOM.honey,
      R = rng(23),
      g = (this.g = new T.Group());
    nest.group.add(g);
    this.pots = [];
    for (let i = 0; i < 300 && this.pots.length < 26; i++) {
      const px = x + (R() - 0.5) * 16.5,
        pz = z + (R() - 0.28) * 7.4;
      if (pz > 0.1 || this.pots.some((p) => Math.hypot(p.a.p.x - px, p.a.p.z - pz) < 1.75)) continue;
      const s = nest.drop(px, y + 1, pz, 1);
      if (s.n.y > -0.45) continue;
      const a = new Ant('honey', 1.25, R() * 10);
      Object.assign(a.p, s.p);
      a.n = V(s.n.x * 0.5, s.n.y, s.n.z * 0.5);
      const h = R() * TAU;
      a.d = V(Math.cos(h), 0, Math.sin(h));
      a.o.gaster = -0.75;
      this.pots.push({ a, r: 0.72 + 0.42 * R(), w: 0, v: 0, f: R() });
    }
    const geo = levels([new T.SphereGeometry(1, 40, 28), new T.SphereGeometry(1, 16, 10)]);
    this.wob = new T.InstancedBufferAttribute(new Float32Array(40), 1);
    geo.setAttribute('iWob', this.wob);
    this.mat = new T.ShaderMaterial({
      ...AMBER,
      uniforms: { uL: { value: L.clone().normalize() }, uI: { value: 1.25 }, uT: { value: 0 } },
    });
    this.balls = new Lots(g, geo, this.mat, 40);
    this.drops = new Lots(g, geo, this.mat, 40);
    this.fall = [];
    this.crew = Array.from({ length: 15 }, (_, i) => {
      const a = new Ant('honey', 0.85 + 0.25 * R(), R() * 10),
        s = nest.drop(x + (R() - 0.5) * 15, y, z + (R() - 0.3) * 5, i % 3 ? -1 : 1);
      Object.assign(a.p, s.p);
      Object.assign(a.n, s.n);
      a.o.swell = R() * 0.3;
      return a;
    });
  }
  poke(ray) {
    let best = null,
      m = 1.5;
    for (const p of this.pots) {
      if (!p.c) continue;
      const d = ray.distanceToPoint(p.c);
      if (d < m) {
        m = d;
        best = p;
      }
    }
    if (best) {
      best.v += 9;
      for (const p of this.pots) if (p !== best && p.c && p.c.distanceTo(best.c) < 2.6) p.v += 3;
      if (this.fall.length < 38)
        this.fall.push({ x: best.c.x, y: best.c.y - best.r * 0.95, z: best.c.z, r: 0.02, v: 0, hang: 0.7 });
    }
    return !!best;
  }
  update(dt) {
    this.t += dt;
    this.mat.uniforms.uT.value = this.t;
    const [x, y, z] = ROOM.honey;
    for (const a of this.crew) wander(a, dt, this.nest, [x, y, z + 1.5], 7.5, 1.4);
    this.balls.begin();
    this.pots.forEach((p, i) => {
      const { a } = p;
      a.rest(dt);
      p.v += (-p.w * 90 - p.v * 3.2) * dt;
      p.w += p.v * dt;
      const s = a.size,
        b = 0.02 * Math.sin(this.t * 0.8 + i),
        n = a.n,
        d = a.d,
        r = p.r * (1 + b);
      p.c = (p.c || new T.Vector3()).set(
        a.p.x + n.x * (0.2 * s + r * 0.93) - d.x * 0.3 * s,
        a.p.y + n.y * (0.2 * s + r * 0.93) - d.y * 0.3 * s,
        a.p.z + n.z * (0.2 * s + r * 0.93) - d.z * 0.3 * s,
      );
      stand(Q, d.x, d.y, d.z, -n.x, -n.y, -n.z);
      this.wob.array[i] = p.w * 0.5;
      this.balls.add(p.c.x, p.c.y, p.c.z, r, r * 1.04, r, Q);
    });
    this.wob.needsUpdate = true;
    this.balls.end();
    this.drops.begin();
    this.fall = this.fall.filter((f) => {
      if (f.hang > 0) {
        f.hang -= dt;
        f.r = Math.min(0.27, f.r + dt * 0.36);
        f.y -= dt * 0.08;
      } else if (!f.down) {
        f.v += 14 * dt;
        f.y -= f.v * dt;
        if (this.nest.s.at(f.x, f.y, f.z) < 0.1) f.down = 9;
      } else f.down -= dt;
      const k = f.down ? clamp(f.down / 3) : 1;
      this.drops.add(
        f.x,
        f.y,
        f.z,
        f.r * (f.down ? 1.9 * k : 1),
        f.r * (f.down ? 0.5 * k : 1 + Math.min(1, f.v * 0.12)),
        f.r * (f.down ? 1.9 * k : 1),
      );
      return !(f.down < 0);
    });
    this.drops.end();
  }
  draw(herd) {
    for (const p of this.pots) p.a.draw(herd);
    for (const a of this.crew) a.draw(herd);
  }
}
