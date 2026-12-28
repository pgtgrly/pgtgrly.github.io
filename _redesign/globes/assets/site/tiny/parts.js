/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The box of parts every small world is built from. Everything stands in a ball of radius 1, on ground at about -.46.
import * as T from '../kit/three.min.js';
import { GLYPH } from '../kit/strokes.js';
import { fbm, rng } from '../kit/shape.js';

const linear = new Map();
const tint = (hex) => {
  if (!linear.has(hex)) {
    if (linear.size >= 512) linear.delete(linear.keys().next().value);
    linear.set(hex, new T.Color(hex).toArray());
  }
  return linear.get(hex);
};
const [m4, n3, v, turn, e] = [
  new T.Matrix4(),
  new T.Matrix3(),
  new T.Vector3(),
  new T.Quaternion(),
  new T.Euler(),
];
const size = new T.Vector3();
const made = new Map();
const once = (key, make) => {
  if (!made.has(key)) {
    if (made.size >= 96) made.delete(made.keys().next().value);
    made.set(key, make());
  }
  return made.get(key);
};

export const FLOOR = -0.46;

export class Tiny {
  constructor(seed = 1) {
    this.rand = rng(seed);
    this.p = [];
    this.n = [];
    this.c = []; // colour, and how much it glows
    this.m = []; // rough, metal, takes snow
    this.i = [];
    this.stack = [new T.Matrix4()];
    this.depth = 0;
  }

  // chance: a number between a and b
  any(a = 0, b = 1) {
    return a + (b - a) * this.rand();
  }
  pick(list) {
    return list[Math.floor(this.rand() * list.length)];
  }
  many(n, f) {
    for (let i = 0; i < n; i++) f(i, n < 2 ? 0 : i / (n - 1));
    return this;
  }

  // everything made inside draw() stands at x, y, z, turned and scaled
  at(x, y, z, draw, { ry = 0, rx = 0, rz = 0, s = 1 } = {}) {
    m4.compose(
      v.set(x, y, z),
      turn.setFromEuler(e.set(rx, ry, rz, 'YXZ')),
      Array.isArray(s) ? size.fromArray(s) : size.setScalar(s),
    );
    // Keep one matrix at each nesting depth, even when a carving has
    // hundreds of differently turned leaves or letters.
    const parent = this.stack[this.depth++];
    (this.stack[this.depth] ??= new T.Matrix4()).multiplyMatrices(parent, m4);
    draw(this);
    this.depth--;
    return this;
  }

