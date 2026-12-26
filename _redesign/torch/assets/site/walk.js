/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How you move: scrolling takes you from room to room, the pointer or a finger takes the torch. Every room says where it is looked at from, and how you leave it.
import * as T from './kit/three.min.js';

export const STEP = 1.9; // how many screens one room is long
export const REST = 0.23; // how far into a room, of its whole length, you are when its words have just arrived
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/* where the visitor is: 2 is the middle of the third room, 2.5 the doorway to the next */
export const reading = () => scrollY / (innerHeight * STEP) - REST;
export const spot = (u) => (u + REST) * innerHeight * STEP;

/* path: [[v, { p, yaw, tilt, fov }], …], v from -0.5 (coming in) to 0.5 (going out) */
export function pose(path, v) {
  let i = 1;
  while (i < path.length - 1 && path[i][0] < v) i++;
  const [[v0, a], [v1, b]] = [path[i - 1], path[i]];
  const t = smooth(Math.min(1, Math.max(0, (v - v0) / (v1 - v0))));
  return {
    p: a.p.map((q, k) => mix(q, b.p[k], t)),
    yaw: mix(a.yaw, b.yaw, t),
    tilt: mix(a.tilt, b.tilt, t),
    fov: mix(a.fov, b.fov, t),
  };
}

/* the hand: where the torch should be. It rests in one place in each room, follows the pointer, and goes in front of you when you walk */
export class Hand {
  constructor(cam) {
    this.cam = cam;
    this.to = new T.Vector3();
    this.point = null; // where the pointer is, in pixels
    this.still = 0; // seconds since it last moved
    this.leave = 0;
    this.ray = new T.Raycaster();
    this.plane = new T.Plane();
    this.a = new T.Vector3();
    this.b = new T.Vector3();
    this.nudge = 0; // the arrow keys
    this.pull = null; // [x, y] where the page wants it
    this.words = null; // the box of words that is showing: the flame stays beside it, never behind it
    addEventListener('pointermove', (e) => e.pointerType !== 'touch' && this.at(e.clientX, e.clientY), {
      passive: true,
    });
    document.documentElement.addEventListener('pointerleave', () => (this.point = null));
    // a finger: the light is above it while the page still scrolls, and goes back to its place when it is lifted
    const touch = (e) => this.at(e.touches[0].clientX, e.touches[0].clientY - 56);
    addEventListener('touchstart', touch, { passive: true });
    addEventListener('touchmove', touch, { passive: true });
    addEventListener('touchend', () => (this.leave = 1.6), { passive: true });
    addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!d || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('.apps-nav, input, textarea'))
        return;
      this.point = null;
      this.nudge += d * 0.22;
      this.still = 0;
    });
    // the light goes to whatever has the keyboard's attention
    addEventListener('focusin', (e) => {
      const b = e.target.getBoundingClientRect?.();
      if (b?.width && e.target.matches(':focus-visible')) this.at(b.left + b.width / 2, b.top - 90);
    });
  }
  at(x, y) {
    const box = innerWidth > innerHeight && this.words?.();
    this.point = [box && y > box.top - 30 ? Math.min(x, box.left - 46) : x, y];
    this.nudge = 0;
    this.leave = 0;
    this.still = 0;
  }
  step(dt, room, away) {
    this.still += dt;
    if (this.leave > 0 && (this.leave -= dt) <= 0) this.point = null;
    const { at, n = [0, 0, 1], min, max } = room.reach;
    this.to.set(...room.rest);
    if (this.point) {
      this.ray.setFromCamera(
        { x: (this.point[0] / innerWidth) * 2 - 1, y: 1 - (this.point[1] / innerHeight) * 2 },
        this.cam,
      );
      this.plane.setFromNormalAndCoplanarPoint(this.a.set(...n), this.b.set(...at));
      const hit = this.ray.ray.intersectPlane(this.plane, this.a);
      if (hit) this.to.set(hit.x, hit.y - 0.16, hit.z); // the flame stands above the head of the torch
    }
    // something on the page has asked for the light
    if (this.pull) {
      this.still = 0;
      [this.to.x, this.to.y] = this.pull;
    }
    this.to.x += this.nudge;
    this.to.clamp(this.a.set(...min), this.b.set(...max));
    if (away > 0) this.to.lerp(this.a.set(0.34, -0.2, -1.15).applyMatrix4(this.cam.matrixWorld), away);
    return this.to;
  }
}
