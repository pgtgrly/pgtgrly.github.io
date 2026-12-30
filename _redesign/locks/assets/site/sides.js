/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The barrel that the page is: four sides, and four edges cut off at a slant. Each side has its own steel, drawn back to the
// colour that it takes in the fire: blue, plum, green. A side is made when the visitor comes near.
import { mat, rgb } from './metal.js';
import { PI, abs, min, cos, ease } from './art.js';
import { PEARLS, WAVES, BARLEY, LEAVES, BRUSHED } from './finish.js';
import { INK } from './lock.js';
import { makeBell, bell } from './bell.js';
import { makeBird, bird } from './bird.js';
import { makeChamber, chamber } from './chamber.js';

const BOX = [null, [360, 346], [360, 392], [360, 378]]; // the size of the place that each side's picture is drawn for
const SIDES = [
  null,
  { ink: rgb('#1f4f86'), grain: PEARLS, deep: 0.4, make: makeBell, play: bell },
  { ink: rgb('#6a3a5c'), grain: WAVES, deep: 0.5, make: makeChamber, play: chamber },
  { ink: rgb('#1e5a5e'), grain: BARLEY, deep: 0.4, make: makeBird, play: bird },
];

// `count` says how many talks and posts there are
export function sides(b, fire, next, count, gl) {
  const set = SIDES.map((k, i) =>
    k?.play ? { ...k, scene: k.play(count[i], gl), book: null, own: null, fine: 0 } : k,
  );
  let parts, folk;
  // where a finger has struck the steel: a star is punched there, and stays
  const marks = [];
  const it = {
    set,
    marks,
    mark(s, i, x, y) {
      if (marks.length > 23) marks.shift();
      marks.push({
        i,
        x: x - s.W / 2,
        y: y - s.H / 2 + it.past(s, i),
        t: 0,
        turn: ((x * 7 + y * 3) % 10) / 12,
      });
    },
    step(dt) {
      for (const m of marks) m.t += dt;
    },
    crew(p, f) {
      parts = p;
      folk = f;
    },
    size(s, side, pages) {
      set.forEach((k, i) => {
        if (!k?.play) return;
        const f = s.frames[i];
        k.size = min(f.w / BOX[i][0], f.h / BOX[i][1]);
        const fine = min(3, k.size * s.sharp * 1.1);
        if (k.book && fine < k.fine * 1.25 && fine > k.fine * 0.5) return;
        next.add(
          function* () {
            const old = k.book,
              fresh = fire.book(side, pages),
              own = k.make(fresh, fine);
            yield* fresh.work();
            old?.drop();
            Object.assign(k, { book: fresh, own, fine });
          },
          { at: i },
        );
      });
    },
    // the middle of a side's picture, seen from the middle of the window when the side is at the front
    middle(s, i) {
      const f = s.frames[i];
      return [f.x + f.w / 2 - s.W / 2, f.y + f.h / 2 - s.H / 2 - it.past(s, i)];
    },
    // a place in the window, in the measure of a side's picture
    inside(s, i, x, y) {
      const [mx, my] = it.middle(s, i),
        k = set[i].size;
      return [(x - s.W / 2 - mx) / k, (y - s.H / 2 - my) / k];
    },
    past(s, i) {
      const f = s.frames[i];
      return i === Math.floor(s.u) ? s.inside : s.u > i ? f.end - f.top : 0;
    },
    // where the bright keyhole should lie, and how big: on the picture of the side that is at the front
    eye(s) {
      const one = (i) => {
        if (!set[i]?.play) return [0, 0, min(s.W, s.H) * 0.8];
        const f = s.frames[i],
          [x, y] = it.middle(s, i);
        return [x, y, min(f.w, f.h * 1.2) * 0.98];
      };
      const i = min(3, Math.floor(s.u)),
        k = s.u - i,
        a = one(i),
        z = one(min(3, i + 1));
      // half way it lies on the edge that comes to the front
      const mid = [0, 0, min(s.W * 1.45, s.H * 1.2)],
        half = k < 0.5 ? ease(k * 2) : ease(2 - k * 2);
      return (k < 0.5 ? a : z).map((v, j) => v + (mid[j] - v) * half);
    },
    // how the metal still trembles from what happened on this side
    shiver(s) {
      const i = Math.round(s.u),
        r = set[i]?.scene?.shiver;
      if (!r || abs(s.u - i) > 0.4) return null;
      const [x, y] = it.middle(s, i),
        k = set[i].size;
      return [x + r.at[0] * k, y + r.at[1] * k, r.far * k, r.hard];
    },
    draw(s, c, name) {
      const { H, W, radius, edge } = s,
        a = (s.turned + s.kick) * (PI / 2),
        wide = W * 1.8;
      const place = (angle, out) =>
        mat.mul(mat.move(0, c.y, c.z - radius), mat.roll(angle), mat.move(0, 0, out));
      const list = [];
      for (let i = 0; i <= 4; i++) {
        const at = a - (i * PI) / 2;
        if (abs(at) < 1.45) list.push({ z: cos(at), draw: () => side(i, at) });
        const e = at - PI / 4;
        if (i < 4 && abs(e) < 1.3) list.push({ z: cos(e), draw: () => brim(i, e) });
      }
      list.sort((p, q) => p.z - q.z).forEach((p) => p.draw());

      function side(i, at) {
        b.m = place(at, radius);
        if (i % 4 === 0) return name(i);
        const f = s.frames[i],
          k = set[i],
          top = -H / 2 - it.past(s, i);
        b.plate(0, top + f.tall / 2, wide, f.tall, {
          bevel: [0, 6],
          ink: k.ink,
          grain: k.grain,
          deep: k.deep,
          gloss: 0.46,
        });
        if (s.wide && parts) works(i, top, f);
        for (const m of marks)
          if (m.i === i && parts) {
            const hot = Math.exp(-m.t * 2.4);
            b.sheet(parts.star, m.x, m.y, { size: 0.9 + hot * 0.5, turn: m.turn });
            b.glow(m.x, m.y, 26 + hot * 70, 26 + hot * 70, { ink: [1, 0.74, 0.38], alpha: 0.12 + hot });
          }
        if (!k.own) return;
        const [x, y] = it.middle(s, i);
        b.within(mat.mul(mat.move(x, y, 0), mat.size(k.size)), () =>
          k.scene.draw(b, k.own, parts, folk, {
            calm: s.calm,
            t: s.t,
            // how far to the right there is room before the words begin
            free: s.wide && f.x < s.W * 0.2 ? f.w / 2 / k.size : 999,
          }),
        );
      }
      // a wide window has room beside the words: two wells in the plate, with the wheels that carry it all
      function works(i, top, f) {
        const { x, w } = f,
          out = x < W * 0.2 ? 1 : -1,
          far = (out * W) / 2,
          run = s.turned * 2.4 + (s.calm ? 0 : s.t * 0.05);
        for (const [X, Y, r, turn] of [
          [far - out * W * 0.045, top + H * 0.09, H * 0.2, run],
          [far - out * W * 0.13, top + f.tall - H * 0.04, H * 0.15, -run * 1.3],
        ]) {
          if (w > W * 0.9) continue;
          b.plate(X, Y, r * 2.16, r * 2.16, {
            round: r * 1.08,
            bevel: r * 0.06,
            ink: INK.bronze,
            gloss: 0.9,
            shade: 9,
          });
          b.plate(X, Y, r * 2, r * 2, { round: r, bevel: r * 0.09, ink: INK.hollow, gloss: -0.5 });
          b.sheet(parts.wheel, X - out * r * 0.24, Y + r * 0.2, {
            size: (r * 1.66) / 212,
            turn,
            tint: [0.62, 0.5, 0.5],
            shade: { far: r * 0.08, soft: 2.4 },
          });
          b.sheet(parts.pinion, X - out * r * 0.36, Y - r * 0.52, {
            size: (r * 0.8) / 86,
            turn: -turn * 2.4,
            tint: [0.55, 0.55, 0.66],
            shade: { far: r * 0.05, soft: 2 },
          });
        }
      }
      // the slanted edge: a smooth band for the words, chased leaves on both sides of it
      function brim(i, at) {
        b.m = place(at, s.flat);
        const h = edge * Math.SQRT2;
        b.plate(0, 0, wide, h, {
          bevel: [0, h * 0.1],
          ink: INK.brass,
          grain: LEAVES,
          deep: 0.9,
          fine: 256 / h,
          gloss: 0.9,
        });
        b.plate(0, 0, wide, h * 0.52, {
          bevel: [0, 4],
          ink: INK.gold,
          grain: BRUSHED,
          deep: 0.45,
          gloss: 0.78,
          shade: 5,
        });
      }
    },
  };
  return it;
}
