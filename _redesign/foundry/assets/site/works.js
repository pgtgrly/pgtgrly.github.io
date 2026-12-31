/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands between the boxes: the drop hammer, the tank, and the wheel. Each has bones of its own, a clock of its own, and
// says what it throws about.
import { aim, clay, stand } from './clay.js';
import { CLAY, HOOK } from './boxes.js';
import { BRICK, chain, DARK, PAINT, RUST, STEEL } from './hall.js';
import { TAU, clip, cos, ease, max, min, mix, sin } from './paintbox.js';

const PI2 = Math.PI / 2;
const bright = ['#8f949f', { metal: 0.9, rough: 0.22, dirt: 0.35 }],
  hot = ['#2a1a16', { rough: 0.8, heat: 1, dirt: 1 }],
  stripe = ['#e8a524', { rough: 0.5, metal: 0.05, dirt: 0.7 }];

/* ---- a hammer as wide as the window ---- */
// x: its middle, y: the top of the anvil, w: how wide the head is
export function hammer(k, solid, { x, y, w, high }) {
  const { e } = k,
    c = clay(),
    bones = solid.bones(),
    head = 168 * e,
    lift = 215 * e,
    back = -112 * e, // it stands behind the boxes
    bar = { w: w * 0.44, flat: 26 * e, tall: 58 * e };
  const set = (i, m) => bones.set(m, i * 12);
  // what stands still: anvil, foot, two slides, a beam above
  c.paint(...DARK);
  c.at([x, y - 40 * e, back - 10 * e], () => c.box(w * 0.66, 80 * e, 190 * e, 9 * e));
  c.at([x, y - 118 * e, back - 20 * e], () => c.box(w * 0.9, 80 * e, 250 * e, 10 * e));
  c.paint(...bright);
  c.at([x, y - 5 * e, back - 10 * e], () => c.box(w * 0.6, 12 * e, 170 * e, 3 * e));
  c.paint(...RUST);
  c.at([x, y - 176 * e, back + 20 * e], () => c.box(w * 1.25, 40 * e, 330 * e, 6 * e));
  for (const s of [-1, 1]) {
    c.paint(...PAINT);
    c.at([x + s * w * 0.545, y - 170 * e + (high + 170 * e) / 2, back - 60 * e], () =>
      c.box(44 * e, high + 170 * e, 110 * e, 6 * e),
    );
    c.paint(...bright);
    c.at([x + s * w * 0.515, y - 170 * e + (high + 170 * e) / 2, back], () =>
      c.box(12 * e, high + 170 * e, 26 * e, 2 * e),
    );
    c.paint(...STEEL);
    for (let i = 0; i < 9; i++)
      c.at([x + s * w * 0.545, y + (-130 + i * 80) * e, back - 2 * e], () => c.ball(6 * e, 6 * e, 4 * e, 8));
  }
  c.paint(...PAINT);
  c.at([x, y + high - 40 * e, back - 60 * e], () => c.box(w * 1.2, 90 * e, 140 * e, 8 * e));
  c.paint(...RUST);
  c.at([x, y + high + 90 * e, back - 60 * e], () => c.rod(74 * e, 170 * e, 20));
  // the head
  c.on(1).paint(...STEEL);
  c.at([0, head / 2 + 26 * e, 0], () => c.box(w, head, 176 * e, 12 * e));
  c.paint(...stripe);
  const n = 9;
  for (let i = 0; i < n; i++)
    c.at([(-0.5 + (i + 0.5) / n) * w * 0.94, 62 * e, 89 * e], { turn: [0, 0, 0.55] }, () => c.box((w / n) * 0.42, 40 * e, 4 * e)); // prettier-ignore
  c.paint(...DARK);
  c.at([0, 134 * e, 90 * e], () => c.box(w * 0.5, 58 * e, 8 * e, 3 * e));
  for (const s of [-1, 1])
    for (const h of [40, 172]) c.at([s * w * 0.46, h * e, 88 * e], () => c.ball(8 * e, 8 * e, 6 * e, 8));
  c.paint(...bright);
  c.at([0, 13 * e, 0], () => c.box(w * 0.62, 26 * e, 130 * e, 4 * e));
  c.at([0, head + 326 * e, 0], () => c.rod(25 * e, 600 * e, 16));
  // the bar that is being struck
  c.on(2).paint(...hot);
  c.box(bar.w, 1, 1, 0.26);
  const lump = solid.lump(c, { bones, from: -(y + 800 * e), to: -(y - 210 * e) });
  const q = {
    lumps: [lump],
    x,
    y,
    w,
    bar,
    back, // prettier-ignore
    t: 1.2,
    blows: 0,
    heat: 0.64,
    height: 1, // of the head
    floor: y - 156 * e,
    shock: 0,
    tall: 1,
    strike: false,
    // one round takes 2.7 seconds: up, a moment's rest, down
    step(dt) {
      const was = q.t;
      q.strike = false;
      q.t += dt;
      if (q.t >= 2.7) {
        q.t -= 2.7;
        q.strike = true;
        q.blows++;
        q.shock = 1;
        q.heat = 0.98;
        q.tall = 0;
      }
      const t = q.t;
      q.height = t < 0.12 ? 0.03 * sin((t / 0.12) * Math.PI) : t < 1.75 ? ease((t - 0.12) / 1.5) : t < 2.5 ? 1 : 1 - ((t - 2.5) / 0.2) ** 2; // prettier-ignore
      q.tall = t < 0.5 ? 0 : ease((t - 0.7) / 0.6);
      q.heat += (0.64 - q.heat) * min(1, dt * 1.3);
      q.shock *= Math.exp(-dt * 6);
      return was;
    },
    now() {
      q.t = max(q.t, 2.5);
    },
    pose() {
      const thick = mix(bar.flat, bar.tall, q.tall),
        low = max(q.height * lift, 0);
      set(1, stand([x, y + thick * (q.tall > 0.02 && q.height < 0.2 ? 1 : 1) + low, back - 4 * e]));
      set(2, [1, 0, 0, x, 0, thick, 0, y + thick / 2, 0, 0, mix(bar.tall, bar.flat, q.tall) + 20 * e, back]);
      lump.warm = q.heat;
    },
  };
  q.pose();
  return q;
}

