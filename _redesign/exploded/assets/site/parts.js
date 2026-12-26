/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every part of the watch, in its place. E says how far along the axis it goes when the watch is opened.
import * as T from './kit/three.min.js';
import { join } from './kit/geo.js';
import { loaded } from './faces.js';
import { front } from './parts/front.js';
import { dial } from './parts/dial.js';
import { discs } from './parts/window.js';
import { visitor } from './parts/guest.js';
import { under, mainplate, power, train, balance } from './parts/works.js';
import { stranger } from './parts/stranger.js';
import { bridges, winding } from './parts/bridges.js';
import { rotor, body, back } from './parts/outside.js';
import { strap } from './parts/strap.js';
await loaded;

export function build(sharp = 1) {
  const S = Math.round(2048 * sharp), // pixels across whatever is printed or cut
    parts = [],
    group = new T.Group();

  // kind, shapes, material, place, distance along the axis, and anything special
  const add = (kind, g, mat, [x, y, z], E, o = {}) => {
    g = Array.isArray(g) ? join(g) : g;
    const m = new T.Mesh(g, mat);
    m.castShadow = o.shadow !== false;
    m.receiveShadow = true;
    g.computeBoundingSphere();
    const p = {
      kind,
      mesh: m,
      home: new T.Vector3(x, y, z),
      E,
      out: o.out || [0, 0],
      front: E > 7,
      turn: o.turn || null,
      r: g.boundingSphere.radius,
      c: g.boundingSphere.center.clone(),
      ...o.more,
    };
    m.userData.part = p;
    m.position.copy(p.home);
    parts.push(p);
    group.add(m);
    return p;
  };

  front(add);
  dial(add, S);
  discs(add);
  visitor(add);
  under(add);
  mainplate(add);
  power(add);
  train(add);
  balance(add);
  stranger(add);
  bridges(add, S);
  winding(add);
  rotor(add);
  body(add);
  back(add, S);
  strap(add);
  return { parts, group };
}
