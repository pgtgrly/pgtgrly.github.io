/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What an ant does. Every animal decides for itself each frame from what is near it; nothing here is a recorded animation.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, TAU } from './shape.js';
import { CYCLE } from './species.js';
import { nameRows } from './words.js';
import { stand } from './insects.js';
import { leafy } from './look.js';
import { biteGeo, ROAD } from './land.js';
import { levels, thrifty } from './lighter.js';

const Q = [0, 0, 0, 1],
  V = (x = 0, y = 0, z = 0) => ({ x, y, z });
export class Ant {
  constructor(kind, size, seed, x = 0, z = 0, a = 0) {
    this.kind = kind;
    this.size = size;
    this.seed = seed;
    this.p = V(x, 0, z);
    this.d = V(Math.sin(a), 0, Math.cos(a));
    this.n = V(0, 1, 0);
    this.v = 0;
    this.ph = seed % 1;
    this.go = 0;
    this.o = {
      yaw: 0,
      pitch: 0,
      jaw: 0.12,
      gaster: 0,
      tint: null,
      swell: 0,
      wing: 0,
      flap: 0,
      touch: 0,
      tuck: 0,
      pale: 0,
    };
    this.mode = '';
    this.wait = 0;
    this.load = 0;
  }
  // walk towards (wx, wy, wz) at a speed, on a surface that can say where its skin is
  step(dt, surf, wx, wy, wz, speed, turn = 5) {
    const d = this.d,
      n = this.n,
      p = this.p;
    let l = Math.hypot(wx, wy, wz);
    this.v += (speed - this.v) * Math.min(1, dt * 6);
    if (l > 1e-4) {
      const side = (d.y * wz - d.z * wy) * n.x + (d.z * wx - d.x * wz) * n.y + (d.x * wy - d.y * wx) * n.z,
        k = Math.min(1, turn * dt);
      this.o.yaw += (clamp((side / l) * 0.5, -0.45, 0.45) - this.o.yaw) * Math.min(1, dt * 5);
      d.x += (wx / l - d.x) * k;
      d.y += (wy / l - d.y) * k;
      d.z += (wz / l - d.z) * k;
    }
    let k = d.x * n.x + d.y * n.y + d.z * n.z;
    d.x -= n.x * k;
    d.y -= n.y * k;
    d.z -= n.z * k;
    l = Math.hypot(d.x, d.y, d.z);
    if (l < 1e-4) {
      d.x = n.y;
      d.y = -n.x;
      d.z = 0.01;
      l = Math.hypot(d.x, d.y, d.z);
    }
    d.x /= l;
    d.y /= l;
    d.z /= l;
    const s = this.v * dt;
    p.x += d.x * s;
    p.y += d.y * s;
    p.z += d.z * s;
    const m = SN;
    surf.snap(p, m);
    k = Math.min(1, dt * 9 + s * 1.5);
    n.x += (m.x - n.x) * k;
    n.y += (m.y - n.y) * k;
    n.z += (m.z - n.z) * k;
    l = Math.hypot(n.x, n.y, n.z) || 1;
    n.x /= l;
    n.y /= l;
    n.z /= l;
    this.ph += s / (CYCLE * this.size);
    this.go += (clamp((this.v / this.size) * 2.5) - this.go) * Math.min(1, dt * 8);
  }
  rest(dt) {
    this.v *= Math.exp(-dt * 8);
    this.go *= Math.exp(-dt * 7);
    this.o.yaw *= Math.exp(-dt * 2);
  }
  draw(herd) {
    const { p, d, n, o } = this;
    stand(Q, d.x, d.y, d.z, n.x, n.y, n.z);
    herd.put(this.kind, p.x, p.y, p.z, Q[0], Q[1], Q[2], Q[3], this.size, this.ph, this.go, this.seed, o);
  }
}
const SN = V(0, 1, 0);

