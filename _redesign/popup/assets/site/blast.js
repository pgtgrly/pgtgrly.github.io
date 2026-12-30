/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bang: the bomb turns to confetti, which hangs, comes down on the page, and puts itself back together.
import * as T from './kit/three.min.js';
import { V, Many, join } from './kit/geo.js';
import { TAU, clamp, mix, rng, smooth } from './kit/shape.js';
import { M, N4, PI } from './pop.js';
import { card, rect } from './paper.js';

const HUES = ['#ff5a1f', '#ff5a1f', '#ffd465', '#c0f79e', '#f4f0e6', '#ff8a4f'],
  REST = 3.6, // so long it lies there before it goes back
  STAY = 160; // no more than this many bits are left lying about
const bit = () => card(rect(-0.11, -0.075, 0.22, 0.15), '#ffffff', { t: 0.012, edge: '#fff' });

// where each bit belongs when the bomb is whole: a share for the disc, the bomb, and the fuse
function place(k, r, i, { DISC, BOMB, ROUND }) {
  if (k < 0.5) {
    const a = r() * TAU,
      q = Math.sqrt(r()) * 4.7;
    return [Math.cos(a) * q, DISC + Math.sin(a) * q, 0.1, q > 4.12 ? '#f4f0e6' : '#ff5a1f'];
  }
  if (k < 0.86) {
    const a = r() * PI,
      u = r() * 2 - 1,
      q = Math.sqrt(1 - u * u) * ROUND;
    return [Math.cos(a) * q, BOMB + u * ROUND, Math.sin(a) * q, r() < 0.3 ? '#3b3e47' : '#1b1c21'];
  }
  return [1.6 + r() * 2.8, 6.6 + r() * 2.2, 1.2, r() < 0.5 ? '#f4f0e6' : HUES[i % 6]];
}

// a few bits that land on somebody and stay until he is touched
export function crumbs(p, on, spread, seed) {
  const r = rng(seed),
    m = p.mesh(
      join(
        Array.from({ length: 11 }, (_, i) =>
          card(rect(-0.13, -0.09, 0.26, 0.18), HUES[i % 6], { t: 0.014, edge: HUES[i % 6] })
            .rotateX(PI / 2 + (r() - 0.5) * 0.7)
            .rotateY(r() * 6)
            .translate(...spread(r)),
        ),
      ),
    ),
    o = { lie: false, fly: 0 };
  p.each((f, dt) => {
    if (!o.lie && o.fly < 1) o.fly = Math.min(1, o.fly + dt * 1.6);
    m.visible = o.lie || o.fly < 1;
    if (o.lie) o.fly = 0;
    const s = 1 - o.fly;
    m.matrix
      .copy(on())
      .multiply(N4.makeTranslation(0, Math.sin(o.fly * PI) * 1.2, 0))
      .multiply(M.makeScale(mix(1.8, 1, s), Math.max(s, 0.01), mix(1.8, 1, s)));
  });
  o.fly = 1;
  return o;
}

