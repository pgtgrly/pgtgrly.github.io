/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as clouds. He makes a ball out of the deck and throws it; the dog brings it back, and by then there is no ball left. They always start again.
import { NUMBERS } from './vapour.js';

const MOST = 200;
const { sin, cos, PI } = Math;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a, b, k) => a + (b - a) * k;
const between = (p, q, k) => p.map((v, i) => mix(v, q[i], k));

/** Seconds: how long each part of the game takes. */
const KNEADS = 1.7;
const SWINGS = 0.5;
const FLIES = 1.05;
const HOLDS = 0.25;
const BACK = 1.6;
const PUZZLED = 1.5;
const ROUND = KNEADS + SWINGS + FLIES + HOLDS + BACK + PUZZLED;

const WARM = 0.1; // both are a little warm inside
const WAITS = -1.6; // units from Botch: where Fetch sits
const HOP = 0.95; // as high as the dog can catch without jumping

export class Crew {
  /** home: where Botch stands. far: [from, to] where he throws when nobody tells him. */
  constructor({ home, far }) {
    this.home = home;
    this.far = far;
    this.list = new Float32Array(MOST * NUMBERS);
    this.count = 0;
    this.t = 0.6;
    this.all = 0;
    this.round = 0;
    this.goal = [far[0], 0.5];
    this.dog = { x: home + WAITS, y: 0, face: 1, run: 0, speed: 0 };
    this.waves = 0;
    this.news = []; // 'throw', 'catch', 'gone', 'hello', 'bark'
  }

  /** Throw it there, as soon as there is something to throw. */
  throwAt(x, y) {
    this.goal = [Math.max(this.home - 6.4, Math.min(this.home + 1.3, x)), Math.max(0.25, Math.min(2.3, y))];
    if (this.t > KNEADS) this.t = KNEADS * 0.55;
    else this.t = Math.max(this.t, KNEADS * 0.55);
    this.asked = true;
  }

  hello(who) {
    if (who === 'robot') this.waves = 1.6;
    else this.dog.hop = 0.5;
    this.news.push(who === 'robot' ? 'hello' : 'bark');
  }

  // With reduced motion, show the catch or the greeting in one picture.
  pose(who) {
    if (!who) this.t = KNEADS + SWINGS + FLIES;
    else if (who === 'robot') this.waves = 1.2;
    else this.dog.hop = 0.25;
    this.step(0.001);
  }

  /** Who is at a place: 'robot', 'dog' or nothing. */
  who(x, y) {
    if (Math.abs(x - this.dog.x) < 0.6 && y > -0.1 && y < 1.2 + this.dog.y) return 'dog';
    return Math.abs(x - this.home) < 0.75 && y > 0 && y < 2.4 ? 'robot' : null;
  }

  step(dt) {
    const was = this.t;
    this.t += dt;
    this.all += dt;
    this.waves = Math.max(0, this.waves - dt);
    const passed = (at) => was < at && this.t >= at;
    if (passed(KNEADS + SWINGS)) this.news.push('throw');
    if (passed(KNEADS + SWINGS + FLIES)) this.news.push('catch');
    if (passed(ROUND - PUZZLED)) this.news.push('gone');
    if (this.t >= ROUND) {
      this.t -= ROUND;
      this.round++;
      const k = (this.round * 0.618) % 1;
      this.goal = [mix(this.far[0], this.far[1], k), 0.35 + 0.9 * ((this.round * 0.37) % 1)];
    }
    this.move(dt);
    this.write();
  }

