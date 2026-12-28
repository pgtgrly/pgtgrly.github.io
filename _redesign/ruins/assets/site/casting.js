/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// While the foundry still has a fire, Botch and Fetch can turn the mould.
// A moving rim of rivets catches the light, and a stroke of the bellows
// brings a fresh casting back to a red heat.
import * as T from './kit/three.min.js';
import { at, join, mesh } from './kit/geo.js';
import { TAU, smooth } from './kit/shape.js';
import { loops } from './marks.js';
import { plate } from './shapes.js';

function cuts(app) {
  const paths = loops(app, 1.15).map((p) => {
    // A straight edge only needs its two corners for the bevel.
    const edge = p.filter(([x, y], i) => {
      const [a, b] = p[(i + p.length - 1) % p.length];
      const [c, d] = p[(i + 1) % p.length];
      return Math.abs((x - a) * (d - y) - (y - b) * (c - x)) > 1e-7;
    });
    return (edge.length > 2 ? edge : p).map(([x, y]) => [3.87 * x, 3.87 * y]);
  });
  // Some contours are cooling slots within a larger casting.
  const within = ([x, y], loop) => {
    let inside = false;
    for (let i = 0; i < loop.length; i++) {
      const [ax, ay] = loop[i],
        [bx, by] = loop[(i + 1) % loop.length];
      if (ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) inside = !inside;
    }
    return inside;
  };
  const places = paths.map((loop) => {
    const [x, y] = loop[0];
    return paths.filter((p) => p !== loop && within([x, y], p));
  });
  const pieces = [];
  for (const [i, loop] of paths.entries()) {
    if (places[i].length % 2) continue;
    const gaps = paths.filter(
      (_, j) => places[j].length === places[i].length + 1 && places[j].includes(loop),
    );
    pieces.push(plate(loop, 0.31, gaps, 0.023));
  }
  return join(pieces);
}

export class Casting {
  constructor(parent, mat, brass, iron, sparks) {
    this.group = new T.Group();
    this.group.position.y = 0.03;
    parent.add(this.group);
    this.sparks = sparks;
    this.body = mesh(new T.BufferGeometry(), mat);
    this.ring = mesh(
      join([
        new T.TorusGeometry(2.05, 0.11, 9, 48),
        ...Array.from({ length: 16 }, (_, i) => {
          const a = (i * TAU) / 16;
          return at(
            new T.CylinderGeometry(0.077, 0.118, 0.095, 6),
            2.05 * Math.cos(a),
            2.05 * Math.sin(a),
            0.12,
            Math.PI / 2,
          );
        }),
      ]),
      brass,
    );
    this.group.add(this.ring, this.body, mesh(new T.TorusGeometry(2.05, 0.19, 8, 54), iron));
    this.body.position.z = 0.018;
    this.ring.position.z = 0.145;
    this.heat = 0;
    this.age = 0;
    this.casts = new Map();
    this.point = new T.Vector3();
    this.speed = new T.Vector3();
    this.orientation = new T.Quaternion();
  }
  select(app, d, still) {
    this.group.visible = !!app;
    if (!app) return;
    const colors = {
      attract: ['#ec8639', '#f9400f'],
      orbit: ['#8bd0ff', '#2f77fa'],
      pour: ['#74efd5', '#08c6af'],
    };
    const [glaze, red] = colors[app.motion] ?? ['#f0ae5d', '#e4490c'];
    this.motion = app.motion;
    this.d = d;
    this.body.material.color.set(glaze);
    this.body.material.emissive.set(red);
    this.age = still ? 1 : 0;
    this.heat = still ? 0 : 0.8;
    this.pending = app;
  }
  mould(app) {
    if (!this.casts.has(app)) {
      if (this.casts.size >= 3) {
        const old = this.casts.keys().next().value;
        this.casts.get(old).dispose();
        this.casts.delete(old);
      }
      this.casts.set(app, cuts(app));
    }
    this.body.geometry = this.casts.get(app);
  }
  feed(still) {
    this.heat = still && this.heat ? 0 : 1;
    this.d *= -1;
  }
  draw(dt, still) {
    // Form the casting only when a frame needs it. A reader turning
    // through the apps can skip a mould before it is cut.
    if (this.pending) {
      this.mould(this.pending);
      this.pending = null;
    }
    const t = (this.age += still ? 0 : dt);
    this.heat = Math.max(0, this.heat - (still ? 0 : dt * 0.72));
    const hard = this.heat ** 2;
    const dip = 1 - smooth(0, 0.78, t);
    this.group.rotation.x = dip * 1.16 + (still ? 0 : 0.078 * Math.cos(t * 1.4));
    this.body.rotation.z = this.d * 0.16 * dip + (still ? 0 : 0.06 * Math.sin(t * 2.35));
    this.body.material.emissiveIntensity = 0.52 + 2.8 * hard + (still ? 0 : 0.15 * Math.sin(t * 2));
    this.ring.rotation.z += still ? 0 : this.d * dt * (0.24 + hard * 3.2);
    if (still || !dt || Math.random() > dt * (14 + hard * 100)) return;
    // Sparks catch at the poles, spin off the rim, or drip from the lip.
    const a = Math.random() * TAU;
    const s = Math.random() < 0.5 ? -1 : 1;
    const { sin, cos } = Math;
    const p = this.point,
      v = this.speed;
    if (this.motion === 'attract') {
      p.set(0.06 * s, 0.43, 0.23);
      v.set(s * (1.55 + Math.random()), 3.15, 0.28);
    } else if (this.motion === 'pour') {
      p.set(s * Math.random() * 0.81, -1.31, 0.18);
      v.set(s * Math.random(), -0.17, 0.45);
    } else {
      p.set(2 * cos(a), 2 * sin(a), 0.22);
      v.set(-sin(a) * 2, cos(a) * 2 + 2, 0.48);
    }
    this.group.localToWorld(p);
    v.applyQuaternion(this.group.getWorldQuaternion(this.orientation));
    this.sparks.add(
      p.x,
      p.y,
      p.z,
      v.x,
      v.y,
      v.z,
      0.38 + 0.4 * Math.random(),
      0.03 + 0.035 * hard,
      6.2,
      2.8,
      0.35,
    );
  }
}
