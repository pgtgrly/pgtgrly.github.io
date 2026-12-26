/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third room: three scribes who sit and tell. Behind them a row of tall wrapped figures stands on seven bases. On six.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { Wall } from './wall.js';
import { STONE, scribe, wrapped } from './bodies.js';
import { merge, stone } from './clay.js';
import { compass } from './compass.js';
import { panel, solid } from './panel.js';
import { blocks, columns, dado, reeds } from './pattern.js';
import { floorAndSky } from './stock.js';

const LONG = 9.4;
const HIGH = 3.3;
const SEATS = [2.0, 3.3, 4.6];
const FIRST = 1.2;
const STEP = 0.85;
const BASE = 0.17;

function back(scale) {
  const w = new Wall(LONG, HIGH, scale);
  dado(w, 0.42);
  w.dye.fillStyle = '#c4a06c';
  w.dye.fillRect(0, 0.55, LONG, 2.2);
  blocks(w, 0, LONG, 2.76, 0.09);
  reeds(w, 0, LONG, 2.9, 0.36);
  columns(w, 0.2, LONG - 0.1, 0.62, 2.7, 0.2, 3);
  return w;
}

export function room(look, stock, { small, tall, page }) {
  const group = new T.Group();
  const wall = sheet(
    look,
    back,
    { seed: 29, kept: 0.5, soot: 0.7 },
    { first: 60, full: small ? 140 : 200, room: 2 },
  );
  group.add(
    panel(wall, { origin: [0, 0, 0], across: [1, 0, 0], up: [0, 1, 0], small }),
    floorAndSky(stock, { x1: LONG, wide: 5.4, high: HIGH, small }),
  );
  for (const [x, z, d] of [
    [0, 5.4, -1],
    [LONG, 0, 1],
  ])
    group.add(
      panel(stock.edge, { origin: [x, 0, z], across: [0, 0, d], up: [0, 1, 0], crop: [5.4, HIGH], small }),
    );

  // the three, each looking another way
  const turns = tall ? [0.55, 0.35, 0.05] : [0.42, 0.12, -0.3];
  const plinth = merge([
    stone(-0.47, 0, -0.32, 0.94, 0.07, 0.76, STONE),
    stone(
      -0.43,
      0.07,
      -0.28,
      0.86,
      0.36,
      0.68,
      STONE.map((c) => c * 0.86),
    ),
    stone(-0.46, 0.43, -0.31, 0.92, 0.05, 0.74, STONE),
  ]);
  const seats = SEATS.map((x, i) => {
    const s = solid(scribe(turns[i]), { shine: 0.12, tight: 40 });
    s.position.set(x, 0.48, 2.3);
    const p = solid(plinth, { shine: 0.02 });
    p.position.set(x, 0, 2.3);
    s.rotation.y = p.rotation.y = tall ? 0.42 : 0;
    group.add(s, p);
    return s;
  });

  // and the row behind them
  const odd = tall ? 2 : 3; // which of them has no base
  const spots = Array.from({ length: 7 }, (_, i) => FIRST + i * STEP);
  const kept = spots.filter((_, i) => i !== odd);
  const o = new T.Object3D();
  const rows = (g, how, y) => {
    const m = solid(g, how);
    const many = new T.InstancedMesh(m.geometry, m.material, kept.length);
    kept.forEach((x, i) => {
      o.position.set(x, y, 0.5);
      o.rotation.y = 0.03 * Math.sin(i * 7.3);
      o.scale.set(1, 1 + 0.02 * Math.sin(i * 3.1), 1);
      o.updateMatrix();
      many.setMatrixAt(i, o.matrix);
    });
    many.layers.enable(1);
    many.frustumCulled = false;
    group.add(many);
  };
  const body = wrapped('crossed', STONE);
  rows(body, { shine: 0.03, weave: 13 }, BASE);
  rows(
    merge([
      stone(
        -0.27,
        0,
        -0.25,
        0.54,
        BASE,
        0.56,
        STONE.map((c) => c * 0.8),
      ),
    ]),
    { shine: 0.02 },
    0,
  );
  const him = solid(body, { shine: 0.0, weave: 17 });
  him.position.set(spots[odd] + 0.03, 0, 0.56);
  him.scale.set(1, 1.05, 1);
  him.rotation.y = 0.08;
  him.name = 'him';
  group.add(him);
  const hound = compass(
    tall
      ? // on a phone the wall is covered, so he is on the block the middle one sits on
        { origin: [3.265, 0.11, 2.76], across: [0.913, 0, -0.408], bare: true }
      : { origin: [3.12, 0.07, 0.006] },
  );
  group.add(hound.mesh);

  const eye = tall
    ? { p: [5.15, 1.62, 5.2], yaw: -0.5, tilt: -0.27, fov: 74 }
    : { p: [4.2, 1.2, 6.0], yaw: 0, tilt: 0, fov: 42 };
  const at = (dx, dz, yaw = eye.yaw, tilt = eye.tilt) => ({
    ...eye,
    p: [eye.p[0] + dx, eye.p[1], eye.p[2] + dz],
    yaw,
    tilt,
  });
  return {
    group,
    away: [0, -0.12, -1],
    who: ['scarf', 'hat'],
    drift: [1, 0],
    lantern: { at: [4, 0.4, 52], power: 210 },
    path: [
      [-0.5, at(-0.5, 1.4)],
      [-0.22, at(-0.12, 0.05)],
      [0.22, at(0.12, -0.05)],
      [0.5, at(1.6, -1.9, eye.yaw + 0.5)],
    ],
    reach: {
      at: [0, 0, 3.05],
      min: tall ? [2.3, 0.75, 3.05] : [1.2, 0.7, 3.05],
      max: tall ? [5.2, 1.9, 3.05] : [6.2, 2.05, 3.05],
    },
    rest: tall ? [3.98, 1.36, 3.05] : [2.72, 1.32, 3.05],
    party: tall
      ? [
          [2.5, 1.7, 1.26],
          [4.2, 1.7, 1.26],
        ]
      : [
          [2.5, 1.7, 1.24],
          [5.0, 1.7, 1.26],
        ],
    lamps: [tall ? [4.56, 0.95, 2.7] : [4.5, 0.86, 2.7]],
    focus: 3.8,
    step({ story, hand, dt }) {
      // a talk that is pointed at: its scribe gets the light, and looks up
      seats.forEach((s, i) => {
        const on = page.scribe !== null && page.scribe % seats.length === i;
        s.rotation.x += ((on ? -0.045 : 0) - s.rotation.x) * (1 - Math.exp(-dt * 4));
      });
      hand.pull =
        page.scribe === null
          ? null
          : [seats[page.scribe % seats.length].position.x - (tall ? 0.25 : 0.5), 1.36];
      him.visible = story.deepest < 3;
      hound.face(true);
    },
  };
}
