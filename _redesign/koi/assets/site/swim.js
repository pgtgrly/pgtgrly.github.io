/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the koi swims. It keeps its place in the window while the river goes by under it, so how hard it has to work is how
// fast the page moves. It looks down the page, always against the stream.
import { sin, cos, clip, mix, min, max, hypot, abs } from './paintbox.js';
import { KOI } from './fish.js';

const N = 30;
export function swimmer(fish) {
  const joints = new Float32Array(N * 8);
  const k = {
    x: 0,
    y: -0.4,
    z: 0, // from the middle of the window
    head: 0, // which way it looks: 0 is down the page, + is to the right
    vx: 0,
    vz: 0,
    turn: 0,
    beat: 0,
    wide: 1, // how far its side fins stand out
    work: 0, // 0 it hangs in the water, 1 it fights
    pitch: 0,
    roll: 0,
    long: 2,
    push: 1,
  };
  return Object.assign(k, {
    // where it wants to be: x, y on the river, z from the middle of the window. speed: screens a second. quick: how eager
    step(dt, t, { x, y, z, speed, quick = 1 }) {
      const hard = clip(abs(speed) * 0.62 + 0.1 * quick);
      k.work += (hard - k.work) * min(1, dt * (hard > k.work ? 7 : 1.6));
      const eager = (1.7 + 3.2 * k.work) * quick,
        wantX = (x - k.x) * eager,
        wantZ = (z - k.z) * eager;
      const top = 3.4 + 5 * k.work + 2.5 * (quick - 1),
        l = hypot(wantX, wantZ),
        f = l > top ? top / l : 1;
      k.vx += (wantX * f - k.vx) * min(1, dt * 4.5);
      k.vz += (wantZ * f - k.vz) * min(1, dt * 4.5);
      k.x += k.vx * dt;
      k.z += k.vz * dt;
      k.y += (y - k.y) * min(1, dt * 2.6);
      // it always holds against the stream, and leans into where it goes
      const to = Math.atan2(k.vx, max(1.3 + 2 * k.work, k.vz + 1.3 + 2 * k.work)) + 0.05 * sin(t * 0.7);
      const was = k.head;
      k.head += (to - k.head) * min(1, dt * 5);
      k.turn += ((k.head - was) / max(dt, 1e-3) - k.turn) * min(1, dt * 6);
      k.beat += dt * (3.4 + 15 * k.work + 1.2 * min(3, hypot(k.vx, k.vz)));
      k.wide += (mix(1, 0.1, clip(k.work * 1.5)) - k.wide) * min(1, dt * 4);
    },
    // the line of its back, from the nose to the end of the tail. mid: z in the middle of the window
    lay(mid, place = null) {
      const L = k.long,
        much = 0.16 + 0.26 * k.work,
        ds = L / (N - 1);
      let [x, y, z] = place ?? [k.x, k.y, mid + k.z];
      // the middle of its body is what stands still, not the nose
      x += sin(k.head) * L * 0.42;
      z += cos(k.head) * L * 0.42;
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1),
          wave = (0.06 + 0.94 * s * s) * much * 2.1 * sin(k.beat - s * 5.2),
          a = k.head + wave - clip(abs(k.turn) * 0.3) * Math.sign(k.turn) * s * 1.1,
          o = i * 4;
        const c = cos(k.pitch * (1 - s * 0.6)),
          rise = sin(k.pitch * (1 - s * 0.6));
        joints[o] = x;
        joints[o + 1] = y;
        joints[o + 2] = z;
        joints[o + 3] = L;
        const u = N * 4 + o,
          r = k.roll;
        joints[u] = sin(r) * cos(k.head);
        joints[u + 1] = cos(r);
        joints[u + 2] = -sin(r) * sin(k.head);
        joints[u + 3] = s;
        x -= sin(a) * c * ds;
        z -= cos(a) * c * ds;
        y -= rise * ds;
      }
      fish.spine(KOI, joints, N);
    },
    look(t) {
      return { n: N, t, fin: [k.wide, sin(k.beat * 0.5) * (0.25 + 0.5 * k.work), 0.7 + 0.9 * k.work, 1] };
    },
    joints,
    N,
  });
}
