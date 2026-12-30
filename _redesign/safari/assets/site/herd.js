/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who is about by day. A family of elephants on the ridge, others at the water, and whoever comes out of the grass when a
// finger calls. Those stay, and at night they are among the ones who look back.
import { sin, hypot, max, min, ease, PI, clip } from './paintbox.js';
import { soft } from './yard.js';
import { WATER } from './land.js';

const GUESTS = ['zebra', 'impala', 'giraffe', 'gnu', 'lioness', 'elephant', 'zebra', 'impala'];
const TALL = { zebra: 1.9, impala: 1.8, giraffe: 5, gnu: 1.6, lioness: 1.2, elephant: 3.4 };
const MOST = 8; // that stay

export function herd({ yard, land, air, tall, dice, noise, full }) {
  const called = [];
  let next = 0,
    seen = null, // where a finger was, and how long ago
    since = 99;
  const day = [],
    place = (name, from, to, o) => {
      const a = yard.add(name, o);
      a.from = from;
      a.till = to;
      day.push(a);
      return a;
    };

  /* ---- on the ridge, between the letters and the sun ---- */
  const line = tall
    ? [[7.4, 1, 0], [2.6, 0.5, 0.9], [-4.4, 0.95, 0], [-11, 0.62, 0.9]]
    : [[17, 1, 0], [11.5, 0.46, 1.2], [6, 0.92, 0], [0, 0.56, 0.9], [-5, 0.98, 0], [-13, 0.86, 0.5], [-18, 0.5, 1]]; // prettier-ignore
  const ridge = tall ? -12.6 : -9;
  const family = line.map(([x, size, back]) =>
    place('elephant', 0, 0.86, {
      x,
      z: ridge - back,
      yaw: PI / 2,
      size,
      tint: tall ? [1.7, 1.35, 1.2] : null, // the light in the air is between them and the name
      want: 0.8,
      speed: 0.42 / Math.sqrt(size),
    }),
  );
  const edge = tall ? 17 : 34;
  for (const e of family)
    e.does = (a) => {
      if (a.x > edge) a.x -= edge * 2;
      a.yaw = PI / 2 + 0.05 * sin(a.time * 0.2);
      a.want = since < 3.2 ? 0 : 0.8;
      a.more.ears = soft(a.more.ears ?? 0, since < 4 ? 1 : 0, 1 / 30, 4);
      a.more.reach = soft(
        a.more.reach ?? 0,
        since > 0.6 + a.seed && since < 2.6 + a.seed && a.size > 0.9 ? 1 : 0,
        1 / 30,
        3,
      );
    };

  /* ---- in the grass in front of the name ---- */
  const grazers = (
    tall
      ? [['zebra', 1.7, 25.8, -2.0], ['impala', -1.5, 24.2, 1.2], ['impala', -2.9, 22.4, 1.9], ['impala', -3.6, 19.6, 0.8]] // low enough to leave the name alone
      : [['zebra', 11, 14, -2.2], ['zebra', 13.4, 12, -1.6], ['zebra', 15.6, 14.6, -0.9], ['impala', -9, 17, 1.4], ['impala', -11, 14.6, 2.2], ['impala', -13, 16.4, 0.7], ['gnu', 19, 8, -1.8], ['gnu', 21.5, 9.6, -2.1]]
  ).map(([name, x, z, yaw, size = 1]) => place(name, 0, 0.62, { x, z, yaw, size, more: { down: name === 'elephant' ? 0 : 1 } })); // prettier-ignore
  for (const g of grazers)
    g.does = (a, dt) => {
      if (a.name === 'elephant') {
        a.more.ears = soft(a.more.ears ?? 0.3, since < 4 ? 1 : 0.3 + 0.3 * sin(a.time * 0.5), dt, 4);
        a.more.reach = soft(a.more.reach ?? 0, since > 0.5 + a.seed && since < 2.6 + a.seed ? 1 : 0, dt, 3);
        return;
      }
      const up = since < 3.5 + a.seed || sin(a.time * 0.35 + a.seed * 20) > 0.72;
      a.more.down = soft(a.more.down, up ? (tall ? 0.45 : 0) : 1, dt, 3.2);
    };

  /* ---- on the way: her legs are the gate ---- */
  const gate = place('giraffe', 0.05, 1.05, { x: 2.1, z: -18.4, yaw: PI / 2 + 0.12, size: 1.06, more: {} });
  gate.does = (a) => (a.look = since < 5 ? seen : null);

  /* ---- at the water ---- */
  const shore = [
    ['zebra', -2.2, -38.9, 2.2, 1], ['zebra', -3.5, -39.2, 2.0, 1], ['zebra', -5.0, -39.4, 1.8, 0],
    ['elephant', tall ? 9 : 17, -61.4, -0.5, 0], ['elephant', tall ? 5.6 : 12.4, -62, 0.4, 0], ['elephant', tall ? 7.6 : 15, -60.6, -0.1, 0, 0.45],
    ...(full && !tall ? [['gnu', -9, -37.4, 1.4, 1], ['gnu', -11, -38.2, 1.2, 0], ['impala', 13.6, -31.8, -2.4, 0], ['impala', 14.8, -32.6, -2.6, 1]] : []),
  ].map(([name, x, z, yaw, down, size]) => place(name, 0.6, 1.6, { x, z, yaw, size: size ?? 1, mirror: true, more: { down, dip: down } })); // prettier-ignore
  for (const s of shore)
    s.does = (a, dt) => {
      if (a.name === 'elephant') {
        a.more.trunk = soft(a.more.trunk ?? 0, 0.3, dt, 2);
        a.more.ears = soft(a.more.ears ?? 0, since < 4 ? 1 : 0, dt, 4);
        return;
      }
      const up = since < 3 + a.seed || sin(a.time * 0.42 + a.seed * 20) > (a.more.dip ? 0.6 : -0.7);
      a.more.down = soft(a.more.down, up ? 0 : 1.12, dt, 3);
    };

  /* ---- on the far bank, behind the jeep: they run when somebody barks ---- */
  const bank = [
    [0, 0], [1.9, 1.4], [3.4, -0.6], [5.2, 1.0], [6.6, -0.9], [8.6, 0.5], [2.6, -2.0], ...(full ? [[4.4, 2.6], [7.4, 2.4], [10.2, -0.6]] : []),
  ].map(([along, side], i) => place(i % 4 === 2 ? 'zebra' : 'gnu', 1.72, 2.5, { x: 56 + side * 1.4, z: -73 + along * 1.5, yaw: 0.4 + (i % 3) * 0.7, more: { down: 1 } })); // prettier-ignore
  let ran = 99;
  const run = () => (ran = 0);
  for (const [i, b] of bank.entries())
    b.does = (a, dt) => {
      const go = ran > 0.18 + a.seed * 0.5 && ran < 5.4;
      a.home ??= [a.x, a.z, a.yaw];
      if (go) {
        a.want = 1;
        a.more.run = soft(a.more.run ?? 0, 1, dt, 5);
        a.speed = 5.2 + a.seed;
        a.yaw = soft(a.yaw, 0.12 * sin(a.time * 2 + i), dt, 6);
        a.more.down = 0;
        if (Math.random() < dt * 5)
          air.puff(a.x, land.height(a.x, a.z), a.z, { n: 1, wide: 0.5, size: 0.9, alpha: 0.35 });
      } else if (ran > 9 && a.z !== a.home[1])
        Object.assign(a, { x: a.home[0], z: a.home[1], yaw: a.home[2], want: 0, go: 0, speed: 1 }); // prettier-ignore
      else {
        a.want = 0;
        a.more.run = soft(a.more.run ?? 0, 0, dt, 3);
        a.more.down = soft(a.more.down, ran < 5 || sin(a.time * 0.4 + a.seed * 20) > 0.7 ? 0 : 1, dt, 3);
      }
    };

  const flat = (x, z) => max(land.height(x, z), WATER - 0.2);
  function rise(a, x, z) {
    // somebody was there all the time, lying down
    a.up = flat(x, z) - TALL[a.name] * 0.9;
    a.wake = 0;
    a.does = (b, dt) => {
      b.wake += dt;
      const k = ease(clip(b.wake / 0.75));
      b.up = k < 1 ? flat(b.x, b.z) - TALL[b.name] * 0.9 * b.size * (1 - k) + 0.12 * sin(k * PI) : null;
      b.lean = -0.25 * sin(k * PI);
      if (b.name === 'elephant') b.more.ears = soft(b.more.ears ?? 0, since < 3 ? 1 : 0, dt, 4);
      else
        b.more.down = soft(
          b.more.down ?? 0,
          b.wake > 5 && since > 4 && sin(b.time * 0.4 + b.seed * 9) > 0 ? 1 : 0,
          dt,
          2.5,
        );
    };
  }

  return {
    called,
    run,
    day,
    gate,
    family,
    // everybody looks where the finger is, those near it first
    look(at) {
      seen = at;
      since = 0;
      for (const a of [...day, ...called]) {
        const d = hypot(a.x - at[0], a.z - at[2]);
        a.heard = min(1.2, d * 0.03);
      }
    },
    // and one more comes out of the grass near [x, z]
    call([x, , z], eye) {
      let name = GUESTS[next++ % GUESTS.length];
      const far = hypot(x - eye[0], z - eye[2]),
        near = name === 'giraffe' || name === 'elephant' ? 15 : 7.5,
        k = max(near, min(22, far)) / (far || 1);
      const X = eye[0] + (x - eye[0]) * k,
        Z = eye[2] + (z - eye[2]) * k;
      if (flat(X, Z) < WATER + 0.1) name = 'gnu';
      let a;
      if (called.length >= MOST) {
        a = called.shift();
        yard.drop(a);
      }
      const yaw = Math.atan2(eye[0] - X, eye[2] - Z) + (dice() < 0.5 ? -1 : 1) * (0.7 + dice() * 0.5);
      a = yard.add(name, { x: X, z: Z, yaw, size: name === 'elephant' ? 0.7 : 1, more: {} });
      a.from = -1;
      a.till = 2.3;
      rise(a, X, Z);
      called.push(a);
      const y = flat(X, Z);
      air.puff(X, y, Z, { n: 9, wide: 1.1, size: 0.8, alpha: 0.4 });
      air.flock(X, y + 0.8, Z, { n: 7, far: 1.4, size: 0.5, to: [dice() - 0.5, 0.8, -0.6], late: 0.25 });
      noise('herd');
      return a;
    },
    step(dt, u, eye) {
      since += dt;
      ran += dt;
      for (const a of day) a.on = u >= a.from && u <= a.till;
      for (const a of called) a.on = a.night || u <= a.till;
      const at = since < 4.5 ? seen : null;
      for (const a of [...day, ...called]) {
        if (a === gate) continue;
        a.look = at && since > (a.heard ?? 0) ? at : called.includes(a) && since < 9 ? eye : null;
      }
    },
  };
}
