/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everybody who lives here. An animal is a kind (its model, its bones, how it moves) and what it is doing now. Each has a row
// of bones of its own. A herd is only a list of animals.
import { clip, sin, cos, atan2, min, max, hypot, PI, random } from './paintbox.js';

const turnTo = (a, b) => {
  const d = (b - a) % (2 * PI);
  return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d;
};
const soft = (from, to, dt, k) => from + (to - from) * (1 - Math.exp(-dt * k));

export function yard(stage, land, from = 0) {
  const { bones, solids } = stage,
    kinds = {},
    all = [],
    dice = random(1912),
    turns = new Float32Array(48),
    free = [];
  let row = from;
  const me = {
    kinds,
    all,
    // a kind can be used before it has its mesh. Until then nobody sees it
    kind(name, is, mesh = null) {
      kinds[name] = { ...is, name, mesh: kinds[name]?.mesh ?? mesh };
      return kinds[name];
    },
    row: () => free.pop() ?? row++,
    add(name, o = {}) {
      const a = {
        name,
        kind: kinds[name],
        row: me.row(),
        x: 0,
        z: 0,
        up: null, // a height of its own, when it doesn't stand on the ground
        yaw: 0,
        size: 1,
        tint: null,
        seed: dice(),
        t: dice() * 7,
        go: 0, // how much it walks now, and how much it wants to
        want: 0,
        speed: 1,
        to: null, // where it goes: [x, z]
        look: null, // what it looks at: [x, y, z]
        see: [0, 0],
        more: {}, // anything else that its pose knows about
        on: true,
        shades: true,
        mirror: false,
        glow: 0,
        ...o,
      };
      a.time = a.seed * 100;
      all.push(a);
      return a;
    },
    drop(a) {
      const i = all.indexOf(a);
      if (i >= 0) all.splice(i, 1);
      free.push(a.row);
    },
    step(dt) {
      for (const a of all) {
        if (!a.on) continue;
        a.time += dt;
        a.does?.(a, dt);
        if (a.to) {
          const dx = a.to[0] - a.x,
            dz = a.to[1] - a.z,
            l = hypot(dx, dz);
          if (l < 0.3 * a.speed) {
            a.to = null;
            a.there?.(a);
          } else {
            a.yaw += turnTo(a.yaw, atan2(dx, dz)) * min(1, dt * (a.quick ?? 1.4));
            a.want = max(a.want, 0.001);
          }
        }
        const k = a.kind,
          goal = a.to ? (a.run ?? 1) : a.want;
        a.go = soft(a.go, goal, dt, 3);
        const v = k.pace * a.speed * a.size * a.go;
        if (v > 0.001) {
          a.x += sin(a.yaw) * v * dt;
          a.z += cos(a.yaw) * v * dt;
          a.t += (v * dt) / (k.gait * a.size * (1 + 0.6 * max(0, a.speed - 1.4)));
        }
        // a head turns to what it looks at, as far as a neck allows
        let sx = 0,
          sy = 0;
        if (a.look) {
          const dx = a.look[0] - a.x,
            dz = a.look[2] - a.z,
            y = (a.up ?? land.height(a.x, a.z)) + k.head * a.size;
          sx = turnTo(a.yaw, atan2(dx, dz));
          sx = Math.abs(sx) > 2.6 ? 0 : max(-1.1, min(1.1, sx));
          sy = max(-0.5, min(0.5, atan2(a.look[1] - y, hypot(dx, dz))));
        } else {
          sx = 0.35 * sin(a.time * 0.31 + a.seed * 20) * (0.4 + 0.6 * sin(a.time * 0.13 + a.seed * 9));
          sy = 0.05 * sin(a.time * 0.23);
        }
        a.see[0] = soft(a.see[0], sx, dt, a.look ? 5 : 2);
        a.see[1] = soft(a.see[1], sy, dt, 4);
      }
    },
    // `sees(x, y, z, r)` says whether any of it is in the picture
    show(sees) {
      for (const a of all) {
        const k = a.kind;
        if (!a.on || !k.mesh) continue;
        const y = a.up ?? land.height(a.x, a.z),
          big = k.long * a.size;
        a.y = y;
        const seen = sees ? sees(a.x, y + big * 0.4, a.z, big) : 3;
        a.seen = seen;
        if (!seen) continue;
        k.pose(turns, { t: a.t, go: clip(a.go), see: a.see, time: a.time, seed: a.seed, ...a.more });
        a.at ??= {};
        Object.assign(a.at, { row: a.row, x: a.x, y, z: a.z, yaw: a.yaw, size: a.size, lean: a.lean ?? 0, roll: a.roll ?? 0, sink: a.sink ?? k.sink?.(a) ?? 0 }); // prettier-ignore
        bones.set(a.row, k.bones, turns, a.at);
        solids.put(k.mesh, a.row, {
          tint: a.tint,
          seed: a.seed,
          glow: a.glow,
          shades: a.shades,
          seen: (seen & 1) > 0,
          mirror: a.mirror,
        });
      }
    },
    // where its eyes are now, and which way they look
    eyes(a) {
      const k = a.kind;
      if (!k.eyes) return null;
      const [b, l, r] = k.eyes;
      return {
        l: bones.point(a.row, b, l),
        r: bones.point(a.row, b, r),
        way: bones.way(a.row, b, [0, 0, 1]),
      };
    },
  };
  return me;
}
export { turnTo, soft };
