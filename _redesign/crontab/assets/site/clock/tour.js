/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page is, and where the camera stands for it.
import { it } from './it.js';
import { jobs } from './time.js';
import { band, reduced, tall, still, w } from './page.js';
import { clamp, smooth, mix } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { cam, look, sun, aim, lamp } from './workshop.js';
import { L } from './places.js';
import { rooms } from './rooms.js';
import * as T from '../kit/three.min.js';
import { dir, bars } from './daylight.js';

/* ---- the page ---- */
// tops: where each job begins; over: by how much its leaf is longer than the window. The page is longer by as much, and
// the camera travels down the leaf with it
let tops = [];
const over = jobs.map(() => 0);
const measure = () => {
  tops = jobs.map((j) => j.getBoundingClientRect().top + scrollY);
};
const half = () => Math.tan((cam.fov * Math.PI) / 360);
// at least so many pixels to one unit of the clock, or words on a leaf would have no room
const LEAST = tall ? 110 : 150;
const [ASIDE, ABOVE] = tall ? [0.22, 0.4] : [0.5, 0.42];
// how many pixels one unit is, in front of job k
export const scale = (k) => {
  if (!k) return Math.min(it.W / L.view[0], Math.max(tall ? 41 : 50, it.H / L.view[1]));
  const R = rooms[k - 1];
  if (!R.flap) return Math.min(it.W / 5.2, it.H / 2.9);
  return Math.min(it.W / (R.w + ASIDE), Math.max(LEAST, it.H / (R.h + L.leaves[k - 1][1] + ABOVE)));
};
// how much room there is below a stage before the camera has to move
export const room = (k) => it.H / scale(k) - rooms[k - 1].h - ABOVE;
export function lengthen() {
  jobs.forEach((j, k) => {
    const R = rooms[k - 1];
    const high = R ? R.h + ABOVE + (R.flap ? R.leaf[1] : 0) : L.view[1];
    const long = R && !R.flap ? 0 : high * scale(k) - it.H;
    over[k] = long < 2 ? 0 : Math.round(long);
    j.style.setProperty('--over', `${over[k]}px`);
  });
  measure();
}
export const place = () => {
  if (band) return 0;
  if (it.pin != null) return it.pin;
  if (scrollY < 2) return 0;
  let i = 0;
  while (i < jobs.length - 1 && scrollY >= tops[i + 1] - 1) i++;
  if (i === jobs.length - 1) return i;
  const y = scrollY - tops[i];
  const long = tops[i + 1] - tops[i];
  const hold = over[i] + (i ? 0.42 : 0.06) * (long - over[i]);
  return reduced ? i + (y > mix(hold, long, 0.5) ? 1 : 0) : i + smooth(hold, long, y);
};
// A long flap opens downwards. Measure in its own plane before the
// 3D projection and take the camera to the line that has the focus.
export const stand = (k, target) => {
  measure();
  const i = Math.round(k);
  let y = tops[i] || 0;
  const leaf = target?.closest('.leaves');
  if (leaf && over[i] && rooms[i - 1]?.flap) {
    const center = (node) => {
      let offset = node.offsetHeight * 0.5;
      for (let n = node; n && n !== leaf; n = n.offsetParent) offset += n.offsetTop;
      return offset;
    };
    let at = center(target);
    const link = target.closest('.apps-nav')?.closest('.apps')?.querySelector('.app[data-on] a');
    if (link && at - center(link) < it.H - 90) at = (at + center(link)) * 0.5;
    const start = (rooms[i - 1].h + ABOVE * 0.5) * scale(i);
    y += clamp(start + at - it.H / 2, 0, over[i]);
  }
  scrollTo({ top: y, behavior: 'instant' });
};
// by: how many pixels down its leaf
export const go = (k, by = 0) =>
  scrollTo({
    top: tops[k] + (k ? 2 : 0) + Math.min(by, over[k]),
    behavior: reduced ? 'instant' : 'smooth',
  });

/* ---- the camera ---- */
const P = V();
const A = V();
const down = (k) => clamp((scrollY - tops[k]) / over[k]) * over[k];
// where it stands for job k: x, y and how far away
export const pose = (k, o) => {
  if (band) return o.set(0, 8.06, 0, Math.min(2.55 / half(), 8.3 / ((half() * it.W) / it.H)));
  const s = scale(k);
  const far = it.H / 2 / s / half();
  if (!k) return o.set(0, L.view[2] + (over[0] ? L.view[1] / 2 - (it.H / 2 + down(0)) / s : 0), 0, far);
  const R = rooms[k - 1];
  if (!R.flap) return o.set(R.x, R.y + 0.02, 0, far);
  if (!over[k]) return o.set(R.x, R.y - R.leaf[1] / 2, 0, far);
  return o.set(R.x, R.y + (R.h + ABOVE) / 2 - (it.H / 2 + down(k)) / s, 0, far);
};
const a4 = new T.Vector4();
const b4 = new T.Vector4();
export function shoot(dt) {
  const i = Math.floor(it.u),
    f = it.u - i;
  pose(i, a4);
  pose(Math.min(5, i + 1), b4);
  const k = smooth(0, 1, f);
  a4.lerp(b4, k);
  const pull = Math.sin(Math.PI * k) * (i ? 1 : 0) * (tall ? 9 : 11);
  P.set(a4.x, a4.y + pull * 0.13, a4.w + pull);
  A.set(a4.x, a4.y + pull * 0.13, 0);
  const e = still ? 1 : Math.min(1, dt * 3);
  it.sx += (it.mx - it.sx) * e;
  it.sy += (it.my - it.sy) * e;
  const lean = a4.w * 0.07;
  P.x += it.sx * lean + (still ? 0 : Math.sin(w.t * 0.23) * lean * 0.16) + (band ? -1 : 0);
  P.y += -it.sy * lean * 0.6 + lean * 0.3;
  if (it.shake > 0.001 && !reduced) {
    P.x += Math.sin(w.t * 71) * it.shake * 0.1;
    P.y += Math.sin(w.t * 83 + 1) * it.shake * 0.1;
  }
  it.shake *= Math.exp(-dt * 4);
  cam.position.copy(P);
  cam.lookAt(A);
  cam.updateMatrixWorld();
  const d = P.distanceTo(A);
  const near = band ? 0.6 : smooth(0.4, 1, it.u);
  look.lens.focus = d + mix(-0.1, 0.35, near);
  look.lens.blur = band ? 1.6 : mix(1.5, 1.15, near);
  const R = band ? 9 : Math.max(5, Math.min(tall ? 13 : 14, d * 0.5)),
    c = sun.shadow.camera;
  aim.position.set(clamp(A.x, -9, 9) * 0.9, A.y, 0);
  sun.position.copy(dir).multiplyScalar(30).add(aim.position);
  if (Math.abs(c.right - R) > 0.2) {
    Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 60 });
    c.updateProjectionMatrix();
  }
  bars.position
    .copy(dir)
    .multiplyScalar(22)
    .add(V(1.2, tall ? 9 : 5.2, 0));
  bars.lookAt(bars.position.clone().add(dir));
  lamp.position.set(-3, tall ? 11 : L.top - 1, tall ? 12 : 8);
}