/* ---- the tank ---- */
export function tank(k, solid, { x, y, w, h }) {
  const { e } = k,
    c = clay(),
    bones = solid.bones(),
    set = (i, m) => bones.set(m, i * 12),
    top = y + h / 2,
    size = min(h * 0.4, w * 0.3);
  c.paint(...PAINT);
  for (const s of [-1, 1])
    c.at([x + s * (w / 2 + 7 * e), y, -50 * e], () => c.box(18 * e, h + 34 * e, 150 * e, 4 * e));
  c.at([x, y - h / 2 - 9 * e, -50 * e], () => c.box(w + 32 * e, 20 * e, 150 * e, 4 * e));
  c.at([x, top + 9 * e, 18 * e], () => c.box(w + 32 * e, 15 * e, 20 * e, 4 * e));
  c.paint(...STEEL);
  for (let i = 0; i < Math.round(w / (30 * e)); i++)
    for (const v of [y - h / 2 - 9 * e, top + 9 * e])
      c.at([x - w / 2 + (i + 0.5) * 30 * e, v, 29 * e], () => c.ball(4 * e, 4 * e, 3 * e, 7));
  c.paint(...BRICK);
  for (const s of [-1, 1]) c.at([x + s * w * 0.36, y - h / 2 - 66 * e, -50 * e], () => c.box(60 * e, 100 * e, 130 * e, 5 * e)); // prettier-ignore
  // a rail above it, with a small crane that rolls on it
  c.paint(...stripe);
  c.at([x, top + 262 * e, -56 * e], () => c.box(k.W * 1.6, 26 * e, 40 * e, 3 * e));
  c.on(1).paint(...DARK);
  c.at([0, 262 * e, 0], () => c.box(86 * e, 44 * e, 70 * e, 6 * e));
  for (const s of [-1, 1])
    c.at([s * 30 * e, 288 * e, 24 * e], { turn: [PI2, 0, 0] }, () => c.rod(13 * e, 14 * e, 14));
  c.on(2).paint(...bright);
  chain(c, 0, 520 * e, 34 * e, 0, 7 * e, 2.2 * e, e);
  c.paint(...HOOK).at([0, 24 * e, 0], () => c.ring(11 * e, 4 * e, 14, 6));
  // a bell, as it comes out of the sand
  c.on(3).paint(...hot);
  c.lathe([[0, 1], [0.12, 0.99], [0.22, 0.93], [0.3, 0.78], [0.34, 0.52], [0.42, 0.3], [0.56, 0.12], [0.6, 0.02], [0.57, 0], [0.46, 0.06], [0, 0.1]].map(([a, b]) => [a * size, (b - 1) * size]), 22); // prettier-ignore
  c.at([0, -size * 1.0, 0], () => c.ball(size * 0.11, size * 0.13, size * 0.11, 10));
  c.at([0, 4 * e, 0], () => c.ring(8 * e, 4.5 * e, 12, 6));
  const bell = solid.lump(c, { bones, from: -(top + 340 * e), to: -(y - h / 2 - 120 * e) });
  const q = {
    lumps: [bell],
    x,
    y,
    w,
    h,
    top,
    size, // prettier-ignore
    t: 0,
    heat: 0.9,
    deep: -1,
    dip: 0, // how much of the bell is in the water
    boil: 0,
    splash: false,
    floor: y - h / 2 - 116 * e,
    // comes along the rail, hot; goes down; is lifted out, dark, and rolls away
    step(dt) {
      const was = q.dip;
      q.t = (q.t + dt) % 8.2;
      const t = q.t;
      q.deep =
        t < 1.3 ? 0 : t < 1.9 ? ease((t - 1.3) / 0.6) : t < 5 ? 1 : t < 6.3 ? 1 - ease((t - 5) / 1.3) : 0;
      q.side = t < 1.1 ? -(1 - ease(t / 1.1)) : t > 6.5 ? ease((t - 6.5) / 1.6) : 0;
      q.dip = clip(q.deep * 1.5 - 0.32);
      q.splash = q.dip > 0 && was <= 0 && t < 3;
      if (t < 1.3) q.heat = 1;
      else if (q.dip > 0.4) q.heat += (0.22 - q.heat) * min(1, dt * 0.55);
      q.boil +=
        ((q.dip > 0.3 && t < 4.9 ? clip(q.heat * 1.5) : 0) - q.boil) * min(1, dt * (q.dip > 0.3 ? 9 : 1.2));
      q.pose();
    },
    now() {
      if (q.t < 1.3) q.t = 1.3;
      else if (q.t > 5) q.t = 0;
    },
    pose() {
      const px = x + (q.side ?? 0) * k.W * 0.95,
        hang = top + mix(92 * e + size * 0.55, -h * 0.16, max(q.deep, 0)),
        swing = 0.05 * sin(q.t * 3.1) * (1 - max(q.deep, 0) * 0.7);
      q.bell = [px, hang - size * 0.5];
      set(1, stand([px, top, -56 * e]));
      set(2, stand([px, hang, -56 * e], { turn: [0, 0, swing * 0.4] }));
      set(3, stand([px, hang, -56 * e], { turn: [0, 0, swing] }));
      bell.warm = q.heat;
    },
  };
  q.pose();
  return q;
}

