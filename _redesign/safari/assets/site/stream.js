/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The herd once you are down among them: they come past on both sides, over the ridge and into the river, and swim. One of
// them jumps over you. As long as somebody waits here, others come.
import { NUMBERS } from './solid.js';
import { WATER } from './land.js';
import { LAND } from './way.js';
import { sin, atan2, max, min, ease, mix, random } from './paintbox.js';

const { floor } = Math;
const FAST = 8.5,
  BEGIN = 9, // z where they come from, and where they are gone
  END = -54;

export function stream({ st, yard, land, air, rings, tall, full, flock, noise }) {
  const dice = random(1207),
    { solids } = st;
  const all = Array.from({ length: full ? 130 : 84 }, (_, i) => {
    const side = i % 2 ? 1 : -1,
      far = 1.2 + dice() ** 1.7 * (tall ? 6 : 16);
    return {
      name: dice() < 0.72 ? 'gnu' : 'zebra',
      lane: side * far,
      z: mix(BEGIN, END, (i + dice()) / (full ? 130 : 84)),
      seed: dice(),
      size: 0.94 + 0.14 * dice(),
      t: dice(),
      tone: 0.85 + 0.35 * dice(),
      wet: false,
      y: 0,
    };
  });
  // impalas take the short way: over whoever stands in it
  const LEAP = 1.15; // seconds
  const leapers = [0, 1, 2, 3].map(
    (i) =>
    yard.add('impala', { up: 0, on: false, more: { run: 1 }, go: 1, speed: 0, t0: i * 0.52, high: [2.3, 1.5, 2.0, 1.3][i], from: [-3.6, 3.4, -4.6, -2.6][i], over: [6.4, -6.2, 7.4, 5.0][i], deep: [2.6, 4.4, 5.6, 7.2][i] }), // prettier-ignore
  );
  // the way is not straight: down to the left part of the hole
  const across = (z, lane) => {
    const k = ease((-14 - z) / 22);
    return mix(lane + 0.4, lane * 0.9 - 4.5, k) + 0.5 * sin(z * 0.17 + lane);
  };
  let clock = 0;
  const on = (u) => u >= LAND && u < 0.97;
  return {
    step(dt, u, eye) {
      clock += dt;
      const here = u > LAND + 0.005 && u < 0.585;
      for (const a of leapers) {
        const k = (((clock - a.t0) / 2.08) % 1) * (2.08 / LEAP);
        // who has begun a jump ends it
        a.on = k >= 0 && k < 1 && (here || (a.on && u < 0.62 && u > LAND));
        if (!a.on) continue;
        a.x = eye[0] + a.from + a.over * k;
        a.z = eye[2] - a.deep - 3.2 * k;
        a.up = land.height(a.x, a.z) + 4 * a.high * k * (1 - k) - 0.05;
        a.yaw = atan2(a.over, -3.2);
        a.lean = -0.5 + k;
        a.t = 0.6 + 0.14 * k;
        a.go = 1;
        if (k < 0.1 && !a.heard) noise('herd');
        a.heard = k < 0.5;
        if (k > 0.93 && dice() < dt * 30) air.bit({ x: a.x, y: a.up + 0.1, z: a.z, vx: 0.4, vy: 0.7, vz: 0, size: 0.5, grow: 1.2, alpha: 0.3, life: 1.2, ink: [1, 0.66, 0.36] }); // prettier-ignore
      }
      if (!on(u)) return;
      const last = u > 0.8;
      for (const a of all) {
        const deep = land.height(across(a.z, a.lane), a.z) < WATER - 0.55,
          v = FAST * (deep ? 0.42 : 1) * (0.92 + 0.16 * a.seed);
        if (a.gone) {
          if (!last) a.gone = false;
          continue;
        }
        a.z -= v * dt;
        if (a.z < END) {
          a.z = BEGIN + 3 * dice();
          a.gone = last;
        }
        const x = across(a.z, a.lane);
        a.yaw = atan2(across(a.z - 0.4, a.lane) - x, -0.4);
        a.x = x;
        a.y = max(land.height(x, a.z), WATER - 0.86 * a.size);
        a.t += (v * dt) / (3.6 * a.size);
        if (deep && !a.wet) {
          rings.add(x, a.z, 1.1);
          air.splash(x, WATER + 0.1, a.z, { n: full ? 12 : 7, power: 1.3, dir: [0, -1.2] });
          if (a.seed < 0.3) noise('splash');
        } else if (deep && dice() < dt * 1.2) air.splash(x, WATER + 0.15, a.z - 0.8, { n: 2, power: 0.6 });
        else if (!deep && a.y > WATER + 0.3 && dice() < dt * (full ? 5 : 2.4))
          air.bit({ x, y: a.y + 0.2, z: a.z + 1, vx: 0, vy: 0.6, vz: 0, size: 0.7, grow: 1, alpha: 0.26, life: 1.6, ink: [1, 0.66, 0.36] }); // prettier-ignore
        a.wet = deep;
      }
    },
    draw(u, eye) {
      if (!on(u)) return;
      // those near you are the ones with a face
      for (const name of ['gnu', 'zebra'])
        for (const near of [true, false]) {
          const k = flock.kinds[name],
            mesh = near ? (yard.kinds[name].mesh ?? k.mesh) : k.mesh,
            list = all.filter((a) => a.name === name && !a.gone && a.x !== undefined && Math.hypot(a.x - eye.at[0], a.z - eye.at[2]) < 9 === near && seen(eye, a)); // prettier-ignore
          const numbers = new Float32Array(max(1, list.length) * NUMBERS);
          list.forEach((a, i) => {
            const p = a.t - floor(a.t);
            numbers.set([k.run + min(k.runs - 1, floor(p * k.runs)), a.seed, 0, a.size - 1, a.tone, a.tone, a.tone, 1, a.x, a.y, a.z, a.yaw], i * NUMBERS); // prettier-ignore
          });
          solids.crowd(mesh, numbers, list.length, { mirror: u > 0.6 && !near, shades: !near });
          if (near) solids.crowd(k.mesh, numbers, list.length, { seen: false, mirror: u > 0.6 });
        }
    },
  };
}
const seen = (eye, a) => {
  const r = eye.rows[3],
    q = eye.rows[0],
    d = r[0] * a.x + r[1] * a.y + r[2] * a.z + r[3];
  return d > -2.5 && Math.abs(q[0] * a.x + q[1] * a.y + q[2] * a.z + q[3]) < max(d, 0) + 3 / eye.across;
};
