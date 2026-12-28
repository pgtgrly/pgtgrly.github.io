/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shop's mechanical signs. Enamel faces, a brass return, rows of
// bulbs, and a few loose bearings that follow each sign's own rhythm.
import * as T from '../kit/three.min.js';
import { at, join, paint } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { loops } from '../marks.js';

const BRASS = '#c07326';
const INK = '#11142b';
const ENAMEL = { attract: '#243393', orbit: '#532078', pour: '#066a6f' };
const TAU = Math.PI * 2;
const TURN = 0.81;
const SOCKETS = 128;

function sign(app) {
  const face = ENAMEL[app.motion] ?? '#272042';
  const parts = [],
    lamps = [],
    contours = loops(app, 1.4);
  for (const path of contours) {
    // The lamps use the regular samples. The brass only needs the
    // corners and curves, so discard points on straight edges.
    const border = path.filter(([x, y], i) => {
      const [a, b] = path[(i + path.length - 1) % path.length];
      const [c, d] = path[(i + 1) % path.length];
      return Math.abs((x - a) * (d - y) - (y - b) * (c - x)) > 1e-7;
    });
    const outline = (border.length > 2 ? border : path).map(([x, y]) => new T.Vector2(x, y));
    const shape = new T.Shape(outline);
    // Where the mark has narrow insets, fit a strip of white enamel
    // instead of asking the cutter to make a zero-width seam.
    const size = Math.abs(T.ShapeUtils.area(outline));
    const [p, q] = [outline[0], outline[Math.floor(outline.length / 2)]];
    const mid = p.clone().lerp(q, 0.5);
    const strip = contours.some((r) => {
      if (r === path) return false;
      const points = r.map(([x, y]) => new T.Vector2(x, y));
      return Math.abs(T.ShapeUtils.area(points)) > size && inside(mid, points);
    });
    const cut = (depth, bevel) =>
      new T.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
    if (strip) {
      parts.push(paint(at(cut(0.01, 0.002), 0, 0, 0.075), '#ffefbc', 0.22, 0.15, 0.9));
      continue;
    }
    parts.push(paint(at(cut(0.115, 0.017), 0, 0, -0.076), BRASS, 0.24, 0.57));
    parts.push(paint(at(cut(0.132, 0.006), 0, 0, -0.064), face, 0.31, 0.11));
    const n = Math.max(4, Math.round(path.length / 4));
    for (let j = 0; j < n; j++) {
      const [x, y] = path[Math.floor((path.length * j) / n)];
      lamps.push([x, y]);
    }
  }
  return { body: join(parts), lamps };
}

function inside({ x, y }, points) {
  let odd = false;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    if (a.y > y !== b.y > y && x < a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)) odd = !odd;
  }
  return odd;
}

export class Marquee {
  constructor(mat, { win: [a, e, lo] }, narrow) {
    const wide = narrow ? 1.38 : 2.04;
    this.base = new T.Group();
    this.base.position.set(narrow ? (a + e) / 2 : a + 1.4, lo, -0.84);
    this.base.scale.setScalar(wide);
    const step = (r, h, y, c) =>
      paint(at(new T.CylinderGeometry(r, r + 0.008, h, 40), 0, y, 0), c, 0.23, 0.54);
    const plinth = join([
      step(0.36, 0.038, 0.019, INK),
      step(0.35, 0.018, 0.047, BRASS),
      step(0.29, 0.03, 0.07, INK),
      step(0.17, 0.025, 0.096, BRASS),
      step(0.028, 0.27, 0.24, BRASS),
    ]);
    this.base.add(new T.Mesh(plinth, mat));
    this.head = new T.Group();
    this.head.position.y = 0.53;
    this.base.add(this.head);
    this.body = new T.Mesh(new T.BufferGeometry(), mat);
    // The same bulbs go back into the new sockets. Reuse a single
    // position buffer instead of building a new sphere for every point.
    const bulb = paint(new T.SphereGeometry(0.011, 7, 4), '#ffdb8c', 0.2, 0, 1.9);
    this.lamps = new T.InstancedMesh(bulb, mat, SOCKETS);
    this.lamps.count = 0;
    this.socket = new T.Matrix4();
    this.head.add(this.body, this.lamps);
    const bearing = paint(new T.SphereGeometry(0.024, 10, 6), '#ffed9f', 0.22, 0.45, 0.5);
    this.loose = Array.from({ length: 11 }, () => {
      const ball = new T.Mesh(bearing, mat);
      this.head.add(ball);
      return ball;
    });
    this.base.visible = false;
    this.signs = new Map();
  }
  show(app, d, still) {
    this.base.visible = !!app;
    if (!app) return;
    this.pending = app;
    this.lamps.visible = true;
    this.direction = d;
    this.motion = app.motion;
    this.age = still ? TURN : 0;
  }
  hang(app) {
    if (!this.signs.has(app)) {
      if (this.signs.size >= 3) {
        const old = this.signs.keys().next().value;
        this.signs.get(old).body.dispose();
        this.signs.delete(old);
      }
      this.signs.set(app, sign(app));
    }
    const { body, lamps } = this.signs.get(app);
    this.body.geometry = body;
    const n = (this.lamps.count = Math.min(SOCKETS, lamps.length));
    for (let i = 0; i < n; i++) {
      const [x, y] = lamps[Math.floor((i * lamps.length) / n)];
      this.lamps.setMatrixAt(i, this.socket.makeTranslation(x, y, 0.078));
    }
    this.lamps.instanceMatrix.needsUpdate = true;
    this.lamps.computeBoundingSphere();
  }
  switch(still) {
    this.lamps.visible = !this.lamps.visible;
    this.direction *= -1;
    this.age = still ? TURN : 0;
  }
  draw(dt, still) {
    if (this.pending) {
      this.hang(this.pending);
      this.pending = null;
    }
    const t = (this.age += still ? 0 : dt);
    const open = smooth(0, TURN, t);
    const angle = 1 - open;
    this.head.rotation.y =
      this.direction * (angle * 1.65 - 0.19 * Math.sin(open * Math.PI)) +
      (still ? 0 : 0.14 * Math.sin(t * 1.12));
    this.head.rotation.z = 0.09 * Math.sin(open * TAU) * angle;
    this.loose.forEach((o, i) => {
      const side = i % 2 ? 1 : -1;
      const f = (i / this.loose.length + t * 0.48) % 1;
      const a = f * TAU;
      let s = 0.65;
      if (this.motion === 'attract') {
        const close = f * f;
        // Filings snap onto alternate poles from the middle of the gap.
        o.position.set(
          side * (0.04 + 0.21 * close),
          0.04 + 0.31 * close + 0.045 * Math.sin(Math.PI * f),
          0.11,
        );
        s = 0.6 * Math.sin(Math.PI * f) ** 0.35;
      } else if (this.motion === 'pour') {
        // The drop and the scattered grains both fall to the base.
        o.position.set(side * (0.04 + 0.23 * f) * Math.abs(Math.sin(i * 7.9)), -0.1 - 0.29 * f * f, 0.115);
        s = 0.61 * (1 - f * 0.6);
      } else {
        o.position.set(0.48 * Math.cos(a), 0.32 * Math.sin(a), 0.22 * Math.sin(a));
        s = this.motion === 'orbit' ? 0.94 - i * 0.065 : 0.43;
      }
      o.scale.setScalar(s);
    });
  }
}
