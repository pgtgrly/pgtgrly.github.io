/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens when you touch things.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { Sparks } from '../kit/nature.js';
import { VX } from './village.js';
import { spot } from './shop.js';
const p = V(),
  pl = new T.Plane(),
  box = new T.Box3(),
  lo = V(),
  hi = V();
export class Touch {
  constructor(w, part) {
    this.w = w;
    this.sp = new Sparks(w, 1600, { stretch: 0.03, gravity: -7, drag: 0.5, glow: false });
    this.sp.mesh.userData.noMirror = true;
    part.group.add(this.sp.mesh);
    this.water = 0;
    this.off = new Set();
    this.say = document.querySelector('.say');
    w.every((dt) => this.update(dt));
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
  cars(r, list, y = 0) {
    let best = null,
      d = 70;
    for (const c of list || [])
      for (const q of c.list) {
        const s = c.parked ? 2.5 : 2.6,
          k = this.hit(r, [q.x - 1.05, y, q.z - s], [q.x + 1.05, y + 1.6, q.z + s]);
        if (k < d) {
          d = k;
          best = [q, c];
        }
      }
    return best;
  }
  tap(r, u) {
    const { w } = this,
      N = w.noise;
    if (u < 1.7 && u > 0.35) {
      const [a, e, l, h] = w.shop.win,
        A = spot(a, l, 0),
        B = spot(e, h, -1.7);
      if (
        this.hit(
          r,
          [Math.min(A[0], B[0]), l, Math.min(A[2], B[2])],
          [Math.max(A[0], B[0]), h, Math.max(A[2], B[2])],
        ) < 14
      ) {
        const q = p.clone(),
          lx = q.z + 44;
        if (lx > w.win.palAt.x - 0.5) {
          w.win.hop = 1.4;
          N?.hop();
        } else w.win.light();
        return true;
      }
    }
    if (u < 1.7) {
      pl.setComponents(0, 0, 1, -1.5);
      if (u < 0.8 && r.intersectPlane(pl, p)) {
        let best = -1,
          d = 1.15;
        w.bulbs.forEach((b, i) => {
          if (b[3] > 89) return;
          const k = Math.hypot(b[0] - p.x, b[1] - p.y);
          if (k < d) {
            d = k;
            best = i;
          }
        });
        if (best >= 0) {
          this.letter(w.bulbs[best][3]);
          return true;
        }
      }
      const f = this.cars(r, [w.cars, w.parked]);
      if (f) {
        N?.horn(f[1].parked);
        if (!f[1].parked) {
          f[0].pull = 1;
          setTimeout(() => (f[0].pull = 0), 1600);
        }
        return true;
      }
      if (this.hit(r, [-19.1, 0, -9.6], [-18, 1.1, -8.4]) < 60) {
        this.water = 6;
        N?.splash();
        return true;
      }
      if (this.hit(r, [-19.2, 2.1, 2.9], [-18.1, 3.1, 4.1]) < 60) {
        N?.click();
        this.tell('That button has never done anything.');
        return true;
      }
      for (const b of w.flock.all)
        if (r.distanceSqToPoint(b.p) < 1.4) {
          w.flock.scare(b.p.x, b.p.y, b.p.z, 9);
          N?.wings();
          return true;
        }
    } else if (u < 2.56) {
      if (w.rat && r.distanceSqToPoint(w.rat.p) < 0.5) {
        w.rat.run();
        this.tell('He was here first.');
        return true;
      }
      const T0 = w.train;
      if (T0 && this.hit(r, [-29, -6.4, T0.z - T0.length], [-25.8, -3, T0.z]) < 90) {
        T0.call((T0.now + 1) % T0.names().length);
        return true;
      }
    } else {
      const f = this.cars(r, [w.parked2, w.cab]);
      if (f) {
        if (f[1] === w.cab) {
          this.ride();
          return true;
        }
        this.snow(f[0].x, 1.35, f[0].z, 1, 2.2, 160);
        N?.flump();
        return true;
      }
      for (const [x, z] of w.trees) {
        const k = V(VX + x, 4.2, z);
        if (r.distanceSqToPoint(k) < 5) {
          this.snow(k.x, 4.6, k.z, 1.7, 1.7, 240, -1);
          N?.flump();
          return true;
        }
      }
    }
  }
  letter(k) {
    const { w } = this,
      A = w.bulbOn;
    if (this.off.has(k)) this.off.delete(k);
    else this.off.add(k);
    w.bulbs.forEach((b, i) => {
      if (b[3] === k) A.array[i] = this.off.has(k) ? 0 : 1;
    });
    A.needsUpdate = true;
    w.noise?.zap();
    if (this.off.size > 9) {
      this.off.clear();
      setTimeout(() => {
        w.bulbs.forEach((b, i) => (A.array[i] = 1));
        A.needsUpdate = true;
        w.hue.value = 1;
        w.noise?.back();
        setTimeout(() => (w.hue.value = 0), 9000);
      }, 900);
    }
  }
  snow(x, y, z, a, b, n, v = 1) {
    const r = Math.random;
    for (let i = 0; i < n; i++)
      this.sp.add(
        x + (r() - 0.5) * 2 * a,
        y + r() * 0.4,
        z + (r() - 0.5) * 2 * b,
        (r() - 0.5) * 1.2,
        r() * 1.6 * v,
        (r() - 0.5) * 1.2,
        0.8 + r() * 0.9,
        0.02 + r() * 0.05,
        0.85,
        0.9,
        1,
      );
  }
  update(dt) {
    if (this.water <= 0) return;
    this.water -= dt;
    const r = Math.random,
      k = Math.min(1, this.water);
    for (let i = 0; i < 26 * k; i++)
      this.sp.add(
        -18.6,
        0.58,
        -8.8,
        (r() - 0.5) * 0.9 - 1.4,
        1.9 + r() * 1,
        3.6 + r() * 1.6,
        1.1,
        0.02 + r() * 0.035,
        0.55,
        0.62,
        0.72,
      );
  }
  ride() {
    const go = () => scrollTo({ top: 0, behavior: 'instant' }),
      c = document.querySelector('.wipe');
    this.w.noise?.horn();
    if (!c || this.w.still) return go();
    c.classList.add('go');
    setTimeout(go, 620);
    setTimeout(() => c.classList.remove('go'), 1500);
  }
}
