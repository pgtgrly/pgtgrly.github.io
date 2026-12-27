/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small iron pan with an app's picture in it, made of food: noodles for the outline, egg and spring onion for the inside.
// One toss, and it all comes down again as the next picture.
import * as T from '../kit/three.min.js';
import { at, can, join, paint, turn } from '../kit/geo.js';
import { mix, rng, smooth } from '../kit/shape.js';
import { dots, loops } from '../marks.js';
import { VEG, onion } from './bits.js';
import { lit } from './light.js';
import { thing, ware } from './ware.js';

const SIZE = 11.5, // of the picture, in centimetres
  REACH = 7.4, // of the pan
  CRUMBS = 230,
  ROOM = 0.052, // kept free between the egg and the noodles, in pictures
  EVERY = 7, // one piece in so many is spring onion
  THREADS = 40, // noodles
  LONG = 7.4, // each
  FLIGHT = 0.405; // seconds of a toss

const PLACED = /* glsl */ `
attribute vec3 color; varying vec3 vP, vN, vC; varying float vI;
void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(m) * normal); vC = color; vI = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * p; }`;
const crumb = () => {
  const g = new T.IcosahedronGeometry(0.47, 3),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      k =
        1 +
        0.26 * Math.sin(x * 6.4 + y * 3) +
        0.2 * Math.sin(z * 7.7 - x * 3) +
        0.1 * Math.sin(y * 13 + z * 9);
    p.setXYZ(i, x * k * 1.15, y * k * 0.52, z * k);
  }
  g.computeVertexNormals();
  return paint(g, '#f2a81c');
};

