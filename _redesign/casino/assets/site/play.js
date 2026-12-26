/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hand on the table: pushing chips, brushing the felt, swinging the lamp. And the rake, which tidies up behind you.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { V, at, box, can, join, mesh } from './kit/geo.js';
import { U, GAP } from './mats.js';
import { DISC, REST, LIVE, HELD } from './body.js';
import { TH } from './chips.js';
import { Deck } from './cards.js';
import { FACE } from './art.js';
import { wood, brass } from './stuff.js';
const PI = Math.PI,
  KEY = 'casino-table';

/* the felt remembers which way it was last brushed */
class Nap {
  constructor(w) {
    const c = (this.c = document.createElement('canvas'));
    c.width = 512;
    c.height = 256;
    this.x = c.getContext('2d');
    this.wide = 64;
    this.deep = 32;
    this.t = new T.CanvasTexture(c);
    this.t.minFilter = T.LinearFilter;
    this.t.generateMipmaps = false;
    this.t.flipY = false;
    U.uTrail.value = this.t;
    this.move(0);
    this.fade = 0;
  }
  move(i) {
    if (this.i === i) return;
    this.i = i;
    this.at = [i * GAP, i ? -1 : 2];
    const k = i ? 1 : 1.5;
    this.w = this.wide * k;
    this.d = this.deep * k;
    U.uTrailAt.value.set(this.at[0], this.at[1], 1 / this.w, 1 / this.d);
    this.x.clearRect(0, 0, 512, 256);
    this.t.needsUpdate = true;
  }
  brush(a, b, dx, dz, r = 0.75) {
    const q = (p) => [((p.x - this.at[0]) / this.w + 0.5) * 512, ((p.z - this.at[1]) / this.d + 0.5) * 256],
      l = Math.hypot(dx, dz);
    if (l < 0.02) return;
    const X = this.x,
      A = q(a),
      B = q(b),
      R = (r / this.w) * 512;
    X.lineCap = 'round';
    X.strokeStyle = `rgba(${Math.round(128 + (dx / l) * 110)},${Math.round(128 + (dz / l) * 110)},0,.34)`;
    for (const k of [1.25, 0.85]) {
      X.lineWidth = R * 2 * k;
      X.beginPath();
      X.moveTo(...A);
      X.lineTo(...B);
      X.stroke();
    }
    this.t.needsUpdate = true;
    this.used = true;
  }
  tick(dt) {
    if (!this.used || (this.fade += dt) < 2.5) return;
    this.fade = 0;
    const X = this.x;
    X.globalCompositeOperation = 'destination-out';
    X.fillStyle = 'rgba(0,0,0,.05)';
    X.fillRect(0, 0, 512, 256);
    X.globalCompositeOperation = 'source-over';
    this.t.needsUpdate = true;
  }
}