  /** Where everybody is at this moment of the game. */
  move(dt) {
    const { t, dog, home, goal } = this;
    const sits = home + WAITS;
    const thrown = KNEADS + SWINGS;
    let x = sits;
    let up = 0;
    if (t > thrown && t <= thrown + FLIES + HOLDS) {
      const k = clamp((t - thrown) / FLIES);
      x = mix(sits, goal[0] - 0.55 * Math.sign(goal[0] - sits), ease(k * 1.02));
      up =
        Math.max(0, goal[1] - HOP) *
        sin(PI * clamp((t - thrown - FLIES * 0.55) / (FLIES * 0.45 + HOLDS + 0.2)));
    } else if (t > thrown + FLIES + HOLDS && t < ROUND - PUZZLED) {
      x = mix(goal[0] - 0.55 * Math.sign(goal[0] - sits), sits, ease((t - thrown - FLIES - HOLDS) / BACK));
    }
    dog.hop = Math.max(0, (dog.hop ?? 0) - dt);
    const v = dt > 0 ? (x - dog.x) / dt : 0;
    if (Math.abs(v) > 0.15) dog.face = Math.sign(v);
    else if (t < thrown || t > ROUND - PUZZLED) dog.face = 1;
    dog.speed += (Math.min(1, Math.abs(v) / 2.5) - dog.speed) * Math.min(1, dt * 12);
    dog.run += dt * (5 + 13 * dog.speed) * (dog.speed > 0.05 ? 1 : 0);
    dog.x = x;
    dog.y = up + 0.35 * sin(PI * clamp(dog.hop / 0.5)) + 0.08 * dog.speed * Math.abs(sin(dog.run * 0.5));
    // the ball
    const hand = this.hand();
    const mouth = [dog.x + 0.78 * dog.face, dog.y + 0.68];
    this.ball = null;
    if (t < KNEADS) this.ball = [...between(hand[0], hand[1], 0.5), 0.05 + 0.19 * ease(t / KNEADS)];
    else if (t < thrown) this.ball = [...hand[1], 0.24];
    else if (t < thrown + FLIES) {
      const k = (t - thrown) / FLIES;
      const [a, b] = [this.from ?? hand[1], goal];
      this.ball = [mix(a[0], b[0], k), mix(a[1], b[1], k) + 1.5 * k * (1 - k), 0.23];
    } else if (t < ROUND - PUZZLED)
      this.ball = [...mouth, 0.21 * (1 - ease((t - thrown - FLIES) / (BACK + HOLDS - 0.3)))];
    if (t < thrown) this.from = hand[1];
  }

  /** Botch's hands: [left, right]. */
  hand() {
    const { t, home, waves, all } = this;
    const front = [home - 0.42, 0.78];
    if (waves > 0)
      return [
        [home - 0.62, 0.7],
        [home + 0.95 + 0.16 * sin(all * 13), 1.95],
      ];
    if (t < KNEADS) {
      const w = sin(t * 11) * 0.07;
      return [
        [front[0] - 0.24 + w, front[1] + w],
        [front[0] + 0.24 - w, front[1] - w * 0.6],
      ];
    }
    const swing = clamp((t - KNEADS) / SWINGS);
    const after = clamp((t - KNEADS - SWINGS) / 0.3);
    const up = [home + 0.85, 1.75];
    const out = [home - 0.95, 1.2];
    const low = [home + 0.6, 0.55];
    let right =
      swing < 1 ? between([front[0] + 0.24, front[1]], up, ease(swing)) : between(up, out, ease(after));
    right = between(right, low, ease((t - KNEADS - SWINGS - 0.7) / 0.5));
    const scratch = t > ROUND - PUZZLED ? sin(PI * clamp((t - ROUND + PUZZLED) / PUZZLED)) : 0;
    return [[home - 0.62, 0.55], between(right, [home + 0.66, 1.82 + 0.05 * sin(all * 16)], scratch)];
  }

  write() {
    this.count = 0;
    const add = (x, y, r, { heat = WARM, dark = 0, flat = 1, up = 0, seen = 1 } = {}) => {
      if (this.count < MOST) this.list.set([x, y, r, up, seen, heat, dark, flat], this.count++ * NUMBERS);
    };
    this.robot(add);
    this.puppy(add);
    if (this.ball && this.ball[2] > 0.02) {
      const [x, y, r] = this.ball;
      add(x, y, r, { heat: 0, up: 0.3 });
      for (let i = 0; i < 5; i++)
        add(x + r * 0.8 * cos(i * 1.26 + 0.4), y + r * 0.8 * sin(i * 1.26 + 0.4), r * 0.5, {
          heat: 0,
          up: 0.3,
        });
    }
  }

