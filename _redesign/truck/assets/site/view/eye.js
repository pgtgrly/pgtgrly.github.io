/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you look from: behind the wheel, leaning into the bends, with a look over your shoulder at the truck you pass.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth as ease } from '../kit/shape.js';
import { place } from '../driving.js';
import { STUDIO } from '../page.js';

export const fov = (tall) => (tall ? 62 : 48);
const high = (w) => {
  if (w.i !== STUDIO) return w.tall ? 2.95 : 2.5;
  if (w.tall) return w.vh < 624 ? 1.93 : 2.85;
  return w.vh < 350 ? 1.94 : 2.72;
};

export function eye(w) {
  const cam = new T.PerspectiveCamera(fov(w.tall), 1.6, 0.2, 2600);
  w.scene.add(cam);
  return {
    cam,
    /* over: how far the world has turned; gap: how far behind you sit when you follow */
    tick({ over, gap }) {
      const near = w.lead - w.S;
      // a tall screen has to turn sooner to see any of its wall
      const [mid, span, from] = w.tall ? [0.4, 6, 1.6] : [1.4, 4.2, 1.8];
      const beside =
        clamp(1 - Math.abs(near + mid) / span) * ease(from, 3.4, w.x) * (w.mode === 'in' ? 0 : 1);
      place(cam, w.S, w.x);
      cam.position.y += high(w) + (w.calm ? 0 : w.bounce);
      cam.rotation.y += -w.vx * 0.022 + beside * (w.tall ? 0.62 : 0.5);
      cam.rotation.x += (w.calm ? 0 : Math.sin(w.t * 8.3) * 0.0012) - beside * 0.04;
      if (w.tall) cam.rotation.x *= 0.4;
      cam.rotation.z = -w.vx * 0.006 - w.wheel * 0.01 + over;
      cam.updateMatrixWorld();
      w.look.lens.focus = mix(clamp(near, gap * 0.8, 9), 3, beside);
    },
  };
}
