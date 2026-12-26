/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The inside of your own truck: a painted dash, a wrapped wheel, a cloth with tassels, marigolds, and a lemon with green chillies for luck.
// All of it hangs on the camera, so its measures are metres from your eyes.
import * as T from '../kit/three.min.js';
import { at, ball, can, join, paint, pipe, ring, V } from '../kit/geo.js';
import { clamp, mix, TAU } from '../kit/shape.js';
import * as A from '../paint.js';
import { chromeM, enamel, solidM } from '../trucks/materials.js';
import { tassels } from '../trucks/tassels.js';
import { bloom } from './bloom.js';

const { RED, VERM, YEL, GRN, TUR, NAVY, MAG, PNK, W, K } = A;
const DASH = 0.85; // how far away the dash is, the wheel, and the cloth
const WHEEL = 0.75;
const CLOTH = 1.02;
const R = 0.205; // the wheel's
const FLOWERS = 150;
const flat = (w, h) => new T.PlaneGeometry(w, h);
const group = (...list) => new T.Group().add(...list);

function dashboard() {
  const front = A.board(200, 34, 2048, RED, 12);
  A.band('roses', 0, 0, 200, 13, NAVY, YEL, W);
  A.band('petals', 0, 13, 200, 6, GRN, YEL, VERM);
  A.rays(100, 36, 130, 40, '#c9141b', '#a80f18');
  A.band('beads', 0, 19, 200, 4, K, YEL, W);
  A.rect(0, 23, 200, 11, '#a80f18');
  const cover = A.board(200, 26, 2048, '#6d0a16', 9);
  A.band('vine', 0, 0, 200, 13, '#6d0a16', YEL, PNK);
  A.band('petals', 0, 13, 200, 5, GRN, YEL, RED);
  A.band('mirrors', 0, 18, 200, 8, NAVY, YEL, TUR);
  const face = new T.Mesh(flat(2, 0.34), enamel(front));
  face.rotation.x = -0.22;
  face.position.y = -0.17;
  const rail = new T.Mesh(at(can(0.011, 0.011, 2.4, 14), 0, 0.004, 0.006, 0, 0, Math.PI / 2), chromeM);
  const top = new T.Mesh(flat(2.4, 0.3), enamel(cover, { clearcoat: 0.1, bumpScale: 0.8 }));
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, -0.002, -0.15);
  return group(face, rail, top);
}

// wrapped in ribbon, with chrome spokes and a painted boss
function steering() {
  const wrap = Array.from({ length: 56 }, (_, i) =>
    paint(
      at(new T.TorusGeometry(R, 0.0165, 8, 3, (TAU / 56) * 1.06), 0, 0, 0, 0, 0, (i / 56) * TAU),
      ['#c9141b', '#ffc917', '#0b7a43', '#ffc917'][i % 4],
      0.35,
    ),
  );
  const spokes = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i / 3) * TAU;
    const along = (r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    return pipe([along(0.05, -0.03), along(0.12, -0.02), along(R, 0)], 0.009, 8, 10);
  });
  const boss = A.board(20, 20, 384, RED, 3);
  A.medal(10, 10, 10);
  A.lotus(10, 12.6, 5.4);
  const middle = new T.Mesh(new T.CircleGeometry(0.062, 40), enamel(boss));
  middle.position.z = 0.006;
  return group(
    new T.Mesh(join(wrap), solidM),
    new T.Mesh(join([...spokes, ring(0.064, 0.007, 40, 10)]), chromeM),
    middle,
  );
}

function valance() {
  const b = A.board(240, 18, 2048, GRN, 14);
  A.band('mirrors', 0, 0, 240, 9, RED, YEL, TUR);
  A.band('petals', 0, 9, 240, 5, NAVY, YEL, RED);
  A.band('zig', 0, 14, 240, 4, MAG, YEL, W);
  return group(
    new T.Mesh(flat(2.4, 0.18), enamel(b, { clearcoat: 0.15, bumpScale: 0.6 })),
    tassels(76, (t) => [mix(-1.2, 1.2, t), -0.086, 0.004], 0.3),
  );
}

