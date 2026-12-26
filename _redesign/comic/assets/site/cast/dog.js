/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot dog, as this comic would draw him: ivory above and teal below, a small screen, ears that never keep up.
// Feet at 0, nose towards +z, about 1.1 tall with the aerial.
import * as T from '../kit/three.min.js';
import { at, ball, blob, box, can, ring, V } from '../kit/geo.js';
import { bone, clamp, egg, mix, smax, smin } from '../kit/shape.js';
import { merge, P, pen, tint } from '../pen.js';
import { INKS as I, solid } from './gear.js';
import { Limb } from './limb.js';
import { Screen } from './screen.js';

const IVORY = tint(0, 5, 24);
const TEAL = tint(88, 18, 46);
const COLLAR = tint(0, 62, 100);
const TIP = tint(30, 0, 40);

// a box with soft corners: half sizes a, b, c and how round
const soft = (x, y, z, a, b, c, r) => {
  const [p, q, s] = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r];
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
const trunkF = (x, y, z) => {
  const f = smin(
    egg(x, y, z, 0, 0, -0.2, 0.17, 0.17, 0.2),
    egg(x, y, z, 0, 0.03, 0.17, 0.185, 0.19, 0.2),
    0.16,
  );
  return smin(f, bone(x, y, z, 0, 0.08, 0.2, 0, 0.24, 0.32, 0.12, 0.1), 0.06);
};
const headF = (x, y, z) => {
  const f = soft(x, y - 0.03, z, 0.26, 0.225, 0.215, 0.13);
  return smin(f, soft(x, y + 0.09, z - 0.27, 0.125, 0.075, 0.17, 0.07), 0.05);
};
const jawF = (x, y, z) => smax(egg(x, y, z, 0, 0, 0.14, 0.095, 0.045, 0.16), y - 0.012, 0.012);
const earF = (x, y, z) =>
  smin(egg(x, y, z, 0, -0.16, 0, 0.034, 0.16, 0.105), bone(x, y, z, 0, 0, 0, 0, -0.12, 0, 0.04, 0.036), 0.04);
const pawF = (x, y, z) => smax(egg(x, y, z, 0, 0.01, 0.03, 0.068, 0.062, 0.1), -0.035 - y, 0.012);

// ivory saddle, teal belly, and the four-way pad on his hip, all drawn on
const COAT = `float s=vP.y-.005-.035*sin(vP.z*8.+.6)-.12*smoothstep(.16,.34,vP.z);c=s>0.?vec3(${IVORY.join(',')}):vec3(${TEAL.join(',')});if(abs(s)<.007)K=1.;
vec2 q=abs(vP.zy-vec2(-.24,.0));float p=min(max(q.x-.075,q.y-.026),max(q.x-.026,q.y-.075));if(abs(vP.x)>.07&&p<.012){c=p<0.?vec3(${COLLAR.join(',')}):c;if(p>0.)K=1.;}`;
const TOES = 'if(vP.z>.07&&abs(abs(vP.x)-.022)<.006&&vP.y<.03)K=1.;';

let kit; // carved once, used in every panel
const pieces = () =>
  (kit ??= {
    trunk: P(blob(trunkF, [-0.25, -0.24, -0.46], [0.25, 0.38, 0.46], 0.021), IVORY, { id: 41 }),
    collar: P(at(ring(0.125, 0.036, 26, 8), 0, 0.19, 0.285, Math.PI / 2 + 0.6), COLLAR, { id: 42 }),
    head: P(blob(headF, [-0.32, -0.26, -0.27], [0.32, 0.3, 0.5], 0.019), IVORY, { id: 43, line: 1.1 }),
    jaw: P(blob(jawF, [-0.13, -0.08, -0.05], [0.13, 0.05, 0.34], 0.013), TEAL, { id: 44 }),
    nose: P(at(box(0.1, 0.075, 0.07, 0.03, 3), 0, -0.035, 0.43), I.black, { id: 45, dark: 1 }),
    ear: P(blob(earF, [-0.09, -0.36, -0.14], [0.09, 0.07, 0.14], 0.014), TEAL, { id: 46 }),
    aerial: merge([
      P(at(can(0.016, 0.018, 0.13, 8), 0, 0.06, 0), I.steel, { id: 47 }),
      P(at(box(0.11, 0.11, 0.11, 0.028, 3), 0, 0.17, 0), COLLAR, { id: 48 }),
    ]),
    paw: P(blob(pawF, [-0.1, -0.06, -0.1], [0.1, 0.1, 0.16], 0.014), IVORY, { id: 49 }),
    tip: P(ball(0.052, 14, 10), TIP, { id: 50 }),
  });

