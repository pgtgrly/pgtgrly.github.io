/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stage: the graphics card’s side of the room, and the shadows the sun throws in it.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { TAU } from './kit/shape.js';
import { furnish } from './set/room.js';
import { face } from './face.js';
import { bounce, HW, HT, ZB, SUN } from './light.js';
import { U, skin, speckle, BEHIND } from './skin.js';
import { trails } from './trail.js';
import { still, pin, V } from './page.js';
import { setWord } from './things.js';
import { tiles } from './speller.js';

export const canvas = document.querySelector('.stage'),
  $ = (s) => document.querySelector(s),
  acts = [...document.querySelectorAll('.act')],
  leaves = acts.map((a) => a.querySelector('.leaf')),
  LAST = acts.length - 1;
export const look = new Look(canvas, { still: still || pin != null }),
  tr = trails(look),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(40, 1, 0.05, 40),
  sunCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 14);
export const gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  ),
  phone = Math.min(innerWidth, innerHeight) < 560;
look.samples = soft ? 0 : 4;
state.quality = pin != null || still ? 1 : soft ? 0.42 : 1;
Object.assign(look.lens, {
  exposure: 1.85,
  blur: 0.045,
  grain: 0.012,
  warm: 0.2,
  vignette: 0.75,
  glow: 0.8,
  sat: 1.06,
  ao: [0.42, 1.15, 12],
  low: [0.97, 0.99, 1.03],
  high: [1.02, 1, 0.97],
});
/* build */
export let tall = null,
  B,
  meshes = [],
  mis = {},
  real = {};
const sunT = new T.WebGLRenderTarget(phone ? 1024 : 2048, phone ? 1024 : 2048, {
  depthBuffer: true,
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter,
});
sunT.depthTexture = new T.DepthTexture(sunT.width, sunT.height, T.UnsignedIntType);
sunT.depthTexture.compareFunction = 515;
sunT.depthTexture.minFilter = sunT.depthTexture.magFilter = T.LinearFilter;
U.uSunT.value = sunT.depthTexture;
U.uNz.value = speckle();
U.uFaceT.value = face(phone ? 112 : 160);
export const behind = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { ...U, uAsp: { value: 1.6 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}',
    fragmentShader: BEHIND,
    depthWrite: false,
    depthTest: false,
  }),
);
// whoever is in the room as well: the room is built again when a phone is turned, and they are not
export const guests = [];
// the letter tiles, by turns
const GOLD = [0.8, 0.46, 0.07],
  IVORY = [0.88, 0.84, 0.74],
  tint = (name) => (/^tile\d*[13579]$/.test(name) ? IVORY : /^tile/.test(name) ? GOLD : undefined);
export function build() {
  tall = innerWidth / innerHeight < 0.9;
  for (const m of meshes) {
    scene.remove(m);
    m.geometry.dispose();
    m.material.dispose();
    m.lit.dark.dispose();
  }
  meshes = [];
  mis = {};
  real = {};
  for (const k of ['uField', 'uLetters', 'uR', 'uG', 'uB']) U[k].value?.dispose();
  B = furnish(tall);
  const P = B.plan;
  scene.add(behind);
  const add = (name, g, mat, own) => {
    const m = new T.Mesh(g, skin(mat, { mis: (mis[name] ||= new T.Matrix4()), tint: tint(name), own }));
    m.lit = m.material;
    m.frustumCulled = false;
    m.name = name;
    m.casts = mat !== 'out' && mat !== 'tea';
    scene.add(m);
    meshes.push(m);
    (real[name] ||= []).push(m);
    return m;
  };
  for (const [name, t] of Object.entries(B.things))
    for (const mat in t) if (mat !== 'solo') add(name, t[mat], mat, 1);
  {
    const n = B.leaves.length,
      g = B.leaf,
      a = new Float32Array(n * 4),
      im = new T.InstancedMesh(g, skin('leaf'), n),
      M = new T.Matrix4(),
      X = V(),
      Y = V(),
      Z = V();
    B.leaves.forEach((l, i) => {
      Z.copy(l.d).normalize();
      X.crossVectors(l.up, Z).normalize();
      Y.crossVectors(Z, X);
      M.makeBasis(X.multiplyScalar(l.s), Y.multiplyScalar(l.s), Z.clone().multiplyScalar(l.s)).setPosition(
        l.p,
      );
      im.setMatrixAt(i, M);
      a.set([l.birth, l.seed, l.s, 0], i * 4);
    });
    g.setAttribute('aLeaf', new T.InstancedBufferAttribute(a, 4));
    im.lit = im.material;
    im.frustumCulled = false;
    im.casts = true;
    im.name = 'leaves';
    scene.add(im);
    meshes.push(im);
  }
  U.uField.value = B.field;
  U.uLetters.value = B.letters;
  U.uMany.value = Math.max(1, tiles.length);
  [U.uR.value, U.uG.value, U.uB.value] = bounce(B.boxes, 112);
  U.uRug.value.set(...P.rug);
  U.uPic.value.set(...P.picture);
  U.uYaw.value = P.chair[2];
  const [tx, tz] = P.table,
    [cx, cz, yaw] = P.chair,
    at = (x, z) =>
      V(cx + Math.cos(yaw) * x + Math.sin(yaw) * z, cz - Math.sin(yaw) * x + Math.cos(yaw) * z, 0.035);
  [0, 1, 2].forEach((i) => {
    const a = (i / 3) * TAU + 0.5;
    U.uObs.value[i].set(tx + Math.cos(a) * 0.37, tz + Math.sin(a) * 0.37, 0.045);
  });
  U.uObs.value[3].copy(at(-0.34, 0.34));
  U.uObs.value[4].copy(at(0.34, 0.34));
  U.uObs.value[5].set(P.pot[0], P.pot[1], 0.13);
  setWord();
  state.dirty = true;
}
/* the shadows, drawn from the sun; only again when something that casts one has changed */

export function shade() {
  state.dirty = false;
  const c = V(0, 1.3, 0.3),
    d = V(...SUN);
  sunCam.position.copy(c).addScaledVector(d, -6);
  sunCam.lookAt(c);
  sunCam.updateMatrixWorld();
  const inv = sunCam.matrixWorldInverse,
    lo = V(9, 9, 9),
    hi = V(-9, -9, -9),
    p = V();
  for (const x of [-HW - 0.2, HW])
    for (const y of [0, HT])
      for (const z of [ZB, 1.9]) {
        p.set(x, y, z).applyMatrix4(inv);
        lo.min(p);
        hi.max(p);
      }
  sunCam.left = lo.x;
  sunCam.right = hi.x;
  sunCam.bottom = lo.y;
  sunCam.top = hi.y;
  sunCam.updateProjectionMatrix();
  U.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, inv);
  const all = [...meshes, ...guests],
    was = all.map((m) => m.visible);
  for (const m of all) {
    m.material = m.lit.dark;
    if (!m.casts) m.visible = false;
  }
  behind.visible = false;
  look.r.setRenderTarget(sunT);
  look.r.clear();
  look.r.render(scene, sunCam);
  look.r.setRenderTarget(null);
  all.forEach((m, i) => {
    m.material = m.lit;
    m.visible = was[i];
  });
  behind.visible = true;
}
