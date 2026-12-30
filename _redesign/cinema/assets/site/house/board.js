/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words of the page stand on. The page says where they are, in px, and a piece of paper, canvas or wood is held there
// in front of the eye, so it goes along when the page is scrolled and gets the light of the place it is in.
import { shapes } from './mesh.js';

// draw(b, w, h, px): everything within w by h metres, its middle at 0, and how many px of the page a metre is
export function board(S, draw) {
  let it = null,
    size = '';
  return {
    // the box on the page: [left, top, width, height] in px, and how far away it is held
    put(cam, [x, y, w, h], deep, f, how) {
      const k = deep / f,
        key = Math.round(w) + ' ' + Math.round(h) + ' ' + deep;
      if (key !== size) {
        S.drop(it);
        const b = shapes();
        draw(b, w * k, h * k, 1 / k);
        it = S.many(b, 1);
        size = key;
      }
      const [px, py, pz] = cam.put(x + w / 2, y + h / 2, deep);
      const { x: X, y: Y, z: Z } = cam;
      it.n = 0;
      it.add([X[0], Y[0], Z[0], px, X[1], Y[1], Z[1], py, X[2], Y[2], Z[2], pz]);
      S.draw(it, how);
    },
    drop: () => S.drop(it),
  };
}
