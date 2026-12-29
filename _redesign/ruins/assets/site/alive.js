/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who lives here now, and what happens when the star wakes up.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { V, at, can, join, mesh } from './kit/geo.js';
import { box, weave } from './lean.js';
import { EVERYWHERE, ways } from './sight.js';
import { Sparks } from './kit/nature.js';
import { Limbs, Birds, Flock, beast, sized } from './kit/life.js';
import { bomb, BRAND } from './kit/studio.js';
import { duo } from './kit/mascot.js';
import { U, STAR } from './stone.js';
import { edges } from './font.js';
import { plate } from './shapes.js';
import { GATE } from './gate.js';
import { game, before, after, tiles } from './speller.js';
import { apps } from './apps.js';
import { Casting } from './casting.js';

const PI = Math.PI,
  C = (c) => new T.Color(c),
  Z = V(),
  Y = V(0, 1, 0);

/* the star: asleep, fed, awake */
export class Waking {
  constructor(w, say) {
    this.w = w;
    this.say = say;
    this.k = U.uWake.value;
    this.on = this.k > 0.5;
    this.feed = 0;
    this.auto = false;
    this.t = 0;
    this.flash = 0;
    this.ears = [];
    this.b = document.querySelector('[data-wake]');
    this.told = document.querySelectorAll('[data-star]');
  }
  // how far from the middle of the star a point on the screen is, in star widths
  far(x, y) {
    const { w } = this,
      u = w.u;
    if (u > 1.7 && u < 4.25) return 99;
    Z.set(...STAR).project(w.cam);
    if (Z.z > 1 || Math.abs(Z.x) > 1.1 || Math.abs(Z.y) > 1.1) return 99;
    const d = Math.hypot(w.P.x - STAR[0], w.P.y - STAR[1], w.P.z - STAR[2]),
      r = ((9 / d / Math.tan((w.cam.fov * PI) / 360)) * w.H) / 2;
    return Math.hypot((Z.x * 0.5 + 0.5) * w.W - x, (0.5 - Z.y * 0.5) * w.H - y) / r;
  }
  press(x, y) {
    if (this.on || this.far(x, y) > (this.w.u < 0.7 ? 2.6 : 1.5)) return false;
    if (this.w.still) this.wake();
    else this.auto = true;
    return true;
  }
  wake() {
    this.on = true;
    this.auto = false;
    this.flash = 1;
    this.k = Math.max(this.k, 0.34);
    this.t = 0;
    this.say('The star is awake. The lights are coming on across the city.');
    this.words();
    for (const f of this.ears) f(true);
    this.w.shake = 0.4;
    try {
      localStorage['ruins-woke'] = Date.now();
    } catch {}
    if (this.w.still) this.set(1);
  }
  sleep() {
    this.on = false;
    this.say('The star has gone back to sleep.');
    this.words();
    for (const f of this.ears) f(false);
    try {
      delete localStorage['ruins-woke'];
    } catch {}
    if (this.w.still) this.set(0);
  }
  set(k) {
    this.k = k;
    this.feed = 0;
    this.flash = 0;
    U.uWake.value = k;
    U.uWave.value = k * 900;
    this.w.redraw?.();
  }
  words() {
    if (this.b) this.b.textContent = this.on ? 'Let it sleep' : 'Wake the star';
    for (const p of this.told) p.textContent = this.on ? p.dataset.awake : p.dataset.asleep;
  }
  toggle() {
    this.on ? this.sleep() : this.w.still ? this.wake() : (this.auto = true);
  }
  update(dt) {
    const f = this.feed;
    this.feed = this.on ? Math.max(0, f - dt * 0.8) : clamp(f + (this.auto ? dt / 2.3 : -dt * 0.7));
    if (this.auto) this.w.shake = Math.max(this.w.shake, this.feed * 0.25);
    if (this.feed >= 1 && !this.on) this.wake();
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt * 1.1);
    this.k = this.on ? Math.min(1, this.k + dt / 2.6) : Math.max(0, this.k - dt / 2.6);
    U.uWake.value = this.on ? smooth(0, 1, this.k) : smooth(0, 1, this.k);
    if (this.on)
      U.uWave.value = Math.min(900, this.k < 1 && U.uWave.value > 899 ? 0 : U.uWave.value + dt * 58);
    else if (!this.k) U.uWave.value = 0;
    U.uFeed.value = smooth(0, 1, this.feed);
    this.w.star.u.uFlash.value = this.flash * this.flash;
  }
}

