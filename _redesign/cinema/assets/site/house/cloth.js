/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cloth that the picture is thrown on. It is a disc of petals in the middle of a sheet: shut, nobody can see the cuts. When the
// engine pushes, the whole sheet bulges. Then the petals let go one after the other, are pushed aside, and hang there swinging.
import { shapes } from './mesh.js';
import { TAU, clamp, luck, mix, smooth } from './sums.js';

const PETALS = 9,
  LONG = 7, // joints in a petal
  WIDE = 4,
  OUT = 5; // rings of the sheet round them
const WHITE = { c: [0.97, 0.97, 0.97], gloss: 0.04, soft: 0 };

export function cloth(S, r) {
  const mid = [0, r.low + 2.7],
    R = Math.min(r.a * 0.8, 3.7); // how wide the hole gets
  const jag = (k, t) => (luck(k * 7 + Math.floor(t * LONG * 1.01) * 3) - 0.5) * 0.34 * (0.35 + t) * Math.sin(Math.PI * clamp(t * 0.96 + 0.05)); // prettier-ignore
  // the rim of the hole goes in and out
  const rim = (a) =>
    R * (1 + 0.1 * Math.sin(a * 3 + 1.1) + 0.07 * Math.sin(a * 7) + 0.05 * Math.sin(a * 16 + 2));
  const edge = (k, t) => ((k + 0.22 * (luck((k % PETALS) + 40) - 0.5)) / PETALS) * TAU + jag(k % PETALS, t); // t: from the middle, 0, to the rim, 1
  const b = shapes(),
    corners = [];
  const put = (u, v) => {
    b.corner([u[0], u[1], 0], [0, 0, 1], u[0], u[1], WHITE, 1);
    corners.push(v);
  };
  const quadsOf = (from, a, c, turned) => {
    for (let j = 0; j < c; j++)
      for (let i = 0; i < a; i++) {
        const p = from + j * (a + 1) + i,
          q = p + a + 1;
        b.face(p, turned ? q : p + 1, turned ? p + 1 : q);
        b.face(p + 1, turned ? q : q + 1, turned ? q + 1 : q);
      }
  };
  // the petals: joint 0 is at the rim, the last one in the middle
  for (let k = 0; k < PETALS; k++) {
    const from = corners.length;
    for (let j = 0; j <= LONG; j++)
      for (let i = 0; i <= WIDE; i++) {
        const t = 1 - j / LONG,
          a = mix(edge(k, t), edge(k + 1 === PETALS ? 0 : k + 1, t) + (k + 1 === PETALS ? TAU : 0), i / WIDE);
        put([mid[0] + Math.cos(a) * t * rim(a), mid[1] + Math.sin(a) * t * rim(a)], { k, j, i });
      }
    quadsOf(from, WIDE, LONG, false);
  }
  // the sheet round them, out to its edge
  const N = PETALS * WIDE,
    from = corners.length;
  const border = (a) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      w = r.a + 0.12,
      d = Math.min(
        c ? (Math.sign(c) * w - mid[0]) / c : 1e9,
        s ? ((s > 0 ? r.top + 0.12 : r.low - 0.12) - mid[1]) / s : 1e9,
      );
    return [mid[0] + c * d, mid[1] + s * d];
  };
  for (let j = 0; j <= OUT; j++)
    for (let n = 0; n <= N; n++) {
      const k = Math.floor(n / WIDE) % PETALS,
        lap = n === N ? TAU : 0,
        a =
          mix(
            edge(k, 1),
            edge(k + 1 === PETALS ? 0 : k + 1, 1) + (k + 1 === PETALS ? TAU : 0),
            (n % WIDE) / WIDE,
          ) + (n === N ? lap : 0),
        p = [mid[0] + Math.cos(a) * rim(a), mid[1] + Math.sin(a) * rim(a)],
        q = border(a),
        t = (j / OUT) ** 0.8;
      put([mix(p[0], q[0], t), mix(p[1], q[1], t)], { k: -1, t });
    }
  quadsOf(from, N, OUT, true);
  // the corners of the sheet, which the ring cuts off
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    // prettier-ignore
    const x = sx * (r.a + 0.12),
      y = sy > 0 ? r.top + 0.12 : r.low - 0.12,
      near = [];
    for (let n = 0; n <= N; n++)
      near.push([from + OUT * (N + 1) + n, Math.hypot(b_(n)[0] - x, b_(n)[1] - y)]);
    const c = corners.length;
    put([x, y], { k: -1, t: 1 });
    near.sort((p, q) => p[1] - q[1]);
    b.face(c, near[0][0], near[1][0]);
    b.face(c, near[1][0], near[2][0]);
    b.face(c, near[0][0], near[2][0]);
  }
  function b_(n) {
    const k = Math.floor(n / WIDE) % PETALS;
    return border(
      mix(
        edge(k, 1),
        edge(k + 1 === PETALS ? 0 : k + 1, 1) + (k + 1 === PETALS ? TAU : 0),
        (n % WIDE) / WIDE,
      ),
    );
  }
  const { order } = b.done();
  const it = S.moving(b),
    home = it.f.slice(),
    W = it.f.length / corners.length;
  // each petal is a string of joints: y along the wall away from the rim, z out of it
  const strings = Array.from({ length: PETALS }, (_, k) => {
    const a = (edge(k, 0.8) + edge(k + 1 === PETALS ? 0 : k + 1, 0.8) + (k + 1 === PETALS ? TAU : 0)) / 2;
    return {
      a,
      dir: [Math.cos(a), Math.sin(a)],
      late: 0.35 * luck(k + 3),
      free: 0,
      p: Array.from({ length: LONG + 1 }, (_, j) => ({
        x: 0,
        y: 0,
        z: 0,
        ox: 0,
        oy: 0,
        oz: 0,
        r: (1 - j / LONG) * R,
      })),
    };
  });
  const place = (s, q) => [mid[0] + s.dir[0] * q.r, mid[1] + s.dir[1] * q.r, 0];
  for (const s of strings)
    for (const q of s.p) {
      [q.x, q.y, q.z] = place(s, q);
      [q.ox, q.oy, q.oz] = [q.x, q.y, q.z];
    }
  const L = R / LONG;
  let torn = 0,
    loose = 0, // how much of it still hangs open
    swell = 0,
    quiet = 0;
  const own = {
    it,
    mid,
    R,
    get torn() {
      return Math.max(torn, loose);
    },
    // `push`: how far the engine's nose is out of the wall, from below 0. `thick`: how wide it is there
    tick(dt, push, thick, wind) {
      const want = push > -1.2 && torn < 1 ? clamp((push + 1.2) / 2.4, 0, 1) : 0;
      swell += (want - swell) * Math.min(1, dt * 14);
      if (push > 1.0) torn = Math.min(1, torn + dt * 5);
      if (push < -1.6) torn = 0;
      const inside = push > 0 && thick > 0;
      let much = 0;
      const steps = Math.max(1, Math.round(dt / 0.0166));
      loose = 0;
      for (let n = 0; n < steps; n++)
        for (const s of strings) {
          s.free =
            torn > 0 ? Math.min(1, s.free + 0.016 * (torn > s.late ? 9 : 0)) : Math.max(0, s.free - 0.022);
          loose = Math.max(loose, s.free);
          if (s.free === 0) {
            for (const q of s.p) {
              const [x, y] = place(s, q),
                z = bulge(q.r);
              [q.ox, q.oy, q.oz] = [q.x, q.y, q.z] = [x, y, z];
            }
            continue;
          }
          s.p.forEach((q, j) => {
            if (!j) {
              [q.x, q.y] = place(s, q);
              q.z = 0;
              return;
            }
            const drag = 0.975,
              vx = (q.x - q.ox) * drag,
              vy = (q.y - q.oy) * drag,
              vz = (q.z - q.oz) * drag;
            [q.ox, q.oy, q.oz] = [q.x, q.y, q.z];
            const blow = Math.sin(s.a * 3 + own.time * 1.7 + j * 0.6) * 0.0008;
            q.x += vx;
            q.y += vy - 0.0026;
            q.z += vz + blow + wind * 0.0016;
            // whatever is coming through keeps them apart
            if (inside) {
              const dx = q.x - mid[0],
                dy = q.y - (mid[1] - 0.2),
                d = Math.hypot(dx, dy);
              if (d < thick) {
                q.x += (s.dir[0] * (thick - d) + 0) * 0.35;
                q.y += (s.dir[1] * (thick - d) + 0) * 0.35;
                q.z += 0.03;
              }
            }
            // the film runs backwards: the cloth is drawn together again
            if (torn === 0) {
              const [x, y] = place(s, q),
                k = 0.07 + 0.3 * (1 - s.free) ** 2;
              q.x += (x - q.x) * k;
              q.y += (y - q.y) * k;
              q.z += (0.03 - q.z) * k;
            }
            if (q.z < 0.03) q.z = 0.03 + (q.z - 0.03) * 0.3;
            much += Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
          });
          for (let g = 0; g < 5; g++)
            for (let j = 0; j < LONG; j++) {
              const p = s.p[j],
                q = s.p[j + 1],
                dx = q.x - p.x,
                dy = q.y - p.y,
                dz = q.z - p.z,
                d = Math.hypot(dx, dy, dz) || 1e-6,
                e = (d - L) / d;
              const w = j ? 0.5 : 0;
              p.x += dx * e * w;
              p.y += dy * e * w;
              p.z += dz * e * w;
              q.x -= dx * e * (1 - w);
              q.y -= dy * e * (1 - w);
              q.z -= dz * e * (1 - w);
            }
        }
      own.time += dt;
      quiet = much + swell > 0.02 || torn > 0 ? 0 : quiet + 1;
      if (quiet < 3) write();
    },
    time: 0,
  };
  function bulge(d) {
    const e = d / R;
    return swell * 1.5 * (1 / (1 + e * e * 5) - 0.09);
  }
  const p = new Float32Array(corners.length * 3),
    nx = new Float32Array(corners.length * 3);
  function write() {
    corners.forEach((c, n) => {
      const x = home[n * W],
        y = home[n * W + 1];
      if (c.k < 0) {
        const d = Math.hypot(x - mid[0], y - mid[1]);
        p[n * 3] = x;
        p[n * 3 + 1] = y;
        p[n * 3 + 2] = Math.max(0, bulge(d) * (1 - c.t * c.t));
        return;
      }
      const s = strings[c.k],
        q = s.p[c.j],
        [hx, hy] = place(s, q);
      // it curls along its edges once it is free
      const off = [x - hx, y - hy],
        side = off[0] * -s.dir[1] + off[1] * s.dir[0],
        on = off[0] * s.dir[0] + off[1] * s.dir[1],
        curl = s.free * 0.55 * side * side;
      p[n * 3] = q.x - s.dir[1] * side * (1 - 0.16 * s.free) + s.dir[0] * on;
      p[n * 3 + 1] = q.y + s.dir[0] * side * (1 - 0.16 * s.free) + s.dir[1] * on;
      p[n * 3 + 2] = q.z + curl + 0.05 * s.free * Math.sin(side * 7 + c.j * 1.3 + c.k);
    });
    // which way each corner looks
    nx.fill(0);
    for (let i = 0; i < order.length; i += 3) {
      const [a, e, c] = [order[i] * 3, order[i + 1] * 3, order[i + 2] * 3];
      const ux = p[e] - p[a],
        uy = p[e + 1] - p[a + 1],
        uz = p[e + 2] - p[a + 2],
        vx = p[c] - p[a],
        vy = p[c + 1] - p[a + 1],
        vz = p[c + 2] - p[a + 2];
      const gx = uy * vz - uz * vy,
        gy = uz * vx - ux * vz,
        gz = ux * vy - uy * vx;
      for (const q of [a, e, c]) {
        nx[q] += gx;
        nx[q + 1] += gy;
        nx[q + 2] += gz;
      }
    }
    for (let n = 0; n < corners.length; n++) {
      it.f[n * W] = p[n * 3];
      it.f[n * W + 1] = p[n * 3 + 1];
      it.f[n * W + 2] = p[n * 3 + 2];
      let x = nx[n * 3],
        y = nx[n * 3 + 1],
        z = nx[n * 3 + 2];
      const l = Math.hypot(x, y, z) || 1;
      it.i8[n * W * 4 + 12] = (x / l) * 127;
      it.i8[n * W * 4 + 13] = (y / l) * 127;
      it.i8[n * W * 4 + 14] = (z / l) * 127;
    }
    it.send();
  }
  // whole again
  own.heal = () => {
    torn = loose = swell = quiet = 0;
    for (const s of strings) s.free = 0;
  };
  own.write = write;
  own.hole = () => [mid[0], mid[1], Math.max(0.01, R * 0.94 * smooth(own.torn)), own.torn > 0 ? 1 : 0];
  return own;
}
