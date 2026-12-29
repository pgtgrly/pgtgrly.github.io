/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A visitor who can stand, lean, look, reach and blink. Bones are turns about their joints; arms find their own elbows.
import { gl } from './gl.js';
import { CAST } from './cast.js';
import {
  hand,
  fur,
  FINGERS,
  HIPS,
  CHEST,
  NECK,
  HEAD,
  ARM,
  FORE,
  HAND,
  NOSE,
  EAR,
  EAR2,
  HAT,
} from './sewing.js';
import { skin, clamp, mix, unit, cross, dot, sub } from './clay.js';
export const Q = {
  one: [0, 0, 0, 1],
  of(axis, a) {
    const s = Math.sin(a / 2),
      [x, y, z] = unit(axis);
    return [x * s, y * s, z * s, Math.cos(a / 2)];
  },
  mul(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  },
  rot(q, v) {
    const [x, y, z, w] = q,
      tx = 2 * (y * v[2] - z * v[1]),
      ty = 2 * (z * v[0] - x * v[2]),
      tz = 2 * (x * v[1] - y * v[0]);
    return [
      v[0] + w * tx + y * tz - z * ty,
      v[1] + w * ty + z * tx - x * tz,
      v[2] + w * tz + x * ty - y * tx,
    ];
  },
  inv: (q) => [-q[0], -q[1], -q[2], q[3]],
  arc(a, b) {
    const c = cross(a, b),
      d = dot(a, b),
      q = [c[0], c[1], c[2], 1 + d],
      l = Math.hypot(...q);
    return l < 1e-6 ? [1, 0, 0, 0] : q.map((v) => v / l);
  },
  xyz(x = 0, y = 0, z = 0) {
    return Q.mul(Q.of([0, 1, 0], y), Q.mul(Q.of([1, 0, 0], x), Q.of([0, 0, 1], z)));
  },
  mix(a, b, k) {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1,
      q = a.map((v, i) => v + (b[i] * s - v) * k),
      l = Math.hypot(...q);
    return q.map((v) => v / l);
  },
};
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  by = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const go = (T, v) => add(Q.rot(T.q, v), T.t),
  about = (T, J, q) => {
    const n = Q.mul(T.q, q);
    return { q: n, t: sub(go(T, J), Q.rot(n, J)) };
  };
export const mat = (T, s = 1, sy = s, sz = s) => {
  const a = Q.rot(T.q, [s, 0, 0]),
    b = Q.rot(T.q, [0, sy, 0]),
    c = Q.rot(T.q, [0, 0, sz]);
  return new Float32Array([...a, 0, ...b, 0, ...c, 0, ...T.t, 1]);
};
const rows = (out, k, T) => {
  const a = Q.rot(T.q, [1, 0, 0]),
    b = Q.rot(T.q, [0, 1, 0]),
    c = Q.rot(T.q, [0, 0, 1]);
  for (let r = 0; r < 3; r++) {
    out[k * 12 + r * 4] = a[r];
    out[k * 12 + r * 4 + 1] = b[r];
    out[k * 12 + r * 4 + 2] = c[r];
    out[k * 12 + r * 4 + 3] = T.t[r];
  }
};

const SKIN = [
  [0, 3, (gl) => gl.FLOAT, 0],
  [1, 4, (gl) => gl.BYTE, 12],
  [2, 4, (gl) => gl.UNSIGNED_BYTE, 16],
  [3, 4, (gl) => gl.UNSIGNED_BYTE, 20],
  [4, 4, null, 24],
  [5, 4, (gl) => gl.UNSIGNED_BYTE, 28],
];
export function load(m) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const v = gl.createBuffer(),
    i = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
  for (const [a, n, type, off] of SKIN) {
    gl.enableVertexAttribArray(a);
    if (type) gl.vertexAttribPointer(a, n, type(gl), a > 0, 32, off);
    else gl.vertexAttribIPointer(a, n, gl.UNSIGNED_BYTE, 32, off);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const cuts = m.cuts || [m.i.length],
    from = cuts.map((_, k) => cuts.slice(0, k).reduce((a, b) => a + b, 0) * 4);
  return {
    vao,
    cuts,
    draw(k = 0) {
      k = Math.min(k, cuts.length - 1);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, cuts[k], gl.UNSIGNED_INT, from[k]);
    },
  };
}
// A room's shadow uses a subset of its triangles. It can share the full
// model's vertices as long as the model outlives that index buffer.
export function lay(m, owner = null) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const v = owner?.vertices ?? gl.createBuffer(),
    i = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  if (!owner) gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
  for (const [a, n, type, off, norm] of [
    [0, 3, gl.FLOAT, 0, false],
    [1, 4, gl.BYTE, 12, true],
    [2, 4, gl.UNSIGNED_BYTE, 16, true],
    [3, 2, gl.FLOAT, 20, false],
    [4, 1, null, 28],
  ]) {
    gl.enableVertexAttribArray(a);
    if (type) gl.vertexAttribPointer(a, n, type, norm, 32, off);
    else gl.vertexAttribIPointer(a, n, gl.UNSIGNED_BYTE, 32, off);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return {
    n: m.i.length,
    vertices: v,
    draw() {
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
    },
    free() {
      if (!owner) gl.deleteBuffer(v);
      gl.deleteBuffer(i);
      gl.deleteVertexArray(vao);
    },
  };
}
export function plant(h) {
  const count = h.n;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const v = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  gl.bufferData(gl.ARRAY_BUFFER, h.b, gl.STATIC_DRAW);
  const U = gl.UNSIGNED_BYTE;
  for (const [a, n, type, off, norm] of [
    [0, 4, gl.FLOAT, 0, false],
    [1, 4, gl.BYTE, 16, true],
    [2, 4, gl.BYTE, 20, true],
    [3, 4, U, 24, true],
    [4, 4, U, 28, true],
    [5, 4, null, 32],
    [6, 1, gl.FLOAT, 36, false],
  ]) {
    gl.enableVertexAttribArray(a);
    if (type) gl.vertexAttribPointer(a, n, type, norm, 48, off);
    else gl.vertexAttribIPointer(a, n, U, 48, off);
    gl.vertexAttribDivisor(a, 1);
  }
  gl.bindVertexArray(null);
  return {
    n: count,
    draw(k = 1) {
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, Math.floor(count * k));
    },
  };
}

