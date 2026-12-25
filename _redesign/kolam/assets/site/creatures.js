// Everybody who comes for the flour: sparrows, ants, a palm squirrel, a child on a bicycle; a moth at the lamp; and the shadow of a palm once the sun is up.
import { T, V, geo, join, paint, pipe, ring, can, at, ball, painted, rng, TAU } from './things.js';
import { Limbs } from './kit/life.js';
import { Path, bend } from './kit/geo.js';

/* a sparrow, nose along +z, about fourteen centimetres. The folded wings are part of the body; two more come out to fly */
class Sparrows {
  constructor(n, scene) {
    const r = rng(8),
      dye = (g, f) => {
        const p = g.attributes.position,
          q = paint(g, '#fff', 0.85).attributes.color,
          c = new T.Color();
        for (let i = 0; i < p.count; i++) {
          c.set(f(p.getX(i), p.getY(i), p.getZ(i)));
          const k = 0.86 + r() * 0.28;
          q.setXYZ(i, c.r * k, c.g * k, c.b * k);
        }
        return g;
      },
      P = [];
    P.push(
      dye(at(ball(1, 16, 12), 0, 0, 0, -0.12, 0, 0, [0.0225, 0.0215, 0.04]), (x, y) =>
        y > 0.004 ? (Math.sin(x * 900) > 0.2 ? '#a06f42' : '#d6a873') : y > -0.006 ? '#dcc7a8' : '#f6ecd9',
      ),
    );
    P.push(
      dye(at(ball(1, 14, 10), 0, 0.0165, 0.041, 0, 0, 0, [0.0158, 0.0152, 0.0172]), (x, y, z) =>
        y < 0.012 && z > 0.046
          ? '#17110d'
          : y > 0.024
            ? '#b9b2a8'
            : Math.abs(x) > 0.01 && z > 0.036
              ? '#fbf3e6'
              : '#b8703c',
      ),
    );
    P.push(paint(at(new T.ConeGeometry(0.0048, 0.014, 8), 0, 0.0145, 0.063, Math.PI / 2), '#2a2420', 0.4));
    for (const s of [-1, 1]) {
      P.push(
        dye(
          at(ball(1, 12, 10), s * 0.0175, 0.006, -0.013, 0.06, s * 0.16, 0, [0.0078, 0.015, 0.04]),
          (x, y, z) =>
            z > 0.008 && z < 0.016 ? '#fff6e4' : Math.sin(z * 700 + y * 260) > 0.1 ? '#6e4527' : '#c98a4e',
        ),
      );
      P.push(
        paint(
          at(
            pipe(
              [V(0, 0, 0), V(s * 0.001, -0.001, -0.02), V(0, 0, -0.036)],
              (t) => 0.0042 * (1 - t * 0.7),
              6,
              6,
            ),
            s * 0.0135,
            0.004,
            -0.04,
            0,
            s * 0.1,
          ),
          '#2e1d12',
          0.8,
        ),
      );
      P.push(paint(at(ball(0.0023, 8, 6), s * 0.0128, 0.0195, 0.05), '#050404', 0.05));
    }
    P.push(
      dye(at(ball(1, 12, 8), 0, 0.0015, -0.064, 0.05, 0, 0, [0.0095, 0.0024, 0.03]), (x) =>
        Math.abs(x) > 0.006 ? '#a87a50' : '#5a3b24',
      ),
    );
    const wing = geo(
      ...(() => {
        const P = [],
          C = [],
          I = [],
          m = 7;
        for (let i = 0; i <= m; i++) {
          const t = i / m,
            x = 0.012 + t * 0.098,
            w = 0.054 * (1 - Math.pow(t, 2.6) * 0.8),
            z0 = 0.02 - t * t * 0.022;
          for (let j = 0; j <= 3; j++)
            P.push(x, 0.004 * Math.sin(t * 3), z0 - (w * j) / 3 - (j === 3 ? 0.005 * (i % 2) : 0));
        }
        for (let i = 0; i < m; i++)
          for (let j = 0; j < 3; j++) {
            const a = i * 4 + j,
              b = a + 4;
            I.push(a, b, a + 1, a + 1, b, b + 1);
          }
        return [P, null, I];
      })(),
    );
    dye(wing, (x, y, z) => (z > 0.01 - x * 0.1 ? '#d09a62' : x > 0.07 ? '#4a301d' : '#8a5d38'));
    const m = painted({ side: T.DoubleSide });
    this.b = new T.InstancedMesh(join(P), m, n);
    this.w = new T.InstancedMesh(wing, m, n * 2);
    for (const o of [this.b, this.w]) {
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      o.count = 0;
      scene.add(o);
    }
    this.M = new T.Matrix4();
    this.N = new T.Matrix4();
    this.x = V();
    this.y = V();
    this.z = V();
  }
  begin() {
    this.b.count = this.w.count = 0;
  }
  add(p, dx, dy, dz, size, flap, fold) {
    const { x, y, z, M, N } = this;
    z.set(dx, dy, dz).normalize();
    x.set(z.z, 0, -z.x).normalize();
    y.copy(z).cross(x);
    M.makeBasis(x, y, z).setPosition(p.x, p.y, p.z);
    this.b.setMatrixAt(this.b.count++, M);
    if (fold < 0.6)
      for (const s of [-1, 1]) {
        N.makeRotationZ(s * flap);
        N.elements[0] *= s;
        N.elements[1] *= s;
        N.premultiply(M);
        this.w.setMatrixAt(this.w.count++, N);
      }
  }
  end() {
    this.b.instanceMatrix.needsUpdate = this.w.instanceMatrix.needsUpdate = true;
  }
}
export default function creatures(w) {
  const { scene, flour, time, air, raw, pinch, clamp, mix, ease, quiet, still } = w,
    R = rng(77),
    c3 = (c) => new T.Color(c);
  const birds = new Sparrows(28, scene),
    limbs = new Limbs(null, 1500, { rough: 0.7, fur: 0.25, a: 8, b: 3 });
  scene.add(limbs.mesh);
  const LEG = c3('#6e4a34'),
    ANT = c3('#1c0f08'),
    GRAIN = c3('#fff6e4'),
    a = V(),
    b = V(),
    k = V(),
    pole = V(),
    DARK = c3('#0b0908'),
    here = () => w.here > 5.9 && w.plan.done,
    size = () => (w.small() ? 1.15 : 1.5);
  const nibble = (x, z, n = 26, size = 5, r = 0.01) => {
    flour.to(true);
    for (let i = 0; i < n; i++) {
      const t = Math.random() * TAU,
        d = Math.random() * r;
      flour.add(x + Math.cos(t) * d, z + Math.sin(t) * d, size, 0.5, 1, 1, 1);
    }
    flour.send();
  };

  /* sparrows */
  const flock = Array.from({ length: 26 }, (_, i) => ({
    i,
    s: 'gone',
    t: 0.3 + i * 0.22 + R() * 1.5,
    p: V(),
    d: R() * TAU,
    ph: R() * 9,
    dip: 0,
    flap: 0,
    fold: 0,
  }));
  // where a sparrow comes down: beside a line of flour, looking at it. o.k is the place on the line it is eating from
  const seat = (o, out) => {
    const m = o.line.m,
      i = o.k * 2,
      dx = m[i + 2] - m[i - 2],
      dz = m[i + 3] - m[i - 1],
      l = Math.hypot(dx, dz) || 1,
      r = 0.066 * size();
    o.ex = m[i];
    o.ez = m[i + 1];
    o.look = Math.atan2((dz / l) * -o.side, (dx / l) * o.side);
    return out.set(o.ex + (dz / l) * o.side * r, 0.034 * size(), o.ez - (dx / l) * o.side * r);
  };
  const inside = (x, z, k = 0.9) => {
    const s = w.supper;
    return (
      Math.abs(x - s.x) < s.rx * k &&
      Math.abs(z - s.z) < s.rz * k &&
      !(Math.abs(x) < s.words.w && z > s.words.a && z < s.words.b)
    );
  };
  const spot = (o, out) => {
    const P = w.plan.parts;
    for (let i = 0; i < 260; i++) {
      const p = P[((R() * (P.length - (o.i % 5 ? 1 : 0))) | 0) + (o.i % 5 ? 1 : 0)];
      if ((o.i % 5 && p.id === 'name') || (p.star && i < 60)) continue;
      o.line = p;
      o.k = 2 + ((R() * (p.geo.n - 5)) | 0);
      o.side = R() < 0.5 ? -1 : 1;
      seat(o, out);
      if (
        inside(out.x, out.z) &&
        !flock.some(
          (q) =>
            q !== o &&
            q.s !== 'gone' &&
            Math.hypot((q.b || q.p).x - out.x, (q.b || q.p).z - out.z) < 0.17 * size(),
        )
      )
        break;
    }
    return out;
  };
  const leave = (o, x, z) => {
    o.s = 'off';
    o.t = 0;
    o.a = o.p.clone();
    const l = Math.hypot(o.p.x - x, o.p.z - z) || 1;
    o.v = V(((o.p.x - x) / l) * 0.7 + (R() - 0.5) * 0.7, 0.55, ((o.p.z - z) / l) * 0.5 - 0.7);
    o.d = Math.atan2(o.v.x, o.v.z);
  };
  w.scare = (x, z, r) => {
    for (const o of flock) if (o.s === 'down' && Math.hypot(o.p.x - x, o.p.z - z) < r) leave(o, x, z);
    if (sq.s !== 'gone' && Math.hypot(sq.p.x - x, sq.p.z - z) < r)
      ((sq.s = 'run'), (sq.to = null), (sq.home = true));
  };
  function sparrows(dt) {
    if (!w.supper) return;
    const there = here(),
      n = w.small() ? 14 : 26,
      m = w.hand,
      B = size();
    birds.begin();
    let peeps = 0;
    for (const o of flock) {
      if (o.i >= n) break;
      o.t -= o.s === 'gone' ? dt : 0;
      const q = o.p;
      if (o.s === 'gone') {
        if (quiet && there) {
          spot(o, q);
          o.d = o.look;
          o.s = 'down';
          o.busy = 1;
          o.dip = o.i % 4 ? 0.95 : 0;
          for (let i = 0; i < 3; i++)
            nibble(o.ex + (R() - 0.5) * 0.05, o.ez + (R() - 0.5) * 0.05, 40, 7, 0.016);
        } else if (there && o.t < 0) {
          o.s = 'in';
          o.t = 0;
          o.b = spot(o, V());
          o.a = V(o.b.x + 0.5 + R() * 0.8, 0.9, o.b.z - 1.3 - R() * 0.4);
          o.d = Math.atan2(o.b.x - o.a.x, o.b.z - o.a.z);
        } else continue;
      }
      if (o.s === 'in') {
        o.t += dt / 1.15;
        const f = Math.min(1, o.t),
          g = 1 - Math.pow(1 - f, 1.8);
        q.lerpVectors(o.a, o.b, g);
        q.y = mix(o.a.y, o.b.y, 1 - Math.pow(1 - f, 2.6)) + 0.05 * Math.sin(f * 3.1);
        o.flap = Math.sin(time.value * 62 + o.ph) * 0.9;
        o.fold = 0;
        if (f >= 1) {
          o.s = 'down';
          o.d = o.look;
          o.pecks = 3;
          o.busy = 0.3 + R();
          o.hop = 0;
        }
      } else if (o.s === 'off') {
        o.t += dt;
        q.copy(o.a).addScaledVector(o.v, o.t * 1.5 + o.t * o.t * 0.6);
        o.flap = Math.sin(time.value * 66 + o.ph) * 0.95;
        o.fold = 0;
        if (o.t > 1.6) {
          o.s = 'gone';
          o.t = 4 + R() * 7;
        }
      } else {
        o.flap = 0;
        o.fold = mix(o.fold, 1, Math.min(1, dt * 12));
        if (quiet) o.fold = 1;
        if (m.idle < 0.4 && Math.hypot(q.x - m.x, q.z - m.z) < 0.16 * B && !quiet) {
          leave(o, m.x, m.z);
          w.sound?.wings();
          continue;
        }
        if (!there && !quiet) {
          leave(o, q.x, q.z + 0.3);
          continue;
        }
        if (!quiet) {
          o.busy -= dt;
          if (o.hop > 0) {
            o.hop -= dt / 0.15;
            const f = 1 - Math.max(0, o.hop);
            q.lerpVectors(o.a, o.b, f);
            q.y = 0.034 * B + Math.sin(f * Math.PI) * 0.03 * B;
            if (o.hop <= 0) {
              q.y = 0.034 * B;
              o.d = o.look;
              o.pecks = R() < 0.85 ? 2 + ((R() * 4) | 0) : 0;
              o.busy = 0.2 + R() * 0.7;
            }
          } else if (o.pecks > 0) {
            o.peck = (o.peck || 0) + dt * 7;
            o.dip = Math.max(0, Math.sin(o.peck));
            if (o.peck > Math.PI) {
              o.peck = 0;
              o.pecks--;
              nibble(o.ex + (Math.random() - 0.5) * 0.02, o.ez + (Math.random() - 0.5) * 0.02, 34, 7, 0.016);
              w.sound?.peck();
            }
          } else if (o.busy < 0) {
            o.dip = 0;
            const n0 = o.line.geo.n,
              was = o.k;
            o.a = q.clone();
            o.b = V();
            o.k = clamp(o.k + (R() < 0.5 ? -1 : 1) * (3 + ((R() * 6) | 0)), 2, n0 - 3);
            if (R() < 0.15) o.side *= -1;
            seat(o, o.b);
            if (!inside(o.b.x, o.b.z, 1) || Math.hypot(o.b.x - q.x, o.b.z - q.z) > 0.3 * B) {
              o.k = was;
              seat(o, o.b);
            }
            o.d = Math.atan2(o.b.x - q.x, o.b.z - q.z) || o.look;
            o.hop = 1;
          } else o.dip *= 0.8;
        }
      }
      const dx = Math.sin(o.d),
        dz = Math.cos(o.d),
        dn = o.s === 'down' ? 0.22 - o.dip * 1.0 : o.s === 'in' ? -0.2 : 0.45;
      birds.add(q, dx, dn, dz, B, o.flap, o.fold);
      if (o.s === 'down') {
        peeps++;
        for (const s of [-1, 1]) {
          const hx = q.x + dz * s * 0.012 * B,
            hz = q.z - dx * s * 0.012 * B;
          limbs.add(
            a.set(hx, q.y - 0.012 * B, hz),
            b.set(hx + dx * 0.006 * B, q.y - 0.032 * B, hz + dz * 0.006 * B),
            0.0022 * B,
            0.0016 * B,
            LEG,
          );
          limbs.add(
            b,
            k.set(hx + dx * 0.018 * B, q.y - 0.033 * B, hz + dz * 0.018 * B),
            0.0016 * B,
            0.0012 * B,
            LEG,
          );
        }
        const f = Math.hypot(1, dn) / B,
          ex = q.x + (dx * 0.052) / f,
          ey = q.y + (0.052 * dn) / f + 0.01 * B,
          ez = q.z + (dz * 0.052) / f;
        for (const s of [-1, 1])
          limbs.add(
            a.set(ex + dz * s * 0.0105 * B, ey, ez - dx * s * 0.0105 * B),
            a,
            0.0024 * B,
            0.0024 * B,
            DARK,
            1,
          );
      }
    }
    birds.end();
    w.peeps = peeps;
  }

  /* ants: out along one line, home along the same one, each with a grain bigger than its head */
  const ants = Array.from({ length: 46 }, (_, i) => ({
    s: R(),
    v: 0.045 + R() * 0.02,
    ph: R() * 9,
    o: (R() - 0.5) * 0.012,
    back: R() < 0.5,
  }));
  let trail = null;
  function march(dt) {
    const s = w.supper;
    if (!s || w.u < 0.8) return;
    if (!trail || trail.for !== s) {
      const r = rng(5),
        A = [-s.rx - 1.1, s.rz * 0.8],
        B = [-s.rx * 0.72, s.rz * 0.52],
        pts = [];
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        pts.push(V(mix(A[0], B[0], t), 0, mix(A[1], B[1], t) + (i && i < 7 ? (r() - 0.5) * 0.16 : 0)));
      }
      trail = new Path(pts);
      trail.for = s;
    }
    const n = w.small() ? 26 : 46,
      m = w.hand;
    for (let i = 0; i < n; i++) {
      const o = ants[i];
      const L = trail.len;
      if (!quiet) {
        o.s += ((o.back ? -1 : 1) * o.v * dt) / L;
        if (o.s > 1.04) {
          o.back = true;
          o.s = 1.04;
          trail.p(L, a);
          nibble(a.x + 0.012, a.z, 4, 5);
        }
        if (o.s < -0.02) {
          o.back = false;
          o.s = -0.02;
        }
      }
      trail.p(clamp(o.s) * L, a);
      trail.d(clamp(o.s) * L, b);
      const g = o.back ? -1 : 1,
        fx = b.x * g,
        fz = b.z * g,
        w1 = Math.sin(time.value * 2 + o.ph) * 0.004 + o.o + (o.back ? 0.005 : -0.005);
      let x = a.x - b.z * w1,
        z = a.z + b.x * w1;
      const md = Math.hypot(x - m.x, z - m.z);
      if (m.idle < 2 && md < 0.07) {
        x += ((x - m.x) / md) * (0.07 - md) * 0.8;
        z += ((z - m.z) / md) * (0.07 - md) * 0.8;
      }
      const y = 0.0062,
        S = 0.01,
        P = (f, r, u) => V(x + (fx * f - fz * r) * S, y + u * S, z + (fz * f + fx * r) * S);
      limbs.add(P(-1.25, 0, 0.1), P(-0.55, 0, 0.1), 0.42 * S, 0.3 * S, ANT, 0.5);
      limbs.add(P(-0.3, 0, 0.1), P(0.25, 0, 0.1), 0.2 * S, 0.22 * S, ANT, 0.5);
      limbs.add(P(0.62, 0, 0.12), P(0.75, 0, 0.1), 0.31 * S, 0.27 * S, ANT, 0.5);
      const ph = time.value * 15 + o.ph;
      for (const r of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const sw = Math.sin(ph + ((j % 2) ^ (r > 0 ? 1 : 0)) * Math.PI) * 0.28,
            f0 = (j - 1) * 0.3;
          limbs.add(
            P(f0, r * 0.15, 0),
            P(f0 + (j - 1) * 0.5 + sw, r * 0.95, -0.45),
            0.06 * S,
            0.045 * S,
            ANT,
            0.3,
          );
        }
      if (o.back) limbs.add(P(1.15, 0, 0.25), P(1.2, 0.1, 0.25), 0.34 * S, 0.3 * S, GRAIN);
    }
  }

  /* a palm squirrel: three pale stripes, a tail like a bottle brush */
  const sq = { s: 'gone', t: 3, p: V(), d: 0, ph: 0, go: 0 },
    FUR = c3('#a07a50'),
    PALE = c3('#fff0cf'),
    BELLY = c3('#d8c3a0'),
    TAIL = c3('#b89870');
  function squirrel(dt) {
    const s = w.supper;
    if (!s) return;
    const there = here(),
      h = s.rx + 0.3,
      q = sq.p,
      m = w.hand,
      G = size(),
      S0 = s.seat;
    if (sq.s === 'gone') {
      if (quiet && there) {
        sq.s = 'sit';
        q.set(S0[0], 0, S0[1]);
        sq.d = S0[2];
        for (let i = 0; i < 4; i++)
          nibble(
            q.x + Math.sin(sq.d) * 0.15 + (R() - 0.5) * 0.06,
            q.z + Math.cos(sq.d) * 0.15 + (R() - 0.5) * 0.06,
            40,
            7,
            0.02,
          );
      } else {
        if (there) sq.t -= dt;
        if (sq.t > 0) return;
        sq.s = 'run';
        sq.home = false;
        q.set(h + 0.6, 0, s.rz * 0.9);
        sq.to = S0;
      }
    }
    if (sq.s === 'run') {
      const to = sq.home ? [h + 0.7, s.rz * 0.6] : sq.to,
        dx = to[0] - q.x,
        dz = to[1] - q.z,
        l = Math.hypot(dx, dz),
        v = sq.home ? 1.5 : 0.85 * (Math.sin(time.value * 2.6) > -0.35 ? 1 : 0);
      sq.d = Math.atan2(dx, dz) + Math.sin(time.value * 5) * 0.12;
      sq.go = v ? 1 : 0;
      q.x += (dx / l) * v * dt;
      q.z += (dz / l) * v * dt;
      sq.ph += v * dt * 11;
      if (l < 0.03) {
        if (sq.home) {
          sq.s = 'gone';
          sq.t = 9 + R() * 12;
        } else {
          sq.s = 'sit';
          sq.t = 12 + R() * 10;
          sq.d = S0[2];
        }
      }
    } else if (sq.s === 'sit' && !quiet) {
      sq.go = 0;
      sq.t -= dt;
      if (Math.random() < dt * 1.5) nibble(q.x + Math.sin(sq.d) * 0.07, q.z + Math.cos(sq.d) * 0.07, 30, 5);
      if (sq.t < 0 || !there || (m.idle < 0.4 && Math.hypot(q.x - m.x, q.z - m.z) < 0.2 * G)) {
        sq.s = 'run';
        sq.home = true;
      }
    }
    const sit = sq.s === 'sit' ? 1 : 0,
      dx = Math.sin(sq.d),
      dz = Math.cos(sq.d),
      hop = sq.go * Math.abs(Math.sin(sq.ph)) * 0.02,
      P = (r, u, f) => V(q.x + (dx * f + dz * r) * G, (u + hop) * G, q.z + (dz * f - dx * r) * G),
      t0 = time.value,
      nib = sit ? Math.sin(t0 * 24) * 0.0016 : 0,
      L = (a, b, r1, r2, c, s = 0) => limbs.add(a, b, r1 * G, r2 * G, c, s),
      S = 1.12,
      R1 = (r, u, f) => P(r * S, u * S, f * S);
    // the body, low and long, with its haunches; three pale stripes; the head with round ears and eyes on the sides
    L(R1(0, 0.026, -0.046), R1(0, 0.027, -0.006), 0.0255, 0.0235, FUR);
    L(R1(0, 0.027, -0.006), R1(0, 0.029, 0.034), 0.0235, 0.0175, FUR);
    L(R1(0, 0.029, 0.034), R1(0, 0.033, 0.054), 0.0165, 0.0165, FUR);
    L(R1(0, 0.033, 0.054), R1(0, 0.032 + nib, 0.066), 0.0168, 0.0125, FUR);
    L(R1(0, 0.032 + nib, 0.066), R1(0, 0.029 + nib, 0.08), 0.0115, 0.0052, PALE);
    L(R1(0, 0.031 + nib, 0.068), R1(0, 0.031 + nib, 0.079), 0.0108, 0.005, FUR);
    L(R1(0, 0.0285 + nib, 0.0845), R1(0, 0.0285 + nib, 0.0848), 0.0022, 0.0022, DARK, 1);
    for (const r of [-1, 0, 1]) {
      const up = r ? 0.0225 : 0.0258;
      let a0 = R1(r * 0.0075, 0.026 + up * 0.93, -0.06);
      for (const [f, u, k] of [
        [-0.03, 0.0262, 1.2],
        [0, 0.0268, 1.1],
        [0.03, 0.0285, 0.8],
      ]) {
        const a1 = R1(r * 0.0105 * k, u + (f > 0.02 ? up * 0.74 : up * 0.955), f);
        L(a0, a1, 0.0026, 0.0026, PALE);
        a0 = a1;
      }
    }
    for (const r of [-1, 1]) {
      L(R1(r * 0.0125, 0.041, 0.049), R1(r * 0.0165, 0.046, 0.047), 0.0062, 0.0048, FUR);
      L(R1(r * 0.015, 0.044, 0.0505), R1(r * 0.0162, 0.0455, 0.05), 0.0034, 0.0028, BELLY);
      const y = R1(r * 0.0132, 0.037 + nib * 0.5, 0.0635);
      L(y, y, 0.0036, 0.0036, DARK, 1);
      const c = Math.sin(sq.ph * 2) * 0.02 * sq.go;
      L(R1(r * 0.021, 0.022, -0.044), R1(r * 0.024, 0.016, -0.016 - c), 0.0165, 0.0105, FUR);
      L(R1(r * 0.024, 0.006, -0.03 - c), R1(r * 0.026, 0.004, -0.004 - c), 0.0062, 0.0042, BELLY);
      const w1 = sit ? r * 0.006 : r * 0.017;
      L(R1(r * 0.016, 0.02, 0.032), R1(sit ? r * 0.02 : w1, 0.01, 0.05 + c), 0.0085, 0.0056, FUR);
      L(
        R1(sit ? r * 0.02 : w1, 0.01, 0.05 + c),
        R1(w1, sit ? 0.02 + nib : 0.004, 0.08 + c),
        0.0052,
        0.0036,
        BELLY,
      );
      for (let i = 0; i < 3; i++) {
        const a = -0.5 + i * 0.5;
        L(
          R1(r * 0.007, 0.029 + nib, 0.076),
          R1(r * 0.027, 0.029 + a * 0.01, 0.082 + a * 0.01),
          0.0005,
          0.0003,
          PALE,
        );
      }
    }
    if (sit) L(R1(-0.003, 0.021 + nib, 0.086), R1(0.004, 0.021 + nib, 0.087), 0.0062, 0.0056, GRAIN);
    // the tail lies along the ground in an S and flicks; it is mostly hair
    const N = 15,
      sp = (i) => {
        const t = i / N,
          k = sit ? 0.034 : 0.014;
        return P(
          Math.sin(t * 4.2 + 0.3 + Math.sin(t0 * 1.7) * 0.3) * k * t * 1.7 +
            Math.sin(sq.ph + t * 4) * 0.012 * sq.go * t,
          0.024 + 0.012 * Math.sin(t * 3),
          (-0.062 - 0.15 * t) * 1.08,
        );
      };
    let f0 = sp(0);
    const hr = V();
    for (let i = 1; i <= N; i++) {
      const t = i / N,
        f1 = sp(i),
        fat = (0.012 + 0.013 * Math.sin(Math.min(1, t * 1.15) * 2.5)) * G;
      L(f0, f1, 0.0105 * (1.1 - t * 0.7), 0.0105 * (1.1 - t * 0.7), i % 3 ? TAIL : FUR);
      const bx = f0.x - f1.x,
        bz = f0.z - f1.z,
        l = Math.hypot(bx, bz) || 1;
      for (let j = 0; j < 11; j++) {
        const a = (j / 11) * TAU + i * 1.7,
          s = Math.cos(a) * fat * 1.35,
          u = Math.sin(a) * fat;
        hr.set(
          f1.x - (bz / l) * s - (bx / l) * fat * 1.25,
          f1.y + u,
          f1.z + (bx / l) * s - (bz / l) * fat * 1.25,
        );
        L(f1, hr, 0.0052, 0.0014, (i + j) % 4 === 0 ? PALE : j % 2 ? TAIL : BELLY);
      }
      f0 = f1;
    }
  }

  /* a child on a bicycle, who does not look down */
  const bike = (() => {
      const g = new T.Group(),
        RED = '#d3202a',
        tyre = '#141414',
        P = [];
      const pi = (l, r, c, ro = 0.3, me = 0) =>
        P.push(
          paint(
            pipe(
              l.map((q) => V(...q)),
              r,
              8,
              l.length * 4,
            ),
            c,
            ro,
            me,
          ),
        );
      pi(
        [
          [0, 0.3, -0.2],
          [0, 0.46, -0.12],
        ],
        0.011,
        RED,
      );
      pi(
        [
          [0, 0.3, -0.2],
          [0, 0.24, 0],
        ],
        0.01,
        RED,
      );
      pi(
        [
          [0, 0.24, 0],
          [0, 0.46, -0.12],
        ],
        0.011,
        RED,
      );
      pi(
        [
          [0, 0.24, 0],
          [0, 0.45, 0.25],
        ],
        0.013,
        RED,
      );
      pi(
        [
          [0, 0.45, -0.1],
          [0, 0.47, 0.25],
        ],
        0.011,
        RED,
      );
      pi(
        [
          [0, 0.4, 0.26],
          [0, 0.56, 0.23],
        ],
        0.012,
        '#c9ccd0',
        0.2,
        1,
      );
      pi(
        [
          [-0.17, 0.6, 0.14],
          [-0.12, 0.62, 0.2],
          [0, 0.57, 0.225],
          [0.12, 0.62, 0.2],
          [0.17, 0.6, 0.14],
        ],
        0.008,
        '#d8dade',
        0.15,
        1,
      );
      for (const s of [-1, 1]) {
        pi(
          [
            [s * 0.17, 0.6, 0.15],
            [s * 0.175, 0.597, 0.09],
          ],
          0.013,
          '#1a1a1a',
          0.8,
        );
        pi(
          [
            [s * 0.032, 0.19, 0.34],
            [s * 0.032, 0.3, 0.3],
            [0, 0.4, 0.26],
          ],
          0.008,
          RED,
        );
        pi(
          [
            [s * 0.035, 0.19, -0.32],
            [0, 0.3, -0.2],
          ],
          0.007,
          RED,
        );
        pi(
          [
            [s * 0.035, 0.19, -0.32],
            [s * 0.02, 0.24, 0],
          ],
          0.007,
          RED,
        );
      }
      P.push(paint(at(ball(1, 16, 10), 0, 0.5, -0.13, 0, 0, 0, [0.055, 0.022, 0.1]), '#22180f', 0.5));
      P.push(paint(at(ball(0.022, 14, 8), 0.06, 0.635, 0.185), '#e8eaee', 0.1, 1));
      const frame = new T.Mesh(join(P), painted({}));
      frame.castShadow = true;
      g.add(frame);
      const wheel = () => {
        const Q = [
          paint(at(ring(0.178, 0.016, 44, 10), 0, 0, 0, 0, Math.PI / 2), tyre, 0.85),
          paint(at(ring(0.16, 0.006, 44, 6), 0, 0, 0, 0, Math.PI / 2), '#d5d8dc', 0.2, 1),
          paint(at(can(0.012, 0.012, 0.07, 10), 0, 0, 0, 0, 0, Math.PI / 2), '#d5d8dc', 0.2, 1),
        ];
        for (let i = 0; i < 14; i++) {
          const t = (i / 14) * TAU;
          Q.push(
            paint(
              pipe(
                [V(((i % 2) - 0.5) * 0.03, 0, 0), V(0, Math.cos(t) * 0.16, Math.sin(t) * 0.16)],
                0.0013,
                4,
                1,
              ),
              '#e6e8ea',
              0.2,
              1,
            ),
          );
        }
        const m = new T.Mesh(join(Q), painted({}));
        m.castShadow = true;
        return m;
      };
      g.front = wheel();
      g.back = wheel();
      g.front.position.set(0, 0.19, 0.34);
      g.back.position.set(0, 0.19, -0.32);
      g.add(g.front, g.back);
      g.visible = false;
      scene.add(g);
      return g;
    })(),
    ride = { t: 9, on: false, s: 0 },
    SKIN = c3('#7a4a2c'),
    SHIRT = c3('#f2b705'),
    SHORTS = c3('#27406e'),
    HAIR = c3('#0d0907'),
    BOW = c3('#e0245e');
  w.ride = () => {
    if (!ride.on) ride.t = -1;
  };
  function rider(dt) {
    const s = w.supper;
    if (!s) return;
    const h = s.rx;
    if (!ride.on) {
      if (here() && w.here > 5.9 && !quiet) ride.t -= dt;
      if (ride.t > 0) return;
      ride.on = true;
      ride.s = 0;
      ride.carry = 0;
      ride.path = new Path([
        V(h + 1.6, 0, s.z - s.rz * 0.7),
        V(h * 0.4, 0, s.z - s.rz * 0.57),
        V(-h * 0.3, 0, s.z - s.rz * 0.62),
        V(-h - 1.7, 0, s.z - s.rz * 0.72),
      ]);
      w.sound?.bell();
    }
    const v = 1.35,
      P0 = ride.path;
    ride.s += v * dt;
    const L = P0.len;
    if (ride.s > L) {
      ride.on = false;
      ride.t = 45;
      bike.visible = false;
      return;
    }
    const mid = P0.p(ride.s, V()),
      d = P0.d(ride.s, V()),
      y = Math.atan2(d.x, d.z);
    bike.visible = true;
    bike.position.copy(mid);
    bike.rotation.set(0, y, Math.sin(ride.s * 5) * 0.05);
    bike.front.rotation.x = bike.back.rotation.x = ride.s / 0.19;
    const Q = (r, u, f) => bike.localToWorld(V(r, u, f));
    bike.updateMatrixWorld();
    const ph = (ride.s / 0.19) * 0.75,
      hip = Q(0, 0.56, -0.12),
      ch = Q(0, 0.8, -0.02),
      nk = Q(0, 0.88, 0.01),
      hd = Q(0, 0.985, 0.03);
    limbs.add(hip, ch, 0.085, 0.088, SHIRT);
    limbs.add(Q(-0.07, 0.82, -0.01), Q(0.07, 0.82, -0.01), 0.05, 0.05, SHIRT);
    limbs.add(nk, hd, 0.035, 0.04, SKIN);
    limbs.add(hd, Q(0, 1.0, 0.04), 0.083, 0.08, SKIN);
    limbs.add(Q(0, 1.02, -0.005), Q(0, 1.045, 0.01), 0.088, 0.082, HAIR);
    limbs.add(Q(0, 0.99, -0.03), Q(0, 1.02, -0.02), 0.082, 0.086, HAIR);
    for (const r of [-1, 1]) {
      const f = ph + (r > 0 ? Math.PI : 0),
        ft = Q(r * 0.075, 0.2 + Math.cos(f) * 0.075, 0.02 + Math.sin(f) * 0.075),
        hp = Q(r * 0.05, 0.54, -0.1),
        fw = V(Math.sin(y), 0.4, Math.cos(y));
      bend(hp, ft, 0.22, 0.22, fw, k);
      limbs.add(hp, k, 0.052, 0.04, SHORTS);
      limbs.add(k, ft, 0.033, 0.024, SKIN);
      limbs.add(ft, Q(r * 0.078, 0.185 + Math.cos(f) * 0.075, 0.09 + Math.sin(f) * 0.075), 0.024, 0.02, DARK);
      const sh = Q(r * 0.1, 0.82, 0.0),
        hn = Q(r * 0.165, 0.615, 0.13);
      bend(sh, hn, 0.16, 0.16, V(r * 0.6, -0.6, 0), k);
      limbs.add(sh, k, 0.034, 0.026, SHIRT);
      limbs.add(k, hn, 0.022, 0.018, SKIN);
      const pl = Math.sin(time.value * 7 + r) * 0.02,
        p1 = Q(r * 0.075, 0.97, -0.05),
        p2 = Q(r * 0.1 + pl, 0.87, -0.13),
        p3 = Q(r * 0.1 + pl * 2, 0.79, -0.19);
      limbs.add(p1, p2, 0.024, 0.018, HAIR);
      limbs.add(p2, p3, 0.018, 0.012, HAIR);
      limbs.add(p2, p2, 0.026, 0.026, BOW);
    }
    // the tyres lift the flour and print it further on
    for (const [f, off] of [
      [0.34, 0],
      [-0.32, 0.006],
    ]) {
      const c = Q(off, 0, f),
        on = Math.abs(c.x) < s.rx && Math.abs(c.z) < s.rz;
      flour.to(true);
      const n = 90;
      for (let i = 0; i < n; i++) {
        const q = (Math.random() - 0.5) * v * dt * 1.4,
          r = (Math.random() - 0.5) * 0.024;
        flour.add(c.x + d.x * q - d.z * r, c.z + d.z * q + d.x * r, 4.6, 0.34, 1, 1, 1);
      }
      flour.send();
      ride.carry = on ? 1 : ride.carry * Math.exp(-dt * 1.1);
      if (ride.carry > 0.05) {
        flour.to();
        for (let i = 0; i < 60; i++) {
          const q = (Math.random() - 0.5) * v * dt * 1.3,
            lane = ((Math.random() * 3) | 0) - 1,
            u = ride.s + f + q;
          if (Math.sin(u * 420 + lane * 2) < -0.1) continue;
          flour.add(
            c.x + d.x * q - d.z * lane * 0.007,
            c.z + d.z * q + d.x * lane * 0.007,
            3,
            0.5 * ride.carry,
            1,
            0.95,
            0.88,
          );
        }
        flour.send();
      }
    }
    if (ride.carry === 1 && Math.random() < 0.6)
      for (let i = 0; i < 5; i++)
        air.add(
          time.value,
          0.3,
          mid.x + (Math.random() - 0.5) * 0.05,
          0.01,
          mid.z,
          -d.x * 0.3 + (Math.random() - 0.5) * 0.3,
          0.3 + Math.random() * 0.5,
          -d.z * 0.3 + (Math.random() - 0.5) * 0.3,
          1,
          0.95,
          0.9,
        );
    w.scare(mid.x, mid.z, 0.6);
  }

  /* a moth at the tall lamp */
  const moth = (() => {
    const g = geo(
      [
        0, 0, -0.6, 0, 0, 0.5, 1, 0.1, 0.5, 0.95, 0.1, -0.35, 0, 0, -0.6, 0, 0, 0.5, -1, 0.1, 0.5, -0.95, 0.1,
        -0.35,
      ],
      null,
      [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6],
    );
    g.computeVertexNormals();
    const m = new T.Mesh(paint(g, '#b9a483', 0.9), painted({ side: T.DoubleSide }));
    m.visible = false;
    scene.add(m);
    return m;
  })();
  function flutter() {
    const l = w.lamps.find((l) => l.kind !== 'clay');
    if (!l || l.k < 0.5 || w.u > 0.2) {
      moth.visible = false;
      w.movers = [];
      return;
    }
    const t = time.value,
      r = l.r * (0.36 + 0.1 * Math.sin(t * 0.9)),
      A = t * 2.6 + Math.sin(t * 1.7) * 1.2,
      x = l.x + Math.cos(A) * r,
      z = l.z + Math.sin(A) * r,
      y = l.r * (0.92 + 0.16 * Math.sin(t * 2.3));
    moth.visible = true;
    moth.position.set(x, y, z);
    const f = Math.abs(Math.sin(t * 31));
    moth.scale.set(0.014 * (0.35 + 0.65 * f), 0.014 * (1 + 4 * (1 - f)), 0.014);
    moth.rotation.y = -A;
    w.movers = [[x, y - 0.02, z, 0.006]];
  }

  /* the palm at the edge of the yard is never seen, only its shadow */
  const frond = (() => {
      const P = [],
        I = [],
        q = (a, b, c, d) => {
          const o = P.length / 3;
          P.push(...a, ...b, ...c, ...d);
          I.push(o, o + 1, o + 2, o, o + 2, o + 3);
        },
        r = rng(3);
      for (let i = 0; i < 40; i++) {
        const t = i / 40,
          y = t * 1.5,
          bx = 0.2 * t * t,
          l = (0.36 * Math.sin(Math.PI * Math.min(0.97, 0.16 + t * 0.86)) + 0.03) * (0.9 + r() * 0.2);
        q(
          [bx - 0.01 * (1 - t), y, 0],
          [bx + 0.01 * (1 - t), y, 0],
          [0.2 * (t + 0.026) ** 2 + 0.009 * (1 - t), y + 0.04, 0],
          [0.2 * (t + 0.026) ** 2 - 0.009 * (1 - t), y + 0.04, 0],
        );
        for (const s of [-1, 1]) {
          const a = 0.62 + t * 0.35 + (r() - 0.5) * 0.14,
            ex = bx + s * l * Math.cos(a * 0.8),
            ey = y + l * Math.sin(a),
            wd = 0.011;
          q(
            [bx, y - wd, 0],
            [bx + s * l * 0.5, (y + ey) / 2 - wd - 0.006, 0],
            [ex, ey, 0],
            [bx + s * l * 0.45, (y + ey) / 2 + wd, 0],
          );
        }
      }
      const g = geo(P, null, I),
        m = new T.InstancedMesh(
          g,
          new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }),
          6,
        );
      m.castShadow = true;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    })(),
    M = new T.Matrix4(),
    X = V(),
    Y = V(),
    Z = V();
  function palm() {
    frond.visible = w.now.sun[0] > 0.01;
    if (!w.supper) frond.visible = false;
    if (!frond.visible) return;
    const { rx: h, rz: v, z: z0 } = w.supper,
      d = w.F.uSunD.value,
      t = time.value,
      K = Math.min(1, h / 2),
      S = [
        [h * 1.06, -v * (w.small() ? 1.3 : 1.15), 2.5, 1.7 * K],
        [h * 1.28, v * (w.small() ? 0.85 : 0.3), 2.2, 1.5 * K],
        [h * 0.55, -v * 1.55, 2.8, 1.3 * K],
        [-h * 0.75, -v * 1.55, 2.6, 1.4 * K],
        [h * 1.3, v * 1.0, 2.6, 1.4 * K],
        [-h * 1.25, v * 0.2, 0.5, 1.2 * K],
      ];
    X.set(d.z, 0, -d.x).normalize();
    S.forEach(([x, z, a, k], i) => {
      const sw = still ? 0 : 0.05 * Math.sin(t * 0.7 + i * 2) + 0.02 * Math.sin(t * 1.9 + i),
        A = a + sw,
        c = Math.cos(A),
        s = Math.sin(A),
        el = d.y;
      /* laid out on the floor first, then pushed back along the light */ const u1 = V(
          c,
          0,
          s,
        ).multiplyScalar(k),
        u2 = V(-s, 0, c).multiplyScalar(k),
        up = (q) => {
          const a = q.dot(d),
            r = q.clone().addScaledVector(d, -a);
          return r;
        },
        ux = up(u1),
        uy = up(u2);
      Z.copy(d);
      M.makeBasis(ux, uy, Z).setPosition(x + d.x * 2.9, d.y * 2.9, z0 + z + d.z * 2.9);
      frond.setMatrixAt(i, M);
    });
    frond.instanceMatrix.needsUpdate = true;
  }

  return (dt) => {
    w.hand.idle = (w.hand.idle ?? 9) + dt;
    limbs.begin();
    sparrows(dt);
    march(dt);
    squirrel(dt);
    rider(dt);
    limbs.end();
    flutter();
    palm();
  };
}