export class Mark {
  constructor(eye, links, app) {
    this.recipes = new Map();
    this.parts = {
      m: new T.Matrix4(),
      q: new T.Quaternion(),
      e: new T.Euler(),
      v: new T.Vector3(),
      s: new T.Vector3(),
    };
    this.links = links;
    this.group = new T.Group();
    this.pan = new T.Group();
    const iron = ware(eye, 'plain', {
        more: 'float f = fbm(vL * 1.3), oil = smoothstep(.40, .62, f) * step(.0, vL.y); c *= .6 + .9 * f; rough = mix(.42, .08, oil); vec3 i = floor(vL * 1.5); n = normalize(n + (h3(i) - .5) * .10 * step(length(vL.xz), 6.2));',
      }),
      body = join([
        paint(
          turn(
            [
              [0.01, 0],
              [5.9, 0.02],
              [6.5, 0.2],
              [7.3, 1.25],
              [7.55, 1.3],
              [7.55, 1.1],
              [6.7, -0.2],
              [6, -0.42],
              [0.01, -0.42],
            ],
            90,
          ),
          '#1b1614',
          0.35,
          0.4,
        ),
        paint(at(can(0.5, 0.42, 2.6, 14), 0, 1.35, 8.2, -1.32 + Math.PI), '#1b1614', 0.35, 0.4),
      ]),
      handle = paint(at(can(0.46, 0.62, 8.6, 20), 0, 2.6, 13.6, Math.PI - 1.34), '#5a2c14', 0.35, 0);
    this.pan.add(thing(body, iron), thing(handle, ware(eye, 'wood')));
    this.group.add(this.pan);
    const shadow = new T.ShaderMaterial({
      vertexShader:
        'void main(){ gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
      side: T.DoubleSide,
    });
    const many = (g, n) => {
      const m = new T.InstancedMesh(g, lit(PLACED, VEG, { uEye: eye }, { side: T.DoubleSide }), n);
      m.userData.shadow = shadow;
      m.frustumCulled = false;
      this.group.add(m);
      return m;
    };
    this.green = Math.ceil(CRUMBS / EVERY);
    this.egg = many(crumb(), CRUMBS - this.green);
    this.onion = many(onion(), this.green);
    const r = rng(88);
    this.lots = Array.from({ length: CRUMBS + THREADS }, () => ({
      late: r() * 0.22,
      up: 0.7 + r() * 0.6,
      spin: (r() - 0.5) * 14,
      turn: r() * 6.28,
      tip: r() - 0.5,
      size: 0.62 + r() * 0.75,
      side: r() - 0.5,
    }));
    this.fly = 1;
    this.aim = 0.3; // which way the handle points
    this.put(app);
    this.from = this.to;
  }
  // where every piece of an app's picture goes, flat in the pan: x across, z towards us
  put(app) {
    this.mode = app?.motion;
    if (this.recipes.has(app)) {
      this.to = this.recipes.get(app);
      return;
    }
    const edge = loops(app, 1.5).flat();
    const spots = [];
    const inside = dots(app, CRUMBS * 3);
    outer: for (const [x, y] of inside) {
      for (let j = 0; j < edge.length; j++) {
        const dx = edge[j][0] - x,
          dy = edge[j][1] - y;
        if (dx * dx + dy * dy <= ROOM * ROOM) continue outer;
      }
      spots.push([x * SIZE, -y * SIZE]);
      if (spots.length === CRUMBS) break;
    }
    // Slender signs still get an even scatter of chopped spring onion.
    if (spots.length < CRUMBS * 0.29) {
      spots.length = 0;
      for (const [x, y] of inside.slice(0, CRUMBS)) spots.push([x * SIZE, -y * SIZE]);
    }
    const lines = loops(app, 1.5).map((l) => l.map(([x, y]) => [x * SIZE * 1.02, -y * SIZE * 1.02])),
      runs = lines.map((l) => {
        const far = [0];
        for (let i = 1; i <= l.length; i++)
          far.push(
            far[i - 1] + Math.hypot(l[i % l.length][0] - l[i - 1][0], l[i % l.length][1] - l[i - 1][1]),
          );
        return { l, far, all: far.at(-1) };
      }),
      all = runs.reduce((s, k) => s + k.all, 0),
      threads = [];
    // noodles share the outline out between them, as many times round as they reach
    for (let k = 0; k < THREADS; k++) {
      const pass = ((k + 0.5) / THREADS) * ((THREADS * LONG * 0.8) / all),
        round = Math.floor(pass);
      let d = (pass - round) * all,
        run = runs[0];
      for (run of runs) {
        if (d < run.all) break;
        d -= run.all;
      }
      const out = ((round % 3) - 1) * 0.3,
        high = 0.25 + (round % 3 === 1 ? 0.28 : 0) + (round > 2 ? 0.25 : 0);
      threads.push(
        Array.from({ length: this.links }, (_, i) => {
          const s = (((d + (i / (this.links - 1) - 0.5) * LONG) % run.all) + run.all) % run.all;
          let j = 1;
          while (j < run.far.length - 1 && run.far[j] < s) j++;
          const a = run.l[j - 1],
            b = run.l[j % run.l.length],
            len = run.far[j] - run.far[j - 1] || 1,
            f = (s - run.far[j - 1]) / len,
            dx = (b[0] - a[0]) / len,
            dy = (b[1] - a[1]) / len;
          return [
            a[0] + dx * len * f - dy * out,
            high + 0.06 * Math.sin(s * 2 + k),
            a[1] + dy * len * f + dx * out,
          ];
        }),
      );
    }
    this.to = { spots, threads };
    if (this.recipes.size >= 5) this.recipes.delete(this.recipes.keys().next().value);
    this.recipes.set(app, this.to);
  }
  change(app, snap) {
    this.from = this.to;
    this.put(app);
    this.fly = snap ? 1 : 0;
    this.settled = false;
  }
  get threads() {
    return THREADS;
  }
  get long() {
    return LONG;
  }
  tick(dt) {
    if (this.settled) return;
    if (this.fly < 1) this.fly = Math.min(1, this.fly + dt / FLIGHT);
    const f = this.fly,
      kick = Math.exp(-(((f - 0.08) / 0.07) ** 2)) - 0.45 * Math.exp(-(((f - 0.56) / 0.075) ** 2));
    this.pan.position.y = f < 1 ? kick * 1.1 : 0;
    this.pan.rotation.set(f < 1 ? kick * 0.1 : 0, this.aim, 0);
    const { m, q, e, v, s } = this.parts;
    const orbit = this.mode === 'orbit',
      toward = this.mode === 'attract',
      rain = this.mode === 'pour';
    const { spots: A } = this.from,
      { spots: B } = this.to;
    for (let i = 0; i < CRUMBS; i++) {
      const l = this.lots[i],
        // The outline and egg land first. A handful of crumbs trail above
        // the new shape, even on a phone that only saw four frames of the arc.
        p =
          i % 14 === 0
            ? smooth(0.06 + l.late, 0.78 + l.late, f)
            : smooth(0.024 + l.late * 0.35, 0.51 + l.late * 0.4, f),
        a = A[i % A.length] ?? [0, 0],
        b = B[i % B.length] ?? [0, 0],
        air = Math.sin(p * Math.PI);
      v.set(
        mix(a[0], b[0], p) + (toward ? -a[0] * 0.8 : orbit ? -a[1] * 0.85 : l.side * 5) * air,
        (i % EVERY ? 0.34 + (i % 3) * 0.08 : 0.86) +
          air * (rain ? 9 : 6) * l.up +
          (f < 1 ? kick * (1.1 - mix(a[1], b[1], p) * 0.1) * (1 - air) : 0),
        mix(a[1], b[1], p) + (toward ? -a[1] * 0.8 : orbit ? a[0] * 0.85 : l.tip * 4) * air,
      );
      e.set(l.tip * 0.5 + air * l.spin, l.turn + air * l.spin * 0.4, l.side * 0.5);
      s.setScalar(l.size * (i % EVERY ? 1 : 0.4) + (i % EVERY ? 0 : 0.6));
      m.compose(v, q.setFromEuler(e), s);
      if (i % EVERY) this.egg.setMatrixAt(i - 1 - Math.floor(i / EVERY), m);
      else this.onion.setMatrixAt(i / EVERY, m);
    }
    this.egg.instanceMatrix.needsUpdate = this.onion.instanceMatrix.needsUpdate = true;
    this.settled = this.fly === 1;
  }
  // tell the strands where to be. first: the number of my first strand
  goals(goal, first = 0) {
    this.group.updateMatrixWorld();
    const m = this.group.matrixWorld.elements,
      n = this.links;
    for (let k = 0; k < THREADS; k++) {
      const l = this.lots[CRUMBS + k],
        p = smooth(0.01 + l.late * 0.22, 0.36 + l.late * 0.36, this.fly),
        air = Math.sin(p * Math.PI),
        a = this.from.threads[k],
        b = this.to.threads[k];
      for (let i = 0; i < n; i++) {
        const x = mix(a[i][0], b[i][0], p) + air * (l.side * 6 + Math.sin(i * 0.5 + l.turn) * 0.8),
          y = mix(a[i][1], b[i][1], p) + air * (6.8 * l.up + Math.cos(i * 0.4 + l.turn) * 0.9),
          z = mix(a[i][2], b[i][2], p) + air * l.tip * 5,
          o = ((first + k) * n + i) * 4;
        goal[o] = m[0] * x + m[4] * y + m[8] * z + m[12];
        goal[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
        goal[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        goal[o + 3] = mix(0.5 + 0.136 * (1 - smooth(0.63, 0.81, this.fly)), 0.31, air);
      }
    }
  }
}
export { REACH };
