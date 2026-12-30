/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who is on which car, and what that does to it. Whoever is called jumps in from where the finger was, the car gives way under
// him, and he stays on board to the end. A heavy one makes a car that goes up hang back, and one that goes down run ahead.
import { inside } from './cars.js';
import { GUESTS } from './folk.js';
import { rows } from './solid.js';
import { clip, ease, mix, sin, cos, PI, TAU } from './paintbox.js';

const STAND = 3.18, // what they stand on, or a dog could not see over the wall
  BIG = 1.42, // and everybody is a little larger than life, or nobody would be seen on a phone
  TIME = 0.95; // seconds of a jump

export function aboard(cars, people) {
  const riders = [];
  const cabin = cars.map((car) => ({ y: 0, v: 0, tilt: 0, w: 0 }));
  let called = 0,
    across = { t: 1, to: 0 };
  const seats = cars.map((car, side) => {
    // the outer places first, so that two of them never cover each other
    const n = Math.max(3, Math.floor((car.W - 0.5) / 1.12)),
      all = Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * (car.W - 0.7));
    return { all, taken: new Array(n).fill(null), side };
  });
  const free = (side, near = 0) => {
    const s = seats[side];
    let best = -1;
    s.all.forEach((x, i) => {
      if (!s.taken[i] && (best < 0 || Math.abs(x - near) < Math.abs(s.all[best] - near))) best = i;
    });
    return best;
  };
  function sit(who, side, near, from = null) {
    const i = free(side, near);
    if (i < 0) return null;
    const r = {
      who: people[who],
      side,
      seat: i,
      t: from ? 0 : 1,
      from: from ?? [0, 0, 0],
      age: 7 * riders.length,
      weight: 1,
      turn: 0,
      hop: 0,
    };
    seats[side].taken[i] = r;
    riders.push(r);
    return r;
  }
  const botch = sit('botch', 0, -9),
    fetch = sit('fetch', 1, 9);
  botch.weight = 0.9;
  fetch.weight = 0.5;
  // somebody lands: the car goes down, and leans to the side where he came in
  function thump(side, x, weight) {
    cabin[side].v += 2.4 * weight;
    cabin[side].w += (x / cars[side].W) * 0.5 * weight;
  }
  return {
    cabin,
    riders,
    botch,
    fetch,
    thump,
    // `from`: where he jumps from, in metres of the car
    call(side, from) {
      if (free(side) < 0) side = 1 - side;
      if (called >= GUESTS.length || free(side) < 0) return null;
      const [who, weight] = GUESTS[called++];
      const r = sit(who, side, from[0], from);
      r.weight = weight;
      return r;
    },
    // everybody jumps once
    hurrah(side) {
      riders.forEach((r, i) => r.side === side && r.t >= 1 && (r.hop = 1 + 0.12 * (i % 4)));
      cabin[side].v -= 2;
    },
    // Botch goes over into the other car
    over(to) {
      if (across.to === to) return false;
      across = { t: 0, to };
      const was = botch.side,
        i = free(to, to ? -9 : 9);
      if (i < 0) return false;
      seats[was].taken[botch.seat] = null;
      seats[to].taken[i] = botch;
      Object.assign(across, { side: was, seat: seats[was].all[botch.seat] });
      Object.assign(botch, { side: to, seat: i });
      cabin[was].v -= 2.6;
      return true;
    },
    jump(to) {
      if (across.to !== to) this.over(to);
      across.t = 1;
      for (const r of riders) r.t = 1;
      for (const c of cabin) Object.assign(c, { y: 0, v: 0, tilt: 0, w: 0 });
    },
    get flying() {
      return across.t < 1;
    },
    // Botch hangs in the air between the two, for a picture at rest
    hang(t) {
      across.t = t;
    },
    step(dt) {
      const landed = [];
      if (across.t < 1) {
        across.t += dt / 1.05;
        if (across.t >= 1) {
          across.t = 1;
          thump(botch.side, seats[botch.side].all[botch.seat], 1.3);
          landed.push(botch);
        }
      }
      for (const r of riders) {
        r.age += dt;
        r.hop = Math.max(0, r.hop - dt * 1.6);
        if (r.t < 1) {
          r.t += dt / TIME;
          if (r.t >= 1) {
            r.t = 1;
            thump(r.side, seats[r.side].all[r.seat], r.weight);
            landed.push(r);
          }
        }
      }
      for (const c of cabin) {
        c.v += (-46 * c.y - 5.2 * c.v) * dt;
        c.y += c.v * dt;
        c.w += (-60 * c.tilt - 5 * c.w) * dt;
        c.tilt += c.w * dt;
      }
      return landed;
    },
    // draws them. `stands` are the front cabins of the two cars, `busy` how much Botch pulls at a chain
    draw(solid, stands, { near, t, calm, busy = 0, shade }) {
      for (const r of riders) {
        const { who } = r,
          s = stands[r.side],
          x = seats[r.side].all[r.seat];
        let p = [x, STAND, who.name === 'cow' ? 0.1 : 0.35],
          roll = 0,
          k = BIG * s.k,
          at;
        const beat = calm ? 0 : sin(t * 2.1 + r.age * 1.3);
        const hop = r.hop > 0 && r.hop < 1 ? sin(r.hop * PI) : 0;
        p[1] += hop * 0.9;
        if (r === botch && across.t < 1) {
          // in the world, because the two cars move
          const a = inside(stands[across.side], [across.seat, STAND, 0.6]),
            b = inside(s, p),
            q = across.t;
          at = [0, 1, 2].map((i) => mix(a[i], b[i], q));
          at[1] += 4 * q * (1 - q) * 3.6 * s.k;
          at[2] += 4 * q * (1 - q) * 1.6 * s.k;
          roll = (r.side ? -1 : 1) * TAU * ease(q) * (calm ? 0.06 : 1);
          at[1] += (1 - cos(roll)) * 0.9 * k;
        } else if (r.t < 1) {
          const q = r.t,
            hops =
              q < 0.45 ? sin((q / 0.45) * PI) * 1.2 : sin(((q - 0.45) / 0.55) * PI) * 2.2 + (q - 0.45) * 0.6;
          p = p.map((v, i) => mix(r.from[i], v, i === 1 ? q ** 1.4 : q));
          p[1] += hops;
          roll = q > 0.45 ? (r.from[0] < x ? -1 : 1) * TAU * ease((q - 0.45) / 0.55) : 0;
        }
        at ??= inside(s, p);
        const lean = roll + beat * 0.035,
          squash = 1 + (calm ? 0 : 0.015 * sin(t * 3.4 + r.age));
        const c = cos(lean),
          n = sin(lean),
          X = [s.x[0] * c, n, s.x[2] * c],
          Y = [-s.x[0] * n * squash, c * squash, -s.x[2] * n * squash];
        const how = { near, shade, big: s.k };
        solid.draw(who.body, rows(at, X, Y, s.z, k), how);
        const hand = (side, w, tip = 0) => {
          const [ax, ay, az] = who.at,
            o = [0, 1, 2].map((i) => at[i] + (X[i] * ax * side + Y[i] * ay + s.z[i] * az) * k),
            cw = cos(w),
            sw = sin(w),
            ct = cos(tip),
            st = sin(tip);
          const U = [0, 1, 2].map((i) => (X[i] * cw + Y[i] * sw) * side),
            V0 = [0, 1, 2].map((i) => -X[i] * sw + Y[i] * cw),
            V = [0, 1, 2].map((i) => V0[i] * ct + s.z[i] * st),
            Z = [0, 1, 2].map((i) => -V0[i] * st + s.z[i] * ct);
          solid.draw(who.limb, rows(o, U, V, Z, k), how);
        };
        if (who.wags) hand(1, calm ? 0.3 : sin(t * 11 + r.age) * 0.55);
        else if (who.swings) hand(1, sin(t * 2.6 + r.age) * (calm ? 0 : 0.25) + cabin[r.side].tilt * 6);
        else if (who.sways) hand(1, sin(t * 1.1 + r.age) * (calm ? 0 : 0.1) - cabin[r.side].tilt * 3);
        else {
          // an arm goes up and waves now and then, and so do both when he flies
          const wave = calm ? 1 : clip(sin(t * 0.7 + r.age * 2.3) * 3 - 1.2),
            up = r === botch && across.t < 1 ? 1 : wave;
          const side = who.at[0] < 0 ? -1 : 1;
          const w = mix(0.24, 2.5 + (calm ? 0 : 0.35 * sin(t * 9)), up);
          hand(1, side * w);
          if (who.both)
            hand(
              -1,
              r === botch ? -mix(mix(0.24, 2.7, across.t < 1 ? 1 : 0), 2.75 + 0.2 * sin(t * 12), busy) : -0.5,
            );
        }
      }
    },
  };
}
