/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The people. They know very little: walk to somewhere that is free, do what is done there, take what is given, go on.
// And when the sky knocks, stop and look up.
import { TAU, clamp, mix, rng, smooth } from './tube.js';
import { rgb, BARS } from './things.js';
const SKIN = [0.93, 0.86, 0.78, 0.66, 0.52, 0.4, 0.3],
  HAIR = [0.03, 0.06, 0.1, 0.18, 0.32, 0.62],
  TALL = 0.385;
// bend, nod, lean, right arm, left arm, right leg, left leg, arms out, height
const P = new Float32Array(9),
  set = (...v) => {
    P.set(v);
    return P;
  };
const s = Math.sin,
  c = Math.cos;
const POSE = {
  stand: (t, r) => set(0, 0.04 * s(t * 0.7 + r), 0, 0.08 * s(t * 0.9 + r), -0.06, 0, 0, 0.1, 0),
  talk: (t, r) =>
    set(
      0.04,
      0.1 * s(t * 2.2 + r),
      0,
      -0.9 - 0.35 * s(t * 3.1 + r),
      -0.5 + 0.4 * s(t * 2.3 + r * 2),
      0,
      0,
      0.12,
      0,
    ),
  point: (t, r) => set(-0.05, -0.12, 0, -1.75 + 0.06 * s(t * 3 + r), 0, 0.06, -0.06, 0.06, 0),
  look: (t, r) => set(-0.08, -0.35, 0, -2.5, 0, 0, 0, 0.14, 0),
  wave: (t, r) => set(0, -0.1, 0, -2.75, 0, 0, 0, 0.35 + 0.4 * s(t * 8 + r), 0),
  sit: (t, r) => set(0.06 + 0.03 * s(t + r), 0.05 * s(t * 0.6 + r), 0, -0.75, -0.75, -1.5, -1.42, 0.1, -0.26),
  tell: (t, r) =>
    set(
      0.12 * s(t * 0.9 + r),
      -0.12,
      0,
      -1.6 - 0.9 * s(t * 1.7 + r),
      -1.5 + 0.9 * s(t * 1.3 + r),
      0,
      0,
      0.35 + 0.25 * s(t * 1.1),
      0,
    ),
  eat: (t, r) => set(0.05, 0.1, 0, -1.5 - 0.7 * Math.max(0, s(t * 1.8 + r)), -0.4, 0, 0, 0.06, 0),
  drink: (t, r) => {
    const a = Math.max(0, s(t * 0.9 + r));
    return set(-0.1 * a, -0.4 * a, 0, -1.1 - 1.1 * a, 0, 0, 0, 0.08, 0);
  },
  stir: (t, r) =>
    set(
      0.35,
      0.2,
      0,
      -1.0 + 0.25 * s(t * 3 + r),
      -1.0 + 0.25 * c(t * 3 + r),
      0,
      0,
      0.1 + 0.15 * s(t * 3 + r),
      0,
    ),
  hammer: (t, r) => {
    const u = (t * 1.6 + r) % 1,
      a = u < 0.7 ? u / 0.7 : 1 - (u - 0.7) / 0.3;
    return set(0.3 - 0.2 * a, 0.15, 0, -0.7 - 1.9 * a, -0.8, 0.1, -0.1, 0.06, 0);
  },
  paint: (t, r) => set(0, -0.1, 0, -1.8 + 0.45 * s(t * 1.7 + r), 0, 0, 0, 0.1 + 0.4 * s(t * 0.9 + r), 0),
  cheer: (t, r) => {
    const j = Math.abs(s(t * 5 + r));
    return set(-0.05, -0.25, 0, -2.8 + 0.2 * s(t * 9 + r), -2.8 - 0.2 * s(t * 9 + r), 0, 0, 0.35, 0.14 * j);
  },
  dance: (t, r) => {
    const a = t * 5.2 + r;
    return set(
      0.12 * s(a),
      0,
      0.1 * s(a * 0.5),
      -1.6 + 1.1 * s(a),
      -1.6 - 1.1 * s(a),
      0.5 * Math.max(0, s(a)) * -1,
      0.5 * Math.max(0, -s(a)) * -1,
      0.5,
      0.09 * Math.abs(s(a)),
    );
  },
  pray: (t, r) => {
    const a = 0.5 + 0.5 * s(t * 0.9 + r);
    return set(0.25 + 0.55 * a, 0.2, 0, -1.7 - 0.8 * a, -1.7 - 0.8 * a, 1.35, 1.35, 0.05, -0.22);
  },
  push: (t, r) =>
    set(
      0.34,
      -0.15,
      0.18 + 0.03 * s(t * 4 + r),
      -1.65,
      -1.65,
      0.5 * s(t * 2.2 + r),
      -0.5 * s(t * 2.2 + r),
      0.05,
      0,
    ),
  laugh: (t, r) => {
    const a = Math.abs(s(t * 7 + r));
    return set(0.35 + 0.15 * a, 0.1 + 0.12 * a, 0, -0.7, -0.7, 0, 0, -0.1, 0.02 * a);
  },
  fish: (t, r) => set(0.05, 0.1, 0, -1.05 + 0.06 * s(t * 0.8 + r), -0.9, -1.45, -1.4, 0.04, -0.24),
  hoe: (t, r) => {
    const a = 0.5 + 0.5 * s(t * 3 + r);
    return set(0.62 - 0.35 * a, 0.1, 0, -0.9 - 1.3 * a, -0.8 - 1.2 * a, 0.15, -0.15, 0.02, 0);
  },
  pick: (t, r) => {
    const a = 0.5 + 0.5 * s(t * 1.7 + r);
    return set(0.55 * (1 - a), -0.2 * a, 0, -0.7 - 1.9 * a, -0.5 - 0.5 * a, 0, 0, 0.06, 0);
  },
  sleep: (t, r) => set(0, 0, -1.5, -0.12, -0.12 + 0.03 * s(t), 0, 0, 0.12, 0.02 + 0.008 * s(t * 1.2 + r)),
  sleep2: (t, r) => {
    const u = (t * 0.16 + r) % 1,
      a = u < 0.85 ? u / 0.85 : (1 - u) / 0.15;
    return set(0.22 * a, 0.55 * a, 0, 0, 0, 0, 0, 0.06, 0);
  },
  stack: (t, r) => {
    const a = 0.5 + 0.5 * s(t * 2.4 + r);
    return set(0.7 * a, 0.1, 0, -1.2, -1.2, 0, 0, 0.02, 0);
  },
  carry: (t, r) => set(-0.06, 0, 0, -1.3, -1.3, 0, 0, 0.02, 0),
  read: (t, r) => set(0.05, 0.32 + 0.04 * s(t * 0.8 + r), 0, -1.12, -1.12, 0, 0, -0.06, 0),
  write: (t, r) => set(0.12, 0.35, 0, -1.2 + 0.1 * s(t * 11 + r), -1.1, 0, 0, -0.04, 0),
  shout: (t, r) =>
    set(-0.05, -0.2, 0, -2.7 + 0.12 * s(t * 7 + r), -1.9, 0, 0, 0.3, 0.02 * Math.abs(s(t * 7))),
  play: (t, r) =>
    set(
      0.08 * s(t * 2.6 + r),
      0.12,
      0,
      -1.4 + 0.15 * s(t * 9 + r),
      -1.65,
      0.12 * s(t * 2.6 + r),
      0,
      -0.05,
      0.02 * Math.abs(s(t * 5.2 + r)),
    ),
  sell: (t, r) =>
    set(0.06, 0.04, 0, -1.2 - 0.5 * s(t * 2 + r), -1.0 + 0.6 * s(t * 1.3 + r * 2), 0, 0, 0.2, 0),
  kiss: (t, r) => set(0.16, 0, 0, -1.0, -1.0, 0, 0, 0.05, 0),
  clap: (t, r) => set(0, -0.08, 0, -1.45, -1.45, 0, 0, 0.1 + 0.22 * s(t * 11 + r), 0),
  shrug: (t, r) => {
    const a = smooth(0.2, 0.7, s(t * 0.9 + r));
    return set(0, 0.1 * s(t + r), 0.06 * s(t * 0.5), -0.9 * a, -0.9 * a, 0, 0, 0.1 + 0.45 * a, 0.015 * a);
  },
  waltz: (t, r) =>
    set(
      0,
      -0.05,
      0.05 * s(t * 2 + r),
      -1.35,
      -1.25,
      0.3 * s(t * 4 + r),
      -0.3 * s(t * 4 + r),
      0.2,
      0.02 * Math.abs(s(t * 4)),
    ),
  faint: (t, r) => {
    const u = (t * 0.12 + r) % 1,
      a = smooth(0.45, 0.52, u) * (1 - smooth(0.92, 0.98, u));
    return set(-0.2 * (1 - a), -0.3, -1.5 * a, -2.2 * (1 - a), -0.4, 0, 0, 0.3, 0);
  },
  kite: (t, r) =>
    set(-0.12, -0.4, 0, -2.2 + 0.2 * s(t * 2 + r), -1.8 + 0.2 * s(t * 2.3 + r), 0.08, -0.08, 0.1, 0),
  photo: (t, r) => set(-0.03, -0.05, 0, -1.62, -1.62, 0, 0, -0.1, 0),
  watch: (t, r) => set(0, 0.25, 0, -1.3, 0, 0, 0.15 * Math.max(0, s(t * 6 + r)), 0.0, 0),
  swim: (t, r) =>
    set(
      0.1,
      -0.2,
      0,
      -1.6 + 0.8 * s(t * 2.4 + r),
      -1.6 - 0.8 * s(t * 2.4 + r),
      0.3 * s(t * 5),
      -0.3 * s(t * 5),
      0.4,
      0.02 * s(t * 2 + r),
    ),
  hold: (t, r) =>
    set(
      0.16,
      0.15,
      0.05 * s(t * 5 + r),
      -0.55,
      -0.55,
      0.1 * s(t * 8 + r),
      -0.1 * s(t * 8 + r),
      -0.16,
      0.015 * Math.abs(s(t * 8 + r)),
    ),
  cry: (t, r) => set(0.3 + 0.05 * s(t * 6), 0.4, 0, -2.0, -2.0, 0, 0, -0.12, 0),
  duck: (t, r) => set(0.8, 0.4, 0, -2.6, -2.6, -0.7, 0.5, 0.0, -0.12),
  float: (t, r) =>
    set(
      0.2 * s(t + r),
      -0.2 + 0.2 * s(t * 1.3 + r),
      0.5 * s(t * 0.7 + r * 2),
      -1.7 + 0.8 * s(t * 2.2 + r),
      -1.7 + 0.8 * c(t * 1.9 + r),
      0.5 * s(t * 1.7 + r),
      0.5 * c(t * 2 + r),
      0.6,
      0,
    ),
  shade: (t, r) => set(-0.12, -0.42, 0, -2.35, 0, 0, 0, 0.1, 0),
  brolly: (t, r) => set(0.05, -0.1, 0.03 * s(t * 2 + r), -2.95, -0.3, 0, 0, 0.02, 0),
  climb: (t, r) =>
    set(
      0.02,
      -0.1,
      0,
      -2.4 + 0.5 * s(t * 6 + r),
      -2.4 - 0.5 * s(t * 6 + r),
      -0.6 + 0.5 * s(t * 6 + r),
      -0.6 - 0.5 * s(t * 6 + r),
      0.02,
      0,
    ),
  knock: (t, r) => set(0.02, -0.1, 0, -1.7 + 0.25 * s(t * 14 + r), -0.4, 0, 0, 0, 0),
};
const WALK = (g, item) => {
  const a = s(g),
    up = item === 5 || item === 6 || item === 4;
  return set(
    0.06,
    0,
    0,
    up ? -2.7 : item === 16 ? -2.5 : item === 14 ? -1.4 : 0.75 * a,
    item === 11 ? 0 : up ? -2.7 : -0.75 * a,
    -0.75 * a,
    0.75 * a,
    0.07,
    0.018 * Math.abs(c(g)),
  );
};
// what each age does when the sky knocks: first the surprise, then whatever they have decided it means
const MEANS = [
  null,
  ['look', 'point'],
  ['pray', 'pray', 'point'],
  ['cheer', 'pray', 'dance'],
  ['brolly', 'brolly', 'brolly', 'point', 'shade'],
  ['cheer', 'wave', 'point'],
  ['photo', 'photo', 'point'],
  ['wave', 'wave', 'cheer'],
  ['cheer', 'wave', 'point'],
  ['knock', 'wave', 'cheer'],
];