const HIPS = [
  [-0.12, 0, 0.2],
  [0.12, 0, 0.2],
  [-0.11, -0.02, -0.24],
  [0.11, -0.02, -0.24],
];
const STANCE = [
  [-0.12, 0.05, 0.22],
  [0.12, 0.05, 0.22],
  [-0.12, 0.05, -0.27],
  [0.12, 0.05, -0.27],
];
const STRIDE = 0.27;

export class Dog extends T.Group {
  constructor() {
    super();
    const k = pieces();
    this.trunk = new T.Group();
    this.trunk.add(solid(k.trunk, pen({ frag: COAT })), solid(k.collar));
    this.#face(k);
    this.legs = HIPS.map((_, i) => new Limb(i < 2 ? IVORY : TEAL, { id: 34 + i, len: 0.35 }, 9, 8));
    this.paws = HIPS.map(() => solid(k.paw, pen({ frag: TOES })));
    this.tail = new Limb(TEAL, { id: 40, len: 0.4 }, 10, 7);
    this.tip = solid(k.tip);
    this.trunk.add(this.tail.mesh, this.tip);
    this.add(this.trunk, ...this.legs.map((l) => l.mesh), ...this.paws);
    this.pose();
  }
  #face(k) {
    this.head = new T.Group();
    this.head.position.set(0, 0.42, 0.38);
    this.screen = new Screen({ w: 0.2, h: 0.115, eye: [0.028, 0.062, 0.085], id: 33 });
    this.screen.mesh.position.set(0, 0.095, 0.222);
    this.jaw = solid(k.jaw);
    this.jaw.position.set(0, -0.155, 0.12);
    const aerial = solid(k.aerial);
    aerial.position.set(0.1, 0.24, -0.02);
    aerial.rotation.z = -0.15;
    this.ears = [-1, 1].map((s) => {
      const m = solid(k.ear);
      m.position.set(s * 0.255, 0.18, -0.03);
      return m;
    });
    this.head.add(solid(k.head), solid(k.nose), this.jaw, this.screen.mesh, aerial, ...this.ears);
    this.trunk.add(this.head);
  }
  /* step: where he is in his stride, in strides. run, sit: 0 to 1. flap: ears out. wag: where the tail is, -1 to 1. open: the mouth */
  pose({
    step = 0,
    run = 0,
    sit = 0,
    head = [0, 0, 0],
    flap = 0.1,
    wag = 0,
    open = 0,
    face = {},
    hop = 0,
  } = {}) {
    const a = step * Math.PI * 2;
    const bounce = run * 0.055 * Math.abs(Math.sin(a));
    this.trunk.position.set(0, mix(0.4, 0.31, sit) + bounce + hop, sit * -0.05);
    this.trunk.rotation.x = mix(run * 0.13 * Math.sin(a + 0.6), -0.72, sit);
    this.head.position.set(0, mix(0.42, 0.34, sit), mix(0.38, 0.42, sit));
    this.head.rotation.set(head[0] - this.trunk.rotation.x, head[1], head[2], 'YXZ');
    this.jaw.rotation.x = open * 0.55;
    this.ears.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * (0.12 + flap)));
    this.screen.set(face);
    const end = V(wag * 0.2, 0.5, -0.5);
    this.tail.set(V(0, 0.06, -0.36), V(wag * 0.04, 0.1, -0.56), end, 0.032, 0.026, 0.022, 0);
    this.tip.position.copy(end);
    this.updateMatrixWorld(true);
    this.home = (this.home ?? new T.Matrix4()).copy(this.matrixWorld).invert();
    HIPS.forEach((_, i) => this.#leg(i, a, run, sit, hop));
  }
  #leg(i, a, run, sit, hop) {
    const front = i < 2;
    const ph = a + (front ? 0 : Math.PI * 0.85) + (i % 2) * 0.5; // a gallop: both front, then both back
    const [x, y, z] = STANCE[i];
    const foot = V(
      x,
      y + hop + run * 0.17 * Math.max(0, Math.sin(ph)),
      z + run * STRIDE * Math.cos(ph) + sit * (front ? 0.06 : 0.2),
    );
    const paw = this.paws[i];
    paw.position.copy(foot);
    paw.rotation.x = run * 0.7 * clamp(Math.sin(ph));
    const hip = V(...HIPS[i])
      .applyMatrix4(this.trunk.matrixWorld)
      .applyMatrix4(this.home);
    const knee = hip.clone().add(foot).multiplyScalar(0.5);
    knee.z += front ? 0.05 : -0.1 - sit * 0.1;
    this.legs[i].set(hip, knee, foot, 0.07, 0.05, 0.042, 0);
  }
  /* where he holds things, in the world */
  teeth(o = V()) {
    return o.set(0, -0.15, 0.4).applyMatrix4(this.head.matrixWorld);
  }
}
