/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The kitten, its ball of wool, the needles and the hat.
import { state } from './state.js';
import { TAU, clamp, mix, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { U, Strand } from './wool.js';
import {
  band,
  reduced,
  still,
  pinned,
  rest,
  soft,
  snd,
  r,
  LAST,
  tall,
  Z,
  LEAN,
  w,
  A,
  B,
  mouse,
  dye,
  hillAt,
  stand,
  under,
  G,
  N,
  ground,
} from './stage.js';
import { way, sRest, thread, wayLen, rope, lastAt, home, ballOff, ballP, tq } from './strand.js';
import { BM } from './studio.js';
import { edgeAt, all } from './scene.js';

/* the needles: the big ones carry the row being knitted, the small ones mend the name */

export function needles(edge, dt) {
  const c = ground.cols,
    n = clamp(ground.N, 0, ground.cols * ground.rows - 1),
    j = Math.floor(n / c),
    f = n / c - j,
    X0 = ((c - 1) / 2 - f * (c - 1)) * ground.w,
    z = ground.z0 + (j + 0.5) * ground.c,
    y = 0.5 * Z,
    vis = z < state.zb[LAST] + 3;
  G.big.visible = vis;
  const v = Math.abs(ground.N - state.was);
  state.was = ground.N;
  if (v > 0.5) {
    state.clickT -= dt;
    if (state.clickT < 0) {
      state.clickT = 0.12;
      snd.click();
    }
  }
  const wob = still || pinned ? 0 : Math.min(1, v / 6) * Math.sin(w.t * 24);
  G.big.position.set(-ground.cols * ground.w * 0.56, y + 0.25, z + 0.25 * ground.c);
  G.big.rotation.set(0, 0, -Math.PI / 2);
  G.big2.visible = vis;
  G.big2.position.set(X0, y + 0.4 + wob * 0.5, z + 0.2 * ground.c);
  G.big2.rotation.set(1.18 + wob * 0.05, 0, -0.62 + wob * 0.06);
  const on = (N.value < 9e8 && !rope.held && rope.rest > 0.5) || state.start > 0;
  G.n1.visible = G.n2.visible = on;
  if (on) {
    lastAt(A);
    const q = Math.sin(w.t * 26);
    G.n1.position.copy(A);
    G.n2.position.copy(A);
    G.n1.position.y += 0.35 * Z;
    G.n2.position.y += 0.5 * Z + q * 0.1;
    G.n1.rotation.set(1.0, 0, -0.62 + q * 0.07);
    G.n2.rotation.set(1.05 + q * 0.1, 0, 0.5 - q * 0.07);
  }
}

/* the hat on the A: it falls off if there is no A */
const HT = { on: 1, y: 0, vy: 0, a: 0 };
export function hatty(dt) {
  const k = state.word.k,
    wdg = (N.value > 9e8 ? 1 : 0) || state.word.frac(Math.max(0, N.value - 1)) > 0.69;

  HT.on += ((wdg ? 1 : 0) - HT.on) * Math.min(1, dt * (wdg ? 5 : 9));
  const g = G.hat.g,
    e = HT.on;
  A.copy((state.word.hatAt ||= hatSpot()))
    .multiplyScalar(k)
    .add(state.word.g.position);
  g.position.set(
    A.x + (1 - e) * 1.6 * k,
    A.y - (1 - e) * 0.55 * k + Math.sin(Math.PI * e) * 1.2 * k * (wdg ? 1 : 0),
    A.z + (1 - e) * 1.2 * k,
  );
  g.scale.setScalar(k * (tall ? 1.05 : 0.93));
  g.rotation.set(-1.02 - 0.18 * e, 0.15 + (1 - e) * 0.9, 0.2 - (1 - e) * 0.5);
}
const hatSpot = () => {
  let top = null;
  for (const [a, b] of state.word.parts)
    for (let i = a; i < b; i += 3) {
      state.word.K.where(i, B);
      const f = state.word.frac(i);
      if (f > 0.62 && f < 0.75 && (!top || B.z < top.z)) top = B.clone();
    }
  return V(top.x + 0.05, 0.62, top.z + (tall ? 2.5 : 1.75));
};

/* everything else lying about */

export function things(edge, dt) {
  for (const t of all()) {
    const z = t.home.z,
      p = clamp((edge - z + 1.5) / clamp(state.zb[t.i] + 4.5 - z, 5, 15)),
      near = Math.abs(state.u - t.i) < 0.95;
    t.g.visible = near && p > 0;
    if (t.g.visible && !(t === G.bomb && BM.t >= 0) && !(t === G.swatch && p >= 1)) t.grow(p);
    if (t === G.swatch && p >= 1 && t.p !== 1) {
      t.grow(1);
      t.p = 1;
    }
    if (t !== G.swatch && t.p < 1) t.p = p;
    if (near && t.pose) t.pose(w.t + (t.i || 0), dt);
  }
  for (const t of G.lates) t.g.visible = Math.abs(state.u - 2) < 0.8 && edge > t.home.z + 4;
  G.daisy.visible = Math.abs(state.u - LAST) < 0.5 && edge > LAST * state.stride + 8;
  for (const s of G.sewn) {
    const p = clamp((edge - s.z + s.d + 1) / (s.d * 2 + 12));
    s.g.g.visible = p > 0 && Math.abs(state.u - s.i) < 0.8;
    s.g.grow(p);
  }
  const wv = G.jumper.S,
    want = Math.abs(state.u - 1) < 0.22 ? 1 : 0;
  wv.wave +=
    ((want && (still || (w.t * 0.16) % 1 < 0.62 || wv.hold > 0) ? 1 : 0.04) - wv.wave) *
    Math.min(1, dt * 2.4);
  wv.hold = Math.max(0, (wv.hold || 0) - dt);
  if (still) wv.wave = 0.9;
  if (Math.abs(state.u - 3) < 0.6) {
    state.tipT -= dt;
    if (state.tipT < 0) {
      state.tipT = 1.6 + r() * 1.4;
      w.talker = w.over ?? Math.floor(r() * G.socks.length);
    }
    G.socks.forEach((s, i) => {
      const me = (w.over ?? w.talker) === i,
        o = me && !reduced ? Math.max(0, Math.sin(w.t * 13 + i)) * (0.6 + 0.4 * Math.sin(w.t * 3.1)) : 0,
        k = Math.min(1, dt * 14);
      s.S.say += ((still ? (i === 1 ? 0.8 : 0.12) : o) - s.S.say) * k;
      if (o > 0.6 && s.S.was <= 0.6) snd.talk(i);
      s.S.was = o;
      const lx = mouse.on ? clamp((mouse.at.x - s.g.position.x) * 0.06, -0.6, 0.6) : (w.talker - i) * 0.28;
      s.S.look += (lx - s.S.look) * Math.min(1, dt * 4);
      s.S.nod += ((me ? 1 : 0) - s.S.nod) * Math.min(1, dt * 3);
    });
  }
  if (Math.abs(state.u - LAST) < 0.7)
    for (const s of G.sheep)
      if (s.vy) {
        s.vy -= 30 * dt;
        s.S.hop = Math.max(0, s.S.hop + s.vy * dt);
        if (!s.S.hop && s.vy < 0) s.vy = 0;
      }
}

/* the ball. It gets smaller, since everything here is made from it */
const _v = V();
let sNow = 0;
export function rolling(dt) {
  let R = (2.1 + 0.13) * Z;
  if (band) {
    const s = (state.W / state.H) * 7.6,
      x = still ? -s * 0.42 : -s * 0.1 + Math.sin(w.t * 0.22) * s * 0.72,
      z = 1.6 + Math.cos(w.t * 0.31) * 1.3;
    ballP.set(x, R - 0.1, still ? 1.4 : z);
  } else {
    const k = Math.min(LAST, Math.floor(state.u)),
      f = state.u - k,
      s1 = k >= LAST ? 1 : mix(sRest[k], sRest[k + 1], smooth(0.16, 0.99, f)),
      lim = edgeAt(state.u) - 4.2 * Z;
    let s0 = sRest[k];
    if (f > 0.02)
      while (s0 < s1 && way.P[Math.min(way.n, Math.round(s0 * way.n)) * 3 + 2] < lim) s0 += 0.0015;
    else s0 = s1;
    s0 = Math.min(s0, s1);
    if (still || pinned || (dt > 0.049 && soft)) sNow = s0;
    else sNow += clamp(s0 - sNow, -dt * 0.55, dt * 0.55);
    const s = sNow,
      e = mix(1, 0.4, clamp(state.u / LAST));
    G.ball.scale.setScalar(e);
    R *= e;
    way.c.getPointAt(clamp(s, 0, 1), A);
    if (!home.lengthSq()) way.c.getPointAt(0, home);
    const o = 1 - smooth(0, 0.1, state.u);
    A.x += ballOff.x * o;
    A.z += ballOff.z * o;
    skirt(A, R + 0.25 * Z);
    ballP.set(A.x, hillAt(A.x, A.z) + R - 0.12 * Z, A.z);
    thread.show(s - (0.4 * R) / wayLen);
  }
  _v.subVectors(ballP, G.ball.position);
  const d = Math.hypot(_v.x, _v.z);
  if (d > 1e-4 && d < 60) {
    A.set(_v.z, 0, -_v.x).normalize();
    G.ball.quaternion.premultiply(tq.setFromAxisAngle(A, d / R));
  }
  G.ball.position.copy(ballP);
  w.ballV = d / Math.max(dt, 0.001);
  U.uDent.value.set(ballP.x, R * 0.8, ballP.z, 0.42 * Z);
}

/* the kitten */
export const K9 = { v: 0, mode: 'sit', t: 0, hold: 0 };
// Follow the outside of the stitches, leaving a little space for paws and ears.
function skirt(point, radius) {
  if (band) return;
  for (const m of state.movers || []) {
    if (Math.abs(m.i - state.u) > 0.8) continue;
    const depth = m.d / 2 + radius,
      dz = Math.abs(point.z - m.c.z);
    const side = m.w / 2 + radius,
      dx = point.x - m.c.x;
    if (dz >= depth || Math.abs(dx) >= side) continue;
    const beyond = Math.max(0, dz - m.d / 2);
    const edge = m.w / 2 + Math.sqrt(Math.max(0, radius * radius - beyond * beyond));
    if (Math.abs(dx) < edge) point.x = m.c.x + (dx >= 0 ? edge : -edge);
  }
}
export function cat(dt) {
  const c = G.cat,
    g = c.g,
    S = c.S,
    k = g.scale.x;
  if (!c.set) {
    c.set = true;
    catHome(A);
    g.position.copy(A);
    g.rotation.y = A.w0 ?? -0.5;
  }
  K9.t += dt;
  catHome(A);
  skirt(A, 1.98 * k);
  const dx = A.x - g.position.x,
    dz = A.z - g.position.z,
    d = Math.hypot(dx, dz);
  if ((d > 1.6 * k || (K9.v > 0.5 && d > 0.3 * k)) && !still) {
    const s = clamp(d * 2.6, 3, d > 24 ? 90 : 34) * (band ? 0.4 : 1);
    K9.v += (s - K9.v) * Math.min(1, dt * 7);
    const a = Math.atan2(dx, dz),
      e = Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y));
    g.rotation.y += e * Math.min(1, dt * 9);
    g.position.x += (dx / d) * Math.min(d, K9.v * dt);
    g.position.z += (dz / d) * Math.min(d, K9.v * dt);
  } else {
    if (still) {
      g.position.x = A.x;
      g.position.z = A.z;
    }
    K9.v *= 1 - Math.min(1, dt * 8);
    const e = Math.atan2(Math.sin(A.w0 - g.rotation.y), Math.cos(A.w0 - g.rotation.y));
    g.rotation.y += e * (still ? 1 : Math.min(1, dt * 4));
  }
  const run = clamp(K9.v / 6);
  S.run += (run - S.run) * Math.min(1, dt * 9);
  S.sit += ((run > 0.15 ? 0 : 1) - S.sit) * Math.min(1, dt * 6);
  K9.vj = (K9.vj || 0) - 34 * dt;
  S.jump = Math.max(0, S.jump + K9.vj * dt);
  if (S.jump === 0) K9.vj = Math.max(0, K9.vj);
  skirt(g.position, 1.98 * k);
  g.position.y = hillAt(g.position.x, g.position.z);
  if (mouse.on && !still && Math.hypot(mouse.at.x - g.position.x, mouse.at.z - g.position.z) < 14 * Z)
    S.look.copy(mouse.at);
  else {
    S.look.copy(rope.held ? rope.to : ballP).sub(g.position);
    S.look.y = 0;
    S.look.normalize().multiplyScalar(run > 0.2 ? 1 : 0.42);
    S.look.z += run > 0.2 ? 0 : 0.95;
    S.look.multiplyScalar(6).add(g.position);
  }
  if (still) S.look.copy(g.position).add(B.set(-0.6, 0, 3));
  S.up = band ? 0.5 : 0.98 - 0.3 * smooth(34, 46, w.lean);
  c.pose(w.t, dt);
  snd.purr(K9.purr > 0 ? 0.5 : 0);
  K9.purr = Math.max(0, (K9.purr || 0) - dt);
  tangle();
  // left alone for a while, it pulls the end itself
  if (!still && !pinned && !band && state.u < 0.05 && state.built) {
    if (state.idle > 7 && !rope.held && N.value > 9e8 && !K9.pull && state.start <= 0) {
      K9.pull = 1;
      K9.pt = 0;
      rope.held = true;
      K9.vj = 9;
    }
    if (K9.pull) {
      K9.pt += dt;
      const t = K9.pt;
      rope.to.set(
        g.position.x - (tall ? 2.4 : 6) * smooth(0, 1.6, t) - 1,
        0.8 + 0.5 * Math.sin(t * 9),
        g.position.z + 1.4 * k + (tall ? 1.6 : 3.5) * smooth(0, 1.6, t),
      );
      if (t > 2.1 || state.idle < 1) {
        K9.pull = 0;
        if (!mouse.hold) rope.held = false;
        state.idle = 0;
      }
    }
  }
}
const CAT = tall
  ? [
      [0.4, 0.715, 0.5],
      [0.46, 0.7, 0.5],
      [0.9, 0.33, -0.4],
      [0.6, 0.18, 0.5],
      [0.62, 0.8, 0.4],
      [0.36, 0.26, 0.5],
    ]
  : [
      [0.555, 0.865, 0.42],
      [0.115, 0.395, 0.6],
      [0.345, 0.425, 0.6],
      [0.74, 0.165, -0.5],
      [0.945, 0.62, -0.25],
      [0.27, 0.6, 0.5],
    ];
