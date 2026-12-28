/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lettering you could knock on: words, letter tiles, and the picture of an app, all with a front in two tints and a third down the sides.
import * as T from '../kit/three.min.js';
import { box, V } from '../kit/geo.js';
import { solid as letters } from '../kit/letters.js';
import { clamp } from '../kit/shape.js';
import { solid } from '../cast/gear.js';
import { loops } from '../marks.js';
import { P, pen, tint } from '../pen.js';
import { back } from './props.js';

const YELLOW = tint(0, 5, 100);
const ORANGE = tint(0, 70, 100);
const RED = tint(0, 100, 90);
const NAVY = tint(100, 75, 20);

// the front runs from tint a at the top to b at the foot; the sides are a third
function block(g, { a = YELLOW, b = ORANGE, side = RED, out = 1, id = 120, line = 1.5 }) {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  return solid(
    P(g, a, { id, line }),
    pen({
      out,
      uniforms: {
        uA: { value: V(...b) },
        uC: { value: V(...side) },
        uHY: { value: new T.Vector2(min.y, max.y) },
      },
      head: 'uniform vec3 uA,uC;uniform vec2 uHY;in vec3 vNl;',
      vhead: 'out vec3 vNl;',
      vert: 'vNl=normal;',
      frag: 'float fr=smoothstep(.6,.8,vNl.z),gy=clamp((vP.y-uHY.x)/(uHY.y-uHY.x),0.,1.);c=mix(uC,mix(uA,vC,smoothstep(.15,.75,gy)),fr);flt=max(flt,fr*.9);',
    }),
  );
}

/* a word, or lines of them. `each`: every letter can be moved by itself (in .L). `out`: it may stick out of its panel */
export function word(
  text,
  { height = 1, weight = 0.17, depth = 0.3, bevel = 0.02, each = false, gap = 0.16, id = 120, ...look } = {},
) {
  const made = letters([].concat(text), {
    height,
    weight,
    depth,
    bevel,
    square: true,
    gap,
    lead: 1.32,
    each,
    steps: 1,
  });
  const g = new T.Group();
  g.L = made.letters.map((l, i) => {
    const o = new T.Group();
    o.add(block(l.g, { ...look, id: id + i }));
    if (each) o.position.set(l.x, l.y, 0);
    o.L = l;
    g.add(o);
    return o;
  });
  g.box = made.box;
  return g;
}

/* a letter on a block. The ones that turn up late are white */
export const tile = ({ letter, i, late }, size, height) => {
  const g = new T.Group();
  const L = word(letter, {
    height,
    weight: 0.15,
    depth: 0.12,
    a: NAVY,
    b: NAVY,
    side: tint(100, 80, 30),
    out: 0,
    id: 60 + i,
  });
  const cube = box(size, size, size * 0.42, size * 0.12, 4);
  cube.computeBoundingBox();
  L.position.z = cube.boundingBox.max.z + 0.004;
  g.add(solid(P(cube, late ? [0, 0, 0] : tint(0, 20, 95), { id: 50 + i, line: 1.3 })), L);
  return g;
};

/* an app's picture, cut out of something thick: 1 high, standing around 0, 0 */
const area = (p) =>
  p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2;
const inside = ([x, y], p) => {
  let odd = false;
  p.forEach(([a, b], i) => {
    const [c, d] = p[(i || p.length) - 1];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) odd = !odd;
  });
  return odd;
};
function path(points, Kind) {
  // Drop redundant samples along a straight cut before triangulation.
  const outline = points.filter(([x, y], i) => {
    const [a, b] = points[(i + points.length - 1) % points.length];
    const [c, d] = points[(i + 1) % points.length];
    return Math.abs((x - a) * (d - y) - (y - b) * (c - x)) > 0.0000008;
  });
  return new Kind((outline.length < 3 ? points : outline).map(([x, y]) => new T.Vector2(x, y)));
}
// Just one metal die per app, shared by every impression in the strip,
// the studio plate, the chase and the seats on the final page.
const dies = new Map();
export const cutAlready = (app) => dies.has(app);
function die(app) {
  if (dies.has(app)) return dies.get(app);
  if (dies.size === 3) {
    const oldest = dies.keys().next().value;
    dies.get(oldest).dispose();
    dies.delete(oldest);
  }
  const depth = 0.26;
  const all = [...loops(app, 2)].sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)));
  const shapes = [];
  // from the biggest outline to the smallest: inside an odd number of others it is a hole, in the last one that holds it
  all.forEach((p, i) => {
    const around = all.slice(0, i).filter((q) => inside(p[0], q));
    if (around.length % 2 === 0) shapes.push({ p, shape: path(p, T.Shape) });
    else shapes.findLast((s) => s.p === around.at(-1)).shape.holes.push(path(p, T.Path));
  });
  const g = new T.ExtrudeGeometry(
    shapes.map((s) => s.shape),
    {
      depth,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelOffset: -0.014,
      bevelSegments: 1,
      curveSegments: 1,
    },
  );
  g.translate(0, 0, -depth / 2);
  const model = T.toCreasedNormals(g, 0.7);
  if (model !== g) g.dispose();
  const plate = P(model, [0, 0, 0], { id: 120, line: 1.45 });
  dies.set(app, plate);
  return plate;
}

export function mark(app, { a = YELLOW, b = ORANGE, side = RED, out = 0 } = {}) {
  const o = solid(
    die(app),
    pen({
      out,
      uniforms: { uTop: { value: V(...a) }, uBase: { value: V(...b) }, uSide: { value: V(...side) } },
      head: 'uniform vec3 uTop,uBase,uSide;in vec3 vNl;',
      vhead: 'out vec3 vNl;',
      vert: 'vNl=normal;',
      frag: 'float face=smoothstep(.6,.8,vNl.z);c=mix(uSide,mix(uBase,uTop,smoothstep(-.36,.36,vP.y)),face);flt=max(flt,face*.9);',
    }),
  );
  o.print = (app) => {
    o.geometry = die(app);
  };
  return o;
}

/* a noise in letters: it jumps out, hangs there, and is gone after d seconds */
export const pops = (g, t, d = 0.9) => {
  g.visible = t > 0 && t < d;
  if (g.visible)
    g.scale.setScalar(Math.max(0.01, back(clamp(t / 0.16)) * (t > d - 0.14 ? (d - t) / 0.14 : 1)));
};
