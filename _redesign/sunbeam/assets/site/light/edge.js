/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The far end of everything. The night is one plate, the threads are short pieces of dotted line, and every galaxy is a cut-out.
import { GOLD, TONES } from '../edge.js';
import { between, disc, glow } from '../draw.js';
import { night, pinwheel } from '../space.js';
import { light, trail } from '../light.js';
import { EDGE } from '../colours.js';

const KINDS = 12; // no two beside each other are alike
const PIECE = 54; // px of a thread

export function edge(place, { s, S, pen, next, cast }) {
  const at = 4,
    { m, w, h } = place.sky;
  const galaxies = (r, lit) =>
    cast.film(
      {
        w: r * 2.5,
        h: r * 2.5,
        n: KINDS,
        draw(c, i) {
          if (lit) glow(c, 0, 0, r * 0.4, TONES[i % 3][0], { steps: 4, strength: 0.16, far: 3 });
          pinwheel(c, 0, 0, r, i, 1, TONES[i % 3]);
          if (lit) disc(c, 0, 0, r * 0.3, '#fffdf4');
        },
      },
      at - 0.2,
    );
  const far = galaxies(m * 0.13, false),
    lit = galaxies(m * 0.14, true),
    near = galaxies(34 * s.e, false),
    gold = cast.film(
      {
        w: m * 1.1,
        h: m * 1.1,
        n: 3,
        draw(c, i) {
          glow(c, 0, 0, m * 0.15, GOLD[0], { steps: 4, strength: 0.16, far: 3 });
          pinwheel(c, 0, 0, m * 0.42, i * 2 + 1, 1, GOLD);
          disc(c, 0, 0, m * 0.08, '#fffdf4');
        },
      },
      at - 0.1,
    ),
    gas = cast.film(
      {
        w: w * 2 + m * 1.6,
        h: h * 2 + m * 1.6,
        fine: s.sharp * 0.6,
        draw(c) {
          c.translate(-place.sky.x, -place.sky.y);
          place.gas(c, 1);
        },
      },
      at - 0.2,
    );
  const dots = cast.film(
    {
      w: PIECE * 1.1 * s.e,
      h: 17 * s.e,
      n: 6,
      draw(c, i) {
        for (let k = 0; k < 6; k++)
          disc(
            c,
            ((k + 0.5) / 6 - 0.5) * PIECE * s.e,
            between(k * 3 + i * 17, -5, 5) * s.e,
            between(k * 7 + i, 0.9, 2.5) * s.e,
            EDGE.web[i % 3],
          );
      },
    },
    at - 0.2,
  );
  const web = place.threads.flatMap((h, i) => {
    const n = Math.max(1, Math.round(Math.hypot(h.b.x - h.a.x, h.b.y - h.a.y) / (PIECE * s.e)));
    return Array.from({ length: n }, (_, k) => [
      h,
      (i % 3) + 3 * (k % 2),
      ...place.along(h, i, (k + 0.5) / n),
    ]);
  });
  let sky = null;
  next.add(
    function* () {
      sky = yield* S.canvas(s.W, s.H, (c) => night(c, { ...s, time: 0 }, 0, EDGE, place.words), {
        scale: s.sharp,
      });
    },
    { at: at - 0.3 },
  );
  pen.rehearse(at, () => place.end(pen, s, 0));

  return {
    putAway: () => S.drop(sky),
    sky: (alpha = 1) => sky && alpha > 0.004 && S.plate(sky, 0, 0, s.W, s.H, { alpha, solid: 0, lit: 0.5 }),
    draw({ zoom = 1, rise = 0, threads = 1 } = {}) {
      const t = s.time,
        { q: first, x, y } = place.ours(s, zoom),
        up = -place.lift;
      this.sky();
      if (zoom > 1) S.look(x - first.x * zoom, y - first.y * zoom + up, zoom);
      else S.look(0, up);
      pen.how({ lit: 0.3 });
      for (const [{ a, b }, i, px, py, turn] of web)
        pen.show(dots, i, px, py, { turn, alpha: (0.34 + 0.6 * Math.max(a.awake, b.awake)) * threads });
      for (const q of place.knots) {
        if (q.awake > 0.04)
          glow(pen, q.x, q.y, q.r, '#ffd98a', { steps: 3, strength: 0.13 * q.awake, far: 2.2 });
        pen.show(near, q.i, q.x, q.y, {
          size: (q.r * (1 + q.awake * 0.22)) / (34 * s.e),
          turn: t * 0.03 * (q.i % 2 ? 1 : -1),
        });
      }
      pen.how({ lit: 0 });
      const all = Math.min(1, place.age / place.whole) ** 3;
      if (all) pen.show(gas, 0, place.sky.x, place.sky.y, { alpha: all });
      place.letters(pen, null, t, (q, r, on) =>
        pen.show(on ? lit : far, q.i, q.x, q.y, {
          size: r / (m * (on ? 0.14 : 0.13)),
          turn: between(q.i * 7, -0.5, 0.5) + (on ? Math.sin(t * 0.7 + q.i) * 0.2 : 0),
        }),
      );
      place.yours(pen, null, s, t, (q, r, turn) =>
        pen.show(gold, q.i, q.x, q.y, { size: r / (m * 0.42), turn: Math.sin(turn * 0.3) * 0.3 }),
      );
      if (zoom === 1) place.shake(pen);
      S.look(0, rise ? rise * s.H * 0.9 : up);
      pen.how({ lit: 0 });
      if (!rise) trail(pen, place.trace, 9 * s.e * place.small);
      pen.how({ lit: 1, solid: 1, front: place.rock[2] * 0.4 });
      place.end(pen, s, t);
      pen.how({ lit: 0 });
      if (!rise && place.flying) light(pen, ...place.ball, 13 * s.e * place.small, t);
      S.look();
      place.lights(s, zoom, rise);
    },
  };
}