function catHome(o) {
  if (band) {
    const s = (state.W / state.H) * 7.6;
    o.set(
      still ? s * 0.3 : ballP.x + (Math.cos(w.t * 0.22) > 0 ? -1 : 1) * 4.2,
      0,
      still ? 0.4 : ballP.z - 1.0,
    );
    o.w0 = still ? -0.5 : Math.atan2(ballP.x - o.x, ballP.z - o.z);
    return o;
  }
  const k = clamp(Math.round(state.u), 0, LAST),
    f = Math.abs(state.u - k);
  if (f < 0.16 || still) {
    stand(rest, k * state.stride, LEAN[k]);
    under(rest, CAT[k][0] * state.W, CAT[k][1] * state.H, 0, o);
    o.w0 = CAT[k][2];
  } else {
    o.set(
      ballP.x - 4.5 * Z * Math.sign(ballP.x || 1),
      0,
      Math.min(ballP.z - 3.5 * Z, edgeAt(state.u) - 5 * Z),
    );
    o.w0 = 0;
  }
  return o;
}
let coil = null;
function tangle() {
  if (band) return;
  const near = 1 - smooth(0.12, 0.3, Math.abs(state.u - 4));
  if (near < 0.01) {
    if (coil) coil.mesh.visible = false;
    return;
  }
  if (!coil) {
    coil = new Strand(260, 0.15, { sides: 6, colour: (t) => dye(0.1 + t * 0.5) });
    const o = new Float32Array(261 * 3);
    for (let i = 0; i <= 260; i++) {
      const t = i / 260,
        a = t * TAU * 7.5,
        z = 1.5 * Math.sin(t * 5.2 + 0.3),
        R1 = 1.32 * Math.sqrt(Math.max(0.1, 1 - (z / 2.3) ** 2));
      o.set([Math.cos(a) * R1, Math.sin(a) * R1 * 0.97 + 0.1, z + Math.sin(a * 0.5) * 0.35], i * 3);
    }
    coil.lay(o);
    G.cat.g.children[0].add(coil.mesh);
  }
  coil.mesh.visible = true;
  coil.show(near * (K9.free ? 0 : 1));
}
