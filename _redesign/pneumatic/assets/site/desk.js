/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing room: a card for each post. The pipe spits them out behind their lines, and a pen on a long arm signs them.
import { stand, times } from './clay.js';
import { BRASS, COPPER, collar, on } from './fittings.js';
import { cut } from './prints.js';
import { clip, ease, hypot, min, mix, sin, PI, TAU } from './paintbox.js';

const BITS = 26, // of ink in a signature
  FLIGHT = 0.62, // seconds
  SIGNING = 1.5;

export function desk(k) {
  const { c, e, W, H, bone, set, pipe } = k,
    f = k.frames[3];
  c.in(3).on(0);
  const right = W - 60 * e,
    left = f.rows[0] ? f.rows[0].x - 13 * e : 10 * e,
    wide = min(right - left, k.wide && f.rows[0] ? f.rows[0].w + 26 * e : 620 * e);
  // the loops of a name, from 0 to 1
  const loop = (t) => [
    t + 0.05 * sin(t * TAU * 5),
    (0.5 - 0.42 * t) * sin(t * TAU * 5 + 1) + 0.2 * sin(t * 7),
  ];
  const cards = f.rows.map((row, i) => {
    const h = row.h - 9 * e,
      at = [left + wide / 2, -(row.y + row.h / 2), 5 * e],
      b = bone();
    c.on(b)
      .paint(i % 2 ? '#fff0d0' : '#fff9ea', { rough: 0.6, gloss: 0.15 })
      .box(wide, h, 2.4 * e, 1 * e);
    c.paint('#ffffff', { rough: 0.6, gloss: 0.3 });
    const s = min(46 * e, h * 0.52);
    c.at([wide / 2 - s * 0.62, h / 2 - s * 0.75, 1.6 * e], { turn: [0, 0, i % 2 ? 0.04 : -0.05] }, () =>
      c.sheet(s * 0.92, s * 1.08, cut('stamp', i % 5)),
    );
    c.at([wide / 2 - s * 1.25, h / 2 - s * 0.98, 2 * e], { turn: [0, 0, 0.12] }, () =>
      c.sheet(s * 1.5, s * 0.75, cut('post')),
    );
    c.at([0, -h / 2 + 4.5 * e, 1.6 * e], () => c.sheet(wide - 3 * e, 6 * e, cut('thin')));
    // the signature, bit by bit
    const size = [min(96 * e, wide * 0.36), 15 * e],
      from = [wide / 2 - size[0] - 16 * e, -h / 2 + 24 * e];
    const spot = (t) => {
      const [x, y] = loop(t);
      return [from[0] + x * size[0], from[1] + y * size[1], 2.6 * e];
    };
    const ink = Array.from({ length: BITS }, (_, j) => {
      const q = bone(),
        line = [0, 0.34, 0.67, 1].map((t) => spot((j + t * 1.1) / BITS));
      c.on(q).paint('#17323a', { rough: 0.4, gloss: 0.6 });
      c.tube(line, 1.15 * e, 5);
      return q;
    });
    const d = pipe.nearestTo([k.at, at[1], 42 * e]);
    return { b, at, d, spot, ink, t: -1, signed: 0, lean: (i % 2 ? 1 : -1) * 0.009 * (1 + (i % 3)), row };
  });
  c.on(0);
  // the slot that they come from
  for (const q of cards)
    c.put(on(pipe.at(q.d)), () => collar(c, k.R * 1.03, { bolts: 4, long: 13 * e, colour: BRASS }));

  /* ---- the pen and its arm ---- */
  const long = 104 * e;
  const [low, high, pen] = [bone(), bone(), bone()];
  const reach = min(250 * e, wide * 0.62);
  for (const b of [low, high]) {
    c.on(b).paint(...BRASS);
    c.at([reach / 2, 0, 0], { turn: [0, 0, -PI / 2] }, () => c.rod(4.4 * e, reach, 12));
    c.paint(...COPPER);
    for (const x of [0, reach]) c.at([x, 0, 0], { turn: [PI / 2, 0, 0] }, () => c.rod(9 * e, 13 * e, 18));
  }
  c.on(pen);
  // its tip is at 0, it stands up along y
  c.paint(...BRASS).lathe([[0, 0], [1.2 * e, 5 * e], [4.6 * e, 20 * e], [4.2 * e, 24 * e]], 14); // prettier-ignore
  c.paint('#c5301f', { rough: 0.2, gloss: 1 }).lathe([[6 * e, 24 * e], [8.6 * e, 34 * e], [9.4 * e, 60 * e], [8.8 * e, long - 8 * e], [5 * e, long], [0, long]], 22); // prettier-ignore
  c.paint(...BRASS).lathe([[9.4 * e, 52 * e], [10.4 * e, 53 * e], [10.4 * e, 58 * e], [9.4 * e, 59 * e]], 22); // prettier-ignore
  c.on(0);
  const spine = f.rows.length ? -(f.rows[0].y + f.rows.at(-1).y + f.rows.at(-1).h) / 2 : -f.top;
  const post = [k.at, spine, 92 * e];
  c.paint(...COPPER).at([post[0], post[1], 62 * e], { turn: [PI / 2, 0, 0] }, () =>
    c.rod(11 * e, 44 * e, 18),
  );
  const tip = [post[0] - 120 * e, post[1], 40 * e];

  let now = 0,
    free = 0;
  // a joint between two rods of the same length
  function arm([x, y, z], lift) {
    set(pen, stand([x, y, z], { turn: [0.5 - 0.1 * lift, 0, -0.5] }));
    const [hx, hy] = [x + 30 * e, y + 58 * e],
      [dx, dy] = [hx - post[0], hy - post[1]],
      far = min(reach * 1.98, hypot(dx, dy)),
      a = Math.atan2(dy, dx),
      b = Math.acos(clip(far / 2 / reach));
    const bend = dy > 0 ? -b : b;
    const one = stand(post, { turn: [0, 0, a + bend] });
    set(low, one);
    set(high, times(one, stand([reach, 0, 6 * e], { turn: [0, 0, -2 * bend] })));
  }
  return {
    top: k.floors[3].top,
    low: k.floors[3].low,
    press() {
      const q = cards[now];
      if (!q) return;
      q.t = 0;
      q.signed = 0;
      free = 0;
      k.tell('spit', 1);
    },
    // somebody comes from below: they lie there already
    jump(s) {
      for (const q of cards) {
        const seen = q.row.y < s.y + H * 0.9;
        q.t = seen ? 9 : -1;
        q.signed = seen ? 1 : 0;
      }
    },
    step(dt, s) {
      if (s.y < f.top - H || s.y > f.end + H) return false;
      let moves = false;
      cards.forEach((q, i) => {
        if (q.t < 0 && q.row.y + q.row.h * 0.4 < s.y + H * 0.9 && (!i || cards[i - 1].t > 0.12)) {
          q.t = 0;
          k.tell('spit', 0.8);
        }
        if (q.t < 0) {
          set(q.b, null);
          for (const b of q.ink) set(b, null);
          return;
        }
        q.t += dt;
        const t = min(1, q.t / FLIGHT),
          go = 1 - (1 - t) ** 3;
        moves ||= t < 1;
        const from = pipe.at(q.d).p;
        const p = [mix(from[0], q.at[0], go), mix(from[1], q.at[1], go) + sin(t * PI) * 46 * e, mix(from[2], q.at[2], go) + sin(t * PI) * 90 * e]; // prettier-ignore
        const m = stand(p, { turn: [(1 - go) * 2.2, (1 - go) * -1.4, q.lean + (1 - go) * 1.1 + 0.05 * sin(q.t * 16) * Math.exp(-q.t * 4)], big: mix(0.12, 1, ease(t * 1.5)) }); // prettier-ignore
        set(q.b, m);
        q.ink.forEach((b, j) => set(b, j / BITS < q.signed - 1e-3 ? m : null));
      });
      // the pen takes the first card that has no name yet and is in sight
      const next = cards.findIndex((q) => q.t > FLIGHT && q.signed < 1 && q.row.y > s.y - q.row.h);
      let goal = tip,
        lift = 1;
      if (next >= 0) {
        now = next;
        const q = cards[next],
          m = stand(q.at, { turn: [0, 0, q.lean] });
        const spot = q.spot(q.signed);
        const there = [0, 1, 2].map(
          (r) => m[r * 4] * spot[0] + m[r * 4 + 1] * spot[1] + m[r * 4 + 2] * spot[2] + m[r * 4 + 3],
        );
        const off = hypot(there[0] - tip[0], there[1] - tip[1]);
        if (off < 5 * e || free > 0.5) {
          free = 1;
          if (q.signed === 0) k.tell('nib', 1);
          q.signed = min(1, q.signed + dt / SIGNING);
          lift = 0;
          there.forEach((v, r) => (tip[r] = v));
        } else goal = [there[0], there[1], there[2] + 26 * e * clip(off / 60 / e)];
        if (q.signed >= 1) free = 0;
        moves = true;
      } else {
        const q = cards[now];
        goal = q ? [q.at[0] + wide * 0.36, q.at[1] - q.row.h * 0.2, 40 * e] : tip;
        moves ||= hypot(goal[0] - tip[0], goal[1] - tip[1]) > 1;
      }
      if (lift) goal.forEach((v, r) => (tip[r] += (v - tip[r]) * min(1, dt * 7)));
      arm(tip, lift);
      return moves;
    },
  };
}
