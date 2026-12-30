/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every page of the cave needs to be seen: the rock, the lamp, the camera, and the way from paint to picture.
import { compileScene, early } from './linking.js';
import { caughtUp } from './surface.js';
import * as T from './kit/three.min.js';
import { calm, canvas, pinned, root, still } from './page.js';
import { skin } from './stone/bake.js';
import { shapes } from './stone/wall.js';
import { surface } from './stone/surface.js';
import { film } from './film.js';
import { hold, lamp, light } from './lamp.js';

const gl = new T.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: still || pinned !== null,
  powerPreference: 'high-performance',
});
gl.outputColorSpace = T.LinearSRGBColorSpace;
gl.autoClear = false;
export const small = Math.min(innerWidth, innerHeight) < 600;
const context = gl.getContext(),
  detail = context.getExtension('WEBGL_debug_renderer_info');
const cpu = /llvmpipe|swiftshader|software|basic render/i.test(
  context.getParameter(detail ? detail.UNMASKED_RENDERER_WEBGL : context.RENDERER),
);
const soft = cpu && !still && pinned === null;
export const rested = () => (cpu ? new Promise((go) => setTimeout(go)) : caughtUp(context));
export const fine = small ? 0.72 : 0.94;
export const best = Math.min(devicePixelRatio || 1, soft ? 0.83 : small ? 2 : 1.5);
const PER = 1.7; // metres until the stone comes round again
const CELLS = small ? 40 : 54; // hollows in so many metres: larger ones on a phone
const cam = new T.PerspectiveCamera(36, 1, 0.05, 30);
const { high, lean } = skin(gl, soft ? 640 : small ? 960 : 1280, CELLS);
const v3 = (...a) => ({ value: new T.Vector3(...a) });
const v4 = () => ({ value: new T.Vector4() });
const none = new T.DataTexture(new Uint8Array(4), 1, 1);
none.needsUpdate = true;
export const u = {
  skin: { value: high },
  lean: { value: lean },
  big: { value: null },
  stain: { value: null },
  bigBox: v4(),
  per: { value: PER },
  lamp: { value: light },
  fire: v3(),
  eye: { value: cam.position },
  far: v3(0.006, 0.0072, 0.0105),
  glow: v4(),
  hands: { value: none },
  handsBox: v4(),
  day: v4(),
};
const screen = film(gl, cpu);
const wall = surface(u, screen.paint.texture);
export const front = new T.Group(); // what stands before the wall, laid out anew for each size of window
export const paints = new T.Scene(); // what is painted on it
const scene = new T.Scene().add(wall, front, lamp);
export async function prepare() {
  if (!early(gl.getContext())) return;
  gl.setRenderTarget(screen.paint);
  const paint = compileScene(gl, paints, cam);
  gl.setRenderTarget(screen.main);
  const rock = compileScene(gl, scene, cam);
  gl.setRenderTarget(null);
  await Promise.all([paint, rock, ...screen.warming]);
}
export const also = (...m) => scene.add(...m);

