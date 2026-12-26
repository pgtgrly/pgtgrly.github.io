/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your eyes: along the path as the page scrolls, and wherever you like when you take a few steps of your own.
import * as T from '../kit/three.min.js';
import { TAU, clamp, mix, smooth } from '../kit/shape.js';
import { calm } from '../page.js';
import { ground, shore } from '../place/ground.js';
import { V } from '../place/mould.js';
import { LEGS, NAME, STOPS } from './stops.js';

const RAD = TAU / 360;
const USUAL = 800; // the height the picture was composed for
const CLEAR = 3.2; // how high you go on the way, to see over the grass

export function eyes(w) {
  const cam = new T.PerspectiveCamera(30, 1.6, 0.3, 900);
  cam.layers.enable(1);
  const eye = V();
  const dir = V();
  const [ahead, spot, aim, other] = [V(), V(), V(), V()];
  const view = { v: 40, h: 20, high: 3 };

  const framing = (i) => {
    const stop = STOPS[i];
    if (w.tall) return { ...stop, last: null, ...stop.tall };
    if (i !== NAME) return stop;
    // in a low window the links at the top take more of the picture, so the name comes down a little
    const [x, y, z] = stop.look;
    return { ...stop, look: [x, y + clamp(USUAL / w.vh - 1, 0, 0.4) * 4, z] };
  };
  const lookAt = (i, held, out) => {
    const { look, last } = framing(i);
    const to = last ?? look;
    return out.set(mix(look[0], to[0], held), mix(look[1], to[1], held), mix(look[2], to[2], held));
  };

  function standing(i, held) {
    const { from, to, v, eye: high } = STOPS[i];
    eye.set(mix(from[0], to[0], held), 0, mix(from[1], to[1], held));
    eye.y = ground(eye.x, eye.z) + high;
    Object.assign(view, { v, h: framing(i).h, high });
    dir
      .copy(lookAt(i, held, aim))
      .sub(eye)
      .normalize();
  }
  function walking(i, x) {
    const [here, next, leg] = [STOPS[i], STOPS[i + 1], LEGS[i]];
    const k = x * x * (3 - 2 * x);
    const [off, on] = [smooth(0, 0.3, x), smooth(0.6, 1, x)];
    leg.getPointAt(clamp(k), eye);
    leg.getPointAt(clamp(k + 0.1), ahead);
    const level = mix(here.eye, next.eye, on);
    const high = level + (CLEAR - level) * off * smooth(1, 0.7, x);
    let y = 0;
    for (const o of [-0.03, 0, 0.03]) {
      leg.getPointAt(clamp(k + o), spot);
      y += ground(spot.x, spot.z) / 3;
    }
    eye.y = y + high;
    const [a, b] = [framing(i), framing(i + 1)];
    Object.assign(view, { v: mix(mix(a.v, 52, off), b.v, on), h: mix(mix(a.h, 24, off), b.h, on), high });
    // from what you were looking at, to the path, to what comes next
    dir
      .copy(lookAt(i, 1, aim))
      .sub(eye)
      .normalize();
    ahead.y = Math.max(ground(ahead.x, ahead.z) + 4.2, eye.y - 1.6);
    dir.lerp(ahead.sub(eye).normalize(), smooth(0, 0.28, x));
    dir
      .lerp(
        lookAt(i + 1, 0, aim)
          .sub(eye)
          .normalize(),
        smooth(0.62, 1, x),
      )
      .normalize();
  }
  // a few steps off the path: around the houses, and not into the sea
  function wandering() {
    const f = w.free;
    eye.add(f);
    if (f.lengthSq() < 0.01) return;
    for (const wall of w.place.walls) {
      spot.copy(eye).applyMatrix4(wall.m);
      const [px, pz] = [wall.W - Math.abs(spot.x), wall.D - Math.abs(spot.z)];
      if (px <= 0 || pz <= 0) continue;
      if (px < pz) spot.x = Math.sign(spot.x) * wall.W;
      else spot.z = Math.sign(spot.z) * wall.D;
      spot.applyMatrix4(wall.m.clone().invert());
      f.x += spot.x - eye.x;
      f.z += spot.z - eye.z;
      eye.x = spot.x;
      eye.z = spot.z;
    }
    eye.x = Math.min(eye.x, shore(eye.z) + 1);
    eye.y = Math.max(ground(eye.x, eye.z), 0.2) + mix(view.high, 3, clamp(f.length() / 6));
  }
  // how far it is to the nearest wall in front of you
  function toWall() {
    let near = Infinity;
    for (const wall of w.place.walls) {
      spot.copy(eye).applyMatrix4(wall.m);
      other.copy(dir).transformDirection(wall.m);
      let [t0, t1] = [0, 99];
      for (const [o, d, e] of [
        [spot.x, other.x, wall.W - 0.9],
        [spot.z, other.z, wall.D - 0.9],
      ]) {
        if (Math.abs(d) < 1e-5) {
          if (Math.abs(o) > e) t1 = -1;
          continue;
        }
        const [a, b] = [(-e - o) / d, (e - o) / d];
        t0 = Math.max(t0, Math.min(a, b));
        t1 = Math.min(t1, Math.max(a, b));
      }
      if (t1 > t0 && t0 > 0) near = Math.min(near, t0);
    }
    return near;
  }
  const lens = () => {
    const { type } = w;
    cam.aspect = (type.cols * type.cw) / (type.rows * type.ch);
    cam.updateProjectionMatrix();
  };

  return {
    cam,
    eye,
    dir,
    stand() {
      const [i, held, x] = w.at;
      if (x > 0 && LEGS[i]) walking(i, x);
      else standing(i, held);
      wandering();
      w.heading = Math.atan2(-dir.x, -dir.z) + w.yaw + (calm ? 0 : Math.sin(w.t * 0.23) * 0.006);
      const pitch = clamp(Math.asin(clamp(dir.y, -1, 1)) + w.pitch, -1.2, 1.3);
      cam.position.copy(eye);
      cam.rotation.set(pitch, w.heading, 0, 'YXZ');
      const across = (2 * Math.atan(Math.tan(view.h * RAD) / (w.vw / w.vh))) / RAD;
      cam.fov = Math.min(88, Math.max(view.v, across));
      lens();
      cam.updateMatrixWorld();
      cam.getWorldDirection(dir);
      // the closer the wall, the bigger the type
      const near = toWall();
      const zoom = near < 6.5 ? 2 : near < 11 ? 1.5 : 1;
      if (zoom === w.zoom || w.t - w.zoomedAt < 0.5) return;
      w.zoom = zoom;
      w.zoomedAt = w.t;
      w.fit();
      lens();
    },
    // where something is on the page, in signs across and down; null if it is behind you
    seen(p, node) {
      spot.copy(p);
      if (node) spot.applyMatrix4(node);
      spot.applyMatrix4(cam.matrixWorldInverse);
      if (spot.z > -0.4) return null;
      spot.applyMatrix4(cam.projectionMatrix);
      return [(spot.x * 0.5 + 0.5) * w.type.cols, (0.5 - spot.y * 0.5) * w.type.rows];
    },
  };
}
