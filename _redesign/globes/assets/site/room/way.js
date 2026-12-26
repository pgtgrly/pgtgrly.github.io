/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way into the last globe. You come closer until the glass is all there is; at that moment the room in it and the room you were in
// are the same picture, so the camera can step from one to the other without anybody seeing it, and comes to rest where it all began.
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { noise } from './page.js';
import { HEART, LAST, intoGlobe, outOfGlobe } from './plan.js';

const COMING = 3.4; // seconds to the glass
const ARRIVE = 2.2; // and from there to the first stop
const CLOSE = LAST.r * 1.3;
const heart = V(...HEART);
const last = V(LAST.x, LAST.y, LAST.z);
const [a, b, to] = [V(), V(), V()];

export class Way {
  constructor(w) {
    this.w = w;
    this.t = -1;
    this.home = { P: V(1, 4.4, 36), A: V(0, 5, 0), fov: 32 };
  }
  get on() {
    return this.t >= 0;
  }
  start() {
    if (this.on) return;
    if (this.w.still) return void scrollTo({ top: 0, behavior: 'instant' });
    Object.assign(this, { t: 0, inside: false, up: 0 });
    this.w.crew.goHome();
    noise('in');
    document.documentElement.classList.add('going');
  }
  // moves the eye (P) and what it looks at (A), and takes the blur out of the pose
  camera(P, A, u, dt, pose) {
    if (!this.on) {
      if (u < 0.03) {
        this.home.P.copy(P);
        this.home.A.copy(A);
      }
      return;
    }
    this.t += dt;
    if (!this.inside) {
      if (u < 4.4) return this.leave(); // somebody scrolled away
      const k = clamp(this.t / COMING);
      const s = k ** 1.7 * (1.35 - 0.35 * k);
      // straight at the glass, from where you were, ending on the line that leads to the first stop
      const end = a.copy(this.home.P).sub(heart).normalize();
      const from = b.copy(P).sub(last);
      const far = from.length();
      to.copy(from.normalize())
        .lerp(end, smooth(0, 0.85, k))
        .normalize();
      P.copy(last).addScaledVector(to, Math.exp(mix(Math.log(far), Math.log(CLOSE), s)));
      intoGlobe(a.copy(this.home.A));
      A.lerp(a, smooth(0, 0.8, k));
      this.w.last.enter(smooth(0.35, 1, k));
      pose[7] *= 1 - smooth(0, 0.4, k);
      if (k < 1) return;
      this.inside = true;
      this.at = outOfGlobe(P.clone());
      this.t = 0;
      intoGlobe(P.copy(this.at));
      scrollTo({ top: 0, behavior: 'instant' });
      this.w.snow.fall();
      return;
    }
    if (u > 4) {
      // the page has not got to the top yet
      pose[7] = 0;
      intoGlobe(P.copy(this.at));
      intoGlobe(A.copy(this.home.A));
      return;
    }
    const k = clamp(this.t / ARRIVE);
    const s = 1 - (1 - k) ** 2;
    P.lerpVectors(this.at, P, s);
    A.lerpVectors(this.home.A, A, s);
    pose[7] *= s;
    this.up = s;
    this.w.last.enter(0);
    if (k === 1) this.leave();
  }
  leave() {
    this.t = -1;
    this.w.last.enter(0);
    document.documentElement.classList.remove('going');
  }
  // the subject stands beside the words at the last stop, but the first one has it in the middle
  offset(side, up) {
    if (!this.on) return [0, 0];
    const k = this.inside ? 1 : smooth(0, 0.8, this.t / COMING);
    return [-side * k, -up * k];
  }
  // sharp on what is in the glass, not on the glass
  focus(d) {
    return this.inside ? d : this.w.cam.position.distanceTo(last);
  }
  fov(v) {
    if (!this.on) return v;
    return this.inside
      ? mix(this.home.fov, v, this.up)
      : mix(v, this.home.fov, smooth(0, 0.9, this.t / COMING));
  }
}
