/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s blanket: the bomb, the letters, the moth and the darning.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { TAU, clamp, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { still, pinned, snd, r, tall, GROUND, w, lin, UP, A, B, G, ground } from './stage.js';
import { tq } from './strand.js';
import { later, showPattern } from './scene.js';
import { apps } from './apps.js';
import { game } from './speller.js';
import { Pattern } from './pattern.js';

/* the studio: a fuse, a bang, and something odd */
export const BM = { t: -1, kind: -1, n: 0, er: 0.5, erT: 0, hatT: 0, chicks: 0, v: [], paint: 0 };
export function patterns(scene) {
  const knit = new Pattern(scene);
  BM.knit = knit;
  let turn = 0;
  const change = ({ app }) => {
    const other = app && app !== game;
    const mine = ++turn;
    const cold = other && !pinned && state.built && !knit.cache.has(app);
    BM.pending = cold;
    BM.dye = false;
    document.querySelector('[data-boom]').textContent = other ? 'Change the yarn' : 'Light the fuse';
    const weave = () => {
      if (mine !== turn || app !== apps.app) return;
      knit.set(other ? app : null, still);
      if (BM.dye) knit.dye(still);
      BM.pending = false;
      // Catch a turn even if the last strand has already started to burn.
      Object.assign(BM, { t: -1, done: false, chicks: 0, er: still ? 0.86 : 0.77, wait: 0 });
      BM.v.length = 0;
      G.beaks.count = G.poms.count = 0;
      G.fhat.g.visible = false;
      G.crew.S.flap = 0;
      G.crew.S.hop = 0;
      G.crew.vy = 0;
      Object.assign(G.bomb.S, { shake: 0, squash: 0, gone: 0 });
      if (!other) {
        G.bomb.fuse(1);
        for (const t of G.tiles) {
          t.fly = t.hop = 0;
          t.g.position.copy(t.home);
          t.g.rotation.set(0, t.ry, 0);
        }
      }
      if (still && state.built) showPattern(cold);
    };
    // Give the caption a paint before cutting a new pattern. Returning
    // to an existing piece only changes its border, so it is ready now.
    if (cold) requestAnimationFrame(weave);
    else weave();
  };
  if (apps.app !== game) change({ app: apps.app });
  apps.onFrame(change);
}

export function pattern(dt, near) {
  const knit = BM.knit;
  if (!knit?.current) return;
  G.bomb.g.visible = G.hook.visible = false;
  for (const t of G.tiles) t.g.visible = false;
  knit.current.piece.visible = knit.band.g.visible = near;
  if (near) knit.lay(dt, still, G.bomb, G.tiles, tall);
}

export function boom() {
  if (BM.pending) {
    BM.dye = !BM.dye;
    return;
  }
  if (BM.knit?.current) {
    BM.knit.dye(still);
    if (still) later();
    else snd.boing();
    return;
  }
  if (BM.t >= 0) return;
  BM.t = 0;
  BM.kind = (BM.kind + 1) % 4;
  if (still) {
    BM.t = 3;
    settleBang();
    return;
  }
  snd.fizz();
}
function settleBang() {
  BM.er = 1;
  G.fhat.g.visible = BM.kind === 1;
  if (BM.kind === 2) recolour(1);
  BM.t = -1;
  later();
}
const POP = ['#ff5a1f', '#f6b52c', '#f4f0e6', '#e0457b', '#2d8f97', '#7fc6a4'];
// what has words on it: nothing that flies out of the bomb may come down there
const keeps = (k) =>
  (BM.keep ||= [
    ...state.movers.filter((m) => m.i === 2).map((m) => [m.c.x, m.c.z, m.w / 2, m.d / 2]),
    ...G.tiles.map((t) => [t.home.x, t.home.z, 2.6 * t.s, 2.5 * t.s]),
    ...G.sewn.filter((s) => s.i === 2).map((s) => [s.g.g.position.x, s.z, s.g.box.w / 2, s.d + 0.3]),
  ]);
const lands = (h, a, e, up, q, s) => {
  let x = h.x,
    z = h.z,
    y = 3.2 * s,
    vx = Math.cos(a) * e * s,
    vz = Math.sin(a) * e * 0.8 * s,
    vy = up * s;
  for (let i = 0; i < 110; i++) {
    vy -= s;
    y += vy / 30;
    x += vx / 30;
    z += vz / 30;
    if (y < q) {
      y = q;
      vy = Math.abs(vy) > 2.4 * s ? -vy * 0.52 : 0;
      vx *= 0.84;
      vz *= 0.84;
    }
    if (y < q * 3.4)
      for (const [bx, bz, hw, hd] of keeps(s))
        if (Math.abs(x - bx) < hw + q + 0.5 * s && Math.abs(z - bz) < hd + q + 0.5 * s) return false;
  }
  return true;
};
function burst() {
  const s = G.bomb.s,
    h = G.bomb.home;
  BM.v = [];
  G.poms.count = 40;
  BM.chicks = BM.kind === 3 ? 1 : 0;
  for (let i = 0; i < 40; i++) {
    const q = (0.45 + r() * 0.55) * s * (BM.chicks ? 0.95 : 1);
    let a,
      e,
      up,
      n = 0;
    do {
      a = r() * TAU;
      e = (3 + r() * 11) * (n > 30 ? 0.4 : 1);
      up = 9 + r() * 15;
    } while (n++ < 60 && !lands(h, a, e, up, q, s));
    BM.v.push({
      p: V(h.x, 3.2 * s, h.z),
      v: V(Math.cos(a) * e * s, up * s, Math.sin(a) * e * 0.8 * s),
      r: q,
      q: new T.Quaternion(),
      life: 1,
      a: r() * TAU,
      t: r() * 3,
    });
    G.poms.setColorAt(i, lin(BM.chicks ? ['#ffd84a', '#ffe27a', '#fbc93a'][i % 3] : POP[i % 6]));
  }
  G.poms.instanceColor.needsUpdate = true;
  state.shake = 1;
  snd.bang();
  G.tiles.forEach((t, i) => {
    t.v = V((t.home.x - h.x) * 0.12, (9 + r() * 7) * s, 0);
    t.spin = (r() < 0.5 ? -1 : 1) * TAU * (1 + (i % 2));
    t.fly = 1e-3;
  });
  G.crew.vy = 9 * s;
}
function recolour(k) {
  BM.paint = k;
  const c1 = lin('#f2a4b8'),
    c2 = lin('#ffe27a'),
    c0 = lin(GROUND[2]),
    tmp = new T.Color();
  for (const p of ground.parts) {
    const zc = (p.z0 + p.z1) / 2 / state.stride;
    if (Math.abs(zc - 2) > 0.62) continue;
    for (const { K, wide } of p.lots)
      for (let i = 0; i < K.n; i++) {
        const z = (p.a + Math.floor(i / wide) + 0.5) * ground.c + ground.z0;
        if (Math.abs(z / state.stride - 2) > 0.42) continue;
        const f = clamp(k * 1.6 - Math.abs(K.O[i * 3] - G.bomb.home.x) / 40);
        K.tint(i, tmp.copy(c0).lerp(Math.floor(z / ground.c / 2) & 1 ? c1 : c2, f));
      }
  }
}
const M4 = new T.Matrix4(),
  S3 = V();
export function studio(dt, on) {
  const b = G.bomb,
    s = b.S,
    k = b.s;
  if (BM.t >= 0) {
    BM.t += dt;
    const t = BM.t;
    if (t < 1.25) {
      b.fuse(1 - t / 1.25);
      s.shake = smooth(0.2, 1.2, t);
      s.squash = 0.16 * smooth(0.7, 1.2, t);
      G.crew.S.flap = smooth(0.4, 1, t) * 0.7;
    } else if (!BM.done) {
      BM.done = true;
      burst();
      s.gone = 1;
      s.shake = s.squash = 0;
    }
    if (BM.done) {
      if (BM.kind === 0) BM.er = Math.min(1, BM.er + dt * 3);
      if (BM.kind === 1 && t > 2.0) {
        const f = clamp((t - 2) / 0.55);
        G.fhat.g.visible = true;
        G.fhat.g.position.y = 0.8 + 9 * (1 - f) ** 2;
      }
      if (BM.kind === 2) recolour(clamp((t - 1.4) / 1.6));
      if (t > 4.6) {
        s.gone = 0;
        b.again(clamp((t - 4.6) / 2.4, 0.001, 1));
        b.fuse(clamp((t - 6.2) / 0.8));
        state.clickT -= dt;
        if (state.clickT < 0 && t < 7) {
          state.clickT = 0.13;
          snd.click();
        }
      }
      if (t > 7.2) {
        BM.t = -1;
        BM.done = false;
        b.grow(1);
        b.fuse(1);
      }
      G.crew.S.flap *= 1 - Math.min(1, dt * 0.9);
    }
  }
  for (const [i, p] of BM.v.entries()) {
    p.v.y -= 30 * k * dt;
    p.p.addScaledVector(p.v, dt);
    p.t += dt;
    if (p.p.y < p.r) {
      p.p.y = p.r;
      if (p.v.y < -2) snd.pop(0.2);
      p.v.y = Math.abs(p.v.y) > 2.4 * k ? -p.v.y * 0.52 : 0;
      p.v.x *= 0.84;
      p.v.z *= 0.84;
      for (const [bx, bz, hw, hd] of keeps(k)) {
        const ax = p.p.x - bx,
          az = p.p.z - bz,
          ox = hw + p.r - Math.abs(ax),
          oz = hd + p.r - Math.abs(az);
        if (ox > 0 && oz > 0) {
          if (ox < oz) p.v.x += Math.sign(ax || 1) * 26 * k * dt * 4;
          else p.v.z += Math.sign(az || 1) * 26 * k * dt * 4;
        }
      }
      if (BM.chicks && p.t > 2.2 && r() < dt * 2.2) {
        p.a += (r() - 0.5) * 2.4;
        p.v.set(Math.sin(p.a) * 3.2 * k, 5.2 * k, Math.cos(p.a) * 3.2 * k);
      }
    }
    if (!BM.chicks) {
      A.set(p.v.z, 0, -p.v.x);
      const l = A.length();
      if (l > 0.01) p.q.premultiply(tq.setFromAxisAngle(A.divideScalar(l), (l * dt) / p.r));
    } else p.q.setFromAxisAngle(UP, p.a);
    const sc = p.r * on;
    G.poms.setMatrixAt(i, M4.compose(p.p, p.q, S3.setScalar(Math.max(0.001, sc))));
    if (BM.chicks) {
      A.set(0, 0.1, 0.95).applyQuaternion(p.q).multiplyScalar(p.r).add(p.p);
      G.beaks.setMatrixAt(i, M4.compose(A, p.q, S3.setScalar(Math.max(0.001, sc))));
    }
  }
  G.beaks.count = BM.chicks ? BM.v.length : 0;
  if (BM.v.length) {
    G.poms.instanceMatrix.needsUpdate = true;
    G.beaks.instanceMatrix.needsUpdate = true;
  }
  G.tiles.forEach((t, i) => {
    if (t.fly) {
      t.v.y -= 30 * k * dt;
      t.g.position.addScaledVector(t.v, dt);

      if (t.g.position.y <= 0) {
        t.g.position.copy(t.home);
        t.g.rotation.set(0, t.ry + (r() - 0.5) * 0.1, 0);
        t.fly = 0;
        t.dent = 1;
      } else {
        t.fly += dt;
        t.g.rotation.x =
          t.spin * clamp((t.fly * 30 * k) / (2 * (t.vy0 ||= t.v.y + 1))) * 0 +
          t.spin * (1 - Math.exp(-t.fly * 2.2));
        if (t.v.y < 0 && t.g.position.y < 2.4 * k)
          t.g.rotation.x += (Math.round(t.g.rotation.x / TAU) * TAU - t.g.rotation.x) * Math.min(1, dt * 16);
        t.g.position.x += (t.home.x - t.g.position.x) * Math.min(1, dt * 1.5);
      }
    } else if (t.hop > 0) {
      t.hop -= dt * 1.8;
      t.g.position.y = Math.sin(Math.PI * clamp(1 - t.hop)) * 1.6 * k;
      if (t.hop <= 0) t.g.position.y = 0;
    } else t.vy0 = 0;
  });
  const f = G.crew;
  if (f.vy) {
    f.vy -= 30 * k * dt;
    f.S.hop = Math.max(0, f.S.hop + (f.vy * dt) / f.s);
    if (f.S.hop === 0 && f.vy < 0) f.vy = Math.abs(f.vy) > 3 ? -f.vy * 0.3 : 0;
  }
  // the late letters are still being made, one after another
  const L = G.lates;
  if (!L.length) BM.er = 1;
  else if (BM.er < 1 && !still && on > 0.9) {
    BM.er = Math.min(1, BM.er + dt / (6.5 * L.length));
    if (BM.er >= 1) {
      BM.wait = 0;
      snd.boing();
      G.tiles.forEach((t, i) => (t.hop = 1 + i * 0.22));
      G.crew.vy = 8 * k;
    }
  } else if (BM.er >= 1 && !still) {
    BM.wait = (BM.wait || 0) + dt;
    if (BM.wait > 16 && BM.t < 0) BM.er = 0;
  }
  const done = (i) => (i ? 0 : 0.12) + (i ? 1 : 0.88) * clamp(BM.er * L.length - i); // the first one is never quite gone
  if (on > 0.98) L.forEach((t, i) => t.grow(done(i)));
  G.hook.visible = on > 0.5 && BM.er < 1;
  if (!G.hook.visible) return;
  const now = Math.min(L.length - 1, Math.floor(BM.er * L.length)),
    T0 = L[now],
    part = T0.parts.find((p) => done(now) * T0.n < p.b) || T0.parts[1];
  part.K.where(clamp(done(now) * T0.n - part.a, 0, part.K.n - 1), A);
  T0.g.updateMatrixWorld();
  A.applyMatrix4(T0.g.matrixWorld);
  const st = Math.sin(w.t * 9);
  G.hook.position.copy(A).add(B.set(0.1, 0.2 + st * 0.3, 0).multiplyScalar(k));
  G.hook.scale.setScalar(k);
  G.hook.rotation.set(-0.35 + st * 0.06, w.t * 0, -0.72 + st * 0.05);
}

/* the moth, and the hole */
export const MO = { p: V(), to: V(), t: 0, n: 0, mode: 'eat', cx: 8, cy: 8, darn: -1, a: 0 };
export function darnIt() {
  if (MO.darn >= 0 || !G.swatch.eaten.size) return;
  MO.mode = 'off';
  MO.t = 0;
  MO.darn = 0;
  if (still) {
    while (G.swatch.darn(9));
    MO.darn = -1;
    later();
  }
}
export function eatOne() {
  const s = G.swatch;
  let best = null,
    bd = 1e9;
  for (let j = 2; j < s.rows - 2; j++)
    for (let i = 2; i < s.cols - 2; i++) {
      const d = Math.hypot(i - MO.cx, (j - MO.cy) * 0.9) + ((i * 7 + j * 13) % 5) * 0.28;
      if (d < bd && !s.eaten.has(j * s.cols + (j & 1 ? s.cols - 1 - i : i))) {
        bd = d;
        best = [i, j];
      }
    }
  if (best) {
    s.eat(...best);
    s.spot(best[0], best[1], A);
    MO.to.copy(A).multiplyScalar(s.s).add(s.g.position);
    MO.to.y += 0.3 * s.s;
    MO.n++;
  }
}
export function mothy(dt, on) {
  const m = G.moth,
    s = G.swatch;
  if (!on) {
    m.g.visible = G.darn.visible = false;
    return;
  }
  m.g.visible = true;
  MO.t += dt;
  if (MO.mode === 'eat') {
    if (MO.t > 0.55 && s.eaten.size < 26) {
      MO.t = 0;
      eatOne();
    }
    m.S.fly = 0;
  } else {
    if (MO.mode === 'off') {
      MO.to.set(
        s.home.x + (tall ? 4.2 : 6) * Math.sin(w.t * 0.9),
        (tall ? 3 : 5) + Math.sin(w.t * 2.3),
        s.home.z - 2 + 3 * Math.cos(w.t * 0.7),
      );
      if (MO.t > 7 && MO.darn < 0) {
        MO.mode = 'back';
        MO.cx = 4 + r() * (s.cols - 9);
        MO.cy = 4 + r() * (s.rows - 9);
      }
    } else {
      s.spot(Math.round(MO.cx), Math.round(MO.cy), A);
      MO.to.copy(A).multiplyScalar(s.s).add(s.g.position);
      MO.to.y += 0.5 * s.s;
      if (m.g.position.distanceTo(MO.to) < 0.5) {
        MO.mode = 'eat';
        MO.t = 0;
      }
    }
    m.S.fly = 1;
  }
  A.subVectors(MO.to, m.g.position);
  const far = A.length();
  m.g.position.addScaledVector(A, Math.min(1, dt * (m.S.fly ? 2.6 : 6)));
  if (far > 0.3) {
    const a = Math.atan2(A.x, A.z),
      d = Math.atan2(Math.sin(a - MO.a), Math.cos(a - MO.a));
    MO.a += d * Math.min(1, dt * 5);
  }
  m.g.rotation.y = MO.a;
  if (m.S.fly) m.g.position.y += Math.sin(w.t * 17) * dt * 3;
  G.darn.visible = MO.darn >= 0;
  if (MO.darn >= 0) {
    MO.darn += dt;
    state.clickT -= dt;
    if (state.clickT < 0) {
      state.clickT = 0.09;
      s.darn(1);
      snd.pop(0.1);
    }
    if (s.last != null) {
      s.where(s.last, A).multiplyScalar(s.s).add(s.g.position);
      G.darn.position.lerp(
        A.add(B.set(0, 0.3 + 0.5 * Math.abs(Math.sin(w.t * 16)), 0).multiplyScalar(s.s)),
        Math.min(1, dt * 20),
      );
      G.darn.rotation.set(0.9, 0, 0.9 + 0.3 * Math.sin(w.t * 16));
    }
    if (!s.eaten.size) {
      MO.darn = -1;
      snd.boing();
    }
  }
}