export class Play {
  constructor(w, say) {
    this.w = w;
    this.say = say;
    this.nap = new Nap(w);
    this.lamp = { x: 0, z: 0, vx: 0, vz: 0 };
    this.f = null;
    this.idle = 0;
    this.round = 0;
    this.jobs = [];
    w.swing = (s) => {
      this.lamp.vx += (Math.random() < 0.5 ? -1 : 1) * s;
      this.lamp.vz += (Math.random() - 0.5) * s;
    };
    const B = w.chips.T;
    B.push.push((B, h) => this.finger(B, h));
    B.floor = (x, z) => (z < -29.4 ? 0.9 : 0);
    B.heard = (a, b, v, x) => {
      if (Math.abs(x - w.P.x) < 60)
        w.click?.(
          B.kind[a] === DISC
            ? b < 0
              ? 'felt'
              : 'clay'
            : B.half[a * 3 + 1] < 0.1
              ? 'card'
              : b < 0
                ? 'die'
                : 'clay',
          clamp(v / 26),
          (x - w.A.x) / 30,
        );
    };
    B.lost = (i) => {
      const h = w.chips.homes[i];
      if (h) B.put(i, h.x, h.y, h.z, [0, 0, 0, 1]);
      else B.put(i, w.P.x, -9, 0);
    };
    this.rake();
    this.joker();
    this.trick();
  }
  /* pushing. The finger is a cone, so the top of a stack goes first and the stack spills */
  finger(B, h) {
    const f = this.f;
    if (!f || !f.down) return;
    f.px += f.vx * h;
    f.pz += f.vz * h;
    const s = Math.hypot(f.vx, f.vz);
    if (s < 0.4) return;
    B.near(f.px, f.pz, 2.4, (i) => {
      if (B.state[i] > LIVE) return;
      const a = i * 3,
        y = B.p[a + 1],
        dx = B.p[a] - f.px,
        dz = B.p[a + 2] - f.pz,
        d = Math.hypot(dx, dz) || 0.01,
        r =
          (B.kind[i] === DISC ? 1 : Math.max(B.half[a], B.half[a + 2]) * 0.9) +
          0.35 +
          Math.min(1.1, y * 0.28),
        over = r - d;
      if (over < 0 || y > 7) return;
      const nx = dx / d,
        nz = dz / d,
        want = Math.min(26, Math.max(0, f.vx * nx + f.vz * nz) + Math.min(6, over * 14)),
        have = B.v[a] * nx + B.v[a + 2] * nz;
      if (have < want) {
        B.wake(i);
        if (B.state[i] !== LIVE) return;
        const k = (want - have) * 0.8;
        B.v[a] += nx * k;
        B.v[a + 2] += nz * k;
        B.v[a + 1] += k * 0.05;
        B.w[a] += nz * k * 0.1;
        B.w[a + 2] -= nx * k * 0.1;
        B.calm[i] = 0;
      }
    });
  }
  point(p, down, dt) {
    const f = this.f;
    if (!p) {
      this.f = null;
      return;
    }
    if (!f) {
      this.f = { x: p.x, z: p.z, px: p.x, pz: p.z, vx: 0, vz: 0, down, t: performance.now() };
      return;
    }
    const now = performance.now(),
      e = Math.max(0.008, (now - f.t) / 1000);
    f.t = now;
    f.vx = clamp((p.x - f.px) / Math.max(e, 0.016), -70, 70);
    f.vz = clamp((p.z - f.pz) / Math.max(e, 0.016), -70, 70);
    if (down) this.nap.brush(V(f.x, 0, f.z), p, p.x - f.x, p.z - f.z);
    f.x = p.x;
    f.z = p.z;
    f.down = down;
    if (!down) {
      f.px = p.x;
      f.pz = p.z;
    }
  }
  lift() {
    if (this.f) {
      this.f.down = false;
      this.f.vx = this.f.vz = 0;
    }
  }
  poke(p) {
    const w = this.w,
      B = w.chips.T;
    let best = -1,
      d0 = 1.05;
    B.near(p.x, p.z, 1.6, (i) => {
      if (B.kind[i] !== DISC || B.state[i] > LIVE) return;
      const d = Math.hypot(B.p[i * 3] - p.x, B.p[i * 3 + 2] - p.z) - B.p[i * 3 + 1] * 0.04;
      if (d < d0) {
        d0 = d;
        best = i;
      }
    });
    if (best < 0) return false;
    const x = B.p[best * 3],
      z = B.p[best * 3 + 2],
      a = Math.atan2(z - p.z || 0.1, x - p.x || 0.1);
    B.near(x, z, 1.1, (i) => {
      if (B.kind[i] === DISC && Math.hypot(B.p[i * 3] - x, B.p[i * 3 + 2] - z) < 0.5) {
        const k = 7 + B.p[i * 3 + 1] * 17;
        B.kick(
          i,
          Math.cos(a) * k * (0.7 + Math.random() * 0.6),
          2 + Math.random() * 7,
          Math.sin(a) * k * (0.7 + Math.random() * 0.6),
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 14,
        );
      }
    });
    this.idle = 0;
    if (w.still) {
      for (let i = 0; i < 400 && B.live.length; i++) B.step(1 / 60);
      for (const i of [...B.live]) if (B.state[i] === LIVE) B.set(i, REST);
      w.chips.write(true);
    }
    return true;
  }

