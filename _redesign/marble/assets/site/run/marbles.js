/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The marbles: one set runs on the rails for ever, the other has come off. Each one throws a spot of light on the wall.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, TAU } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { S } from '../shared.js';
import { R, GAUGE, GAP, STEP } from './track.js';
import { WALL } from './lay.js';
import { glass, kinds } from './glass.js';
import { Loose } from './loose.js';

const LOST = 0.75; // seconds from the view: then a marble isn't beside you any more
const O = {},
  O2 = {},
  X = V(),
  Y = V(),
  Z = V(),
  B = new T.Matrix4(),
  M4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  QR = new T.Quaternion(),
  AY = V(0, 1, 0),
  V3 = V(),
  SC = V();

export function marbles(w, pts) {
  const { M, scene, boxes } = w,
    r = rng(11);
  const count = M.count,
    free = w.phone ? 60 : 110,
    sp = new T.SphereGeometry(1, w.phone ? 18 : 24, w.phone ? 12 : 16),
    gm = glass(S),
    seeds = new Float32Array((count + free) * 4);
  for (let i = 0; i < count + free; i++) {
    seeds[i * 4] = kinds(r);
    seeds[i * 4 + 1] = r();
    seeds[i * 4 + 2] = r();
    seeds[i * 4 + 3] = r();
  }
  if (!w.band) for (const i of [7, 120, 250]) seeds[4 * i] = 4; // three of them are the Earth
  sp.setAttribute('aS', new T.InstancedBufferAttribute(seeds, 4));
  const balls = (w.balls = new T.InstancedMesh(sp, gm, count + free));
  balls.frustumCulled = false;
  balls.castShadow = true;
  scene.add(balls);
  w.count = count;
  w.lag = new Float32Array(count);
  w.mine = 0; // the one you ride with
  w.gone = new Uint8Array(count);
  w.pos = new Float32Array(count * 3);
  w.turn = Array.from({ length: count }, () =>
    new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)),
  );
  // light gathered by the glass, thrown on the wall
  const ca = (w.caustic = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: S,
      vertexShader:
        'attribute vec4 aS;varying vec2 q;varying float h;void main(){q=position.xy;h=aS.y;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;varying float h;uniform vec3 uLC;vec3 hue(float h){return .55+.45*cos(6.283*(h+vec3(0.,.33,.67)));}void main(){float r=length(q*vec2(1.,1.25)),a=exp(-r*r*20.)*1.5+.10*smoothstep(.1,.0,abs(r-.5+.12*q.x));gl_FragColor=vec4(uLC*mix(vec3(1.,.9,.75),hue(h),.55)*a*.075*smoothstep(1.,.6,r),1.);}`,
    }),
    count,
  ));
  ca.geometry.setAttribute('aS', new T.InstancedBufferAttribute(seeds.slice(0, count * 4), 4));
  ca.frustumCulled = false;
  ca.renderOrder = 3;
  scene.add(ca);
  w.loose = new Loose(free, pts, boxes, { wall: WALL, front: 2.4, r: R });
  w.jams = {};
  w.clock = 40;
  w.lamp = new T.PointLight('#ffb060', 0, 60, 1.6);
  scene.add(w.lamp);
  machine(w);
}

/* ---------- the machine turning ---------- */
const len = (w, t) => {
  const tr = w.M.track,
    n = Math.floor(t / tr.T),
    x = (t - n * tr.T) / STEP,
    i = Math.min(tr.n - 1, x | 0),
    k = x - i,
    a = tr.a,
    s = a[i * 7 + 6],
    e = i + 1 < tr.n ? a[(i + 1) * 7 + 6] : a[(tr.n - 1) * 7 + 6];
  return n * a[(tr.n - 1) * 7 + 6] + s + (e - s) * k;
};
const when = (w, s) => {
  const tr = w.M.track,
    a = tr.a,
    all = a[(tr.n - 1) * 7 + 6],
    n = Math.floor(s / all);
  s -= n * all;
  let lo = 0,
    hi = tr.n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (a[m * 7 + 6] <= s) lo = m;
    else hi = m;
  }
  const d = a[hi * 7 + 6] - a[lo * 7 + 6] || 1;
  return n * tr.T + (lo + clamp((s - a[lo * 7 + 6]) / d)) * STEP;
};
// Marble by marble, from the first in line to the last: nobody rolls through the one in front, or through a closed gate.
// A marble that has to wait falls behind the clock by `lag` seconds, and catches up once the way is free.
function queue(w, dt) {
  const { count: n, lag } = w,
    T0 = w.M.track.T,
    shut = Object.values(w.jams).filter((j) => j.on);
  let any = shut.length;
  for (let k = 0; k < n; k++)
    if (lag[k] > 0) {
      any = 1;
      lag[k] = Math.max(0, lag[k] - dt * (0.9 + lag[k] * 0.22));
    }
  if (!any) return;
  let ahead = Infinity;
  for (let k = 2 * n - 1; k >= 0; k--) {
    const m = k % n,
      base = w.clock + k * GAP;
    let t = base - lag[m];
    for (const j of shut) {
      const b = j.t + Math.floor(base / T0) * T0;
      for (const g of [b, b - T0]) if (t > g && t < g + 0.5) t = g;
    }
    let s = len(w, t);
    if (s > ahead) {
      s = ahead;
      t = when(w, s);
    }
    if (base - t > lag[m] + 1e-4) lag[m] = Math.min(base - t, 60);
    ahead = s - R * 2.03;
  }
}

