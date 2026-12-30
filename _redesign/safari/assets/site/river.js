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
  ],
  PAST = 2.19; // where they are behind you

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
  // five stones to drive over, right where one needs them. Only when the jeep is on them do they turn out to have opinions
  const RIDE = [1.3, 1.36, 1.42, 1.48, 1.54];
  const hippos = RIDE.map(
    (when, i) =>
    yard.add('hippo', { up: WATER - 1, mirror: true, size: 1.12, tint: [1.15, 1.05, 1.05], when, side: i % 2 ? 1 : -1, more: { shake: 0, open: 0 } }), // prettier-ignore
  );
  // and one who only watches, right in front of you
  const watcher = yard.add('hippo', { up: WATER - 1, mirror: true, size: 0.92, tint: [1.15, 1.05, 1.05], more: { shake: 0, open: 0 } }); // prettier-ignore
  let was = 0,
    bite = 0,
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
  // once you have gone by they start again, and overtake you: from behind, past your shoulder and off into the dusk
  const ahead = (u, way) => {
    const p = way.path(u),
      d = [p.look[0] - p.at[0], p.look[2] - p.at[2]],
      n = hypot(...d),
      k = (u - PAST) / 0.27,
      far = -5 + 21 * k + 29 * k * k,
      side = (tall ? 2.3 : 3.4) - (tall ? 1.7 : 1.4) * ease(k * 2.4) - 5 * max(0, k - 0.45);
    return [p.at[0] + (d[0] / n) * far - (d[1] / n) * side, p.at[2] + (d[1] / n) * far + (d[0] / n) * side];
  };
  const me = {
    giraffe,
    jeep,
    crew,
    croc,
    on,
    lamps: () => LAMPS.map(on),
    // seen from behind there are two red ones
    tail: () => (jeep.on && jeep.x && me.gone ? [-0.6, 0.6].map((x) => on([x, 0.66, -1.84])) : []),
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
    step(dt, u, t, eye, way) {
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
      jeep.on = u > 1.06 && u < 2.47;
      const off = (me.gone = u > PAST);
      if (jeep.on) {
        const [x, z] = off ? ahead(u, way) : along(u),
          before = [jeep.x, jeep.z],
          moved = hypot(x - before[0], z - before[1]);
        if (moved > 3) Object.assign(jeep, { x, z });
        jeep.x = x;
        jeep.z = z;
        const [x2, z2] = off ? ahead(u + 0.01, way) : along(min(1.97, u + 0.02)),
          [x1, z1] = off ? ahead(u - 0.01, way) : along(max(1.1, u - 0.02));
        const yaw = atan2(x2 - x1, z2 - z1),
          park = off ? 0 : ease((u - 1.89) / 0.1);
        const goal = mix(yaw, me.parked, park);
        jeep.steer = max(-1, min(1, sin(goal - jeep.yaw) * 4));
        jeep.yaw = goal;
        const ground = land.height(x, z),
          deep = WATER - 0.62;
        const s = sin(jeep.yaw),
          c = cos(jeep.yaw),
          // a back under a wheel lifts it
          back = (px, pz) => {
            let y = deep;
            for (const h of hippos) {
              if (!h.on || !h.put) continue;
              const d = hypot(px - along(h.when)[0], pz - along(h.when)[1]) / 1.25;
              if (d < 1) y = max(y, h.up + 0.4 * h.size * Math.sqrt(1 - d * d));
            }
            return y;
          },
          front = max(back(x + s * 1.02, z + c * 1.02), land.height(x + s * 1.02, z + c * 1.02)),
          rear = max(back(x - s, z - c), land.height(x - s, z - c));
        jeep.y = soft(jeep.y, (max(ground, back(x, z)) + front + rear) / 3, dt, 11);
        jeep.nod = soft(jeep.nod, atan2(rear - front, 2.02), dt, 7);
        jeep.speed = soft(jeep.speed, dt ? min(9, moved / dt) : 0, dt, 5);
        jeep.roll += moved / 0.4;
        jeep.lamps = me.gone ? 1 : 0.25;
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

      // whoever scrolls fast finds them up all the same
      const fast = dt ? min(3, Math.abs(u - was) / dt) : 0;
      was = u;
      for (const h of hippos) {
        h.on = u > 1.12 && u < 1.76;
        if (!h.on) {
          h.up = WATER - 1;
          continue;
        }
        if (!h.put) {
          const [x, z] = along(h.when),
            [x2, z2] = along(h.when + 0.02);
          // across the way, so that his back is what one drives on
          h.yaw = atan2(x2 - x, z2 - z) + h.side * 1.25;
          h.x = x + sin(h.yaw) * 1.35;
          h.z = z + cos(h.yaw) * 1.35;
          h.put = true;
        }
        const k = u - h.when, // before zero he waits, under the wheels he sinks, and then he says what he thinks of it
          up = k > -0.2 && k < 0.2,
          under = Math.exp(-((k / 0.022) ** 2)),
          y = up ? WATER + 0.02 * sin(t * 1.4 + h.seed * 9) - 0.12 * under : WATER - 1;
        if (up !== h.is) {
          h.is = up;
          h.since = 0;
          rings.add(h.x, h.z, 1);
          if (up) air.splash(h.x, WATER + 0.1, h.z, { n: 9, power: 0.6 });
        }
        h.since = (h.since ?? 9) + dt;
        h.more.shake = up ? ease((h.since - 0.3) / 0.1) * (1 - ease((h.since - 0.9) / 0.3)) : 0;
        const cross = k > 0.028 && k < 0.17;
        if (cross && !h.cross) {
          air.splash(h.x, WATER + 0.2, h.z, { n: 12, power: 1 });
          rings.add(h.x, h.z, 1.3);
          noise('hippo');
        }
        h.cross = cross;
        h.more.open = soft(h.more.open, cross ? 0.85 + 0.15 * sin(t * 2 + h.seed * 6) : 0, dt, cross ? 5 : 3);
        h.up = soft(h.up, y, dt, (up ? 6 : 2.5) + 14 * fast);
      }

      watcher.on = u > 1.2 && u < 1.72;
      if (watcher.on) {
        const up = u > 1.3 && u < 1.56;
        watcher.x = eye[0] + (tall ? 1.95 : 2.8);
        watcher.z = eye[2] + (tall ? 2.25 : 3.4);
        watcher.yaw = atan2(eye[0] - watcher.x, eye[2] - watcher.z) + 0.25;
        watcher.up = soft(watcher.up, up ? WATER - 0.06 : WATER - 1, dt, (up ? 3 : 5) + 14 * fast);
        watcher.look = eye;
        if (up !== watcher.is) watcher.since = 0;
        watcher.is = up;
        watcher.since = (watcher.since ?? 9) + dt;
        watcher.more.shake = up
          ? ease((watcher.since - 0.7) / 0.1) * (1 - ease((watcher.since - 1.4) / 0.3))
          : 0;
      }

      /* ---- the log ---- */
      // it swims after them, and gets there too late
      croc.on = u > 1.12 && u < 2.0;
      if (u < 1.7) {
        const [cx, cz] = along(u - 0.085),
          [qx, qz] = along(u - 0.065),
          q = atan2(qx - cx, qz - cz);
        croc.x = cx - cos(q) * 1.9;
        croc.z = cz + sin(q) * 1.9;
        croc.yaw = q + 0.12 * sin(t * 1.6);
      }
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
