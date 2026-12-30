/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What falls into the ink while somebody looks: the drops of a finger, and those that the dog shakes from his tail. A drop
// opens on top of everything. Once the comb or the page moves on it belongs to the ink: it lies where it would have lain
// from the start, is combed with the rest, and is round again when the comb has gone back.
import { sin, cos, ease, hypot } from './paintbox.js';
import { DROPS, RINGS } from './ink.js';

const mod = (a, b) => a - b * Math.floor(a / b),
  step = (a, b, x) => ease((x - a) / (b - a)),
  hash1 = (x, y) => {
    const f = (v) => v - Math.floor(v);
    let q = [f(x * 0.1031), f(y * 0.1031), f(x * 0.1031)];
    const d = q[0] * (q[1] + 33.33) + q[1] * (q[2] + 33.33) + q[2] * (q[0] + 33.33);
    q = q.map((v) => v + d);
    return f((q[0] + q[1]) * q[2]);
  };
// the way back of one place, as ink.js has it, without the tulips
export function undo(x, z, comb) {
  const behind = step(comb - 0.03, comb + 0.5, z),
    z0 = z;
  if (z0 < -10.7 && behind > 0) {
    const S = 1.02,
      T = S * 0.88,
      j = Math.floor(z / T),
      odd = mod(j, 2),
      i = Math.floor(x / S + 0.5 * odd);
    const mx = (i + 0.5) * S - 0.5 * S * odd + (hash1(i, j) - 0.5) * 0.1,
      mz = (j + 0.5) * T + (hash1(i + 7, j + 7) - 0.5) * 0.1;
    const R = 0.43 + 0.06 * hash1(i + 3, j + 3),
      a = x - mx,
      b = z - mz,
      k = Math.max(0, 1 - hypot(a, b) / R);
    const turn =
        13 *
        step(comb + 0.2, comb + 2.2, mz) *
        (1 - step(-11.4, -10.9, mz)) *
        (hash1(i + 5, j + 5) < 0.5 ? -1 : 1),
      t = turn * k * k * (1 - 0.35 * k);
    x = mx + cos(t) * a - sin(t) * b;
    z = mz + sin(t) * a + cos(t) * b;
  }
  const waves = (1 - step(-7.7, -7, z0)) * step(-11.2, -10.2, z0) * behind;
  x += waves * 0.17 * sin(z * 9.5 + 1.4 * sin(x * 0.9));
  const teeth = Math.max(step(-2.6, -2, z0), waves) * behind;
  if (teeth > 0) {
    const w = 0.112 + 0.038 * waves;
    z += (0.42 + 0.08 * waves) * teeth * Math.exp(-Math.abs(mod(x + w / 2, w) - w / 2) / (0.27 * w));
  }
  return [x, z];
}

export function falling() {
  const all = [],
    rings = [];
  const f = {
    fresh: new Float32Array(DROPS * 4),
    mine: new Float32Array(DROPS * 4),
    ring: new Float32Array(RINGS * 4),
    kept: 0, // goes up when the ink itself has changed
    wave(x, z, strong = 1) {
      rings.unshift([x, z, 0, strong]);
      rings.length = Math.min(rings.length, RINGS);
    },
    // `stays`: it is the visitor's. The dog's own ones soak away again
    drop(x, z, size, colour, stays, comb) {
      all.push({ x, z, size, colour, stays, age: 0, in: 0, comb });
      const same = all.filter((d) => d.stays === stays);
      if (same.length > (stays ? DROPS : 3)) all.splice(all.indexOf(same[0]), 1);
      f.wave(x, z, stays ? 1.3 : 0.7);
      f.kept++;
    },
    step(dt, comb) {
      for (const r of rings) r[2] += dt;
      for (const d of all) {
        d.age += dt;
        if (d.stays && d.in < 1 && (d.age > 3 || Math.abs(comb - d.comb) > 0.25)) {
          if (!d.from) d.from = undo(d.x, d.z, d.comb);
          d.in = Math.min(1, d.in + dt * 1.1);
          f.kept++;
        }
        if (!d.stays && d.age > 11) d.gone = true;
      }
      for (let i = all.length - 1; i >= 0; i--) if (all[i].gone) all.splice(i, 1);
    },
    // for a picture at rest: all of them are open
    settle() {
      for (const d of all) d.age = Math.max(d.age, 2);
    },
    numbers() {
      f.fresh.fill(0);
      f.mine.fill(0);
      f.ring.fill(0);
      let a = 0,
        b = 0;
      // the last one lies on top, so it comes first
      for (let i = all.length - 1; i >= 0; i--) {
        const d = all[i],
          open = d.size * (1 - Math.exp(-d.age * 6)) * (d.stays ? 1 : 1 - ease((d.age - 8) / 3)),
          k = ease(d.in);
        if (k < 1 && a < DROPS) f.fresh.set([d.x, d.z, open * Math.sqrt(1 - k), d.colour], 4 * a++);
        if (k > 0 && b < DROPS) f.mine.set([...d.from, open * Math.sqrt(k), d.colour], 4 * b++);
      }
      rings.forEach((r, i) => f.ring.set(r, i * 4));
    },
  };
  return f;
}
