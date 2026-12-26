/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A mask, put together: the raised iron and its lacquer, the red lining behind it, gold teeth, horsehair, and the pegs the cords tie to.
// The jaw is part of the same sheet of iron; it can drop a little, which the masks do when somebody comes near.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, box, join, pipe, V } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { LIGHT } from './light.js';
import { GILT, LACQUER } from './finish.js';
import { form } from './form.js';
import { Hair } from './hair.js';
import { NU } from './hammer.js';
import * as tempers from './tempers.js';

const VERTEX = /* glsl */ `
varying vec3 vP, vG, vL;
varying vec2 vUv;
uniform float uIn, uJaw;
uniform vec4 uMouth; // middle, half its width, how far it is open, how far the corners droop
void main() {
  vec3 p = position - normal * uIn;
  float lip = uMouth.x - uMouth.w * min(p.x * p.x / (uMouth.y * uMouth.y), 1.5), below = smoothstep(uMouth.z * .4, -uMouth.z * .4 - 1., p.y - lip);
  p.y -= uJaw * below;
  p.z -= uJaw * below * .35;
  vec4 w = modelMatrix * vec4(p, 1.);
  vP = w.xyz;
  vG = normalize(mat3(modelMatrix) * normal);
  vL = position;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const IRON = /* glsl */ `
