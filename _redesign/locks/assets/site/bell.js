/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first side of the barrel. Botch pushes the bolt back, and each time it runs into a bell: once for every talk.
import { rgb } from './metal.js';
import { botch, fetch, cord } from './folk.js';
import { clip, ease, sin, exp, min, max, mix, random } from './art.js';
import { INK } from './lock.js';
import { SUNRAY, BRUSHED } from './finish.js';

const PACE = 1.25, // seconds from one stroke to the next
  HIT = 0.62, // of that, when the bolt meets the bell
  REACH = 46; // how far the bolt runs
const WELL = [-62, -4];

export function makeBell(book, fine) {
  const o = {};
  const half = (y) => {
    // from the crown at -70 down to the lip at 70
    const k = clip((y + 70) / 140);
    return 14 + 42 * Math.pow(k, 0.62) * (k < 0.16 ? Math.sqrt(k / 0.16) : 1) + 24 * Math.pow(k, 7);
  };
  o.bell = book.make(
    172,
    164,
    (t) => {
      t.turned((y) => (y < -70 ? 9 : 5), -80, -66, '#e8ab55', 0.9);
      t.turned(half, -70, 71, (y) => (y > 60 ? '#ffdf9c' : y > 34 && y < 48 ? '#d98d3c' : '#f3bb66'), 0.94);
      // a band of leaves between two beads
      for (const y of [30, 52]) {
        t.line(
          `M${-half(y) + 1} ${y}Q0 ${y + 5} ${half(y) - 1} ${y}`,
          3,
          '#ffe2a2',
          t.rod(-half(y), 0, half(y), 0, 0.1, 1, 0.98),
        );
        t.line(`M${-half(y) + 1} ${y + 2.6}Q0 ${y + 7.6} ${half(y) - 1} ${y + 2.6}`, 1.2, '#8c4a22');
      }
      for (let i = -5; i <= 5; i++) {
        const a = (i / 5.6) * 1.5,
          x = sin(a) * (half(41) - 3),
          w = Math.cos(a);
        t.at(x, 41 + 5 * w, 0, [max(0.16, w), 1], () => {
          t.fill('M0 7C-6 3 -5 -4 0 -8C5 -4 6 3 0 7Z', '#ffe3a6', 0.98, 0.98);
          t.line('M0 6V-5', 0.9, '#a35c26');
        });
      }
      // the lip seen from a little below
      t.disc(0, 70, half(70) - 1, '#5c2b1c', 0.14, 0.4, 6);
      t.line(`M${-half(70)} 69A${half(70)} 7 0 0 0 ${half(70)} 69`, 2, '#ffedc0', 0.9, 0.98);
    },
    { fine, reach: 2.2, steep: 1.8, hollow: 5 },
  );
  o.clapper = book.make(26, 26, (t) => t.disc(0, 0, 11, '#8f6a52', t.dome(0, 0, 11, 1, 0.1, 0.8)), {
    fine,
    reach: 1.6,
  });
  // the bolt's nose, that meets the bell
  o.nose = book.make(
    40,
    44,
    (t) => {
      t.fill(
        'M18 -19H-2C-14 -17 -18 -8 -18 0C-18 8 -14 17 -2 19H18Z',
        '#dfe9f3',
        t.rod(0, -20, 0, 20, 0.05, 1, 0.97),
      );
      t.fill('M4 -19.6H9V19.6H4Z', '#8f3f34', t.rod(0, -20, 0, 20, 0.02, 0.9, 0.7));
    },
    { fine, reach: 1.6, steep: 1.8 },
  );
  o.ring = book.make(
    128,
    128,
    (t) => {
      const c = t.ink;
      for (let i = 0; i < 9; i++) {
        c.globalAlpha = 0.05 + 0.02 * i;
        c.lineWidth = 9 - i;
        c.strokeStyle = '#ffe2a8';
        c.beginPath();
        c.arc(0, 0, 55, 0, 7);
        c.stroke();
      }
      c.globalAlpha = 1;
    },
    { fine: fine * 0.6 },
  );
  return o;
}

