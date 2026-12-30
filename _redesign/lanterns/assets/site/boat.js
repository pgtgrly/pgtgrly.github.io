/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the boat. In the beginning it lies on the lake and Botch lets the lanterns go, one after another. Then they tie
// the rest to the boat, and it flies: through the clouds, over them, and down again when the flames go out. What a visitor
// lets go is red, finds its way to the boat and hangs on to it, and still burns in the morning.
import { clip, ease, mix, sin, cos } from './paintbox.js';
import { through } from './path.js';
import { crew, strings } from './crew.js';

// in the picture of the eye, once it flies: [u, across, across in a wide window, up, metres away, which way the bow points]
const WAY = [
  [0.1, 0, 0.1, -0.52, 11, 0.35],
  [0.3, 0.02, 0.2, -0.3, 11, 0.2],
  [0.46, 0.05, 0.34, -0.06, 12.5, -0.1],
  [0.7, 0.3, 0.42, 0.3, 15, -0.35],
  [1, 0.5, 0.46, -0.12, 13, 0.3],
  [1.3, 0.1, 0.2, -0.28, 12.5, 0.5],
  [1.62, -0.06, -0.1, -0.2, 13.5, 0.25],
  [2, -0.4, -0.46, -0.1, 13, -0.2],
  [2.36, -0.1, -0.2, -0.34, 13, -0.35],
  [2.62, 0.04, 0.1, -0.3, 13, -0.15],
  [3, 0.45, 0.45, -0.06, 14, 0.3],
  [3.3, 0.05, 0.25, -0.1, 14, 0.45],
  [3.6, -0.08, 0, 0.16, 16, 0.3],
  [4, -0.4, -0.62, 0.4, 23, 0.35],
];
const LIFTS = 9,
  ROUND = 6.4, // seconds from one lantern of Botch's to the next
  FLY = 30, // so long each of them is seen
  MINE = 7;
// where the lanterns stand over the boat, in metres
const seat = (i) => {
  const a = i * 2.4 + 0.6,
    r = 0.62 * Math.sqrt(i + 0.6);
  return [r * cos(a) * 1.25, 3.0 + 0.36 * i - 0.1 * r, r * sin(a) * 0.9];
};
// out: how long after the flames of the others the ones on the boat go out
const outAt = (i) => 2.62 + i * 0.045;

