// Every shape also comes in plainer versions, and every eye gets the plainest one it can't tell from the best.
import * as T from './kit/three.min.js';
import { join } from './kit/geo.js';
import { gather } from './gather.js';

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
    long.push(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]));
  }
  return long.sort((a, b) => a - b)[long.length >> 1];
}

// a shape and its plainer versions, made when somebody wants them
class Shape {
  // dark: a simpler body to throw the shadow, if there is one
  constructor(best, dark = best) {
    best.computeBoundingSphere();
    dark.boundingSphere = best.boundingSphere;
    this.from = [best, dark].map((g) => ({ g, grain: grain(g), made: new Map() }));
    this.r = best.boundingSphere.radius;
  }
  // cube: the largest that nobody would notice. least: from which one on it is allowed, in parts of the shape.
  // A shadow has no colours, so there all pieces are one
  plain(cube, least = 0, shadow = false) {
    const part = Math.min(shadow ? BLOB : MOST, cube / this.r),
      { g, grain: side, made } = this.from[shadow ? 1 : 0];
    if (part < least || cube < side * LEAST) return g;
    const step = Math.floor(Math.log2(part) * 2);
    if (!made.has(step)) {
      const less = gather(g, this.r * 2 ** (step / 2), !shadow);
      less.boundingSphere = g.boundingSphere;
      made.set(step, less.index.count < g.index.count * 0.85 ? less : g);
    }
    return made.get(step);
  }
}

// how many dots a metre is wide, at a distance d. high: of the picture, in dots
export const sharp = (cam, high) => {
  const k = cam.isOrthographicCamera
    ? high / (cam.top - cam.bottom)
    : high / 2 / Math.tan((cam.fov * Math.PI) / 360);
  return cam.isOrthographicCamera ? () => k : (d) => k / Math.max(0.5, d);
};

const sight = new T.Frustum(),
  m = new T.Matrix4();

export class Detail {
  constructor() {
    this.list = [];
    this.shapes = new Map();
  }
  // from now on this mesh is only as fine as it looks. least: for an eye, see Shape
  add(mesh, { least, dark } = {}) {
    const g = mesh.geometry;
    if (!this.shapes.has(g)) this.shapes.set(g, new Shape(g, dark));
    this.list.push({ mesh, least, shape: this.shapes.get(g) });
    return mesh;
  }
  // before a picture is painted: who looks, and how high the picture is
  look(cam, high) {
    cam.updateMatrixWorld();
    sight.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const dots = sharp(cam, high),
      sun = cam.isOrthographicCamera,
      move = sun ? SHADOW : DOT,
      { x, y, z } = cam.position;
    for (const { mesh, shape, least } of this.list) {
      if (mesh.frustumCulled && !sight.intersectsObject(mesh)) continue;
      const e = mesh.matrixWorld.elements,
        big = Math.hypot(e[0], e[1], e[2]),
        d = Math.hypot(e[12] - x, e[13] - y, e[14] - z) - shape.r * big;
      mesh.geometry = shape.plain(move / dots(d) / big, sun ? 0 : least, sun);
    }
  }
}
