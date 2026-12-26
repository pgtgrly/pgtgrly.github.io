/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands: in front of the desk, with your nose near the glass, or beside the jam jar. In between it walks.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { caseOf } from './machine.js';
import { PLACE } from './jar.js';

const BIGGEST = 1240; // how wide the glass gets on a wide page, in the page's own dots
const OUT = 76; // the room that the button under the jar takes
const PAPER = 0.17; // how much of a wide page the sheet on the wall takes

// the three places, for a page this big. `scale` is dots of the page to a unit of the room, where the camera looks
export function places({ wide, high, tall, tube, face, chin }) {
  const near = {
    eye: new T.Vector3(face.x, face.y, 6),
    to: face.clone(),
    scale: tall
      ? Math.max(wide / tube.w, high / tube.h) * 1.012
      : Math.max(high * (tube.w / tube.h), Math.min(wide * 0.9, BIGGEST)) / tube.w,
    shift: [0, 0],
    lens: { focus: 6, blur: 0, ao: [0.35, 0, 30], vignette: 0.35 },
  };
  const c = caseOf(tube);
  let scale = (0.82 * high) / c.h;
  const paper = clamp(wide * PAPER, 210, 300) + 50;
  scale = Math.min(scale, (wide - paper) / c.w);
  const push = Math.max(0, paper + (c.w * scale) / 2 - wide / 2);
  const far = {
    eye: new T.Vector3(0.42, face.y + 0.65, 9.4),
    to: new T.Vector3(0.03, face.y - 0.37, 0),
    scale,
    shift: [push, 0],
    lens: { focus: 9.3, blur: 0.42, ao: [0.35, 1.1, 30], vignette: 0.8 },
  };
  const jar = {
    eye: PLACE.clone().add(new T.Vector3(0.3, 0.78, 3.6)),
    to: PLACE.clone().add(new T.Vector3(0, 0.57, 0)),
    // on a phone the jar stands between the top and the button above the keys
    scale: tall ? Math.min(wide, (high - chin - OUT) / 1.35) : (high < 520 ? 0.62 : 0.5) * high,
    shift: tall ? [0, 18 - (chin + OUT) / 2] : [-wide * 0.14, -high * 0.015],
    lens: { focus: 3.45, blur: 0.42, ao: [0.12, 1.1, 30], vignette: 0.8 },
  };
  return { far: tall ? near : far, near, jar };
}

const eye = new T.Vector3();
const to = new T.Vector3();
export function stand(camera, lens, a, b, k, { wide, high, sway = [0, 0] }) {
  k = smooth(0, 1, k);
  eye.lerpVectors(a.eye, b.eye, k);
  to.lerpVectors(a.to, b.to, k);
  const scale = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), k));
  eye.x += sway[0];
  eye.y += sway[1];
  camera.position.copy(eye);
  camera.lookAt(to);
  camera.fov = (2 * Math.atan(high / (2 * eye.distanceTo(to) * scale)) * 180) / Math.PI;
  camera.aspect = wide / high;
  camera.setViewOffset(
    wide,
    high,
    -mix(a.shift[0], b.shift[0], k),
    -mix(a.shift[1], b.shift[1], k),
    wide,
    high,
  );
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  for (const name of ['focus', 'blur', 'vignette']) lens[name] = mix(a.lens[name], b.lens[name], k);
  lens.ao = a.lens.ao.map((v, i) => mix(v, b.lens.ao[i], k));
  if (lens.ao[1] < 0.06) lens.ao[1] = 0;
}