export class Blast {
  constructor(p, w, bomb, z, words, low) {
    // words: from here to the front there is something to read, and nothing stays lying on it
    // low: how far the mark is under the page, 0 to 1, while another app has the spread
    Object.assign(this, { p, w, bomb, z, words, low });
    this.edge = (w.PH / 2 - p.Z0) / p.S;
    const N = w.phone ? 1500 : 3000,
      r = (this.r = rng(5)),
      K = bomb.K;
    this.bits = new Many(bit(), w.paperTint, N, { colours: true });
    this.bits.mesh.castShadow = true;
    p.group.add(this.bits.mesh);
    this.home = Array.from({ length: N }, (_, i) => {
      const [x, y, z, c] = place(i / N, r, i, bomb);
      this.bits.put(0, 0, 0, 0, 0, 0, 0);
      this.bits.tint(i, new T.Color(c));
      return {
        h: V(x * K, y * K, z * K),
        p: V(),
        v: V(),
        q: [r() * TAU, r() * TAU, r() * TAU],
        w: [(r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 9],
        d: r(),
        end: V(),
        fall: 0.7 + r() * 0.7,
        stray: r() < 0.06, // one of the few that come down on the words
      };
    });
    this.bits.done();
    this.bits.mesh.visible = false;
    this.left = new Many(bit(), w.paperTint, STAY, { colours: true });
    this.left.clear();
    this.left.done();
    p.group.add(this.left.mesh);
  }
  // to where a bit belongs, as the fold stands now
  leaf(b) {
    return b.h.x < 0 ? this.bomb.v.s.L : this.bomb.v.s.R;
  }
  go() {
    const { r, z, bomb } = this,
      away = V(),
      low = V(0, bomb.BOMB * bomb.K - 1.4, z - 0.6);
    for (const b of this.home) {
      b.p.copy(b.h).applyMatrix4(this.leaf(b));
      away.copy(b.p).sub(low).normalize();
      const k = 9 + r() * 19;
      b.v.set(away.x * k + (r() - 0.5) * 7, away.y * k * 0.75 + 5 + r() * 9, away.z * k * 0.8 + 2 + r() * 9);
      if (!b.stray) b.v.z *= 0.45;
      b.down = false;
    }
  }
  // a draught clears the words: what lies on them slides off over the front edge
  sweep(b, dt) {
    const { p, words } = this;
    if (b.p.z < words || p.when < 0.95 + b.d * 0.3) return;
    b.v.z = Math.min(26, (b.v.z || 0) + 60 * dt);
    b.p.z += b.v.z * dt;
    b.p.x += b.p.x * 0.5 * dt;
    b.q[2] += b.w[2] * 0.4 * dt;
    if (b.p.z > this.edge) {
      b.v.y -= 26 * dt;
      b.p.y = Math.max(-1.1 / p.S, b.p.y + b.v.y * dt);
    }
    b.end.copy(b.p);
  }
  drop(b, dt) {
    const { p, w } = this,
      over = Math.abs(b.p.x) < w.PW / p.S && Math.abs(b.p.z + p.Z0 / p.S) < w.PH / 2 / p.S,
      ground = over ? 0.03 + b.d * 0.05 : -1.1 / p.S;
    b.v.multiplyScalar(Math.exp(-dt * 1.9));
    b.v.y -= 15 * dt * b.fall;
    b.v.x += Math.sin(p.when * 7 + b.d * 40) * 9 * dt;
    b.v.z += Math.cos(p.when * 6 + b.d * 30) * 9 * dt;
    // most of it stays behind the words
    if (b.p.z > this.words - 1.2) b.v.z -= b.stray ? 0 : 90 * dt;
    if (b.stray && p.when > 0.6) b.v.y -= 30 * dt;
    b.p.addScaledVector(b.v, dt);
    for (let j = 0; j < 3; j++) b.q[j] += b.w[j] * dt * (0.3 + Math.min(1, b.v.length() * 0.2));
    if (b.p.y < ground) {
      b.p.y = ground;
      b.down = true;
      b.q[0] = PI / 2;
      b.q[1] = 0;
      b.v.set(0, 0, 0);
    }
    b.end.copy(b.p);
  }
  step(dt) {
    const { p, bits, bomb } = this,
      gone = p.state === 'gone',
      s = gone ? smooth(0, 0.07, p.when) * (1 - smooth(0.22, 0.5, p.when)) : 0,
      mid = bomb.DISC * bomb.K,
      Y = V();
    const low = Math.max(0, this.low());
    for (const m of bomb.all) {
      m.visible = !gone && low < 0.99;
      m.matrix.elements[13] -= low * 12 * bomb.K;
    }
    bits.mesh.visible = gone;
    for (const m of bomb.flash) {
      m.visible = s > 0.01;
      if (m.visible)
        m.matrix
          .multiply(N4.makeTranslation(0, mid, 0))
          .multiply(M.makeScale(s, s, 1))
          .multiply(N4.makeTranslation(0, -mid, 0));
    }
    if (!gone) return false;
    this.home.forEach((b, i) => {
      const k = clamp((p.when - REST - b.d * 0.9) / 1.1);
      if (k <= 0) {
        if (b.down) this.sweep(b, dt);
        else this.drop(b, dt);
        bits.put(b.p.x, b.p.y, b.p.z, b.q[0], b.q[1], b.q[2], 1, 1, 1, i);
        return;
      }
      const e = k * k * (3 - 2 * k);
      Y.copy(b.h).applyMatrix4(this.leaf(b));
      bits.put(
        mix(b.end.x, Y.x, e),
        mix(b.end.y, Y.y, e) + Math.sin(k * PI) * (2 + b.d * 3),
        mix(b.end.z, Y.z, e),
        b.q[0] * (1 - e) + e * TAU,
        e * 6,
        b.q[2] * (1 - e),
        1,
        1,
        1,
        i,
      );
    });
    bits.done();
    if (p.when < REST + 2.1) return false;
    this.litter();
    return true;
  }
  // some of it never finds its way back
  litter() {
    const { left, home, words } = this;
    for (let i = 0, n = 0; i < home.length && n < 40 && left.mesh.count < STAY; i += 23) {
      const b = home[i],
        k = left.mesh.count;
      if (Math.abs(b.end.x) > 9 || b.end.z > words - 0.4 || !b.down) continue;
      left.put(b.end.x, 0.03, b.end.z, PI / 2, 0, b.q[2], 1, 1, 1, k);
      left.tint(k, new T.Color(HUES[k % 6]));
      left.mesh.count = k + 1;
      n++;
    }
    left.done();
  }
}