// what moves draws itself with fewer sides in shadows and in the water
function light(o, few) {
  const all = [...o.geometry.index.array];
  o.geometry.setIndex([...all, ...few(all)]);
  ways(o, {
    close: [0, all.length],
    plain: [all.length, o.geometry.index.count - all.length],
    box: EVERYWHERE,
  });
}
// white birds that sit along the top of the name and get up if you come near
export function birds(w, r) {
  const B = new Birds(w, 84, {
      span: 0.95,
      body: '#efece2',
      wing: '#f7f4ea',
      tip: '#d9d3c4',
      belly: '#fbf9f2',
      beak: '#c98a2e',
      long: 0.4,
      neck: 0.28,
      chord: 0.24,
      tail: 0.1,
      rough: 0.7,
    }),
    F = new Flock(w.phone ? 40 : 62, {
      mid: [2, 25, GATE + 22],
      spread: 34,
      speed: 8.5,
      ring: 23,
      high: 7,
      seed: 3,
      room: 2.2,
    }),
    D = new Flock(20, { mid: [-6, 24, 96], spread: 26, speed: 7, ring: 20, high: 6, seed: 8, room: 2 }),
    G = new Flock(26, { mid: [0, 34, 0], spread: 46, speed: 9, ring: 34, high: 9, seed: 12, room: 2.4 });
  const seats = [];
  for (let i = 0; i < 26; i++) seats.push(V((r() - 0.5) * 52, 32.75, GATE + 0.45));
  for (let i = 0; i < 12; i++) seats.push(V((r() - 0.5) * 22, 12.62, GATE + 0.5));
  F.all.forEach((b, i) => {
    if (i < seats.length) {
      b.home = seats[i];
      b.free = i < 28 ? -1 : 6 + r() * 14;
      if (i < 28) {
        b.p.copy(seats[i]);
        b.sat = 1;
        b.v.set(r() - 0.5, 0, 0.4 + r());
      }
    }
  });
  // a body of nine rings of eight, then the wings and the tail
  light(B.mesh, (all) => [...weave(9, [0, 2, 4, 6, 8], [9, 7, 5, 3, 1, 0]), ...all.slice(9 * 8 * 6)]);
  w.scene.add(B.mesh);
  w.flocks = [F, D, G];
  w.every((dt, u) => {
    B.begin();
    const at0 = u < 1.4 ? F : u < 3.7 ? D : G;
    if (!w.still || dt) {
      at0.update(Math.min(dt, 0.05), w.t);
      if (w.pointing() && at0 === F) {
        const y = w.ray(),
          t = (GATE + 1 - y.origin.z) / y.direction.z;
        if (t > 0) F.scare(y.origin.x + y.direction.x * t, y.origin.y + y.direction.y * t, GATE + 1, 4.5);
      }
    }
    at0.draw(B, u < 1.4 ? 1.45 : 1.25);
    B.end();
  });
  return {
    all() {
      for (const f of w.flocks)
        for (const b of f.all) {
          b.sat = 0;
          b.free = 12;
        }
    },
  };
}

