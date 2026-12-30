/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water hole and the river: a giraffe who takes her time, a jeep that shouldn't be able to do this, and a log.
import { sin, cos, atan2, max, min, ease, clip, mix, PI, hypot } from './paintbox.js';
import { soft } from './yard.js';
import { WATER } from './land.js';
import { LAMPS, SEATS } from './wild/jeep.js';

const FORD = [
  // where the jeep goes, by the hour
  [1.1, 19, -26.5],
  [1.24, 23.4, -31],
  [1.42, 27.6, -38.6],
  [1.62, 32.6, -44.4],
  [1.8, 40.2, -51.6],
  [1.97, 40.9, -57.2],
];

export function river({ yard, land, air, tall, noise, rings }) {
  const hers = tall ? { x: 5.0, z: -33.6, yaw: -PI / 2 + 0.06 } : { x: 6.4, z: -34.4, yaw: -PI / 2 + 0.1 };
  const giraffe = yard.add('giraffe', { ...hers, mirror: true, more: { down: 0 } });
  let thirst = 0, // seconds since she began
    drops = 0,
    last = 0;
  giraffe.does = (a, dt) => {
    const t = thirst,
      // down in two seconds, stays, and up again
      want = t < 0.5 ? 0 : t < 7.5 ? 1 : 0;
    a.more.down = soft(a.more.down, want, dt, want ? 1.7 : 2.1);
    a.more.open = t > 2.6 && t < 7.4 ? 0.12 * max(0, sin(t * 5)) : 0;
  };

  const jeep = {
    row: yard.row(),
    x: 19,
    z: -26,
    y: 0,
    yaw: 0.6,
    roll: 0,
    on: false,
    lamps: 0,
    steer: 0,
    nod: 0,
    rock: 0,
    speed: 0,
  };
  const crew = {
    // the horn is his, and barking is Fetch's
    botch: { row: yard.row(), see: [0, 0], look: null, left: 0.4, right: 0.4, fore: 1.1, on: true, blink: 0 },
    fetch: { row: yard.row(), see: [0, 0], look: null, wind: 0, wag: 0, ear: 0, on: true, blink: 0 },
  };
  const croc = yard.add('croc', {
    x: 23.2,
    z: -39.6,
    yaw: 0.1,
    up: WATER - 0.02,
    mirror: false,
    more: { open: 0 },
  });
  // they come up when somebody drives by, and have seen enough very soon
  const hippos = (tall ? [[18.7, -36.4, 0.5], [21.4, -34.6, 0.9]] : [[18, -39, 0.4], [21.6, -34, 1], [16.4, -36.4, 0.2]]).map(([x, z, yaw], i) =>
    yard.add('hippo', { x, z, yaw: yaw - PI / 2, up: WATER - 0.8, mirror: true, size: 1 - 0.12 * i, more: { shake: 0 }, from: 1.2 + 0.05 * i, till: 1.44 + 0.07 * i })); // prettier-ignore
  let bite = 0,
    splashed = 0,
    horn = 99, // seconds since
    bark = 99,
    turn = 0;

  // a place that belongs to the jeep, in the world
  const on = ([x, y, z]) => {
    const s = sin(jeep.yaw),
      c = cos(jeep.yaw);
    return [jeep.x + x * c + z * s, jeep.y + y - z * sin(jeep.nod), jeep.z - x * s + z * c];
  };
  const along = (u) => {
    let i = 0;
    while (i < FORD.length - 2 && u > FORD[i + 1][0]) i++;
    const [a, b] = [FORD[i], FORD[i + 1]],
      p = FORD[max(0, i - 1)],
      q = FORD[min(FORD.length - 1, i + 2)],
      k = clip((u - a[0]) / (b[0] - a[0]));
    const c = [1, 2].map((d) => 0.5 * (2 * a[d] + (b[d] - p[d]) * k + (2 * p[d] - 5 * a[d] + 4 * b[d] - q[d]) * k * k + (3 * a[d] - p[d] - 3 * b[d] + q[d]) * k ** 3)); // prettier-ignore
    return c;
  };
  const me = {
    giraffe,
    jeep,
    crew,
    croc,
    on,
    lamps: () => LAMPS.map(on),
    drink() {
      thirst = 0;
    },
    // Botch leans on the horn, and whatever has wings leaves
    honk() {
      horn = 0;
      noise('horn');
      const [x, y, z] = on([0, 1.3, -3.4]);
      air.flock(x, y, z, {
        n: tall ? 16 : 26,
        far: tall ? 1.9 : 5,
        size: 0.62,
        ink: [1, 0.86, 0.78, 1],
        to: [0.15, 0.62, 0.25],
        late: 0.5,
      });
      return true;
    },
    // Fetch says one word, and everybody runs
    bark(run) {
      bark = 0;
      noise('bark');
      run();
    },
    // what a tap on them does: now the one, now the other
    call(run) {
      if (turn++ % 2) me.bark(run);
      else me.honk();
    },
    // whether a dot of the window lies on the two of them
    near(eye, x, y) {
      if (!jeep.on) return false;
      const [a, b] = [on([0.75, 1.75, 0]), on([-0.75, 0.75, 0])].map((p) => eye.dot(p));
      return (
        a[2] > 0 &&
        x > min(a[0], b[0]) - 14 &&
        x < max(a[0], b[0]) + 14 &&
        y > min(a[1], b[1]) - 10 &&
        y < max(a[1], b[1]) + 10
      );
    },
    scare(u, run) {
      if (u < 1.6 || u > 2.3) turn = 0;
      else if (turn === 0 && u > 1.8) me.call(run);
      else if (turn === 1 && u > 1.92 && horn > 1.6) me.call(run);
    },
    step(dt, u, t) {
      thirst += dt;
      horn += dt;
      bark += dt;
      giraffe.on = u > 0.55 && u < 1.7;
      if (u < 0.75) thirst = 0;
      if (thirst > 17) thirst = 0;
      // three rings, one after the other, from where her mouth is
      if (giraffe.on && giraffe.more.down > 0.86 && t - last > 0.95 && drops < rings.each) {
        last = t;
        drops++;
        const at = yard.eyes(giraffe);
        if (at) rings.add(at.l[0] - 0.35, at.l[2], 0.9);
        if (drops === 1) {
          air.splash(at.l[0] - 0.35, WATER, at.l[2], { n: 6, power: 0.45 });
          noise('sip');
        }
      }
      if (giraffe.more.down < 0.5) drops = 0;

      /* ---- the jeep ---- */
      jeep.on = u > 1.06 && u < 2.44;
      if (jeep.on) {
        const [x, z] = along(u),
          before = [jeep.x, jeep.z],
          moved = hypot(x - before[0], z - before[1]);
        if (moved > 3) Object.assign(jeep, { x, z });
        jeep.x = x;
        jeep.z = z;
        const [x2, z2] = along(min(1.97, u + 0.02)),
          [x1, z1] = along(max(1.1, u - 0.02));
        const yaw = atan2(x2 - x1, z2 - z1),
          park = ease((u - 1.89) / 0.1);
        const goal = mix(yaw, me.parked, park);
        jeep.steer = max(-1, min(1, (goal - jeep.yaw) * 4));
        jeep.yaw = goal;
        const ground = land.height(x, z),
          deep = WATER - 0.62;
        const s = sin(jeep.yaw),
          c = cos(jeep.yaw),
          front = max(deep, land.height(x + s * 1.02, z + c * 1.02)),
          rear = max(deep, land.height(x - s, z - c));
        jeep.y = soft(jeep.y, (max(ground, deep) + front + rear) / 3, dt, 9);
        jeep.nod = soft(jeep.nod, atan2(rear - front, 2.02), dt, 7);
        jeep.speed = soft(jeep.speed, dt ? min(9, moved / dt) : 0, dt, 5);
        jeep.roll += moved / 0.4;
        jeep.rock = 0.02 * sin(t * 9) * min(1, jeep.speed) + 0.006 * sin(t * 31);
        const wet = ground < WATER - 0.12;
        if (wet && moved > 0.01 && t - splashed > 0.09) {
          splashed = t;
          const nose = on([0, 0.6, 1.8]);
          air.splash(nose[0], WATER + 0.05, nose[2], {
            n: 7,
            power: 0.7 + min(1.2, jeep.speed * 0.2),
            dir: [s * 1.2, c * 1.2],
          });
          if (Math.floor(t * 1.4) !== Math.floor((t - 0.1) * 1.4)) rings.add(nose[0], nose[2], 1);
          if (!me.loud) noise('splash');
          me.loud = true;
        } else if (!wet) me.loud = false;
        if (!wet && jeep.speed > 0.8 && t - splashed > 0.12) {
          splashed = t;
          const [a] = [on([0.7, 0, -1.4])];
          air.puff(a[0], a[1], a[2], { n: 2, wide: 0.6, size: 0.7, alpha: 0.3 });
        }
      }

      for (const h of hippos) {
        h.on = u > 1.08 && u < 1.72;
        const up = u > h.from && u < h.till,
          y = WATER + (up ? 0.015 * sin(t * 1.4 + h.seed * 9) : -0.62);
        if (up !== h.is) {
          h.is = up;
          h.since = 0;
          if (h.on) rings.add(h.x + sin(h.yaw) * 0.6, h.z + cos(h.yaw) * 0.6, 1);
          if (up && h.on)
            air.splash(h.x + sin(h.yaw) * 0.7, WATER + 0.1, h.z + cos(h.yaw) * 0.7, { n: 9, power: 0.55 });
        }
        h.since = (h.since ?? 9) + dt;
        h.more.shake = up ? ease((h.since - 0.3) / 0.1) * (1 - ease((h.since - 0.9) / 0.3)) : 0;
        h.up = soft(h.up, y, dt, up ? 5 : 2.5);
      }

      /* ---- the log ---- */
      croc.on = u > 1.12 && u < 2.0;
      const near = ease((u - 1.34) / 0.12) * (1 - ease((u - 1.64) / 0.14));
      bite = soft(bite, near, dt, 5);
      croc.more.open = bite * (0.75 + 0.25 * sin(t * 1.3));
      croc.up = WATER - 0.08 + 0.07 * bite + 0.012 * sin(t * 1.1);
      croc.roll = 0.02 * sin(t * 0.9);
    },
    parked: -1.98 + 2 * PI,
    // the jeep and who is in it, onto the stage
    show(st, kinds, turns, time) {
      if (!jeep.on || !kinds.jeep?.mesh) return;
      const { bones, solids } = st,
        at = { x: jeep.x, y: jeep.y, z: jeep.z, yaw: jeep.yaw };
      kinds.jeep.pose(turns, { roll: jeep.roll, steer: jeep.steer, rock: jeep.rock, nod: jeep.nod });
      bones.set(jeep.row, kinds.jeep.bones, turns, at);
      solids.put(kinds.jeep.mesh, jeep.row, { glow: 0.05 + jeep.lamps, mirror: true });
      for (const [name, seat] of [
        ['botch', SEATS.driver],
        ['fetch', SEATS.friend],
      ]) {
        const who = crew[name],
          k = kinds[name];
        if (!k?.mesh || !who.on) continue;
        const p = on(seat);
        const said =
            bark < 1.1 && name === 'fetch' ? Math.abs(sin(bark * 8.6)) * (1 - ease((bark - 0.5) / 0.5)) : 0,
          pushed = horn < 1.3 && name === 'botch' ? ease(horn / 0.08) * (1 - ease((horn - 0.75) / 0.4)) : 0;
        who.up = name === 'botch' ? 0.02 : 0;
        if (who.look) {
          const head = p[1] + 0.8;
          let a = atan2(who.look[0] - p[0], who.look[2] - p[2]) - jeep.yaw;
          a = atan2(sin(a), cos(a));
          who.see[0] = soft(who.see[0], max(-2.6, min(2.6, a)), 1 / 30, 5);
          who.see[1] = soft(who.see[1], max(-0.4, min(0.4, atan2(who.look[1] - head, hypot(who.look[0] - p[0], who.look[2] - p[2])))), 1 / 30, 5); // prettier-ignore
        } else {
          who.see[0] = soft(who.see[0], 0.35 * sin(time * 0.5 + (name === 'fetch' ? 2 : 0)), 1 / 30, 3);
          who.see[1] = soft(who.see[1], name === 'fetch' ? 0.16 : 0, 1 / 30, 3);
        }
        who.wind = soft(who.wind ?? 0, min(1, jeep.speed * 0.4 + (name === 'fetch' ? 0.12 : 0)), 1 / 30, 3);
        k.pose(turns, {
          ...who,
          see: [who.see[0], who.see[1] + 0.5 * said - 0.16 * pushed],
          ear: max(who.ear ?? 0, bark < 2.5 ? 1 : 0),
          right: (who.right ?? 0) + 0.25 * pushed,
          fore: (who.fore ?? 0) + 0.5 * pushed,
          wobble: 0.5 * pushed * sin(time * 40),
          time,
          sit: 1,
          wag: max(who.wag ?? 0, bark < 3 ? 1 : 0),
        });
        bones.set(who.row, k.bones, turns, { x: p[0], y: p[1] - 0.05 + 0.09 * said, z: p[2], yaw: jeep.yaw, lean: jeep.nod, roll: jeep.rock, size: 0.94 }); // prettier-ignore
        const blink = Math.floor(time * 7 + (name === 'fetch' ? 11 : 0)) % 29 === 0 || who.blink > 0;
        solids.put(k.mesh, who.row, { glow: blink ? 0.02 : (who.shine ?? 0.8) });
      }
    },
  };
  return me;
}
