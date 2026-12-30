/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third side: a glazed bird over the drum that makes it sing. A comb is plucked by the pins on the drum. Somebody scratches at
// the steel from behind, and it shows.
import { rgb } from './metal.js';
import { clip, sin, cos, min, max, abs, exp, random, TAU } from './art.js';
import { INK } from './lock.js';
import { BRUSHED, SUNRAY } from './finish.js';

const GOLD = '#f2bd62',
  DRUM = [0, 96, 268, 84], // its middle, how long it is, and how thick
  TEETH = 20,
  DIAL = [0, -56, 90]; // the glazed night behind the bird
const cell = (t, p, ink, up = 0.6, wire = 1.4) => {
  t.line(p, wire * 2, GOLD, min(1, up + 0.14), 0.94);
  t.fill(p, ink, up, -0.95);
};

export function makeBird(book, fine) {
  const o = {},
    how = { fine, reach: 3.4, steep: 1.7, hollow: 4 };
  const wash = (t, x, y, X, Y, ...inks) => {
    const g = t.ink.createLinearGradient(x, y, X, Y);
    inks.forEach((c, i) => g.addColorStop(i / (inks.length - 1), c));
    return g;
  };
  // it looks to the left. 0, 0 is where its feet hold the branch
  o.body = book.make(
    210,
    130,
    (t) => {
      // long feathers behind
      for (const [i, [X, Y, w]] of [
        [98, 48, 8],
        [92, 58, 8],
        [82, 40, 7],
      ].entries())
        cell(
          t,
          `M22 6C44 ${10 + i * 4} 70 ${Y - 18} ${X} ${Y}C${X - 8} ${Y + w} 48 ${28 + i * 5} 16 ${20 + i * 2}Z`,
          wash(t, 20, 0, 98, 50, ['#1f7fc0', '#5a3bb0', '#17a093'][i], ['#123a7c', '#2b1c70', '#0d5a63'][i]),
          0.4 + i * 0.07,
        );
      const p = 'M-48 -26C-36 -50 0 -46 20 -22C38 -2 36 20 14 26C-16 34 -52 18 -48 -26Z';
      cell(t, p, wash(t, -40, -40, 20, 30, '#3fd8c4', '#1496ae', '#1b4fa0'), 0.62, 1.8);
      t.fill(p, null, t.dome(-8, -10, 52, 0.95, 0.3, -0.95));
      // breast, feather by feather
      cell(
        t,
        'M-48 -26C-44 -34 -34 -34 -26 -26C-30 -4 -16 16 6 27C-20 32 -52 16 -48 -26Z',
        wash(t, -44, -30, -10, 28, '#ffcf6a', '#f58a2c', '#d2402c'),
        0.8,
        1.2,
      );
      for (let k = 0; k < 4; k++)
        t.line(`M${-46 + k * 3} ${-14 + k * 9}q7 6 ${15 + k * 2} 1`, 1.1, GOLD, 0.98, 0.94);
    },
    how,
  );
  o.head = book.make(
    76,
    70,
    (t) => {
      // the beak's upper half and a crest
      for (const [x, y, a] of [
        [10, -22, 0.5],
        [16, -18, 0.95],
        [4, -25, 0.1],
      ])
        t.at(x, y, a, 1, () => cell(t, 'M-4 4C-6 -8 -2 -16 2 -20C6 -14 6 -4 4 4Z', '#6a45d0', 0.6, 1));
      cell(t, 'M-20 -4C-28 -5 -34 0 -36 4C-30 5 -24 5 -18 4Z', '#ffca57', 0.7, 1);
      const p = 'M-22 0C-22 -18 -6 -26 8 -22C24 -17 26 4 18 14C8 26 -20 20 -22 0Z';
      cell(t, p, wash(t, -14, -22, 14, 18, '#55e3cd', '#1ba0b4', '#1c5cad'), 0.7, 1.6);
      t.fill(p, null, t.dome(-2, -4, 28, 0.98, 0.4, -0.95));
      cell(
        t,
        'M-22 0C-20 -8 -8 -9 0 -4C6 2 0 12 -6 15C-16 14 -22 8 -22 0Z',
        wash(t, -20, -6, 0, 14, '#fff6d8', '#ffc46a'),
        0.9,
        1,
      );
      t.disc(-6, -3, 5.4, GOLD, 1, 0.95);
      t.disc(-6, -3, 4, '#140b1e', 0.8, -1);
      t.disc(-7.4, -4.6, 1.3, '#ffffff', 1, -1);
    },
    how,
  );
  o.beak = book.make(24, 14, (t) => cell(t, 'M9 -3C0 -4 -6 -3 -9 -1C-4 4 4 5 9 3Z', '#f0a03c', 0.6, 0.9), {
    fine,
    reach: 1.8,
  });
  // a wing, held at its left end
  o.wing = book.make(
    120,
    72,
    (t) => {
      for (let i = 5; i >= 0; i--) {
        const a = -0.1 + i * 0.13,
          l = 98 - i * 9;
        t.at(-48, -14, a, 1, () =>
          cell(
            t,
            `M0 -4C${l * 0.4} -13 ${l * 0.8} -9 ${l} 2C${l * 0.8} 9 ${l * 0.3} 9 0 6Z`,
            wash(t, 0, 0, l, 0, '#7a55e0', '#4531b4', '#1f8fd0'),
            0.35 + i * 0.05,
            1,
          ),
        );
      }
      for (let i = 4; i >= 0; i--)
        t.at(-48, -13, -0.02 + i * 0.17, 1, () =>
          cell(
            t,
            'M0 -4C16 -11 36 -8 46 1C36 8 14 9 0 6Z',
            wash(t, 0, 0, 46, 0, '#33c9c0', '#1486b8'),
            0.66 + i * 0.04,
            1,
          ),
        );
      cell(
        t,
        'M-56 -14C-52 -28 -30 -28 -20 -18C-22 -4 -38 2 -52 -4Z',
        wash(t, -54, -24, -24, 0, '#ffd67a', '#f08a32'),
        0.94,
        1.1,
      );
    },
    how,
  );
  // a branch of gold, with leaves of glaze and red berries
  o.branch = book.make(
    250,
    70,
    (t) => {
      const p = 'M-118 18C-70 2 -30 14 10 6C50 -4 80 2 118 -14';
      t.line(p, 9, '#c4823a', 0.5, 0.85);
      t.line(p, 5, '#f3bf68', 0.85, 0.95);
      const leaf = (x, y, a, k, ink) =>
        t.at(x, y, a, k, () => {
          cell(t, 'M0 0C6 -13 22 -15 34 -4C24 7 8 9 0 0Z', ink, 0.7, 1);
          t.line('M2 -1L29 -4', 1, GOLD, 0.95, 0.9);
        });
      leaf(-84, 6, -0.9, 0.9, '#1f9a6a');
      leaf(-92, 14, 0.6, 0.8, '#0f6f5c');
      leaf(62, 0, 0.7, 0.9, '#0f6f5c');
      leaf(72, -4, -0.8, 1, '#2bb27a');
      leaf(-52, 8, 0.9, 0.7, '#2bb27a');
      for (const [x, y] of [
        [-68, 18],
        [-60, 24],
        [92, 4],
        [100, 0],
      ]) {
        t.disc(x, y, 6, GOLD, 0.7, 0.95);
        t.disc(x, y, 4.8, '#e0174a', t.dome(x, y, 5, 1, 0.6, -1));
      }
    },
    how,
  );
  o.pin = book.make(9, 9, (t) => t.disc(0, 0, 3.4, '#eef4fa', t.dome(0, 0, 3.6, 1, 0, 0.98)), {
    fine: fine * 1.4,
    reach: 1,
  });
  o.tooth = book.make(
    11,
    50,
    (t) => {
      t.fill('M-4.2 -24H4.2V24H-4.2Z', '#c3d0de', t.rod(-5, 0, 5, 0, 0.3, 0.9, 0.96));
      t.fill('M-4.2 -24H4.2V-19H-4.2Z', '#f4f9ff', 1, 0.98);
    },
    { fine, reach: 1.4 },
  );
  // the key that winds it, like two wings
  o.wind = book.make(
    40,
    84,
    (t) => {
      t.fill('M-7 -9H7V9H-7Z', '#d99a45', t.rod(0, -9, 0, 9, 0.2, 1, 0.94));
      for (const k of [-1, 1]) {
        t.disc(0, k * 24, 15, '#f0b85a', 0.7, 0.95, 16);
        t.disc(0, k * 24, 7.4, '#1c0f22', 0.05, 0.3, 8);
      }
    },
    { fine, reach: 3, steep: 1.8 },
  );
  // three claws, seen from the wrong side of the steel
  o.scratch = book.make(
    76,
    90,
    (t) => {
      for (let i = -1; i <= 1; i++)
        t.line(`M${i * 17 - 8} -34Q${i * 17 + 4} 0 ${i * 17 + 6} 34`, 6.5, '#9fc6c2', 0.9, 0.86);
    },
    { fine, reach: 4.4, steep: 1.5, hollow: 3 },
  );
  return o;
}