// Who is near whom. Rebuilt every frame; animals only look into their own and neighbouring squares.
export class Near {
  constructor(cell = 1.4) {
    this.c = cell;
    this.m = new Map();
  }
  fill(list) {
    this.m.clear();
    for (const a of list) {
      if (a.off) continue;
      const k = this.key(a.p.x, a.p.z);
      const b = this.m.get(k);
      b ? b.push(a) : this.m.set(k, [a]);
    }
    return this;
  }
  key(x, z) {
    return (Math.floor(x / this.c) * 73856093) ^ (Math.floor(z / this.c) * 19349663);
  }
  each(x, z, f) {
    for (let i = -1; i <= 1; i++)
      for (let k = -1; k <= 1; k++) {
        const b = this.m.get(this.key(x + i * this.c, z + k * this.c));
        if (b) for (const a of b) f(a);
      }
  }
}

// Cut pieces of leaf, carried like sails.
export class Bits {
  constructor(scene, cap = 700) {
    const mat = leafy({ color: '#ffffff', rough: 0.42, veins: 0.8, back: 1.5, gloss: 0.25, key: 'bit' });
    // three shapes, each as a fine one for close by and a plain one for the rest and for shadows
    const fine = [1, 2, 3].map((s) => levels([14, 5].map((n) => biteGeo(s, n))));
    this.sets = [0, 0, 0, 1, 1, 1].map((level, i) => {
      const m = thrifty(new T.InstancedMesh(fine[i % 3], mat, cap), level);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.count = 0;
      m.setColorAt(0, new T.Color(1, 1, 1));
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(m);
      return m;
    });
    this.M = new T.Matrix4();
    this.X = new T.Vector3();
    this.Y = new T.Vector3();
    this.Z = new T.Vector3();
    this.C = new T.Color();
  }
  begin(herd) {
    this.herd = herd;
    for (const s of this.sets) s.count = 0;
  }
  // held in an ant's jaws; lean tips it over to one side
  held(a, size, lean, t) {
    const { d, n, p } = a,
      s = a.size,
      X = this.X.set(d.x, d.y, d.z),
      Y = this.Y.set(n.x, n.y, n.z),
      Z = this.Z.crossVectors(X, Y);
    lean += 0.09 * Math.sin(a.ph * 12.6) + 0.05 * Math.sin(t * 2 + a.seed * 30);
    const c = Math.cos(lean),
      q = Math.sin(lean),
      bx = Y.x * c + Z.x * q - X.x * 0.22,
      by = Y.y * c + Z.y * q - X.y * 0.22,
      bz = Y.z * c + Z.z * q - X.z * 0.22;
    this.X.set(d.x, d.y, d.z).addScaledVector(Y, 0.18);
    Y.set(bx, by, bz).normalize();
    this.X.addScaledVector(Y, -this.X.dot(Y)).normalize();
    Z.crossVectors(this.X, Y);
    const h = 0.2 * s,
      f = 0.28 * s;
    this.put(p.x + d.x * f + n.x * h, p.y + d.y * f + n.y * h, p.z + d.z * f + n.z * h, size, a.seed);
  }
  put(x, y, z, size, seed, X = this.X, Y = this.Y, Z = this.Z) {
    const { cam, k, planes } = this.herd;
    for (const p of planes)
      if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -size * 3) return; // off screen
    const far = (size * k) / Math.hypot(x - cam.x, y - cam.y, z - cam.z) < 45,
      set = this.sets[(Math.floor(seed * 97) % 3) + (far ? 3 : 0)],
      i = set.count;
    if (i >= set.instanceMatrix.count) return;
    this.M.makeBasis(X, Y, Z).scale(SC.setScalar(size)).setPosition(x, y, z);
    set.setMatrixAt(i, this.M);
    const t = (seed * 7.13) % 1;
    set.setColorAt(i, this.C.setRGB(mix(0.13, 0.3, t), mix(0.36, 0.52, t), mix(0.03, 0.06, t)));
    set.count = i + 1;
  }
  end() {
    for (const s of this.sets) {
      s.visible = s.count > 0;
      if (s.count) {
        s.instanceMatrix.needsUpdate = true;
        s.instanceColor.needsUpdate = true;
      }
    }
  }
}
const SC = new T.Vector3();

/* ---------- the name ---------- */
const arc = (cx, cy, rx, ry, a, b, n = 12) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = mix(a, b, i / n);
      return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
    }),
  D = Math.PI / 180;
