/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flight of broad dark steps, like the tiers of an old workbench. Each place has its own.
import * as T from './kit/three.min.js';
import { DULL, bake, boards } from './wood.js';

const LIP = 0.05; // how round the edge is
const BACK = -7; // how far the first one goes back
const WIDE = 60;

// a long box with a rounded front edge, its top at y = 0
function plank(back, front, high) {
  const s = new T.Shape();
  s.moveTo(-back, 0);
  s.lineTo(-front + LIP, 0);
  s.absarc(-front + LIP, -LIP, LIP, Math.PI / 2, Math.PI, false);
  s.lineTo(-front, -high);
  s.lineTo(-back, -high);
  const g = new T.ExtrudeGeometry(s, { depth: WIDE, bevelEnabled: false, curveSegments: 5 });
  g.rotateY(Math.PI / 2);
  g.translate(-WIDE / 2, 0, 0);
  return T.toCreasedNormals(g, 0.9);
}

export class Steps {
  constructor(world) {
    this.world = world;
    this.group = new T.Group();
    this.tile = bake(world.look);
    this.solid = [this.group];
  }
  // puts every place where the one before ends
  lay(places) {
    let [y, z] = [0, 0];
    places.forEach((p, i) => {
      if (i) y -= p.rise;
      p.o.set(0, y, z);
      p.group.position.copy(p.o);
      const next = places[i + 1];
      const step = new T.Mesh(plank(i ? -0.2 : BACK, p.front, (next?.rise ?? 9) + 0.02), this.wood(i));
      step.position.copy(p.o);
      this.group.add(step);
      z += p.front;
    });
    this.places = places;
  }
  // the same boards, sawn from another place
  wood(i, mirror = this.world.mirror) {
    const mat = boards(this.tile, mirror ?? DULL);
    mat.uniforms.uGrain.value.set(0.13 + i * 0.37, 0.29 + i * 0.71);
    return mat;
  }
  // the height of the step whose mirror picture is wanted
  near(i) {
    return this.places[i].o.y;
  }
}
