/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After dark. First two eyes that turn out to have a lion round them. Then one pair, two, nine, forty. Then the lamps: eyes
// don't glow, they send your own light back, so whoever looks at you shines. Everybody small has gone up on the letters to
// sleep, out of the reach of the lion, and that is how the name comes to be written in eyes.
import { FIELD, BURNS, FLIES } from './cards.js';
import { seats } from './mounds.js';
import { sin, cos, atan2, max, min, hypot, ease, clip, random, PI } from './paintbox.js';
import { soft } from './yard.js';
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
  lion: GOLD,
  elephant: ROSE,
  croc: ROSE,
};
const LAMPS_ON = 0.95; // seconds at the last stop

export function night({ yard, land, name, tall, full, noise, path, river }) {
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
  const lion = yard.add('lion', { x: away[0], z: away[1], more: { open: 0 } });
  const pride = [
    [tall ? 2.6 : -3.4, 8.6],
    [tall ? -2.6 : 0.6, 10.5],
  ].map(([side, far], i) => {
    const [x, z] = place(far, side);
    return yard.add('lioness', { x, z, yaw: atan2(c[0] - x, c[2] - z) + (i ? 0.9 : -0.8), size: 0.94 });
  });
  let yawn = 0,
    roar = 9,
    torch = 0,
    at = null; // where the finger holds the lamp

  /* ---- the small ones on the letters ---- */
  const small = [];
  const gap = full ? 0.46 : 0.5;
  for (const [i, l] of name.entries())
    for (const [x, y, z] of seats(l, gap))
      small.push({
        x: x + (dice() - 0.5) * 0.12,
        y: y + (dice() - 0.5) * 0.1,
        z: z + 0.1,
        i,
        owl: dice() < 0.3,
        ink: INKS[Math.floor(dice() * INKS.length)],
        size: 0.92 + 0.22 * dice(),
        seed: dice(),
        seen: 0,
      });
  const early = [...small].sort((a, b) => a.seed - b.seed).slice(0, 34);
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
  const lamp = { at: [0, 3, 25], to: [0, 0.06, -1], wide: tall ? 1.2 : 1.75, high: 0.62, power: 0, ink: [1.25, 0.86, 0.46], air: 0.005 }; // prettier-ignore
  const spot = tall ? { x: 0.95, z: 27.1, yaw: PI - 0.1 } : { x: 4.4, z: 22.5, yaw: PI + 0.2 };
  let end = 0, // seconds at the last stop
    clicked = false,
    song = 0, // of the crickets
    waves = [], // from a finger: { x, y, z, t }
    front = [];

  const pair = (cards, x, y, z, w, ink, k, open = 1) =>
    cards.put(FIELD.pair, BURNS, x, y, z, w, w * max(0.06, open), [ink[0] * k, ink[1] * k, ink[2] * k, 1]);
  // open 1, shut 0: once every few seconds, and never two at once
  const lids = (s, t) => {
    const k = (t * (0.17 + 0.12 * s) + s * 31) % 1;
    return k < 0.035 ? Math.abs(k / 0.0175 - 1) : 1;
  };

  const me = {
    lion,
    lamp,
    get end() {
      return end;
    },
    // those who were called by day stand in front
    gather(called) {
      front = called;
      called.forEach((a, i) => {
        if (a.night) return;
        const n = tall ? 4 : 8,
          k = ((i % n) + 0.5) / n - 0.5,
          big = a.name === 'giraffe' || a.name === 'elephant';
        a.night = true;
        a.does = null;
        a.up = null;
        a.lean = 0;
        a.want = 0;
        a.more = {};
        a.x = tall ? k * 13 - 1.4 + (i >= 4 ? 1.4 : 0) : -30 + k * 34;
        a.z = (big ? 11.5 : 15.5) - (i >= 4 ? 2.4 : 0) + (tall ? 0 : 4);
        a.yaw = atan2(path.path(4).at[0] - a.x, path.path(4).at[2] - a.z) + (i % 2 ? 0.5 : -0.5);
      });
    },
    point(p, u) {
      at = p;
      torch = 1;
      if (u > 3.6) waves.push({ x: p[0], y: p[1], z: p[2], t: 0 });
      else if (u > 2.6) {
        roar = 0;
        noise('roar');
      }
    },
    rest() {
      end = 9;
      clicked = true;
    },
    step(dt, u, t) {
      /* ---- he comes when you come ---- */
      lion.on = u > 2.5 && u < 3.38;
      for (const p of pride) p.on = lion.on;
      if (lion.on) {
        const k = ease((u - 2.6) / 0.36),
          back = ease((u - 3.08) / 0.24);
        const x = away[0] + (near[0] - away[0]) * k + f[0] * back * 9,
          z = away[1] + (near[1] - away[1]) * k + f[1] * back * 9;
        const moved = hypot(x - lion.x, z - lion.z);
        lion.x = x;
        lion.z = z;
        lion.yaw = atan2(c[0] - x, c[2] - z) + (tall ? 0.42 : 0.5) * ease((k - 0.7) / 0.3) - back * 1.2;
        lion.t += min(0.05, moved / 1.7);
        lion.go = soft(lion.go, moved > 0.002 ? min(1, (moved / dt) * 0.8) : 0, dt, 5);
        lion.want = 0;
        lion.look = at && torch > 0.1 ? at : [c[0], c[1], c[2]];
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
      const there = u > 3.93;
      if (u < 3.8) {
        end = 0;
        clicked = false;
      } else if (there || end > 0) end += dt;
      const { jeep, crew } = river;
      if (u >= BACK) {
        Object.assign(jeep, {
          ...spot,
          y: land.height(spot.x, spot.z),
          on: true,
          nod: -0.03,
          steer: 0,
          rock: 0,
          speed: 0,
          roll: 0,
        });
        const e = end - LAMPS_ON;
        lamp.power = e < 0 ? 0 : e < 0.09 ? 0.8 : e < 0.24 ? 0.12 : min(1, 0.55 + (e - 0.24) * 1.4);
        if (e >= 0 && !clicked) {
          clicked = true;
          noise('lamps');
        }
        jeep.lamps = lamp.power * 1.2;
        lamp.at = [jeep.x - 0.7, jeep.y + 2.7, jeep.z - 1.4];
        const aim = at && torch > 0 ? at : null;
        const goal = aim ? [aim[0], aim[1], aim[2]] : [tall ? 0 : -1, tall ? 6 : 4.4, 0];
        const w = [goal[0] - lamp.at[0], goal[1] - lamp.at[1], goal[2] - lamp.at[2]],
          n = hypot(...w);
        for (let i = 0; i < 3; i++) lamp.to[i] = soft(lamp.to[i], (w[i] / n) * (aim ? 0.35 : 1) + (aim ? [0, 0.06, -1][i] * 0.65 : 0), dt, 2.6); // prettier-ignore
        // he reaches for the switch, and afterwards both turn round to you
        const you = [path.path(4).at[0], path.path(4).at[1], path.path(4).at[2]];
        crew.botch.fore =
          end < LAMPS_ON ? 1.1 + 0.9 * ease(end / 0.6) : 1.1 + 0.9 * (1 - ease((end - LAMPS_ON) / 0.4));
        crew.botch.look = end > 2.6 && end % 13 > 2.6 && end % 13 < 7 ? you : null;
        crew.fetch.look = end > 1.9 ? you : null;
        crew.fetch.ear = soft(crew.fetch.ear, end > 1.6 ? 1 : 0, dt, 6);
        crew.fetch.wag = end > 2 ? 1 : 0;
        // his are the last to blink
        const turn = end % 14;
        crew.fetch.blink = end > 5 && turn > 8.35 && turn < 8.55 ? 1 : 0;
      } else {
        lamp.power = 0;
        jeep.lamps = u > 1.7 ? 0.25 * ease((u - 2.0) / 0.3) : 0;
        Object.assign(crew.botch, { look: null, fore: 1.1 });
        Object.assign(crew.fetch, { look: null, ear: 0, wag: u > 1.9 ? 0.5 : 0 });
      }
      for (const w of waves) w.t += dt;
      waves = waves.filter((w) => w.t < 2.4);
    },
    torch: (eye) => (torch > 0 && at ? { to: [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]], power: ease(torch * 3) * 1.3 } : null), // prettier-ignore

    draw(st, u, t, eye, dark) {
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

      /* ---- and with them ---- */
      const power = lamp.power,
        e = end - LAMPS_ON;
      if (power <= 0.02) {
        const n = u < 3.56 ? 2 : u < 3.66 ? 9 : 34,
          k = 0.4 * ease((u - 3.46) / 0.05);
        early
          .slice(0, n)
          .forEach((s) =>
            pair(cards, s.x, s.y + 0.1, s.z, 0.5, s.ink, k * (0.6 + 0.4 * s.seed), lids(s.seed, t)),
          );
      }
      const sweep = end > 5 ? (end % 14) - 6 : -1; // a blink that goes through the name from left to right
      const [x0, x1] = [name[0].x, name.at(-1).x];
      for (const s of small) {
        let k = 0,
          open = lids(s.seed, t),
          size = 1;
        if (power > 0.02) {
          // whoever looks away is dark
          const away2 = sin(t * (0.21 + 0.2 * s.seed) + s.seed * 50) > 0.955 ? 0.08 : 1,
            wait = clip((e - 0.1 - 0.5 * s.seed) * 4);
          k = power * away2 * wait;
          if (sweep >= 0 && sweep < 2.4) {
            const q = sweep / 2.1 - (s.x - x0) / (x1 - x0 || 1) - 0.06;
            open *= q > 0 && q < 0.09 ? 0.05 : 1;
          }
          for (const w of waves) {
            const q = hypot(s.x - w.x, s.y - w.y) - w.t * 13;
            const hit = Math.exp(-q * q * 0.5) * (1 - w.t / 2.4);
            k = max(k, power * (away2 + hit));
            size += hit * 0.55;
            if (hit > 0.3) s.ink2 = INKS[Math.floor((s.seed * 97 + w.x) % 8 + 8) % 8]; // prettier-ignore
          }
        }
        if (power > 0.02) {
          cards.put(s.owl ? FIELD.owl : FIELD.fluff, FLIES, s.x, s.y, s.z, 0.6 * s.size, 0.62 * s.size, dark ? [0.02, 0.02, 0.03, 1] : s.owl ? [0.5, 0.36, 0.24, 1] : [0.62, 0.44, 0.3, 1], { turn: 0.12 * sin(t * 0.4 + s.seed * 30), seed: s.seed < 0.5 ? -1 : 1 }); // prettier-ignore
          if (k > 0.02)
            pair(cards, s.x, s.y + 0.085 * s.size, s.z + 0.12, 0.56 * s.size * size, s.ink, k * 1.9, open);
        }
      }
      // the large ones, and those you called
      for (const a of front) {
        const q = a.on && yard.eyes(a);
        if (!q || power <= 0.02) continue;
        const p = [(q.l[0] + q.r[0]) / 2, (q.l[1] + q.r[1]) / 2, (q.l[2] + q.r[2]) / 2],
          to = [eye.at[0] - p[0], eye.at[2] - p[2]],
          n = hypot(...to),
          faces = clip((q.way[0] * to[0] + q.way[2] * to[1]) / n + 0.35),
          k = power * clip((e - 0.5) * 3) * (0.25 + faces) * 1.5;
        pair(cards, p[0] + (to[0] / n) * 0.25, p[1], p[2] + (to[1] / n) * 0.25, max(0.5, 2.6 * hypot(q.l[0] - q.r[0], q.l[2] - q.r[2])), SHINE[a.name] ?? GREEN, k, lids(a.seed, t)); // prettier-ignore
      }
    },
  };
  return me;
}