  /* the rake */
  rake() {
    const g = (this.R = new T.Group());
    g.add(
      mesh(
        join([
          wood(at(box(7.4, 0.8, 0.34, 0.12, 2), 0, 0.42, 0), '#8a4a22'),
          brass(at(box(7.44, 0.1, 0.36, 0.03, 1), 0, 0.07, 0), '#d9a24b', 0.18),
          brass(at(can(0.22, 0.27, 0.6, 14), 0, 0.7, -0.35, -1.2), '#d9a24b', 0.16),
          wood(at(can(0.13, 0.15, 60, 12), 0, 11.6, -28.3, -1.2), '#8a4a22'),
        ]),
        this.w.M.stuff,
      ),
    );
    g.visible = false;
    this.w.scene.add(g);
    this.rk = { t: 9, x: 0, z: 0 };
  }
  astray(any) {
    const { chips } = this.w,
      B = chips.T,
      out = [];
    chips.homes.forEach((h, i) => {
      if (!h || B.state[i] > (any ? LIVE : REST) || Math.abs(h.x - this.w.A.x) > 60) return;
      const a = i * 3;
      if (
        Math.hypot(B.p[a] - h.x, B.p[a + 2] - h.z) > 0.34 ||
        Math.abs(B.p[a + 1] - h.y) > 0.13 ||
        Math.abs(B.m[i * 9 + 4]) < 0.985
      )
        out.push(i);
    });
    return out;
  }
  tidy(any) {
    const { w } = this,
      B = w.chips.T,
      L = this.astray(any);
    if (!L.length) {
      this.round = 0;
      return;
    }
    let x = 0,
      z = 0;
    for (const i of L) {
      x += B.p[i * 3];
      z += B.p[i * 3 + 2];
    }
    this.rk = { t: 0, x: x / L.length, z: z / L.length, L, done: false };
    if (w.still) {
      this.gather(L, true);
      this.rk.t = 9;
    } else this.R.visible = true;
  }
  gather(L, now) {
    const { w } = this,
      B = w.chips.T,
      hard = now || L.length > 60 || ++this.round > 1;
    L.sort((a, b) => w.chips.homes[a].k - w.chips.homes[b].k);
    L.forEach((i, n) => {
      const h = w.chips.homes[i],
        q = [0, Math.sin(h.a / 2), 0, Math.cos(h.a / 2)];
      if (now) {
        B.set(i, REST);
        B.put(i, h.x, h.y, h.z, q);
        return;
      }
      this.jobs.push({
        t: h.k * 0.11 + (n % 23) * 0.012,
        f: () => {
          const a = i * 3,
            d = Math.hypot(B.p[a] - h.x, B.p[a + 2] - h.z);
          if (hard) {
            B.set(i, HELD);
            this.jobs.push({ t: 0.5, i, from: [B.p[a], B.p[a + 1], B.p[a + 2]], h, q });
          } else
            B.toss(
              i,
              h.x + (Math.random() - 0.5) * 0.06,
              h.y + 0.1,
              h.z + (Math.random() - 0.5) * 0.06,
              0.52 + Math.min(0.4, d * 0.012) + h.k * 0.012,
              { flips: Math.random() < 0.4 ? 1 : 0, spin: 2 },
            );
        },
      });
    });
    if (now) {
      w.chips.write(true);
      this.round = 0;
    }
  }
  /* a card that got under the edge of the table */
  joker() {
    const w = this.w,
      p = w.part({ to: 0.9 });
    this.jk = { D: new Deck(w, 1, p.group), out: 0, want: 0, x: w.tall ? 9 : 17.5 };
    this.showJoker();
  }
  showJoker() {
    const j = this.jk,
      e = j.out * j.out * (3 - 2 * j.out),
      f = smooth(0.45, 1, j.out),
      s = 1.25;
    j.at = V(j.x + e * 1.5, 0, mix(-31.0, -24.6, smooth(0, 0.6, j.out)));
    j.D.lay(
      0,
      j.at.x,
      0.03 + Math.sin(f * PI) * 2.0,
      j.at.z,
      0.16 + e * 0.3,
      PI * (1 - f),
      0,
      s,
      0,
      Math.sin(f * PI) * 0.25,
      FACE.joker,
      FACE.back + 0.1,
    );
  }
  /* two stacks that riffle themselves together when nobody is looking */
  trick() {
    const w = this.w,
      B = w.chips.T;
    this.tk = { t: 0, ids: [] };
    const c = w.chips,
      L = c.L;
    let X0 = L.w * 0.5 + 0.2,
      Z0 = L.h * 0.3;
    if (w.tall) {
      X0 = L.w * 0.1;
      Z0 = L.h * 0.5 + 46;
    } else
      for (let x = L.w * 0.5 - 3; x > L.w * 0.3; x -= 1)
        if (!c.stacks.some((s) => Math.abs(s.x - x) < 5.2 && Math.abs(s.z - L.h * 0.34) < 3.4)) {
          X0 = x - 1.15;
          Z0 = L.h * 0.34;
          break;
        }
    for (const s of [0, 1])
      for (let k = 0; k < 6; k++) {
        const i = B.add(DISC, [1, TH / 2, 1], X0 + s * 2.3, TH / 2 + k * TH, Z0, { state: HELD });
        c.paint(i, s ? 3 : 2, 0, 8, 0.3 + k * 0.1);
        c.homes[i] = null;
        this.tk.ids.push([i, s, k]);
      }
    this.tk.X = X0 + 1.15;
    this.tk.Z = Z0;
    c.mesh.count = Math.min(c.max, B.n);
    c.kind.needsUpdate = true;
  }

