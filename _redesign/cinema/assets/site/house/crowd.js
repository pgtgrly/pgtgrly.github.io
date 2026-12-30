/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The house is full. Everybody has a face, a coat, hair and mostly a hat, looks at the picture, whispers, nods, and is a little
// late in his own way. When the engine comes they go down row by row, look after it, and at the end they jump up and throw their
// hats. Whoever wears a turban or a veil keeps it on, and waves.
import { HAIRS, HATS, LOOKS, NECK, THROWN, body } from './folk.js';
import { shapes } from './mesh.js';
import { DYES } from './solid.js';
import { chain, clamp, luck, mix, move, scale, smooth, times, turn } from './sums.js';

const SKINS = [[0.98, 0.79, 0.64], [0.93, 0.7, 0.52], [0.82, 0.57, 0.4], [0.68, 0.44, 0.3], [0.54, 0.34, 0.24], [0.44, 0.27, 0.2], [0.88, 0.63, 0.46], [0.76, 0.52, 0.37]]; // prettier-ignore
const COATS = [
  [0.2, 0.24, 0.42], [0.5, 0.12, 0.2], [0.14, 0.4, 0.42], [0.78, 0.52, 0.18], [0.36, 0.2, 0.42], [0.26, 0.4, 0.24], [0.84, 0.78, 0.66], [0.24, 0.2, 0.24],
  [0.72, 0.3, 0.2], [0.3, 0.44, 0.62], [0.62, 0.42, 0.3], [0.86, 0.44, 0.46], [0.18, 0.18, 0.3], [0.42, 0.42, 0.46], [0.1, 0.3, 0.32], [0.62, 0.16, 0.4],
]; // prettier-ignore
const TRIMS = [
  [0.82, 0.16, 0.16], [0.96, 0.72, 0.2], [0.12, 0.5, 0.5], [0.95, 0.9, 0.8], [0.9, 0.36, 0.5], [0.2, 0.26, 0.6], [0.3, 0.56, 0.3], [0.96, 0.5, 0.2],
]; // prettier-ignore
const HAIR = [[0.1, 0.07, 0.07], [0.16, 0.09, 0.06], [0.3, 0.16, 0.08], [0.12, 0.09, 0.1], [0.56, 0.3, 0.14], [0.78, 0.74, 0.7], [0.08, 0.06, 0.08], [0.66, 0.46, 0.22]]; // prettier-ignore
const FELT = [
  [0.16, 0.15, 0.2], [0.42, 0.26, 0.18], [0.3, 0.32, 0.4], [0.12, 0.34, 0.36], [0.56, 0.14, 0.2], [0.72, 0.6, 0.44], [0.84, 0.56, 0.2], [0.32, 0.18, 0.36],
]; // prettier-ignore
const SILK = [
  [0.95, 0.56, 0.12], [0.82, 0.14, 0.2], [0.98, 0.8, 0.3], [0.86, 0.3, 0.56], [0.12, 0.56, 0.54], [0.95, 0.92, 0.84], [0.3, 0.26, 0.66], [0.32, 0.62, 0.34],
]; // prettier-ignore
export const dyes = new Float32Array(DYES * 3).fill(1);
[...SKINS, ...COATS, ...TRIMS].forEach((q, i) => dyes.set(q, i * 3));
const pick = (list, n) => list[Math.floor(luck(n) * list.length * 0.9999)];

const FALLS = -7.4; // metres a second, each second: hats are light