function lemonAndChillies() {
  const chilli = (i) => {
    const a = i * 2.4;
    const y = -0.045 - i * 0.0035;
    const line = [
      [0, y, 0],
      [Math.cos(a) * 0.012, y - 0.018, Math.sin(a) * 0.012],
      [Math.cos(a) * 0.02, y - 0.045, Math.sin(a) * 0.02],
      [Math.cos(a + 0.4) * 0.017, y - 0.066, Math.sin(a + 0.4) * 0.017],
    ];
    return paint(
      pipe(line, (t) => 0.0058 * (1 - t * 0.85), 7, 10),
      i === 5 ? '#d01818' : '#2f8a1c',
      0.28,
    );
  };
  const lemon = paint(at(ball(0.024, 14, 10), 0, -0.115, 0, 0, 0, 0, [1, 1.2, 1]), '#ffd91c', 0.32);
  const thread = paint(at(can(0.0012, 0.0012, 0.13, 5), 0, -0.05, 0), '#111111', 0.8);
  return new T.Mesh(join([lemon, thread, ...Array.from({ length: 7 }, (_, i) => chilli(i))]), solidM);
}

// swags of marigolds along the top
function garlands() {
  const mesh = new T.InstancedMesh(bloom(false), solidM, FLOWERS);
  const col = new T.Color();
  for (let i = 0; i < FLOWERS; i++)
    mesh.setColorAt(i, col.set(['#ff7a08', '#ffb20a', '#ff8f0c', '#ffc61c'][i % 4]));
  mesh.frustumCulled = false;
  const [m, q, e, p, s] = [new T.Matrix4(), new T.Quaternion(), new T.Euler(), V(), V()];
  return {
    mesh,
    hang(half, top, tall, sway, t) {
      const swags = tall ? 2 : 3;
      const each = Math.floor(FLOWERS / swags);
      const r = tall ? 0.0105 : 0.0135;
      let n = 0;
      for (let k = 0; k < swags; k++)
        for (let i = 0; i < each; i++) {
          const u = i / (each - 1);
          const x = mix(-half * 1.04, half * 1.04, (k + u) / swags);
          const dip = (tall ? 0.05 : 0.06) * 4 * u * (1 - u);
          const swing = clamp(sway, -0.6, 0.6) * dip * 1.4 + Math.sin(t * 1.7 + x * 5) * 0.004;
          p.set(x + swing, top - (tall ? 0.03 : 0.012) - dip, 0.03 - CLOTH + Math.sin(i * 2.1) * 0.003);
          q.setFromEuler(e.set(i * 1.3, i * 2.1, sway));
          s.setScalar(r * (0.9 + 0.2 * Math.sin(i * 7.7)));
          mesh.setMatrixAt(n++, m.compose(p, q, s));
        }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function cab(w) {
  const dash = dashboard();
  const wheel = steering();
  const column = group(wheel);
  const cloth = valance();
  const luck = lemonAndChillies();
  const flowers = garlands();
  const all = group(dash, column, cloth, luck, flowers.mesh);
  all.traverse((o) => (o.receiveShadow = o.castShadow = false));
  w.cam.add(all);
  let [swing, speed] = [0, 0]; // of everything that hangs
  return {
    // where the top of the dash is, for whoever stands on it
    shelf: V(),
    tick(dt) {
      const { tall, bounce: shake } = w;
      const bounce = w.calm ? 0 : shake;
      const tan = Math.tan((w.FOV * Math.PI) / 360);
      const { aspect } = w.cam;
      const y = tan * DASH * (2 * w.dashH - 1) + bounce * 0.3;
      dash.position.set(0, y, -DASH);
      dash.scale.x = Math.max(1, (tan * DASH * aspect) / 0.8);
      this.shelf.set(0, y, -DASH - 0.12);
      const [hx, hy, size] = w.hub;
      column.position.set(hx * tan * WHEEL * aspect, hy * tan * WHEEL, -WHEEL);
      column.rotation.set(-0.3, hx * 0.25, 0);
      column.scale.setScalar((size * tan * WHEEL) / R);
      wheel.rotation.z = -w.wheel;
      const [top, half] = [tan * CLOTH, tan * CLOTH * aspect];
      cloth.position.set(0, top + (tall ? 0.012 : 0.04), -CLOTH);
      cloth.scale.setScalar(tall ? 0.8 : 1);
      const h = Math.min(dt, 0.05);
      speed += (-w.wheel * 2.2 + bounce * 14 + Math.sin(w.t * 2.1) * 0.25 - swing * 22 - speed * 1.6) * h;
      swing += speed * h;
      luck.position.set(half * (tall ? 0.8 : 0.74), top - 0.03, 0.06 - CLOTH);
      luck.rotation.set(-0.12 * clamp((w.v - 15) / 10), 0, clamp(swing, -0.7, 0.7));
      luck.scale.setScalar(tall ? 1.05 : 1.35);
      flowers.hang(half, top, tall, swing, w.t);
    },
  };
}
