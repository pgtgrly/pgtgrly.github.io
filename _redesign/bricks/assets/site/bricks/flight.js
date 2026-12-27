/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From one build to the next: every brick unclicks, joins the ring of its colour in the air, and clicks onto its new place.
import { clamp, mix, rng, smooth, TAU } from '../kit/shape.js';
import { T11, mulq } from './pieces.js';
import { ORDER } from './order.js';
import { LAST, now, state, time } from './now.js';
import { N, P, Q, box, here, p0, q0, rest, sets, slotIn, trips, turnTo } from './set.js';
import { swing } from './room.js';

/* sorting in the air: every colour has its own ring, one above the other */
let ringA, ringY, ringR, startAt, finishAt;
export function rings() {
  [ringA, ringY, ringR, startAt, finishAt] = [0, 1, 2, 3, 4].map(() => new Float32Array(N));
  const n = new Array(32).fill(0),
    at = new Array(32).fill(0);
  for (const c of box.C) n[c]++;
  const cs = n
      .map((v, c) => [v, c])
      .filter((v) => v[0])
      .sort((a, b) => ORDER[a[1]] - ORDER[b[1]])
      .map((v) => v[1]),
    r = rng(8);
  for (let i = 0; i < N; i++) {
    const c = box.C[i],
      k = cs.indexOf(c),
      m = at[c]++,
      lane = Math.ceil(n[c] / 150);
    ringA[i] = (Math.floor(m / lane) / Math.ceil(n[c] / lane)) * TAU + k * 0.7;
    ringR[i] = 25 + (m % lane) * 2.6 + 6 * Math.sin((k / cs.length) * Math.PI) + r();
    ringY[i] = 5 + k * 2.4 + (r() - 0.5) * 0.8;
  }
}
// when each brick leaves one build and when it's in the next: the top comes off first, the bottom goes in first
function plan(A, B) {
  let m = trips.get(A)?.get(B);
  if (m) return m;
  m = { a: new Float32Array(N), b: new Float32Array(N) };
  const ta = Math.max(4, A.box[3]),
    tb = Math.max(4, B.box[3]),
    r = rng(5);
  for (let i = 0; i < N; i++) {
    const same = A.spare[i] && B.spare[i],
      x = clamp(A.up[i] / ta),
      y = clamp(B.up[i] / tb);
    m.a[i] = same ? 0.2 + r() * 0.1 : 0.02 + (1 - x) * 0.26 + r() * 0.07;
    m.b[i] = same ? 0.7 + r() * 0.1 : 0.58 + y * 0.33 + r() * 0.08;
  }
  if (!trips.has(A)) trips.set(A, new Map());
  trips.get(A).set(B, m);
  return m;
}

/* the moving parts. Each has a joint and a turn; one that hangs on another goes where that one goes */
export const spun = (q, v, out = [0, 0, 0]) => {
  const x = v[0],
    y = v[1],
    z = v[2],
    tx = 2 * (q[1] * z - q[2] * y),
    ty = 2 * (q[2] * x - q[0] * z),
    tz = 2 * (q[0] * y - q[1] * x);
  out[0] = x + q[3] * tx + q[1] * tz - q[2] * ty;
  out[1] = y + q[3] * ty + q[2] * tx - q[0] * tz;
  out[2] = z + q[3] * tz + q[0] * ty - q[1] * tx;
  return out;
};
export function groups(S) {
  const g = S.groups,
    L = (S.now ||= []);
  for (let i = 1; i < g.length; i++) {
    const o = (L[i] ||= { q: [0, 0, 0, 1], p: [0, 0, 0] }),
      { at, move, on } = g[i];
    o.x = o.y = o.z = o.rx = o.ry = o.rz = 0;
    o.to = o.q4 = null;
    o.free = false;
    move(time.value, state, o);
    const [a, b, c, d, e, f] = [o.rx, o.ry, o.rz].flatMap((v) => [Math.cos(v / 2), Math.sin(v / 2)]);
    let q = o.q4 || [
        b * c * e + a * d * f,
        a * d * e - b * c * f,
        a * c * f + b * d * e,
        a * c * e - b * d * f,
      ],
      p = o.to || [at[0] + o.x, at[1] + o.y, at[2] + o.z];
    if (on && !o.to) {
      const m = L[on],
        h = g[on].at,
        v = spun(m.q, [p[0] - h[0], p[1] - h[1], p[2] - h[2]]);
      p = [m.p[0] + v[0], m.p[1] + v[1], m.p[2] + v[2]];
      q = mulq(m.q, q);
    }
    o.p = p;
    o.q = q;
  }
  return L;
}
// where a brick of a build is right now
export function stand(S, L, i, p, q) {
  const g = S.G[i],
    j = i * 3;
  turnTo(S.Q, i, q);
  if (!g) {
    p[0] = S.P[j];
    p[1] = S.P[j + 1];
    p[2] = S.P[j + 2];
    return;
  }
  const o = L[g],
    at = S.groups[g].at;
  for (let n = 0; n < 3; n++) p[n] = S.P[j + n] - at[n];
  spun(o.q, p, p);
  mulq(o.q, q, q);
  for (let n = 0; n < 3; n++) p[n] += o.p[n];
}

