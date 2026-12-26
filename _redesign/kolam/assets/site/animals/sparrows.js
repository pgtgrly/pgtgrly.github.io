/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sparrows. They come down beside a line, eat along it, and go up when a hand or a bicycle comes near.
import { rng, paint, T, at, ball, pipe, V, geo, painted, join, TAU } from '../floor/things.js';
import { scene, phone, time } from '../stage.js';
import { c3, luck, size, here, nibble, limbs, DARK } from './limbs.js';
import { live } from '../live.js';
import { sq } from './squirrel.js';
import { hand } from '../stops/hand.js';
import { quiet, mix, clamp } from '../page.js';
import { sound } from '../voice.js';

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
const birds = new Sparrows(28, scene);
const LEG = c3('#6e4a34');
const a = V();
const b = V();
const k = V();
const flock = Array.from({ length: 26 }, (_, i) => ({
  i,
  s: 'gone',
  t: 0.3 + i * 0.22 + luck() * 1.5,
  p: V(),
  d: luck() * TAU,
  ph: luck() * 9,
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
  const s = live.supper;
  return (
    Math.abs(x - s.x) < s.rx * k &&
    Math.abs(z - s.z) < s.rz * k &&
    !(Math.abs(x) < s.words.w && z > s.words.a && z < s.words.b)
  );
};
const spot = (o, out) => {
  const P = live.plan.parts;
  for (let i = 0; i < 260; i++) {
    const p = P[((luck() * (P.length - (o.i % 5 ? 1 : 0))) | 0) + (o.i % 5 ? 1 : 0)];
    if ((o.i % 5 && p.id === 'name') || (p.star && i < 60)) continue;
    o.line = p;
    o.k = 2 + ((luck() * (p.geo.n - 5)) | 0);
    o.side = luck() < 0.5 ? -1 : 1;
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
  o.v = V(((o.p.x - x) / l) * 0.7 + (luck() - 0.5) * 0.7, 0.55, ((o.p.z - z) / l) * 0.5 - 0.7);
  o.d = Math.atan2(o.v.x, o.v.z);
};
export const scare = (x, z, r) => {
  for (const o of flock) if (o.s === 'down' && Math.hypot(o.p.x - x, o.p.z - z) < r) leave(o, x, z);
  if (sq.s !== 'gone' && Math.hypot(sq.p.x - x, sq.p.z - z) < r)
    ((sq.s = 'run'), (sq.to = null), (sq.home = true));
};
export function sparrows(dt) {
  if (!live.supper) return;
  const there = here(),
    n = phone() ? 14 : 26,
    m = hand,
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
          nibble(o.ex + (luck() - 0.5) * 0.05, o.ez + (luck() - 0.5) * 0.05, 40, 7, 0.016);
      } else if (there && o.t < 0) {
        o.s = 'in';
        o.t = 0;
        o.b = spot(o, V());
        o.a = V(o.b.x + 0.5 + luck() * 0.8, 0.9, o.b.z - 1.3 - luck() * 0.4);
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
        o.busy = 0.3 + luck();
        o.hop = 0;
      }
    } else if (o.s === 'off') {
      o.t += dt;
      q.copy(o.a).addScaledVector(o.v, o.t * 1.5 + o.t * o.t * 0.6);
      o.flap = Math.sin(time.value * 66 + o.ph) * 0.95;
      o.fold = 0;
      if (o.t > 1.6) {
        o.s = 'gone';
        o.t = 4 + luck() * 7;
      }
    } else {
      o.flap = 0;
      o.fold = mix(o.fold, 1, Math.min(1, dt * 12));
      if (quiet) o.fold = 1;
      if (m.idle < 0.4 && Math.hypot(q.x - m.x, q.z - m.z) < 0.16 * B && !quiet) {
        leave(o, m.x, m.z);
        sound.play('wings');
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
            o.pecks = luck() < 0.85 ? 2 + ((luck() * 4) | 0) : 0;
            o.busy = 0.2 + luck() * 0.7;
          }
        } else if (o.pecks > 0) {
          o.peck = (o.peck || 0) + dt * 7;
          o.dip = Math.max(0, Math.sin(o.peck));
          if (o.peck > Math.PI) {
            o.peck = 0;
            o.pecks--;
            nibble(o.ex + (Math.random() - 0.5) * 0.02, o.ez + (Math.random() - 0.5) * 0.02, 34, 7, 0.016);
            sound.play('peck');
          }
        } else if (o.busy < 0) {
          o.dip = 0;
          const n0 = o.line.geo.n,
            was = o.k;
          o.a = q.clone();
          o.b = V();
          o.k = clamp(o.k + (luck() < 0.5 ? -1 : 1) * (3 + ((luck() * 6) | 0)), 2, n0 - 3);
          if (luck() < 0.15) o.side *= -1;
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
  live.peeps = peeps;
}
