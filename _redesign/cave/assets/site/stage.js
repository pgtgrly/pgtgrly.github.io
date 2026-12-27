/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every page of the cave needs to be seen: the rock, the lamp, the camera, and the way from paint to picture.
import * as T from './kit/three.min.js';
import { calm, canvas, pinned, root, still } from './page.js';
import { skin, stoneReady } from './stone/bake.js';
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
export const fine = small ? 0.8 : 1;
export const best = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
const PER = 1.7; // metres until the stone comes round again
const CELLS = small ? 40 : 54; // hollows in so many metres: larger ones on a phone
const cam = new T.PerspectiveCamera(36, 1, 0.05, 30);
const { high, lean } = skin(gl, small ? 1024 : 1536, CELLS);
await stoneReady();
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
const screen = film(gl);
const wall = surface(u, screen.paint.texture);
export const front = new T.Group(); // what stands before the wall, laid out anew for each size of window
export const paints = new T.Scene(); // what is painted on it
const scene = new T.Scene().add(wall, front, lamp);
export async function prepare() {
  if (!gl.getContext().getExtension('KHR_parallel_shader_compile')) return;
  gl.setRenderTarget(screen.paint);
  const paint = gl.compileAsync(paints, cam);
  gl.setRenderTarget(screen.main);
  const rock = gl.compileAsync(scene, cam);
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
  const px = Math.min(4096, Math.round(w / 0.006));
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
  const [w, h] = [L.W * sharp, L.H * sharp].map(Math.round);
  gl.setPixelRatio(1);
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
let on = true;
// goes on until the page is hidden, or for as long as the graphics card is there
export function keep(frame) {
  let then = performance.now();
  const next = (t) => {
    if (document.hidden || !on) return;
    requestAnimationFrame(next);
    frame(Math.min(0.05, Math.max(0.001, (t - then) / 1000)), t - then);
    then = t;
  };
  document.addEventListener('visibilitychange', () => {
    then = performance.now();
    if (!document.hidden) requestAnimationFrame(next);
  });
  requestAnimationFrame(next);
}
canvas.addEventListener('webglcontextlost', () => {
  on = false;
  root.classList.remove('lit'); // the plain page is still there
});