${LIGHT}${LACQUER}${GILT}
varying vec3 vP, vG, vL;
varying vec2 vUv;
uniform sampler2D tShape, tDetail;
uniform mat3 normalMatrix;
uniform mat4 modelMatrix;
uniform vec3 uCoat, uUnder;
uniform float uGloss, uWorn, uIn, uRust;
uniform vec3 uLeaf;
void main() {
  vec2 q = vec2(abs(vUv.x) + .5 / ${NU.toFixed(1)}, vUv.y);
  vec4 more = texture2D(tDetail, q);
  float edge = clamp(more.x / max(fwidth(more.x), .02) + .5, 0., 1.);
  if (edge < .02) discard;
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec4 s = texture2D(tShape, q);
  vec3 o = normalize(vec3(vUv.x < 0. ? -s.x : s.x, s.yz)), v = normalize(cameraPosition - vP);
  vec3 n = normalize(mat3(modelMatrix) * o), flat_ = n;
  if (uIn > 0.) { // the inside, seen through the eyes and the mouth: red lacquer in the dark
    float l = max(dot(-n, normalize(uFlame - vP)), 0.);
    gl_FragColor = vec4(vec3(.16, .012, .006) * arrives(vP) * (.02 + l * .3) * s.a, edge);
    return;
  }
  // hammer marks under the lacquer, and lacquer that never dries quite flat
  vec3 a = vL * .16, b = vL * .7;
  n = normalize(n + (vec3(noise(a), noise(a + 31.), noise(a + 57.)) - .5) * .17 + (vec3(noise(b), noise(b + 31.), noise(b + 57.)) - .5) * .045);
  // four centuries of handling: the ridges are rubbed through to the brown underneath, dust and rust sit in the folds
  float cloud = fbm(vL * .09 + 5.), grain = fbm(vL * .9), pits = smoothstep(.70, .78, noise(vL * .9 + 9.) * .6 + noise(vL * 2.1) * .4) * smoothstep(.45, .65, fbm(vL * .05 + 2.));
  // bare iron, rusted on purpose: a fine even bloom, darker where hands have polished it, orange where it is still growing
  float bloom = noise(vL * 1.6 + 3.) * .5 + noise(vL * 3.7) * .32 + noise(vL * 8.) * .18, patch_ = fbm(vL * .05 + 11.);
  n = normalize(n + uRust * (vec3(noise(vL * 2.1), noise(vL * 2.1 + 31.), noise(vL * 2.1 + 57.)) - .5) * .34 + uRust * (vec3(noise(vL * 5.), noise(vL * 5. + 31.), noise(vL * 5. + 57.)) - .5) * .3);
  float rub = smoothstep(.55, 1.5, more.y * .85 + (grain - .45) * 2.2 + (cloud - .45) * 2.2 + smoothstep(3., .4, more.x) * .5) * uWorn;
  float dust = smoothstep(.62, .2, s.a) * (.35 + .65 * grain);
  vec3 base = mix(uCoat, uUnder, clamp(rub + pits * .8 * uWorn, 0., 1.));
  vec3 iron = mix(uCoat * .55, uCoat * 1.25, smoothstep(.25, .7, bloom)) * mix(vec3(.72, .66, .7), vec3(1.15, 1.1, .95), smoothstep(.35, .62, patch_));
  iron = mix(iron, uUnder, smoothstep(.62, .8, bloom * .6 + patch_ * .62) * .7);
  base = mix(base, mix(iron, uCoat * .3, clamp(rub, 0., 1.) * .6), uRust);
  base = mix(base, mix(vec3(.045, .026, .016), uUnder * .7, uRust), dust * .55);
  float rough = mix(mix(uGloss, uGloss + .16, smoothstep(.35, .7, cloud)), .55, clamp(rub * .8 + dust * .6 + pits, 0., 1.));
  rough = mix(rough, .66 - .24 * clamp(rub, 0., 1.), uRust);
  float lit = seen(vP, flat_);
  vec3 c = lacquer(vP, n, v, base, rough + .04 * grain, s.a, lit) * mix(1., mix(.45, 1., bloom), uRust);
  float leaf = more.w * smoothstep(.72, .5, fbm(vL * .35 + 3.) + .25 * rub);
  if (leaf > 0.) c = mix(c, gilt(vP, vL, n, v, uLeaf, lit) * mix(.3, 1., s.a), leaf);
  gl_FragColor = vec4(c, edge);
}`;

const GOLD = /* glsl */ `
${LIGHT}${GILT}
varying vec3 vP, vG, vL;
uniform vec3 uLeaf;
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 n = normalize(vG);
  gl_FragColor = vec4(gilt(vP, vL, n, normalize(cameraPosition - vP), uLeaf, seen(vP, n)), 1.);
}`;

const COATS = {
  black: { coat: [0.0075, 0.0058, 0.005], under: [0.05, 0.023, 0.014], gloss: 0.21, worn: 0.75 },
  rust: { coat: [0.125, 0.034, 0.0145], under: [0.27, 0.085, 0.026], gloss: 0.6, worn: 1, rust: 1 },
  red: { coat: [0.115, 0.0125, 0.007], under: [0.012, 0.007, 0.005], gloss: 0.21, worn: 1 },
  orange: { coat: [0.42, 0.085, 0.012], under: [0.02, 0.01, 0.006], gloss: 0.24, worn: 0.6 },
};
const GOLD_LEAF = new T.Vector3(1, 0.68, 0.27);
const HAIR = { white: [0.36, 0.31, 0.25], black: [0.02, 0.015, 0.012], brown: [0.12, 0.05, 0.02] };
const TEETH = 12;
const CLOSE = 1.15; // from so many dots to a mm on, somebody sees the corners of the plain net

// one row of teeth along the lips, up or down. `gaps` are the ones that have gone
function teeth({ y, half, gape, droop }, face, up, gaps) {
  const list = [],
    step = (half * 1.86) / TEETH;
  for (let i = 0; i < TEETH; i++) {
    if (gaps.includes(up ? i : i + TEETH)) continue;
    const x = (i - (TEETH - 1) / 2) * step,
      k = Math.abs(i - (TEETH - 1) / 2),
      fang = k > 3 && k < 4;
    const line = y - droop * (x / half) ** 2,
      high = fang ? 14.5 : 10.5 - k * 0.35,
      z = face(x) - 4.5;
    const g = box(step * 1.03, high, 5.5, 1.7, 4),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      // each tooth is narrower at the root and bulges a little
      const t = p.getY(j) / high + 0.5,
        root = up ? t : 1 - t;
      p.setX(j, p.getX(j) * (1 - 0.12 * root - (fang ? 0.55 * (1 - root) ** 2 : 0)));
      p.setZ(j, p.getZ(j) + 1.1 * Math.sin(Math.PI * t));
    }
    g.computeVertexNormals();
    const open = gape * (1 - 0.35 * (x / half) ** 2) - 4.6;
    list.push(at(g, x, line + (up ? 1 : -1) * (high / 2 - (fang ? 2.4 : 0.6) + open), z, 0, x * 0.011, 0));
  }
  return list;
}

// horsehair, set in little bundles through holes in the iron. Each style: where a strand starts, its middle and its end
const STYLES = {
  // swept out from under the nose
  lip: {
    many: 900,
    strand(find, any, i, { y = -67 }) {
      const s = i % 2 ? 1 : -1,
        bunch = Math.floor(any() * 9),
        p = find((8 + bunch * 2.9 + any() * 1.5) * s, y - bunch * 0.2 - any() * 1.6);
      const long = (10 + 25 * any()) * (0.8 + bunch * 0.05),
        down = 0.12 + any() ** 2 * 0.5;
      return [
        p.at,
        V(s * long * 0.42, -long * 0.1 + any() * 3, 9 + any() * 5),
        V(s * long * (1 - down * 0.35), -long * down, 4 + any() * 8 - bunch * 1.4),
      ];
    },
  },
  // a tuft on the chin
  chin: {
    many: 300,
    strand(find, any, i, { y = -128, reach = 39 }) {
      const x = (any() - 0.5) * 17,
        long = reach * (0.23 + 0.77 * any() ** 0.7),
        p = find(x, y - any() * 5);
      return [
        p.at,
        V(x * 0.3, -long * 0.35, 9 + any() * 4),
        V(-x * (0.1 + any() * 0.7) * (long / reach) + (any() - 0.5) * 5, -long, 3 + any() * 6),
      ];
    },
  },
  // two white tufts high on the forehead, where eyebrows go when they are surprised
  brow: {
    many: 520,
    strand(find, any, i, { y = 47 }) {
      const s = i % 2 ? 1 : -1,
        a = any() * 6.283,
        r = Math.sqrt(any()) * 7,
        p = find((40 + Math.cos(a) * r) * s, y + Math.sin(a) * r * 0.7),
        long = 9 + any() * 9;
      return [
        p.at,
        V(Math.cos(a) * 4 * s, 2 + Math.sin(a) * 3, long * 0.7),
        V((Math.cos(a) * 11 + 3) * s, -3 - any() * 8, long),
      ];
    },
  },
};

const iron = (uniforms, inside) =>
  new T.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: IRON,
    side: T.DoubleSide,
    alphaToCoverage: true,
    uniforms: { ...uniforms, uIn: { value: inside } },
  });
const gold = (flame, leaf) =>
  new T.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: GOLD,
    uniforms: {
      ...flame.uniforms,
      uLeaf: { value: leaf },
      uIn: { value: 0 },
      uJaw: { value: 0 },
      uMouth: { value: new T.Vector4(0, 1, 1, 0) },
    },
  });

// mask(flame, one of tempers.js by name, how it is finished) -> { group, open(mm), find }
//   hair: { lip, chin, brow } each { dye: 'white', y, reach }; gaps: teeth that have gone, 0 to 11 on top and 12 to 23 below; pegs: false for none
export async function mask(
  flame,
  temper,
  { coat = 'black', hair = {}, gaps = [], pegs = true, seed = 3 } = {},
) {
  const group = new T.Group(),
    jaw = new T.Group(),
    { front, plain, inside, shape, detail, find } = await form(temper),
    k = COATS[coat],
    any = rng(seed);
  const { mouth, plan } = tempers[temper],
    m = mouth ?? { y: -300, half: 1, gape: 1, droop: 0 },
    uJaw = { value: 0 };
  const uniforms = {
    ...flame.uniforms,
    tShape: { value: shape },
    tDetail: { value: detail },
    uCoat: { value: new T.Vector3(...k.coat) },
    uUnder: { value: new T.Vector3(...k.under) },
    uGloss: { value: k.gloss },
    uWorn: { value: k.worn },
    uRust: { value: k.rust ?? 0 },
    uLeaf: { value: GOLD_LEAF },
    uMouth: { value: new T.Vector4(m.y, m.half, m.gape, m.droop) },
    uJaw,
  };
  const face = new T.Mesh(front, iron(uniforms, 0));
  // all that is hammered into it is in the two maps, so the net under them may be coarse, except close by
  face.fit = (eye, dots, dark) => {
    const e = face.matrixWorld.elements,
      far = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z);
    face.geometry = dark || dots(far) < CLOSE ? plain : front;
  };
  group.add(face, new T.Mesh(inside, iron(uniforms, 2.6)), jaw);
  if (mouth && gaps !== true) {
    const line = (x) => 4 - (x / m.half) ** 2 * 13,
      leaf = gold(flame, GOLD_LEAF);
    for (const [into, up] of [
      [group, true],
      [jaw, false],
    ]) {
      const g = join(teeth(m, line, up, gaps)),
        p = g.attributes.position;
      for (let i = 0; plan.warp && i < p.count; i++) {
        const [dx, dy] = plan.warp(p.getX(i), p.getY(i));
        p.setXY(i, p.getX(i) + dx, p.getY(i) + dy);
      }
      into.add(new T.Mesh(g, leaf));
    }
  }
  if (pegs) {
    // an L-shaped peg on each cheek: the helmet cord is wound round it
    const made = [-1, 1].map((s) => {
      const p = find(62 * s, -112),
        out = (by, x, y) =>
          p.at
            .clone()
            .addScaledVector(p.out, by)
            .add(V(x * s, y, 0));
      return pipe([p.at, out(9, 0, 0), out(11, 1.5, -2), out(11, 2.5, -11)], 1.7, 10, 24);
    });
    group.add(new T.Mesh(whole(made), gold(flame, new T.Vector3(0.2, 0.12, 0.08))));
  }
  for (const [name, o] of Object.entries(hair)) {
    const h = new Hair(flame),
      { many, strand } = STYLES[name];
    for (let i = 0; i < many; i++) {
      const [root, mid, end] = strand(find, any, i, o);
      h.add(root, mid.add(root), end.add(root), { dye: HAIR[o.dye ?? 'white'], seed: any() });
    }
    (name === 'chin' ? jaw : group).add(h.mesh());
  }
  return {
    group,
    find,
    // drop the jaw by so many mm
    open(by) {
      uJaw.value = by;
      jaw.position.set(0, -by, -by * 0.35);
    },
  };
}
