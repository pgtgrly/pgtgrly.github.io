/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sixth room: large, dark, never finished. An open stone box, a wall with one outline on it, and stairs up to the day.
// Somebody is working at that wall with his back to you. He works while your light is elsewhere.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { Wall } from './wall.js';
import { STONE, reaching, wrapped } from './bodies.js';
import { merge, stone } from './clay.js';
import { compass } from './compass.js';
import { FLAME, person } from './figures.js';
import { opening, panel, solid } from './panel.js';
import { dado, squares } from './pattern.js';
import { barefoot, floorAndSky, mark } from './stock.js';

const LONG = 9;
const HIGH = 3.4;
const DOOR = [1.0, 1.95, 2.15]; // the stairs, on the left
const OLD = [0.27, 0.215, 0.14]; // linen that has been down here a long time
const NEAR = 0.95; // how close the light must be to be on him, metres along the wall

export function room(look, stock, { small, tall, page }) {
  const HIM = tall ? 3.3 : 4.35;
  const DRAWN = HIM - 0.7; // on the side the light comes from
  const group = new T.Group();
  const draw = (scale) => {
    const w = new Wall(LONG, HIGH, scale);
    dado(w, 0.32);
    squares(w, 2.2, 0.5, LONG, 2.9, 0.215, 0.34);
    return w;
  };
  const wall = sheet(
    look,
    draw,
    { seed: 71, kept: 0.7, soot: 0.8 },
    { first: 60, full: small ? 170 : 220, room: 5 },
  );
  group.add(
    panel(wall, {
      origin: [0, 0, 0],
      across: [1, 0, 0],
      up: [0, 1, 0],
      small,
      holes: [[DOOR[0], -1, DOOR[1], DOOR[2]]],
    }),
    opening(stock.edge, {
      at: [DOOR[0], 0, 0],
      across: [1, 0, 0],
      w: DOOR[1] - DOOR[0],
      h: DOOR[2],
      deep: 1.1,
      small,
    }),
    floorAndSky(stock, { x1: LONG, wide: 5.4, high: HIGH, small }),
    panel(stock.edge, { origin: [0, 0, 5.4], across: [0, 0, -1], up: [0, 1, 0], crop: [5.4, HIGH], small }),
    panel(stock.edge, { origin: [LONG, 0, 0], across: [0, 0, 1], up: [0, 1, 0], crop: [5.4, HIGH], small }),
  );
  // the first steps, and what little of the morning gets down here
  const steps = solid(
    merge(
      Array.from({ length: 7 }, (_, i) =>
        stone(DOOR[0], 0, -0.3 - (i + 1) * 0.28, DOOR[1] - DOOR[0], 0.2 * (i + 1), 0.28, STONE),
      ),
    ),
    { shine: 0.02 },
  );
  const day = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader:
        'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 vU;void main(){float e=smoothstep(0.,.3,vU.x)*smoothstep(1.,.6,vU.x);gl_FragColor=vec4(vec3(.62,.70,.82)*e*pow(vU.y,1.6)*.16,1.);}',
    }),
  );
  day.scale.set(DOOR[1] - DOOR[0] - 0.02, 2.1, 1);
  day.position.set((DOOR[0] + DOOR[1]) / 2, 1.07, -0.12);
  group.add(steps, day);

  // the box in the middle, its lid beside it, and nothing in it
  const [bx, bz] = tall ? [2.5, 2.3] : [2.9, 2.2];
  const box = solid(
    merge([
      stone(-0.98, 0, -0.42, 1.96, 0.12, 0.84, STONE),
      stone(-0.92, 0.12, -0.37, 1.84, 0.62, 0.1, STONE),
      stone(-0.92, 0.12, 0.27, 1.84, 0.62, 0.1, STONE),
      stone(-0.92, 0.12, -0.27, 0.1, 0.62, 0.54, STONE),
      stone(0.82, 0.12, -0.27, 0.1, 0.62, 0.54, STONE),
    ]),
    { shine: 0.04 },
  );
  box.position.set(bx, 0, bz);
  box.rotation.y = 0.12;
  const lid = solid(stone(-0.98, -0.055, -0.43, 1.96, 0.11, 0.86, STONE), { shine: 0.04 });
  lid.position.set(bx - 0.35, 0.36, bz - 0.68);
  lid.rotation.set(-0.98, 0.1, 0, 'YXZ');
  group.add(box, lid);

  // the one outline that is not finished: somebody with a torch
  const outline = person({ far: [22, 26, 30, 17], near: [-18, 31, -12, 45], held: FLAME(30, 15) });
  const lines = [];
  for (let i = 1; i <= 4; i++)
    lines.push(
      mark(
        (c) => {
          c.lineJoin = c.lineCap = 'round';
          c.translate(0.72, 0);
          c.scale(0.0168, -0.0168);
          c.translate(0, -100);
          c.strokeStyle = '#dc6238';
          // drawn from the feet up: every pass gets higher
          c.beginPath();
          c.rect(-60, 100 - 34 * i, 130, 140);
          c.clip();
          for (const { d, fine } of outline) {
            c.lineWidth = fine ? 0.9 : 1.9;
            c.stroke(new Path2D(d));
          }
        },
        {
          origin: [DRAWN - 0.72, 0.4, 0.008],
          across: [1, 0, 0],
          up: [0, 1, 0],
          w: 1.5,
          h: 2.1,
          scale: small ? 260 : 380,
          wet: 0.5,
        },
      ),
    );
  group.add(...lines);

  // him
  const how = { shine: 0.012, weave: 15, grain: 2 };
  const him = new T.Group();
  const working = solid(wrapped('draw', OLD), how);
  const arm = solid(reaching(OLD), how);
  arm.position.set(0.2, 1.465, -0.0);
  const hiding = solid(wrapped('hide', OLD), how);
  him.add(working, arm, hiding);
  him.position.set(HIM, 0, 0.62);
  him.scale.set(-1.02, 1.02, 1.02); // left-handed
  him.name = 'him';
  group.add(him);
  const prints = barefoot(
    [
      [bx - 0.2, bz - 0.5],
      [HIM - 0.5, 1.35],
      [HIM, 0.78],
    ],
    {},
  );
  const hound = compass({ origin: tall ? [2.0, 0.62, 0.006] : [3.78, 0.06, 0.006], bare: tall });
  hound.face(true);
  prints.name = 'prints';
  group.add(prints, hound.mesh);

  const eye = tall
    ? { p: [2.75, 1.62, 5.6], yaw: -0.02, tilt: -0.13, fov: 74 }
    : { p: [3.9, 1.55, 6.1], yaw: 0, tilt: -0.02, fov: 46 };
  const go = (dx, dz, yaw = 0) => ({
    ...eye,
    p: [eye.p[0] + dx, eye.p[1], eye.p[2] + dz],
    yaw: eye.yaw + yaw,
  });
  const door = (DOOR[0] + DOOR[1]) / 2;
  let turned = 0; // how far round he has come
  let reach = 0;
  let drew = 0;
  let sigh = 9; // seconds since he noticed
  return {
    group,
    away: [0, -0.12, -1],
    who: [],
    // no lantern any more. What there is comes down the stairs, and it is cold
    lantern: { at: [-1.2, 2.6, 3.4], power: 1.15, tone: [0.5, 0.72, 1] },
    path: [
      [-0.5, go(0.6, 0.5)],
      [-0.22, go(0, 0.05)],
      [0.22, go(0, -0.1)],
      [0.37, { ...eye, p: [door + 0.45, 1.5, 2.6], yaw: -0.18 }],
      [0.5, { ...eye, p: [door, 1.6, 0.3], yaw: 0, tilt: 0.12 }],
    ],
    reach: { at: [0, 0, 3.1], min: [0.9, 0.5, 3.1], max: [tall ? 4.2 : 6.4, 2.3, 3.1] },
    rest: tall ? [1.95, 1.38, 3.1] : [2.2, 1.32, 3.1],
    party: [],
    lamps: [[tall ? 3.55 : 5.3, 0.92, 2.6]],
    focus: 5,
    flame: 1.45,
    step({ dt, time, torch, story, calm, v }) {
      const at = torch.at.x + 0.05;
      const on =
        Math.abs(at - HIM - 0.1) < NEAR && torch.at.y > 0.8 && torch.burn > 0.45 && Math.abs(v) < 0.35;
      const was = story.caught;
      const caught = story.watch(on, dt);
      if (caught && !was) sigh = 0;
      sigh += dt;
      // the light sinks for a moment, and when it is back he has turned
      if (sigh < 1.6) torch.burn *= 1 - 0.93 * Math.sin((Math.PI * sigh) / 1.6) ** 0.8;
      if (sigh > 0.8 && caught) turned = calm || sigh > 8 ? 1 : Math.min(1, turned + dt * 0.8);
      const there = story.deepest < 6 || caught;
      him.visible = there;
      hiding.visible = caught && sigh > 0.75;
      working.visible = arm.visible = !hiding.visible;
      him.rotation.y = Math.PI - 0.05 - (hiding.visible ? 0.95 * turned * turned * (3 - 2 * turned) : 0);
      // his arm goes on only while the light is somewhere else
      const free = !caught && !calm && Math.abs(at - HIM) > 1.25;
      if (free) {
        reach += dt;
        drew += dt;
      }
      arm.rotation.set(
        -0.12 + 0.2 * Math.sin(reach * 0.75),
        0.1 * Math.sin(reach * 1.3),
        0.05 * Math.sin(reach * 0.5),
      );
      const done =
        story.deepest > 5 && !caught ? 4 : caught ? 2 : Math.min(4, 1 + Math.floor((drew + 6) / 9));
      lines.forEach((l, i) => (l.visible = i === done - 1));
      hound.face(there);
      day.material.opacity = 0.9 + 0.1 * Math.sin(time * 0.2);
      if (caught && !was) page.sound('hush');
    },
  };
}
