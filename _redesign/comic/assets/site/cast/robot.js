/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot, as this comic would draw him: an old television on a pair of hose legs, in the hero's own boots and gloves.
import * as T from '../kit/three.min.js';
import { at, ball, blob, box, can, ring, V } from '../kit/geo.js';
import { bone, egg, smin } from '../kit/shape.js';
import { merge, P, pen, tint } from '../pen.js';
import { Figure } from './figure.js';
import { INKS as I, solid } from './gear.js';
import { Limb } from './limb.js';
import { Screen } from './screen.js';

const SHELL = tint(0, 58, 100);
const DEEP = tint(8, 82, 100);
const PALE = tint(0, 22, 62);
const JOINT = tint(38, 26, 24);
const COFFEE = tint(40, 75, 90);

const trunkF = (x, y, z) => {
  const f = smin(
    egg(x, y, z, 0, -0.06, 0, 0.225, 0.215, 0.19),
    egg(x, y, z, 0, 0.13, 0, 0.17, 0.17, 0.145),
    0.13,
  );
  return smin(f, bone(x, y, z, 0, 0.2, 0, 0, 0.3, 0, 0.07, 0.06), 0.03);
};
// a round tummy with a small lamp in it, drawn on
const TUMMY = `vec2 q=(vP.xy-vec2(0.,-.02))/vec2(.135,.165);float w=1.-length(q);if(vP.z>0.&&w>0.){c=vec3(${PALE.join(',')});if(w<.07)K=1.;vec2 l=abs(vP.xy-vec2(0.,-.01));if(l.x<.022&&l.y<.052){c=vec3(.3,0.,.35);flt=1.;if(l.x>.013||l.y>.042)K=1.;}}`;

let kit; // made once, used in every panel
const pieces = () =>
  (kit ??= {
    trunk: P(blob(trunkF, [-0.3, -0.32, -0.25], [0.3, 0.38, 0.25], 0.022), SHELL, { id: 53 }),
    head: merge([
      P(box(0.8, 0.62, 0.6, 0.17, 5), SHELL, { id: 51, line: 1.15 }),
      P(at(box(0.68, 0.5, 0.08, 0.035, 3), 0, 0, 0.285), PALE, { id: 52 }),
      ...[-1, 1].flatMap((s) => [
        P(at(can(0.15, 0.17, 0.09, 26), s * 0.42, -0.01, -0.02, 0, 0, s * -Math.PI * 0.5), DEEP, { id: 61 }),
        P(at(can(0.085, 0.095, 0.06, 22), s * 0.485, -0.01, -0.02, 0, 0, s * -Math.PI * 0.5), PALE, {
          id: 62,
        }),
      ]),
      P(at(can(0.05, 0.07, 0.06, 14), -0.17, 0.32, -0.02), I.steel, { id: 63 }),
      P(at(can(0.1, 0.12, 0.08, 18), 0, -0.33, 0), JOINT, { id: 64 }),
    ]),
    tip: P(box(0.15, 0.15, 0.15, 0.035, 3), SHELL, { id: 65 }),
    mug: merge([
      P(at(can(0.105, 0.09, 0.17, 24), 0, 0, 0), tint(0, 4, 16), { id: 66 }),
      P(at(can(0.088, 0.088, 0.012, 22), 0, 0.083, 0), COFFEE, { id: 67, dark: 0.6 }),
      P(at(ring(0.055, 0.017, 18, 7), 0.12, 0, 0), tint(0, 4, 16), { id: 66 }),
    ]),
    steam: P(ball(1, 12, 9), [0, 0, 0], { id: 68, line: 0.7 }),
  });

const PUFFS = 3;
export class Robot extends Figure {
  constructor() {
    const k = pieces();
    super({
      body: k.trunk,
      sleeve: SHELL,
      trouser: DEEP,
      shoe: DEEP,
      sole: I.steel,
      arm: [0.062, 0.055, 0.058, 0.2],
      leg: [0.085, 0.075, 0.08, 0.16],
      shoulder: 0.18,
      neck: 0.31,
    });
    this.body.material = pen({ frag: TUMMY });
    this.head.position.set(0, 0.35, 0.02);
    this.screen = new Screen({ w: 0.29, h: 0.2, eye: [0.052, 0.118, 0.118] });
    this.screen.mesh.position.set(0, 0, 0.33);
    this.aerial = new Limb(I.steel, { id: 69, len: 0.3 }, 10, 7);
    this.tip = solid(k.tip);
    this.head.add(solid(k.head), this.screen.mesh, this.aerial.mesh, this.tip);
    this.#cup(k);
    this.pose();
  }
  #cup(k) {
    this.mug = new T.Group();
    this.mug.add(solid(k.mug));
    this.steam = Array.from({ length: PUFFS }, () => solid(k.steam));
    this.mug.add(...this.steam);
    this.mug.visible = false;
    this.add(this.mug);
  }
  feel(face) {
    this.screen.set(face);
  }
  // the bent aerial: it is always a little late
  trail(wind, wave) {
    const sway = Math.sin(wave * 2) * 0.05;
    const end = V(-0.27 + wind.x * 0.16 + sway, 0.66 + wind.y * 0.1, -0.03 + wind.z * 0.16);
    this.aerial.set(V(-0.17, 0.33, -0.02), V(-0.13 + wind.x * 0.02, 0.56, -0.02), end, 0.02, 0.018, 0.018, 0);
    this.tip.position.copy(end);
    this.tip.rotation.set(0.1, 0.3, 0.35 - wind.x * 0.4 - sway * 3);
  }
  /* a mug in his left or right hand, held level whatever the arm does. t: time, for the steam */
  carry(i, t = 0) {
    this.mug.visible = i !== null;
    if (i === null) return;
    this.mug.position.copy(this.hands[i].position).add(a.set(i ? 0.02 : -0.02, 0.05, 0.1));
    this.steam.forEach((m, n) => {
      const k = (t * 0.55 + n / PUFFS) % 1;
      m.position.set(0.1 + 0.03 * Math.sin(k * 6 + n), 0.12 + k * 0.24, 0.02);
      m.scale.setScalar(Math.max(0.001, 0.04 * Math.sin(k * Math.PI)));
    });
  }
}
const a = V();
