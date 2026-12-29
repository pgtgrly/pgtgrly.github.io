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
export const tape = { gap: 3, drop: 20, centre: false },
  frames = Z.map((z) => ({ x: z.cx, y: z.cy, w: 1 })),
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
    if (!band && tall && i === 0) {
      // Leave the two rows of tape above the rooftops. Fit the whole
      // jump and the eraser in the part of the page below them.
      const visible = min(H, innerHeight || H);
      const tapeHeight = min(104, visible * 0.3);
      frames[i].w = max(z.bw, (z.bh * W) / (visible - tapeHeight)) * e;
      frames[i].y = z.cy + ((tapeHeight + visible - H) * frames[i].w) / (2 * W);
      continue;
    }
    // The desk is 100lvh. Fit the playable card and its tape in the
    // visible window even while the browser's address bar is out.
    const studio = !band && i === 2;
    const height = studio ? min(H, innerHeight || H) : H;
    // In a short portrait the menu would otherwise retreat over the
    // game. The desk already leaves about a tenth of its height above
    // the title. Allow for the rest of the row, and the tape below.
    const top = studio && tall ? max(0, 55 - height * 0.1) : 0;
    const extra = studio ? max(0, 460 - (tall ? height : W)) * 0.08 : 0;
    const room = studio && tall ? max(height * 0.8, height - top - 3 * extra) : height;
    frames[i].w = max(z.bw, (z.bh * W) / room) * e;
    if (studio) {
      const cm = frames[i].w / W;
      const lift = tall ? (extra - top * 0.5) * cm : clamp(43 * cm - 1.43, 0, 1.45);
      frames[i].y = z.cy - (H - height) * 0.5 * cm - lift;
      tape.drop = 20 + extra;
      tape.gap = tall || W < 460 ? 3 : 5.5;
      tape.centre = W < 780 || height < 460;
      // The writing is measured at 50 px/cm. Allow for the far edge of
      // the tilted card so that a 44 px finger still fits there.
      root.style.setProperty('--studio-hit', Math.ceil(49 * 50 * cm) + 'px');
      root.style.setProperty('--studio-gap', tape.gap + 'px');
    }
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
