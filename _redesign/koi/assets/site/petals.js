/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Petals on the water. On the still pool each has a place in the letters of the name, and always finds its way back there.
// When the river starts to run they go with it. Some of them drift past all the way down, and at the end they come to rest.
import { lettered, strewn } from './letters.js';
import { PETAL } from './leaves.js';
import { random, sin, cos, hypot, min, max, clip, mix, ease, TAU, abs } from './paintbox.js';

export function petals(crowd, full) {
  const N = full ? 2300 : 1180,
    LOOSE = full ? 420 : 170, // these are never part of a letter
    f = (n = N) => new Float32Array(n);
  const [x, y, z, vx, vz, turn, spun, homeX, homeZ, late, seed, size, tip, fall] = Array.from(
    { length: 14 },
    () => f(),
  );
  const dice = random(41);
  for (let i = 0; i < N; i++) {
    seed[i] = dice();
    turn[i] = dice() * TAU;
    size[i] = (0.074 + 0.036 * dice()) * (i < LOOSE ? 1.12 : 1);
    late[i] = dice();
  }
  let area = { x0: -4, x1: 4, near: 9, far: -9 },
    thick = 0.3;
  return {
    N,
    lines: [],
    quiet: [],
    // rows of the name and the boxes they fill, on the river
    size(rows, boxes, w) {
      thick = w;
      this.lines = lettered(rows, boxes);
      const at = strewn(this.lines, N - LOOSE, thick);
      for (let i = LOOSE; i < N; i++) [homeX[i], homeZ[i]] = at[i - LOOSE];
    },
    area(a) {
      area = a;
    },
    // all at rest where they belong: `name` 1 the name is whole, 0 they are spread over the river
    jump(mid, name, many) {
      const d = random(97);
      for (let i = 0; i < N; i++) {
        vx[i] = vz[i] = spun[i] = 0;
        y[i] = 0.02;
        fall[i] = 0;
        tip[i] = 0;
        if (i >= LOOSE && name > 0.5) {
          x[i] = homeX[i];
          z[i] = homeZ[i];
        } else {
          x[i] = mix(area.x0, area.x1, d());
          z[i] = mid + mix(area.far, area.near, d());
        }
        late[i] = d();
      }
      void many;
    },
    // from high above, so that they come down on the pool
    drop(i, X, Y, Z) {
      [x[i], y[i], z[i]] = [X, Y, Z];
      fall[i] = 1;
      vx[i] = vz[i] = 0;
    },
    // name: how strongly they look for their letters. run: how fast the stream is, units a second. koi: { x, z, vx, vz, near }
    // rings: [{ x, z, r, push }]. much: how many of those that are left over are to be seen
    step(dt, t, { name, run, koi, rings, mid, inShape }) {
      const hold = name > 0.02;
      for (let i = 0; i < N; i++) {
        const own = i >= LOOSE;
        if (fall[i]) {
          // through the air it goes from side to side
          y[i] -= dt * (1.1 + 0.7 * seed[i]);
          x[i] += sin(t * 2.2 + seed[i] * 40) * dt * 0.8;
          z[i] += cos(t * 1.7 + seed[i] * 23) * dt * 0.5;
          tip[i] = sin(t * 3 + seed[i] * 50) * 0.9;
          turn[i] += dt * 1.6;
          if (y[i] <= 0.02) ((y[i] = 0.02), (fall[i] = 0));
          continue;
        }
        tip[i] *= 1 - min(1, dt * 4);
        let ax = 0,
          az = 0;
        const wave = seed[i] * 60;
        if (own && hold) {
          const dx = homeX[i] + 0.022 * sin(t * 0.7 + wave) - x[i],
            dz = homeZ[i] + 0.022 * cos(t * 0.6 + wave * 1.3) - z[i],
            k = name * (3 + 4 * late[i]);
          ax += dx * k;
          az += dz * k;
        } else {
          ax += (0.25 * sin(t * 0.5 + wave + z[i] * 0.6) - vx[i]) * 1.2;
          az += (-run * (0.75 + 0.35 * seed[i]) - vz[i]) * 1.6;
        }
        // the koi pushes them aside, and what is behind it follows for a while
        const kx = x[i] - koi.x,
          kz = z[i] - koi.z,
          kd = kx * kx + kz * kz;
        if (kd < 1.1 && koi.push > 0) {
          const d = Math.sqrt(kd) + 0.05,
            q = ((1.05 - d) * koi.push * 9) / d;
          if (d < 1.05) ((ax += kx * q + koi.vx * 1.4 * koi.push), (az += kz * q + koi.vz * 1.4 * koi.push));
        }
        for (const r of rings) {
          const rx = x[i] - r.x,
            rz = z[i] - r.z,
            d = hypot(rx, rz) + 0.02,
            o = abs(d - r.r);
          if (o < 0.5) {
            const q = ((0.5 - o) * r.push) / d;
            ax += rx * q;
            az += rz * q;
          }
        }
        const drag = own && hold ? 2.6 : 1.2;
        vx[i] += (ax - vx[i] * drag) * dt;
        vz[i] += (az - vz[i] * drag) * dt;
        x[i] += vx[i] * dt;
        z[i] += vz[i] * dt;
        spun[i] += (vx[i] * 1.5 + 0.12 * sin(t * 0.3 + wave) - spun[i]) * dt * 2;
        turn[i] += spun[i] * dt * 2;
        // who has left the picture comes in again on the other side
        if (own && hold) {
          if (abs(z[i] - homeZ[i]) > 9 || abs(x[i] - homeX[i]) > 7) ((x[i] = homeX[i] + (dice() - 0.5) * 6), (z[i] = homeZ[i] + (dice() - 0.5) * 6), (vx[i] = vz[i] = 0)); // prettier-ignore
          continue;
        }
        const d = z[i] - mid;
        // (after a wide jump of the page not all at the edge, or they would lie there in a row)
        const wide = area.near - area.far;
        if (d < area.far - 1) {
          z[i] = mid + area.near + 1 - dice() * min(wide, max(1, 2 * (area.far - 1 - d)));
          x[i] = mix(area.x0, area.x1, dice());
        } else if (d > area.near + 1.5) {
          z[i] = mid + area.far - 1 + dice() * min(wide, max(1, 2 * (d - area.near - 1.5)));
          x[i] = mix(area.x0, area.x1, dice());
        }
        if (inShape) {
          const [c, w] = inShape(z[i]),
            o = (x[i] - c) / w;
          if (abs(o) > 0.86) vx[i] -= Math.sign(o) * dt * 6 * (abs(o) - 0.86) * 6;
        }
      }
    },
    // `many`: how many of the loose ones, 0 to 1. `name`: are the others part of a letter?
    put(mid, many, name, dye) {
      const rest = mix(many, 1, ease(name));
      for (let i = 0; i < N; i++) {
        const own = i >= LOOSE;
        const left = own ? rest : many;
        let s = size[i] * clip((left - late[i]) * 12 + 1);
        for (const q of this.quiet) s *= clip(max(q.x0 - x[i], x[i] - q.x1, q.z0 - z[i], z[i] - q.z1) * 3);
        if (s < 0.004) continue;
        const dz = z[i] - mid;
        if (dz < area.far - 1.5 || dz > area.near + 2) continue;
        crowd.put(PETAL, x[i], y[i] + 0.008 + 0.012 * seed[i], z[i], s, [turn[i], tip[i] + 0.12 * sin(seed[i] * 70), 0.14 * cos(seed[i] * 90) + tip[i] * 0.6], dye + (seed[i] - 0.5) * 0.7, seed[i]); // prettier-ignore
      }
    },
  };
}
