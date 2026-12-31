/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After dark. First whoever stands at the track, then two eyes that turn out to have a lion round them. Then you are in the air
// again, over a plain on which nothing is seen, until Botch finds the switch: eyes don't glow, they send your own light back,
// and the herd stands where it ran.
import { FIELD, BURNS } from './cards.js';
import { sin, cos, atan2, max, min, hypot, ease, clip, mix, random, PI } from './paintbox.js';
import { soft, turnTo } from './yard.js';
import { BACK } from './way.js';

const GREEN = [0.42, 1, 0.5],
  GOLD = [1, 0.74, 0.26],
  TEAL = [0.35, 0.95, 0.9],
  ROSE = [1, 0.52, 0.42],
  INKS = [GREEN, GOLD, GREEN, GOLD, TEAL, GREEN, GOLD, ROSE];
const SHINE = {
  zebra: GREEN,
  impala: GOLD,
  giraffe: GOLD,
  gnu: GREEN,
  lioness: GOLD,
  leopard: GOLD,
  lion: GOLD,
  elephant: ROSE,
  croc: ROSE,
};
const { floor } = Math;
const LAMPS_ON = 0.95, // seconds at the last stop
  LINE = 1.5; // and for each line of the name

export function night({ yard, land, tall, full, noise, path, flock }) {
  const dice = random(4040);
  /* ---- the lion ---- */
  const c = path.path(3).at,
    l3 = path.path(3).look,
    dx = l3[0] - c[0],
    dz = l3[2] - c[2],
    d = hypot(dx, dz),
    f = [dx / d, dz / d];
  const place = (far, side) => [c[0] + f[0] * far - f[1] * side, c[2] + f[1] * far + f[0] * side];
  const near = tall ? place(3.5, 0.12) : place(3.6, -0.72),
    away = tall ? place(17, 1.6) : place(18, -2.4);
  const lion = yard.add('lion', { x: away[0], z: away[1], glow: 0.4, more: { open: 0 } });
  const pride = [
    [tall ? 2.6 : -3.4, 8.6],
    [tall ? -2.6 : 0.6, 10.5],
  ].map(([side, far], i) => {
    const [x, z] = place(far, side);
    return yard.add('lioness', { x, z, yaw: atan2(c[0] - x, c[2] - z) + (i ? 0.9 : -0.8), size: 0.94 });
  });
  /* ---- both sides of the track: whoever looks up when the lamps come ---- */
  // [when, how far ahead, how far to the side]
  const verge = (
    tall
      ? [['impala', 2.5, 9, -1.7], ['zebra', 2.54, 10.5, 2.3], ['impala', 2.57, 8.6, -2.5], ['giraffe', 2.6, 16, 3.6], ['gnu', 2.63, 9.6, -1.9], ['impala', 2.65, 8, 1.7]]
      : [['impala', 2.5, 9, -4], ['zebra', 2.54, 10.5, 3.6], ['impala', 2.56, 9, -5.4], ['giraffe', 2.58, 17, 8], ['zebra', 2.56, 12, 5.8], ['gnu', 2.62, 10, -3.4], ['impala', 2.64, 9, 3.2]]
  ).map(([kind, when, far, side], i) => {
    const p = path.path(when),
      e = [p.look[0] - p.at[0], p.look[2] - p.at[2]],
      n = hypot(...e),
      x = p.at[0] + (e[0] / n) * far - (e[1] / n) * side,
      z = p.at[2] + (e[1] / n) * far + (e[0] / n) * side;
    const a = yard.add(kind, { x, z, yaw: atan2(p.at[0] - x, p.at[2] - z) + (i % 2 ? 0.75 : -0.8), more: { down: 1 } });
    return Object.assign(a, { when, home: [x, z, a.yaw], out: atan2(-e[1] * side, e[0] * side) + (side > 0 ? -0.5 : 0.5) });
  }); // prettier-ignore
  /* ---- somebody lies on the branch that the track goes under ---- */
  const under = path.path(2.49),
    e5 = [under.look[0] - under.at[0], under.look[2] - under.at[2]],
    n5 = hypot(...e5),
    d5 = [e5[0] / n5, e5[1] / n5],
    far5 = tall ? 5 : 6;
  const beam5 = { x: under.at[0] + d5[0] * far5 - d5[1] * 0.5, z: under.at[2] + d5[1] * far5 + d5[0] * 0.5 };
  beam5.y = land.height(beam5.x, beam5.z);
  // its x runs from the left side of the track to the right
  const turn5 = atan2(d5[0], d5[1]) + PI,
    bough = yard.add('bough', { ...beam5, up: beam5.y, yaw: turn5, tint: [1.2, 1.05, 0.95] });
  const inBough = ([x, y, z]) => [beam5.x + x * cos(turn5) + z * sin(turn5), beam5.y + y, beam5.z - x * sin(turn5) + z * cos(turn5)]; // prettier-ignore
  const [lx, ly, lz] = inBough([tall ? 0.15 : 0.3, 2.05, 0.02]);
  const leopard = yard.add('leopard', { x: lx, z: lz, up: ly, yaw: turn5 + PI / 2 + PI, size: 1.02, tint: [1.25, 1.1, 0.9], more: { lies: 1 } }); // prettier-ignore

  /* ---- and somebody very large crosses it, before you are in the air again ---- */
  const door = path.path(3.42),
    e6 = [door.look[0] - door.at[0], door.look[2] - door.at[2]],
    n6 = hypot(...e6),
    d6 = [e6[0] / n6, e6[1] / n6];
  const giant = yard.add('giant', { x: 0, z: 0, size: 1.04, yaw: atan2(-d6[1], d6[0]), more: { ears: 0 }, tint: [1.25, 1.2, 1.2] }); // prettier-ignore
  const HUSH = 2.735; // then they all look away at once, and only two are left
  const others2 = [];
  for (let i = 0; others2.length < (full ? 34 : 22) && i < 200; i++) {
    const when = 2.47 + 0.2 * ((i % 22) / 22) ** 1.1,
      p = path.path(when),
      e = [p.look[0] - p.at[0], p.look[2] - p.at[2]],
      n = hypot(...e),
      far = 9 + dice() * 14,
      side = (i % 2 ? 1 : -1) * (1.5 + dice() * (tall ? 0.16 : 0.42) * far),
      x = p.at[0] + (e[0] / n) * far - (e[1] / n) * side,
      z = p.at[2] + (e[1] / n) * far + (e[0] / n) * side;
    // nobody's eyes float in front of somebody else
    const hides = verge.some((a) =>
      [when, when + 0.07, when + 0.14].some((u) => {
        const { at: q } = path.path(u),
          [ax, az, bx, bz] = [a.home[0] - q[0], a.home[1] - q[2], x - q[0], z - q[2]],
          [la, lb] = [hypot(ax, az), hypot(bx, bz)];
        return Math.abs(ax * bz - az * bx) / (la * lb) < 1.7 / la && lb < la + 2;
      }),
    );
    if (!hides)
      others2.push({ x, z, h: 0.3 + dice() * 0.9, when, seed: dice(), ink: INKS[floor(dice() * 8)] });
  }
  // the small ones that live in the grass right in front of you
  for (const [when, far, side] of [
    [2.5, 4.4, -0.9],
    [2.55, 3.6, 0.8],
    [2.58, 5.2, -0.4],
    [2.62, 4.2, -1.1],
    [2.66, 3.4, 0.5],
    [2.68, 5, 1.2],
  ]) {
    const p = path.path(when + 0.05),
      e = [p.look[0] - p.at[0], p.look[2] - p.at[2]],
      n = hypot(...e);
    others2.push({ x: p.at[0] + (e[0] / n) * far - (e[1] / n) * side, z: p.at[2] + (e[1] / n) * far + (e[0] / n) * side, h: 0.2, when, seed: dice(), ink: GOLD, w: 0.12 }); // prettier-ignore
  }
  // the lamps of the jeep that you sit in
  const beam = { at: [0, 0, 0], to: [0, 0, -1], wide: tall ? 1.12 : 1.7, high: tall ? 1.05 : 0.8, power: 0, ink: [1.3, 0.95, 0.58], air: 0.0022 }; // prettier-ignore
  let closer = 0; // he comes, when nobody can see it
  let yawn = 0,
    roar = 9,
    torch = 0,
    at = null; // where the finger holds the lamp

  // pairs in the grass around the lion, before you are back
  const others = Array.from({ length: 14 }, () => {
    const a = (dice() - 0.5) * (tall ? 0.7 : 1.5),
      r = 7 + dice() * 12,
      p = path.path(3.24);
    const w = atan2(p.look[0] - p.at[0], p.look[2] - p.at[2]) + a;
    return {
      x: p.at[0] + sin(w) * r,
      z: p.at[2] + cos(w) * r,
      h: 0.4 + dice() * 1.3,
      seed: dice(),
      ink: INKS[Math.floor(dice() * 8)],
    };
  });
  // the searchlight on the basket
  const lamp = { at: [0, 26, 50], to: [0, -0.4, -1], wide: 0.56, high: 0.56, power: 0, ink: [1.2, 0.92, 0.6], air: 0.0016, far: 170, weak: 0.00022 }; // prettier-ignore
  let end = 0, // seconds at the last stop
    clicked = false,
    song = 0, // of the crickets
    waves = []; // from a finger, in px: { x, y, t }

  const pair = (cards, x, y, z, w, ink, k, open = 1) =>
    cards.put(FIELD.pair, BURNS, x, y, z, w, w * max(0.06, open), [ink[0] * k, ink[1] * k, ink[2] * k, 1]);
  // the eyes of somebody large, as bright as they look this way
  const shine = (cards, a, eye, k, t) => {
    const q = yard.eyes(a);
    if (!q) return;
    const p = [(q.l[0] + q.r[0]) / 2, (q.l[1] + q.r[1]) / 2, (q.l[2] + q.r[2]) / 2],
      to = [eye.at[0] - p[0], eye.at[2] - p[2]],
      n = hypot(...to),
      faces = clip((q.way[0] * to[0] + q.way[2] * to[1]) / n + 0.35);
    const ink = SHINE[a.name] ?? GREEN,
      b = k * (0.25 + faces),
      lid = lids(a.seed, t);
    // from far away it is one light with two hearts, close by they are two
    if (n < 11) {
      const r = max(0.05, n * 0.012) * 2.2;
      for (const e of [q.l, q.r])
        cards.put(FIELD.eye, BURNS, e[0] + (to[0] / n) * 0.05, e[1], e[2] + (to[1] / n) * 0.05, r, r * max(0.06, lid), [ink[0] * b, ink[1] * b, ink[2] * b, 1]); // prettier-ignore
    } else pair(cards, p[0] + (to[0] / n) * 0.25, p[1], p[2] + (to[1] / n) * 0.25, max(0.026 * n, 2.4 * hypot(q.l[0] - q.r[0], q.l[2] - q.r[2])), ink, b, lid); // prettier-ignore
  };
  // open 1, shut 0: once every few seconds, and never two at once
  const lids = (s, t) => {
    const k = (t * (0.17 + 0.12 * s) + s * 31) % 1;
    return k < 0.035 ? Math.abs(k / 0.0175 - 1) : 1;
  };

  const me = {
    lion,
    bough,
    lamp,
    beam,
    get end() {
      return end;
    },
    point(p, u, x, y, far) {
      at = p;
      torch = 1;
      if (u > BACK) {
        waves.push({ x, y, t: 0 });
        flock.scare(p, far);
      } else if (u > 2.6) {
        roar = 0;
        noise('roar');
      }
    },
    rest() {
      end = 9;
      clicked = true;
    },
    step(dt, u, t, pose) {
      /* ---- the lamps while you drive ---- */
      {
        const d = [0, 1, 2].map((i) => pose.look[i] - pose.at[i]),
          n = hypot(...d) || 1,
          v = d.map((q) => q / n),
          cut = 1 - ease((roar - 0.22) / 0.07) + ease((roar - 1.6) / 0.7);
        beam.power = ease((u - 2.33) / 0.05) * (1 - ease((u - 3.57) / 0.025)) * cut;
        beam.at = [
          pose.at[0] - v[2] * 1.15 - v[0] * 0.4,
          pose.at[1] - 0.42,
          pose.at[2] + v[0] * 1.15 - v[2] * 0.4,
        ];
        beam.to = [v[0] + v[2] * 0.12, v[1] * 0.5 + 0.02, v[2] - v[0] * 0.12];
      }
      for (const a of verge) {
        a.on = u > 2.42 && u < 2.9 && (a.gone ?? 0) < 2.6;
        const up = u > a.when - 0.035;
        a.more.down = soft(a.more.down, up ? 0 : 1, dt, 5);
        a.look = up && u < HUSH ? pose.at : null;
        a.up2 = up && u < HUSH ? 1 : 0;
        // whoever is near runs, and the rest thinks about it
        if (u < 2.6)
          Object.assign(a, { x: a.home[0], z: a.home[1], yaw: a.home[2], gone: 0, want: 0, speed: 1 });
        if (u > HUSH - 0.015) {
          a.gone += dt;
          a.want = 1;
          a.speed = a.name === 'giraffe' ? 2.4 : 5.4;
          a.more.run = soft(a.more.run ?? 0, 1, dt, 6);
          a.yaw += turnTo(a.yaw, a.out) * min(1, dt * 7);
        } else a.more.run = 0;
      }
      bough.on = leopard.on = u > 2.36 && u < 2.72;
      leopard.look = pose.at;
      giant.on = u > 3.16 && u < BACK;
      if (giant.on) {
        const k = (u - 3.4) / 0.2,
          side = 6.4 * k - 2.0, // his eye is where you look when k is 0
          far = tall ? 2.9 : 3.6,
          x = door.at[0] + d6[0] * far - d6[1] * side,
          z = door.at[2] + d6[1] * far + d6[0] * side,
          moved = hypot(x - giant.x, z - giant.z);
        Object.assign(giant, { x, z, go: 0.8, look: null });
        giant.t += min(0.06, moved / 4);
        giant.more.ears = 0.35 + 0.35 * sin(t * 1.3);
      }
      /* ---- he comes when you come ---- */
      lion.on = u > 2.5 && u < 3.38;
      for (const p of pride) p.on = lion.on;
      if (lion.on) {
        const k = ease((u - 2.6) / 0.36),
          back = ease((u - 3.08) / 0.24);
        // in the second without lamps he has come nearer
        closer = soft(closer, roar > 0.35 && roar < 7 ? 0.85 : 0, dt, roar < 2 ? 6 : 0.7);
        // and towards the middle, so that his face stays in a narrow window
        const mid = tall ? closer * 0.52 : 0,
          x = away[0] + (near[0] - away[0]) * k + f[0] * (back * 9 - closer) + f[1] * mid,
          z = away[1] + (near[1] - away[1]) * k + f[1] * (back * 9 - closer) - f[0] * mid;
        const moved = hypot(x - lion.x, z - lion.z);
        lion.x = x;
        lion.z = z;
        lion.yaw = atan2(c[0] - x, c[2] - z) + (tall ? 0.42 : 0.5) * ease((k - 0.7) / 0.3) - back * 1.2;
        lion.t += min(0.05, moved / 1.7);
        lion.go = soft(lion.go, moved > 0.002 ? min(1, (moved / dt) * 0.8) : 0, dt, 5);
        lion.want = 0;
        lion.look = [c[0], c[1], c[2]];
        yawn = k > 0.97 && back < 0.05 ? yawn + dt : 0;
        roar += dt;
        const y = (yawn - 2.2) % 15,
          gape = ease(y / 0.9) * (1 - ease((y - 2.2) / 0.7)),
          loud = ease(roar / 0.25) * (1 - ease((roar - 1.3) / 0.5));
        lion.more.open = max(y > 0 ? gape * 0.95 : 0, loud * 0.72);
        lion.more.back = 0;
        lion.more.lift = max(gape, loud);
      }
      torch = max(0, torch - dt / 3.4);
      song -= dt;
      if (u > 3.1 && u < 3.93 && song < 0) {
        song = 5.5;
        noise('crickets');
      }

      /* ---- the lamps ---- */
      if (u < 3.86) {
        end = 0;
        clicked = false;
      } else if (u > 3.93 || end > 0) end += dt;
      const e = end - LAMPS_ON;
      lamp.power =
        u < BACK || e < 0 ? 0 : 1.25 * (e < 0.09 ? 0.8 : e < 0.24 ? 0.12 : min(1, 0.55 + (e - 0.24) * 1.4));
      if (u >= BACK && e >= 0 && !clicked) {
        clicked = true;
        noise('lamps');
      }
      if (u >= BACK) {
        // it reads the name line by line, follows a finger, and then it wanders over them
        const { lines } = flock,
          line = lines[min(lines.length - 1, max(0, floor(e / LINE)))],
          time = t * 0.42;
        let goal = null;
        if (at && torch > 0) goal = [at[0], at[2]];
        else if (line && e < LINE * lines.length) {
          const k = clip((e - floor(max(0, e) / LINE) * LINE) / (LINE - 0.25));
          goal = [mix(line[0][0], line[1][0], k), mix(line[0][1], line[1][1], k)];
        } else if (line) {
          const k = 0.5 + 0.5 * sin(time),
            q = 0.5 + 0.5 * sin(time * 0.73 + 1),
            l = (row, side) => lines[row][side],
            z = lines.length - 1;
          goal = [0, 1].map((i) => mix(mix(l(0, 0)[i], l(0, 1)[i], k), mix(l(z, 0)[i], l(z, 1)[i], k), q));
        }
        if (goal) {
          const w = [goal[0] - lamp.at[0], -lamp.at[1], goal[1] - lamp.at[2]],
            n = hypot(...w),
            quick = e < LINE * lines.length ? 14 : 3;
          for (let i = 0; i < 3; i++)
            lamp.to[i] = e < 0.05 ? w[i] / n : soft(lamp.to[i], w[i] / n, dt, quick);
        }
      }
      for (const w of waves) w.t += dt;
      waves = waves.filter((w) => w.t < 2.4);
    },
    torch: (eye) => (torch > 0 && at ? { to: [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]], power: ease(torch * 3) * 1.3 } : null), // prettier-ignore

    draw(st, u, t, eye) {
      const { cards } = st;
      /* ---- before the lamps ---- */
      if (lion.on && lion.kind.mesh) {
        const lit = clip((u - 2.52) / 0.1) * (1 - ease((u - 3.18) / 0.1));
        for (const a of [lion, ...pride]) {
          if (a !== lion && u < 2.86) continue;
          const e = yard.eyes(a);
          if (!e) continue;
          const to = [eye.at[0] - e.l[0], eye.at[1] - e.l[1], eye.at[2] - e.l[2]],
            n = hypot(...to),
            faces = clip((e.way[0] * to[0] + e.way[1] * to[1] + e.way[2] * to[2]) / n / 0.75),
            moonlit = 1 - 0.72 * ease((u - 2.84) / 0.14),
            k = lit * faces ** 3 * (a === lion ? moonlit + torch : 0.35 + torch) * lids(a.seed, t);
          if (k < 0.02) continue;
          const r = max(0.042, n * 0.011);
          for (const p of [e.l, e.r])
            cards.put(FIELD.eye, BURNS, p[0] + (to[0] / n) * 0.03, p[1], p[2] + (to[2] / n) * 0.03, r * 2.4, r * 2.4, [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k, 1]); // prettier-ignore
        }
      }
      if (leopard.on && leopard.seen & 1) shine(cards, leopard, eye, 0.25 + beam.power * 1.1, t);
      if (u > 2.42 && u < 2.9) {
        const hush = 1 - ease((u - HUSH) / 0.012);
        for (const o of others2) {
          const k = beam.power * 0.9 * ease((u - o.when) / 0.012) * hush;
          if (k > 0.02) pair(cards, o.x, land.height(o.x, o.z) + o.h, o.z, o.w ?? 0.34, o.ink, k, min(lids(o.seed, t), clip((u - o.when) / 0.01))); // prettier-ignore
        }
        for (const a of verge) if (a.up2 && a.seen & 1) shine(cards, a, eye, beam.power * hush * 1.1, t);
      }
      const count = u < 3.12 ? 0 : u < 3.2 ? 1 : u < 3.26 ? 2 : u < 3.32 ? 9 : 14;
      if (u < BACK - 0.02)
        others.slice(0, count).forEach((o, i) => {
          const k =
            0.55 *
            ease((u - [3.12, 3.2, 3.26, 3.32][i < 1 ? 0 : i < 2 ? 1 : i < 9 ? 2 : 3]) / 0.03) *
            (1 - ease((u - 3.37) / 0.03));
          pair(cards, o.x, land.height(o.x, o.z) + o.h, o.z, 0.42, o.ink, k, lids(o.seed, t));
        });
      if (u < BACK) return;

      /* ---- the herd again, and what the light finds of it ---- */
      const power = lamp.power,
        e = end - LAMPS_ON;
      const sweep = end > 5 ? (end % 14) - 6 : -1; // a blink that goes through the name from left to right
      for (const a of flock.eyes()) {
        let k = 0,
          open = lids(a.seed, t),
          size = 1;
        if (power <= 0.02) {
          // the moon alone finds a few
          k = a.seed < 0.07 ? 0.35 * ease((u - 3.66) / 0.05) : 0;
        } else {
          // whoever looks away is dark, and whoever runs away as well
          const elsewhere = a.away || sin(t * (0.21 + 0.2 * a.seed) + a.seed * 50) > 0.975 ? 0 : 1,
            found = e - LINE * (a.line + 0.03 + 0.8 * (a.px / flock.W)) - 0.12 * a.seed,
            // right in the light they are brightest
            q = hypot(a.ex - lamp.at[0], a.ey - lamp.at[1], a.ez - lamp.at[2]),
            c = ((a.ex - lamp.at[0]) * lamp.to[0] + (a.ey - lamp.at[1]) * lamp.to[1] + (a.ez - lamp.at[2]) * lamp.to[2]) / q; // prettier-ignore
          a.lit = soft(a.lit ?? 0, elsewhere * (found > 0 ? 1 : 0), 0.03, elsewhere ? 9 : 20);
          k = a.lit * (1.0 + 0.7 * ease((c - 0.965) / 0.03));
          if (sweep >= 0 && sweep < 2.4) {
            const q = sweep / 2.1 - a.px / flock.W - 0.06;
            open *= q > 0 && q < 0.09 ? 0.05 : 1;
          }
          for (const w of waves) {
            const q = (hypot(a.px - w.x, a.py - w.y) - w.t * 260) / 26,
              hit = Math.exp(-q * q * 0.5) * (1 - w.t / 2.4) * a.lit;
            k += hit * 0.7;
            size += hit * 0.5;
          }
        }
        if (k > 0.02)
          pair(cards, a.ex, a.ey, a.ez, a.wide * size, INKS[floor(a.seed * 97) % 8], k * 2.1, open);
      }
    },
  };
  return me;
}
