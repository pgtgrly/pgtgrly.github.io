/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you look from. At every stop straight down on the garden, leaning back a little; at the last one from a seat on the boards.
import * as T from './kit/three.min.js';
import { mix, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { along } from './world.js';

const FOV = 25,
  LEAN = [25, 31, 29, 33, 28, 33], // how far the camera leans at each stop, in degrees
  LOOKUP = 34, // the strip over the blog
  A = V(),
  FLAT = new T.Plane(V(0, 1, 0), 0),
  RAY = new T.Raycaster(),
  POINT = new T.Vector2(),
  Q = [new T.Quaternion(), new T.Quaternion()],
  P = [V(), V()];

export class View {
  constructor(w) {
    this.w = w;
    this.cam = new T.PerspectiveCamera(FOV, 1, 0.5, 200);
    this.rest = new T.PerspectiveCamera(FOV, 1, 0.5, 200); // where the camera will be when it stands still at a stop
    this.shake = 0;
    this.sit = 0; // 0 above the garden, 1 on the boards
    this.edge = 1e5; // where the boards begin
    this.drift = 0;
    Object.assign(w.look.lens, {
      ao: [0.55, w.quick ? 0 : 1, 90],
      grain: 0.028,
      vignette: 0.8,
      sat: 1.06,
      glow: 0.8,
      high: [1.02, 1, 0.97],
      low: [0.98, 0.99, 1.03],
    });
  }
  fit() {
    const { w, cam, rest } = this;
    cam.aspect = rest.aspect = w.W / w.H;
    rest.updateProjectionMatrix();
    this.far = w.H / w.px / 2 / Math.tan((FOV * Math.PI) / 360);
  }
  // put a camera over a place in the garden
  over(cam, z, lean, x = 0, dz = 0) {
    const a = (lean * Math.PI) / 180;
    cam.position.set(x, this.far * Math.cos(a), z + this.far * Math.sin(a) + dz);
    cam.up.set(0, 1, 0);
    cam.lookAt(x * 0.25, 0, z);
    cam.updateMatrixWorld();
    return cam;
  }
  // as it will be at stop i
  at(i) {
    const { w } = this;
    return this.over(this.rest, w.band ? 0 : w.z(i), w.band ? LOOKUP : along(LEAN, i));
  }
  // which place on the ground a point of the screen shows
  under(cam, x, y, h = 0, out = V()) {
    const { W, H } = this.w;
    POINT.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    RAY.setFromCamera(POINT, cam);
    FLAT.constant = -h;
    return RAY.ray.intersectPlane(FLAT, out) || out.set(0, h, cam.position.z - 60);
  }
  // how many pixels one step on the ground is, over there
  scale(cam, p) {
    return (
      this.w.H / 2 / Math.tan((cam.fov * Math.PI) / 360) / -A.copy(p).applyMatrix4(cam.matrixWorldInverse).z
    );
  }

  /* one moment */
  step(dt, mouse) {
    const { w, cam } = this,
      last = w.stops - 1;
    this.shake *= Math.exp(-dt * 3.2);
    const lean = w.still || !mouse.on ? 0 : 0.1 * mouse.px,
      j = w.still ? 0 : this.shake * 0.1;
    this.drift += (lean - this.drift) * Math.min(1, dt * 3);
    this.over(
      cam,
      w.zc,
      w.band ? LOOKUP : along(LEAN, w.u),
      this.drift + Math.sin(w.t * 61) * j,
      Math.sin(w.t * 53) * j,
    );
    cam.fov = FOV;
    const lens = w.look.lens;
    lens.focus = this.far;
    lens.blur = 0.42;
    lens.fog[3] = 0;
    this.sit = w.band || last < 1 ? 0 : smooth(last - 0.72, last - 0.04, w.u);
    if (this.sit > 0) this.down(this.sit);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  // from up there to a seat at the back of the boards
  down(k) {
    const { w, cam } = this,
      lens = w.look.lens,
      { back, high, pitch, fov } = this.seat();
    Q[0].copy(cam.quaternion);
    P[0].copy(cam.position);
    P[1].set(this.drift * 2, high, this.edge + back);
    cam.position.copy(P[1]);
    cam.lookAt(this.drift, high - Math.tan((pitch * Math.PI) / 180) * 10, this.edge + back - 10);
    Q[1].copy(cam.quaternion);
    cam.position.lerpVectors(P[0], P[1], k);
    cam.position.y = mix(P[0].y, P[1].y, Math.pow(k, 1.35));
    cam.quaternion.slerpQuaternions(Q[0], Q[1], k * k);
    cam.fov = mix(FOV, fov, k);
    lens.focus = mix(this.far, back + 2, k);
    lens.blur = mix(0.42, 0.1, k);
    lens.fog = [0.9, 0.72, 0.58, 0.0016 * k];
    lens.fogFall = 0.1;
    lens.fogSky = 60;
  }
  // from the seat: half as wide as the picture is, so far in front of the boards
  wide(before) {
    const { back, fov } = this.seat();
    return Math.tan((fov * Math.PI) / 360) * (back + before) * this.cam.aspect;
  }
  seat() {
    return this.w.tall
      ? { back: 10.5, high: 6.6, pitch: 21, fov: 52 } // over their heads, because the word can't lie beside them
      : { back: 8.0, high: 3.5, pitch: 12, fov: 38 };
  }
}