/* ---- the wheel ---- */
export function wheel(k, solid, { x, y, r, many }) {
  const { e } = k,
    c = clay(),
    bones = solid.bones(),
    deep = 74 * e,
    n = many;
  // two frames that carry it
  c.paint(...PAINT);
  for (const z of [-deep - 34 * e]) {
    for (const s of [-1, 1])
      c.at([x + s * r * 0.4, y - r * 0.62, z], { turn: [0, 0, s * 0.56] }, () => c.box(30 * e, r * 1.5, 22 * e, 4 * e)); // prettier-ignore
    c.at([x, y - r * 0.72, z], () => c.box(r * 1.1, 20 * e, 20 * e, 3 * e));
  }
  c.on(1);
  const inner = r * 0.79;
  for (const z of [-deep / 2, deep / 2]) {
    c.paint(...STEEL);
    c.at([0, 0, z], () => c.ring(r * 0.995, 5.5 * e, 48, 6));
    c.at([0, 0, z], () => c.ring(inner, 6 * e, 40, 6));
    c.paint(...RUST);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      c.at([sin(a) * inner * 0.5, cos(a) * inner * 0.5, z], { turn: [0, 0, -a] }, () => c.box(13 * e, inner, 8 * e, 2 * e)); // prettier-ignore
    }
  }
  c.paint(...DARK);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      m = (r + inner) / 2,
      long = ((TAU * m) / n) * 0.9;
    // a bucket: its floor, and the board that keeps the iron in on the way down
    c.at([sin(a) * inner, cos(a) * inner, 0], { turn: [0, 0, -a] }, () => c.box(long, 5 * e, deep, 1.5 * e));
    c.at([sin(a) * m, cos(a) * m, 0], { turn: [0, 0, -a] }, () => c.at([long / 2, 0, 0], { turn: [0, 0, -0.35] }, () => c.box(5 * e, r - inner + 4 * e, deep, 1.5 * e))); // prettier-ignore
  }
  c.paint(...bright).at([0, 0, 0], { turn: [PI2, 0, 0] }, () => c.rod(17 * e, deep * 2.1, 16));
  c.paint(...stripe).at([0, 0, deep / 2 + 4 * e], { turn: [PI2, 0, 0] }, () => c.rod(42 * e, 14 * e, 18));
  c.paint(...DARK);
  for (let i = 0; i < 6; i++)
    c.at([sin((i / 6) * TAU) * 30 * e, cos((i / 6) * TAU) * 30 * e, deep / 2 + 13 * e], () => c.ball(4.5 * e, 4.5 * e, 3 * e, 7)); // prettier-ignore
  const lump = solid.lump(c, { bones, from: -(y + r * 1.2), to: -(y - r * 1.5) });
  const q = {
    lumps: [lump],
    x,
    y,
    r,
    inner,
    n,
    deep, // prettier-ignore
    a: 0,
    speed: 0,
    load: new Float32Array(n), // how much iron each bucket has
    heat: new Float32Array(n),
    dropped: 0,
    // iron: true while the stream falls on it
    step(dt, iron) {
      let pull = 0;
      q.dropped = 0;
      for (let i = 0; i < n; i++) {
        const a = (((i / n) * TAU + q.a) % TAU) + (q.a < 0 ? TAU : 0),
          b = a % TAU; // 0 above, clockwise
        if (iron && b < TAU / n + 0.06) {
          q.load[i] = min(1, q.load[i] + dt * 2.6);
          q.heat[i] = 0.86;
        }
        if (b > 2.25 && b < 5 && q.load[i] > 0) {
          q.load[i] = max(0, q.load[i] - dt * 2.4);
          q.dropped = max(q.dropped, 1);
        }
        q.heat[i] += (0.5 - q.heat[i]) * dt * 0.42;
        pull += q.load[i] * sin(b);
      }
      q.speed += (pull * 0.62 - q.speed * 1.25 - 0.05 * Math.sign(q.speed)) * dt;
      q.a = (q.a + q.speed * dt) % (TAU * 60);
      q.pose();
    },
    push(by) {
      q.speed += by;
    },
    pose: () => bones.set(stand([x, y, -10 * e], { turn: [0, 0, -q.a] }), 12),
  };
  q.pose();
  return q;
}

