/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands at each stop.
import { state } from './state.js';
import { mix, smooth } from './kit/shape.js';
import { U } from './skin.js';
import { V } from './page.js';
import { LAST, look, cam, tall } from './stage.js';
import { bang } from './bang.js';

/* where the camera stands. sx, sy slide the picture sideways or up, to leave the words their place */
export const VIEW = [
  {
    d: [[0.04, 1.42, 3.15], [0.02, 1.32, -2.4], 41.5, 0, 0.045],
    p: [[0.02, 1.46, 3.0], [0.02, 1.46, -2.4], 49, 0, 0.112],
  },
  {
    d: [[-0.35, 1.5, 1.75], [0.62, 0.52, -1.0], 48, 0.2, 0],
    p: [[-0.1, 1.65, 1.7], [0.3, 0.5, -0.9], 54, 0, 0.22],
  },
  {
    d: [[0.62, 1.45, 0.3], [-2.3, 1.28, -1.12], 47, -0.42, 0],
    p: [[0.3, 1.5, 0.05], [-2.3, 1.52, -0.88], 74, 0, 0.2],
  },
  {
    d: [[-0.3, 1.22, 1.2], [-0.02, 0.74, -2.3], 40, 0.385, 0],
    p: [[-0.02, 1.12, 1.95], [-0.02, 0.55, -2.0], 55, 0.018, 0.289],
  },
  { d: [[0.0, 1.3, 2.75], [0, 2.1, -2.4], 62, -0.3, 0], p: [[0, 1.34, 2.75], [0, 2.1, -2.4], 66, 0, 0.16] },
  {
    d: [[0.04, 1.42, 3.15], [0.02, 1.32, -2.4], 41.5, 0, 0.045],
    p: [[0.02, 1.46, 3.0], [0.02, 1.46, -2.4], 76, 0, 0.235],
  },
];
// Slide the eye to the open side of a smaller room. The studio has a
// wider offset so there is always space between the card and the TV.
const seats = [0.55, 0.51, -0.512, 0.627, -0.508, 0.55];
const lift = [-0.181, -0.103, -0.095, -0.058, -0.125, -0.158];
export const P0 = V(),
  P1 = V(),
  L0 = V(),
  L1 = V();
export let lean = [0, 0];
export function aim() {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1),
    // Pull back in time for the last card. On a tall screen it takes the lower half.
    e = smooth(0.06, i === LAST - 1 ? 0.7 : 0.94, state.u - i),
    k = tall ? 'p' : 'd',
    a = VIEW[i][k],
    b = VIEW[j][k],
    n = (x, y) => mix(x, y, e);
  P0.set(...a[0]).lerp(P1.set(...b[0]), e);
  L0.set(...a[1]).lerp(L1.set(...b[1]), e);
  const wide = state.W / state.H;
  let fov = n(a[2], b[2]);
  if (!tall && wide < 1.55)
    fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.55) / wide) * 180) / Math.PI;
  if (tall && wide < 0.46)
    fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 0.46) / wide) * 180) / Math.PI;
  if (state.side && (i === 0 || j === LAST)) {
    const k = (i === 0 ? 1 - e : e) * Math.max(0, 2.56 / wide - 1);
    fov = (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * (1 + k));
  }
  P0.x += lean[0] * 0.1;
  P0.y += lean[1] * 0.05;
  if (i === 4) P0.z -= 1.2 * Math.sin(Math.PI * smooth(0, 1, state.u - 4)) * (1 - state.calmK);
  if (bang && state.calmK < 0.5) {
    const k = smooth(0.9, 2.4, bang.t) * (1 - smooth(4.6, 6.5, bang.t));
    P0.lerp(P1.set(tall ? 0.1 : 0.28, 1.75, tall ? 5.2 : 3.75), k);
    L0.lerp(P1.set(tall ? 0.1 : 0.28, 1.42, -0.85), k);
  }
  cam.fov = fov;
  cam.aspect = wide;
  cam.position.copy(P0);
  cam.up.set(0, 1, 0);
  cam.lookAt(L0);
  const sx = (state.side ? n(seats[i], seats[j]) : n(a[3], b[3])) * state.W * 0.5,
    sy = (state.side ? n(lift[i], lift[j]) : n(a[4], b[4])) * state.H;
  cam.setViewOffset(state.W, state.H, -sx, sy, state.W, state.H);
  cam.updateMatrixWorld();
  U.uEye.value.copy(cam.position);
  look.lens.focus = P0.distanceTo(L0);
}
