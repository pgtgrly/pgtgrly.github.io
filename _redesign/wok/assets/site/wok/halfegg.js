/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Half a boiled egg, as it lies in a bowl: tea-brown outside, tender white, and a yolk that has only just set.
import * as T from '../kit/three.min.js';
import { lit } from './light.js';

const LONG = 1.28; // against its width
export function halfEgg(eye, r = 2.3) {
  // the round half below, and a flat face on top that dips where the yolk is
  const pts = [];
  for (let i = 0; i <= 22; i++)
    pts.push(
      new T.Vector2(
        Math.max(1e-4, Math.sin((i / 22) * Math.PI * 0.5)),
        -Math.cos((i / 22) * Math.PI * 0.5) * 0.92,
      ),
    );
  for (let i = 1; i <= 26; i++) {
    const d = 1 - i / 26;
    pts.push(
      new T.Vector2(
        Math.max(1e-4, d),
        0.02 - 0.05 * Math.exp(-(((d - 0.58) / 0.05) ** 2)) + (d < 0.56 ? 0.07 * (1 - (d / 0.56) ** 2) : 0),
      ),
    );
  }
  const m = new T.Mesh(
    new T.LatheGeometry(pts, 70),
    lit(
      'varying vec3 vP, vN, vL; void main(){ vec3 q = position; q.x *= 1. + .28 * smoothstep(-1., 1., q.x * .5 + .5); vec4 p = modelMatrix * vec4(q, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
      /* glsl */ `uniform vec3 uEye; varying vec3 vP, vN, vL;
      void main(){
        vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n; float face = smoothstep(-.09, -.03, vL.y), r = length(vL.xz) + (vn(vec3(vL.xz * 3., 3.)) - .5) * .07;
        vec3 white = mix(vec3(.90, .80, .60), vec3(.52, .24, .075), smoothstep(.90, .99, r) * face + (1. - face)); white *= .92 + .12 * vn(vL * 7.);
        float yolk = smoothstep(.60, .555, r) * face, soft = smoothstep(.50, .22, r + .16 * (fbm(vec3(vL.xz * 2.6, 8.)) - .5)); vec3 y = mix(vec3(.98, .46, .035), vec3(.80, .20, .010), soft);
        n = normalize(n + (vec3(vn(vL * 5.), vn(vL * 5. + 20.), vn(vL * 5. + 40.)) - .5) * mix(.10, .22, yolk * soft));
        gl_FragColor = vec4(cook(Food(mix(white, y, yolk), mix(vec3(1., .72, .42), vec3(1., .36, .02), yolk), mix(.8, 1.5, yolk * soft), mix(.24, .06, yolk * soft), mix(.35, .75, yolk)), vP, n, v, 1.), 1.);
      }`,
      { uEye: eye },
      { side: T.DoubleSide },
    ),
  );
  m.scale.set(r * (LONG - 0.14), r, r);
  m.userData.shadow = new T.MeshBasicMaterial({ side: T.DoubleSide });
  return m;
}
