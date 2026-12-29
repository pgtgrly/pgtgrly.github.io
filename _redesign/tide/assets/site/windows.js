/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lamps from the city rise over the square, like a wave coming up the street.
import * as T from './kit/three.min.js';
import { draw } from './marks.js';
import { box, at, paint, painted, join, Many } from './kit/geo.js';
import { smooth } from './kit/shape.js';

const cast = new Map();
let ink;
const COUNT = 42,
  SAMPLE = 4;
const GLASS = [
  ['#ff4939', '#ffce72', '#fff5d9'],
  ['#7350ff', '#f85bef', '#ffe7bf'],
  ['#034bdb', '#28deff', '#dbfff8'],
];
// Draw into the windows of a 42-storey elevation. Sample the whole pane so thin cuts survive.
function light(app) {
  if (cast.has(app)) return cast.get(app);
  const size = COUNT * SAMPLE;
  if (!ink) {
    const paper = document.createElement('canvas');
    paper.width = paper.height = size;
    ink = paper.getContext('2d', { willReadFrequently: true });
  } else ink.clearRect(0, 0, size, size);
  draw(ink, app, size / 2, size / 2, size);
  const coverage = ink.getImageData(0, 0, size, size).data,
    panes = [];
  for (let j = 0; j < COUNT; j++)
    for (let i = 0; i < COUNT; i++) {
      let filled = 0;
      for (let y = 0; y < SAMPLE; y++)
        for (let x = 0; x < SAMPLE; x++)
          filled += coverage[((j * SAMPLE + y) * size + i * SAMPLE + x) * 4 + 3];
      if (filled < 102 * SAMPLE * SAMPLE) continue;
      const row = 1 - (j + 0.5) / COUNT,
        col = (i + 0.5) / COUNT;
      const x = col - 0.5,
        y = row - 0.5;
      const offset =
        app.motion === 'orbit'
          ? Math.atan2(y, x) / Math.PI
          : app.motion === 'pour'
            ? 1 - row
            : app.motion === 'attract'
              ? Math.hypot(Math.abs(x) - 0.25, y - 0.36)
              : Math.hypot(row, col);
      panes.push({ x, y, offset, phase: i * 19.2 + j * 33.7 });
    }
  if (cast.size >= 5) cast.delete(cast.keys().next().value);
  cast.set(app, panes);
  return panes;
}

export function windows(w, spot) {
  // Keep the tops of the tallest lamps below the page links.
  const wide = () => (w.W < w.H * 0.9 ? Math.min(13.35, 10.6 + w.H * 0.0034) : 12.15);
  let side = wide();
  const column = join([
    paint(box(0.99, 0.99, 1.34), '#232047', 0.18, 0.65, 0.04),
    paint(at(box(0.9, 0.9, 0.13), 0, 0, 0.68), '#ffffff', 0.18, 0.22, 1.95),
  ]);
  const city = new Many(column, painted({ key: 'windows' }), COUNT * COUNT, {
    colours: true,
    shadow: false,
    receive: false,
  });
  const mesh = city.mesh;
  const streams = [mesh.instanceMatrix, mesh.instanceColor];
  for (const attribute of streams) attribute.setUsage(T.DynamicDrawUsage);
  mesh.position.set(spot[0], side * 0.48, spot[1]);
  mesh.rotation.set(-0.25, -0.305, 0, 'YXZ');
  w.scene.add(mesh);
  const bulb = new T.Color(),
    glass = GLASS.map((l) => l.map((c) => new T.Color(c)));
  let panes = [],
    motion,
    lamps = [],
    start = 0,
    wall = 0,
    phaseAtRest = 0,
    reversed = false;
  const on = () => {
    // If the app was chosen on the plain page, its whole sign is
    // already waiting when the lights come up.
    start = w.still || !document.documentElement.classList.contains('lit') ? -10 : w.t;
    wall = performance.now();
  };
  return {
    call(app, i, d) {
      mesh.visible = !!app;
      panes = app ? light(app) : [];
      motion = app?.motion;
      lamps = glass[{ attract: 0, orbit: 1, pour: 2 }[motion] ?? Math.max(0, i - 1) % GLASS.length];
      reversed = d < 0;
      phaseAtRest = 0;
      on();
    },
    hit(ray) {
      if (!mesh.visible || ray.distanceToPoint(mesh.position) > side * 0.58) return false;
      phaseAtRest += 1.14;
      on();
      return true;
    },
    step(u, t) {
      if (!panes.length) return;
      const height = smooth(1.52, 1.89, u) * smooth(2.5, 2.17, u);
      mesh.visible = height > 0.01;
      if (!mesh.visible) return;
      side = wide();
      mesh.position.y = side * 0.48;
      const beat = w.still ? phaseAtRest : t;
      mesh.scale.setScalar(height);
      mesh.rotation.y = -0.305 + 0.1 * Math.sin(beat * 1.6);
      const size = side / COUNT;
      // The water solver advances in short steps. These lights should
      // still settle in less than a second on a busy phone.
      const age = t - start < 1 ? Math.max(t - start, (performance.now() - wall) * 0.001) : 1;
      city.clear();
      for (const { x, y, offset, phase } of panes) {
        const edge = offset * 0.28 + (reversed ? -x : x) * 0.24;
        const q = 0.25 + 0.75 * smooth(-0.13, 0.4, age - edge);
        const wave = Math.sin(
          beat * 2.6 + offset * (motion === 'orbit' ? -Math.PI * 2 : motion === 'attract' ? 12 : -11),
        );
        const spark = Math.sin(beat * 3.2 + phase);
        const k = city.put(
          x * side * (1 + (motion === 'attract' ? 0.38 * (1 - q) : 0)),
          (y + (1 - q) * (motion === 'pour' ? 0.49 : -0.33)) * side,
          (1 - q) * 3 + wave * 0.22 + spark * 0.085,
          0.15 * (1 - q),
          (1 - q) * (reversed ? 1 : -1),
          0,
          size * q,
          size * q,
          size * (1.74 + 0.37 * wave + 0.23 * spark),
        );
        bulb.copy(lamps[0]).lerp(lamps[1], 0.55 + y * 0.67 + spark * 0.115);
        bulb.lerp(lamps[2], Math.max(0, wave - 0.68) * 1.64);
        mesh.setColorAt(k, bulb);
      }
      // Only a fraction of the windows light up. Send those rows once each.
      for (const attribute of streams) {
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, mesh.count * attribute.itemSize);
      }
      city.done();
    },
  };
}
