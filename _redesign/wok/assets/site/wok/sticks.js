/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cooking chopsticks: long, dark, worn pale at the tips, and moved by nobody.
import * as T from '../kit/three.min.js';
import { lit } from './light.js';

const vertex =
  'varying vec3 vP, vN, vL; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';
const fragment = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN, vL;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); float grain = fbm(vec3(vL.xz * 9., vL.y * .5)), line = vn(vec3(vL.xz * 26., vL.y * .9)); n = normalize(n + (vec3(vn(vL * vec3(14., 1., 14.)), 0., vn(vL * vec3(14., 1., 14.) + 40.)) - vec3(.5, 0., .5)) * .22);
  float used = smoothstep(7., 1.5, vL.y + grain * 3.), egg_ = smoothstep(2.1, 1.2, vL.y + (vn(vL * 3.) - .5) * 1.4); vec3 c = mix(vec3(.20, .070, .026), vec3(.42, .20, .075), grain * .7 + line * .3); c = mix(c, vec3(.50, .28, .12), used * .7); c = mix(c, vec3(.92, .50, .07), egg_);
  gl_FragColor = vec4(cook(Food(c, c, .8, mix(.30, .10, max(used, egg_)), .05), vP, n, v, 1.), 1.);
}`;

export function chopsticks(eye) {
  const g = new T.Group(),
    mat = lit(vertex, fragment, { uEye: eye });
  for (const s of [-1, 1]) {
    // a slim taper, round at the tip and squared off towards the hand
    const stick = new T.Mesh(new T.CylinderGeometry(0.42, 0.2, 30, 14, 60).translate(0, 15, 0), mat),
      hold = new T.Group();
    hold.add(stick);
    hold.position.set(s * 0.65, 0, s * 0.35);
    hold.rotation.set(0.42 + s * 0.02, 0, -0.62 - s * 0.045);
    stick.userData.shadow = new T.MeshBasicMaterial();
    g.add(hold);
  }
  return g;
}
