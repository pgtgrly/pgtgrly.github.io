/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last stop: boards to sit on with a bowl of tea, and at the far end of the garden a clay wall with bushes in front of it.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { Many, at, box, can, mesh } from '../kit/geo.js';
import { stuff } from '../kit/look.js';
import { boulderish } from './stones.js';

const BOARD = 0.92, // how wide one board is
  LONG = 9, // and how long
  AWAY = 12.6; // from the boards to the wall
export const HIGH = 0.6; // how high you sit

/* boards with their ends to the garden */
function boards(S, wide) {
  const g = new T.Group(),
    r = rng(47),
    n = Math.ceil(wide / BOARD) + 1;
  for (let i = 0; i < n; i++)
    g.add(
      mesh(
        at(
          box(BOARD - 0.018, 0.2, LONG, 0.02),
          (i - n / 2 + 0.5) * BOARD,
          HIGH - 0.1,
          LONG / 2 + (r() - 0.5) * 0.02,
        ),
        S.wood,
      ),
    );
  g.add(mesh(at(box(wide * 1.2, 0.34, 0.16, 0.02), 0, 0.34, 0.22), S.bar));
  g.add(
    mesh(
      at(new T.PlaneGeometry(wide * 1.2, LONG), 0, 0.1, LONG / 2 + 0.2, -Math.PI / 2),
      new T.MeshStandardMaterial({ color: '#070605' }),
    ),
  );
  return g;
}

/* a clay wall under a little roof of tiles, and bushes clipped round */
function wall(w, S) {
  const g = new T.Group(),
    clay = stuff(
      w.look.tile({
        size: 512,
        bump: 0.7,
        height: 'h=.004*tf(p,5.)+.001*tf(p+.2,60.);id=vec3(tf(p+.5,4.),tn(p*120.,120.),0.);',
        colour: 'c=mix(vec3(.46,.31,.16),vec3(.66,.49,.29),id.x);c*=.9+.2*id.y;rough=.95;',
      }),
      {
        map: 'tri',
        scale: 0.22,
        vary: 0.25,
        key: 'clay',
        extra:
          'c*=mix(vec3(.50,.52,.48),vec3(1.25,1.18,1.05),smoothstep(.0,1.9,W.y+(wn(W*vec3(.9,.3,.9))-.5)*1.6));c*=.8+.35*wn(vec3(W.x*2.2,W.y*.25,0.));',
      },
    ),
    wide = w.tall ? 34 : 56,
    n = Math.ceil(wide / 0.44),
    tile = new Many(at(can(0.215, 0.2, 1.1, 10), 0, 0, 0, Math.PI / 2 - 0.42), S.boulder, n * 2);
  g.add(mesh(at(box(wide, 2.5, 0.5, 0.03), 0, 1.25, 0), clay));
  g.add(mesh(at(box(wide, 0.1, 1.5, 0.02), 0, 2.55, 0), S.bar));
  for (let i = 0; i < n; i++) {
    tile.put((i - n / 2) * 0.44, 2.86, 0.45);
    tile.put((i - n / 2) * 0.44, 2.86, -0.45, Math.PI - 0.84);
  }
  g.add(tile.done().mesh);
  for (const s of [-1, 1])
    g.add(mesh(at(box(wide, 0.06, 1.12, 0.01), 0, 2.84, s * 0.45, s * 0.42), S.boulder));
  g.add(mesh(at(can(0.17, 0.17, wide, 12), 0, 3.12, 0, 0, 0, Math.PI / 2), S.boulder));
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 2.5 + Math.sin(i * 5) * 0.9,
      a = 1.0 + 0.6 * Math.abs(Math.sin(i * 3.7)),
      b = mesh(boulderish(i + 30, a * 1.25, a, a * 0.95, 0, 4), S.bush);
    b.position.set(x, a * 0.35, 1.5 + Math.sin(i * 2.3) * 0.5);
    g.add(b);
  }
  return g;
}

function tea() {
  const g = new T.Group(),
    side = [
      [0, 0.05],
      [0.1, 0.05],
      [0.12, 0.0],
      [0.15, 0.0],
      [0.16, 0.06],
      [0.245, 0.16],
      [0.27, 0.3],
      [0.262, 0.335],
      [0.245, 0.33],
      [0.232, 0.18],
      [0.15, 0.1],
      [0, 0.09],
    ],
    bowl = new T.LatheGeometry(
      side.map((p) => new T.Vector2(Math.max(p[0], 1e-4), p[1])),
      40,
    ),
    glaze = (color, roughness, side) =>
      new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.8, clearcoatRoughness: 0.2, side }),
    top = new T.Mesh(
      at(new T.CircleGeometry(0.236, 32), 0, 0.235, 0, -Math.PI / 2),
      glaze('#6d8c1e', 0.06, T.FrontSide),
    );
  bowl.computeVertexNormals();
  top.receiveShadow = true;
  g.add(mesh(bowl, glaze('#2f3d3a', 0.32, T.DoubleSide)), top);
  return g;
}

export class Seat {
  constructor(w, S) {
    this.w = w;
    this.group = new T.Group();
    this.boards = boards(S, w.tall ? 26 : 34);
    this.wall = wall(w, S);
    this.cup = tea();
    this.group.add(this.boards, this.wall, this.cup);
    w.scene.add(this.group);
  }
  // edge: how far down the garden the boards begin
  put(edge) {
    this.edge = edge;
    this.boards.position.z = edge;
    this.wall.position.z = edge - AWAY;
  }
  step() {
    const { w } = this;
    this.group.visible = Math.abs(this.edge - AWAY / 2 - w.zc) < w.sand.deep + AWAY / 2;
  }
}
export { AWAY };
