/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera hangs over the desk and leans back a little. Every part of the level has its own frame.
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { U } from './pen.js';
import { root, canvas, band, smooth, TILT } from './page.js';
import { look, cam, Z, N, tall } from './stage.js';
const { sin, cos, max, min, PI } = Math;

/* the camera hangs over the desk and leans back a little */
export let W = 0,
  H = 0,
  vw = 20,
  dist = 40;
export const frames = Z.map((z) => ({ x: z.cx, y: z.cy, w: 1 })),
  eye = { x: 0, y: 0, w: 20 },
  inkRT = new T.WebGLRenderTarget(4, 4, {
    type: T.HalfFloatType,
    depthBuffer: false,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
    samples: 0,
  });
U.uInk.value = inkRT.texture;
export const fit = () => {
  const w = band ? canvas.clientWidth : root.clientWidth || innerWidth,
    h = band ? canvas.clientHeight : canvas.clientHeight || innerHeight;
  if (!w || !h) return;
  W = w;
  H = h;
  look.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (W * H))));
  inkRT.setSize(look.W, look.H);
  inkRT.texture.generateMipmaps = true;
  const a = W / H;
  cam.aspect = a;
  for (const [i, z] of Z.entries()) {
    const e = band ? 1 : 1.04;
    frames[i].w = max(z.bw, z.bh * a) * e;
    // Leave space for the studio's strip at the bottom on a short phone.
    if (!band && !tall && i === 2) frames[i].y = z.cy - max(0, min(1.45, (43 * frames[i].w) / W - 1.43));
  }
  if (band) {
    frames[0].w = clamp(8.3 * a, 15, 46);
    frames[0].y = Z[0].top - 1.35;
  }
  cam.updateProjectionMatrix();
};
export const aim = () => {
  vw = eye.w;
  const ft = Math.tan((cam.fov * PI) / 360);
  dist = vw / cam.aspect / 2 / ft;
  cam.position.set(eye.x, eye.y - sin(TILT) * dist, cos(TILT) * dist);
  cam.up.set(0, 1, 0);
  cam.lookAt(eye.x, eye.y, 0);
  cam.near = dist * 0.35;
  cam.far = dist * 2.2;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  U.uVP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  U.uCm.value = vw / look.W;
  U.uRes.value.set(look.W, look.H);
  look.lens.focus = dist - 0.4;
};
export const frameAt = (f) => {
  if (band) return frames[0];
  const i = clamp(Math.floor(f), 0, N - 1),
    a = frames[i],
    b = frames[min(N - 1, i + 1)],
    k = smooth(clamp((f - i - 0.18) / 0.64));
  return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k) * (1 + 0.1 * sin(k * PI)) };
};