export function bell(talks) {
  const n = max(1, talks),
    st = { t: -1, hits: 0, swing: 0, speed: 0, rings: [], blink: 0 };
  const dice = random(8);
  const it = {
    start() {
      Object.assign(st, { t: -0.35, hits: 0, swing: 0, speed: 0, rings: [] });
    },
    // all strokes are done, and it hangs still
    done() {
      Object.assign(st, { t: 1e6, hits: n, swing: 0, speed: 0, rings: [] });
    },
    tap() {
      if (st.t > n * PACE) {
        st.t = PACE * (n - 1) + PACE * (HIT - 0.2);
        st.hits = n - 1;
      }
    },
    step(dt, said) {
      const before = st.t;
      st.t += dt;
      const k = Math.floor((st.t - HIT * PACE) / PACE);
      if (k >= 0 && k < n && k > Math.floor((before - HIT * PACE) / PACE)) {
        st.hits = k + 1;
        st.speed -= 3.1;
        st.rings.push(0);
        said?.(k);
      }
      st.speed += (-st.swing * 30 - st.speed * 1.1) * dt;
      st.swing += st.speed * dt;
      st.rings = st.rings.map((r) => r + dt).filter((r) => r < 1.3);
      st.blink = max(0, st.blink - dt * 6);
      if (dice() < dt * 0.28) st.blink = 1;
    },
    // how hard the plate shivers from the last stroke, and how far that has run
    get shiver() {
      const r = st.rings.at(-1);
      return r === undefined ? null : { at: WELL, far: r * 620, hard: 0.5 * exp(-r * 3.4) };
    },
    draw(b, o, p, folk, { calm, t, free }) {
      const run = st.t / PACE,
        i = Math.floor(run),
        f = run - i;
      // drawn back slowly, pushed home at once
      const busy = st.t > -0.1 && i < n;
      const back = busy
        ? f < HIT - 0.12
          ? ease(f / (HIT - 0.12))
          : f < HIT
            ? 1 - ((f - HIT + 0.12) / 0.12) ** 2
            : 0
        : 0;
      const bolt = 8 + back * REACH;
      const [x, y] = WELL;
      // a well in the plate, wheels at its bottom, and the bell in front of them
      b.plate(x, y, 226, 226, { round: 113, bevel: 7, ink: INK.brass, gloss: 0.95, shade: 7 });
      b.plate(x, y, 204, 204, { round: 102, bevel: 9, ink: INK.hollow, gloss: -0.5 });
      b.plate(x, y, 190, 190, { round: 95, bevel: 0, grain: SUNRAY, ink: rgb('#4a2438'), gloss: 0.5 });
      const spin = calm ? 0 : t * 0.16 + st.hits * 0.12;
      b.sheet(p.pinion, x + 50, y - 58, {
        turn: -spin * 2.4,
        size: 0.72,
        tint: [0.7, 0.7, 0.8],
        shade: { far: 5, soft: 2 },
      });
      b.sheet(p.wheel, x - 34, y + 34, {
        turn: spin,
        size: 0.62,
        tint: [0.8, 0.7, 0.7],
        shade: { far: 7, soft: 2 },
      });
      b.fog(x, y + 60, 190, 70, { soft: 40, round: 34, alpha: 0.5 });
      // the bell hangs from a bar over the well
      b.sheet(o.bell, x + sin(-st.swing) * 78, y - 74 + Math.cos(st.swing) * 78, {
        turn: st.swing,
        shade: { far: 16, soft: 3, alpha: 0.7 },
      });
      b.plate(x, y - 86, 250, 17, {
        bevel: [0, 7],
        round: 2,
        ink: INK.brass,
        gloss: 0.95,
        grain: BRUSHED,
        deep: 0.3,
        shade: 6,
      });
      for (const k of [-1, 1]) b.sheet(p.screw, x + k * 112, y - 86, { size: 0.6, turn: k * 0.6 });
      b.plate(x, y - 85, 30, 30, { round: 15, bevel: 5, ink: INK.gold, gloss: 0.95, shade: 3 });
      b.sheet(p.ruby, x, y - 85, { size: 0.6 });
      for (const r of st.rings) {
        const k = r / 1.3;
        b.sheet(o.ring, x, y + 44, {
          size: 0.9 + k * 4.4,
          alpha: (1 - k) ** 2 * 0.42,
          glow: 1,
          tint: [1, 0.72, 0.4],
        });
      }
      // one star for each talk, lit as it is told
      const step = min(24, 150 / n);
      for (let j = 0; j < n; j++) {
        const sx = 106 + (j - (n - 1) / 2) * step,
          sy = -84;
        b.sheet(p.star, sx, sy, { size: 0.8 });
        if (j < st.hits) {
          const fresh = j === st.hits - 1 && st.rings.length ? 1 - st.rings.at(-1) / 1.3 : 0;
          b.glow(sx, sy, 34 + 40 * fresh, 34 + 40 * fresh, { ink: [1, 0.76, 0.4], alpha: 0.7 + fresh });
          b.glow(sx, sy, 9, 9, { ink: [1, 0.95, 0.8], alpha: 1.6 });
        }
      }
      // the bolt in its two staples
      const by = 62;
      const cap = min(316 + bolt, free + 4),
        mid = (16 + bolt + cap) / 2;
      b.fog(mid, by + 14, cap - bolt - 16, 40, { soft: 14, round: 8, alpha: 0.6 });
      b.plate(mid, by, cap - bolt - 16, 34, {
        bevel: [0, 13],
        ink: INK.brass,
        grain: BRUSHED,
        deep: 0.5,
        gloss: 0.92,
      });
      b.sheet(o.nose, 0 + bolt, by, {});
      for (const sx of [56, min(206, free + 6)]) {
        b.plate(sx, by, 24, 54, { bevel: [4, 10], round: 4, ink: INK.blued, gloss: 0.92, shade: 6 });
        for (const k of [-1, 1]) b.sheet(p.screw, sx, by + k * 20, { size: 0.42, turn: sx + k });
      }
      // Fetch draws it back with a cord over a roller, Botch pushes it home. That is why it takes two
      const push = busy ? back : 0,
        hook = 14 + bolt,
        roll = [92, 104],
        dx = -58 - back * REACH * 0.86,
        tug = busy && f < HIT - 0.12 ? 1 : 0;
      b.plate(-70, 163, 236, 11, { bevel: [0, 4], ink: INK.brass, gloss: 0.95, shade: 6 });
      const mouth = [dx + 50, 163 - 5 - 44 - tug * 2];
      cord(b, folk.cord, hook, by + 20, roll[0], roll[1] - 9, tug ? 0 : 5);
      cord(b, folk.cord, roll[0], roll[1] + 9, ...mouth, tug ? 0 : 9);
      b.plate(...roll, 26, 26, { round: 13, bevel: 5, ink: INK.gold, gloss: 0.95, shade: 5 });
      b.plate(...roll, 17, 17, { round: 8.5, bevel: 3, ink: INK.blued, gloss: 0.9 });
      b.sheet(p.screw, ...roll, { size: 0.34, turn: -bolt * 0.09 });
      b.plate(hook, by + 18, 9, 9, { round: 4.5, bevel: 3, ink: INK.gold, gloss: 0.95, shade: 2 });
      fetch(b, folk.fetch, dx, 158, 0.78, {
        walk: st.t * 11,
        stride: calm ? 0 : tug ? 0.8 : busy && f > HIT ? 0 : 0.05,
        nose: 0.1 - tug * 0.12,
        wag: calm ? 0 : sin(t * (busy ? 9 : 4)),
        shut: 0,
      });
      // he stands on a ledge and leans against the handle
      b.plate((84 + min(200, free + 14)) / 2, 121, min(200, free + 14) - 84, 13, {
        bevel: [0, 5],
        ink: INK.brass,
        gloss: 0.95,
        shade: 7,
      });
      const px = 112 + bolt * 0.3,
        hx = 76 + bolt * 0.9;
      b.plate(hx, by + 4, 14, 50, { bevel: 6, round: 7, ink: INK.gold, gloss: 0.96, shade: 5 });
      botch(b, folk.botch, px, 115, 0.98, {
        lean: mix(-0.12, 0.08, push),
        tilt: mix(-0.04, 0.12, push) + st.swing * 0.2,
        left: [hx - px + 1, -50],
        right: [hx - px + 7, -34],
        look: st.hits && f < 0.3 ? [-1, -0.5] : [-0.8, 0.2],
        shut: st.blink,
        glad: !busy && st.hits >= n,
        wag: st.speed * 0.05,
      });
    },
  };
  return it;
}
