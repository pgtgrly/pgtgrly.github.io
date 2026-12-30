/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leaf: the works are one picture as high as the stop is, and what runs in them is drawn by leaf.js itself, with a pen.
import { half } from '../stage/sheets.js';
import { bubbles, wash } from '../plant.js';

export function leaf(place, { s, S, pen, next }) {
  let works = null;
  next.add(
    function* () {
      works = yield* S.canvas(
        s.W,
        place.tall,
        (c) => {
          c.fillStyle = wash(c, 0, s.H);
          c.fillRect(0, 0, s.W, place.tall);
          place.far(c, s);
          half(c, c.canvas.width, c.canvas.height);
          place.still(c, s);
        },
        { scale: s.sharp, solid: false },
      );
    },
    { at: 1.6 },
  );
  let app = null;

  // the arrows bring another app, and then other things are wanted
  function prepare() {
    app = place.model;
    pen.rehearse(2, () => {
      place.moving(pen, s);
      place.sweets(pen);
      app.all(pen);
    });
  }
  prepare();

  return {
    putAway: () => S.drop(works),
    // only what stays as it is, for the way here
    back: () =>
      works && S.plate(works, 0, 0, s.W, place.tall, { relief: true, front: 24 * place.z, solid: 1 }),
    draw() {
      const { z, rise } = place;
      if (app !== place.model) prepare();
      place.shake(s.time, (x, y) => S.look(x, y - rise));
      if (works) S.plate(works, 0, 0, s.W, place.tall, { relief: true, front: 24 * z, solid: 1 });
      pen.how({ lit: 0.6 });
      bubbles(pen, 0, s.W, place.roof(0) + 40 * z, place.tall, z, s.time, 12);
      place.moving(pen, s);
      S.look();
      place.lights(s);
    },
  };
}
