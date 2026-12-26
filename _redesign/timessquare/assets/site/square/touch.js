/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens when you touch things.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { Sparks } from '../kit/nature.js';
import { WALL } from './place.js';
const p = V(),
  box = new T.Box3(),
  lo = V(),
  hi = V();
export class Touch {
  constructor(w) {
    this.w = w;
    this.sp = new Sparks(w, 900, { stretch: 0.03, gravity: -7, drag: 0.5, glow: false });
    this.sp.mesh.userData.noMirror = true;
    w.scene.add(this.sp.mesh);
    this.water = 0;
    this.say = document.querySelector('.say');
    w.every((dt) => this.update(dt));
    w.bump = (x, z) => this.splash(x, z);
  }
  tell(s) {
    if (!this.say) return;
    this.say.textContent = s;
    this.say.classList.add('on');
    clearTimeout(this.h);
    this.h = setTimeout(() => this.say.classList.remove('on'), 3200);
  }
  hit(r, a, b) {
    box.set(lo.set(...a), hi.set(...b));
    return r.intersectBox(box, p) ? p.distanceTo(r.origin) : Infinity;
  }
  tap(r, u) {
    const { w } = this,
      N = w.noise,
      L = w.name.pick(r);
    if (L && u < 0.8) {
      if (!L.mode) {
        w.name.knock(L);
        N?.pop();
      }
      return true;
    }
    if (r.distanceSqToPoint(p.set(0, w.drop.y, w.drop.z)) < w.drop.rad ** 2) {
      document.querySelector('[data-drop]')?.click();
      return true;
    }
    const S = w.studio,
      F = w.display,
      d = this.hit(r, [WALL - 6, S.lo, S.z - S.w / 2], [WALL, S.hi, S.z + S.w / 2]);
    if (d < 90) {
      if (p.z < S.z) {
        F.hop = 2;
        N?.hop();
      } else F.light();
      return true;
    }
    const s = p.set(w.suit.position.x, 1.1, w.suit.position.z);
    if (r.distanceSqToPoint(s) < 1) {
      this.tell('There is somebody in there.');
      N?.hop();
      return true;
    }
    let best = null,
      far = 90;
    for (const q of w.cars.list) {
      const k = this.hit(r, [q.x - 1.05, 0, q.z - 2.6], [q.x + 1.05, 1.6, q.z + 2.6]);
      if (k < far) {
        far = k;
        best = q;
      }
    }
    if (best) {
      N?.horn();
      best.pull = 1;
      setTimeout(() => (best.pull = 0), 1600);
      return true;
    }
    if (this.hit(r, [11.5, 0, -9.5], [12.5, 1.1, -8.5]) < 60) {
      this.water = 6;
      N?.splash();
      return true;
    }
    for (const b of w.flock.all)
      if (r.distanceSqToPoint(b.p) < 0.8) {
        w.flock.scare(b.p.x, b.p.y, b.p.z, 9);
        N?.wings();
        return true;
      }
    // any of the big screens: the next picture
    const C = w.stuff.u.uSc.value,
      B = w.stuff.u.uSn.value;
    let k = -1,
      t0 = 1e9;
    for (let i = 3; i < C.length; i++) {
      const c = C[i],
        n = B[i],
        dn = r.direction.x * n.x + r.direction.z * n.y;
      if (dn > -0.01 || c.y < -100) continue;
      const t = ((c.x - r.origin.x) * n.x + (c.z - r.origin.z) * n.y) / dn;
      if (t < 0 || t > t0) continue;
      const x = r.origin.x + r.direction.x * t - c.x,
        y = r.origin.y + r.direction.y * t - c.y,
        z = r.origin.z + r.direction.z * t - c.z;
      if (Math.abs(x * n.y - z * n.x) < c.w && Math.abs(y) < n.z) {
        k = i;
        t0 = t;
      }
    }
    if (k >= 0) {
      w.swap(k);
      N?.zap();
      return true;
    }
  }
  splash(x, z) {
    const r = Math.random;
    for (let i = 0; i < 120; i++) {
      const a = r() * 6.28,
        v = 2 + r() * 5;
      this.sp.add(
        x + Math.cos(a) * 1.6,
        0.1,
        z + Math.sin(a) * 1.6,
        Math.cos(a) * v,
        1 + r() * 4,
        Math.sin(a) * v,
        0.5 + r() * 0.6,
        0.02 + r() * 0.03,
        0.6,
        0.55,
        0.65,
      );
    }
    this.w.flock.scare(x, 1, z, 30);
  }
  update(dt) {
    if (this.water <= 0) return;
    this.water -= dt;
    const r = Math.random,
      k = Math.min(1, this.water);
    for (let i = 0; i < 26 * k; i++)
      this.sp.add(
        12,
        0.7,
        -8.8,
        (r() - 0.5) * 0.9 - 3,
        1.9 + r(),
        -(1 + r() * 1.6),
        1.1,
        0.02 + r() * 0.035,
        0.6,
        0.55,
        0.65,
      );
  }
}
