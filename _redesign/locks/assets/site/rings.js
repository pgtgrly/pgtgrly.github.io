/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth door, at dusk: a letter lock as big as the window, on a chain. Botch has tried his own name. The rings turn to
// the other one, the shackle jumps, the lock falls with all its words, and the two leaves slide apart.
import { mat, rgb, GLASS, CHINA } from './metal.js';
import { RAYS, BRUSHED } from './finish.js';
import { china, ruby, bar, post, side, GOLD, PALE } from './trim.js';
import { around, clip, ease, sin, cos, abs, exp, max, min, PI } from './art.js';

const VIOLET = rgb('#7a50d6'),
  WHITE = rgb('#fff6e6');
const WRONG = 'BOTCH',
  RIGHT = 'FETCH';
// what else is on the rings
const RINGS = ['BKWFRSMP', 'OAIEULYR', 'TMDNGSKL', 'CREPIAOW', 'HDTSYKNE'];
const STEP = (PI * 2) / 8,
  HIGH = 96, // a ring
  WIDE = 58;

export function makeRings(book, fine) {
  const o = { letter: {} };
  for (const c of new Set(RINGS.join('')))
    o.letter[c] = book.make(
      46,
      46,
      (t) => {
        for (const c2 of [t.ink, t.up]) {
          c2.font = "900 46px 'Piazzolla', Georgia, serif";
          c2.textAlign = 'center';
        }
        t.ink.fillStyle = '#2a1650';
        t.ink.fillText(c, 0, 15);
        t.up.fillStyle = 'rgb(140 60 0)';
        t.up.fillRect(-30, -30, 60, 60);
      },
      { fine: fine * 1.1, reach: 1 },
    );
  // a link of the chain, lying and standing
  o.link = book.make(
    64,
    42,
    (t) => {
      const p = 'M-14 -14H14A14 14 0 0 1 14 14H-14A14 14 0 0 1 -14 -14Z';
      t.line(p, 11, '#8a5a24', 0.35, 0.8);
      t.line(p, 8.6, '#ffc258', 0.7, 0.94);
      t.line(p, 3, '#fff0bd', 1, 0.98);
    },
    { fine: fine * 0.8, reach: 2.4, steep: 1.8, hollow: 4 },
  );
  o.edge = book.make(
    54,
    16,
    (t) =>
      t.fill('M-20 -6H20A6 6 0 0 1 20 6H-20A6 6 0 0 1 -20 -6Z', '#f0ae48', t.rod(0, -6, 0, 6, 0.1, 1, 0.94)),
    {
      fine: fine * 0.8,
      reach: 1.8,
      steep: 1.8,
    },
  );
  o.shackle = book.make(
    300,
    190,
    (t) => {
      const p = 'M-118 95V20A118 100 0 0 1 118 20V95';
      t.line(p, 46, '#46587a', 0.2, 0.8);
      t.line(p, 42, '#9fb2cc', 0.5, 0.93);
      t.line(p, 28, '#d3e0ee', 0.8, 0.96);
      t.line(p, 10, '#ffffff', 1, 0.98);
    },
    { fine: fine * 0.7, reach: 6, steep: 1.9, hollow: 5 },
  );
  return o;
}