const GLYPH = {
  P: [
    0.62,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0.12, 1], [0.3, 1], ...arc(0.32, 0.75, 0.3, 0.25, 90 * D, -90 * D), [0.12, 0.5]],
    ],
  ],
  R: [
    0.66,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0.12, 1], [0.3, 1], ...arc(0.32, 0.75, 0.3, 0.25, 90 * D, -90 * D), [0.12, 0.5]],
      [
        [0.34, 0.42],
        [0.66, 0],
      ],
    ],
  ],
  A: [
    0.78,
    [
      [
        [0, 0],
        [0.39, 1],
        [0.78, 0],
      ],
      [
        [0.24, 0.33],
        [0.54, 0.33],
      ],
    ],
  ],
  N: [
    0.7,
    [
      [
        [0, 0],
        [0, 1],
        [0.7, 0],
        [0.7, 1],
      ],
    ],
  ],
  V: [
    0.78,
    [
      [
        [0, 1],
        [0.39, 0],
        [0.78, 1],
      ],
    ],
  ],
  B: [
    0.62,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0.12, 1], [0.28, 1], ...arc(0.3, 0.77, 0.27, 0.23, 90 * D, -90 * D), [0.12, 0.54]],
      [[0.14, 0.5], [0.3, 0.5], ...arc(0.32, 0.25, 0.3, 0.25, 90 * D, -90 * D), [0.12, 0]],
    ],
  ],
  L: [
    0.55,
    [
      [
        [0, 1],
        [0, 0],
        [0.55, 0],
      ],
    ],
  ],
  O: [0.84, [[...arc(0.42, 0.5, 0.42, 0.5, 90 * D, 442 * D, 32)]]],
  0: [0.7, [[...arc(0.35, 0.5, 0.35, 0.5, 90 * D, 442 * D, 32)]]],
  4: [
    0.68,
    [
      [
        [0.5, 0],
        [0.5, 1],
        [0, 0.32],
        [0.68, 0.32],
      ],
    ],
  ],
  G: [0.78, [[...arc(0.42, 0.5, 0.42, 0.5, 48 * D, 318 * D, 26), [0.78, 0.42], [0.48, 0.42]]]],
};
export class Name {
  static canWrite() {
    const letters = nameRows.join('');
    return letters.length > 0 && [...letters].every((c) => GLYPH[c]);
  }
  constructor(
    land,
    { height = 10.5, cx = 0, cz = 33, lines = nameRows.filter(Boolean), stretch = 1.12, gap = 0.36 } = {},
  ) {
    this.land = land;
    this.ants = [];
    this.near = new Near(1.3);
    this.t = 0;
    const R = rng(5),
      H = height;
    this.box = { w: 0, h: 0 };
    lines.forEach((word, li) => {
      const wide = [...word].reduce((s, c) => s + GLYPH[c][0] * H, 0) + (word.length - 1) * gap * H;
      this.box.w = Math.max(this.box.w, wide);
      let x = cx - wide / 2;
      const z0 = cz + (li - (lines.length - 1) / 2) * H * 1.42 * stretch + (H * stretch) / 2;
      [...word].forEach((c, ci) => {
        for (const st of GLYPH[c][1]) {
          const loop = this.loop(st.map(([a, b]) => [x + a * H, z0 - b * H * stretch])),
            n = Math.max(3, Math.round(loop.len / 1.13));
          for (let i = 0; i < n; i++) {
            const a = new Ant('atta', 0.92 + 0.22 * R(), R() * 10, 0, 0);
            a.loop = loop;
            a.s = (i / n) * loop.len;
            a.order = (li + ci / word.length + R() * 0.35) / (lines.length + 0.4);
            a.leaf = R() < 0.74 ? 0.85 + 0.4 * R() : 0;
            a.lean = (R() < 0.5 ? -1 : 1) * (0.75 + 0.5 * R());
            a.lane = (R() - 0.5) * 1.4;
            const side = R() * TAU;
            a.away =
              R() < 0.58 ? { x: cx + 44 * Math.cos(side), z: cz + 8 + 26 * Math.abs(Math.sin(side)) } : null;
            this.ants.push(a);
          }
        }
        x += (GLYPH[c][0] + gap) * H;
      });
    });
    this.box.h = H * stretch * (1.42 * (lines.length - 1) + 1);
    this.regroup();
  }
  // In a still view the ants cannot spend several seconds walking
  // back from the tunnel. Place each one on its own part of a letter.
  regroup() {
    this.gone = 0;
    for (const a of this.ants) {
      const spot = this.at(a, a.s);
      a.p.x = spot.x;
      a.p.z = spot.z;
      a.d.x = spot.dx;
      a.d.y = 0;
      a.d.z = spot.dz;
      a.mode = 'spell';
      a.off = false;
      a.wait = a.v = a.go = 0;
      this.land.snap(a.p, a.n);
    }
  }
  loop(line, off = 0.52) {
    // out along one side of the stroke and back along the other
    const pts = [];
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / 0.5));
      for (let k = 0; k < n; k++) pts.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]);
    }
    pts.push(line.at(-1));
    const nor = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(pts.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      }),
      side = (s) => pts.map((p, i) => [p[0] + nor[i][0] * off * s, p[1] + nor[i][1] * off * s]),
      cap = (i, s) => {
        const [x, y] = pts[i],
          [nx, ny] = nor[i],
          tx = ny * s,
          ty = -nx * s;
        return [30, 90, 150].map((a) => [
          x + (nx * Math.cos(a * D) * s + tx * Math.sin(a * D)) * off,
          y + (ny * Math.cos(a * D) * s + ty * Math.sin(a * D)) * off,
        ]);
      };
    const all = [...side(1), ...cap(pts.length - 1, 1), ...side(-1).reverse(), ...cap(0, -1)],
      out = [0];
    for (let i = 0; i < all.length; i++) {
      const a = all[i],
        b = all[(i + 1) % all.length];
      out.push(out[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    return { pts: all, cum: out, len: out.at(-1) };
  }
  at(a, s) {
    const L = a.loop;
    s = ((s % L.len) + L.len) % L.len;
    let lo = 0,
      hi = L.pts.length;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      L.cum[m] <= s ? (lo = m) : (hi = m);
    }
    const p = L.pts[lo],
      q = L.pts[(lo + 1) % L.pts.length],
      l = L.cum[lo + 1] - L.cum[lo] || 1,
      k = (s - L.cum[lo]) / l;
    P2.x = mix(p[0], q[0], k);
    P2.z = mix(p[1], q[1], k);
    P2.dx = (q[0] - p[0]) / l;
    P2.dz = (q[1] - p[1]) / l;
    return P2;
  }
  // go: 0 the name stands, 1 everyone has left for the nest. finger: something to run from
  update(dt, go, finger) {
    this.t += dt;
    this.dt = dt;
    this.near.fill(this.ants);
    const speed = 0.62;
    let out = 0;
    for (const a of this.ants) {
      a.s += speed * dt;
      const leave = go > 0.04 + a.order * 0.72;
      let wx = 0,
        wz = 0,
        v = 0;
      if (a.off) {
        out++;
        if (!leave) {
          a.off = false;
          a.wait = 0;
          a.mode = 'spell';
          a.p.x = a.away ? a.away.x : Math.random() - 0.5;
          a.p.z = a.away ? a.away.z : 1.6;
          this.land.snap(a.p, a.n);
        } else continue;
      }
      if (leave && a.away) {
        wx = a.away.x - a.p.x;
        wz = a.away.z - a.p.z;
        v = 4.4 + (a.seed % 2);
        if (Math.hypot(wx, wz) < 2) {
          a.off = true;
          continue;
        }
      } else if (leave) {
        if (a.mode !== 'road') {
          a.mode = 'road';
          a.r = Math.max(4, ROAD.near(a.p.x, a.p.z)[0] - 3);
        }
        const t = ROAD.at(a.r - 2, P2);
        wx = t.x + t.dz * a.lane - a.p.x;
        wz = t.z - t.dx * a.lane - a.p.z;
        if (Math.hypot(wx, wz) < 3) a.r -= this.dt * 4;
        v = 3.4 + (a.seed % 1.6) + Math.min(4, Math.hypot(wx, wz) * 0.2);
        if (a.p.x * a.p.x + a.p.z * a.p.z < 1.6) {
          a.off = true;
          continue;
        }
      } else {
        a.mode = 'spell';
        const t = this.at(a, a.s + 0.5);
        wx = t.x - a.p.x;
        wz = t.z - a.p.z;
        const l = Math.hypot(wx, wz);
        v = l < 1.6 ? speed * clamp(l / 0.5, 0.3, 2.4) : Math.min(11, 1.4 + l * 1.3);
      }
      let px = 0,
        pz = 0;
      if (v > 1.4)
        this.near.each(a.p.x, a.p.z, (b) => {
          if (b === a) return;
          const x = a.p.x - b.p.x,
            z = a.p.z - b.p.z,
            q = x * x + z * z;
          if (q < 0.8 && q > 1e-6) {
            px += x / q;
            pz += z / q;
          }
        });
      const l = Math.hypot(wx, wz) || 1;
      wx = wx / l + px * 0.16;
      wz = wz / l + pz * 0.16;
      if (finger) {
        const x = a.p.x - finger.x,
          z = a.p.z - finger.z,
          q = Math.hypot(x, z);
        if (q < finger.r) {
          const k = 1 - q / finger.r;
          wx += (x / q) * 6 * k;
          wz += (z / q) * 6 * k;
          v = Math.max(v, 3 + 7 * k);
          a.o.jaw = 0.6;
        }
      }
      a.o.jaw += (0.12 - a.o.jaw) * dt;
      a.step(dt, this.land, wx, 0, wz, v, v > 1.4 ? 9 : 14);
    }
    this.gone = out / this.ants.length;
  }
  draw(herd, bits) {
    for (const a of this.ants) {
      if (a.off) continue;
      a.draw(herd);
      if (a.leaf) bits.held(a, a.leaf, a.lean * (a.go > 0.95 ? 0.8 : 1), this.t);
    }
  }
}
const P2 = { x: 0, z: 0, dx: 0, dz: 0 };

