/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every shape also comes in plainer versions, and every eye gets the plainest one it can't tell from the best.
import * as T from './three.min.js';
import { join } from './geo.js';
import { gather } from './gather.js';
import { hypot } from './shape.js';

const DOT = 0.6, // how far a point may move, in dots of the picture
  SHADOW = 2.4, // the same for the sun, whose shadows have ragged edges
  LEAST = 0.4, // no cube smaller than this part of a usual side: there is nothing to gain
  MOST = 0.35, // and none larger than this part of the shape,
  BLOB = 0.5; // or of its shadow

// one mesh out of many pieces, that remembers where each of them ends
export function whole(list) {
  const pieces = list.flat(9).filter(Boolean),
    ends = [];
  let n = 0;
  for (const g of pieces) ends.push((n += g.attributes.position.count));
  const g = join(pieces);
  g.userData.ends = ends;
  return g;
}

// how long its sides are, usually
function grain({ index: { array: I }, attributes: { position } }) {
  const P = position.array,
    long = [],
    step = Math.max(1, Math.floor(I.length / 300)) * 3;
  for (let i = 0; i < I.length; i += step) {
    const [a, b] = [I[i] * 3, I[i + 1] * 3];
    long.push(hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]));
  }
  return long.sort((a, b) => a - b)[long.length >> 1];
}

// a shape and its plainer versions, made when somebody wants them
class Shape {
  // dark: a simpler body to throw the shadow, if there is one
  constructor(best, dark = best, finish) {
    this.finish = finish;
    best.computeBoundingSphere();
    dark.boundingSphere = best.boundingSphere;
    this.from = [best, dark].map((g) => ({ g, grain: grain(g), made: new Map() }));
    this.r = best.boundingSphere.radius;
    this.middle = best.boundingSphere.center;
  }
  // cube: the largest that nobody would notice. least: from which one on it is allowed, in parts of the shape.
  // A shadow has no colours, so there all pieces are one
  // may(): whether there is time to make one
  plain(cube, least = 0, shadow = false, may = () => true) {
    const part = Math.min(shadow ? BLOB : MOST, cube / this.r),
      { g, grain: side, made } = this.from[shadow ? 1 : 0];
    if (part < least || cube < side * LEAST) return g;
    const step = Math.floor(Math.log2(part) * 2);
    if (!made.has(step)) {
      if (!may()) return this.next(made, step) ?? g;
      const less = gather(g, this.r * 2 ** (step / 2), !shadow);
      less.boundingSphere = g.boundingSphere;
      if (less.index.count < g.index.count * 0.85) {
        this.finish?.(less, shadow, g);
        made.set(step, less);
      } else made.set(step, g);
    }
    return made.get(step);
  }
  // the plainest of the better ones there are
  next(made, step) {
    let best;
    for (const [s, g] of made) if (s < step && !(s < best?.[0])) best = [s, g];
    return best?.[1];
  }
}

// how many dots a metre (or whatever the world is measured in) is wide, at a distance d. high: of the picture, in dots
export const sharp = (cam, high) => {
  const k = cam.isOrthographicCamera
    ? high / (cam.top - cam.bottom)
    : high / 2 / Math.tan((cam.fov * Math.PI) / 360);
  return cam.isOrthographicCamera ? () => k : (d) => k / Math.max(0.5, d);
};

const sight = new T.Frustum(),
  m = new T.Matrix4(),
  middle = new T.Vector3();

const shown = (o) => !o || (o.visible && shown(o.parent));

export class Detail {
  // most: how many plainer shapes it may make for one picture. Making one takes a moment, and until then a better one will do
  // finish(variant, shadow, source): optionally pack a new simplification
  // once, before it is shared between the meshes that need this size.
  constructor(most = Infinity, finish) {
    this.finish = finish;
    this.most = most;
    this.list = [];
    this.shapes = new Map();
  }
  // from now on this mesh is only as fine as it looks. least: for an eye, see Shape
  add(mesh, { least, dark } = {}) {
    const g = mesh.geometry;
    if (!this.shapes.has(g)) this.shapes.set(g, new Shape(g, dark, this.finish));
    this.list.push({ mesh, least, shape: this.shapes.get(g) });
    return mesh;
  }
  // Restore the caller's mesh before it is replaced. Other meshes can
  // still be using the same shape. Only the simplifications belong to us.
  remove(mesh) {
    const i = this.list.findIndex((entry) => entry.mesh === mesh);
    if (i < 0) return mesh;
    const { shape } = this.list[i];
    this.list.splice(i, 1);
    const [{ g: source }, { g: dark }] = shape.from;
    mesh.geometry = source;
    if (!this.list.some((entry) => entry.shape === shape)) {
      this.shapes.delete(source);
      const variants = new Set();
      for (const { made } of shape.from) {
        for (const g of made.values()) if (g !== source && g !== dark) variants.add(g);
        made.clear();
      }
      for (const g of variants) g.dispose();
    }
    return mesh;
  }
  // before a picture is painted: who looks, how high the picture is, and whether it is only for the shadows
  look(cam, high, sun = cam.isOrthographicCamera) {
    cam.updateMatrixWorld();
    sight.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let left = this.most;
    const dots = sharp(cam, high),
      move = sun ? SHADOW : DOT;
    for (const { mesh, shape, least } of this.list) {
      if (!shown(mesh) || (mesh.frustumCulled && !sight.intersectsObject(mesh))) continue;
      const e = mesh.matrixWorld.elements,
        big = hypot(e[0], e[1], e[2]),
        d = middle.copy(shape.middle).applyMatrix4(mesh.matrixWorld).distanceTo(cam.position) - shape.r * big;
      mesh.geometry = shape.plain(move / dots(d) / big, sun ? 0 : least, sun, () => left-- > 0);
    }
  }
}
