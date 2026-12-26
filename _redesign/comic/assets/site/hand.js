/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The reader's hand, as the panels see it: where it is in their own space, and which way to look to look at it.
import * as T from './kit/three.min.js';
import { V } from './kit/geo.js';
import { clamp } from './kit/shape.js';

const FORGET = 2600; // a finger that has left the glass is forgotten after this long (ms)
const DEPTH = 0.3; // the plane in a scene where the hand is taken to be
const HEAD = 1.05; // where a face is on somebody 1 high
const NEAR = 170; // page pixels: closer than this and they no longer look straight at it

export class Hand {
  constructor(box) {
    this.box = box;
    this.at = null;
    this.ray = new T.Raycaster();
    const move = (e) => {
      this.when = performance.now();
      this.at = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => (this.at = null));
  }
  tire(now) {
    if (this.at?.touch && now - this.when > FORGET) this.at = null;
  }
  // from a place in the window to one in a panel
  #inside(v, x, y) {
    return [x + scrollX - v.x - this.box.offsetLeft, y + scrollY - v.y];
  }
  // a ray from the eye of a panel through a place in the window
  through(v, clientX, clientY) {
    const [x, y] = this.#inside(v, clientX, clientY);
    this.ray.setFromCamera(new T.Vector2((x / v.w) * 2 - 1, 1 - (y / v.h) * 2), v.cam);
    return this.ray;
  }
  /* where it is in the scene of a panel, or null when it is somewhere else */
  point(v) {
    if (!this.at || !v.w) return null;
    const [x, y] = this.#inside(v, this.at.x, this.at.y);
    if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) return null;
    const { origin, direction } = this.through(v, this.at.x, this.at.y).ray;
    return origin.clone().addScaledVector(direction, (DEPTH - origin.z) / direction.z);
  }
  /* which way somebody (o) in a panel has to look to look at it: x and y from -1 to 1. With no hand they look about */
  gaze(v, o, k = 1) {
    if (!this.at || !v.w) {
      const t = v.t || 0;
      return { x: 0.55 * Math.sin(t * 0.6) * k, y: 0.15 * Math.sin(t * 0.43 + 1) };
    }
    const e = o.matrixWorld.elements;
    const [x, y] = onPage(v, V(e[12], e[13] + HEAD * o.scale.y, e[14] + DEPTH));
    const dx = this.at.x + scrollX - this.box.offsetLeft - x;
    const dy = y - (this.at.y + scrollY);
    const far = Math.hypot(dx, dy) + 1;
    const turn = (Math.min(1, far / NEAR) * 1.05) / far;
    return { x: clamp(dx * turn, -1, 1) * k, y: clamp(dy * turn, -1, 1) * k };
  }
}
/* a place in a scene, as a place on the page */
export const onPage = (v, at) => {
  const q = at.project(v.cam);
  return [v.x + (q.x * 0.5 + 0.5) * v.w, v.y + (0.5 - q.y * 0.5) * v.h];
};
