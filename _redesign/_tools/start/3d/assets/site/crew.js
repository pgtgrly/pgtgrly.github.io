/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stop: Botch and Fetch, the letters of the word game, and the bomb that comes with them.
//
// CHANGE FIRST: what the two of them are made of and what they do here. Give duo() a material of this world (`mat`), or
// pieces of your own (`dress`, see kit/mascot.js). They should be busy with something, and look up when somebody presses.
import * as T from './kit/three.min.js';
import { at, box, can, join, mesh, paint, painted } from './kit/geo.js';
import { duo } from './kit/mascot.js';
import { bomb } from './kit/studio.js';
import { solid } from './kit/letters.js';
import { clamp, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { before, tiles } from './words.js';
import { COLOUR } from './things.js';

const FUSE = 1.1, // seconds until the bang
  SHOW = 5, // seconds until all is as it was
  WIDE = 3; // how much room the word has

// One block for each letter. The letters come from words.js, never from here: next year it may be another game, or none.
function block({ letter }) {
  const group = new T.Group();
  const { letters } = solid([letter], { height: 0.4, weight: 0.15, depth: 0.12 });
  group.add(mesh(paint(box(0.62, 0.62, 0.62, 0.06), COLOUR.paper, 0.6), painted()));
  if (letters[0]) group.add(mesh(paint(letters[0].g.translate(0, 0, 0.31), COLOUR.dark, 0.5), painted()));
  return group;
}

function theBomb() {
  const { body, cap, fuse, star, crack } = bomb();
  const pieces = [
    paint(body, COLOUR.dark, 0.3),
    paint(cap, COLOUR.dark, 0.4),
    paint(fuse, COLOUR.wood, 0.9),
    paint(star, COLOUR.yellow, 0.5),
    paint(crack, COLOUR.paper, 0.5),
  ];
  return mesh(join(pieces), painted({ coat: 0.6 }));
}

export function crew(w, x) {
  const part = w.part({ from: 1.2, to: 3.2 }),
    room = part.group,
    two = duo({ mat: painted({ coat: 0.35 }) }),
    round = theBomb();
  room.position.x = x;
  room.add(mesh(paint(at(can(2.6, 2.7, 0.16, 48), 0, 0.08, 0), COLOUR.wood, 0.7), painted()));
  two.group.position.set(-0.35, 0.16, -0.5);
  round.scale.setScalar(0.42);
  round.position.set(-1.55, 0.58, 0.3);
  room.add(two.group, round);

  const blocks = tiles.map((tile) => {
    const b = block(tile);
    b.userData = tile;
    room.add(b);
    return b;
  });

  let since = Infinity, // seconds since somebody lit the fuse
    glad = 0;
  // how many letters are out, and where each one goes for that many
  const lay = (dt) => {
    const all = since > FUSE && since < SHOW,
      out = all ? tiles.length : before.length,
      size = Math.min(1, WIDE / (out * 0.68)); // a long word gets smaller blocks
    for (const b of blocks) {
      const { i, late } = b.userData,
        jump = all ? Math.sin(Math.PI * clamp((since - FUSE) / 0.9 - i * 0.05)) : 0,
        k = 1 - Math.exp(-dt * 9);
      b.position.x += ((i - (out - 1) / 2) * 0.68 * size - b.position.x) * k;
      b.position.set(b.position.x, 0.16 + 0.31 * b.scale.x + jump * 1.1, 1.35);
      b.rotation.x = jump * Math.PI * 2;
      b.scale.setScalar(b.scale.x + ((all || !late ? size : 0.001) - b.scale.x) * k);
      b.visible = b.scale.x > 0.01;
    }
  };
  lay(9);

  part.update = (dt) => {
    since += dt;
    glad = since > FUSE && since < SHOW ? 1 : 0;
    two.tick(dt, glad);
    const swell =
      since < FUSE
        ? 1 + 0.12 * Math.sin(since * 30) * since
        : since < SHOW
          ? 0.001
          : smooth(SHOW, SHOW + 0.6, since) || 0.001;
    round.scale.setScalar(0.42 * swell);
    lay(dt);
  };
  apps.on(() => ((since = Math.max(since, FUSE)), since > SHOW && (since = SHOW - 1))); // another app: a short cheer for it
  return {
    bang() {
      if (since > SHOW) since = 0;
      w.shake = 0.6;
    },
  };
}
