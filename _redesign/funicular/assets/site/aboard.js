/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who is on which car, and what that does to it. Botch drives PRANAV: he pulls the lever, and the water runs. Fetch rides in
// GARG as its weight: when it jumps, GARG is lighter than the other car, and off they go. They are on the same rope, so they
// only ever meet half way. There both lean out as far as they can, and clap hands. Guests jump in from where the finger was,
// and stay on board to the end.
import { FLOOR, inside, ROOF } from './cars.js';
import { GUESTS } from './folk.js';
import { rows } from './solid.js';
import { clip, ease, hypot, mix, sin, cos, PI, TAU, atan2 } from './paintbox.js';

const TIME = 0.95, // seconds of a jump
  // everybody is larger than life, or nobody would be seen on a phone, and those two are larger still
  DRIVER = { big: 1.86, up: FLOOR + 0.68, z: 0.2 },
  GUEST = { big: 1.45, up: FLOOR + 1.0, z: 0.3 },
  TOP = { big: 1.35, up: ROOF + 0.82, z: 0.2 }, // on the roof of the second cabin
  BEAT = 2.3, // seconds from one clap to the next
  ARM = 0.8; // how long an arm is
const LEVER = -1.5; // where it stands, from the middle of PRANAV

export function aboard(cars, people) {
  const riders = [];
  const cabin = cars.map(() => ({ y: 0, v: 0, tilt: 0, w: 0 }));
  let called = 0,
    swing = 0, // of the bell
    ringing = 0,
    since = 9, // seconds since the last clap
    palm = null, // where their hands meet
    high = 0; // 1: Fetch sits on the roof of the second cabin, to see over the clouds
  const seats = cars.map((car) => {
    const wide = car.W / 2 - 0.7,
      list = [{ x: 0, part: 0, ...DRIVER }];
    for (const x of wide > 2.6 ? [-wide, wide] : [-wide - 0.05, wide + 0.05])
      list.push({ x, part: 0, ...GUEST });
    if (wide > 2.6) for (const x of [-1.72, 1.72]) list.push({ x, part: 0, ...GUEST });
    for (const x of wide > 2.6 ? [-2, 0, 2] : [-1.3, 1.3]) list.push({ x, part: 1, ...TOP });
    return list.map((seat) => ({ ...seat, who: null }));
  });
  const free = (side, near) => {
    let best = null;
    seats[side].forEach((seat, i) => {
      if (!i || seat.who) return;
      const far = Math.abs(seat.x - near) + seat.part * 20;
      if (!best || far < best.far) best = { far, seat };
    });
    return best?.seat;
  };
  function sit(who, side, seat, from = null, weight = 1) {
    const r = {
      who: people[who],
      side,
      seat,
      from,
      weight,
      t: from ? 0 : 1,
      age: 7 * riders.length,
      hop: 0,
      yaw: 0,
      big: seat.big,
    };
    seat.who = r;
    riders.push(r);
    return r;
  }
  const botch = sit('botch', 0, seats[0][0], null, 0.9),
    fetch = sit('fetch', 1, seats[1][0], null, 0.7);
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
      if (called >= GUESTS.length) return null;
      let seat = free(side, from[0]);
      if (!seat) seat = free((side = 1 - side), from[0]);
      if (!seat) return null;
      const [who, weight] = GUESTS[called++];
      return sit(who, side, seat, from, weight);
    },
    // everybody jumps once
    hurrah(side) {
      riders.forEach((r, i) => r.side === side && r.t >= 1 && (r.hop = 1 + 0.12 * (i % 4)));
      cabin[side].v -= 2;
    },
    hop(r) {
      r.hop = 1;
    },
    ring() {
      ringing = 2.4;
    },
    // a picture at rest has them just as their hands meet
    jump(held) {
      since = held ? 0 : 9;
      ringing = 0;
      for (const r of riders) r.t = 1;
      for (const c of cabin) Object.assign(c, { y: 0, v: 0, tilt: 0, w: 0 });
    },
    // `up`: whether Fetch is on the roof. It jumps, half of the way on each of the two cabins
    climb(up, dt) {
      high = dt ? clip(high + (up ? dt : -dt) / 0.7) : up ? 1 : 0;
    },
    clap() {
      since = 0;
      for (const c of cabin) c.v -= 1.2;
    },
    // seconds since they clapped, and where that was in the world
    get clapped() {
      return { since, at: palm };
    },
    // `look`: where each car's people look, in the world
    step(dt, stands, look) {
      const landed = [];
      ringing = Math.max(0, ringing - dt);
      swing += dt;
      since += dt;
      for (const r of riders) {
        r.age += dt;
        r.hop = Math.max(0, r.hop - dt * 1.5);
        if (r.t < 1) {
          r.t += dt / TIME;
          if (r.t >= 1) {
            r.t = 1;
            thump(r.side, r.seat.x, r.weight);
            landed.push(r);
          }
        }
        this.turn(r, stands, look, Math.min(1, dt * 5));
      }
      for (const c of cabin) {
        c.v += (-46 * c.y - 5.2 * c.v) * dt;
        c.y += c.v * dt;
        c.w += (-60 * c.tilt - 5 * c.w) * dt;
        c.tilt += c.w * dt;
      }
      return landed;
    },
    turn(r, stands, look, k) {
      const s = stands[r.side]?.[r === fetch && high > 0.5 ? 1 : r.seat.part];
      if (!s) return;
      const d = [0, 1, 2].map((i) => look[r.side][i] - s.o[i]);
      const x = d[0] * s.x[0] + d[2] * s.x[2],
        z = d[0] * s.z[0] + d[2] * s.z[2];
      let a = atan2(x, z) - r.yaw;
      a = atan2(sin(a), cos(a));
      r.yaw += a * k;
    },
    // draws them. `busy` is how far the lever is pulled, `meet` how near the two cars are, 0 to 1 both
    draw(solid, stands, how, { t, calm, firm = calm, busy = 0, meet = 0 }) {
      // they come to the edge of their cars, and where the hands meet is half way between them
      const place = (r) => {
        const { seat, side } = r;
        if (r === fetch && high > 0.5) return [0, ROOF + 0.95, 0];
        if (seat.x || seat.part) return [seat.x, seat.up, seat.z];
        const edge = side ? 0.35 : cars[side].W / 2 - 2.15;
        return [mix(0, edge, meet), seat.up + 0.3 * meet, mix(seat.z, 0.24, meet)];
      };
      palm = null;
      if (meet > 0.01) {
        const [a, b] = [botch, fetch].map((r) => inside(stands[r.side][0], place(r)));
        palm = [0, 1, 2].map((i) => (a[i] + b[i]) / 2);
        palm[1] += 2.7 * stands[0][0].k;
        const z = stands[0][0].z;
        for (let i = 0; i < 3; i++) palm[i] += z[i] * 0.8 * stands[0][0].k;
      }
      // 0 the hands are together, 1 they are drawn back
      const wide =
        firm || since > BEAT
          ? firm
            ? 0
            : 0.6
          : ease(since / 0.5) * (1 - ease((since - BEAT + 0.24) / 0.24) ** 2);
      for (const r of riders) {
        const { who, seat } = r,
          star = r === botch || r === fetch,
          s = stands[r.side][r === fetch && high > 0.5 ? 1 : seat.part];
        let p = place(r),
          roll = 0;
        const k = r.big * s.k * (star ? 1 + 0.22 * meet : 1),
          beat = calm ? 0 : sin(t * 2.1 + r.age * 1.3);
        const hop = r.hop > 0 && r.hop < 1 ? sin(r.hop * PI) : 0;
        p[1] += hop * (r === fetch ? 1.9 : 0.9);
        if (r.t < 1) {
          const q = r.t,
            high =
              q < 0.45 ? sin((q / 0.45) * PI) * 1.2 : sin(((q - 0.45) / 0.55) * PI) * 2.6 + (q - 0.45) * 0.6;
          p = p.map((v, i) => mix(r.from[i], v, i === 1 ? q ** 1.4 : q));
          p[1] += high;
          roll = q > 0.45 ? (r.from[0] < seat.x ? -1 : 1) * TAU * ease((q - 0.45) / 0.55) : 0;
        }
        let at = inside(s, p);
        if (r === fetch && high > 0 && high < 1) {
          const [a, b] = [
            inside(stands[1][0], [0, seat.up, seat.z]),
            inside(stands[1][1], [0, ROOF + 0.95, 0]),
          ];
          at = [0, 1, 2].map((i) => mix(a[i], b[i], high));
          at[1] += 4 * high * (1 - high) * 3 * s.k;
        }
        const lean = roll + beat * 0.035 + (star ? (r.side ? 1 : -1) * (0.17 - 0.1 * wide) * meet : 0),
          squash = 1 + (calm ? 0 : 0.015 * sin(t * 3.4 + r.age)),
          cy = cos(r.yaw),
          sy = sin(r.yaw);
        const right = [0, 1, 2].map((i) => s.x[i] * cy - s.z[i] * sy),
          Z = [0, 1, 2].map((i) => s.z[i] * cy + s.x[i] * sy);
        const c = cos(lean),
          n = sin(lean),
          X = [right[0] * c, n, right[2] * c],
          Y = [-right[0] * n * squash, c * squash, -right[2] * n * squash];
        const its = how[r.side];
        solid.draw(who.body, rows(at, X, Y, Z, k), its);
        const shoulder = ([ax, ay, az], side) =>
          [0, 1, 2].map((i) => at[i] + (X[i] * ax * side + Y[i] * ay + Z[i] * az) * k);
        // an arm hangs from its shoulder. `w` turns it outwards and up
        const hand = (side, w, piece = who.limb, from = who.at) => {
          const cw = cos(w),
            sw = sin(w);
          const U = [0, 1, 2].map((i) => (X[i] * cw + Y[i] * sw) * side),
            V = [0, 1, 2].map((i) => -X[i] * sw + Y[i] * cw);
          solid.draw(piece, rows(shoulder(from, side), U, V, Z, k), its);
        };
        // or it reaches for a place in the world, and gets as long as it has to
        const reach = (side, to, much, piece, from) => {
          const o = shoulder(from, side),
            rest = [0, 1, 2].map((i) => o[i] + (X[i] * side * 0.55 - Y[i] * 0.75) * ARM * k),
            d = [0, 1, 2].map((i) => mix(rest[i], to[i], much) - o[i]),
            long = hypot(...d),
            V = d.map((v) => -v / long),
            U = [V[1] * Z[2] - V[2] * Z[1], V[2] * Z[0] - V[0] * Z[2], V[0] * Z[1] - V[1] * Z[0]],
            u = hypot(...U) || 1;
          const far = long / (ARM * k);
          solid.draw(piece, rows(o, U.map((v) => v / u), V.map((v) => v * far), Z, k), its); // prettier-ignore
        };
        const waving = (side) => side * (2.5 + (calm ? 0 : 0.35 * sin(t * 9 + r.age)));
        if (star) {
          const inner = r.side ? -1 : 1,
            to =
              palm &&
              palm.map(
                (v, i) => v + (s.x[i] * -inner * (0.16 + 1.15 * wide) - (i === 1 ? 0.9 * wide : 0)) * s.k,
              );
          if (r === botch) {
            hand(-1, -mix(1.2 + 0.5 * busy, 1.25, meet), who.limb);
            if (to) reach(1, to, ease(meet), who.limb, who.at);
            else
              hand(
                1,
                clip(sin(t * 0.7 + r.age * 2.3) * 3 - 1.2) && !calm ? waving(1) : mix(0.4, 2.6, calm ? 1 : 0),
              );
          } else {
            hand(1, calm ? 0.3 : sin(t * (11 + 7 * meet) + r.age) * 0.55);
            hand(1, mix(0.3, 2.3, meet) + (calm ? 0 : 0.12 * meet * sin(t * 5)), who.paw, who.paws);
            if (to) reach(-1, to, ease(meet), who.paw, who.paws);
            else hand(-1, -mix(0.3, 2.4, hop), who.paw, who.paws);
          }
        } else if (who.wags) hand(1, calm ? 0.3 : sin(t * 11 + r.age) * 0.55);
        else if (who.swings) hand(1, sin(t * 2.6 + r.age) * (calm ? 0 : 0.25) + cabin[r.side].tilt * 6);
        else if (who.sways) hand(1, sin(t * 1.1 + r.age) * (calm ? 0 : 0.1) - cabin[r.side].tilt * 3);
        else {
          // an arm goes up and waves now and then, and when the two cars meet
          const up = Math.max(meet, calm ? 1 : clip(sin(t * 0.7 + r.age * 2.3) * 3 - 1.2)),
            side = who.at[0] < 0 ? -1 : 1;
          hand(1, side * mix(0.24, Math.abs(waving(1)), up));
          if (who.both) hand(-1, -side * mix(0.34, Math.abs(waving(1)), meet));
        }
      }
      // the lever stands at Botch's right hand, the bell at Fetch's left
      const [a, b] = [stands[0][0], stands[1][0]];
      solid.draw(people.lever, turned(a, [LEVER, FLOOR + 1.7, 0.75], -0.42 + 0.95 * busy), how[0]);
      const ring = ringing > 0 ? sin(swing * 15) * 0.75 * clip(ringing) : 0.06 * sin(swing * 2);
      solid.draw(people.post, turned(b, [1.5, FLOOR + 1.9, 0.95], 0), how[1]);
      solid.draw(people.bell, turned(b, [0.88, FLOOR + 4.5, 0.95], calm ? 0.2 : ring), how[1]);
    },
  };
}
const turned = (s, p, w) => {
  const c = cos(w),
    n = sin(w),
    X = [0, 1, 2].map((i) => s.x[i] * c + s.y[i] * n),
    Y = [0, 1, 2].map((i) => -s.x[i] * n + s.y[i] * c);
  return rows(inside(s, p), X, Y, s.z, s.k);
};
