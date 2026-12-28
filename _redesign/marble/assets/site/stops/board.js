/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: the orange board in the loop, full of small dimples. Blue marbles jump off the rails and settle in them as a picture of the app
// that is being shown. When its time is over they roll out and fall.
import * as T from '../kit/three.min.js';
import { smooth, TAU } from '../kit/shape.js';
import { V, at, can, Many, paint, ring } from '../kit/geo.js';
import { BRAND } from '../kit/studio.js';
import { draw } from '../marks.js';
import { S } from '../shared.js';
import { glass } from '../run/glass.js';
import { WALL } from '../run/lay.js';

const PITCH = 0.235, // from one dimple to the next
  r = 0.108,
  PICTURE = 4.06; // how tall an app's picture is
const Z = WALL + 1.3;

// every dimple on the board, in rows like a honeycomb
function dimples(edge) {
  const out = [],
    row = PITCH * Math.sqrt(0.75),
    n = Math.ceil(edge / row);
  for (let j = -n; j <= n; j++)
    for (let i = -n - 1; i <= n + 1; i++) {
      const x = (i + (j & 1 ? 0.5 : 0)) * PITCH,
        y = j * row;
      if (Math.hypot(x, y) < edge) out.push([x, y]);
    }
  return out;
}

let brush;
// the ones that an app's picture covers
function covered(app, holes) {
  const n = 160;
  const ctx = (brush ??= Object.assign(document.createElement('canvas'), { width: n, height: n }).getContext(
    '2d',
    { willReadFrequently: true },
  ));
  ctx.clearRect(0, 0, n, n);
  draw(ctx, app, n / 2, n / 2, n);
  const px = ctx.getImageData(0, 0, n, n).data,
    ink = (x, y) => x >= 0 && y >= 0 && x < n && y < n && px[((y | 0) * n + (x | 0)) * 4 + 3] > 127;
  return new Set(
    [...holes.keys()].filter((i) =>
      ink((holes[i][0] / PICTURE + 0.5) * n, (0.5 - holes[i][1] / PICTURE) * n),
    ),
  );
}

