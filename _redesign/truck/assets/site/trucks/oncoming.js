/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cheaper truck, coming the other way.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { front } from '../boards/trims.js';
import { chromeM, dark, enamel, headM, rubber } from './materials.js';
import { crownG, dome, plane, wheel } from './shapes.js';
import { tassels } from './tassels.js';
import { flank } from './truck.js';

export function oncoming(v, w, h) {
  const g = new T.Group(),
    fm = enamel(front(w * 100, (h + 1.4) * 100, 640, v)),
    H = h + 1.4,
    m = new T.Mesh(plane(w, H), fm);
  m.position.set(0, H / 2 + 0.7, 0);
  const body = new T.Mesh(new T.BoxGeometry(w * 0.98, h + 0.5, 7), dark);
  body.position.set(0, 1.25 + h / 2, -3.55);
  g.add(m, body);
  for (const s of [-1, 1]) {
    const q = new T.Mesh(plane(7, h), flank((v + 1) % 3));
    q.position.set((s * w) / 2, 1.5 + h / 2, -3.6);
    q.rotation.y = (s * Math.PI) / 2;
    const l = new T.Mesh(dome(0.13, 0, 0, 0, [18, 8]), headM);
    l.position.set(s * w * 0.36, 1.32, 0.02);
    g.add(q, l);
    for (const z of [-0.9, -5.6]) {
      const k = new T.Mesh(wheel[0], rubber);
      k.position.set(s * (w / 2 - 0.2), 0.53, z);
      g.add(k);
    }
  }
  const c = new T.Mesh(crownG(w * 1.1, 0.7), [fm, chromeM]);
  c.position.set(0, H + 0.68, 0);
  g.add(
    c,
    tassels(24, (t) => [mix(-w / 2, w / 2, t), 0.82, 0.06], 1.2),
  );
  g.traverse((o) => {
    o.castShadow = true;
  });
  return g;
}
