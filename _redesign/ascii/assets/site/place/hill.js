/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hill: the studio's bomb, and at its foot whatever stands for the app you are looking at.
// Letter blocks for an app that has a word to spell, and its own mark, typed out in 3D, for any other.
import * as T from '../kit/three.min.js';
import { bomb } from '../kit/studio.js';
import { INK } from '../inks.js';
import { KIND as K, PAGE } from '../letters/kinds.js';
import { list } from '../words.js';
import { loops } from '../marks.js';
import { HILL, ground } from './ground.js';
import { M, Mould, box } from './mould.js';
import { letters, pieces, solid } from './solid.js';

export const BLOCK = 3.35; // a letter block, along its side
export const MARK = 8.2; // an app's mark, from foot to top
const BOMB = 7.4;
const COATS = [INK.red, INK.sea, INK.teal, INK.orange];

export function bang(scene, material, page) {
  const kit = bomb();
  const g = new T.Group();
  const m = new Mould();
  const put = (part, what) => {
    part.scale(BOMB, BOMB, BOMB);
    m.put(part, null, { flat: 0, ...what });
  };
  put(kit.body, { tone: 0.92, page, id: 140 });
  put(kit.cap, { tone: 0.85, page, id: 141 });
  put(kit.fuse, { tone: 0.9, kind: K.solid, id: 142 });
  put(kit.crack, { ink: INK.orange, tone: 0.1, kind: K.solid, flat: 3, id: 143 });
  const spark = new Mould();
  kit.star.translate(-kit.end.x, -kit.end.y, 0);
  kit.star.scale(BOMB * 1.5, BOMB * 1.5, BOMB * 1.5);
  spark.put(kit.star, null, { ink: INK.orange, tone: 0.1, kind: K.solid, flat: 3, id: 144 });
  const ball = m.mesh(material);
  const star = spark.mesh(material);
  star.position.copy(kit.end).multiplyScalar(BOMB);
  for (const o of [ball, star]) o.userData.hot = ['bomb', g];
  g.add(ball, star);
  g.position.set(HILL[0], ground(...HILL) + BOMB - 0.8, HILL[1]);
  g.rotation.y = 0.72;
  scene.add(g);
  return { g, star };
}

// one block with a letter raised on its front. small: it will only be a few signs across, so the letter is cut, not typed
export function block(material, letter, late, n, small) {
  const side = 4.1;
  const m = new Mould();
  const [shape] = letters(letter, 2.75, 0.92);
  const xs = shape.out.flat().map((p) => p[0]);
  const wide = Math.max(...xs) - Math.min(...xs);
  const fit = Math.min(1, 3.3 / wide);
  m.put(box(side, side, 1.7), null, {
    ink: late ? INK.gold : INK.ice,
    tone: late ? 0.5 : 0.7,
    kind: K.dots,
    id: 90 + n,
  });
  solid(
    m,
    shape,
    0.3,
    small
      ? { ink: late ? INK.orange : INK.main, kind: K.figure }
      : { ink: late ? INK.orange : INK.main, kind: K.rune, rune: 32, flat: 0, id: 120 + n },
    { tone: 0.06, kind: K.blank, flat: 0, id: 120 + n },
    M(0, 0, 0.95, 0, 0, 0, [fit, 1, 1]),
  );
  const g = new T.Group();
  const o = m.mesh(material);
  o.scale.setScalar(BLOCK / side);
  o.userData.hot = ['tile', g];
  g.add(o);
  g.rotation.order = 'YXZ';
  return g;
}

export function mark(material, pages, app) {
  const m = new Mould();
  const page = pages.studio[list.indexOf(app)] ?? PAGE.about;
  const ink =
    { attract: INK.red, orbit: INK.sea, pour: INK.teal }[app.motion] ??
    COATS[Math.max(0, list.indexOf(app)) % COATS.length];
  const big = loops(app, 1.5).map((loop) => loop.map(([x, y]) => [x * MARK, y * MARK]));
  for (const piece of pieces(big))
    solid(
      m,
      piece,
      1.5,
      { ink, tone: 1, page, kind: K.block, flat: 4, id: 180 },
      { tone: 0.12, page, kind: K.solid, flat: 4, id: 181 },
    );
  const g = new T.Group();
  const o = m.mesh(material);
  o.userData.hot = ['mark', g];
  g.add(o);
  g.rotation.order = 'YXZ';
  g.visible = false;
  return g;
}