// deer in the library, monkeys on the stair, herons in the square
export function beasts(w, r, water) {
  const L = new Limbs(w, 900, { fur: 0.5 });
  L.mesh.name = 'beasts';
  light(L.mesh, () => weave(11, [0, 2, 4, 6, 8, 10], [0, 3, 5, 6, 8, 11]));
  w.scene.add(L.mesh);
  const deer = [
      [46.6, 99.2, -2.5, 1.35],
      [49.2, 102.2, -1.2, 1.25],
      [45.0, 101.0, 2.6, 0.85],
    ].map(([x, z, a, s], i) => ({ x, z, a, s, ph: r(), alarm: 0, i })),
    fawn = C('#7a5233'),
    pale = C('#9b7a55'),
    dark = C('#3a2413');
  const mk = [
      [6.4, 3, 0.2],
      [6.4, 6, -0.3],
      [-6.4, 4, 0.4],
      [-6.4, 1, 1.4],
      [6.4, 0, -0.6],
      [-6.4, 7, 0.1],
    ].map(([x, i, a], k) => ({ x, i, a, k, go: 0, hop: 0 })),
    grey = C('#d8d0bd'),
    dun = C('#4a423a'),
    pink = C('#231c19');
  const herons = [
      [-11.5, 240, 0.8, 2.1],
      [8.2, 236, -2.3, 1.9],
      [27, 206, -1.2, 2.2],
      [-29, 214, 0.4, 2.0],
    ].map(([x, z, a, s], i) => ({ x, z, a, s, i, dip: 0 })),
    white = C('#efeadd'),
    slate = C('#5b6470'),
    beak = C('#d09a3a'),
    leg = C('#4b4636');
  const heron = (h, t) => {
    const s = h.s,
      c = Math.cos(h.a),
      q = Math.sin(h.a),
      f = (rr, u, k) => V(h.x + (c * rr + q * k) * s, u * s - 0.12, h.z + (-q * rr + c * k) * s),
      bob = Math.sin(t * 0.5 + h.i * 2) * 0.02,
      d = h.dip;
    for (const e of [-1, 1])
      L.add(f(e * 0.05, 0, 0), f(e * 0.045, 0.62, -0.02), 0.012 * s, 0.016 * s, leg, 0.3);
    L.add(f(0, 0.66 + bob, -0.2), f(0, 0.78 + bob, 0.14), 0.085 * s, 0.12 * s, h.i % 2 ? slate : white);
    L.add(f(0, 0.7, -0.38), f(0, 0.68, -0.16), 0.03 * s, 0.08 * s, slate);
    const n0 = f(0, 0.84 + bob, 0.2),
      n1 = f(0, mix(1.04, 0.72, d), mix(0.3, 0.46, d)),
      n2 = f(0, mix(1.2, 0.52, d), mix(0.18, 0.56, d)),
      n3 = f(0, mix(1.38, 0.3, d), mix(0.24, 0.66, d));
    L.add(n0, n1, 0.055 * s, 0.036 * s, white);
    L.add(n1, n2, 0.036 * s, 0.032 * s, white);
    L.add(n2, n3, 0.032 * s, 0.036 * s, white);
    L.add(n3, f(0, mix(1.39, 0.24, d), mix(0.32, 0.72, d)), 0.044 * s, 0.034 * s, white);
    L.add(
      f(0, mix(1.39, 0.24, d), mix(0.33, 0.72, d)),
      f(0, mix(1.36, 0.02, d), mix(0.58, 0.84, d)),
      0.02 * s,
      0.006 * s,
      beak,
      0.5,
    );
    L.add(n3, f(0, mix(1.44, 0.36, d), mix(0.08, 0.56, d)), 0.018 * s, 0.005 * s, slate);
  };
  w.every((dt, u) => {
    L.begin();
    const t = w.t;
    if (u < 0.8)
      for (const h of herons) {
        const want = Math.sin(t * 0.23 + h.i * 1.9) > 0.93 ? 1 : 0;
        const was = h.dip;
        h.dip += (want - h.dip) * Math.min(1, dt * 5);
        if (was < 0.8 && h.dip >= 0.8)
          water.drop(h.x + Math.sin(h.a) * 1.4, h.z + Math.cos(h.a) * 1.4, 0.6, 0.012);
        heron(h, t);
      }
    if (u > 1.4 && u < 2.9)
      for (const m of mk) {
        const top = m.i > 9 ? 13 * 0.42 : (m.i + 1) * 3 * 0.42 * 0.93 + 0.92,
          lz = m.i > 9 ? -12 : -4 - m.i * 0.6 * 2.78,
          X = -19 + lz,
          zz = 117.5 - m.x;
        m.hop = Math.max(0, m.hop - dt * 1.1);
        const sit = m.hop > 0 ? 0 : 0.8,
          jump = Math.sin(m.hop * PI) * 1.2;
        Z.set(X, top + jump, zz);
        const p = Z.clone(),
          a = m.a + PI / 2 + Math.sin(t * 0.2 + m.k) * 0.3;
        sized(L, 2.3);
        beast(L, 'monkey', p, Math.sin(a), Math.cos(a), {
          size: 2.3,
          sit,
          go: m.hop > 0 ? 0.8 : 0,
          ph: t * 1.4,
          coat: grey,
          dark: dun,
          face: pink,
          look: Math.sin(t * 0.7 + m.k * 2) * 0.7,
          wag: 0.3,
          nod: 0.1 + 0.1 * Math.sin(t * 1.3 + m.k),
        });
        sized(L, 1);
      }
    if (u > 2.4 && u < 3.8)
      for (const d of deer) {
        d.alarm = Math.max(0, d.alarm - dt * 0.5);
        const drink = d.alarm > 0 ? 0 : smooth(-0.2, 0.5, Math.sin(t * 0.21 + d.i * 2.4));
        Z.set(d.x, 0.02, d.z);
        const p = Z.clone(),
          sc = (1.5 * d.s) / 1.4;
        sized(L, sc);
        beast(L, 'deer', p, Math.sin(d.a), Math.cos(d.a), {
          size: sc,
          coat: fawn,
          dark,
          face: pale,
          nod: drink * 1.35,
          look: (1 - drink) * (d.alarm > 0 ? 0.9 : Math.sin(t * 0.4 + d.i) * 0.5),
          wag: d.alarm > 0 ? 1.2 : 0.2,
          ph: t,
          go: 0,
        });
        sized(L, 1);
        if (drink > 0.95 && r() < dt * 1.3)
          water.drop(d.x + Math.sin(d.a) * 1.5 * sc, d.z + Math.cos(d.a) * 1.5 * sc, 0.3, 0.01);
      }
    L.end();
    L.mesh.visible = L.i > 0;
  });
  return {
    startle(all) {
      for (const d of deer) d.alarm = 1.4;
      for (const m of mk) if (all || r() < 0.5) m.hop = 1;
    },
  };
}

