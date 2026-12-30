/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The Sun's middle: the heat and the name are painted once, the atoms are 150 cut-out balls.
import { clamp, eyes, mix, ring, step, thin } from '../draw.js';
import { KINDS, PAINT } from '../gas.js';
import { PAGE } from '../colours.js';
import { LIT, blended } from '../moods.js';
import { light, trail } from '../light.js';
import { none, rgb } from './pen.js';

const LEAN = -2.2; // where the bright side of a ball is painted, as in gas.js
const SETTLE = 0.3;
const DARK = [0.09, 0.07, 0.16]; // of the heat before the name burns

export function sun(place, { S, pen, next, cast, dogs }) {
  const s = place.stage,
    { n } = place;
  const balls = Object.fromEntries(
    KINDS.map((kind) => {
      const r = kind.r[1] * place.gas.scale;
      return [
        kind.name,
        Object.assign(
          cast.film({ w: r * 2.1, h: r * 2.1, draw: (c) => PAINT[kind.name](c, r, kind.tones) }, 0),
          { r },
        ),
      ];
    }),
  );
  const name = cast.film(
    {
      w: s.W,
      h: Math.min(s.H, place.letters.reduce((h, l) => Math.max(h, l.y), 0) * 2 + n * 1.5),
      draw: (c) => place.name(c),
    },
    0,
  );
  const arch = cast.film(
    { w: n * 1.1, h: n * 1.1, x: n * 0.5, y: 0, draw: (c) => place.arch(c, 0, 0, Math.PI / 2, 0, 1) },
    0,
  );
  // Botch, his chair and the ball that it stands on
  const seat = place.chair(s),
    waiting = cast.film(
      {
        w: seat.size * 1.9,
        h: seat.size * 2.9,
        x: 0,
        y: seat.size * -0.12,
        n: 2,
        draw(c, i) {
          c.translate(-seat.x, -seat.y);
          place.waiting(c, { ...s, time: i ? 4.6 : 0.4 });
        },
      },
      0,
    );
  let heat = null;
  next.add(
    function* () {
      heat = yield* S.canvas(
        s.W,
        s.H,
        (c) => {
          c.fillStyle = PAGE;
          c.fillRect(0, 0, s.W, s.H);
          c.translate(place.x, place.y);
          place.heat(c, 0);
        },
        { scale: s.sharp * 0.6 },
      );
    },
    { at: 0 },
  );

  // with its middle at x, y and `z` times as big: on the way out it gets smaller and smaller
  return {
    putAway: () => S.drop(heat),
    draw(cam = null) {
      const [x, y, z] = cam ?? [place.x, place.y, 1],
        { at, dog: d, age, whole, gas } = place,
        t = s.time,
        since = age - whole,
        lit = clamp((age - 0.6) / (whole - 0.6)),
        grow = lit > 0.35 ? ((lit - 0.35) / 0.65) ** 1.5 : 0;
      S.look(x, y, z);
      const [w, h] = [s.W, s.H],
        [left, top] = [-place.x, -place.y];
      // one plate and never two: as long as nothing burns it is the same heat, dark
      if (heat)
        S.plate(heat, left, top, w, h, {
          tint: DARK.map((k) => mix(k, 1, grow)),
          solid: 0,
          soft: cam ? 0.2 : 0,
        });
      else S.plate(S.white, left, top, w, h, { tint: rgb(PAGE), solid: 0, soft: cam ? 0.2 : 0 });
      pen.save();
      pen.how({ lit: 0 });
      // the bang that the last letter makes
      if (since > 0 && since < 1.4)
        for (const [wait, wide, colour] of [
          [0, 0.5, '#ff7a2f'],
          [0.05, 0.26, '#ffd45e'],
          [0.09, 0.1, '#fffdf0'],
        ]) {
          const k = clamp((since - wait) / 1.1);
          ring(pen, 0, 0, s.W * 0.72 * (1 - (1 - k) ** 2.4), n * wide * (1 - k), thin(colour, 1 - k));
        }
      if (since > SETTLE) {
        place.burning(t, (q, side, up) => {
          pen.show(arch, 0, q.x, q.y, { turn: side, size: up });
        });
        pen.show(name, 0, 0, 0);
      } else if (lit) place.catching(pen, none);
      trail(pen, [...place.path, at], n * 0.06);
      // every ball turns its bright side to the light, or to the name when that is nearer
      for (const b of gas.balls) {
        const q = balls[b.kind.name],
          dx = at[0] - b.x,
          dy = at[1] - b.y,
          near = 1 / (1 + (dx * dx + dy * dy) / 9e4),
          way = Math.atan2(dy * near - b.y * 0.0009 * gas.name, dx * near - b.x * 0.0004 * gas.name);
        pen.how({ lit: 1, solid: 1, front: b.r * 1.6 });
        pen.show(q, 0, b.x, b.y, {
          turn: way - LEAN + (b.kind.name === 'helium' ? Math.sin(b.turn) * 0.4 : 0),
          size: b.r / q.r,
        });
        if (b.face && z > 0.4)
          eyes(pen, b.x, b.y - b.r * 0.05, b.r * 0.15, b.r * 0.32, '#4a0d2e', t + b.i, {
            look: [clamp(dx / 200, -1, 1), clamp(dy / 200, -1, 1)],
          });
      }
      pen.how({ lit: 0 });
      for (const q of place.sparks) place.burst(q, [none, pen, pen]);
      pen.how({ lit: 1, solid: 1, front: n * 0.7 });
      const size = n * 1.15;
      pen.show(dogs.space, dogs.space.pose(t), d.x, d.y, {
        turn: (d.flip ? 1 : -1) * mix(0.25, -0.2, clamp(d.k)),
        flip: d.flip,
        size: size / dogs.space.size,
      });
      pen.show(
        waiting,
        t % 4.7 > 4.55,
        seat.x - place.x,
        seat.y - place.y + Math.sin(t * 0.9) * seat.size * 0.02,
      );
      pen.how({ lit: 0 });
      place.marks?.forEach(([px, py], i) => light(pen, px, py, n * 0.045, t + i, { face: false }));
      light(pen, ...at, n * 0.14 * step(0, 0.3, age), t, { shut: age < 0.27 });
      pen.restore();
      S.look();
      // what it lights
      const put = ([px, py]) => [x + px * z, y + py * z],
        bang = since > 0 ? 1.5 * Math.exp(-2.6 * since) : 0,
        { hit } = place,
        k = hit ? 1 - (age - hit.at) / 0.9 : 0;
      s.mood = blended(LIT.dark, LIT.sun, lit);
      s.lamp = [...put(at), 1.3 * step(-0.1, 0.25, age), n * 0.3 * z];
      s.hearth = [x, y, lit ** 2 * (0.85 + 0.05 * Math.sin(t * 3) + bang), n * 0.8 * z];
      if (k > 0) s.flash = [...put([hit.x, hit.y]), k * k * 2.2, n * 0.3];
    },
  };
}