export function bird(posts) {
  const dice = random(606),
    pins = [];
  // what it plays: up and down, as somebody would whistle
  for (let k = 0, at = 9; k < 46; k++) {
    at = min(TEETH - 1, max(0, at + [1, 2, -1, 3, -2, -1, 1, -3, 2][(k * 7) % 9]));
    pins.push({ a: (k / 46) * TAU, tooth: at });
    if (k % 4 === 0) pins.push({ a: (k / 46) * TAU, tooth: (at + 12) % TEETH });
  }
  const scars = [
    [-146, -118, 0.3, 0.8],
    [142, -96, -0.5, 0.75],
    [-150, 8, -0.2, 0.7],
    [150, 26, 0.5, 0.8],
  ];
  const st = {
    turn: 0,
    wound: 0,
    sing: 0,
    beak: 0,
    flap: 0,
    blink: 0,
    ring: [],
    pluck: new Float32Array(TEETH),
    clock: 0,
    scars: 0,
  };
  return {
    start() {
      Object.assign(st, { wound: 1.6, clock: 0, scars: 0 });
    },
    done() {
      Object.assign(st, {
        wound: 0,
        sing: 0,
        beak: 0.5,
        flap: 0.25,
        turn: 0.3,
        scars: scars.length,
        clock: 99,
      });
    },
    tap() {
      st.wound = 3.4;
    },
    step(dt, said, s) {
      st.clock += dt;
      st.wound = max(0, st.wound - dt);
      const fast = 0.22 + min(1, st.wound * 1.4) * 1.1 + min(1.6, abs(s?.speed ?? 0)) * 0.7,
        before = st.turn;
      st.turn += dt * fast;
      for (let i = 0; i < TEETH; i++) st.pluck[i] *= exp(-dt * 13);
      for (const p of pins) {
        // the comb takes them at the bottom of the drum
        const was = (p.a + before) / TAU,
          now = (p.a + st.turn) / TAU;
        if (Math.floor(now) > Math.floor(was)) {
          st.pluck[p.tooth] = 1;
          st.sing = min(1, st.sing + 0.8);
          if (st.wound > 0) {
            said?.();
            if (st.ring.length < 5) st.ring.push({ t: 0, a: dice() });
          }
        }
      }
      st.sing *= exp(-dt * 5);
      st.beak += ((st.wound > 0 ? 0.25 + st.sing * 0.75 : st.sing * 0.4) - st.beak) * min(1, dt * 26);
      const beat = st.wound > 0 ? 0.55 + 0.45 * sin(st.clock * 17) : 0.06 + 0.05 * sin(st.clock * 2.1);
      st.flap += (beat - st.flap) * min(1, dt * 18);
      st.ring = st.ring.filter((r) => (r.t += dt) < 1.4);
      st.blink = max(0, st.blink - dt * 7);
      if (dice() < dt * 0.3) st.blink = 1;
      // scratch, scratch. One more every second and a half
      const n = min(scars.length, max(0, (st.clock - 0.7) / 1.5));
      if (Math.floor(n) > Math.floor(st.scars) && !s?.held)
        document.dispatchEvent(new CustomEvent('noise', { detail: 'scratch' }));
      st.scars = n;
    },
    get shiver() {
      return null;
    },
    draw(b, o, p, folk, { calm, t }) {
      scars.forEach(([x, y, a, k], i) => {
        const on = clip((st.scars - i) * 5);
        if (on > 0)
          b.sheet(o.scratch, x + (on < 1 ? sin(on * 30) * 2 : 0), y, {
            turn: a,
            size: k * (0.7 + 0.3 * on),
            alpha: on,
            tint: [0.5, 0.72, 0.7],
          });
      });
      // the dial: a night of blue glaze with gold stars
      const [dx, dy, r] = DIAL;
      b.plate(dx, dy, r * 2 + 28, r * 2 + 28, {
        round: r + 14,
        bevel: 8,
        ink: INK.brass,
        gloss: 0.96,
        shade: 8,
      });
      b.plate(dx, dy, r * 2 + 8, r * 2 + 8, { round: r + 4, bevel: 6, ink: INK.hollow, gloss: -0.6 });
      b.plate(dx, dy, r * 2, r * 2, { round: r, bevel: 0, grain: SUNRAY, ink: rgb('#27408e'), gloss: 0.6 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.26,
          q = r * (i % 2 ? 0.86 : 0.8);
        b.sheet(o.pin, dx + cos(a) * q, dy + sin(a) * q, { size: i % 2 ? 0.8 : 1.2, tint: [1, 0.78, 0.4] });
      }
      // the bird on its branch
      const bob = calm ? 0 : sin(t * 2.1) * 1.4 - st.sing * 2.5,
        fx = 2,
        fy = dy + 44;
      b.sheet(o.branch, fx, fy + 6, { shade: { far: 9, soft: 2.4 } });
      const wing = (far) =>
        b.sheet(
          o.wing,
          fx - 12 + 46 * cos(-st.flap * 1.5 + 0.35) + (far ? -8 : 0),
          fy - 40 + bob + 46 * sin(-st.flap * 1.5 + 0.35),
          {
            turn: -st.flap * 1.5 + 0.35 - 0.1,
            tint: far ? [0.6, 0.6, 0.75] : undefined,
            shade: far ? undefined : { far: 6, soft: 2, alpha: 0.5 },
          },
        );
      if (st.flap > 0.3) wing(true);
      b.sheet(o.body, fx + 8, fy - 25 + bob, { turn: -0.06 - st.sing * 0.04, shade: { far: 11, soft: 2.6 } });
      const hx = fx - 44,
        hy = fy - 64 + bob * 1.4 - st.beak * 3,
        up = st.beak * 0.34;
      b.sheet(o.beak, hx - 24, hy + 8 + st.beak * 3, { turn: up - st.beak * 0.75 });
      b.sheet(o.head, hx, hy, { turn: up, shade: { far: 4, soft: 1.8 } });
      if (st.blink > 0.3)
        b.plate(hx - 6, hy - 3, 11, 11, { round: 5.5, bevel: 3, ink: rgb('#ffcf7a'), gloss: 0.5 });
      wing(false);
      // what it sings flies off in rings
      for (const q of st.ring) {
        const k = q.t / 1.4;
        b.glow(hx - 44 - k * 96, hy - 6 - k * (34 + q.a * 60), 26 + k * 20, 26 + k * 20, {
          ink: [1, 0.78, 0.4],
          alpha: 0.9 * (1 - k),
        });
        b.glow(hx - 44 - k * 96, hy - 6 - k * (34 + q.a * 60), 7, 7, {
          ink: [1, 0.96, 0.82],
          alpha: 1.5 * (1 - k),
        });
      }
      // the drum between its two bearings
      const [x, y, w, h] = DRUM,
        R = h / 2;
      b.fog(x + 6, y + 14, w + 60, h + 40, { soft: 30, round: 26, alpha: 0.7 });
      b.plate(x + w / 2 + 26, y, 50, 11, { bevel: [0, 5], ink: INK.gold, gloss: 0.95, shade: 4 });
      b.sheet(o.wind, x + w / 2 + 36, y, {
        high: 0.35 + 0.65 * abs(cos(st.turn * 2)),
        size: 0.9,
        shade: { far: 5, soft: 2 },
      });
      b.plate(x, y, w, h, { bevel: [0, R], ink: INK.brass, grain: BRUSHED, deep: 0.4, gloss: 0.9 });
      const bands = max(2, min(8, posts));
      for (let i = 0; i <= bands; i++)
        b.plate(x - w / 2 + 6 + (i / bands) * (w - 12), y, 5, h + 5, {
          bevel: [2, R + 2],
          ink: i % bands ? rgb('#b2203c') : INK.gold,
          gloss: 0.94,
        });
      for (const q of pins) {
        const a = q.a + st.turn,
          up_ = cos(a); // 1 at the bottom, where the comb is
        const front = sin(a);
        if (front < 0.02) continue;
        b.sheet(o.pin, x - w / 2 + 20 + (q.tooth / (TEETH - 1)) * (w - 40), y + up_ * R, {
          high: 0.35 + 0.65 * front,
          size: 1.05,
          shade: { far: 2, soft: 0.8, alpha: 0.5 },
        });
      }
      for (const k of [-1, 1]) {
        b.plate(x + k * (w / 2 + 9), y + 6, 20, h + 26, {
          bevel: 5,
          round: 5,
          ink: INK.blued,
          gloss: 0.94,
          shade: 6,
        });
        b.sheet(p.screw, x + k * (w / 2 + 9), y + R + 6, { size: 0.42, turn: k });
        b.sheet(p.ruby, x + k * (w / 2 + 9), y, { size: 0.52 });
      }
      // the comb
      b.plate(x, y + R + 42, w - 10, 20, {
        bevel: [4, 4],
        round: 3,
        ink: rgb('#8fa3ba'),
        grain: BRUSHED,
        deep: 0.4,
        gloss: 0.9,
        shade: 5,
      });
      for (let i = 0; i < TEETH; i++) {
        const bent = st.pluck[i] * sin(st.pluck[i] * 24) * 3;
        const X = x - w / 2 + 20 + (i / (TEETH - 1)) * (w - 40);
        b.sheet(o.tooth, X, y + R + 18 + bent, { high: 0.8, shade: { far: 3, soft: 1, alpha: 0.5 } });
        if (st.pluck[i] > 0.12) b.glow(X, y + R - 2, 30, 30, { ink: [1, 0.8, 0.45], alpha: st.pluck[i] });
      }
      for (const k of [-1, 1])
        b.sheet(p.screw, x + k * (w / 2 - 14), y + R + 42, { size: 0.46, turn: k * 0.7 });
    },
  };
}