/* the studio's corner of the foundry: a bomb in a cradle, letters on a hoist, and two who are not careful */
export function studio(w, r, M, say, tall, compact) {
  const fixtures = (upright) =>
    upright
      ? {
          // Hoist the word inside the nearest roof girder. The cradle
          // sits just above the stone plaque, with room to tip a mould.
          seat: [10, 0.88, 8.08],
          wheel: [11, 0.88, 8.19],
          hang: [8.85, 0.2, 10.84],
          crew: [9.8, -1.67, 7.42],
          light: [8.4, 0.4, 9.2],
          k: 0.64,
          cx: 1,
          cz: 0.075,
        }
      : {
          seat: [11.6, -2.3, 2.55],
          wheel: [13, -2.3, 3.1],
          hang: [15.6, -3.3, 9.6],
          crew: [10.4, -4.75, 0.42],
          light: [9.6, -2.5, 4.4],
          k: 1,
        };
  const layout = (up) => {
    const set = fixtures(up);
    if (compact) {
      // Room for the whole brass emblem to the left of a wide plaque.
      // In portrait the automaton shares the short span above the cornice.
      const dx = up ? 0 : -2.45;
      for (const key of ['seat', 'wheel', 'hang', 'light', 'crew']) {
        set[key][1] += dx;
        if (key === 'crew') set[key][2] += up ? 0.33 : 0.72;
        else if (key !== 'hang') set[key][2] += up ? 0.25 : 0.75;
      }
    }
    return set;
  };
  let at2 = layout(tall);
  const g = new T.Group();
  w.part({ from: 3.35, to: 4.75, group: g, into: w.scene });
  const en = (c, o = {}) =>
      new T.MeshPhysicalMaterial({
        color: c,
        roughness: 0.34,
        clearcoat: 0.7,
        clearcoatRoughness: 0.2,
        ...o,
      }),
    black = en('#0b0b0d'),
    ivory = en(BRAND.ivory),
    orange = en(BRAND.orange),
    grey = en(BRAND.grey),
    navy = en('#10265c'),
    white = en('#f2f5fa'),
    golden = en('#f0a51e', { metalness: 0.35 }),
    add = (ge, m, p = g) => {
      const o = mesh(ge, m);
      p.add(o);
      return o;
    };
  // forward, right and up as the camera at this stop has them
  const q = (d, x, y) => V(-25 - 0.981 * d + 0.195 * x, y, 57.5 - 0.195 * d - 0.981 * x),
    yaw = Math.atan2(0.981, 0.195);
  /* the bomb on its enamel disc */
  const seat = q(...at2.seat),
    wheel = new T.Group();
  wheel.position.copy(q(...at2.wheel));
  wheel.scale.setScalar(at2.k * 0.92);
  wheel.rotation.y = yaw;
  g.add(wheel);
  add(at(can(2.25, 2.25, 0.16, 56, false), 0, 0, 0, PI / 2), ivory, wheel);
  add(at(can(1.98, 1.98, 0.2, 56, false), 0, 0, 0.02, PI / 2), orange, wheel);
  add(
    join([
      at(box(0.4, 3.4, 0.4), -1.6, -2.4, -0.3),
      at(box(0.4, 3.4, 0.4), 1.6, -2.4, -0.3),
      at(box(4, 0.3, 0.5), 0, -2.4, -0.3),
    ]),
    M.iron,
    wheel,
  );
  const D = bomb({ fine: 1 }),
    B = new T.Group();
  B.position.copy(seat);
  B.rotation.y = yaw;
  B.scale.setScalar(1.2 * at2.k);
  g.add(B);
  add(D.body, black, B);
  add(D.cap, grey, B);
  add(D.fuse, ivory, B);
  const star = add(at(D.star, -D.end.x, -D.end.y, 0), new T.MeshBasicMaterial({ color: '#fff6e0' }), B);
  star.position.set(D.end.x, D.end.y, 0);
  add(D.crack, ivory, B);
  const cradle = new T.Group();
  cradle.position.copy(seat);
  cradle.rotation.y = yaw;
  cradle.scale.setScalar(at2.k);
  g.add(cradle);
  add(
    join([
      at(new T.TorusGeometry(1.0, 0.12, 6, 30), 0, -0.9, 0, PI / 2),
      ...[0, 1, 2, 3].map((i) =>
        at(
          can(0.09, 0.13, 1.4, 8, false),
          Math.cos((i * PI) / 2 + 0.8) * 1.05,
          -1.55,
          Math.sin((i * PI) / 2 + 0.8) * 1.05,
        ),
      ),
      at(box(3.2, 0.5, 2.6, 0.05, 1), 0, -2.3, 0),
    ]),
    M.iron,
    cradle,
  );
  /* the hoist and its letters */
  const S = 1.36,
    hang = new T.Group(),
    top = q(...at2.hang);
  hang.position.copy(top);
  hang.rotation.y = yaw;
  hang.scale.setScalar(tall ? 0.48 : at2.k);
  g.add(hang);
  const chains = add(
    join([
      at(box(8.6, 0.3, 3.4, 0.05, 1), 0, -9.22, 1.6),
      ...[-4.1, 4.1].flatMap((x) =>
        Array.from({ length: 24 }, (_, i) =>
          at(new T.TorusGeometry(0.13, 0.04, 5, 10), x, -3.5 - i * 0.24, 0.7, 0, i % 2 ? PI / 2 : 0),
        ),
      ),
    ]),
    M.iron,
    hang,
  );
  chains.visible = tall;
  add(
    join([
      at(box(9, 0.3, 1.3), 0, -3.35, 0),
      at(box(9, 0.16, 1.5), 0, -3.18, 0),
      ...[-3.9, 3.9].flatMap((x) =>
        Array.from({ length: 13 }, (_, i) =>
          at(new T.TorusGeometry(0.15, 0.045, 5, 10), x, -0.1 - i * 0.25, 0, 0, i % 2 ? PI / 2 : 0),
        ),
      ),
    ]),
    M.iron,
    hang,
  );
  const beam = add(at(box(10, 0.4, 0.5), 0, 0.15, 0, 0, yaw), M.iron);
  beam.position.copy(top);
  const letter = (ch) => {
    const o = new T.Group();
    add(box(S, S, S * 0.8, 0.2, 4), white, o);
    const e = edges(ch),
      k = S * 0.068,
      P = (l) => l.map(([x, y]) => [(x - e.wide / 2) * k, (y - 5) * k]);
    const rim = edges(ch, { grow: 0.8 });
    add(join(rim.outer.map((l) => plate(P(l), 0.05).translate(0, 0, S * 0.4 + 0.035))), golden, o);
    add(
      join(
        e.outer.map((l, i) => plate(P(l), 0.07, i ? [] : e.holes.map(P)).translate(0, 0, S * 0.4 + 0.075)),
      ),
      navy,
      o,
    );
    if (e.holes.length)
      add(
        join(e.holes.map((l) => plate([...P(l)].reverse(), 0.02).translate(0, 0, S * 0.4 + 0.055))),
        golden,
        o,
      );
    hang.add(o);
    return o;
  };
  const fit = Math.min(1, 5 / Math.max(1, tiles.length)), // five letters at full size, or more of them smaller
    blocks = tiles.map(({ letter: c, i, late }) => {
      const o = letter(c);
      o.userData = { i, late, x: 0, y: -2.42, v: 0, a: 0 };
      o.scale.setScalar(fit);
      return o;
    });
  let long = 0,
    spread = 0;
  /* Botch and Fetch, who are not careful */
  const two = duo({ mat: en('#ffffff', { vertexColors: true, roughness: 0.5 }) }),
    F = two.group;
  F.position.copy(q(...at2.crew));
  F.scale.setScalar(tall ? 0.6 : 0.82);
  F.rotation.y = yaw + 0.35;
  g.add(F);
  const sparks = new Sparks(w, 900, { gravity: -7, drag: 1.1, soft: 0.7 }),
    puff = new Sparks(w, 260, { glow: false, gravity: 0.7, drag: 1.8, soft: 1 });
  w.scene.add(sparks.mesh, puff.mesh);
  const flash = (w.forge = new T.PointLight('#ff9a4a', 0, 0, 1));
  flash.position.copy(q(...at2.light));
  w.scene.add(flash);
  const casting = new Casting(cradle, en('#e4b040', { metalness: 0.32 }), golden, M.iron, sparks);
  if (tall) {
    casting.group.scale.setScalar(0.77);
    casting.group.position.y = 0.62;
  }
  let fuse = -1,
    boom = 0,
    gone = 0,
    jump = 0,
    idle = 0;
  const st = {
    bomb: B,
    move(up, small) {
      if (up === tall && small === compact) return;
      compact = small;
      tall = up;
      at2 = layout(up);
      seat.copy(q(...at2.seat));
      top.copy(q(...at2.hang));
      wheel.position.copy(q(...at2.wheel));
      wheel.scale.setScalar(at2.k * 0.92);
      B.position.copy(seat);
      B.scale.setScalar(1.2 * at2.k);
      cradle.position.copy(seat);
      cradle.scale.setScalar(at2.k);
      hang.position.copy(top);
      hang.scale.setScalar(up ? 0.48 : at2.k);
      chains.visible = up;
      beam.position.copy(top);
      F.position.copy(q(...at2.crew));
      F.scale.setScalar(up ? 0.6 : 0.82);
      flash.position.copy(q(...at2.light));
      casting.group.scale.setScalar(up ? 0.77 : 1);
      casting.group.position.y = up ? 0.62 : 0.03;
    },
    light() {
      if (casting.group.visible) {
        casting.feed(w.still);
        jump = w.still ? 0 : 1;
        if (w.still) w.redraw();
        return;
      }
      if (fuse < 0 && !gone) {
        fuse = 0;
        if (w.still) st.bang();
      }
    },
    bang() {
      fuse = -1;
      boom = 1;
      gone = w.still ? 0 : 3.4;
      jump = 1;
      w.shake = 1;
      long = 1 - long;
      say(
        !after
          ? 'Bang.'
          : long
            ? `Bang. ${before} has become ${after}.`
            : `Bang. ${after} is ${before} again.`,
      );
      w.boomed?.();
      if (w.still) {
        jump = boom = w.shake = 0;
        spread = long;
        place(1);
        w.redraw();
        return;
      }
      const p = B.position;
      for (let i = 0; i < 420; i++) {
        const a = r() * TAU,
          z = r() * 2 - 1,
          k = Math.sqrt(1 - z * z),
          v = 3 + r() * 13;
        sparks.add(
          p.x,
          p.y,
          p.z,
          Math.cos(a) * k * v,
          z * v + 2.5,
          Math.sin(a) * k * v,
          0.5 + r() * 1.3,
          0.03 + r() * 0.07,
          7,
          2.6 + r() * 2,
          0.5,
        );
      }
      for (let i = 0; i < 60; i++) {
        const a = r() * TAU,
          v = r() * 3.4,
          l = 0.05 + r() * 0.13;
        puff.add(
          p.x,
          p.y,
          p.z,
          Math.cos(a) * v,
          r() * 2.6,
          Math.sin(a) * v,
          1.6 + r() * 2,
          0.7 + r() * 1.2,
          l * 2.1,
          l * 1.5,
          l * 1.05,
        );
      }
    },
  };
  const place = (e) => {
    spread += (long - spread) * e;
    const n = mix(before.length, after.length, spread);
    for (const o of blocks) {
      const q2 = o.userData,
        x = (q2.i - (n - 1) / 2) * (S + 0.12) * fit;
      if (!q2.late) {
        o.position.set(mix(q2.x, x, e), -2.42 + q2.y2, 0);
        q2.x = o.position.x;
      } else {
        o.visible = spread > 0.02;
        o.position.set(x, -2.42 + q2.y2 + (1 - spread) * 6.5, 0);
        o.rotation.z = (1 - spread) * (q2.i % 2 ? 2 : -2.6);
      }
    }
  };
  for (const o of blocks) o.userData.y2 = 0;
  place(1);
  const select = ({ app, d }) => {
    const other = app && app !== game;
    say('');
    fuse = -1;
    long = spread = idle = gone = boom = 0;
    jump = w.still || !d ? 0 : 0.96;
    B.visible = wheel.visible = !other;
    B.position.copy(seat);
    B.rotation.z = 0;
    for (const o of blocks) {
      o.visible = !other;
      o.userData.y2 = 0;
    }
    if (!other) place(1);
    // At the start the brass already stands on the altar. A selection
    // tips it into the fire and brings the next casting up in its place.
    casting.select(other ? app : null, d || 1, w.still || !d);
    document.querySelector('[data-fuse]').textContent = other ? 'Stoke the fire' : 'Light the fuse';
  };
  if (apps.app !== game) select({ app: apps.app });
  else casting.group.visible = false;
  let pending = 0;
  const unbind = apps.onFrame((change) => {
    select(change);
    if (!w.still) return;
    if (!w.soft) return w.redraw();
    // The metal casting can wait a frame on software. The words are ready now.
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (change.app === apps.app) w.redraw();
    });
  });
  w.signal.addEventListener(
    'abort',
    () => {
      unbind();
      if (pending) cancelAnimationFrame(pending);
    },
    { once: true },
  );
  w.every((dt, u) => {
    if (u < 3.3 || u > 4.8) {
      flash.intensity = 0;
      return;
    }
    const t = w.t;
    idle += dt;
    if (!casting.group.visible && !w.still && u > 3.75 && u < 4.3 && fuse < 0 && !gone && idle > 9) {
      idle = 0;
      fuse = 0;
    }
    if (fuse >= 0) {
      fuse += dt / 1.7;
      idle = 0;
      const e = V(D.end.x, D.end.y, 0)
        .multiplyScalar(1.2 * at2.k)
        .applyAxisAngle(Y, yaw)
        .add(B.position);
      for (let i = 0; i < 3; i++)
        sparks.add(
          e.x,
          e.y,
          e.z,
          (r() - 0.5) * 3,
          r() * 3,
          (r() - 0.5) * 3,
          0.3 + r() * 0.4,
          0.03 + r() * 0.03,
          8,
          4,
          1,
        );
      if (fuse > 1) st.bang();
    }
    if (gone > 0) {
      gone = Math.max(0, gone - dt);
      const k = clamp(1 - gone / 1.2);
      B.visible = gone < 1.2;
      B.position.y = seat.y + (1 - k) * (1 - k) * 7;
      B.rotation.z = (1 - k) * 0.8;
    }
    boom = Math.max(0, boom - dt * 1.6);
    star.rotation.z = t * (fuse >= 0 ? 9 : 0.6);
    star.scale.setScalar((fuse >= 0 ? 1.35 : 1) + 0.12 * Math.sin(t * 13));
    flash.intensity =
      (17 + Math.sin(t * 9) * 0.8 + (fuse >= 0 ? 12 : 0) + boom * boom * 420) *
      smooth(3.3, 3.6, u) *
      smooth(4.8, 4.5, u);
    hang.rotation.x = Math.sin(t * 1.1) * 0.012 + boom * 0.16 * Math.sin(t * 9);
    for (const o of blocks) o.userData.y2 = Math.abs(Math.sin(t * 12 + o.userData.i)) * boom * 0.5;
    if (casting.group.visible) {
      casting.draw(dt, w.still);
      flash.intensity *= 1 + 1.1 * casting.heat;
    } else if (!w.still) place(Math.min(1, dt * 5));
    jump = Math.max(0, jump - dt * 0.9);
    const j = jump > 0 ? Math.sin(jump * PI) : 0;
    F.position.y = at2.crew[2] + j * 0.7;
    two.tick(dt, fuse >= 0 || jump > 0 ? 1 : 0);
    if (w.pointing()) two.bot.look(clamp(w.mouse.px + 0.7, -1, 1), 0);
  });
  return st;
}