  pour() {
    const { w } = this,
      c = w.chips,
      B = c.T,
      W = c.L.w,
      r = Math.random;
    this.pouring = true;
    c.homes.forEach((h, i) => {
      if (!h || !h.k || i >= c.named || (w.phone && h.k < h.s.n - 2)) return;
      B.set(i, HELD);
      B.put(i, h.x, -40, h.z);
      this.jobs.push({
        t: 0.15 + (h.x / W + 0.5) * 2.0 + h.k * 0.15 + r() * 0.12,
        f: () => {
          B.put(
            i,
            h.x - 5 + (r() - 0.5) * 3,
            27 + r() * 4,
            h.z - 9 + (r() - 0.5) * 3,
            [r(), r(), r(), 1].map((v) => v / 1.6),
          );
          B.toss(i, h.x + (r() - 0.5) * 0.1, h.y + 0.1, h.z + (r() - 0.5) * 0.1, 0.66, {
            flips: 1 + Math.floor(r() * 2),
            spin: 3,
          });
          B.moved.add(i);
        },
      });
    });
    c.write(true);
  }
  remember() {
    try {
      const { chips } = this.w,
        B = chips.T,
        out = [];
      for (let i = 0; i < Math.min(chips.max, B.n) && out.length < 160; i++) {
        if (B.kind[i] !== DISC || B.state[i] !== REST) continue;
        const h = chips.homes[i],
          a = i * 3;
        if (h === null ? this.touched?.has(i) : Math.hypot(B.p[a] - h.x, B.p[a + 2] - h.z) > 0.34)
          out.push([
            i,
            ...[0, 1, 2].map((k) => +B.p[a + k].toFixed(2)),
            ...[0, 1, 2, 3].map((k) => +B.q[i * 4 + k].toFixed(3)),
          ]);
      }
      localStorage[KEY] = JSON.stringify({ n: this.w.words, c: chips.max, out });
    } catch {}
  }
  recall() {
    try {
      const s = JSON.parse(localStorage[KEY] || 'null'),
        { chips } = this.w,
        B = chips.T;
      if (!s || s.n !== this.w.words || s.c !== chips.max || !s.out.length) return false;
      for (const [i, x, y, z, ...q] of s.out) {
        if (!(i < B.n) || B.kind[i] !== DISC || ![x, y, z, ...q].every(Number.isFinite) || y < 0 || y > 4)
          continue;
        B.put(i, x, y, z, q);
        (this.touched ||= new Set()).add(i);
      }
      chips.write(true);
      return s.out.length;
    } catch {
      return false;
    }
  }