export function board(w, { put, rod, steel, glossy }, shelf) {
  const { M, scene, acts, rand } = w,
    { x, y, r: R } = M.loop,
    wide = R - 0.75,
    holes = dimples(wide - 0.16),
    most = Math.round(holes.length * 1.5);
  put(at(paint(can(wide, wide, 0.2, 72), BRAND.orange, 0.3), x, y, WALL + 1.2, Math.PI / 2), glossy);
  put(at(paint(ring(wide + 0.03, 0.16, 90, 12), BRAND.ivory, 0.3), x, y, Z), glossy);
  rod([x, y, WALL], [x, y, WALL + 1.2], 0.3, steel);
  const dents = new Many(
    new T.CircleGeometry(0.062, 12),
    new T.MeshStandardMaterial({ color: '#a8430f', roughness: 0.7 }),
    holes.length,
    { shadow: false },
  );
  for (const [a, b] of holes) dents.put(x + a, y + b, Z + 0.004);
  scene.add(dents.done().mesh);

  const g = new T.SphereGeometry(1, 16, 12),
    colour = new Float32Array(most * 4);
  for (let i = 0; i < most; i++) colour.set([2, 0.69 + rand() * 0.04, 0.71 + rand() * 0.03, rand()], i * 4);
  g.setAttribute('aS', new T.InstancedBufferAttribute(colour, 4));
  const small = new Many(g, glass(S), most);
  scene.add(small.mesh);

  // Every mark keeps its dimple numbers, never a canvas of its own.
  const designs = new WeakMap();
  let dirty = true;
  let hue = 0.68,
    motion = '';
  const endpoint = V();
  const full = new Map(); // which marble sits in which dimple
  let all = [];
  const come = (i, order, now) => {
    const [a, b] = holes[i],
      t = Math.atan2(b, a) + 0.5;
    const m = { hole: i, wait: now ? 0 : order, t: now ? 9 : 0, a: x + a, b: y + b, spin: rand() * TAU };
    if (motion === 'attract') m.from = V(x + Math.sign(a || 1) * R, y + b * 0.65, -0.7);
    else if (motion === 'pour') m.from = V(x + a * 0.54, y + R, -0.7);
    else m.from = V(x + Math.cos(t + 0.52) * (R - 0.1), y + Math.sin(t + 0.52) * (R - 0.1), -0.7);
    m.p = V(m.a, m.b, Z + 0.05);
    full.set(i, m);
    all.push(m);
  };
  const leave = (i) => {
    const m = full.get(i);
    full.delete(i);
    m.v = V((rand() - 0.5) * 2.4, rand() * 1.6, 1 + rand() * 1.4);
    m.wait = rand() * 0.068;
    m.t = 0;
  };
  const arrive = (m) => {
    const k = Math.min(1, Math.max(0, m.t) / 0.29),
      e = smooth(0, 1, k);
    if (m.home) return;
    m.p.lerpVectors(m.from, endpoint.set(m.a, m.b, Z + 0.05), e);
    m.p.z += Math.sin(k * Math.PI) * 0.9;
    if (k === 1 && !m.home) {
      m.home = true;
      if (!w.still) w.noise('dimple', { gap: 0.055, pan: x / 16, gain: 0.6 });
    }
  };
  const fall = (m, dt) => {
    m.v.y -= 26 * dt;
    m.p.addScaledVector(m.v, dt);
    const on = m.p.x > shelf.x0 && m.p.x < shelf.x1 && m.p.z < shelf.z + 0.7;
    if (on && m.p.y < shelf.y + r && m.p.y > shelf.y - 0.4 && m.v.y < 0) {
      m.p.y = shelf.y + r;
      if (m.v.y < -6) w.noise('dimple', { gap: 0.03, pan: m.p.x / 16, gain: 0.9 });
      m.v.y *= -0.42;
      m.v.z += 0.9;
    }
  };
  acts.push((dt) => {
    if (!dirty) return;
    small.clear();
    all = all.filter((m) => m.p.y > y - 26);
    for (const m of all) {
      if ((m.wait -= dt) > 0) {
        if (m.v) small.put(m.p.x, m.p.y, m.p.z, m.spin, 0, 0, r);
        continue;
      }
      m.t += dt;
      if (m.v) fall(m, dt);
      else arrive(m);
      small.put(m.p.x, m.p.y, m.p.z, m.spin + m.t * (m.v ? 9 : 0), m.spin, 0, r);
    }
    small.done();
    dirty = all.some((m) => m.v || !m.home);
  });
  return {
    // lay out an app's picture, or clear the board. Marbles that belong to both pictures stay where they are
    show(app, now) {
      dirty = true;
      motion = app?.motion;
      const want = app ? (designs.get(app) ?? covered(app, holes)) : new Set();
      if (app) designs.set(app, want);
      if (now) {
        full.clear();
        all.length = 0;
      }
      for (const i of full.keys()) if (!want.has(i)) leave(i);
      const order = (i) => {
        const [a, b] = holes[i];
        return motion === 'attract' ? Math.abs(a) : motion === 'orbit' ? Math.atan2(a, b) : b;
      };
      const late = [...want].filter((i) => !full.has(i)).sort((a, b) => order(a) - order(b));
      late.forEach((i, k) => come(i, (k / late.length) * 0.18, now));
      // A rapid run through the arrows can leave several mosaics falling
      // together. The new one always gets every marble it needs.
      if (all.length > most)
        all = all.filter((m) => !m.v).concat(all.filter((m) => m.v).slice(-(most - full.size)));
      hue = motion === 'attract' ? 0.67 : motion === 'orbit' ? 0.82 : 0.565;
      for (let i = 0; i < most; i++) {
        colour[i * 4 + 1] = hue;
        colour[i * 4 + 2] = motion === 'attract' ? 0.945 : motion === 'orbit' ? 0.67 : 0.935;
      }
      g.attributes.aS.needsUpdate = true;
    },
    hit: (p) => Math.hypot(p.x - x, p.y - y) < wide,
  };
}
