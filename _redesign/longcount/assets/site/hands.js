/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap the stone to brighten a little of the old paint and startle the animals.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { noises } from './sound.js';
import { V, signal } from './page.js';
import { canvas, $, cam, cx, wipe } from './stage.js';
import { tall } from './built.js';
import { tick } from './scene.js';
export const noise = noises($('[data-sound]')),
  ray = new T.Raycaster(),
  P2 = new T.Vector2(),
  flat = new T.Plane(),
  hitP = V();
const point = (x, y, z) => {
  P2.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2);
  ray.setFromCamera(P2, cam);
  flat.setComponents(0, 0, 1, -z);
  return ray.ray.intersectPlane(flat, hitP);
};
export function wipeAt(x, y) {
  const p = point(x, y, 1.05);
  if (!p) return;
  const px = ((p.x + 6) / 12) * 384,
    py = 208 - (p.y / 6.5) * 208,
    r = tall ? 15 : 13,
    g = cx.createRadialGradient(px, py, 1, px, py, r);
  g.addColorStop(0, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = g;
  cx.beginPath();
  cx.arc(px, py, r, 0, 7);
  cx.fill();
  wipe.needsUpdate = true;
}

canvas.addEventListener(
  'click',
  (e) => {
    wipeAt(e.clientX, e.clientY);
    const p = point(e.clientX, e.clientY, 1.05);
    state.touch3 = p?.clone();
    state.touched = state.time;
    if (!state.live) tick(0.001);
  },
  { signal },
);
