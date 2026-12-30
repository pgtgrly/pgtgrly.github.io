/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Space: the dark and the Sun stay as they were painted, and every world has four poses, two at rest and two that clap.
import { dice } from '../draw.js';
import { STONES, earth, night, pinwheel, stone } from '../space.js';
import { bokeh } from '../finish.js';
import { star } from '../star.js';
import { fireworks, globe, moon } from '../globes.js';
import { light, trail } from '../light.js';
import { puffs } from '../rocket.js';
import { LIT } from '../moods.js';
import { SPACE } from '../colours.js';

const AROUND = 1.68; // how far the light around the Sun goes, in its own radii
const CORE = 0.62; // and how much of it is painted once more, larger, for the flight out of it

export function space(place, { s, S, pen, next, cast, ships }) {
  const at = 1,
    { phone, e } = s;
  const seen = Math.min(place.sun[2] * 1.15, 300),
    whole = cast.film(
      { w: seen * 2 * AROUND, h: seen * 2 * AROUND, draw: (c) => star(c, 0, 0, seen, 4, 1) },
      0.4,
    );
  const big = Math.min(330, s.H * 0.4),
    core = cast.film({ w: big * 2, h: big * 2, draw: (c) => star(c, 0, 0, big / CORE, 4, 1), fine: 1 }, 0.2);
  const stones = cast.film(
    { w: 30, h: 30, n: 4, draw: (c, i) => stone(c, 0, 0, 11, 0, i + 1), fine: 1.25 },
    at,
  );
  const near = cast.film(
    { w: 134, h: 134, n: 2, draw: (c, i) => bokeh(c, 0, 0, 60, STONES[i], 0.95), fine: 0.6 },
    at + 0.1,
  );
  const home = 128,
    ball = cast.film({ w: home * 2.62, h: home * 2.62, draw: (c) => earth(c, 0, 0, home, 0), fine: 1 }, at);
  const worlds = place.spots.map(({ r }, i) =>
    cast.film(
      {
        w: r * 3.6,
        h: r * 3.7,
        y: r * -0.38,
        n: 4,
        draw(c, k) {
          const cheer = k < 2 ? 0 : 0.2 + k * 0.13; // it is painted where it stands, and jumps later
          globe(
            c,
            0,
            Math.abs(Math.sin(cheer * 5)) * Math.exp(-cheer * 1.3) * r * 0.3,
            r,
            i,
            i * 3 + k * 1.9,
            cheer,
            true,
          );
        },
      },
      at + (i > 1 ? 0.1 : 0),
    ),
  );
  let sky = null;
  next.add(
    function* () {
      sky = yield* S.canvas(
        s.W,
        s.H,
        (c) => {
          night(c, { ...s, time: 0 }, 0, SPACE, { ...place.words, y: place.words.y });
          if (phone) pinwheel(c, s.W * 0.93, s.H * 0.035, 30 * e, 1, 0);
          else {
            pinwheel(c, s.W * 0.83, s.H * 0.13, 62 * e, 1, 0);
            pinwheel(c, s.W * 0.42, s.H * 0.94, 40 * e, 2, 0, ['#7fd4ff', '#5f8bff', '#eafcff']);
          }
        },
        { scale: s.sharp },
      );
    },
    { at: 0.5 },
  );

  return {
    putAway: () => S.drop(sky),
    sky: (alpha = 1) => sky && S.plate(sky, 0, 0, s.W, s.H, { alpha, solid: 0 }),
    // the Sun, however big it is
    star(x, y, r, turn = s.time * 0.012, alpha = 1) {
      pen.how({ lit: 0 });
      pen.show(whole, 0, x, y, { size: r / seen, turn, alpha });
      if (r > seen * 1.4) {
        pen.how({ lit: 0, soft: 0.16 });
        pen.show(core, 0, x, y, { size: (r * CORE) / big, turn, alpha });
        pen.how({ lit: 0 });
      }
    },
    earth(x, y, r, alpha = 1, tint = null) {
      pen.show(ball, 0, x, y, { size: r / home, alpha, tint });
    },
    draw({ sun = place.sun, home: to = place.home, earth: there = 1, gone = 0, alone = false } = {}) {
      const t = s.time,
        [sx, sy, sr] = [sun[0] - gone * (sun[0] + sun[2] * 2), sun[1] - gone * sun[2], sun[2]],
        words = { ...place.words, y: place.words.y + place.below - place.lift };
      this.sky();
      this.star(sx, sy, sr);
      s.mood = LIT.space;
      s.hearth = [sx, sy, 1.25, sr * 1.02];
      if (!gone) {
        puffs(pen, place.puffs);
        trail(pen, place.trace, 13 * e);
      }
      pen.how({ lit: 1, solid: 1, front: 8 });
      if (gone < 0.6)
        place.stones(s, [sx, sy, sr], words, (x, y, size, a, i) =>
          pen.show(stones, i % 3 ? i % 2 : 2, x, y, { size: size / 11, turn: a }),
        );
      if (!alone)
        place.spots.forEach(({ x, y, r }, i) => {
          if (y < -r * 3 || y > s.H + r * 3) return;
          const cheer = Math.max(0, place.cheers.get(i) ?? 0),
            hop = Math.abs(Math.sin(cheer * 5)) * Math.exp(-cheer * 1.3) * r * 0.3,
            high = y + Math.sin(t * 0.8 + i * 2) * r * 0.05 - hop;
          pen.how({ lit: 1, solid: 1, front: r * 1.7 });
          pen.show(worlds[i], cheer ? 2 + ((t * 7) % 2) : (t * 0.45 + dice(i)) % 2, x, high);
          moon(pen, x, high, r, i, t + i * 3);
          if (!cheer) return;
          pen.how({ lit: 0 });
          const [bx, by, bright] = fireworks([pen], x, y, r, i, cheer) || [0, 0, 0];
          if (bright > (s.flash?.[2] ?? 0.02)) s.flash = [bx, by, bright, r * 0.6];
        });
      const [ex, ey, er] = to;
      if (there > 0) {
        pen.how({ lit: gone ? 0 : 1, solid: gone ? 0 : 1, front: er * 1.7 });
        this.earth(ex, ey, er * there);
      }
      if (gone) return;
      const d = place.dog;
      pen.how({ lit: 1, solid: 1, front: 60 * e });
      ships.fly(d.x, d.y, d.way, t);
      pen.how({ lit: 0 });
      light(pen, ...place.ball, 13 * e, t);
      place.close(s, (x, y, r, i) => pen.show(near, i, x, y, { size: r / 60 }));
      s.lamp = [...place.ball, 0.8, 30 * e];
    },
  };
}