// the same skin with fewer corners, for shadows and for slower machines: corners that share a small cube become one
export const thin = (m, compact = false) => {
  const F = new Float32Array(m.v),
    n = F.length / 8,
    full = m.i,
    out = compact ? [] : [full],
    cuts = compact ? [] : [full.length];
  for (const s of compact ? [0.0225, 0.048] : [0.0135, 0.026]) {
    const seen = new Map(),
      to = new Uint32Array(n),
      list = [];
    for (let i = 0; i < n; i++) {
      const k =
          (Math.floor(F[i * 8] / s) + 512) * 1048576 +
          (Math.floor(F[i * 8 + 1] / s) + 512) * 1024 +
          Math.floor(F[i * 8 + 2] / s) +
          512,
        a = seen.get(k);
      if (a === undefined) {
        seen.set(k, i);
        to[i] = i;
      } else to[i] = a;
    }
    for (let t = 0; t < full.length; t += 3) {
      const a = to[full[t]],
        b = to[full[t + 1]],
        c = to[full[t + 2]];
      if (a !== b && b !== c && a !== c) list.push(a, b, c);
    }
    out.push(new Uint32Array(list));
    cuts.push(list.length);
  }
  const i = new Uint32Array(cuts.reduce((sum, n) => sum + n, 0));
  let o = 0;
  for (const a of out) {
    i.set(a, o);
    o += a.length;
  }
  return { ...m, i, cuts };
};
// everything slow, in small bites: a list of jobs for one visitor
export function* model(name, compact = false) {
  // On a small machine sculpt directly at the intended scale. A visitor
  // has two cuts of this skin, one for the coat and one for its shadow.
  const c = CAST[name](),
    out = { name, spec: c, parts: [], fur: [], hands: null };
  for (const p of c.parts) {
    const cell = compact ? Math.min(0.032, p.cell * 2) : p.cell;
    const m = skin(p.body, p.box, cell, p.paint, { soft: p.soft, reach: p.reach, shade: p.shade });
    out.parts.push(m);
    yield;
  }
  if (c.hands) {
    out.hands = hand(c.hands, compact ? 1.5 : 1);
    yield;
  }
  for (const [i, f] of (c.fur || []).entries()) {
    const count = compact ? Math.ceil(f.count * 0.55) : f.count;
    out.fur.push(fur(f.on === 'hand' ? out.hands : out.parts[f.on], count, 31 + i * 7, f.grow));
    yield;
  }
  out.parts = out.parts.map((part) => thin(part, compact));
  yield;
  if (out.hands) out.hands = thin(out.hands, compact);
  yield;
  if (c.buttons) {
    const b = c.parts[0].body,
      z = (x, y) => {
        let q = 0.7;
        for (let i = 0; i < 60; i++) {
          const d = b.at(x, y, q);
          if (d < 0.001) break;
          q -= Math.max(0.002, d * 0.8);
        }
        return q;
      };
    c.buttons.at = c.buttons.at.map(([x, y]) => {
      const q = z(x, y),
        a = z(x + 0.03, y),
        d = z(x, y + 0.03);
      return {
        p: [x, y, q + c.buttons.size * 0.18],
        n: unit([(q - a) / 0.03, (q - d) / 0.03, 1]),
        bone: y > 1.2 ? CHEST : HIPS,
      };
    });
  }
  return out;
}
export class Player {
  constructor(m, compact = false) {
    // After upload the joints, eyes and buttons are all the pose needs.
    // Keeping the model would retain every vertex, triangle and hair.
    const { joints, eyes, buttons } = m.spec;
    this.handJoints = m.hands?.joints;
    this.spec = { joints, eyes, buttons };
    this.name = m.name;
    this.parts = m.parts.map(load);
    this.fur = m.fur.map((f, i) =>
      Object.assign(plant(f), {
        on: m.spec.fur[i].on,
        wide: (m.spec.fur[i].wide || 1) * (compact ? 1.3 : 1),
      }),
    );
    this.hand = m.hands && load(m.hands);
    this.B = new Float32Array(14 * 12);
    this.H = [new Float32Array(FINGERS * 12), new Float32Array(FINGERS * 12)];
    this.T = [];
    this.at = [0, 0, 0];
    this.pose = {
      yaw: 0,
      lean: 0,
      tilt: 0,
      chest: [0, 0, 0],
      neck: [0, 0, 0],
      head: [0, 0, 0],
      ears: 0,
      nose: 0,
      open: 1,
      gaze: [0, 1.6, 1.3],
      arms: [null, null],
      hands: [null, null],
    };
    this.solve();
  }
  solve() {
    const p = this.pose,
      J = { ...this.spec.joints },
      T = this.T,
      root = { q: Q.xyz(0, p.yaw, 0), t: this.at };
    T[HIPS] = about(root, J[HIPS], Q.xyz(p.lean * 0.35, 0, p.tilt * 0.4));
    T[CHEST] = about(
      T[HIPS],
      J[CHEST],
      Q.xyz(p.lean * 0.65 + p.chest[0], p.chest[1], p.tilt * 0.6 + p.chest[2]),
    );
    T[NECK] = about(T[CHEST], J[NECK], Q.xyz(...p.neck));
    T[HEAD] = about(T[NECK], J[HEAD], Q.xyz(...p.head));
    T[NOSE] = about(T[HEAD], J[NOSE] || J[HEAD], Q.xyz(p.nose, 0, 0));
    T[EAR] = about(T[HEAD], J[EAR] || J[HEAD], Q.xyz(0, -p.ears * 0.5, p.ears));
    T[EAR2] = about(T[HEAD], J[EAR2] || J[HEAD], Q.xyz(0, p.ears * 0.5, -p.ears));
    T[HAT] = T[HEAD];
    for (const s of [0, 1]) {
      const m = s ? -1 : 1,
        f = (q) => [q[0] * m, q[1], q[2]],
        S0 = f(J[ARM]),
        E0 = f(J[FORE]),
        W0 = f(J[HAND]),
        S = go(T[CHEST], S0),
        l1 = Math.hypot(...sub(E0, S0)),
        l2 = Math.hypot(...sub(W0, E0)),
        a = p.arms[s],
        q0 = T[CHEST].q,
        r1 = unit(sub(E0, S0)),
        r2 = unit(sub(W0, E0));
      let q1 = q0,
        q2 = q0;
      if (a) {
        let d = sub(a.to, S),
          L = Math.hypot(...d);
        const reach = (l1 + l2) * 0.995;
        if (L > reach) {
          d = by(d, reach / L);
          L = reach;
        }
        const u = by(d, 1 / L),
          x = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
          h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
        let pole = a.pole ? Q.rot(q0, f(a.pole)) : Q.rot(q0, f([0.5, -1, -0.35]));
        pole = unit(sub(pole, by(u, dot(pole, u))));
        const E = add(S, add(by(u, x), by(pole, h))),
          W = add(S, d);
        q1 = Q.mul(Q.arc(Q.rot(q0, r1), unit(sub(E, S))), q0);
        q2 = Q.mul(Q.arc(Q.rot(q1, r2), unit(sub(W, E))), q1);
      }
      const i = ARM + s * 3;
      T[i] = { q: q1, t: sub(S, Q.rot(q1, S0)) };
      const E = go(T[i], E0);
      T[i + 1] = { q: q2, t: sub(E, Q.rot(q2, E0)) };
      const W = go(T[i + 1], W0),
        along = Q.rot(q2, r2),
        h = p.hands[s] || {},
        hq = h.q || Q.mul(Q.arc([0, 1, 0], along), Q.of([0, 1, 0], (h.twist ?? 1.2) * m));
      T[i + 2] = { q: hq, t: W, m };
      if (this.hand) {
        const J = this.handJoints,
          F = [];
        F[0] = { q: Q.one, t: [0, 0, 0] };
        const c = h.curl || [0.25, 0.3, 0.35, 0.4],
          sp = h.splay ?? 0.0;
        for (let k = 0; k < 4; k++) {
          const A = 1 + k * 2,
            th = k === 0,
            bend1 = th ? Q.xyz(c[0] * 0.5, -c[0] * 0.8, sp * 0.6) : Q.xyz(c[k] * 0.8, 0, (2 - k) * sp),
            bend2 = th ? Q.xyz(c[0] * 0.3, -c[0] * 0.9, 0) : Q.xyz(c[k] * 1.25, 0, 0);
          F[A] = about(F[0], J[A], bend1);
          F[A + 1] = about(F[A], J[A + 1], bend2);
        }
        const O = { q: hq, t: W };
        F.forEach((t, k) => {
          const R = this.H[s];
          const a = [1, 0, 0],
            b = [0, 1, 0],
            c_ = [0, 0, 1],
            X = (v) => Q.rot(hq, f(Q.rot(t.q, v))),
            P = go(O, f(t.t)),
            x = X(a),
            y = X(b),
            z = X(c_);
          for (let r = 0; r < 3; r++) {
            R[k * 12 + r * 4] = x[r];
            R[k * 12 + r * 4 + 1] = y[r];
            R[k * 12 + r * 4 + 2] = z[r];
            R[k * 12 + r * 4 + 3] = P[r];
          }
        });
      }
    }
    for (let i = 0; i < 14; i++) rows(this.B, i, T[i]);
    return this;
  }
  bodies(prog, cut = 0) {
    gl.disable(gl.CULL_FACE);
    prog.set({ uB: this.B });
    for (const p of this.parts) p.draw(cut);
    if (this.hand)
      for (const s of [0, 1])
        if (this.pose.hands[s] !== false) {
          prog.set({ uB: this.H[s] });
          this.hand.draw(cut);
        }
  }
  hairs(prog, k = 1) {
    for (const f of this.fur)
      if (f.on === 'hand')
        for (const s of [0, 1]) {
          prog.set({ uB: this.H[s], uWide: f.wide / Math.sqrt(k) });
          f.draw(k);
        }
      else {
        prog.set({ uB: this.B, uWide: f.wide / Math.sqrt(k) });
        f.draw(k);
      }
  }
  eyes(P, base) {
    const H = this.T[HEAD],
      p = this.pose;
    gl.bindVertexArray((this.bare ||= gl.createVertexArray()));
    const ball = (n) => gl.drawArrays(gl.TRIANGLES, 0, 28 * n * 6);
    this.spec.eyes.forEach((e, i) => {
      const c = go(H, e.at),
        fwd = Q.mul(H.q, Q.xyz(0, e.out * 0.55, 0)),
        local = Q.rot(Q.inv(fwd), unit(sub(p.gaze, c))),
        yaw = clamp(Math.atan2(local[0], local[2]), -0.62, 0.62),
        pit = clamp(Math.asin(clamp(local[1], -1, 1)), -0.45, 0.45),
        q = Q.mul(fwd, Q.xyz(-pit, yaw, 0)),
        M = mat({ q, t: c }, e.r);
      P.eye.use(base, {
        uM: M,
        uA: [1, 0, 0, 0],
        uIris: e.iris,
        uWhite: e.white,
        uEye: [0.9, e.big, e.pupil * (p.wide ?? 1), i * 0.37 + this.name.length * 0.11],
      });
      ball(18);
      const lift = Q.mul(H.q, Q.xyz(0, e.out * 0.8, e.tilt)),
        o = p.open * (e.open + pit * 0.75),
        up = mat(
          { q: Q.mul(lift, Q.xyz(-mix(-0.22, 1, clamp(o, 0, 1.4)), 0, 0)), t: c },
          e.r * 1.09,
          e.r * 1.07,
          e.r * 1.09,
        ),
        lo = mat(
          {
            q: Q.mul(
              lift,
              Q.xyz(mix(0.1, 1, clamp(e.low * mix(0.55, 1, p.open) - pit * 0.6)) + Math.PI, 0, 0),
            ),
            t: c,
          },
          e.r * 1.075,
          e.r * 1.05,
          e.r * 1.075,
        );
      for (const M of [up, lo]) {
        P.lid.use(base, { uM: M, uA: [0.5, 1, 0, 0], uIris: e.lid, uEye: [1, 0, 0, i * 0.3] });
        ball(18);
      }
    });
    const b = this.spec.buttons;
    if (b)
      for (const k of b.at) {
        const T = this.T[k.bone],
          q = Q.mul(T.q, Q.arc([0, 0, 1], k.n));
        P.lid.use(base, {
          uM: mat({ q, t: go(T, k.p) }, b.size, b.size, b.size * 0.38),
          uA: [1, 0, 0, 0],
          uIris: b.ink,
          uEye: [0, 0, 0, 0.2],
        });
        ball(18);
      }
  }
}
