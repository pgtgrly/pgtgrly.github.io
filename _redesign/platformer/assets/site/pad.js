/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The notepad beside the phone: one sheet for every app. Going on to the next tears the top one off, and the next is written underneath.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { mesh } from './kit/geo.js';
import { reduced, still } from './page.js';
import { Loose } from './loose.js';

const BLUE = [0.6, 0.82, 0.93],
  SHEETS = 3; // so many can be in the air at once
export function pad({ D, scene, z, x, y, w, low, lift, roll }) {
  const h = y - low,
    mid = [x + w / 2, y - h / 2],
    r = rng(5),
    under = D.paper(
      BLUE.map((c) => c * 0.86),
      {},
    );
  // the sheets that are still to come, and the ragged edge the others left behind
  for (const [i, d] of [0.06, 0.03].entries())
    D.sheet(mid[0] + d * 1.5, mid[1] - d, w, h, 0.36 - d * 0.7, under, {
      lift: lift * 0.6,
      turn: (i - 0.4) * 0.006,
    });
  D.sheet(...mid, w, h, 0.36, D.paper(BLUE, {}), { lift });
  const rag = new T.Shape();
  rag.moveTo(-w / 2, 0.2);
  rag.lineTo(w / 2, 0.2);
  for (let i = 0; i <= 60; i++) rag.lineTo(w / 2 - (i / 60) * w, -0.05 - r() * 0.13);
  const strip = mesh(
    new T.ShapeGeometry(rag),
    D.paper(
      BLUE.map((c) => c * 1.02),
      {},
    ),
  );
  strip.position.set(mid[0], y - 0.14, 0.4);
  scene.add(strip);

  let G = null,
    ink = null;
  const loose = [];
  const sheetToGo = () => {
    const free = loose.find((l) => l.t < 0);
    if (free) return free;
    if (loose.length >= (G?.tall ? 2 : SHEETS))
      return loose.filter((l) => !l.after).reduce((a, b) => (!a || a.t < b.t ? b : a), null);
    const one = new Loose(D.look, scene, D, {
      x: mid[0],
      y: mid[1],
      w,
      h,
      z: 0.375,
      colour: BLUE,
      r: roll.r,
    });
    loose.push(one);
    return one;
  };
  // Let the common warm-up see the curling sheet's material too. It does
  // not claim texture storage until someone tears a page off.
  if (!still) sheetToGo();
  const tear = () => {
    if (!G || !ink || still || reduced || !(z.seen > 0)) return;
    const l = sheetToGo(),
      { A, dog } = G;
    if (!l) return;
    l.leave(ink, roll.from, roll.to, roll.floor);
    dog.muzzle ??= [0, 0];
    // he goes after it, unless he already has one to fetch
    if (A.i === z.i && !loose.some((o) => o !== l && o.after)) {
      l.after = true;
      G.fetch(l);
    }
  };
  return {
    tear,
    // the words on the pad have been written: this is what the top sheet takes along
    written: (b, g) => {
      ink = b.m;
      G = g;
    },
    tick(dt) {
      for (const l of loose) {
        l.tick(dt, () => {
          const [a, b] = G.dog.mouth();
          return [a, b, G.dog.z + 0.45];
        });
        if (l.after && l.t > 9) l.after = false;
        if (!l.after && !l.gone && l.still) l.hide();
      }
    },
  };
}