  update(dt, u) {
    const { w } = this,
      B = w.chips.T,
      still = w.still,
      here = clamp(Math.round(u), 0, 4);
    this.nap.move(here);
    this.nap.tick(dt);
    this.idle += dt;
    if (w.mouse.held) this.idle = 0;
    // the lamp hangs on a cord. The pointer draws it a little
    const l = this.lamp,
      tx = w.mouse.on ? w.mouse.px * 0.9 : 0,
      tz = w.mouse.on ? w.mouse.py * 0.6 : 0;
    if (!still) {
      l.vx += ((tx - l.x) * 9 - l.vx * 1.1) * dt;
      l.vz += ((tz - l.z) * 9 - l.vz * 1.1) * dt;
      l.x += l.vx * dt;
      l.z += l.vz * dt;
    }
    const done = [];
    for (const j of this.jobs) {
      j.t -= dt;
      if (j.i != null) {
        const s = 1 - clamp(j.t / 0.5),
          e = s * s * (3 - 2 * s),
          { h, from } = j;
        B.put(
          j.i,
          mix(from[0], h.x, e),
          mix(from[1], h.y, e) + Math.sin(e * PI) * 2.4,
          mix(from[2], h.z, e),
          j.q,
        );
        if (j.t <= 0) {
          B.set(j.i, REST);
          w.click?.('clay', 0.3);
          done.push(j);
        }
      } else if (j.t <= 0) {
        done.push(j);
        j.f();
      }
    }
    if (done.length) this.jobs = this.jobs.filter((j) => !done.includes(j));
    if (this.pouring && !this.jobs.length && (this.wait = (this.wait || 0) + dt) > 1.5) {
      this.pouring = false;
      this.wait = 0;
      this.tidy(true);
    }
    const k = this.rk;
    if (k.t < 3) {
      k.t += dt;
      const s = k.t,
        inn = smooth(0, 0.8, s),
        tap = Math.max(0, Math.sin(clamp((s - 0.85) / 0.3) * PI)),
        out = smooth(1.5, 2.6, s);
      this.R.position.set(k.x + (1 - inn) * 9, tap * 1.1, mix(-34, k.z - 1.2, inn) - out * (k.z + 40));
      this.R.rotation.y = (1 - inn) * -0.3 + Math.sin(s * 5) * 0.05 * (1 - out);
      if (s > 1.15 && !k.done) {
        k.done = true;
        w.click?.('rake');
        this.nap.brush(V(k.x - 2, 0, k.z - 6), V(k.x, 0, k.z), 2, 6, 3);
        this.gather(k.L);
      }
      if (k.t >= 3) this.R.visible = false;
    } else if (
      !still &&
      !this.pouring &&
      !this.jobs.length &&
      this.idle > 2.6 &&
      B.live.length < 12 &&
      U.uUV.value === 0 &&
      (this.look = (this.look || 0) + dt) > 0.5
    ) {
      this.look = 0;
      this.tidy();
    }
    const j = this.jk;
    if (Math.abs(j.want - j.out) > 0.001 && u < 0.9) {
      j.out = still ? j.want : clamp(j.out + Math.sign(j.want - j.out) * dt * 1.0);
      this.showJoker();
    }
    const t = this.tk;
    if (t.ids.length && u < 0.5 && !still) {
      if (this.idle > 2.5 || t.t > 0) t.t += dt;
      if (t.t > 7) t.t = this.idle > 2.5 ? 0.001 : 0;
      const s = t.t,
        a = smooth(0.2, 0.7, s) * (1 - smooth(3.0, 3.3, s) * 0),
        away = smooth(4.6, 5.6, s);
      for (const [i, q, n] of t.ids) {
        const m = n * 2 + q,
          on = smooth(0.7 + m * 0.13, 0.9 + m * 0.13, s),
          push = smooth(2.5, 3.1, s),
          e = q ? 1 : -1,
          apart = mix(1.15, 0.82, a),
          x0 = mix(e * apart, 0, push),
          y0 = mix(TH / 2 + n * TH, TH / 2 + m * TH, on) + a * (1 - on) * (0.5 + n * 0.05),
          roll = e * a * (1 - on) * 0.32;
        const x = mix(x0, e * 1.15, away),
          y = mix(y0, TH / 2 + n * TH, away) + Math.sin(away * PI) * (q ? 1.5 : 0);
        if (on > 0 && !(t.on || {})[m] && on >= 1 && s < 3) {
          (t.on ||= {})[m] = 1;
          w.click?.('clay', 0.2, 0.6);
        }
        if (s < 0.3) t.on = {};
        B.put(i, t.X + x, y, t.Z, [0, 0, Math.sin(roll / 2), Math.cos(roll / 2)]);
      }
    }
  }
}
