/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Meanwhile: the sun, that same magnifying glass, and the end of a fuse.
import { printed } from '../story.js';
import * as T from '../kit/three.min.js';
import { at, can, ring, V } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { INKS as I, solid } from '../cast/gear.js';
import { merge, P, tint } from '../pen.js';
import { word } from './lettering.js';
import { cam, puffs, rays, still } from './props.js';

export function lens(v) {
  const s = new T.Scene(),
    c = cam(24, [0, 1, 4.4], [0, 1, 0]),
    bomb = new Bomb(),
    fs = word('FSSS', {
      height: 0.36,
      depth: 0.08,
      a: [0, 0, 0],
      b: tint(0, 10, 60),
      weight: 0.125,
      gap: 0.22,
    });
  bomb.position.set(-0.15, -0.05, 0);
  bomb.scale.setScalar(1.55);
  const glass = solid(
      merge([
        P(at(ring(0.44, 0.05, 40, 10), 0, 0, 0, 1.15, 0, -0.5), I.brass, { id: 41 }),
        P(at(can(0.42, 0.42, 0.02, 36), 0, 0, 0, -0.42, 0, -0.5), tint(35, 0, 5), { id: 42, flat: 0.8 }),
      ]),
    ),
    beam = still(solid(P(can(0.36, 0.02, 1, 20, true), tint(0, 0, 90), { flat: 1, id: 43 }))),
    sm = puffs(9, [0, 0, 0], 4);
  glass.position.set(-0.62, 2.28, 0.2);
  s.add(bomb, fs, glass, beam, ...sm, rays(0.6, 1.75, 30, tint(0, 62, 96), tint(0, 18, 90), -3, 24));
  Object.assign(v, { scene: s, cam: c, sun: [-0.6, 1, 0.8], span: 2.6, at: [0, 1, 0], line: 2.6 });
  v.fit = (w, h) => {
    const A = w / h;
    const d = Math.max(6, 5 / A);
    c.position.set(0, 1.25, d);
    c.lookAt(0.16, 1.3, 0);
  };
  v.tap = (r, S) => {
    S.sound(printed() ? 'pop' : 'fuse');
    v.go = 1;
    return true;
  };
  v.step = (dt, S, t) => {
    S.woke = true;
    const out = S.fuse === 'out';
    v.go = Math.max(0, (v.go || 0) - dt);
    bomb.rotation.y = -0.25;
    bomb.run(0, {
      walk: 0,
      burn: 0.95,
      lit: out ? 0 : 1 + v.go * 0.5,
      spin: t * 7,
      grin: out ? 0 : 0.5 + 0.3 * Math.sin(t * 9),
      hop: v.go * 0.12 * Math.abs(Math.sin(t * 12)),
      tilt: 0.04 * Math.sin(t * (out ? 1.5 : 21)),
    });
    const e = bomb.star.getWorldPosition(V()),
      a = glass.position;
    beam.position.copy(a).add(e).multiplyScalar(0.5);
    beam.scale.set(1, a.distanceTo(e), 1);
    beam.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(e).normalize());
    beam.visible = !!printed() || !out;
    fs.visible = !printed() && !out;
    fs.position.set(0.52, 0.5, 0.75);
    fs.rotation.z = 0.3 + 0.05 * Math.sin(t * 13);
    fs.scale.setScalar(1 + 0.08 * Math.sin(t * 17));
    sm.forEach((m, i) => {
      const k = (t * 0.5 + i / 9) % 1;
      m.position.set(e.x + 0.16 * k + 0.13 * Math.sin(k * 7 + i), e.y + 0.1 + k * 1.25, e.z + 0.05);
      m.scale.setScalar((0.03 + 0.15 * k) * smooth(1, 0.75, k) + 0.001);
      m.visible = k > 0.04;
    });
  };
  return v;
}
