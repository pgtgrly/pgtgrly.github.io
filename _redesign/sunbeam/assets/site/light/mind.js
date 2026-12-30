/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The head: every cell sleeps on one plate, and those that are awake are drawn over themselves.
import { half } from '../stage/sheets.js';
import { glow } from '../draw.js';
import { MIND } from '../colours.js';

export function mind(place, { s, S, pen, next }) {
  let head = null;
  next.add(
    function* () {
      head = yield* S.canvas(
        s.W,
        place.tall,
        (c) => {
          place.behind(c, s);
          place.posts(c, s, 'still');
          half(c, c.canvas.width, c.canvas.height);
          for (const q of place.cells) place.cell(c, { ...q, hot: 0 }, 1);
          place.seat(c, s);
        },
        { scale: s.sharp, solid: false },
      );
    },
    { at: 2.6 },
  );
  pen.rehearse(3, () => {
    for (const typed of [0, 1]) place.typist(pen, s, typed);
    place.moving(pen, s);
  });

  return {
    putAway: () => S.drop(head),
    // only what stays as it is, for the way here
    back: () => head && S.plate(head, 0, 0, s.W, place.tall, { relief: true, front: 40 * place.e, solid: 1 }),
    draw() {
      S.look(0, -place.lift);
      if (head) S.plate(head, 0, 0, s.W, place.tall, { relief: true, front: 40 * place.e, solid: 1 });
      pen.how({ lit: 0 });
      place.posts(pen, s, 'moving');
      place.sparks(pen, s);
      for (const q of place.cells) {
        if (q.hot < 0.05) continue;
        const k = Math.min(1, q.hot * 4);
        pen.how({ lit: 0 });
        glow(pen, q.x, q.y, q.r, MIND.fire, { steps: 4, strength: 0.17 * q.hot, far: 2.1 });
        pen.how({ lit: 1 - k }); // it needs no lamp
        pen.save();
        pen.globalAlpha = k;
        pen.translate(q.x, q.y);
        place.body(pen, q, s.time);
        pen.restore();
      }
      place.moving(pen, s);
      S.look();
      place.lights(s);
    },
  };
}
