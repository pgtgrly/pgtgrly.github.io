/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs, flies or falls between the animals: dust, splashes, moths, and the birds that leave when something large goes by.
import { FIELD, AIRY, BURNS, FLIES } from './cards.js';
import { random, sin, cos, max, min, ease, TAU, hypot } from './paintbox.js';

const RED = [0.62, 0.3, 0.16],
  WHITE = [0.95, 0.85, 0.72];

export function air(most) {
  const bits = [],
    birds = [],
    dice = random(707);
  let time = 0;
  const me = {
    get birds() {
      return birds;
    },
    bit(o) {
      if (bits.length >= most) bits.shift();
      bits.push({ vx: 0, vy: 0, vz: 0, age: 0, life: 2, size: 0.5, grow: 0.5, ink: RED, alpha: 0.4, fall: 0, field: FIELD.dust, kind: AIRY, turn: dice() * 6, spin: (dice() - 0.5) * 0.6, own: 0, ...o }); // prettier-ignore
    },
    // dust that something heavy kicks up
    puff(x, y, z, { n = 5, wide = 0.5, size = 0.6, ink = RED, alpha = 0.35, up = 0.5, life = 2.4 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = dice() * TAU;
        me.bit({ x: x + cos(a) * wide * dice(), y: y + 0.1 + dice() * size * 0.4, z: z + sin(a) * wide * dice(), vx: cos(a) * wide * 0.5, vy: up * (0.3 + dice() * 0.7), vz: sin(a) * wide * 0.5, size: size * (0.7 + dice() * 0.6), grow: size * 0.6, ink, alpha: alpha * (0.6 + 0.4 * dice()), life: life * (0.7 + 0.6 * dice()) }); // prettier-ignore
      }
    },
    splash(x, y, z, { n = 14, power = 1, dir = null } = {}) {
      for (let i = 0; i < n; i++) {
        const a = dice() * TAU,
          v = power * (0.4 + dice());
        me.bit({ x, y, z, vx: (dir ? dir[0] * v : 0) + cos(a) * v * 0.6, vy: v * (1.4 + dice() * 1.4), vz: (dir ? dir[1] * v : 0) + sin(a) * v * 0.6, fall: 7, size: 0.05 + 0.07 * dice() * power, grow: 0, ink: WHITE, alpha: 0.85, life: 0.5 + 0.5 * dice(), field: FIELD.drop, kind: FLIES, spin: 0, turn: 0 }); // prettier-ignore
      }
      me.puff(x, y, z, {
        n: 3,
        wide: 0.4 * power,
        size: 0.5 * power,
        ink: WHITE,
        alpha: 0.28,
        up: 0.7,
        life: 0.9,
      });
    },
    // birds that go up from a place: `far` how wide the flock is
    flock(
      x,
      y,
      z,
      { n = 12, far = 3, size = 0.8, to = [0.6, 0.5, -0.5], ink = [0.16, 0.08, 0.1, 1], late = 0.6 } = {},
    ) {
      for (let i = 0; i < n; i++)
        birds.push({ x: x + (dice() - 0.5) * far * 2, y: y + (dice() - 0.3) * far * 0.3, z: z + (dice() - 0.5) * far, v: [to[0] + (dice() - 0.5) * 0.5, to[1] + (dice() - 0.2) * 0.4, to[2] + (dice() - 0.5) * 0.4], speed: 4 + dice() * 2.5, size: size * (0.75 + 0.5 * dice()), wait: dice() * late, seed: dice() * 9, ink, age: 0 }); // prettier-ignore
      if (birds.length > 70) birds.splice(0, birds.length - 70);
    },
    step(dt) {
      time += dt;
      for (let i = bits.length; i--;) {
        const b = bits[i];
        b.age += dt;
        if (b.age > b.life) {
          bits.splice(i, 1);
          continue;
        }
        b.vy -= b.fall * dt;
        const drag = b.fall ? 1 : Math.exp(-dt * 1.6);
        b.vx *= drag;
        b.vz *= drag;
        b.vy *= b.fall ? 1 : Math.exp(-dt * 1.1);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.size += b.grow * dt;
        b.turn += b.spin * dt;
      }
      for (let i = birds.length; i--;) {
        const b = birds[i];
        b.age += dt;
        if (b.age < b.wait) continue;
        const go = min(1, (b.age - b.wait) * 1.6) * b.speed * dt;
        b.x += (b.v[0] + 0.12 * sin(time * 0.9 + b.seed)) * go;
        b.y += b.v[1] * go * (b.age < 3 ? 1 : 0.35);
        b.z += b.v[2] * go;
        if (b.age > 26) birds.splice(i, 1);
      }
    },
    draw(cards) {
      for (const b of bits) {
        const k = b.age / b.life,
          a = b.alpha * (b.fall ? 1 - k * k : ease(min(1, k * 6)) * (1 - ease((k - 0.25) / 0.75)));
        if (b.kind === FLIES) {
          const v = hypot(b.vx, b.vy, b.vz);
          cards.put(b.field, FLIES, b.x, b.y, b.z, b.size * 0.8, b.size * (1 + v * 0.35), [...b.ink, a], { turn: 0, own: 0.05 }); // prettier-ignore
        } else cards.put(b.field, b.kind, b.x, b.y, b.z, b.size * 2, b.size * 2, [...b.ink, a], { turn: b.turn, own: b.own }); // prettier-ignore
      }
      for (const b of birds) {
        if (b.age < b.wait) continue;
        const beat = sin(time * (9 + (b.seed % 2)) + b.seed * 5),
          high = b.size * (0.25 + 0.75 * Math.abs(beat));
        cards.put(beat > 0 ? FIELD.up : FIELD.down, FLIES, b.x, b.y, b.z, b.size, high, b.ink, { seed: b.v[0] < 0 ? -1 : 1, turn: 0.12 * sin(b.seed + time) }); // prettier-ignore
      }
    },
    // moths and dust in the light of the lamps
    moths(cards, lamp, n, t) {
      for (let i = 0; i < n; i++) {
        const k = (i * 0.618) % 1,
          d = 1.2 + k * 7,
          a = t * (1.1 + k) + i * 2.4;
        const p = [0, 1, 2].map((j) => lamp.at[j] + lamp.to[j] * d);
        const x = p[0] + sin(a) * d * 0.24 + 0.2 * sin(a * 3.1),
          y = max(0.3, p[1] + cos(a * 1.3) * 0.12 * d + 0.12 * sin(a * 4.3)),
          s = 0.05 + 0.05 * ((i * 0.37) % 1);
        const wing = 0.35 + 0.65 * Math.abs(sin(t * 21 + i));
        cards.put(i % 3 ? FIELD.glow : FIELD.moth, BURNS, x, y, p[2] + cos(a) * 0.4, s * (i % 3 ? 1 : 2.2 * wing), s * (i % 3 ? 1 : 2.2), [0.9, 0.62, 0.3, lamp.power * (i % 3 ? 0.35 : 0.8)], { turn: a }); // prettier-ignore
      }
    },
  };
  return me;
}
