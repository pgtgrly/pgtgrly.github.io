/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One material for everything that is modelled, not hammered or laced: lacquered things, wood, iron, cord, gilt metal, and what glows.
// What a piece is made of travels with its vertices, so a whole bench can be one mesh. Lengths in here are mm; `scale` is for models in other units.
import * as T from '../kit/three.min.js';
import { paint, pipe } from '../kit/geo.js';
import { GILT, LACQUER } from './finish.js';
import { LIGHT } from './light.js';

const KIND = { lacquer: 0, wood: 0.2, beam: 0.3, cloth: 0.5, iron: 0.75, gilt: 1 };
export const TONE = {
  black: '#1d1816',
  red: '#8c1c10',
  orange: '#d9571b',
  ivory: '#d8c9a6',
  teal: '#12544e',
  wood: '#5a3823',
  pale: '#8a6238',
  iron: '#4a3328',
  gold: '#ffd38a',
  copper: '#e8966a',
  indigo: '#1d2c58',
  screen: '#050608',
};
export const lacquered = (g, tone = TONE.black, rough = 0.2) => paint(g, tone, rough, KIND.lacquer);
export const wooden = (g, tone = TONE.wood) => paint(g, tone, 0.6, KIND.wood); // the grain runs sideways
export const beam = (g, tone = TONE.wood) => paint(g, tone, 0.6, KIND.beam); // the grain runs up
export const clothed = (g, tone) => paint(g, tone, 0.8, KIND.cloth);
export const ironed = (g, tone = TONE.iron) => paint(g, tone, 0.52, KIND.iron);
export const gilded = (g, tone = TONE.gold) => paint(g, tone, 0.3, KIND.gilt);
export const glowing = (g, tone, much = 2) => paint(g, tone, 0.3, KIND.lacquer, much);
// a twisted silk cord through some points
export function cord(points, thick, tone, steps = points.length * 8) {
  const g = pipe(points, thick, 7, steps),
    uv = g.attributes.uv;
  let long = 0;
  for (let i = 1; i < points.length; i++) long += points[i].distanceTo(points[i - 1]);
  for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * long) / thick);
  return clothed(g, tone);
}

const VERTEX = /* glsl */ `
attribute vec3 color, aM;
varying vec3 vP, vN, vO, vC, vM;
varying vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vO = position;
  vC = color;
  vM = aM;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = /* glsl */ `
${LIGHT}${LACQUER}${GILT}
varying vec3 vP, vN, vO, vC, vM;
varying vec2 vUv;
uniform float uScale;
vec3 three(vec3 p) { return vec3(noise(p), noise(p + 31.), noise(p + 57.)) - .5; }
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  float side = gl_FrontFacing ? 1. : -1., rough = vM.x, kind = vM.y, shade = 1.;
  vec3 n = normalize(vN) * side, face = n, v = normalize(cameraPosition - vP), p = vO * uScale, base = vC, c;
  float lit = seen(vP, face);
  if (kind > .9) c = gilt(vP, p, n, v, base, lit);
  else {
    if (kind > .6) { // iron, brown with age
      n = normalize(n + three(p * .5) * .22 + three(p * 2.) * .18);
      base *= mix(.55, 1.25, fbm(p * .35));
    } else if (kind > .4) { // silk or hemp, twisted
      float a = fract(vUv.x * 2. + vUv.y * .16), hump = sqrt(max(1. - pow(a * 2. - 1., 2.), 0.)), fade = smoothstep(.7, .2, fwidth(vUv.x * 2. + vUv.y * .16));
      shade = mix(.8, .3 + .7 * hump, fade);
      base *= .75 + .5 * noise(vec3(vUv.x * 30., vUv.y * 2., 1.));
      c = base * arrives(vP) * lit * max((dot(n, normalize(uFlame - vP)) + .2) / 1.2, 0.) * shade * 1.2;
      c += base * vec3(.04, .05, .07) * uScreen * shade + base * vM.z;
      gl_FragColor = vec4(c, 1.);
      return;
    } else if (kind > .1) { // wood: rings cut along their length, the soft part worn lower
      vec3 q = kind > .25 ? p.yxz : p;
      q.yz += (vec2(noise(q * vec3(.004, .02, .02)), noise(q * vec3(.004, .02, .02) + 9.)) - .5) * 26.;
      float ring = fract(length(q.yz + vec2(37., 160.)) * .11 + .8 * noise(vec3(q.x * .006, q.yz * .05))), late = smoothstep(.55, .95, ring) * smoothstep(1., .96, ring);
      float pore = noise(vec3(q.x * .05, q.y * 1.3, q.z * 1.3));
      base *= mix(1.12, .5, late) * (.75 + .5 * pore);
      n = normalize(n + three(vec3(q.x * .03, q.yz * .7)) * .22);
      rough += .1 * pore;
    } else n = normalize(n + three(p * .06) * .07 * smoothstep(.06, .12, rough)); // lacquer never dries quite flat; a screen does
    c = lacquer(vP, n, v, base, rough, shade, lit);
  }
  gl_FragColor = vec4(c + base * vM.z, 1.);
}`;

export function matter(flame, { scale = 1, side = T.DoubleSide } = {}) {
  return new T.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side,
    uniforms: { ...flame.uniforms, uScale: { value: scale } },
  });
}