export function boat() {
  const mine = [];
  const b = {
    x: 0,
    y: 0,
    z: 57,
    yaw: 0.35,
    pitch: 0,
    roll: 0,
    stack: 1,
    botch: { x: -0.32, z: -0.02, yaw: 0.1, up: 0, wave: 0, row: 0, look: 0, nod: 0 },
    fetch: { x: 0.92, z: 0, yaw: 0.25, look: 0, high: 0, joy: 0, hop: 0 },
  };
  let home = [0, 0, 57],
    joy = 0,
    look = 0,
    lifts = [],
    lamp = [0, 0, 0, 0];
  return {
    at: b,
    get lamp() {
      return lamp;
    },
    get mine() {
      return mine;
    },
    lies(p) {
      if (p) home = [p[0], 0, p[2]];
    },
    // somebody lets one more go, from this place
    release(from, t, side) {
      mine.push({ from, t, i: mine.length ? mine.at(-1).i + 1 : 0 });
      if (mine.length > MINE) mine.shift();
      joy = 1.6;
      look = side;
    },
    step(dt) {
      joy = Math.max(0, joy - dt);
      look *= Math.exp(-dt * 0.35);
    },
    /* where everything of it is now. `put` takes a lantern: place, size, light, how it leans, and which one it is */
    set({ u, eye, t, put, calm, lit }) {
      const wide = clip((eye.across / eye.high - 0.75) / 0.7),
        air = ease(u / 0.2),
        at = (n) => through(WAY, u, (w) => w[n]);
      const p = eye.place(mix(at(1), at(2), wide), at(3), at(4));
      const sway = air * (1 - 0.4 * lit);
      b.x = mix(home[0], p[0], air);
      b.y = mix(0.02 + 0.025 * sin(t * 1.1), p[1] + 0.14 * sin(t * 0.6), air ** 1.4);
      b.z = mix(home[2], p[2], air);
      b.yaw = mix(0.35, at(5), air) + 0.05 * sin(t * 0.33);
      b.pitch = 0.02 * sin(t * 0.9) + sway * 0.07 * sin(t * 0.52);
      b.roll = 0.025 * sin(t * 0.7 + 1) + sway * 0.05 * sin(t * 0.61 + 2);
      b.stack = 1 - ease((u - 0.02) / 0.14);

      /* Botch lets one go after another, as long as they lie on the water */
      const c = (calm ? 3.2 : Math.max(0, t - 0.0)) / ROUND,
        now = c % 1,
        busy = 1 - ease((u - 0.02) / 0.06);
      const m = b.botch,
        f = b.fetch;
      m.up = busy * ease(now / 0.28) * (1 - ease((now - 0.62) / 0.14));
      m.nod = mix(0.25 * ease((now - 0.3) / 0.2), 0.35, air * (1 - lit));
      m.row = u > 2.15 && u < 2.95 ? 1 : 0;
      const greet = Math.max(
        ease((u - 1.36) / 0.1) * (1 - ease((u - 1.8) / 0.1)),
        ease((u - 3.75) / 0.12),
        ease((u - 0.3) / 0.08) * (1 - ease((u - 0.8) / 0.1)),
      );
      m.wave = m.row ? 0 : greet;
      m.look = 0.35 * sin(t * 0.4) * air;
      m.yaw = mix(0.1, -b.yaw * 0.8, air);
      const glad = clip(joy) + busy * ease((now - 0.56) / 0.08) * (1 - ease((now - 0.86) / 0.1));
      f.joy = Math.max(clip(glad), 0.35 * greet);
      f.hop = 0.16 * Math.abs(sin(t * 9)) * clip(joy);
      f.look = Math.max(-0.8, Math.min(0.8, look)) - 1.05 - b.yaw * 0.8 + 0.3 * sin(t * 0.5);
      f.high = 0.25 + 0.5 * f.joy * busy;

      const c0 = Math.cos(b.yaw),
        s0 = Math.sin(b.yaw);
      const over = ([x, y, z]) => [b.x + x * c0 + z * s0 - b.roll * y, b.y + y, b.z - x * s0 + z * c0];
      const hands = [b.x + (m.x * c0 + 0.3 * s0), b.y + 0.98 + 0.42 * m.up, b.z + (-m.x * s0 + 0.3 * c0)];
      if (busy > 0.01) {
        const open = ease((now - 0.02) / 0.16) * (1 - ease((now - 0.6) / 0.01));
        if (open > 0.02)
          put(
            ...hands,
            0.98 * open * busy,
            1.05 * ease((now + (c < 1 ? 0.2 : 0)) / 0.2),
            0.02 * sin(t),
            0,
            0.31,
          );
        for (let k = Math.floor(c); k >= 0 && k > c - FLY / ROUND - 1; k--) {
          const a = (c - k - 0.61) * ROUND;
          if (a <= 0 || a > FLY) continue;
          const y = a < 4 ? 0.17 * a * a : 1.36 * a - 2.72,
            s = k * 2.4;
          put(
            hands[0] + (k % 2 ? 1 : -1) * 0.07 * a * a + 0.1 * sin(t + s),
            hands[1] + y,
            // away over the lake, to the others: so it is small before it could cover the name
            hands[2] - 0.45 * a * a,
            0.98 * (1 - ease((a - FLY + 5) / 5)) * busy,
            1.05,
            0.08 * sin(t * 0.8 + s),
            0.05,
            (0.31 + k * 0.137) % 1,
          );
        }
      }
      /* those that carry it */
      lifts = [];
      for (let i = 0; i < LIFTS; i++) {
        const k = ease((u - 0.025 - i * 0.012) / 0.07);
        if (k < 0.01) continue;
        const s = seat(i),
          q = over([mix(m.x, s[0], k), mix(1.2, s[1], k) + 0.08 * sin(t * 0.8 + i * 2), mix(0.3, s[2], k)]);
        q[0] += 0.12 * sin(t * 0.5 + i);
        const burn = Math.max(1 - ease((u - outAt(i)) / 0.06), lit);
        put(
          ...q,
          (1.2 + 0.18 * sin(i * 3)) * k,
          burn,
          0.07 * sin(t * 0.6 + i * 1.7),
          0.06 * cos(t * 0.5 + i),
          0.1 + i * 0.091,
        );
        lifts.push([...q, k, s]);
      }
      /* those of the visitor */
      for (const l of mine) {
        const a = t - l.t,
          k = ease((a - 1.6) / 4.6) * ease((u - 0.02) / 0.2),
          i = l.i % MINE,
          s = [((i % 3) - 1) * 1.5 + 0.3, 5.9 + 0.55 * (i % 4), 0.7 - 0.5 * (i % 2)];
        const q = over(s),
          y = a < 3 ? 0.22 * a * a : 1.98 + 1.32 * (a - 3),
          // out to the side, so that it doesn't hide the name
          aside = (l.from[0] < 0 ? -1 : 1) * 0.07 * Math.min(a, 12) ** 2,
          free = [l.from[0] + aside, l.from[1] + Math.min(y, 26), l.from[2] - 0.2 * Math.min(a, 12) ** 2];
        const w = free.map((v, n) => mix(v, q[n], k));
        w[0] += 0.12 * sin(t * 0.55 + i * 2);
        put(
          ...w,
          1.15 * ease(a / 0.35),
          1.15 * ease((a - 0.12) / 0.25),
          0.07 * sin(t * 0.7 + i),
          0.05 * cos(t * 0.6 + i),
          2 + i * 0.13,
        );
        if (k > 0.9) lifts.push([...w, k, s]);
      }
      const glow = Math.max(
        busy * ease((now + (c < 1 ? 0.1 : 0)) / 0.14) * (1 - ease((now - 0.62) / 0.2)) * 2.4,
        air * (1 - ease((u - 2.65) / 0.3)) * 5.5,
        lit * 5.5,
        mine.length && air ? 2.2 : 0,
      );
      const above = mix(hands[1] + 0.25, b.y + 3.1, air);
      lamp = [mix(hands[0], b.x, air), above, mix(hands[2] + 0.1, b.z + 0.5, air), glow + 0.25];
    },
    draw(d, t) {
      const c = crew(d, b, t);
      strings(d, c.boat, lifts);
    },
  };
}