// Fetch, while everything else is falling: he has run out of the way and looks on
export function poseDog() {
  const { dog } = box,
    L = groups(dog);
  for (const i of dog.ids) {
    if (rest[i] !== 2) continue;
    stand(dog, L, i, op, oq);
    if (now.turn) swing(op, oq);
    P.set(op, i * 4);
    Q.set(oq, i * 4);
  }
}

/* the flight itself: from pa, qa to pb, qb */
const pa = [0, 0, 0],
  pb = [0, 0, 0],
  qa = [0, 0, 0, 1],
  qb = [0, 0, 0, 1];
// unclick, up into its colour's ring, across, and straight down onto its place
function fly(i, t, ring, o, oq) {
  const e = smooth(0.05, 0.95, t),
    m = mix(e, 0.5 + (e - 0.5) * Math.abs(e - 0.5) * 2, ring ? 0.55 : 0),
    up =
      2.6 * smooth(0, 0.12, t) * (1 - smooth(0.5, 0.52, t)) +
      3.2 * smooth(0.48, 0.5, t) * (1 - smooth(0.86, 1, t));
  let cx, cy, cz;
  if (ring) {
    const a = ringA[i] + time.value * 0.22 + (m - 0.5) * 2.4,
      r = ringR[i];
    cx = 2 * (r * Math.cos(a)) - (pa[0] + pb[0]) / 2;
    cy = 2 * ringY[i] - (pa[1] + pb[1]) / 2;
    cz = 2 * (r * Math.sin(a) * 0.8 + 2) - (pa[2] + pb[2]) / 2;
  } else {
    cx = (pa[0] + pb[0]) / 2;
    cy = Math.max(pa[1], pb[1]) + 9 + slotIn[i] * 14;
    cz = (pa[2] + pb[2]) / 2 + 6 + slotIn[i] * 10;
  }
  const v = 1 - m,
    A = v * v,
    B = 2 * v * m,
    D = m * m;
  o[0] = pa[0] * A + cx * B + pb[0] * D;
  o[1] = pa[1] * A + cy * B + pb[1] * D + up * (ring ? 1 : 0.5);
  o[2] = pa[2] * A + cz * B + pb[2] * D;
  tumbled(i, t, oq);
}
// its turn on the way: from qa to qb, and one to three times head over heels
const spinAxis = [0, 0, 0, 1];
function tumbled(i, t, oq) {
  const d = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3],
    s = d < 0 ? -1 : 1,
    k = smooth(0.1, 0.86, t),
    f = slotIn[i],
    n = (1 + Math.floor(f * 3)) * (f > 0.5 ? 1 : -1),
    h = Math.PI * n * smooth(0.12, 0.84, t),
    x = Math.sin(f * 40),
    y = Math.sin(f * 70),
    z = Math.cos(f * 40),
    sh = Math.sin(h) / Math.sqrt(1 + y * y);
  spinAxis[0] = x * sh;
  spinAxis[1] = y * sh;
  spinAxis[2] = z * sh;
  spinAxis[3] = Math.cos(h);
  for (let j = 0; j < 4; j++) oq[j] = qa[j] * (1 - k) + qb[j] * k * s;
  const l = Math.hypot(oq[0], oq[1], oq[2], oq[3]) || 1;
  for (let j = 0; j < 4; j++) oq[j] /= l;
  mulq(spinAxis, oq, oq);
}

/* single bricks that go somewhere by themselves: thrown by Fetch, or hopping home */
export const hops = new Map();
export function hop(b, { dur = 0.8, high = 8, wait = 0, done } = {}) {
  hops.set(b, {
    p: [P[b * 4], P[b * 4 + 1], P[b * 4 + 2]],
    q: turnTo(Q, b, [0, 0, 0, 1]),
    t: -wait / dur,
    dur,
    high,
    done,
  });
  now.moved = true;
}
// what someone carries in their mouth is not in the build for that long: brick -> [place, turn], or a function that says where
export const carried = new Map();

const op = [0, 0, 0],
  oq = [0, 0, 0, 1];