const CAP = 1500;
export class Folk {
  constructor(W) {
    this.W = W;
    this.buf = new Float32Array(CAP * 24);
    this.n = 0;
    const r = rng(77);
    this.all = [];
    const pick = (a) => a[Math.floor(r() * a.length)];
    for (const f of W.folk) {
      const c = f.c,
        tan = pick(SKIN),
        child = !f.role && r() < 0.17,
        m = {
          c,
          k: c.k,
          role: f.role,
          walk: f.walk,
          pose0: f.pose,
          u: f.walk ? (f.i / f.n + (r() * 0.5) / f.n) % 1 : 0,
          v: 0.2 + r() * 0.1,
          dir: c.id === '9.2.1' ? -1 : 1,
          born: c.a + 0.002 + r() * 0.006,
          x: mix(c.x0 + 0.2, c.x1 - 0.2, r()),
          z: r() * 0.8 - 0.2,
          y: c.y,
          ry: r() * 6,
          h: TALL * (child ? 0.66 : 0.92 + r() * 0.16) * (c.k === 1 ? 0.92 : 1),
          seed: r() * 6.28,
          r: r(),
          coat: rgb(pick(f.cloth)),
          legs: f.bare ? null : rgb(pick(['#3a2f2a', '#5a4a3a', '#2f3440', '#6a5a48', '#7a6a58'])),
          skin: tan,
          hair: tan < 0.5 ? pick(HAIR.slice(0, 3)) : pick(HAIR),
          hat: pick(f.hats || [0]),
          item: f.walk || f.role === 9 ? pick(f.items || [0]) : 0,
          own: pick(f.items || [0]),
          skirt: f.skirt || (f.role === 5 ? 0 : r() < 0.4 && c.k > 1 ? 1 : 0),
          wait: r() * 6,
          gait: 0,
          spot: null,
          J: new Float32Array(9),
          knock: -9,
          seen: 9,
          yaw: 0,
          nod: 0,
        };
      if (m.pose0 === 'play') {
        m.item = pick([12, 13]);
        m.hat = 2;
      }
      this.all.push(m);
    }
    // give everybody somewhere to start, so nobody is standing about when you arrive
    for (const m of this.all)
      if (!m.walk) {
        this.choose(m, r, true);
        if (m.spot) {
          m.x = m.spot.x;
          m.z = m.spot.z;
          m.y = m.spot.y;
          m.wait = r() * m.spot.dur;
          m.ry = m.spot.face ?? m.ry;
          m.there = true;
        }
      }
    this.r = r;
  }
  choose(m, r, any) {
    const l = m.c.spots.filter((q) => !q.busy && q.role === m.role && q !== m.spot);
    if (m.spot) m.spot.busy = 0;
    let q = l.length ? l[Math.floor(r() * l.length)] : null;
    if (!q) {
      if (m.spot && m.role) q = m.spot;
      else
        q = {
          x: mix(m.c.x0 + 0.25, m.c.x1 - 0.25, r()),
          z: 0.1 + r() * 0.45,
          y: m.c.y,
          pose: ['stand', 'talk', 'look', 'stand'][Math.floor(r() * 4)],
          dur: 3 + r() * 5,
        };
    }
    q.busy = 1;
    m.spot = q;
    m.there = false;
  }
  step(dt, see) {
    // everybody who can be seen lives; the rest wait for you
    const r = this.r;
    for (const m of this.all) {
      if (m.seen < 60) m.seen += dt;
      if (!see[m.k]) continue;
      if (m.walk) {
        m.gait += (dt * m.v * 34) / 1;
        m.u = (m.u + (dt * m.v * 0.8) / (m.c.w + 0.8)) % 1;
        continue;
      }
      if (m.seen < 3.2) continue;
      const q = m.spot;
      if (!m.there) {
        const dx = q.x - m.x,
          dz = q.z - m.z,
          d = Math.hypot(dx, dz),
          v = 0.42 * dt;
        if (d <= v) {
          m.x = q.x;
          m.z = q.z;
          m.y = q.y;
          m.there = true;
          m.wait = q.dur * (0.6 + r() * 0.8);
          m.item = q.item || (q.take ? 0 : m.item);
          if (q.item) m.held = 1;
        } else {
          m.x += (dx / d) * v;
          m.z += (dz / d) * v;
          m.y += clamp(q.y - m.y, -dt * 0.5, dt * 0.5);
          m.gait += v * 30;
          m.want = Math.atan2(dx, dz);
        }
      } else {
        m.wait -= dt;
        if (q.face != null) m.want = q.face;
        if (m.wait < 0) {
          if (m.held) {
            m.item = 0;
            m.held = 0;
          }
          if (q.give) m.item = q.give;
          else if (q.take) m.item = 0;
          else if (!m.item && r() < 0.5) m.item = m.own;
          this.choose(m, r);
        }
      }
    }
  }
  knock(x, y, far = 6.5) {
    for (const m of this.all) {
      const d = Math.hypot(m.px - x, m.y + 0.5 - y);
      if (d < far) {
        m.knock = d * 0.11 + (m.r - 0.5) * 0.16;
        m.seen = -m.knock;
        m.kx = x;
        m.ky = y;
      }
    }
  }
  // write down everybody who can be seen. "big" is how many pixels a person is tall
  paint(p, t, dt, see, cam, moving, y, big) {
    const W = this.W,
      B = this.buf,
      S = W.show,
      near = W.hand[2] > 0.3,
      K = 1 - Math.exp(-dt * 9),
      K2 = 1 - Math.exp(-dt * 6);
    let n = 0;
    const x0 = cam.x - cam.wide,
      x1 = cam.x + cam.wide;
    for (const m of this.all) {
      m.px = m.walk ? mix(m.c.x0 - 0.4, m.c.x1 + 0.4, m.dir > 0 ? m.u : 1 - m.u) : m.x;
      if (!see[m.k] || n >= CAP) continue;
      const g = clamp((p - m.born) / 0.004);
      if (g <= 0 || m.px < x0 || m.px > x1) continue;
      let size = m.h * (1 - (1 - g) ** 3);
      if (m.role === 9 && W.out.clock > 1) {
        const k = (W.out.clock - 1 - (m.x - m.c.x0) * 0.5) * 0.9;
        if (k > 0) m.px = m.x - k;
        if (m.px < m.c.x0 - 0.6) continue;
      }
      let x = m.px,
        z = m.z,
        yy = m.y,
        J,
        q = m.spot;
      const kn = m.seen >= 0 && m.seen < 3.2 && MEANS[m.k];
      if (m.walk) {
        z = m.c.lane ?? -0.05 + 0.5 * s(m.seed * 9);
        m.want = m.dir * 1.57;
        if (m.dir < 0) size *= smooth(1, 0.9, m.u) * smooth(0.0, 0.02, m.u);
      }
      if (kn) {
        const l = MEANS[m.k],
          first = m.seen < 0.55;
        J = first ? POSE.shade(t, m.seed) : POSE[l[Math.floor(m.r * l.length)]](t, m.seed);
        if (first) J[8] += 0.2 * Math.max(0, s((m.seen / 0.4) * Math.PI)) * (m.seen < 0.4 ? 1 : 0);
        m.want = clamp((m.kx - x) * 0.5, -1.2, 1.2);
      } else if (m.k === 6 && S && S.mood) J = S.mood(m, t, POSE);
      else J = null;
      if (!J) {
        if (m.walk) {
          J = m.pose0 ? POSE[m.pose0](t, m.seed) : null;
          const wa = WALK(m.gait, m.item);
          if (m.pose0) {
            const a0 = s(m.gait) * 0.7;
            J = POSE[m.pose0](t, m.seed);
            J[5] = -a0;
            J[6] = a0;
          } else J = wa;
        } else if (m.there) {
          J = (POSE[q.pose] || POSE.stand)(t, m.seed);
          if (q.pose === 'waltz') {
            const a = t * 0.9 + m.seed * 0 + (q.face || 0);
            x = m.c.x + s(t * 0.35) * 0.1 + c(a) * 0.52;
            z = s(a) * 0.36;
            m.want = -a + (m.skirt ? 0 : 3.14) + t * 1.2;
          }
        } else J = WALK(m.gait, m.item);
      }
      const L = m.J,
        fast = m.there && !kn ? K : Math.max(K, 0.3);
      if (m.new === undefined) {
        L.set(J);
        m.new = 1;
        m.ry = m.want ?? m.ry;
      } else for (let i = 0; i < 9; i++) L[i] += (J[i] - L[i]) * (i === 8 ? 1 : fast);
      let da = ((m.want ?? m.ry) - m.ry) % TAU;
      if (da > Math.PI) da -= TAU;
      if (da < -Math.PI) da += TAU;
      m.ry += da * K2;
      // eyes: on the finger when it is close, now and then on you
      let hy = 0,
        hn = 0;
      if (kn) {
        hy = clamp(s(0) + (m.kx - x) * 0.4 - m.ry, -1.1, 1.1);
        hn = -clamp((m.ky - yy) * 0.35, -0.2, 0.6);
      } else if (near && Math.abs(W.hand[0] - x) < 2.6 && Math.abs(W.hand[1] - yy) < 2.4) {
        let w = Math.atan2(W.hand[0] - x, 1.4) - m.ry;
        w = ((((w + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
        if (Math.abs(w) < 1.7) {
          hy = clamp(w, -1.15, 1.15);
          hn = -clamp((W.hand[1] - yy - 0.3) * 0.4, -0.35, 0.6);
        }
      } else hy = 0.5 * s(t * 0.37 + m.seed * 3) * (s(t * 0.21 + m.seed) > 0.3 ? 1 : 0);
      m.yaw += (hy - m.yaw) * K;
      m.nod += (hn - m.nod) * K;
      if (m.lift) {
        yy += m.lift;
      }
      const flip = m.flip ? -1 : 1,
        o = n * 24;
      B[o] = x;
      B[o + 1] = yy + L[8] * size * flip;
      B[o + 2] = z;
      B[o + 3] = m.ry;
      B[o + 4] = L[0];
      B[o + 5] = m.yaw;
      B[o + 6] = L[1] + m.nod;
      B[o + 7] = L[2];
      B[o + 8] = L[3];
      B[o + 9] = L[4];
      B[o + 10] = L[5];
      B[o + 11] = L[6];
      B[o + 12] = m.coat[0];
      B[o + 13] = m.coat[1];
      B[o + 14] = m.coat[2];
      const legs = m.legs;
      B[o + 15] = legs ? 0.85 : 0;
      B[o + 16] = legs ? legs[0] : m.skin;
      B[o + 17] = legs ? legs[1] : m.skin * 0.66;
      B[o + 18] = legs ? legs[2] : m.skin * 0.46;
      B[o + 19] = m.skin;
      B[o + 20] = size * flip;
      B[o + 21] = m.hair;
      B[o + 22] = m.skirt;
      B[o + 23] = L[7];
      n++;
      if (
        kn &&
        m.k === 4 &&
        m.seen > 0.55 &&
        !m.flip &&
        MEANS[4][Math.floor(m.r * MEANS[4].length)] === 'brolly'
      ) {
        const e = Math.sin(clamp((m.seen - 0.55) / 0.3) * 1.57) * (1 - smooth(2.9, 3.2, m.seen)),
          hx = x + c(m.ry) * 0.175 * size;
        y.p(0, hx, yy + size * 0.95, z, 0.03 * size, size * 0.55 * e, 0.03 * size, '#3a2f28').p(
          3,
          hx,
          yy + size * 1.28,
          z,
          size * 0.95 * e,
          size * 0.42 * e,
          size * 0.95 * e,
          m.r > 0.3 ? '#2b2d33' : m.r > 0.15 ? '#c23a30' : '#2f6f8f',
          { gl: 0.3 },
        );
      }
      if (big > 11 && !m.flip) {
        if (m.hat) hat(y, m, x, yy + L[8] * size, z, size, L);
        if (m.item && (m.there || m.walk || m.item < 14)) held(y, m, x, yy + L[8] * size, z, size, L, t);
      }
    }
    this.n = n;
    return n;
  }
}
// where a point of a person ends up
function spotOf(m, L, x, y, z, S, px, py, pz) {
  const a = L[0],
    C = c(a),
    D = s(a);
  let Y = 0.36 + C * (py - 0.36) - D * pz,
    Z = D * (py - 0.36) + C * pz;
  if (L[2]) {
    const e = L[2],
      C2 = c(e),
      D2 = s(e),
      y0 = Y - 0.12;
    Y = 0.12 + C2 * y0 - D2 * Z;
    Z = D2 * y0 + C2 * Z;
  }
  const r = m.ry;
  return [x + (c(r) * px + s(r) * Z) * S, y + Y * S, z + (-s(r) * px + c(r) * Z) * S];
}
function hat(y, m, x, yy, z, S, L) {
  const k = m.hat,
    q = spotOf(m, L, x, yy, z, S, 0, 0.97, -0.01),
    o = { ry: m.ry, rx: L[0] + L[2] + (L[1] + m.nod) * 0.8 },
    C = m.coat;
  if (k === 1) y.p(2, q[0], q[1] - 0.01, q[2], 0.19 * S * 2.1, 0.16 * S, 0.4 * S, '#d9b45c', o);
  else if (k === 2)
    y.p(1, q[0], q[1] - 0.02 * S, q[2], 0.34 * S, 0.035 * S, 0.34 * S, '#17181c', o).p(
      1,
      q[0],
      q[1],
      q[2],
      0.21 * S,
      0.2 * S,
      0.21 * S,
      '#17181c',
      o,
    );
  else if (k === 4)
    y.p(3, q[0], q[1] - 0.15 * S, q[2], 0.29 * S, 0.25 * S, 0.29 * S, C[0] > 0.7 ? '#a8482f' : '#efe4cc', o);
  else if (k === 5)
    y.p(0, q[0], q[1] - 0.02 * S, q[2], 0.3 * S, 0.05 * S, 0.05 * S, '#f2ead6', o).p(
      2,
      q[0],
      q[1],
      q[2],
      0.06 * S,
      0.2 * S,
      0.03 * S,
      '#c8402f',
      o,
    );
  else if (k === 6) y.p(3, q[0], q[1] - 0.12 * S, q[2], 0.3 * S, 0.21 * S, 0.32 * S, '#f2c02a', o);
  else if (k === 7)
    y.p(1, q[0], q[1] - 0.03 * S, q[2], 0.3 * S, 0.055 * S, 0.3 * S, '#4a4a55', o).p(
      0,
      q[0] + s(m.ry) * 0.14 * S,
      q[1] - 0.03 * S,
      q[2] + c(m.ry) * 0.14 * S,
      0.2 * S,
      0.02 * S,
      0.14 * S,
      '#3a3a44',
      o,
    );
  else if (k === 8)
    y.p(2, q[0], q[1] - 0.02 * S, q[2], 0.2 * S, 0.34 * S, 0.2 * S, m.r > 0.5 ? '#f2b82a' : '#e8574a', o);
}
function held(y, m, x, yy, z, S, L, t) {
  const k = m.item,
    a = L[3],
    len = 0.33,
    h = spotOf(m, L, x, yy, z, S, 0.175 + L[7] * 0.3, 0.7 - c(a) * len, -s(a) * len),
    r = m.ry,
    B = (w, hh, d, col, o = {}) => y.p(0, h[0], h[1], h[2], w * S, hh * S, d * S, col, { ry: r, ...o }),
    top = () => spotOf(m, L, x, yy, z, S, 0, 1.04, 0),
    both = () => spotOf(m, L, x, yy, z, S, 0, 0.7 - c(a) * len, -s(a) * len);
  if (k === 1) y.p(0, h[0], h[1] - 0.3 * S, h[2], 0.035 * S, 1.2 * S, 0.035 * S, '#8a6238', { ry: r });
  else if (k === 2) y.p(0, h[0], h[1], h[2], 0.03 * S, 0.9 * S, 0.03 * S, '#8a6238', { ry: r, rx: a + 2.6 });
  else if (k === 3)
    y.p(0, h[0], h[1], h[2], 0.04 * S, 0.3 * S, 0.04 * S, '#8a6238', { ry: r, rx: -a * 0.0 + (a + 3.4) }).p(
      3,
      h[0],
      h[1] + 0.16 * S,
      h[2],
      0.15 * S,
      0.1 * S,
      0.1 * S,
      '#55585e',
      { ry: r },
    );
  else if (k === 4) {
    const q = top();
    y.p(6, q[0], q[1] + 0.1 * S, q[2], 0.42 * S, -0.14 * S, 0.42 * S, '#b88a4a', { t: BARS }).p(
      3,
      q[0],
      q[1] + 0.02 * S,
      q[2],
      0.34 * S,
      0.18 * S,
      0.34 * S,
      '#d9583a',
    );
  } else if (k === 5) {
    const q = top();
    y.p(1, q[0], q[1] + 0.06 * S, q[2] - 0.28 * S, 0.2 * S, 0.6 * S, 0.2 * S, '#e8bc50', { rx: 1.57 });
  } else if (k === 6) {
    const q = top();
    y.p(3, q[0], q[1], q[2], 0.5 * S, 0.26 * S, 0.34 * S, '#cdb98e', { ry: r });
  } else if (k === 8) {
    const q = both();
    y.p(0, q[0], q[1], q[2], 0.3 * S, 0.24 * S, 0.02 * S, '#fbf7ea', { ry: r, rx: -0.8 });
  } else if (k === 9) {
    const q = both();
    y.p(0, q[0], q[1], q[2], 0.15 * S, 0.11 * S, 0.07 * S, '#22252b', { ry: r });
    if ((t * 0.23 + m.seed) % 1 < 0.025)
      y.p(3, q[0] + s(r) * 0.05 * S, q[1], q[2] + c(r) * 0.05 * S, 0.2 * S, 0.2 * S, 0.2 * S, '#ffffff', {
        em: 1,
      });
  } else if (k === 10) {
    const q = spotOf(m, L, x, yy, z, S, 0, 0.42, -0.18);
    y.p(3, q[0], q[1], q[2], 0.28 * S, 0.36 * S, 0.2 * S, m.r > 0.5 ? '#a8482f' : '#4a7a5a', { ry: r });
  } else if (k === 11) {
    const q = spotOf(m, L, x, yy, z, S, -0.2, 0.1, 0.02);
    y.p(0, q[0], q[1], q[2], 0.06 * S, 0.2 * S, 0.28 * S, '#5a3a26', { ry: r });
  } else if (k === 12) {
    const q = both();
    y.p(3, q[0], q[1] - 0.08 * S, q[2], 0.2 * S, 0.26 * S, 0.1 * S, '#a8582c', { ry: r, rz: 0.9 }).p(
      0,
      q[0],
      q[1],
      q[2],
      0.03 * S,
      0.36 * S,
      0.03 * S,
      '#4a2a18',
      { ry: r, rz: 0.9 },
    );
  } else if (k === 13) {
    const q = both();
    y.p(2, q[0] + s(r) * 0.22 * S, q[1], q[2] + c(r) * 0.22 * S, 0.24 * S, -0.4 * S, 0.24 * S, '#e8b23a', {
      gl: 0.8,
      ry: r,
      rx: -1.57,
    });
  } else if (k === 14) {
    B(0.02, 0.06, 0.02, '#4a3a2a');
    y.p(3, h[0], h[1] - 0.16 * S, h[2], 0.2 * S, 0.24 * S, 0.2 * S, '#ffb04a', { em: 0.95 });
  } else if (k === 15)
    y.p(0, h[0], h[1], h[2], 0.025 * S, 1.3 * S, 0.025 * S, '#8a6238', { ry: r, rx: 1.0 }).p(
      0,
      h[0] + s(r) * 1.1 * S,
      h[1] - 0.1 * S,
      h[2] + c(r) * 1.1 * S,
      0.012 * S,
      0.8 * S,
      0.012 * S,
      '#f4f4f4',
    );
  else if (k === 16) {
    const w = 0.08 * s(t * 1.7 + m.seed);
    y.p(0, h[0], h[1], h[2], 0.012 * S, 0.9 * S, 0.012 * S, '#f4f0e4', { rz: w }).p(
      3,
      h[0] - w * 0.9 * S,
      h[1] + 0.85 * S,
      h[2],
      0.36 * S,
      0.44 * S,
      0.36 * S,
      ['#d9482b', '#f2c02a', '#3f7fae', '#f4f0e4'][Math.floor(m.r * 4)],
      { gl: 0.5 },
    );
  }
}
export { POSE, P as JOINTS, WALK, SKIN, HAIR, TALL };