// The marble you ride with: how many seconds it is ahead of the view. When it is lost, the nearest one is yours.
function mine(w) {
  const { count: n, lag, gone } = w,
    T0 = w.M.track.T,
    ahead = (k, late = lag[k]) => {
      const t = (((w.clock + k * GAP - late - w.at) % T0) + T0) % T0;
      return t > T0 / 2 ? t - T0 : t;
    },
    lost = (k) => gone[k] || Math.abs(ahead(k)) > LOST;
  if (lost(w.mine)) {
    for (let k = 0; k < n; k++)
      if (!gone[k] && Math.abs(ahead(k)) < Math.abs(ahead(w.mine)) + (gone[w.mine] ? T0 : 0)) w.mine = k;
    // The bomb or the gate held them all up, out of sight by now. Whoever should be here is let through.
    if (lost(w.mine))
      for (let k = 0; k < n; k++) {
        const t = ahead(k, 0);
        if (t > -1) lag[k] = 0;
        if (Math.abs(t) <= GAP / 2) gone[(w.mine = k)] = 0;
      }
  }
  return clamp(ahead(w.mine), -LOST, LOST);
}

// a frame of the machine. Scrolling turns it too, so the marble you follow keeps up with you, forwards and back
export function roll(w, dt) {
  const last = w.lastTau ?? w.at,
    d = w.band || w.still ? 0 : w.at - last;
  w.lastTau = w.at;
  const pushed = Math.abs(d) < 4 && (d > dt || d < -dt * 0.3);
  // Left alone, your marble rolls on ahead at its own speed. As soon as the page moves it is caught again.
  const off = w.close > 0.5 ? mine(w) : 0,
    go = pushed ? d - off * Math.min(1, dt * 7) : dt * (1 - 2 * clamp(off, -0.15, 0.15));
  // Beside the rails the marble answers at once. From in front of a plate the machine gets going softly.
  w.rate = mix(w.rate ?? 1, go / Math.max(dt, 1e-3), mix(0.25, 1, w.close ?? 0));
  w.clock += w.still ? dt : w.rate * dt;
  queue(w, dt);
  machine(w);
  w.loose.step(w.still ? Math.min(dt, 0.05) : dt, w);
  w.loose.draw(w.balls, w.count);
  w.balls.instanceMatrix.needsUpdate = true;
}

// put every marble where its time says it is, turned as far as it has rolled
function machine(w) {
  const tr = w.M.track,
    L = S.uL.value,
    r2 = Math.sqrt(R * R - GAUGE * GAUGE * 0.55),
    lift = tr.marks.lift,
    cz = WALL + 0.04;

  for (let k = 0; k < w.count; k++) {
    const t = w.clock + k * GAP - w.lag[k];
    tr.at(t, O);
    tr.at(t + 0.02, O2);
    const m = O.i * STEP;
    if (w.gone[k] && m > lift && m < lift + 1) w.gone[k] = 0;
    X.set(O2.x - O.x, O2.y - O.y, O2.z - O.z);
    if (X.lengthSq() < 1e-8) X.set(1, 0, 0);
    X.normalize();
    Z.set(O.nx, O.ny, O.nz);
    Y.copy(Z).cross(X).normalize();
    Z.crossVectors(X, Y);
    B.makeBasis(X, Y, Z);
    Q.setFromRotationMatrix(B)
      .multiply(QR.setFromAxisAngle(AY, (tr.a[O.i * 7 + 6] / r2) % TAU))
      .multiply(w.turn[k]);
    const s = w.gone[k] ? 1e-4 : R;
    M4.compose(V3.set(O.x, O.y, O.z), Q, SC.set(s, s, s));
    w.balls.setMatrixAt(k, M4);
    w.pos[k * 3] = O.x;
    w.pos[k * 3 + 1] = O.y;
    w.pos[k * 3 + 2] = O.z;
    const e = (O.z - cz) / Math.max(0.2, L.z),
      f = w.gone[k] ? 0 : 0.5 + 0.06 * e;
    M4.makeScale(f, f / Math.max(0.5, L.z), 1).setPosition(O.x - L.x * e, O.y - L.y * e, cz);
    w.caustic.setMatrixAt(k, M4);
  }
  w.caustic.instanceMatrix.needsUpdate = true;
  w.balls.instanceMatrix.needsUpdate = true;
}