let L = null;
// a wall for one size of window. plan: { W, H, tall, box, roof, ground, mouth }. on: { bulges, soot, calm }, see stone/wall.js
export function lay(plan, on) {
  L = plan;
  u.bigBox.value.set(...L.box);
  const [, , w, h] = L.box;
  const px = Math.min(
    soft ? 1536 : small ? 2560 : 3584,
    Math.round(w / (soft ? 0.009 : 0.006)),
    Math.round(Math.sqrt(((soft ? 820000 : small ? 2000000 : 3200000) * w) / h)),
  );
  const land = shapes(gl, { ...L, ...on }, [px, Math.round((px * h) / w)]);
  u.big.value = land.big.texture;
  u.stain.value = land.stain.texture;
  wall.geometry.dispose();
  wall.geometry = new T.PlaneGeometry(w, h, Math.round(w * 34), Math.round(h * 34)).translate(
    L.box[0] + w / 2,
    L.box[1] + h / 2,
    0,
  );
  resize();
  return land;
}
export function resize(sharp = best) {
  const cap = soft ? 510000 : small ? 1450000 : 2300000;
  const d = Math.min(
    sharp,
    Math.sqrt(cap / (L.W * L.H)),
    gl.capabilities.maxTextureSize / Math.max(L.W, L.H),
  );
  const [w, h] = [L.W * d, L.H * d].map((x) => Math.max(1, Math.round(x)));
  gl.setSize(w, h, false);
  screen.size(w, h);
  wall.material.uniforms.size.value.set(w, h);
  cam.fov = L.tall ? 50 : 36;
  cam.aspect = L.W / L.H;
  cam.updateProjectionMatrix();
}
// how far away the eye is when a metre is s pixels
export const away = (s) => L.H / 2 / s / Math.tan((cam.fov * Math.PI) / 360);
// e: where the eye is. at: where the lamp is. strength: how well it burns, 0 to 1
export function draw(e, at, strength, time) {
  cam.position.set(e.x, e.y, e.far);
  cam.lookAt(e.x, e.y, 0);
  cam.updateMatrixWorld();
  hold(at.x, at.y, at.z, calm ? 1 : time, strength, cam);
  const f = (L.tall ? 0.7 : 0.64) * strength * (1 + 0.025 * Math.sin(time * 13));
  u.fire.value.set(1, 0.6, 0.31).multiplyScalar(f);
  gl.setRenderTarget(screen.paint);
  gl.setClearColor(0, 0);
  gl.clear();
  gl.render(paints, cam);
  gl.setRenderTarget(screen.main);
  gl.setClearColor(0, 1);
  gl.clear();
  gl.render(scene, cam);
  screen.show(time);
}
let on = true,
  pending = 0,
  awake = 0,
  schedule = () => {};
export function wake(ms = 1200) {
  awake = Math.max(awake, performance.now() + ms);
  schedule();
}
// A hidden document, a stationary reduced-motion picture and a header
// that has scrolled off the screen all let go of the animation clock.
export function keep(frame, visible = () => true) {
  let then = 0;
  schedule = () => {
    if (!pending && !document.hidden && on && visible()) pending = requestAnimationFrame(next);
  };
  function next(t) {
    pending = 0;
    if (document.hidden || !on || !visible()) {
      then = 0;
      return;
    }
    const gap = then ? t - then : 16;
    frame(Math.min(0.067, Math.max(0.001, gap / 1000)), gap);
    then = t;
    if (!calm || performance.now() < awake) schedule();
    else then = 0;
  }
  document.addEventListener('visibilitychange', () => {
    then = 0;
    if (document.hidden) {
      cancelAnimationFrame(pending);
      pending = 0;
    } else wake();
  });
  for (const name of ['scroll', 'resize', 'focusin', 'focusout', 'click'])
    addEventListener(name, () => wake(name === 'click' ? 1700 : 800), { passive: true });
  wake();
}

// Rebuilding for a new viewport replaces wall targets, columns and
// paintings. Keep the herd's pose atlases and the common sheet geometry.
export function clear(land) {
  if (!land) return;
  land.big.dispose();
  land.stain.dispose();
  const discard = new Set();
  for (const group of [paints, front]) {
    group.traverse((node) => {
      if (!node.material) return;
      discard.add(node.material);
      if (group === front || node.material.uniforms?.relief) discard.add(node.geometry);
      for (const k of ['map', 'relief']) {
        const sheet = node.material.uniforms?.[k]?.value;
        if (sheet?.isTexture) discard.add(sheet);
      }
    });
    group.clear();
  }
  for (const resource of discard) resource.dispose();
}
canvas.addEventListener('webglcontextlost', () => {
  on = false;
  cancelAnimationFrame(pending);
  root.classList.remove('lit'); // the plain page is still there
});
