/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog in the lowest band of every room.
import * as T from './kit/three.min.js';
import { dog } from './crew.js';
import { dice } from './pattern.js';
import { mark } from './stock.js';
import { Wall } from './wall.js';

/* A small painted dog low on the wall, where nobody looks, on a spot where the black has come off. There is one in every room, and he always faces the same thing: whatever it is, it is over there. */
const [W, H] = [0.44, 0.27];
const PLASTER = '#cda878';

export function compass({ origin, across = [1, 0, 0], up = [0, 1, 0], bare = false }) {
  const mesh = new T.Group();
  mesh.name = 'fetch'; // names are for the check that measures how well each hidden thing can be seen
  const sides = [false, true].map((flip) => {
    const m = mark(
      (c) => {
        if (!bare) spot(c);
        const w = new Wall(W, H, 600);
        w.figure(dog({ pose: 'stand' }), W / 2 + (flip ? 0.02 : -0.02), 0.032, 0.2, { flip });
        c.save();
        c.scale(1, -1);
        c.drawImage(w.dye.canvas, 0, -H, W, H);
        c.restore();
      },
      { origin, across, up, w: W, h: H, scale: 600 },
    );
    mesh.add(m);
    return m;
  });
  return {
    mesh,
    // true: towards where the wall runs to
    face(right) {
      sides[0].visible = right;
      sides[1].visible = !right;
    },
  };
}
/* bare plaster with a broken edge */
function spot(c) {
  const r = dice(11);
  c.fillStyle = PLASTER;
  c.beginPath();
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const d = 0.86 + 0.13 * Math.sin(a * 3 + 1) * Math.sin(a * 2) + 0.07 * (r() - 0.5);
    c.lineTo(W * (0.5 + 0.5 * d * Math.cos(a)), H * (0.5 + 0.5 * d * Math.sin(a)));
  }
  c.fill();
}
