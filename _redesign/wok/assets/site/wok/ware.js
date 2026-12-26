/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the food is cooked in and served from: glazed bowls, bamboo, wood, enamel. Pieces are painted with kit/geo.js and share one material;
// `finish` adds what is particular to one kind of stuff.
import * as T from '../kit/three.min.js';
import { lit } from './light.js';

const VERTEX = /* glsl */ `
attribute vec3 color, aM; varying vec3 vP, vN, vL, vC, vM; varying vec2 vU;
void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); vC = color; vM = aM; vU = uv; gl_Position = projectionMatrix * viewMatrix * p; }`;

// each may change c (colour), rough, metal and n; vL is the place on the piece itself
const FINISH = {
  plain: '',
  // glaze runs down and pools: thin and brown at the lip, deep where it is thick, with iron specks
  glaze: `float run = fbm(vec3(vL.xz * .5, vL.y * .25)); c *= .72 + .55 * run; float speck = smoothstep(.80, .84, vn(vL * 3.1)) * smoothstep(.3, .7, vn(vL * .9)); c = mix(c, vec3(.05, .024, .012), speck * .8 * vM.z); glow = 0.; n = normalize(n + (vec3(vn(vL * 1.7), vn(vL * 1.7 + 20.), vn(vL * 1.7 + 40.)) - .5) * .07);`,
  bamboo: `float g = vn(vec3(vL.y * 26., atan(vL.z, vL.x) * 3., length(vL.xz) * 9.)), fibre = vn(vec3(vL.x * 1.2, vL.y * 60., vL.z * 1.2)); c *= .70 + .42 * g + .22 * fibre; c = mix(c, c * vec3(.42, .28, .18), smoothstep(.55, .78, fbm(vL * .5 + 3.)) * .6); rough = .46 + .2 * g; n = normalize(n + vec3(0., (g - .5) * .25, 0.));`,
  wood: `float ring_ = fbm(vec3(vL.x * .10, vL.y * 1.1, vL.z * 1.6)), grain = vn(vec3(vL.x * .5, vL.y * 9., vL.z * 14.)); c *= .55 + .55 * ring_ + .35 * grain; float worn = smoothstep(.5, .7, fbm(vL * .23 + 9.)); rough = mix(rough, rough * .6, worn); n = normalize(n + vec3(0., 0., (grain - .5) * .16));`,
  // enamel on steel: glassy, knocked off at the edges, with rust round each chip
  enamel: `float nick = fbm(vL * 3.2 + 5.), chip = smoothstep(.665, .69, nick + .10 * vM.z); float rust = smoothstep(.61, .69, nick + .10 * vM.z) - chip; c = mix(c, vec3(.30, .11, .035), rust * .75); c = mix(c, vec3(.040, .034, .034), chip); rough = mix(rough, .55, max(chip, rust)); n = normalize(n + (vec3(vn(vL * 5.), vn(vL * 5. + 20.), vn(vL * 5. + 40.)) - .5) * .05 * (1. - chip)); glow = 0.;`,
};
const shadow = new T.MeshBasicMaterial({ side: T.DoubleSide });

export function ware(
  eye,
  finish = 'plain',
  { head = '', more = '', uniforms = {}, side = T.DoubleSide } = {},
) {
  return lit(
    VERTEX,
    /* glsl */ `
    uniform vec3 uEye; varying vec3 vP, vN, vL, vC, vM; varying vec2 vU; ${head}
    void main(){
      vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 c = vC; float rough = vM.x, metal = vM.y, glow = vM.z, occ = 1.;
      ${FINISH[finish]}
      ${more}
      gl_FragColor = vec4(solid(c, rough, metal, vP, n, v, occ) + vC * glow, 1.);
    }`,
    { uEye: eye, ...uniforms },
    { side },
  );
}
export const thing = (geometry, material) => {
  const m = new T.Mesh(geometry, material);
  m.userData.shadow = shadow;
  return m;
};

// the counter: dark boards, wet, with a little of everything spilt on them. `spots` are the feet of what stands there: [x, z, radius]. wet: 0 for a dry one
export function counter(eye, { y = 0, spots = [], wide = 160, deep = 90, z = 0, wet = 1 } = {}) {
  const feet = Array.from({ length: 16 }, (_, i) => new T.Vector3(...(spots[i] ?? [0, 0, 0]))),
    m = new T.Mesh(
      new T.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2),
      lit(
        'varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        /* glsl */ `
        uniform vec3 uEye, uFeet[16]; uniform float uWet; varying vec3 vP;
        void main(){
          vec3 v = normalize(uEye - vP), n = vec3(0., 1., 0.); float row = floor(vP.z / 7.5 + 40.), across = fract(vP.z / 7.5 + 40.), seam = smoothstep(.0, .025, across) * smoothstep(1., .975, across); vec3 q = vec3(vP.x * .05 + row * 7.3, across * 3., row);
          float ring_ = fbm(q * vec3(1.4, 2.6, 1.)), grain = vn(vec3(vP.x * .5, vP.z * 11., row)), old = fbm(vec3(vP.xz * .16, 4.)); vec3 c = mix(vec3(.060, .026, .012), vec3(.150, .070, .032), ring_ * .8 + grain * .3) * (.65 + .6 * h1(vec2(row, 3.))); c *= mix(.12, 1., seam);
          // a film of water with a hard edge, and drops
          float wet = uWet * smoothstep(.575, .592, fbm(vec3(vP.xz * .13, 12.)) + .04 * vn(vec3(vP.xz * 1.3, 2.))); vec3 bump = vec3(vn(vec3(vP.x * .8, vP.z * 9., 1.)) - .5, 0., vn(vec3(vP.x * .8, vP.z * 9., 9.)) - .5); n = normalize(n + bump * mix(.12, .012, wet)); c *= mix(1., .74, wet);
          float under = 1.; for (int i = 0; i < 16; i++) { vec3 f = uFeet[i]; if (f.z > 0.) under *= 1. - .80 * smoothstep(f.z * 1.55, f.z * .75, length(vP.xz - f.xy)); }
          vec3 o = solid(c, mix(mix(.62, .50, uWet) - .16 * old, .07, wet), 0., vP, n, v, under); float away = length(vP.xz) / 80.; gl_FragColor = vec4(o * smoothstep(1.1, .25, away), 1.);
        }`,
        { uEye: eye, uFeet: { value: feet }, uWet: { value: wet } },
      ),
    );
  m.position.set(0, y, z);
  return m;
}