export function rings() {
  const to = (word, i, turns) => RINGS[i].indexOf(word[i]) + turns * 8;
  const spin = [...WRONG].map((_, i) => ({ at: to(WRONG, i, 0), to: to(WRONG, i, 0) }));
  let right = false,
    open = 0, // the shackle
    glow = 0,
    pull = 0,
    idle = 0;
  const it = {
    goes: 0.44,
    runs: 0.3,
    light: {
      sun: [1, 0.76, 0.6],
      sky: [0.95, 0.8, 1.25],
      low: [1, 0.45, 0.6],
      mood: [1.2, 0.95, 0.9, 0.0001],
      far_: [0.75, 0.55, 0.9, 0],
      beam: 0.4,
    },
    get right() {
      return right;
    },
    solve(now, noise) {
      if (right) return;
      right = true;
      spin.forEach((r, i) => {
        r.to = to(RIGHT, i, 1);
        r.late = now ? 0 : i * 0.09;
        if (now) r.at = r.to;
      });
      if (now) open = 1;
      else noise?.('ratchet');
    },
    step(dt, s, near, noise) {
      idle += dt;
      pull = near && !right && idle % 4 > 3.3 ? 1 : 0;
      if (s.u > 3.03 && s.u < 4) it.solve(s.calm || s.held, noise);
      let done = right;
      for (const r of spin) {
        if (r.late > 0) {
          r.late -= dt;
          done = false;
          continue;
        }
        const d = r.to - r.at;
        if (abs(d) < 0.004) {
          r.at = r.to;
          continue;
        }
        done = false;
        const was = Math.floor(r.at + 0.5);
        r.at += Math.sign(d) * min(abs(d), max(0.05, abs(d) * 7 + 1.6) * dt);
        if (Math.floor(r.at + 0.5) !== was) noise?.('tick');
      }
      if (done && open < 1) {
        if (!open) {
          glow = 1;
          noise?.('open');
          s.hit(0.35);
        }
        open = min(1, open + dt * 6);
      }
      glow *= exp(-dt * 2.2);
    },
    tap(s, x, _, noise) {
      if (!right) {
        it.solve(false, noise);
        return 'ratchet';
      }
      // it is open: the rings only play
      const i = min(4, max(0, Math.floor(x / (WIDE * it.size(s)) + 5 / 2)));
      spin[i].to += 8;
      return 'ratchet';
    },
    size: (s) => min(s.frames[3].w / (WIDE * 5 + 30), s.frames[3].h / (HIGH + 22)),
    slide: (w) => ease(clip((w - 0.26) / 0.46)),
    falls: (w) => clip((w - 0.12) / 0.26) ** 1.9,
    hole(s, w) {
      const far = it.slide(w) * s.W * 0.66;
      return far > 0.5 ? [-far - 2, -s.H * 2, far + 2, s.H * 2] : null;
    },
    draw(b, o, { s, w, z, past }) {
      const { W, H } = s,
        apart = it.slide(w) * W * 0.66,
        wide = W * 1.2,
        high = H * 2.2;
      const leaves = () => {
        for (const k of [-1, 1]) {
          const at = mat.move(k * apart, 0, z);
          b.m = at;
          if (apart > 1) side(b, 0, 0, high, 150, k, { ink: rgb('#c9a0ff') });
          b.plate((k * wide) / 2, 0, wide, high, {
            bevel: [5, 0],
            ink: VIOLET,
            grain: RAYS,
            deep: 0.6,
            slide: [(k * wide) / 512, 0],
            gloss: GLASS(0.85),
          });
          post(b, k * 9, 0, 15, high, { ink: GOLD, shade: 5 });
          // panels and studs, so that it is a door
          for (let i = -5; i <= 5; i++) ruby(b, k * (W / 2 - 14), i * 74 + 30, 7, { ink: rgb('#ffb02e') });
        }
      };
      if (z || it.falls(w)) return leaves();
      // the lock hangs in front of most of it: only what is seen round it
      const f = s.frames[3].body,
        [l, t] = [f.x - W / 2 + 14, f.y - H / 2 - past + 14];
      around([-W / 2, -H / 2, W / 2, H / 2], [[l, t, l + f.w - 28, t + f.h - 28]], (part) => {
        b.only(part);
        leaves();
      });
      b.only(null);
    },
    // the chain and the lock
    front(b, o, { s, w, z, past }) {
      const { W, H } = s,
        f = s.frames[3],
        fall = it.falls(w);
      if (fall >= 1) return;
      const how = it.drops(s, fall),
        g = it.size(s),
        up = open * 26 * g,
        yank = pull * sin(s.t * 34) * 2.4;
      const body = f.body,
        x = body.x + body.w / 2 - W / 2,
        y = body.y + body.h / 2 - H / 2 - past;
      // the chain hangs behind it, crosswise
      for (const k of [-1, 1]) {
        const long = Math.hypot(W, H) * (z < 0 ? 1.4 : 0.62),
          a = Math.atan2(H * 0.62, k * W * 0.62),
          size = min(1.5, W / 330),
          n = Math.ceil((long * 2) / (31 * size));
        b.m = mat.move(0, 0, z);
        for (let i = 0; i < n; i++) {
          const d = (i - n / 2) * 31 * size,
            loose = fall * (abs(d) + 200) * 2.2;
          const X = x + cos(a) * d,
            Y = y * 0.4 + sin(a) * d + loose * (0.6 + ((i * 7) % 5) * 0.14);
          b.sheet(i % 2 ? o.edge : o.link, X, Y, {
            turn: a + fall * ((i % 3) - 1),
            size,
            shade: { far: 9, soft: 2.4, alpha: 0.5 },
          });
        }
      }
      b.m = mat.mul(mat.move(how.x + yank, how.y, z + how.z), mat.turn(how.turn));
      const top = y - body.h / 2;
      b.sheet(o.shackle, x, top - 84 * g * 0.9 - up, {
        size: g * 0.96,
        shade: { far: 12, soft: 3, alpha: 0.5 },
      });
      b.fog(x + 9, y + 14, body.w + 40, body.h + 40, { round: 40, soft: 36, alpha: 0.55 });
      b.plate(x, y, body.w + 14, body.h + 14, {
        round: 34,
        bevel: 9,
        hollow: 13,
        ink: GOLD,
        grain: BRUSHED,
        deep: 0.25,
        gloss: 0.94,
      });
      const p = f.plate,
        [l, t] = [p.x - W / 2, p.y - H / 2 - past],
        face = () =>
          b.plate(x, y, body.w - 4, body.h - 4, {
            round: 26,
            bevel: 4,
            ink: PALE,
            grain: BRUSHED,
            deep: 0.3,
            gloss: 0.8,
          });
      if (z || fall) face();
      else {
        // the plate with the words lies on most of it
        around([-W / 2, -H / 2, W / 2, H / 2], [[l + 16, t + 16, l + p.w - 16, t + p.h - 16]], (part) => {
          b.only(part);
          face();
        });
        b.only(null);
      }
      china(b, p.x + p.w / 2 - W / 2, p.y + p.h / 2 - H / 2 - past, p.w, p.h, {
        round: 18,
        shade: 0,
        rim: 4,
      });
      // the rings
      const rx = f.x + f.w / 2 - W / 2,
        ry = f.y + f.h / 2 - H / 2 - past;
      b.within(mat.mul(mat.move(rx, ry, 0), mat.size(g)), () => {
        b.plate(0, 0, WIDE * 5 + 22, HIGH + 14, { round: 12, bevel: 5, ink: rgb('#4a2408'), gloss: -0.8 });
        spin.forEach((r, i) => {
          const cx = (i - 2) * WIDE;
          b.plate(cx, 0, WIDE - 5, HIGH, { bevel: [4, HIGH / 2], ink: WHITE, gloss: CHINA(0.9), glow: 0.12 });
          for (let j = -2; j <= 2; j++) {
            const n = Math.round(r.at) + j,
              a = (n - r.at) * STEP;
            if (abs(a) > 1.45) continue;
            const c = RINGS[i][((n % 8) + 8) % 8];
            b.sheet(o.letter?.[c], cx, sin(a) * HIGH * 0.49, {
              high: cos(a),
              size: 0.98,
              alpha: clip(cos(a) * 1.6 - 0.12),
            });
          }
          for (const k of [-1, 1])
            b.plate(cx + k * (WIDE / 2 - 3), 0, 6, HIGH + 2, {
              bevel: [2, HIGH / 2],
              ink: GOLD,
              gloss: 0.95,
            });
        });
        // the line on which the word is read
        for (const k of [-1, 1])
          bar(b, 0, k * 27, WIDE * 5 + 6, 3, {
            ink: rgb('#e8174c'),
            gloss: CHINA(0.8),
            grain: 0,
            alpha: 0.85,
          });
        b.fog(0, -HIGH / 2, WIDE * 5, 26, { soft: 16, alpha: 0.5 });
        b.fog(0, HIGH / 2, WIDE * 5, 26, { soft: 16, alpha: 0.5 });
        if (glow > 0.02) {
          b.glow(0, 0, 420, 240, { ink: [1, 0.8, 0.5], alpha: glow * 0.8 });
          b.glow(0, 0, 520, 30, { ink: [1, 0.95, 0.8], alpha: glow, thread: 1 });
        }
      });
      if (f.hint) {
        const q = f.hint;
        china(b, q.x + q.w / 2 - W / 2, q.y + q.h / 2 - H / 2 - past, q.w, q.h, {
          round: 14,
          rim: 3.5,
          shade: 0,
        });
      }
    },
    drops: (s, fall) => ({
      x: fall * s.W * 0.1,
      y: fall * s.H * 1.5,
      z: fall * s.eye * 0.35,
      turn: fall * 0.55,
    }),
    words(s, { w, z, past }, show) {
      const f = s.frames[3],
        how = it.drops(s, it.falls(w)),
        K = s.eye / max(1, s.eye - z - how.z);
      for (const q of [f.plate, f.hint])
        if (q) show(q.e, { k: K, x: how.x * K, y: how.y * K, turn: how.turn, box: q, past });
      return w < 0.14;
    },
    // he points at his own name. Then it is the dog's, and he throws up his hands
    pose: (t) => ({
      man: right
        ? { left: [-36, -86 + 4 * sin(t * 9)], right: [36, -86 - 4 * sin(t * 9)], look: [0.6, -0.8] }
        : { right: [32, -92 + 6 * sin(t * 6)], left: [-24, -32], look: [0.5, -0.9] },
      dog: right ? { nose: -0.5, scratch: 0 } : undefined,
    }),
    seats(s) {
      const f = s.frames[3],
        q = f.floor,
        size = min(0.8, (q.h - 4) / 122),
        y = q.y + q.h - s.H / 2,
        x = min(s.W / 2 - 14, 230) - 40 * size;
      return { dog: [x, y, size, -1], man: [-x, y, size, 1] };
    },
  };
  return it;
}
