/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands at each stop, but for the studio's: the name, a microphone, a pile of books, a signpost.
// CHANGE FIRST: all of these. They are here so that the page is complete; none of them is an idea yet.
import * as T from './kit/three.min.js';
import { at, ball, box, can, join, mesh, paint, painted, pipe, V } from './kit/geo.js';
import { nameLines, solid } from './kit/letters.js';

export const COLOUR = {
  floor: '#d9cfbd',
  letters: '#c8452a',
  paper: '#f7f2e8',
  dark: '#2b2723',
  wood: '#a9713f',
  red: '#c8452a',
  blue: '#2f6f8f',
  yellow: '#e0a52f',
};

export function floor() {
  const g = new T.CircleGeometry(160, 64).rotateX(-Math.PI / 2).translate(18, 0, 0);
  return mesh(paint(g, COLOUR.floor, 0.95), painted(), { cast: false });
}

/* ---- the name: letters that can be knocked ---- */
export function name(w, x) {
  const narrow = innerWidth < innerHeight * 0.9,
    lines = nameLines({ narrow, oneLine: !narrow }),
    { letters, box: size } = solid(lines, { height: 1.1, weight: 0.13, depth: 0.42, each: true }),
    place = w.part({ to: 1.2 }),
    all = letters.map((l) => {
      const m = mesh(paint(l.g, COLOUR.letters, 0.6), painted());
      m.position.set(x + l.x, l.y + size.h / 2, 0);
      m.userData = { home: m.position.y, turn: 0, speed: 0 };
      place.group.add(m);
      return m;
    });
  return {
    box: size,
    touch(ray) {
      const hit = w.hit(all, ray);
      if (hit) hit.object.userData.speed += 7 * Math.sign(ray.direction.x - 0.001 || 1);
    },
    // each letter swings round and comes back to where it was
    tick(dt) {
      for (const m of all) {
        const s = m.userData;
        if (!s.speed && !s.turn) continue;
        s.speed += (-s.turn * 30 - s.speed * 2.2) * dt;
        s.turn += s.speed * dt;
        if (Math.abs(s.speed) + Math.abs(s.turn) < 0.003) s.speed = s.turn = 0;
        m.rotation.y = s.turn;
      }
    },
  };
}

/* ---- one thing for each of the other stops ---- */
// All pieces of one thing are joined into one mesh: the fewer things to draw, the smoother it runs.
function stand(w, x, from, pieces) {
  const m = mesh(join(pieces), painted({ coat: 0.2 }));
  m.position.x = x;
  w.part({ from, to: from + 2 }).group.add(m);
  return m;
}

export const talks = (w, x) =>
  stand(w, x, 0.2, [
    paint(at(can(0.55, 0.55, 0.06, 32), 0, 0.03, 0), COLOUR.dark, 0.4),
    paint(pipe([V(0, 0, 0), V(0, 1.5, 0), V(0.12, 1.72, 0.1)], 0.035, 12), COLOUR.dark, 0.35, 0.8),
    paint(at(ball(0.19, 32, 20), 0.18, 1.86, 0.15), '#8b8580', 0.45, 0.7),
    paint(at(can(0.13, 0.08, 0.34, 24), 0.13, 1.68, 0.1, 0.5, 0, -0.35), COLOUR.red, 0.4),
  ]);

export function writing(w, x) {
  const colours = [COLOUR.blue, COLOUR.red, COLOUR.paper, COLOUR.yellow, COLOUR.wood];
  const books = colours.flatMap((c, i) => {
    const turn = [0.1, -0.16, 0.22, -0.04, 0.3][i],
      y = 0.13 + i * 0.24;
    return [
      paint(at(box(1.7, 0.22, 1.2, 0.03), 0, y, 0, 0, turn), c, 0.7),
      paint(at(box(1.62, 0.16, 1.2, 0.01), 0.05, y, 0.03, 0, turn), '#efe7d6', 0.9),
    ];
  });
  return stand(w, x, 2.2, books);
}

export const ending = (w, x) =>
  stand(w, x, 3.2, [
    paint(at(can(0.07, 0.07, 2.5, 16), 0, 1.25, 0), COLOUR.wood, 0.8),
    ...[0, 1, 2].map((i) =>
      paint(
        at(box(1.25, 0.26, 0.07, 0.03), i % 2 ? -0.4 : 0.4, 2.2 - i * 0.4, 0.09, 0, [0.12, -0.2, 0.05][i]),
        [COLOUR.red, COLOUR.blue, COLOUR.yellow][i],
        0.6,
      ),
    ),
  ]);