  robot(add) {
    const { home: x, all, t, hand } = this;
    const wonders = t > ROUND - PUZZLED ? sin(PI * clamp((t - ROUND + PUZZLED) / PUZZLED)) : 0;
    const b = 0.02 * sin(all * 1.7);
    for (const [a, c, r] of [
      [0, 0.3, 0.5],
      [-0.36, 0.16, 0.36],
      [0.36, 0.16, 0.36],
      [0, 0.74, 0.36],
      [-0.22, 0.66, 0.3],
      [0.22, 0.66, 0.3],
      [-0.6, 0, 0.26],
      [0.6, 0, 0.26],
    ])
      add(x + a, c + b * c, r);
    // the head: a box that a cloud would make, tilted when he does not understand
    const turn = 0.16 * wonders + 0.03 * sin(all * 0.9);
    const at = (a, c) => [x + a * cos(turn) - c * sin(turn), 1.42 + b + a * sin(turn) + c * cos(turn)];
    for (const [a, c, r] of [
      [0, 0, 0.42],
      [-0.36, 0.16, 0.27],
      [0.36, 0.16, 0.27],
      [-0.36, -0.14, 0.27],
      [0.36, -0.14, 0.27],
      [0, 0.22, 0.28],
      [-0.54, 0, 0.18],
      [0.54, 0, 0.18],
    ])
      add(...at(a, c), r);
    for (let i = 0; i < 7; i++)
      add(...at(-0.45 + 0.15 * i, 0.38 + 0.05 * sin(i * 2.3)), 0.1 + 0.025 * sin(i * 4.1));
    // the clear place in it, and two lights
    const look = Math.max(-1, Math.min(1, ((this.ball?.[0] ?? this.dog.x) - x) / 1.6));
    for (let i = -2; i < 3; i++)
      add(...at(i * 0.125 + look * 0.05, -0.02), 0.165, { dark: 1, up: 0.32, flat: 0.95 });
    const blink = all % 4.3 < 0.13 ? 0.15 : 1;
    for (const s of [-1, 1])
      add(...at(s * 0.15 + look * 0.1, wonders * 0.04 * s - 0.01), 0.075, {
        heat: 2.6,
        dark: 0.7,
        up: 0.36,
        flat: blink,
      });
    // the bent aerial
    for (let i = 0; i < 9; i++) add(...at(0.12 + 0.006 * i, 0.48 + 0.041 * i), 0.066 - 0.0015 * i);
    for (let i = 1; i < 7; i++) add(...at(0.17 + 0.048 * i, 0.81 - 0.028 * wonders * i), 0.054);
    add(...at(0.52, 0.8 - 0.2 * wonders), 0.1, { heat: 1.5 + 0.35 * sin(all * 3) });
    // arms
    const hands = hand.call(this);
    hands.forEach((h, k) => {
      const s = k ? 1 : -1;
      const from = [x + s * 0.44, 0.84];
      const elbow = [mix(from[0], h[0], 0.5) + s * 0.16, mix(from[1], h[1], 0.5) - 0.14];
      for (let i = 0; i < 7; i++) {
        const q = i / 6;
        add(...between(between(from, elbow, q), between(elbow, h, q), q), 0.12 - 0.025 * q, { up: 0.12 });
      }
      add(...h, 0.14, { up: 0.18 });
    });
  }

  puppy(add) {
    const { all } = this;
    const { x, y, face: f, run, speed } = this.dog;
    const bob = y + 0.05 * speed * sin(run) + 0.012 * sin(all * 2.2);
    for (const [a, c, r] of [
      [-0.3, 0.42, 0.21],
      [-0.1, 0.46, 0.22],
      [0.12, 0.47, 0.23],
      [0.3, 0.52, 0.2],
      [0.42, 0.64, 0.16],
    ])
      add(x + a * f, c + bob, r);
    const nod = 0.04 * speed * sin(run + 1);
    const h = [x + 0.52 * f, 0.84 + bob + nod];
    add(...h, 0.2);
    add(h[0] + 0.2 * f, h[1] - 0.07, 0.115);
    add(h[0] + 0.29 * f, h[1] - 0.08, 0.075);
    for (let i = 0; i < 3; i++)
      add(h[0] - (0.08 + 0.05 * i) * f, h[1] + 0.2 - 0.02 * i * i - 0.05 * speed * i, 0.075 - 0.01 * i);
    for (let i = 0; i < 3; i++)
      add(h[0] + (0.02 + 0.07 * i) * f, h[1] + 0.03, 0.085, { dark: 1, up: 0.2, flat: 0.8 });
    add(h[0] + 0.12 * f, h[1] + 0.035, 0.055, {
      heat: 2.6,
      dark: 0.6,
      up: 0.24,
      flat: all % 3.7 < 0.12 ? 0.15 : 1,
    });
    [-0.3, -0.2, 0.22, 0.32].forEach((a, i) => {
      const s = run + (i % 2 ? PI * 0.8 : 0) + (i > 1 ? 1.9 : 0);
      for (let k = 1; k < 4; k++)
        add(
          x + (a + 0.085 * k * sin(s) * speed) * f,
          bob + 0.34 - 0.095 * k + 0.05 * k * Math.max(0, cos(s)) * speed,
          0.085 - 0.008 * k,
        );
    });
    const wag = sin(all * 13) * (1 - speed);
    for (let i = 0; i < 12; i++)
      add(
        x - (0.4 + 0.034 * i * (0.8 + 0.8 * speed)) * f + wag * 0.003 * i * i,
        bob + 0.53 + (0.045 - 0.033 * speed) * i,
        0.075 - 0.002 * i,
        i === 11 ? { heat: 1.6 } : {},
      );
    // what the wind tears off when they run
    for (let i = 0; i < 7; i++) {
      const k = (all * 2.2 + i / 7) % 1;
      add(x - (0.5 + 1.5 * k) * f, bob * 0.6 + 0.2 + 0.3 * k + 0.1 * sin(i * 5), 0.13 * (1 - k) + 0.04, {
        seen: speed * (1 - k) * 0.9,
        heat: 0,
      });
    }
  }
}