export function crowd(S, places, { fine, most }) {
  const near = S.people(
      make((b) => body(b, fine ? 2 : 1)),
      most,
    ),
    far = S.people(
      make((b) => body(b, fine ? 1 : 0)),
      most,
    ),
    far2 = fine
      ? null
      : S.people(
          make((b) => body(b, -1)),
          most,
        ), // at the other end of the house, on weak phones
    n = fine ? 14 : 7;
  const on = {},
    close = {},
    small = {};
  for (const [name, draw] of Object.entries({ ...HAIRS, ...HATS })) {
    on[name] = S.many(
      make((b) => draw(b, n)),
      most,
    );
    if (!fine)
      small[name] = S.many(
        make((b) => draw(b, 5)),
        most,
      );
    close[name] = S.many(
      make((b) => draw(b, fine ? 30 : 22)),
      40,
    );
  }
  function make(draw) {
    const b = shapes();
    draw(b);
    return b;
  }
  const folk = places.map((q, i) => {
    let look = LOOKS[Math.floor(luck(i * 1.7 + 3) * LOOKS.length)];
    if (q.front)
      look = look[1] === 'topper' || look[1] === 'feather' || look[1] === 'veil' ? ['short', 'cap'] : look;
    const child = luck(i * 5.1) > 0.93 && !q.box;
    if (child) look = luck(i) > 0.5 ? ['braid', 'bow'] : ['short', 'cap'];
    const lady = ['bob', 'bun', 'braid'].includes(look[0]),
      faces = child
        ? [6, 12]
        : lady
          ? [1, 4, 8, 13, 15]
          : look[1] === 'turban'
            ? [2, 0, 7, 5]
            : [0, 3, 5, 7, 9, 10, 11, 14];
    const old = luck(i * 2.3) > 0.8;
    return {
      ...q,
      i,
      hair: look[0],
      hat: look[1],
      face: faces[Math.floor(luck(i * 9.7) * faces.length)],
      size: child ? 0.78 : 0.94 + 0.12 * luck(i + 8),
      dyes: [Math.floor(luck(i * 3.3) * 8), 8 + Math.floor(luck(i * 4.1 + 1) * 16), 24 + Math.floor(luck(i * 6.7) * 8)],
      hairs: [...(old ? HAIR[5] : pick(HAIR, i * 7.7)), 1],
      felt: [...(look[1] === 'turban' || look[1] === 'veil' || look[1] === 'bow' ? pick(SILK, i * 2.9) : look[1] === 'boater' ? [1, 1, 1] : pick(FELT, i * 1.3)), 1],
      slow: 0.75 + 0.5 * luck(i * 1.9),
      late: luck(i * 8.3),
      duck: 0, dv: 0, yaw: 0, nod: 0, tilt: 0, roll: 0, lean: 0, up: [0, 0], jump: 0, joy: 0, stand: 0,
      look: [0, 0, 0], until: luck(i) * 4, off: null, next: 0, T: new Array(12), H: new Array(12),
    }; // prettier-ignore
  });
  let time = 0,
    party = 0; // seconds since they began to cheer
  const waves = [];
  const own = {
    folk,
    near,
    far,
    on,
    // somebody knocks on this place: whoever sits there is startled, and it goes on from neighbour to neighbour
    knock(x, z, power = 1) {
      waves.push({ x, z, at: time, power });
      if (waves.length > 4) waves.shift();
    },
    // who is nearest to a dot of the window
    under(cam, px, py) {
      let best = null,
        d0 = 1e9;
      for (const q of folk) {
        const [x, y, far1, k] = cam.see([q.H[3], q.H[7] + 0.15, q.H[11]]);
        if (far1 < 0.3) continue;
        const d = Math.hypot(x - px, y - py) / Math.max(16, k * 0.3);
        if (d < 1 && far1 < d0) [best, d0] = [q, far1];
      }
      return best;
    },
    // his hat goes up
    lose(q, v = [0, 4.6, 0]) {
      if (q.off || !THROWN.has(q.hat)) return;
      const m = q.H;
      q.off = { p: [m[3], m[7], m[11]], v: [...v], a: [0, 0, 0], w: [3 + 5 * luck(q.i + time), 4 * (luck(q.i * 3 + time) - 0.5), 5 * (luck(q.i * 7 + time) - 0.5)], t: 0, back: 0 }; // prettier-ignore
    },
    // engine: { nose, tail } in metres from the cloth, or null. cheer: from 0 to 1. to: where they look at
    tick(dt, { engine, cheer, to, after, eye, throws }) {
      time += dt;
      party = cheer > 0.4 ? party + dt : 0;
      for (const q of folk) {
        const t = time * q.slow + q.i * 7.7;
        // down when it comes, up again when it is over him
        let want = 0;
        if (engine && !q.box) {
          const lead = 3.4 + 2.6 * q.late;
          if (engine.nose > q.z - lead && engine.tail < q.z + 0.6 + 2.6 * q.late) want = 1;
        } else if (engine && q.box && engine.nose > q.z - 7 && engine.tail < q.z + 2) want = 0.45;
        for (const w of waves) {
          const d = Math.hypot(q.x - w.x, (q.z - w.z) * 0.8),
            s = (time - w.at) * 5.5 - d;
          if (s > 0 && s < 2.2 && d < 7 * w.power) want = Math.max(want, cheer > 0.3 ? 0 : 0.8 * (1 - d / 8));
          if (cheer > 0.3 && s > 0 && s - dt * 5.5 <= 0) q.next = 0;
        }
        q.dv += ((want - q.duck) * 120 - q.dv * 15) * dt;
        q.duck += q.dv * dt;
        // where he looks: at the picture, now and then at a neighbour, and after the engine
        q.until -= dt;
        if (q.until < 0) {
          q.until = 1.2 + 5 * luck(t);
          const r = luck(t + 3);
          q.look = r > 0.72 ? [(luck(t + 1) > 0.5 ? 1 : -1) * (0.5 + 0.45 * luck(t + 2)), 0.05, 0.1] : [0.16 * (luck(t + 4) - 0.5), 0.12 * (luck(t + 5) - 0.6), 0.12 * (luck(t + 6) - 0.5)]; // prettier-ignore
          q.sway = 0.12 * (luck(t + 7) - 0.5);
        }
        let [yaw, nod, tilt] = q.look;
        const back = after * smooth((q.late * 0.6 + after) * 1.4) * (q.box ? 0 : 1);
        if (to || back) {
          const p = back > 0.02 ? eye : to,
            dx = p[0] - q.x,
            dy = p[1] - (q.y + NECK),
            dz = p[2] - q.z,
            a = Math.atan2(-dx, -dz) - (q.turn || 0),
            k = back > 0.02 ? back : 1,
            turned = Math.atan2(Math.sin(a), Math.cos(a));
          yaw = yaw * (1 - k) + clamp(turned, -1.9, 1.9) * k;
          nod = nod * (1 - k) + clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.75) * k;
          q.twist = clamp(turned * 0.35, -0.75, 0.75) * k;
        } else q.twist = 0;
        const ease = Math.min(1, dt * (back > 0.02 || cheer > 0.3 ? 7 : 3.4));
        q.yaw += (yaw - (q.twist || 0) - q.yaw) * ease;
        q.nod += (nod - q.nod) * ease;
        q.tilt += (tilt - q.tilt) * ease;
        q.roll += ((q.sway || 0) - q.roll) * ease;
        q.spin = (q.spin || 0) + ((q.twist || 0) - (q.spin || 0)) * ease;
        // the end: up they get, one after the other
        const rise = cheer * smooth((party - q.late * 0.9) * 2.2);
        q.stand += (rise - q.stand) * Math.min(1, dt * 9);
        q.joy = Math.max(rise, back * 0.0);
        const beat = (party + q.late) * (1.25 + 0.5 * luck(q.i + 2)),
          hop = Math.abs(Math.sin(beat * Math.PI)) ** 0.8;
        q.jump = q.stand * hop * (0.12 + 0.2 * luck(q.i + 5));
        const wavy = 0.5 + 0.5 * Math.sin(party * (7 + 4 * q.late) + q.i);
        const holds = q.off ? 1 : 0.62 + 0.3 * wavy;
        const down = clamp(q.duck * 1.3) * 0.62;
        q.up[0] +=
          (Math.max(down, q.stand * (luck(q.i + 11) > 0.35 ? holds : 0.3 + 0.2 * wavy)) - q.up[0]) *
          Math.min(1, dt * 10);
        q.up[1] +=
          (Math.max(down, q.stand * (luck(q.i + 12) > 0.3 ? holds : 0.25)) - q.up[1]) * Math.min(1, dt * 10);
        q.wide = q.stand * (0.6 + 0.8 * Math.sin(party * 6 + q.i) * luck(q.i));
        if (throws && q.stand > 0.8 && !q.off && THROWN.has(q.hat)) {
          q.next -= dt;
          if (q.next <= 0) {
            q.next = 2.6 + 6 * luck(t + 9);
            const high = 6.2 + 3.4 * luck(t + 8);
            own.lose(q, [1.6 * (luck(t + 2) - 0.5), high, luck(t + 6) > 0.86 ? -4.4 : -1.4 * luck(t + 5)]);
          }
        }
        pose(q);
        const o = q.off;
        if (o) {
          o.t += dt;
          o.v[1] += FALLS * dt;
          for (let i = 0; i < 3; i++) {
            o.v[i] *= 1 - 0.22 * dt;
            o.p[i] += o.v[i] * dt;
            o.a[i] += o.w[i] * dt;
          }
          // it comes down into his hands again, and he puts it on
          const home = [q.H[3], q.H[7], q.H[11]];
          if (o.v[1] < 0 && o.p[1] < home[1] + 1.4) o.back = Math.min(1, o.back + dt * 2.6);
          if (o.back)
            for (let i = 0; i < 3; i++)
              ((o.p[i] = mix(o.p[i], home[i], o.back ** 2)), (o.a[i] *= 1 - 0.5 * o.back));
          if (o.back === 1) q.off = null;
        }
      }
    },
    // everybody who can be seen. `cam` says from where
    put(cam, { fineTo = 7, wide = 1 } = {}) {
      near.n = far.n = 0;
      if (far2) far2.n = 0;
      for (const k in on) {
        on[k].n = close[k].n = 0;
        if (far2) small[k].n = 0;
      }
      for (const q of folk) {
        const dx = q.H[3] - cam.eye[0],
          dy = q.H[7] - cam.eye[1],
          dz = q.H[11] - cam.eye[2],
          deep = -(dx * cam.z[0] + dy * cam.z[1] + dz * cam.z[2]);
        if (
          deep > -0.4 &&
          Math.abs(dx * cam.x[0] + dy * cam.x[1] + dz * cam.x[2]) < Math.max(0.3, deep) * wide + 0.8
        ) {
          const least = far2 && deep > 9,
            by = deep < fineTo ? close : least ? small : on,
            it = deep < fineTo ? near : least ? far2 : far,
            a = it.n++ * 32;
          it.data.set(q.T, a);
          it.data.set(q.H, a + 12);
          it.data[a + 24] = q.up[0];
          it.data[a + 25] = q.up[1];
          it.data[a + 26] = q.wide || 0;
          it.data[a + 27] = q.joy > 0.3 || q.duck > 0.5 ? 1 : 0;
          it.data[a + 28] = q.dyes[0] + 0.1;
          it.data[a + 29] = q.dyes[1] + 0.1;
          it.data[a + 30] = q.dyes[2] + 0.1;
          it.data[a + 31] = q.face;
          it.stale = true;
          by[q.hair].add(q.H, q.hairs);
          if (q.hat && !q.off) by[q.hat].add(q.H, q.felt);
        }
        if (q.off) {
          const { p, a } = q.off;
          (Math.hypot(p[0] - cam.eye[0], p[1] - cam.eye[1], p[2] - cam.eye[2]) < fineTo * 1.6 ? close : on)[
            q.hat
          ].add(chain(move(...p), turn('y', a[1]), turn('x', a[0]), turn('z', a[2]), scale(q.size)), q.felt);
        }
      }
    },
    draw(how) {
      for (const it of [near, far, far2]) if (it) S.draw(it, how);
      for (const k in on) {
        S.draw(on[k]);
        S.draw(close[k]);
        if (far2) S.draw(small[k]);
      }
    },
    settle() {
      waves.length = 0;
      party = 0;
      for (const q of folk)
        Object.assign(q, {
          duck: 0,
          dv: 0,
          off: null,
          stand: 0,
          jump: 0,
          up: [0, 0],
          next: 0.2 + 1.4 * q.late,
        });
    },
    get party() {
      return party;
    },
    set party(t) {
      party = t;
    },
  };
  // the body turns at the hips, the head at the neck
  const A = new Array(12),
    B = new Array(12);
  function pose(q) {
    const k = q.size,
      a = (q.turn || 0) + (q.spin || 0),
      f = -(clamp(q.duck, -0.1, 1.15) * 1.22) + 0.05 * (1 - q.stand),
      s = Math.sin(a) * k,
      c = Math.cos(a) * k;
    // turn('y', a) · turn('x', f) · turn('z', roll), and the size
    const sf = Math.sin(f),
      cf = Math.cos(f),
      sr = Math.sin(q.roll),
      cr = Math.cos(q.roll);
    const y = q.y - 0.16 * clamp(q.duck) + 0.42 * q.stand + q.jump;
    const T = q.T;
    T[0] = c * cr + s * sf * sr;
    T[1] = -c * sr + s * sf * cr;
    T[2] = s * cf;
    T[3] = q.x;
    T[4] = cf * sr * k;
    T[5] = cf * cr * k;
    T[6] = -sf * k;
    T[7] = y;
    T[8] = -s * cr + c * sf * sr;
    T[9] = s * sr + c * sf * cr;
    T[10] = c * cf;
    T[11] = q.z;
    const n = q.nod - 0.1 * clamp(q.duck),
      sy = Math.sin(q.yaw),
      cy = Math.cos(q.yaw),
      sn = Math.sin(n),
      cn = Math.cos(n),
      st = Math.sin(q.tilt),
      ct = Math.cos(q.tilt);
    A[0] = cy * ct + sy * sn * st;
    A[1] = -cy * st + sy * sn * ct;
    A[2] = sy * cn;
    A[3] = 0;
    A[4] = cn * st;
    A[5] = cn * ct;
    A[6] = -sn;
    A[7] = NECK;
    A[8] = -sy * ct + cy * sn * st;
    A[9] = sy * st + cy * sn * ct;
    A[10] = cy * cn;
    A[11] = 0;
    times(T, A, B);
    for (let i = 0; i < 12; i++) q.H[i] = B[i];
  }
  for (const q of folk) pose(q);
  return own;
}
