/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb: the studio's mark, with legs and somewhere to be.
import { printed } from '../story.js';
import * as T from '../kit/three.min.js';
import { apps } from '../apps.js';
import { mark } from '../panels/lettering.js';
import { at, ball, box, can, ring, V } from '../kit/geo.js';
import { clamp, TAU } from '../kit/shape.js';
import { merge, P, pen, tint } from '../pen.js';
import { INKS, solid } from './gear.js';
import { boot } from './gloves.js';
import { Limb } from './limb.js';

export class Bomb extends T.Group {
  constructor(dress = true) {
    super();
    this.dress = dress;
    const I = INKS;
    this.core = new T.Group();
    this.add(this.core);
    this.u = { uGrin: { value: 0 }, uHot: { value: 0 } };
    this.ball = solid(
      P(ball(0.3, 44, 30), I.black, { dark: 1, id: 81, line: 1.15 }),
      pen({
        key: 'bomb',
        uniforms: this.u,
        head: 'uniform float uGrin,uHot;float sd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));}',
        frag: 'if(vP.z>0.){vec2 q=vP.xy;float d=min(min(sd(q,vec2(.075,.105),vec2(.015,.03)),sd(q,vec2(.015,.03),vec2(.085,-.015))),min(sd(q,vec2(.085,-.015),vec2(.03,-.075)),sd(q,vec2(.03,-.075),vec2(.06,-.13))));float w=.011+.018*uGrin*(1.-abs(q.y+.01)*5.);if(d<w){c=mix(vec3(0.),vec3(0.,.75*uGrin,uGrin),1.);dark=0.;flt=1.;}}c=mix(c,vec3(0.,.9,1.),uHot);dark=mix(dark,.35,uHot);',
      }),
    );
    this.core.add(
      this.ball,
      solid(
        merge([
          P(at(can(0.085, 0.1, 0.085, 22), 0.13, 0.28, 0, 0, 0, -0.42), I.steel, { id: 82, dark: 0.5 }),
          P(at(ring(0.088, 0.02, 24, 8), 0.147, 0.318, 0, Math.PI / 2, 0, -0.42), I.steel, {
            id: 83,
            dark: 0.3,
          }),
        ]),
      ),
    );
    this.fuse = new Limb(tint(0, 14, 40), { id: 84, len: 0.3 }, 14, 7);
    this.core.add(this.fuse.mesh);
    const L = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.1;
      L.push(
        P(at(box(0.06, 0.13, 0.05, 0.02, 2), 0, 0.078, 0).rotateZ(a), tint(0, 0, 10), { id: 85, flat: 1 }),
      );
    }
    this.star = solid(merge(L));
    this.core.add(this.star);
    this.rays = new T.Group();
    const R = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.35,
        r = i % 2 ? 0.3 : 0.24;
      R.push(
        P(at(new T.ConeGeometry(0.016, r * 0.55, 5), 0, r, 0).rotateZ(a), i % 2 ? I.orange : I.scarf, {
          flat: 1,
          id: 86,
          line: 0.5,
        }),
      );
    }
    this.rays.add(solid(merge(R)));
    this.core.add(this.rays);
    this.legs = [0, 1].map((i) => new Limb(tint(30, 20, 20), { id: 87 + i, len: 0.2, dark: 0.8 }, 8, 8));
    this.boots = [0, 1].map(() => {
      const m = boot();
      m.scale.setScalar(0.82);
      return m;
    });
    this.add(...this.legs.map((l) => l.mesh), ...this.boots);
    this.parts = [...this.core.children];
    this.run(0);
  }
  // t: steps taken. walk: 0 stands, 1 runs. burn: fuse left, 1 to 0
  run(
    t = 0,
    {
      walk = 1,
      burn = 1,
      roll = 0,
      grin = 0,
      hot = 0,
      lit = 1,
      spin = 0,
      hop = 0,
      legs = true,
      tilt = 0,
    } = {},
  ) {
    const y = 0.47 + walk * 0.05 * Math.abs(Math.sin(t * Math.PI)) + hop;
    this.core.position.set(0, legs ? y : 0.3 + hop, 0);
    this.core.rotation.set(0, 0, roll + tilt + walk * 0.13 * Math.sin(t * Math.PI));
    this.u.uGrin.value = grin;
    this.u.uHot.value = hot;
    const chosen = this.dress && printed() ? apps.app : null;
    if (chosen !== this.chosen) {
      this.chosen = chosen;
      if (chosen) {
        if (!this.die) {
          this.die = mark(chosen, { a: tint(0, 5, 85), b: tint(0, 76, 100), side: tint(100, 65, 0) });
          this.core.add(this.die);
        } else this.die.print(chosen);
      }
      if (this.die) this.die.visible = !!chosen;
      for (const piece of this.parts) piece.visible = !chosen;
    }
    if (chosen) {
      this.star.position.set(0.16, 0.3, 0.06);
      this.die.scale.setScalar(0.88);
      this.die.position.set(0, 0.04 + 0.022 * Math.sin(spin * 1.7), 0);
      this.die.rotation.y = -this.rotation.y * 0.62;
      this.die.rotation.z = chosen.motion === 'orbit' ? 0.14 * Math.sin(spin * 1.45) : 0;
    } else {
      const f = clamp(burn, 0.05, 1),
        A = V(0.15, 0.33, 0),
        E = V(0.15 + 0.17 * f, 0.36 + 0.2 * f, 0.03),
        K = V(0.13 + 0.05 * f, 0.36 + 0.2 * f, 0);
      this.fuse.set(A, K, E, 0.024, 0.022, 0.02, 0);
      this.star.position.copy(E);
      this.star.rotation.z = spin;
      this.star.visible = lit > 0;
      this.star.scale.setScalar(lit * (0.9 + 0.1 * Math.sin(spin * 3)));
      this.rays.position.copy(E);
      this.rays.visible = lit > 0.5;
      this.rays.rotation.z = Math.floor(spin * 2) * 1.1;
      this.rays.scale.setScalar(0.75 + 0.35 * ((Math.floor(spin * 2.7) * 0.618) % 1));
    }
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        ph = t * Math.PI + i * Math.PI,
        fx = s * 0.1 + walk * 0.0,
        fz = walk * 0.2 * Math.cos(ph),
        fy = 0.085 + walk * 0.16 * Math.max(0, Math.sin(ph)),
        F = V(fx, fy + hop, fz),
        H = V(s * 0.1, y - 0.24, 0),
        b2 = this.boots[i];
      b2.visible = this.legs[i].mesh.visible = legs;
      b2.position.copy(F);
      b2.rotation.set(walk * 0.55 * Math.max(0, Math.sin(ph)) * Math.sign(Math.cos(ph)) * -1, s * 0.2, 0);
      this.legs[i].set(
        H,
        V((H.x + F.x) / 2, (H.y + F.y) / 2, (H.z + F.z) / 2 + 0.06),
        V(fx, F.y + 0.08, fz - 0.02),
        0.035,
        0.03,
        0.035,
        0,
      );
    }
  }
}