/* ---- the troughs between two boxes, and what holds them up ---- */
export function trough(k, c, places) {
  const { e } = k;
  for (let i = 0; i + 1 < places.length; i++) {
    const [a, b] = [places[i], places[i + 1]],
      d = [0, 1, 2].map((j) => b[j] - a[j]),
      long = Math.hypot(...d),
      yaw = Math.atan2(d[0], d[2]),
      lift = -Math.asin(d[1] / long);
    c.at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { turn: [lift, yaw, 0] }, () => {
      c.paint(...DARK);
      c.at([0, -17 * e, 0], () => c.box(48 * e, 7 * e, long, 2 * e));
      for (const s of [-1, 1]) c.at([s * 23 * e, -6 * e, 0], () => c.box(5 * e, 26 * e, long, 2 * e));
      c.paint(...CLAY);
      for (const s of [-1, 1]) c.at([s * 17 * e, -6 * e, 0], { turn: [0, 0, s * 0.35] }, () => c.box(9 * e, 21 * e, long, 3 * e)); // prettier-ignore
      c.at([0, -12 * e, 0], () => c.box(30 * e, 5 * e, long, 1 * e));
      c.paint(...STEEL);
      const n = max(2, Math.round(long / (90 * e)));
      for (let j = 0; j < n; j++) c.at([0, -8 * e, ((j + 0.5) / n - 0.5) * long], () => c.box(56 * e, 32 * e, 6 * e, 2 * e)); // prettier-ignore
    });
  }
}
// a chain from one place to another: [x, y, z]
export function tied(k, c, a, b, r = 6.5) {
  const { e } = k,
    d = b.map((v, i) => v - a[i]),
    long = Math.hypot(...d),
    n = max(1, Math.round(long / (r * 2.5 * e)));
  c.paint(...DARK);
  for (let i = 0; i < n; i++) {
    const m = aim(
      a.map((v, j) => v + (d[j] * (i + 0.5)) / n),
      d,
      1,
    );
    c.put(m, () => c.at([0, 0, 0], { turn: [0, i % 2 ? 1.35 : 0.2, 0], big: [1, 1.55, 1] }, () => c.ring(r * e, r * 0.31 * e, 10, 5))); // prettier-ignore
  }
}
// and a brace of steel
export function brace(k, c, a, b, r = 5) {
  const d = b.map((v, i) => v - a[i]);
  c.paint(...RUST);
  c.put(
    aim(
      a.map((v, i) => v + d[i] / 2),
      d,
      1,
    ),
    () => c.box(r * 2 * k.e, Math.hypot(...d), r * 2 * k.e, 1.5 * k.e),
  );
}