  add(
    g,
    colour,
    {
      x = 0,
      y = 0,
      z = 0,
      rx = 0,
      ry = 0,
      rz = 0,
      s = 1,
      rough = 0.6,
      metal = 0,
      glow = 0,
      snow = 1,
      shade,
    } = {},
  ) {
    m4.compose(
      v.set(x, y, z),
      turn.setFromEuler(e.set(rx, ry, rz, 'YXZ')),
      Array.isArray(s) ? size.fromArray(s) : size.setScalar(s),
    );
    m4.premultiply(this.stack[this.depth]);
    n3.getNormalMatrix(m4);
    const [P, N] = [g.attributes.position, g.attributes.normal];
    const from = this.p.length / 3;
    const base = typeof colour === 'function' ? null : tint(colour);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k);
      const dim = shade ? shade(v.x, v.y, v.z) : 1;
      v.applyMatrix4(m4);
      const here = base ?? tint(colour(v.x, v.y, v.z, k)); // a colour may depend on where in the globe it is
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(n3).normalize();
      this.n.push(v.x, v.y, v.z);
      this.c.push(here[0] * dim, here[1] * dim, here[2] * dim, glow);
      this.m.push(rough, metal, snow);
    }
    if (g.index) for (const k of g.index.array) this.i.push(from + k);
    else for (let k = 0; k < P.count; k++) this.i.push(from + k);
    return this;
  }

  // ---- solids. x, y, z is the middle of the foot, unless it says otherwise ----
  box(w, h, d, x, y, z, colour, o = {}) {
    return this.add(
      once('box', () => new T.BoxGeometry(1, 1, 1)),
      colour,
      { ...o, x, y: y + h / 2, z, s: [w, h, d] },
    );
  }
  ball(r, x, y, z, colour, o = {}) {
    const k = Array.isArray(r) ? r : [r, r, r];
    const fine = o.fine ?? (Math.max(...k) > 0.16 ? 22 : Math.max(...k) > 0.05 ? 14 : 8);
    return this.add(
      once('ball' + fine, () => new T.SphereGeometry(1, fine, Math.ceil(fine * 0.7))),
      colour,
      { ...o, x, y, z, s: k },
    );
  }
  cyl(r, h, x, y, z, colour, o = {}) {
    const [a, b] = Array.isArray(r) ? r : [r, r]; // foot, top
    const n = o.sides ?? (Math.max(a, b) > 0.15 ? 28 : 14);
    const g = once(
      `cyl${(a / (b || 1e-3)).toFixed(2)}/${n}`,
      () => new T.CylinderGeometry(b / (a || 1e-3), 1, 1, n, 1),
    );
    return this.add(g, colour, { ...o, x, y: y + h / 2, z, s: [a || 1e-3, h, a || 1e-3] });
  }
  cone(r, h, x, y, z, colour, o = {}) {
    return this.cyl([r, r * 0.02], h, x, y, z, colour, o);
  }
  ring(R, r, x, y, z, colour, o = {}) {
    return this.add(new T.TorusGeometry(R, r, 8, 36, o.arc ?? Math.PI * 2), colour, {
      rx: Math.PI / 2,
      ...o,
      x,
      y,
      z,
    });
  }
  // a band standing on its edge, open to you
  hoop(r, wide, x, y, z, colour, o = {}) {
    const g = once('hoop', () => new T.CylinderGeometry(1, 1, 1, 26, 1, true).rotateX(Math.PI / 2));
    const inner = once('hoop in', () => {
      const back = g.clone();
      for (const [name, n] of [['normal', 3]])
        for (let k = 0; k < back.attributes[name].count * n; k++) back.attributes[name].array[k] *= -1;
      return back.setIndex([...g.index.array].map((_, k, a) => a[k - (k % 3) + [0, 2, 1][k % 3]]));
    });
    this.add(inner, colour, { ...o, x, y, z, s: [r * 0.97, r * 0.97, wide] });
    return this.add(g, colour, { ...o, x, y, z, s: [r, r, wide] });
  }
  // a rope through points [x, y, z]; r may be a function of 0 to 1 along it
  tube(points, r, colour, o = {}) {
    const path = new T.CatmullRomCurve3(
      points.map((q) => new T.Vector3(...q)),
      o.closed,
      'catmullrom',
      o.tight ?? 0.5,
    );
    const n = o.steps ?? Math.max(6, points.length * 5);
    const wide = typeof r === 'function' ? r : () => r;
    const g = new T.TubeGeometry(path, n, 1, o.sides ?? 7, !!o.closed);
    const P = g.attributes.position;
    const per = (o.sides ?? 7) + 1;
    for (let k = 0; k < P.count; k++) {
      const t = Math.floor(k / per) / n;
      path.getPointAt(Math.min(1, t), v);
      const w = wide(t);
      P.setXYZ(k, v.x + (P.getX(k) - v.x) * w, v.y + (P.getY(k) - v.y) * w, v.z + (P.getZ(k) - v.z) * w);
    }
    return this.add(g, colour, o);
  }
  // a surface: f(u, v) gives [x, y, z], both from 0 to 1. It has two sides.
  skin(nx, ny, f, colour, o = {}) {
    const g = new T.PlaneGeometry(1, 1, nx, ny);
    const P = g.attributes.position;
    for (let k = 0; k < P.count; k++) P.setXYZ(k, ...f(P.getX(k) + 0.5, P.getY(k) + 0.5));
    g.computeVertexNormals();
    this.add(g, colour, o);
    if (o.twosided === false) return this;
    const back = g.clone();
    for (let k = 0; k < back.attributes.normal.count; k++)
      back.attributes.normal.setXYZ(
        k,
        -g.attributes.normal.getX(k),
        -g.attributes.normal.getY(k),
        -g.attributes.normal.getZ(k),
      );
    for (let k = 0; k < back.index.count; k += 3) {
      const a = back.index.getX(k);
      back.index.setX(k, back.index.getX(k + 1));
      back.index.setX(k + 1, a);
    }
    return this.add(back, colour, o);
  }
  // something turned on a lathe: [[radius, height], ...] from the foot up
  lathe(points, x, y, z, colour, o = {}) {
    return this.add(
      new T.LatheGeometry(
        points.map(([a, b]) => new T.Vector2(a, b)),
        o.sides ?? 28,
      ),
      colour,
      { ...o, x, y, z },
    );
  }
  // flat paper cut to an outline [[x, y], ...], d thick, standing up
  cut(outline, d, colour, o = {}) {
    const shape = new T.Shape(outline.map(([a, b]) => new T.Vector2(a, b)));
    const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return this.add(g, colour, o);
  }

  // the same outline lying flat, d thick; its second number runs towards you
  plate(outline, d, colour, o = {}) {
    const g = new T.ExtrudeGeometry(new T.Shape(outline.map(([a, b]) => new T.Vector2(a, -b))), {
      depth: d,
      bevelEnabled: false,
    });
    return this.add(g.rotateX(-Math.PI / 2), colour, o);
  }
  // a cut stone facing you
  gem(x, y, z, r, colour, turned = 0) {
    const g = once('gem', () => {
      const cut = new T.CylinderGeometry(0.62, 1, 0.42, 8, 1).rotateX(Math.PI / 2).toNonIndexed();
      cut.computeVertexNormals();
      return cut;
    });
    return this.add(g, colour, { x, y, z, rz: turned, s: r, rough: 0.06, glow: 0.5, snow: 0 });
  }

  // ---- letters ----
  // a word in round strokes, standing on y, centred on x
  word(text, size, x, y, z, colour, { r = 0.13, gap = 0.26, ...o } = {}) {
    const wide = [...text].reduce((a, c) => a + (GLYPH[c]?.[0] ?? 0.5) + gap, -gap);
    let at = x - (wide * size) / 2;
    [...text].forEach((c, i) => {
      const [w, strokes] = GLYPH[c] ?? [0.5, []];
      const paint = Array.isArray(colour) ? colour[i % colour.length] : colour;
      for (const s of strokes)
        this.tube(
          s.map(([a, b]) => [at + a * size, y + (b * (1 - r) + r / 2) * size, z]),
          r * size,
          paint,
          { tight: 0, steps: s.length > 4 ? s.length * 2 : (s.length - 1) * 5, sides: 8, ...o },
        );
      for (const s of strokes)
        for (const [a, b] of [s[0], s.at(-1)])
          this.ball(r * size, at + a * size, y + (b * (1 - r) + r / 2) * size, z, paint, o);
      at += (w + gap) * size;
    });
    return this;
  }

  // ---- ground ----
  // a round piece of land. high(x, z) gives its height over FLOOR; colour may be a function too
  land(colour, high = () => 0, { r = 0.9, ...o } = {}) {
    const g = new T.CircleGeometry(1, 48);
    const [rings, around] = [16, 44];
    const [P, I] = [[], []];
    for (let j = 0; j <= rings; j++)
      for (let k = 0; k < around; k++) {
        const [q, a] = [(j / rings) * r, (k / around) * Math.PI * 2];
        const [x, z] = [Math.cos(a) * q, Math.sin(a) * q];
        P.push(x, FLOOR + high(x, z), z);
        if (j < rings) {
          const [a0, a1] = [j * around + k, j * around + ((k + 1) % around)];
          I.push(a0, a1, a0 + around, a1, a1 + around, a0 + around);
        }
      }
    g.setIndex(I);
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    this.high = high;
    this.add(g, colour, { rough: 0.9, ...o });
    // the edge goes down into the foot, so that you never look under it
    return this.add(
      new T.CylinderGeometry(r, r * 0.8, 0.5, 44, 1, true),
      typeof colour === 'string' ? colour : colour(r, 0, 0),
      { y: FLOOR - 0.25 + Math.min(0, high(r, 0)), rough: 0.9, snow: 0 },
    );
  }
  // how high the ground is there
  up(x, z) {
    return FLOOR + (this.high?.(x, z) ?? 0);
  }

  // ---- things that turn up in many worlds ----
  tree(x, z, h, colour = '#3f6b2d', { trunk = '#5b3b22', wide = 0.5, y = this.up(x, z), n = 5 } = {}) {
    this.tube(
      [
        [x, y - 0.03, z],
        [x + h * 0.03, y + h * 0.3, z],
        [x, y + h * 0.6, z],
      ],
      (t) => h * (0.06 - 0.03 * t),
      trunk,
    );
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const q = i ? h * wide * 0.42 : 0;
      this.crown(
        h * wide * this.any(0.4, 0.54),
        x + Math.cos(a) * q,
        y + h * (0.68 + 0.14 * Math.sin(i * 1.7)),
        z + Math.sin(a) * q,
        colour,
      );
    }
    return this;
  }
  // a lump of leaves: bumpy, and darker in its folds
  crown(r, x, y, z, colour, o = {}) {
    const g = once('crown' + Math.floor(this.rand() * 3), () => {
      const ball = new T.IcosahedronGeometry(1, 2);
      const [P, s] = [ball.attributes.position, this.any(0, 50)];
      const high = (q) => fbm(q.x * 2.6 + s, q.y * 2.6, q.z * 2.6, 3);
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k);
        v.multiplyScalar(0.98 + 0.5 * high(v));
        P.setXYZ(k, v.x, v.y, v.z);
      }
      ball.computeVertexNormals();
      return ball;
    });
    const s = Array.isArray(r) ? r : [r, r * 0.85, r];
    return this.add(g, colour, {
      rough: 0.95,
      shade: (a, b, c) => Math.min(1.25, Math.max(0.3, 0.3 + 1.7 * (Math.hypot(a, b, c) - 0.72))),
      ry: this.any(0, 6),
      ...o,
      x,
      y,
      z,
      s,
    });
  }
  pine(x, z, h, colour = '#23463a', { y = this.up(x, z) } = {}) {
    this.cyl(h * 0.05, h * 0.3, x, y - 0.02, z, '#4a3020');
    return this.many(4, (i) =>
      this.cone(h * (0.3 - i * 0.055), h * 0.36, x, y + h * (0.16 + i * 0.19), z, colour, {
        rough: 0.95,
        sides: 9,
      }),
    );
  }
  house(x, z, w, h, wall, roof, { ry = 0, d = w, y = this.up(x, z), lit = '#ffc46b' } = {}) {
    return this.at(
      x,
      y,
      z,
      () => {
        this.box(w, h, d, 0, -0.03, 0, wall);
        this.cut(
          [
            [-w * 0.6, 0],
            [w * 0.6, 0],
            [0, w * 0.5],
          ],
          d * 1.12,
          roof,
          { y: h - 0.03 },
        );
        this.box(w * 0.2, h * 0.36, 0.01, -w * 0.2, h * 0.36, d / 2, lit, { glow: 1.6, snow: 0 });
        this.box(w * 0.2, h * 0.36, 0.01, w * 0.2, h * 0.36, d / 2, lit, { glow: 1.6, snow: 0 });
      },
      { ry },
    );
  }
  // the robot and the dog, small
  bot(x, y, z, s, { ry = 0, colour = '#ee8437', face = '#10141f', eye = '#8ff0ff', glow = 2.5, ...o } = {}) {
    return this.at(
      x,
      y,
      z,
      () => {
        this.box(0.13, 0.16, 0.13, -0.1, 0, 0, colour, o).box(0.13, 0.16, 0.13, 0.1, 0, 0, colour, o);
        this.box(0.34, 0.28, 0.24, 0, 0.16, 0, colour, o).box(0.62, 0.46, 0.42, 0, 0.48, 0, colour, o);
        this.box(0.5, 0.32, 0.02, 0, 0.55, 0.21, face, { rough: 0.1, snow: 0 });
        for (const u of [-0.11, 0.11]) this.box(0.08, 0.16, 0.02, u, 0.63, 0.22, eye, { glow, snow: 0 });
        this.cyl(0.018, 0.16, 0.14, 0.94, 0, '#777').ball(0.05, 0.14, 1.12, 0, colour, o);
        for (const u of [-1, 1])
          this.box(0.1, 0.24, 0.12, u * 0.24, 0.18, 0.02, colour, { ...o, rz: u * 0.25 });
      },
      { ry, s },
    );
  }
  dog(
    x,
    y,
    z,
    s,
    { ry = 0, colour = '#d9e2e4', ear = '#3aa6a8', face = '#10141f', eye = '#8ff0ff', glow = 2.5, ...o } = {},
  ) {
    return this.at(
      x,
      y,
      z,
      () => {
        this.box(0.3, 0.26, 0.5, 0, 0.18, -0.1, colour, o);
        for (const [u, w] of [
          [-1, -0.28],
          [1, -0.28],
          [-1, 0.08],
          [1, 0.08],
        ])
          this.box(0.09, 0.2, 0.1, u * 0.1, 0, w, colour, o);
        this.box(0.36, 0.3, 0.3, 0, 0.4, 0.2, colour, o)
          .box(0.2, 0.13, 0.14, 0, 0.42, 0.4, colour, o)
          .ball(0.035, 0, 0.53, 0.47, '#222');
        this.box(0.32, 0.1, 0.02, 0, 0.55, 0.35, face, { rough: 0.1, snow: 0 });
        for (const u of [-0.07, 0.07]) this.box(0.06, 0.07, 0.02, u, 0.565, 0.36, eye, { glow, snow: 0 });
        for (const u of [-1, 1]) this.box(0.08, 0.24, 0.14, u * 0.21, 0.42, 0.16, ear, { ...o, rz: u * 0.2 });
        this.tube(
          [
            [0, 0.4, -0.34],
            [0, 0.55, -0.44],
            [0.03, 0.7, -0.42],
          ],
          0.03,
          ear,
          o,
        );
      },
      { ry, s },
    );
  }
  // clouds, bushes, smoke: a heap of balls
  puff(x, y, z, r, colour, { n = 6, flat = 0.7, ...o } = {}) {
    return this.many(n, (i) => {
      const a = i * 2.4;
      const q = i ? r * 0.62 : 0;
      this.ball(
        r * this.any(0.42, 0.66),
        x + Math.cos(a) * q,
        y + this.any(-0.15, 0.3) * r * flat,
        z + Math.sin(a) * q * 0.7,
        colour,
        { rough: 1, fine: 11, ...o },
      );
    });
  }
  // stones with flat faces
  stone(r, x, y, z, colour, o = {}) {
    const g = new T.IcosahedronGeometry(1, 1);
    const P = g.attributes.position;
    const s = this.any(0, 90);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k);
      v.multiplyScalar(0.96 + 0.42 * fbm(v.x * 1.4 + s, v.y * 1.4, v.z * 1.4, 2));
      P.setXYZ(k, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return this.add(g, colour, { rough: 0.9, ...o, x, y, z, s: Array.isArray(r) ? r : [r, r, r] });
  }
  // an empty picture frame or a screen: outer size, how wide the border is
  frame(w, h, b, d, x, y, z, colour, o = {}) {
    return this.at(
      x,
      y,
      z,
      () => {
        this.box(w, b, d, 0, 0, 0, colour, o).box(w, b, d, 0, h - b, 0, colour, o);
        this.box(b, h, d, -w / 2 + b / 2, 0, 0, colour, o).box(b, h, d, w / 2 - b / 2, 0, 0, colour, o);
      },
      o,
    );
  }
}
