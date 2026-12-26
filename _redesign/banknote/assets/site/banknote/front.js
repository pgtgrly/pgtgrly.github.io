/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front: his name, and an octopus that has its arms round it.
import { M4, gl, mix, smooth } from './gl.js';
import * as F from './octopus.js';
import { Side } from './side.js';

export class Front extends Side {
  constructor(cx, plan, hear) {
    super(cx);
    this.plan = plan;
    this.hear = hear;
    this.scare = -1;
    const P = plan.octo,
      k = P.k,
      o = (this.octo = new F.Octopus(P));
    this.arms = this.mesh({ v: o.v, i: o.i }, true);
    this.cups = this.mesh({ v: o.cv, i: o.ci }, true);
    this.arms1 = this.put({ mesh: this.arms, skin: 1 });
    this.put({ mesh: this.cups, halo: 0, line: 0.7 });
    this.head = this.put({ mesh: this.mesh(o.body), skin: 1 });
    const E = F.eye(k);
    this.eyes = [-1, 1].map((s) =>
      Object.assign(this.put({ mesh: this.mesh(E), halo: 0, line: 0.9 }), { s }),
    );
    this.bug = this.put({ mesh: this.mesh(F.scarab()), halo: 2, ink: [0, 0, 1, 1] });
    this.look = [0, 0];
    this.wild = 0;
    this.walk = 0;
    this.step(0, 0, {});
  }
  step(t, dt, hand) {
    const { plan, octo } = this,
      P = plan.octo,
      k = P.k;
    this.wild *= Math.exp(-dt * 0.55);
    this.arms1.skin = this.head.skin = 1 + this.wild * 2.2;
    if (this.wave) {
      this.wave *= Math.exp(-dt * 0.9);
      if (this.wave < 0.03) {
        this.wave = 0;
        this.fresh = true;
      }
    }
    octo.step(t + this.wild, this.wild);
    this.arms.put(octo.v);
    this.cups.put(octo.cv);
    const br = 1 + Math.sin(t * 1.1) * 0.018,
      body = M4.all(
        M4.move(P.at[0], P.at[1], P.at[2]),
        M4.rz(P.lean + Math.sin(t * 0.5) * 0.035),
        M4.rx(-0.12),
        M4.size(br, 2 - br, br),
      );
    this.head.m = body;
    const c = M4.at(body, 0, -68 * k, 40 * k),
      dx = (hand.x ?? c[0]) - c[0],
      dy = (hand.y ?? c[1] - 60) - c[1],
      l = Math.hypot(dx, dy) || 1,
      f = Math.min(1, l / 260);
    this.look[0] = mix(this.look[0], (dx / l) * f, 1 - Math.exp(-dt * 6));
    this.look[1] = mix(this.look[1], (dy / l) * f, 1 - Math.exp(-dt * 6));
    const blink = Math.pow(Math.max(0, Math.sin(t * 0.53 + 3.4)), 90);
    for (const e of this.eyes)
      e.m = M4.all(
        body,
        M4.move(e.s * 43 * k, -67 * k, 58 * k),
        M4.ry(this.look[0] * 0.55),
        M4.rx(-this.look[1] * 0.5),
        M4.rz(-P.lean),
        M4.size(1, 1 - 0.85 * blink, 1),
      );
    const [bx, by, bk] = plan.scarab,
      s = this.scare;
    let far = 0,
      face = 0.5 + Math.sin(t * 0.35) * 0.05;
    if (s >= 0) {
      this.scare = s > 6.4 ? -1 : s + dt;
      far = smooth(0.05, 1.3, s) - smooth(4, 6.2, s);
      face =
        mix(0.5, -2.1, smooth(0, 0.25, s)) +
        (s > 3 ? Math.PI * (1 - smooth(5.9, 6.4, s)) + 2.6 * smooth(5.9, 6.4, s) : 0) +
        Math.sin(t * 34) * 0.1;
    }
    this.bug.m = M4.all(M4.move(bx + far * 420 * bk, by - far * 260 * bk, 10), M4.rz(face), M4.size(bk));
  }
  // a poke: the beetle runs off the sheet and comes back when it is safe, and the octopus loses its temper and shakes the lace
  tap(x, y, still) {
    const [bx, by, bk] = this.plan.scarab,
      { at, k } = this.plan.octo;
    if (still) return false;
    if (Math.hypot(x - bx, y - by) < 74 * bk + 14) {
      if (!(this.scare >= 0)) this.scare = 0;
      return true;
    }
    if (Math.hypot(x - at[0], y - at[1]) < 210 * k) {
      this.wild = 1;
      this.wave = 0.8;
      this.hear?.drip();
      return true;
    }
    return false;
  }
  draw(R, common) {
    const { title } = this.cx.cut,
      p = this.plan,
      T = this.cx.name;
    gl.enable(gl.DEPTH_TEST);
    title.use(common, {
      uR: R,
      uBox: [p.x, p.y, T.W / 2 + p.deep + 20, T.H / 2 + p.deep + 26],
      uType: T.tex,
      uTypeS: [T.W, T.H],
      uArch: p.arch,
      uFat: p.fat,
      uDeep: p.deep,
      uDim: 1,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    super.draw(R, common);
  }
}