/* ---------- the leafcutters' road ---------- */
export class Trail {
  constructor(land, n = 120) {
    this.land = land;
    this.near = new Near(1.5);
    this.ants = [];
    this.riders = [];
    const R = rng(21);
    this.t = 0;
    for (let i = 0; i < n; i++) {
      const big = R() < 0.05,
        a = new Ant(big ? 'major' : 'atta', big ? 1.55 : 0.8 + 0.45 * R() * R() + 0.1, R() * 10);
      a.home = i % 5 < 3;
      a.leaf = a.home && !big && R() < 0.86 ? 0.9 + 0.55 * R() : 0;
      a.lean = (R() - 0.5) * 0.7;
      a.lane = 0.55 + R() * 0.75;
      this.set(a, R() * ROAD.len);
      a.cruise = (a.leaf ? 1.9 : 2.5) + R() * 0.8;
      this.ants.push(a);
      if (a.leaf > 1.15 && R() < 0.55) this.riders.push({ on: a, seed: R() * 10, at: R() });
    }
  }
  update(dt, finger) {
    this.t += dt;
    this.near.fill(this.ants);
    for (const a of this.ants) {
      const way = a.home ? -1 : 1,
        t = ROAD.at(a.s + way * 1.6, P2);
      a.s += a.v * dt * way * clamp((a.d.x * t.dx + a.d.z * t.dz) * way);
      let wx = t.x + t.dz * way * a.lane - a.p.x,
        wz = t.z - t.dx * way * a.lane - a.p.z,
        v = a.cruise;
      const l = Math.hypot(wx, wz);
      wx /= l;
      wz /= l;
      let block = 0,
        meet = null;
      this.near.each(a.p.x, a.p.z, (b) => {
        if (b === a) return;
        const x = b.p.x - a.p.x,
          z = b.p.z - a.p.z,
          q = x * x + z * z;
        if (q > 2.2 || q < 1e-6) return;
        const f = (x * a.d.x + z * a.d.z) / Math.sqrt(q);
        if (f > 0.5) {
          const r = Math.sqrt(q),
            side = x * a.d.z - z * a.d.x > 0 ? 1 : -1;
          wx -= (a.d.z * side * 0.55) / r;
          wz += (a.d.x * side * 0.55) / r;
          if (b.home === a.home && r < 1.25 * (a.size + b.size) * 0.5) block = Math.max(block, 1 - r / 1.5);
          else if (r < 1.15 && f > 0.8) meet = b;
        } else if (q < 0.6) {
          wx -= (x / q) * 0.25;
          wz -= (z / q) * 0.25;
        }
      });
      if (meet && a.wait <= 0 && !a.met && Math.random() < 0.5) {
        a.wait = 0.35 + Math.random() * 0.7;
        a.met = 3;
        meet.wait = Math.max(meet.wait, a.wait);
        meet.met = 3;
      }
      a.met = Math.max(0, (a.met || 0) - dt);
      a.wait -= dt;
      a.o.touch += ((a.wait > 0 ? 1 : 0) - a.o.touch) * Math.min(1, dt * 9);
      a.o.pitch += ((a.wait > 0 ? 0.28 : a.leaf ? 0.22 : 0) - a.o.pitch) * Math.min(1, dt * 6);
      if (finger) {
        const x = a.p.x - finger.x,
          z = a.p.z - finger.z,
          q = Math.hypot(x, z);
        if (q < finger.r) {
          const k = 1 - q / finger.r;
          wx += (x / q) * 5 * k;
          wz += (z / q) * 5 * k;
          v = 5 + 4 * k;
          a.wait = 0;
        }
      }
      if (a.wait > 0) a.rest(dt);
      else a.step(dt, this.land, wx, 0, wz, v * (1 - 0.8 * block), 6);
      if (a.home && a.s < 0.4) this.turn(a, 0.5, false);
      else if (!a.home && a.s > ROAD.len - 1) this.turn(a, ROAD.len - 1.2, true);
    }
  }
  set(a, s) {
    a.s = s;
    const w = a.home ? -1 : 1,
      t = ROAD.at(s, P2);
    a.p.x = t.x + t.dz * w * a.lane;
    a.p.z = t.z - t.dx * w * a.lane;
    a.d.x = t.dx * w;
    a.d.z = t.dz * w;
    this.land.snap(a.p, a.n);
  }
  turn(a, s, home) {
    a.home = home;
    a.leaf = home && a.kind === 'atta' && Math.random() < 0.88 ? 0.9 + 0.55 * Math.random() : 0;
    this.set(a, s);
  }
  draw(herd, bits) {
    for (const a of this.ants) {
      a.draw(herd);
      if (a.leaf) bits.held(a, a.leaf, a.lean, this.t);
    }
    for (const r of this.riders) {
      const a = r.on;
      if (!a.leaf) continue;
      const h = a.leaf * 0.88,
        w = Math.sin(this.t * 0.7 + r.seed * 9) * 0.22 * a.leaf,
        y = a.lean + 0.09 * Math.sin(a.ph * 12.6),
        up = {
          x: a.n.x * Math.cos(y) - a.d.x * 0.22,
          y: a.n.y * Math.cos(y) - a.d.y * 0.22,
          z: a.n.z * Math.cos(y) - a.d.z * 0.22,
        },
        sx = a.d.y * a.n.z - a.d.z * a.n.y,
        sy = a.d.z * a.n.x - a.d.x * a.n.z,
        sz = a.d.x * a.n.y - a.d.y * a.n.x,
        s = Math.sin(y);
      up.x += sx * s;
      up.y += sy * s;
      up.z += sz * s;
      const f = 0.28 * a.size + w;
      stand(Q, a.d.x, a.d.y, a.d.z, up.x, up.y, up.z);
      herd.put(
        'atta',
        a.p.x + a.d.x * f + a.n.x * 0.2 + up.x * h,
        a.p.y + a.d.y * f + a.n.y * 0.2 + up.y * h,
        a.p.z + a.d.z * f + a.n.z * 0.2 + up.z * h,
        Q[0],
        Q[1],
        Q[2],
        Q[3],
        0.34,
        0,
        0,
        r.seed,
        RIDER,
      );
    }
  }
}
const RIDER = { jaw: 0.5 };
