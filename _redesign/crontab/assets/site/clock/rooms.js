/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five rooms behind five doors, and the bell rope under each. What goes on inside is in jobs/.
import * as T from '../kit/three.min.js';
import { mix, smooth, clamp } from '../kit/shape.js';
import { V, box, mesh, pipe } from '../kit/geo.js';
import { enamel, kiln, pillow } from '../parts/enamel.js';
import { WALLS, cloth } from './cloths.js';
import { doors } from './doors.js';
import { it } from './it.js';
import { band, pinned, r, still, tall, w } from './page.js';
import { L } from './places.js';
import { full } from './full.js';
import { playAt } from './sound.js';
import { gold, plateMat } from './stuffs.js';
import { scene, stageLight } from './workshop.js';

const DEEP = 1.55;
const floor = new T.MeshStandardMaterial({ color: '#5b3a20', roughness: 0.55 });
const twine = new T.MeshStandardMaterial({ color: '#b3261e', roughness: 0.85 });

// four walls, a ceiling and a floor
function shell({ i, w: wide, h }) {
  const g = new T.Group();
  const side = new T.MeshStandardMaterial({ color: WALLS[i][0], roughness: 0.75 });
  const put = (a, b, m, x, y, z, rx = 0, ry = 0) => {
    const k = mesh(new T.PlaneGeometry(a, b), m);
    k.position.set(x, y, z);
    k.rotation.set(rx, ry, 0);
    g.add(k);
  };
  const map = cloth(i, wide, h);
  if (map) put(wide, h, new T.MeshStandardMaterial({ map, roughness: 0.8 }), 0, h / 2, -DEEP);
  put(DEEP, h, side, -wide / 2, h / 2, -DEEP / 2, 0, Math.PI / 2);
  put(DEEP, h, side, wide / 2, h / 2, -DEEP / 2, 0, -Math.PI / 2);
  put(wide, DEEP, floor, 0, 0.001, -DEEP / 2, -Math.PI / 2);
  put(wide, DEEP, side, 0, h, -DEEP / 2, Math.PI / 2);
  return g;
}
// the enamel tag, and on a wide clock the two ropes it hangs from
function tag({ i, x }, y) {
  const [w2, h2] = L.tag;
  const g = new T.Group();
  g.position.set(x, y, tall ? 0.06 : 0.05);
  const plate = mesh(box(w2, h2, 0.06, 0.03), plateMat);
  plate.position.z = 0.03;
  const face = mesh(
    pillow(w2 - 0.03, h2 - 0.03, 0.008),
    enamel(kiln(w2, h2, i + 31, { size: 512, chips: 3 }), { roughness: 0.2 }),
    { cast: false },
  );
  face.position.z = 0.0605;
  g.add(mesh(box(w2 + 0.07, h2 + 0.07, 0.07, 0.035), gold), plate, face);
  for (const s of tall ? [] : [-1, 1]) {
    const k = mesh(
      pipe([V(0, 0, 0), V(0, 0.25, 0), V(0, 0.6, 0)], (t) => 0.032 + 0.006 * Math.sin(t * 90), 8, 60),
      twine,
    );
    k.position.set(s * w2 * 0.4, h2 / 2, -0.02);
    g.add(k);
  }
  g.visible = !band;
  return g;
}
// g: what stands in the room, seen only while its door is open. open: 0 to 1. since: how long it has been open.
// enter, act, tap: what its job does when the door opens, at every step, and at a click
export const rooms = L.cells.map(([x, y, wide, h], i) => {
  const long = full(i);
  if (long) L.leaves[i] = L.long;
  const R = {
    x,
    y,
    i,
    w: wide,
    h,
    flap: tall || i === 1 || long,
    leaf: [...L.leaves[i]],
    open: 0,
    v: 0,
    since: 0,
    pull: 0,
    pv: 0,
  };
  R.g = new T.Group();
  const box = new T.Group();
  box.position.set(x, y - h / 2, 0);
  R.doors = doors(R);
  box.add(shell(R), R.g, ...R.doors.map((d) => d.d));
  R.tagY = tall ? y - h / 2 + L.tag[2] : L.tag[2];
  R.tag = tag(R, R.tagY);
  scene.add(box, R.tag);
  return R;
});

/* ---- which doors are open ---- */
const AJAR = [0.56, 0.55, 0.55, 0.62, 0.58];
const showing = still || pinned;
// while the whole clock is in view, two of them open by turns
export function cue(dt) {
  it.cueT += dt;
  if (it.u < 0.3 && !showing && it.cueT > (it.cue < 0 ? 1.2 : 6.2)) {
    it.cue = (it.cue + 1 + Math.floor(r() * 2)) % 5;
    it.cueT = 0;
  }
}
function wanted(i) {
  if (band) return 0.6;
  if (it.u >= 0.3) return Math.abs(it.u - i - 1) < 0.28 && Math.abs(it.vu) < 1.2 ? 1 : 0;
  if (showing) return AJAR[i];
  const mine = i === it.cue && it.cueT < (i === 1 ? 6 : 5);
  const other = i === (it.cue + 3) % 5 && it.cueT < 4.2;
  return it.parade > 0 || mine || other ? 0.6 : 0;
}
function swing(R) {
  const angle = R.open * (R.flap ? Math.PI - 0.06 : Math.PI * 0.955);
  for (const { d, b, s } of R.doors) {
    if (s) {
      d.rotation.y = s * angle;
      continue;
    }
    d.rotation.x = angle;
    b.scale.y = mix(R.h - 0.02, R.leaf[1], smooth(0.3, 1, R.open));
    b.position.y = b.scale.y / 2;
    if (!tall) d.position.z = mix(0.02, 0.36, smooth(0, 0.5, R.open));
  }
}
// at once: no swinging, for the first step and for a still page
export function turnDoors(dt, at_once) {
  for (const R of rooms) {
    const to = wanted(R.i);
    const was = R.open;
    R.v = at_once || still ? 0 : R.v + ((to - R.open) * 42 - R.v * 9.5) * dt;
    R.open = at_once || still ? to : clamp(R.open + R.v * dt, 0, 1.03);
    if (was < 0.04 && R.open >= 0.04) {
      R.since = 0;
      R.enter?.();
      if (!still) playAt('latch', R.x);
    }
    R.since += dt;
    R.g.visible = R.open > 0.01;
    if (R.g.visible) R.act?.(R.since + (showing ? 2.6 + R.i : 0), dt);
    swing(R);
    R.pv += (-R.pull * 160 - R.pv * 7) * dt;
    R.pull += R.pv * dt;
    R.tag.position.y = R.tagY + R.pull;
  }
}
// one lamp, over whichever room is being looked at
export function lightStage(dt) {
  const near = it.u > 0.5;
  const R = rooms[clamp(near ? Math.round(it.u) - 1 : it.cue, 0, 4)];
  const bright = R.i === 1 ? 9 : 5.5;
  stageLight.position.set(R.x, R.y + R.h * 0.36, R.i === 1 ? 0.9 : 0.5);
  if (showing) stageLight.intensity = near ? bright : 0;
  else stageLight.intensity = mix(stageLight.intensity, bright * R.open, Math.min(1, dt * 6));
}
// the bomb goes off by itself once, unasked, a while after somebody has come in
export function once(crashed) {
  if (crashed || showing || rooms[1].open > 0.01 || it.u > 0.25 || w.t < 16) return crashed;
  it.cue = 1;
  it.cueT = -2;
  return true;
}
