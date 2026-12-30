/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signs on the spindles. The studio's never moves. The one on the disc with the apps is an older toy than the disc: a board with a
// picture on either side. Spin it and it comes to rest on the next one.
import * as T from './kit/three.min.js';
import { at, can, join, mesh, paint } from './kit/geo.js';
import { BRAND, bomb } from './kit/studio.js';
import { loops } from './marks.js';
import { spare } from './page.js';
import { PLASTER } from './parts.js';

const INK = '#0c0d10',
  FLAT = Math.PI / 2; // a tin turned to face the front

const board = (r, thick, c, rough = 0.6) => paint(at(can(r, r, thick, 90), 0, 0, 0, FLAT), c, rough);
const pole = (from, to) =>
  paint(at(can(0.09, 0.09, to - from, 16), 0, (from + to) / 2, -0.02), BRAND.ink, 0.4);

/* the studio's mark: a cracked bomb on orange */
export function studioSign(foot, size = 0.56, up = 1.08) {
  const b = bomb({ fine: 0.9 }),
    list = [board(1.62, 0.2, BRAND.ivory), board(1.42, 0.24, BRAND.orange)];
  for (const g of [
    paint(b.body, INK, 0.28),
    paint(b.cap, INK, 0.32),
    paint(b.fuse, INK, 0.5),
    paint(at(b.star, 0, 0, 0.06), BRAND.ivory, 0.6, 0, 0.15),
    paint(at(b.crack, 0, 0, 0.012), BRAND.ivory, 0.6),
  ])
    list.push(g.scale(0.8, 0.8, 0.5).translate(-0.2, -0.24, 0.2));
  return [at(join(list), 0, foot + up, 0, 0, 0, 0, size), pole(foot, foot + up)];
}

/* An app's picture cut out of plaster, `size` high and facing z, with its back at z = 0. Lines inside other lines are holes. */
function relief(app, size, thick) {
  const rings = loops(app, 2.1).map((l) => l.map(([x, y]) => new T.Vector2(x * size, y * size)));
  const inside = (p, ring) =>
    ring.reduce((hit, a, i) => {
      const b = ring[(i + 1) % ring.length];
      return a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x ? !hit : hit;
    }, false);
  const holds = (n) =>
      rings
        .map((r, i) => i)
        .filter((i) => i !== n && inside(rings[n][0].clone().lerp(rings[n][1], 0.5), rings[i])),
    depth = rings.map((_, n) => holds(n).length),
    shapes = rings.map((r) => new T.Shape(r));
  rings.forEach((r, n) => {
    if (depth[n] % 2) shapes[holds(n).find((i) => depth[i] === depth[n] - 1)]?.holes.push(new T.Path(r));
  });
  const bevel = Math.min(thick * 0.4, size * 0.018);
  return T.toCreasedNormals(
    new T.ExtrudeGeometry(
      shapes.filter((_, n) => depth[n] % 2 === 0),
      {
        depth: thick - bevel,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 2,
        curveSegments: 1,
      },
    ),
    0.7,
  );
}

const R = 1.29, // the board
  THICK = 0.2,
  TURNS = spare ? 1 : 3, // half turns from one picture to the next: odd, or the wrong side would be in front
  LONG = spare ? 0.38 : 1.5; // seconds that takes. After the first half of it the next picture is nearly there
const ease = (t) => 1 - (1 - t) ** 3;

export class AppSign {
  constructor(material, foot) {
    this.group = new T.Group();
    this.group.position.y = foot;
    this.axle = new T.Group();
    this.axle.position.y = 1.66;
    this.material = material;
    this.group.add(
      mesh(pole(0, 0.61), material),
      this.axle.add(
        mesh(join([board(R, THICK, PLASTER), board(R * 0.88, THICK + 0.04, '#17307a', 0.55)]), material),
      ),
    );
    this.sides = [0, 1].map(() => this.axle.add(new T.Group()).children.at(-1));
    this.sides[1].rotation.y = Math.PI;
    this.figures = new Map();
    this.front = 0;
    this.t = LONG;
    this.from = this.to = 0;
  }
  #faces(app) {
    let faces = this.figures.get(app);
    if (!faces) {
      const colour = { attract: '#ff6743', orbit: '#ffd652', pour: '#69efff' }[app?.motion] ?? '#ffc21f';
      const die = paint(relief(app, R * 1.52, 0.13), colour, 0.32, 0.14);
      const face = mesh(die, this.material);
      face.position.z = THICK / 2 + 0.021;
      faces = [face, face.clone()];
    } else this.figures.delete(app);
    this.figures.set(app, faces);
    if (this.figures.size > 4) {
      const [key, old] = this.figures.entries().next().value;
      this.figures.delete(key);
      old[0].geometry.dispose(); // both sides carry the same casting
    }
    return faces;
  }
  #paint(side, app) {
    const g = this.sides[side];
    g.clear();
    if (app) g.add(this.#faces(app)[side]);
  }
  // A small impression for the coins. Cut the bevel once, on the large sign.
  stamp(app, size, thick) {
    const die = this.#faces(app)[0].geometry,
      k = size / (R * 1.52);
    const g = new T.BufferGeometry();
    g.setAttribute('position', die.attributes.position.clone());
    g.setAttribute('normal', die.attributes.normal.clone());
    if (die.index) g.setIndex(die.index.clone());
    return g.scale(k, k, thick / 0.13);
  }
  show(app) {
    for (const side of [0, 1]) this.#paint(side, app); // from across the table one sees its back
  }
  // d: which way it goes round
  turn(app, d, now = false) {
    if (now) return this.show(app);
    this.next = app;
    this.front = 1 - this.front;
    this.#paint(this.front, app);
    this.from = this.axle.rotation.y;
    // from wherever it is, on to the next time that this side is in front
    const half = this.front * Math.PI,
      least = this.from + d * (TURNS - 0.5) * Math.PI,
      whole = Math.PI * 2;
    this.to = half + (d > 0 ? Math.ceil : Math.floor)((least - half) / whole) * whole;
    this.t = 0;
  }
  // true while it is moving
  tick(dt) {
    if (this.t >= LONG) return false;
    this.t = Math.min(LONG, this.t + dt);
    const k = ease(this.t / LONG);
    this.axle.rotation.y = this.from + (this.to - this.from) * k;
    this.axle.rotation.z = 0.11 * Math.sin(k * 11) * (1 - k);
    if (this.t === LONG) {
      this.axle.rotation.y = this.front * Math.PI;
      this.#paint(1 - this.front, this.next);
    }
    return true;
  }
}
