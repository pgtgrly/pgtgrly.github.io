/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each picture really needs. The eye gets everything that is close by. From further off, in shadows and in the water a plainer copy will do, and what stands behind the wall of the gate is not drawn at all.
import * as T from './kit/three.min.js';
import { join } from './kit/geo.js';
import { GATE } from './place.js';

// the camera you look through (any other one belongs to the water or to a shadow), and from how far it can make out small things, in metres
export const eye = { cam: null, reach: 100 };

// what the gate covers for somebody in front of it, a little less than it really does: [left, right, top]
const WALL = [
    [-29.5, 29.5, 33],
    [-24, 24, 42],
    [-19, 19, 49],
    [-15, 15, 55],
    [-48.5, 48.5, 13.5],
    [-48.5, 29.5, 22],
  ],
  DOOR = [7.2, 11.6];
function behind(from, box) {
  if (from.z < GATE + 2 || box.max.z > GATE - 10) return false;
  let l = 1e9,
    r = -1e9,
    low = 1e9,
    top = -1e9;
  // where the corners of the box are seen on the front of the wall
  for (let i = 0; i < 8; i++) {
    const p = (k, bit) => (i & bit ? box.max[k] : box.min[k]),
      t = (from.z - GATE) / (from.z - p('z', 4)),
      x = from.x + (p('x', 1) - from.x) * t,
      y = from.y + (p('y', 2) - from.y) * t;
    l = Math.min(l, x);
    r = Math.max(r, x);
    low = Math.min(low, y);
    top = Math.max(top, y);
  }
  if (r > -DOOR[0] && l < DOOR[0] && low < DOOR[1]) return false;
  return WALL.some(([x0, x1, y]) => l > x0 && r < x1 && top < y);
}

const F = new T.Frustum(),
  PM = new T.Matrix4();
export const inSight = (cam, box) =>
  F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsBox(
    box,
  ) && !behind(cam.position, box);

/* One mesh that holds several versions of itself, one after another in its index. A version is [where it starts, how long it is, how many copies]:
   close for the eye within reach, away for the eye from further off, plain for shadows, glass for the water. box: where the mesh is, in its own measure */
export function ways(o, { close, plain, away = plain, glass = plain, reach = eye.reach, box = null }) {
  const g = o.geometry,
    use = ([from, n, copies]) => {
      g.setDrawRange(from, n);
      if (copies != null) o.count = copies;
    };
  if (!box) {
    g.computeBoundingBox();
    box = g.boundingBox;
  }
  const place = new T.Box3();
  o.onBeforeRender = (r, scene, cam) => {
    place.copy(box).applyMatrix4(o.matrixWorld);
    if (!inSight(cam, place)) g.setDrawRange(0, 0);
    else use(cam !== eye.cam ? glass : place.distanceToPoint(cam.position) < reach ? close : away);
  };
  o.onBeforeShadow = () => use(plain);
  use(close);
  return o;
}
export const EVERYWHERE = new T.Box3(new T.Vector3(-1e4, -1e4, -1e4), new T.Vector3(1e4, 1e4, 1e4));
// shapes for ways(), joined into one, and where each of them is in it
export function versions(...shapes) {
  let at = 0;
  const from = shapes.map((g) => {
    const n = g.index?.count ?? g.attributes.position.count;
    at += n;
    return [at - n, n];
  });
  return [join(shapes), ...from];
}
// where the copies of a thing are, so that they are left out when none of them is in sight
export function spread(o) {
  const a = o.instanceMatrix.array,
    box = new T.Box3(),
    p = new T.Vector3();
  for (let i = 12; i < o.count * 16; i += 16) box.expandByPoint(p.set(a[i], a[i + 1], a[i + 2]));
  box.expandByScalar(1);
  o.boundingSphere = box.getBoundingSphere(new T.Sphere());
  o.frustumCulled = true;
  return box;
}
/* many copies of one thing. some: what share of them is enough for shadows and the water, where each is a little bigger instead */
export function crowd(o, { close, away, plain, some = 1, reach }) {
  const n = o.count,
    a = o.instanceMatrix.array,
    was = a.slice(0, n * 16),
    step = [7919, 104729, 1].find((k) => k === 1 || n % k);
  // shuffled, so that the first half of them is spread as evenly as the whole
  for (let i = 0; i < n; i++) {
    const j = (i * step) % n;
    a.set(was.subarray(j * 16, j * 16 + 16), i * 16);
  }
  return ways(o, {
    close: [...close, n],
    away: [...away, n],
    plain: [...plain, Math.ceil(n * some)],
    reach,
    box: spread(o),
  });
}
