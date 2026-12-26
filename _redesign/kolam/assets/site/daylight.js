/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of the hour, put on everything.
import { live } from './live.js';
import { hourOf } from './way.js';
import { hour, now } from './hours.js';
import { F, view, look, sky, sun, aim, air, puff } from './stage.js';
import { ease, mix } from './page.js';

export function light() {
  const h = (live.morning = hourOf(live.us));
  hour(h);
  const a = (now.up * Math.PI) / 180,
    r = 2.35,
    d = F.uSunD.value.set(Math.sin(r) * Math.cos(a), Math.sin(a), Math.cos(r) * Math.cos(a));
  for (const [n, k] of [
    ['uZen', 'zen'],
    ['uHor', 'hor'],
    ['uDawn', 'dawn'],
    ['uSunC', 'sun'],
    ['uAmb', 'amb'],
  ])
    F[n].value.set(...now[k]);
  F.uStars.value = now.stars;
  F.uShine.value = now.shine * (1 + 0.5 * view.low);
  F.uWet.value = 1 - 0.45 * ease(0.7, 1, h);
  F.uLift.value = mix(2.8, 1.05, ease(0.42, 0.78, h));
  F.uDoor.value.z = live.plan.NW * live.U * 0.46;
  F.uDoor.value.w = Math.max(
    now.door * (1 - ease(0.5, 1.4, live.us)),
    0.8 * ease(5.66, 5.84, live.us) * (1 - ease(5.88, 5.97, live.us)),
  );
  look.lens.exposure = now.exp * (1 + 0.22 * view.low * (1 - ease(0.6, 0.8, h)));
  look.lens.sat = 1.04 + 0.16 * ease(0.62, 0.9, h);
  look.lens.vignette = 0.55 - 0.3 * ease(0.6, 0.9, h);
  sky.intensity = 1 + 1.2 * ease(0.7, 1, h);
  sky.color.setRGB(...now.amb).multiplyScalar(6);
  sky.groundColor.setRGB(0.3, 0.28, 0.25).multiplyScalar(now.amb[0] * 4);
  sun.color.setRGB(...now.sun);
  sun.intensity = 2.4;
  sun.shadow.autoUpdate = now.sun[0] > 0.001;
  aim.position.set(view.x, 0, view.z);
  const m = Math.max(0.8, Math.ceil(Math.hypot(view.w, view.h) * 0.56 * 2) / 2),
    s = sun.shadow.camera;
  sun.position
    .copy(d)
    .multiplyScalar(3 + m * 1.2)
    .add(aim.position);
  aim.updateMatrixWorld();
  if (s.right !== m) {
    Object.assign(s, { left: -m, right: m, top: m, bottom: -m, near: 0.3, far: 6 + m * 2.4 });
    s.updateProjectionMatrix();
  }
  air.u.uL.value.set(
    0.35 + now.amb[0] + now.sun[0] * 0.35,
    0.28 + now.amb[1] + now.sun[1] * 0.35,
    0.22 + now.amb[2] + now.sun[2] * 0.35,
  );
  puff.u.uL.value.copy(air.u.uL.value);
}
