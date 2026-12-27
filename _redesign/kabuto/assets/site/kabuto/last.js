/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last stop: the whole suit on its chest in front of the paper screen. It lifts its head when somebody comes, and then it is morning.
// Now and then two shadows go by outside.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { draw, FETCH, ROBOT } from '../kit/mascot-flat.js';
import { clamp, smooth } from '../kit/shape.js';
import { Mirror } from './mirror.js';
import { screen } from './room.js';
import { Spring } from './spring.js';
import { GROUND, suit } from './suit.js';

export const BACK = -620; // how far behind the suit the paper is
export const PAPER = { from: -1868, to: 628, high: 1900 };
const SHADE = 256; // the shadows' picture, in points
const WALK = { every: 17, takes: 11, high: 640 }; // seconds, seconds, mm
const BOWED = 0.5; // how far the head hangs while nobody is there

// Botch out for a walk, with Fetch in front
function walkers() {
  const c = Object.assign(document.createElement('canvas'), { width: SHADE, height: SHADE }),
    x = c.getContext('2d'),
    map = new T.CanvasTexture(c);
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const black = (skin) => Object.fromEntries(Object.keys(skin).map((k) => [k, '#000']));
  return {
    map,
    paint(time) {
      x.clearRect(0, 0, SHADE, SHADE);
      if ('filter' in x) x.filter = 'blur(1.6px)';
      else {
        x.shadowColor = '#000';
        x.shadowBlur = 3.2;
      }
      draw(x, 'robot', { x: 74, y: 236, height: 128, pose: 'walk', time, skin: black(ROBOT) });
      draw(x, 'fetch', { x: 186, y: 236, height: 82, pose: 'trot', time, skin: black(FETCH) });
      map.needsUpdate = true;
    },
  };
}

export async function last(flame, x, { play }) {
  const s = await suit(flame, x),
    pair = walkers(),
    paper = screen(flame, { wide: PAPER.to - PAPER.from, high: PAPER.high, shade: pair.map });
  paper.position.set(x + (PAPER.from + PAPER.to) / 2, GROUND + PAPER.high / 2 - 40, BACK);
  const mirror = new Mirror(flame, { wide: 5200, deep: 2600, x: x - 200, y: GROUND, z: 520 });
  const lift = new Spring({ stiff: 5, loss: 3.4, at: BOWED }),
    turn = new Spring({ stiff: 9, loss: 4 }),
    nod = new Spring({ stiff: 40, loss: 5 }),
    jaw = new Spring({ stiff: 80, loss: 12 });
  let walk = WALK.every - 5,
    dawn = 0,
    breath = 1,
    met = false,
    drawn = 0;
  return {
    group: s.group,
    more: [paper, mirror.group],
    mirror,
    points: [
      {
        radius: 330,
        where: () => s.group.localToWorld(V(0, 400, 0)),
        near() {},
        hit() {
          nod.kick(5.5);
          jaw.at = 9;
          play('nod');
        },
      },
    ],
    // `near` goes from 0 to 1 as the visitor arrives
    tick(dt, t, near, eye, air, calm) {
      const here = near > 0.55;
      if (here && !met) play('nod');
      met = here;
      lift.to = here ? -0.05 : BOWED;
      turn.to = here ? clamp((eye.x - x) / 1500, -0.55, 0.55) : 0.1;
      if (calm) (lift.snap(), turn.snap(0.1));
      dawn += ((here ? 1 : 0) - dawn) * (calm ? 1 : 1 - Math.exp(-dt * 0.55));
      flame.uniforms.uDawn.value = 0.5 * smooth(0, 1, dawn);
      s.neck.rotation.set(lift.tick(dt) + nod.tick(dt) * 0.1 + Math.sin(t * 0.6) * 0.006, turn.tick(dt), 0);
      s.open(Math.max(0, jaw.tick(dt)));
      breath -= dt;
      if (here && breath < 0) {
        breath = 3.6;
        const p = s.neck.localToWorld(V(0, 62, 118)),
          way = V(Math.sin(turn.at) * 70, -20, 100);
        for (let i = 0; i < 6; i++)
          air.puff(p, way.clone().multiplyScalar(0.5 + i * 0.2), { size: 60 + i * 14, much: 0.16 });
      }
      // the shadows only need to be redrawn a dozen times a second
      walk = (walk + dt) % (WALK.every + WALK.takes);
      const k = (walk - WALK.every) / WALK.takes,
        on = k > 0 && dawn > 0.2 && !calm;
      if (on && t - drawn > 0.08) {
        drawn = t;
        pair.paint(t);
      }
      const wide = PAPER.to - PAPER.from;
      paper.uniforms.uShade.value.set(
        (k - 0.5) * (wide + WALK.high),
        -PAPER.high / 2 + WALK.high / 2 + 30,
        on ? WALK.high : 1,
        1,
      );
    },
  };
}