// every brick's place for this moment. Gives back how many have clicked into place
export function pose(quiet) {
  let clicks = 0,
    A,
    B,
    f = 0;
  if (now.alt) A = now.alt;
  else {
    const i = Math.min(LAST - 1, Math.floor(now.u));
    f = now.u - i;
    A = sets[i];
    B = sets[i + 1];
    if (f < 5e-4) B = null;
    else if (f > 1 - 5e-4) {
      A = B;
      B = null;
    }
  }
  const dog = box.dog,
    { mine } = box,
    trip = now.trip,
    LD = groups(dog),
    ids =
      quiet &&
      !B &&
      (A.movers ||= Array.from({ length: N }, (_, i) => i).filter(
        (i) => A.G[i] || mine[i] || (box.T[i] === T11 && A.mos),
      ));
  state.neck = { p: LD[dog.neck].p, q: LD[dog.neck].q };
  const LA = groups(A),
    LB = B && groups(B),
    m = B && plan(A, B);
  for (let n = 0, M = ids ? ids.length : N; n < M; n++) {
    const i = ids ? ids[n] : n,
      j = i * 3,
      k = i * 4;
    if (mine[i]) stand(dog, LD, i, op, oq);
    else if (B) {
      const t = clamp((f - m.a[i]) / (m.b[i] - m.a[i])),
        was = here[i],
        is = t >= 1 ? 2 : t <= 0 ? 0 : 1;
      if (was === 1 && is !== 1) clicks++;
      here[i] = is;
      if (t <= 0) stand(A, LA, i, op, oq);
      else if (t >= 1) stand(B, LB, i, op, oq);
      else {
        stand(A, LA, i, pa, qa);
        stand(B, LB, i, pb, qb);
        fly(i, t, true, op, oq);
      }
    } else stand(A, LA, i, op, oq);
    if (now.turn && !(A.spare[i] || carried.has(i))) swing(op, oq);
    if (trip) {
      const t = clamp((trip.t - trip.a[i]) / (trip.b[i] - trip.a[i]));
      if (t < 1) {
        for (let c = 0; c < 3; c++) {
          pb[c] = op[c];
          pa[c] = p0[j + c];
        }
        for (let c = 0; c < 4; c++) {
          qb[c] = oq[c];
          qa[c] = q0[k + c];
        }
        if (t <= 0) {
          for (let c = 0; c < 3; c++) op[c] = pa[c];
          for (let c = 0; c < 4; c++) oq[c] = qa[c];
        } else fly(i, t, false, op, oq);
        here[i] = 1;
      } else if (here[i] === 1) {
        here[i] = 2;
        clicks++;
      }
    }
    P[k] = op[0];
    P[k + 1] = op[1];
    P[k + 2] = op[2];
    Q[k] = oq[0];
    Q[k + 1] = oq[1];
    Q[k + 2] = oq[2];
    Q[k + 3] = oq[3];
  }
  return clicks;
}
// after pose: the bricks that are thrown, hopping or carried
export function errands(dt) {
  for (const [b, at] of carried) {
    const [p, q] = at();
    P.set(swing([...p]), b * 4);
    Q.set(q, b * 4);
  }
  for (const [b, h] of hops) {
    h.t += dt / h.dur;
    now.moved = true;
    if (h.t >= 1) {
      hops.delete(b);
      h.done?.();
      continue;
    }
    const t = Math.max(0, h.t),
      k = b * 4,
      e = t * t * (3 - 2 * t),
      to = turnTo(Q, b, [0, 0, 0, 1]);
    for (let c = 0; c < 3; c++) P[k + c] = mix(h.p[c], P[k + c], e);
    P[k + 1] += 4 * h.high * t * (1 - t);
    for (let c = 0; c < 4; c++) {
      qa[c] = h.q[c];
      qb[c] = to[c];
    }
    tumbled(b, t, oq);
    Q.set(oq, k);
  }
}
// send everything from where it is to wherever it now belongs. how(i, x) may give a brick its own hour
export function send(dur, order = 1) {
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) p0[i * 3 + c] = P[i * 4 + c];
  q0.set(Q);
  const S = now.alt || sets[Math.round(now.u)],
    a = startAt,
    b = finishAt,
    top = Math.max(4, S.box[3]),
    r = rng(11),
    p = [0, 0, 0],
    q = [0, 0, 0, 1],
    dog = box.dog,
    LD = groups(dog);
  state.neck = { p: LD[dog.neck].p, q: LD[dog.neck].q };
  const L = groups(S);
  for (let i = 0; i < N; i++) {
    const own = box.mine[i],
      h = own ? 0.1 : clamp(S.up[i] / top);
    own ? stand(dog, LD, i, p, q) : stand(S, L, i, p, q);
    // his head comes back in one piece
    const whole = state.head && S.whole[S.G[i]],
      near = Math.hypot(P[i * 4] - p[0], P[i * 4 + 1] - p[1], P[i * 4 + 2] - p[2]) < 0.3;
    if (near || whole) {
      a[i] = 0;
      b[i] = 1e-3;
      continue;
    }
    b[i] = 0.3 + h * 0.62 * order + r() * 0.08;
    a[i] = Math.max(0, b[i] - 0.3 - r() * 0.08);
  }
  hops.clear();
  now.trip = { t: 0, dur, a, b };
}
