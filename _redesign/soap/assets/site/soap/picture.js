/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture: the light through the films, the mirror in the water, then the room through the lens.
import * as T from '../kit/three.min.js';
import {
  back,
  H0,
  r,
  u,
  views,
  SPOT,
  foam,
  lens,
  drops,
  suds,
  front,
  cam,
  blank,
  V0,
  soft,
  still,
  pinned,
  tall,
  gl,
} from './stage.js';
import { it } from './state.js';
import { TUB, POOL } from './house.js';
import { SUN } from './morning.js';
import { A, fwd } from './blow.js';
import { clamp, mix, smooth } from '../kit/shape.js';

// the garden, once, as a picture the bubbles can carry
function grow() {
  const t = new T.WebGLRenderTarget(512, 512, {
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
    }),
    c = new T.PerspectiveCamera(110, 1, 20, 60000);
  c.position.set(10600, 1500, 300);
  c.rotation.set(0, -Math.PI / 2, 0, 'YXZ');
  c.updateMatrixWorld();
  const on = back.children.map((o) => o.visible);
  back.children.forEach((o) => (o.visible = o === H0.G));
  r.setRenderTarget(t);
  r.clear();
  r.render(back, c);
  r.setRenderTarget(null);
  back.children.forEach((o, i) => (o.visible = on[i]));
  u.uGarden.value = t.texture;
  views[5].done = 0;
}
const mc = new T.PerspectiveCamera();
const flip = new T.Matrix4();
const lc = new T.OrthographicCamera(-1, 1, 1, -1, 100, 12000);
mc.matrixAutoUpdate = mc.matrixWorldAutoUpdate = false;
it.envAt = -1;
const LEVEL = [TUB.water, null, TUB.water, 0, 0, POOL.water];
const EXT = [1500, 330, 700, 420, 760, 900];
function shine(at) {
  const s = SPOT[at],
    e = EXT[at];
  u.uFocus.value.set(...s);
  lc.left = lc.bottom = -e;
  lc.right = lc.top = e;
  lc.position.set(s[0] + SUN[0] * 6000, s[1] + SUN[1] * 6000, s[2] + SUN[2] * 6000);
  lc.lookAt(...s);
  lc.updateProjectionMatrix();
  lc.updateMatrixWorld();
  u.uLV.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse);
  u.uCast.value = 1;
  foam.look
    .copy(lc.position)
    .sub(A.set(...s))
    .normalize();
  foam.draw();
  foam.m.uniforms.uPx.value = (2 * e) / lens.L.width / 6000;
  const was = [drops.mesh.visible, suds.mesh.visible];
  drops.mesh.visible = suds.mesh.visible = false;
  r.setRenderTarget(lens.L);
  r.clear();
  r.render(front, lc);
  [drops.mesh.visible, suds.mesh.visible] = was;
  u.uCast.value = 0;
  u.uLight.value = lens.L.texture;
}
function mirror(y) {
  flip.set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
  mc.matrixWorld.multiplyMatrices(flip, cam.matrixWorld);
  mc.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse, flip);
  mc.projectionMatrix.copy(cam.projectionMatrix);
  mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  u.uMirror.value = null;
  r.setRenderTarget(lens.M);
  r.clear();
  foam.m.uniforms.uPx.value = suds.m.uniforms.uPx.value =
    (2 * Math.tan((cam.fov * Math.PI) / 360)) / lens.M.height;
  r.render(front, mc);
  u.uMirror.value = lens.M.texture;
  u.uMVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  u.uMirOn.value = 1;
  u.uMirY.value = y;
}
it.lastU = -1;
it.rest = 0;
export function draw() {
  if (!it.W) return;
  const at = clamp(Math.round(it.shown), 0, 5);
  if (it.shown > 3.4 && u.uGarden.value === blank) grow();
  H0.G.visible = it.shown > 3.2;
  u.uGard.value = u.uOpen.value;
  V0.take(views[at], at === 5 ? u.uOpen.value : 0);
  if (it.shown < 1.5) V0.take(views[0], 0);
  if (Math.abs(it.shown - 5) < 0.8) V0.take(views[5], u.uOpen.value);
  if (it.envAt !== at) {
    it.envAt = at;
    for (const k of ['uEnv', 'uEnvP', 'uEnvS']) foam.m.uniforms[k].value = views[at][k].value;
  }
  it.rest = Math.abs(it.shown - it.lastU) < 1e-4 ? it.rest + 1 : 0;
  it.lastU = it.shown;
  const calm = soft && !still && !pinned && it.rest > 2,
    fresh = !calm || it.n % 4 === 0;
  foam.list.forEach((b) => {
    if (b.hide) {
      b.rr = b.r;
      b.r = 0;
    }
  });
  if (fresh) {
    if (EXT[at]) shine(at);
    else u.uFocus.value.set(0, -1e6, 0);
  }
  foam.look.copy(fwd).negate();
  suds.look.copy(foam.look);
  foam.draw();
  if (suds.mesh.visible) suds.draw();
  const y = LEVEL[at];
  if (y !== null) {
    if (fresh) mirror(y);
  } else u.uMirOn.value = 0;
  const px = (2 * Math.tan((cam.fov * Math.PI) / 360)) / lens.h;
  foam.m.uniforms.uPx.value = suds.m.uniforms.uPx.value = px;
  lens.render(back, front, cam, {
    focus: it.focus,
    blur: (tall() ? 0.012 : 0.014) * mix(1, 0.3, smooth(4.5, 5.2, it.shown)),
    fresh,
  });
  foam.list.forEach((b) => {
    if (b.hide) b.r = b.rr;
  });
  it.n++;
  if (still || pinned || soft) gl.finish();
}
