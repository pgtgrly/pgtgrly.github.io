// The live cutting: every picture, all the forms on a side are engraved afresh, so they can move and the light on them can too.
import { gl, Mesh, M4, TAU, clamp, mix, smooth } from './gl.js';
import * as F from './forms.js';
const HALO = [0, 0, 0, 1],
  LINE = [1, 0, 0, 1];
export class Side {
  // shared by all sides: draws forms with a paper gap round them, an outline, and then the lines
  constructor(cx) {
    this.cx = cx;
    this.forms = [];
  }
  mesh(p, moving) {
    return new Mesh(p, moving);
  }
  put(form) {
    this.forms.push({ halo: 3.4, line: 1.15, m: M4.one(), skin: 0, ...form });
    return this.forms.at(-1);
  }
  draw(R, common) {
    const { skin } = this.cx.cut;
    skin.use(common, { uR: R, uTile: this.cx.tiles });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CW);
    for (const f of this.forms) {
      if (f.off) continue;
      skin.set({ uM: f.m, uSkin: f.skin, uDim: 1 });
      if (f.both) gl.disable(gl.CULL_FACE);
      else {
        gl.cullFace(gl.FRONT);
        if (f.halo) {
          skin.set({ uGrow: f.halo, uFlat: HALO });
          f.mesh.draw();
        }
        if (f.line) {
          skin.set({ uGrow: f.line, uFlat: f.ink || LINE });
          f.mesh.draw();
        }
        gl.cullFace(gl.BACK);
      }
      skin.set({ uGrow: 0, uFlat: [0, 0, 0, 0] });
      f.mesh.draw();
      if (f.both) gl.enable(gl.CULL_FACE);
    }
    gl.disable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
  }
  step() {}
  free() {}
}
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
const MIX = ['REACT', 'TRACE', 'CRATE', 'CARET', 'CATER'];
export class Studio extends Side {
  constructor(cx, plan, hear) {
    super(cx);
    this.plan = plan;
    this.hear = hear;
    const [mx, my, R] = plan.mark,
      r = R * 0.524,
      a = plan.wheels[2],
      end = [R * 0.665, R * 0.755, 6];
    this.b = {
      x: mx - R * 0.11,
      y: my - R * 0.127,
      r,
      end: [mx + R * 0.555, my + R * 0.628],
      t: -1,
      gone: 0,
      n: 0,
      drop: 0,
      spin: 0,
    };
    this.bombs = [
      this.put({ mesh: this.mesh(F.bomb(r)) }),
      this.put({ mesh: this.mesh(F.bombTop(r, end)), halo: 2.4 }),
      this.put({ mesh: this.mesh(F.crack(r)), halo: 0, line: 1.3 }),
    ];
    this.star = this.put({ mesh: this.mesh(F.star(R * 0.18)), halo: 0, line: 4.4 });
    const D = this.mesh(F.drum(a));
    this.drums = [0, 1, 2, 3, 4].map((i) =>
      Object.assign(this.put({ mesh: D, halo: 0, line: 0.8 }), { a: 0, v: 0, aim: 0, c: '*', loose: 0 }),
    );
    this.box = this.put({ mesh: this.mesh(F.frame5(a)), halo: 3 });
    this.pad = this.put({ mesh: this.mesh(F.pad(a)), halo: 0 });
    const s = plan.fizz[2];
    this.fizz = [
      this.put({ mesh: this.mesh(F.fizz(s)), halo: 2.6 }),
      ...[-1, 1].map((q) => Object.assign(this.put({ mesh: this.mesh(F.wing(s)), halo: 0 }), { q })),
    ];
    this.tiles = [0, 1, 2, 3, 4].map((i) =>
      Object.assign(this.put({ mesh: this.mesh(F.tile(a, i)), halo: 2.6 }), { off: true }),
    );
    const P = this.mesh(F.puff());
    this.puffs = Array.from({ length: 15 }, () =>
      Object.assign(this.put({ mesh: P, halo: 3, line: 1 }), { off: true, t: 9 }),
    );
    this.shock = null;
    this.set = 0;
    this.wait = 0;
    this.hop = 0;
    this.hopAt = -1;
    this.flash = 0;
    this.word = 'CAT';
    this.spell('CAT', true);
    this.step(0, 0, {});
  }
  // each wheel turns to its letter; a missing one shows the star
  spell(w, now, spins = 0) {
    this.word = w;
    this.drums.forEach((d, i) => {
      const c = w[i] || '*';
      if (d.c === c && !spins && !now) return;
      d.c = c;
      const to = F.WORDS.angle(c);
      d.aim = now ? to : to + TAU * Math.round((d.a - to) / TAU + spins + (spins ? i * 0.5 : 1));
      if (now) d.a = to;
      d.slow = spins ? 1.1 + i * 0.28 : 3.6 - i * 0.2;
    });
    this.back = w === 'CAT' ? 0 : 15;
    this.wait = 0;
  }
  cater() {
    if (this.word !== 'CAT' || this.b.t >= 0) return;
    this.hopAt = 0;
  }
  light(still) {
    const b = this.b;
    if (still) {
      b.n++;
      this.set = (this.set + 1) % this.plan.sets.length;
      this.spell(MIX[(b.n - 1) % 5], true);
      this.back = 0;
      return true;
    }
    if (b.t >= 0 || b.gone > 0) return false;
    b.t = 0;
    this.hear?.fuse();
    return true;
  }
  tap(x, y, still) {
    const b = this.b,
      [wx, wy, A] = this.plan.wheels,
      [fx, fy, s] = this.plan.fizz;
    if (Math.hypot(x - b.x, y - b.y) < this.plan.mark[2] * 1.05) return this.light(still);
    if (Math.abs(x - wx) < A * 2.8 && Math.abs(y - wy) < A * 1.3) {
      const w = MIX.filter((m) => m !== this.word);
      this.spell(w[(Math.random() * w.length) | 0], still, still ? 0 : 1);
      this.hop = 1;
      return true;
    }
    if (Math.abs(x - fx) < s * 0.7 && y > fy - s * 0.4 && y < fy + s * 1.7) {
      if (this.word === 'CAT') this.cater();
      else this.hop = 1.4;
      return true;
    }
    return false;
  }
  bang() {
    const b = this.b,
      n = b.n++;
    b.t = -1;
    b.gone = 5.2;
    this.flash = 1;
    this.hear?.boom();
    this.shock = { x: b.x, y: b.y, r: 10, next: (this.set + 1) % this.plan.sets.length };
    const w = MIX[n % 5];
    this.puffs.forEach((p, i) => {
      const a = (i / 15) * TAU + Math.random() * 0.5,
        s = 90 + Math.random() * 260;
      Object.assign(p, {
        t: -0.02 * i,
        x: b.x,
        y: b.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s + 40,
        r: b.r * (0.32 + Math.random() * 0.42),
        spin: (Math.random() - 0.5) * 3,
      });
    });
    // the letters are blown off their wheels, and come down as another word
    const [wx, wy, A] = this.plan.wheels;
    [...'CATER'].forEach((c, i) => {
      const m = this.tiles[i],
        from = this.drums.findIndex((d) => d.c === c),
        k = from < 0 ? 4 : from;
      Object.assign(m, {
        off: false,
        t: -0.1 - i * 0.05,
        dur: 2.5 + i * 0.16,
        c,
        from: [wx + (k - 2) * A * 1.02, wy, A * 0.9],
        to: [wx + (w.indexOf(c) - 2) * A * 1.02, wy, A * 0.88],
        via: [
          wx + (k - 2) * A * (2.2 + Math.random()) + (Math.random() - 0.5) * 140,
          wy - 60 - Math.random() * 90,
          420 + Math.random() * 260,
        ],
        w: [2 + (i % 2), 1 + ((i + n) % 3), i % 2 ? 1 : -1],
      });
    });
    this.drums.forEach((d) => {
      d.c = '*';
      d.aim = F.WORDS.angle('*') + TAU * Math.round(d.a / TAU + 3);
      d.slow = 1.6;
    });
    this.word = w;
    this.back = 17;
    this.hop = 1.6;
    if (n % 3 === 1) this.wave = 1;
    if (n % 3 === 2) this.swap = (this.swap || 0) + 1;
    else this.swap = 0;
  }
  step(t, dt, hand) {
    const { b, plan } = this,
      [mx, my, R] = plan.mark,
      [wx, wy, A] = plan.wheels;
    if (b.t >= 0) {
      b.t += dt;
      b.spin += dt * (2 + b.t * 9);
      if (b.t > 2.1) this.bang();
    }
    if (b.gone > 0) {
      b.gone -= dt;
      if (b.gone <= 0) {
        b.gone = 0;
        b.drop = 1;
        b.v = 0;
      }
    }
    if (b.drop > 0) {
      b.v -= dt * 9;
      b.drop += b.v * dt;
      if (b.drop < 0) {
        b.drop = b.v < -1.2 ? 0.001 : 0;
        b.v = -b.v * 0.34;
        this.hear?.tick(0.3);
      }
    }
    const off = b.gone > 0 ? 9999 : b.drop * R * 5,
      shake = b.t > 0 ? Math.sin(t * 70) * b.t * 0.9 : 0;
    for (const f of this.bombs)
      f.m = M4.all(
        M4.move(b.x + shake, b.y + off, 20),
        M4.ry(clamp((hand.x ?? b.x) - b.x, -400, 400) / 2600),
        M4.rx(-clamp((hand.y ?? b.y) - b.y, -300, 300) / 2400),
        M4.rz(shake * 0.01),
      );
    const f = b.t > 0 ? 1 - b.t / 2.1 : 1;
    b.spark = [mix(b.x + b.r * 0.62, b.end[0], f) + shake, mix(b.y + b.r * 1.28, b.end[1], f) + off];
    this.star.m = M4.all(
      M4.move(b.spark[0], b.spark[1], 60),
      M4.rz(-t * 0.4 - b.spin),
      M4.size(1 + (b.t >= 0 ? 0.16 * Math.sin(t * 40) : 0.03 * Math.sin(t * 2))),
    );
    for (const d of this.drums) {
      const i = this.drums.indexOf(d),
        k = 1 - Math.exp(-dt * d.slow),
        o = d.a;
      d.a = mix(d.a, d.aim, k);
      if (Math.floor((o / TAU) * 6) !== Math.floor((d.a / TAU) * 6)) this.hear?.tick(0.12);
      if (Math.abs(d.a - d.aim) < 0.002) d.a = d.aim;
      d.m = M4.all(M4.move(wx + (i - 2) * A * 1.02, wy, 0), M4.rx(d.a));
    }
    this.box.m = M4.move(wx, wy, 0);
    let any = false;
    for (const m of this.tiles)
      if (!m.off) {
        m.t += dt;
        any = true;
        const k = clamp(m.t / m.dur),
          e = k,
          q = (i) => (1 - e) * (1 - e) * m.from[i] + 2 * e * (1 - e) * m.via[i] + e * e * m.to[i],
          u = 1 - Math.pow(1 - k, 2.2);
        m.m = M4.all(
          M4.move(q(0), q(1), q(2)),
          M4.rx(TAU * m.w[0] * u),
          M4.ry(TAU * m.w[1] * u),
          M4.rz(TAU * m.w[2] * u),
        );
        if (k >= 1) {
          m.off = true;
          const i = this.word.indexOf(m.c),
            d = this.drums[i];
          d.c = m.c;
          d.a = d.aim = F.WORDS.angle(m.c);
          this.hear?.tick(0.8);
        }
      }
    // Fizz stands on the pad of the machine. When nothing comes of CAT he jumps on it, and E and R roll round
    if (this.word !== 'CAT') {
      this.back -= dt;
      if (this.back < 0 && !any) this.spell('CAT');
    } else if (hand.here) {
      this.wait += dt;
      if (this.wait > 5 && this.hopAt < 0) this.cater();
    }
    let jump = 0,
      press = 0;
    if (this.hopAt >= 0) {
      this.hopAt += dt;
      const h = this.hopAt;
      jump = h < 0.75 ? Math.sin((h / 0.75) * Math.PI) : 0;
      press = h > 0.7 ? Math.exp(-(h - 0.7) * 5) : 0;
      if (h > 0.72 && this.word === 'CAT') {
        this.spell('CATER');
        this.hear?.press();
        this.hop = 1.4;
      }
      if (h > 1.6) this.hopAt = -1;
    }
    this.hop = Math.max(0, this.hop - dt);
    const glee = Math.min(1, this.hop) * Math.abs(Math.sin(t * 9)) * 0.22;
    const [fx, fy, s] = plan.fizz,
      y = fy + A * 0.16 - press * A * 0.15 + (jump * 1.0 + glee) * s;
    this.pad.m = M4.move(fx, fy - press * A * 0.15, A * 0.1);
    this.fizz[0].m = M4.all(
      M4.move(fx, y, A * 0.1),
      M4.ry(-0.28 + clamp(((hand.x ?? fx) - fx) / 900, -0.5, 0.5)),
      M4.rz(Math.sin(t * 2.1) * 0.04),
      M4.size(1, 1 + jump * 0.08 - press * 0.16, 1),
    );
    for (const w of this.fizz.slice(1))
      w.m = M4.all(
        this.fizz[0].m,
        M4.move(w.q * s * 0.39, s * 0.74, 0),
        M4.rz(
          w.q * (0.35 + 0.25 * Math.sin(t * 2.1) + Math.max(jump, glee * 4) * (1.2 + 0.6 * Math.sin(t * 30))),
        ),
      );
    for (const p of this.puffs) {
      p.t += dt;
      const k = p.t / 2.4;
      p.off = k < 0 || k >= 1;
      if (p.off) continue;
      const e = 1 - Math.exp(-p.t * 2.6),
        z = p.r * (0.3 + 1.1 * Math.sqrt(k)) * (1 - smooth(0.55, 1, k));
      p.m = M4.all(
        M4.move(p.x + p.vx * e * 0.75, p.y + p.vy * e * 0.75 + 20 * p.t * p.t, 140),
        M4.rz(p.spin * p.t),
        M4.size(Math.max(0.01, z)),
      );
    }
    this.flash = Math.max(0, this.flash - dt * 1.5);
    if (this.wave) {
      this.wave -= dt / 7;
      if (this.wave < 0.01) {
        this.wave = 0;
        this.fresh = true;
      }
    }
    if (this.shock) {
      const s = this.shock;
      s.r += dt * 620;
      if (s.r > this.cx.far) {
        this.set = s.next;
        this.shock = null;
      }
      this.fresh = true;
    }
  }
  draw(R, common) {
    const { disc, burst } = this.cx.cut,
      { b, plan } = this,
      [mx, my, r] = plan.mark;
    gl.disable(gl.DEPTH_TEST);
    disc.use(common, { uR: R, uBox: [mx, my, r + 2, r + 2], uRad: r });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (b.t >= 0) {
      const s = r * (0.55 + 0.2 * Math.sin(b.t * 50));
      burst.use(common, {
        uR: R,
        uBox: [...b.spark, s, s],
        uRad: s,
        uIn: r * 0.16,
        uAmt: 1,
        uSeed: Math.floor(b.t * 22),
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (this.flash > 0) {
      const k = 1 - this.flash,
        s = r * (1.2 + k * 5.4);
      burst.use(common, {
        uR: R,
        uBox: [b.x, b.y, s, s],
        uRad: s,
        uIn: s * (0.02 + k * 0.78),
        uAmt: 1,
        uSeed: b.n,
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    super.draw(R, common);
  }
}

export class Light extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    this.plan = plan;
    this.vine = this.put({ mesh: this.mesh(F.vine(W, H, small)), halo: 2.4 });
    const [x, y, s] = plan.moth;
    this.at = new Float32Array(28);
    this.k = new Float32Array(28);
    this.big = { x, y, s, open: 0 };
    this.fly = Array.from({ length: 6 }, (_, i) => ({
      x: x + (i - 3) * 40,
      y: y - 90 + i * 25,
      vx: 0,
      vy: 0,
      s: s * (0.13 + 0.035 * (i % 3)),
      p: i * 2.1,
    }));
  }
  tap(x, y) {
    for (const f of this.fly) {
      const dx = f.x - x,
        dy = f.y - y,
        d = Math.hypot(dx, dy) || 1;
      f.vx += (dx / d) * 1500;
      f.vy += (dy / d) * 1500;
    }
    return true;
  }
  step(t, dt, hand) {
    this.vine.m = M4.rz(Math.sin(t * 0.6) * 0.004);
    const b = this.big,
      wake = hand.lit || 0;
    b.open += (wake - b.open) * (1 - Math.exp(-dt * 1.6));
    const beat = Math.pow(Math.max(0, Math.sin(t * 0.9)), 6) * 0.34 + 0.05 * Math.sin(t * 2.3);
    this.at.set([b.x, b.y + Math.sin(t * 0.7) * 5, b.s, Math.sin(t * 0.37) * 0.05]);
    this.k.set([1 - beat - (1 - b.open) * 0.55, mix(0.35, 1, b.open), 0, 0]);
    const lx = hand.x ?? b.x + Math.cos(t * 0.4) * 260,
      ly = hand.y ?? b.y + Math.sin(t * 0.53) * 150;
    this.fly.forEach((f, i) => {
      const a = t * (1.1 + i * 0.17) + f.p,
        r = 70 + 46 * Math.sin(t * 0.7 + f.p * 3),
        tx = lx + Math.cos(a) * r,
        ty = ly + Math.sin(a * 1.3) * r * 0.8;
      f.vx += ((tx - f.x) * 5 - f.vx * 2.4 + Math.sin(t * 13 + f.p) * 300) * dt;
      f.vy += ((ty - f.y) * 5 - f.vy * 2.4 + Math.cos(t * 11 + f.p * 2) * 300) * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      this.at.set(
        [f.x, f.y, f.s * (1 + 0.12 * Math.sin(t * 3 + i)), Math.atan2(f.vy, f.vx) - Math.PI / 2],
        4 + i * 4,
      );
      this.k.set([0.62 + 0.36 * Math.sin(t * 34 + f.p), 0.95 * Math.min(1, b.open * 1.4), 0, 0], 4 + i * 4);
    });
  }
}
export class Dark extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    const k = small ? (W / 378) * 0.62 : H / 760,
      c = small ? [0, H * 0.24] : [W * 0.235, 0];
    this.c = c;
    this.k = k;
    this.span = small ? [W * 0.4, H * 0.17] : [W * 0.2, H * 0.36];
    const jel = small
      ? [
          [-0.52, 0.1, 62, 3],
          [0.42, 0.34, 50, 2],
          [0.06, -0.5, 34, 1],
        ]
      : [
          [0.32, 0.42, 104, 3],
          [-0.62, 0.06, 74, 2],
          [0.72, -0.52, 54, 1],
        ];
    this.j = jel.map(([x, y, r, tone], i) => ({
      x: c[0] + x * this.span[0],
      y: c[1] + y * this.span[1],
      r: r * k,
      i,
      f: this.put({ mesh: this.mesh(F.bell(tone)), halo: 0, line: 0 }),
    }));
    const tones = [];
    for (const j of jel) for (let i = 0; i < 9; i++) tones.push(i < 3 ? (j[3] === 1 ? 2 : 1) : j[3]);
    this.hair = new F.Ropes(27, 26, 5, tones);
    this.put({ mesh: this.mesh(this.hair, true), halo: 0, line: 0 });
    this.ropes = this.forms.at(-1).mesh;
    const B = [1, 2, 3].map((n) => this.mesh(F.fish(n)));
    this.f = Array.from({ length: small ? 12 : 18 }, (_, i) => ({
      x: c[0] + Math.cos(i * 2.4) * this.span[0] * 0.6,
      y: c[1] + Math.sin(i * 1.7) * this.span[1] * 0.7,
      vx: 60,
      vy: 0,
      s: (15 + (9 * ((i * 7) % 5)) / 4) * k,
      p: i * 1.3,
      f: this.put({ mesh: B[i % 3], halo: 0, line: 0, both: true }),
    }));
    this.near = null;
  }
  tap(x, y) {
    this.panic = 1;
    for (const f of this.f) {
      const dx = f.x - x,
        dy = f.y - y,
        d = Math.hypot(dx, dy) || 1;
      f.vx = (dx / d) * 640;
      f.vy = (dy / d) * 640;
    }
    return true;
  }
  step(t, dt, hand) {
    const { c, span, k } = this;
    this.panic = (this.panic || 0) * Math.exp(-dt * 1.4);
    for (const j of this.j) {
      const q = t * 1.25 + j.i * 2,
        p = Math.pow(0.5 + 0.5 * Math.sin(q), 2);
      j.p = p;
      j.Y = j.y + 16 * Math.sin(q - 0.9) * k + 14 * Math.sin(t * 0.21 + j.i);
      j.X = j.x + 18 * Math.sin(t * 0.27 + j.i * 2) * k;
      j.a = 0.16 * Math.sin(t * 0.4 + j.i);
      j.f.m = M4.all(
        M4.move(j.X, j.Y, 20),
        M4.rz(j.a),
        M4.rx(-0.42),
        M4.size(j.r * (1 - 0.2 * p), j.r * (1 + 0.16 * p), j.r * (1 - 0.2 * p)),
      );
    }
    this.ropes.put(
      this.hair.step(
        (n, u) => {
          const j = this.j[(n / 9) | 0],
            m = n % 9,
            arm = m < 3,
            x0 = (arm ? (m - 1) * 0.24 : ((m - 5.5) / 2.5) * 0.84) * j.r * (1 - 0.2 * j.p),
            L = j.r * (arm ? 1.5 : 2.5 + (m % 3) * 0.35),
            w = Math.sin(u * (arm ? 9 : 5) - t * 2.1 + m + j.i * 3) * j.r * (arm ? 0.14 : 0.2) * u;
          return [
            j.X + x0 * (1 + 0.2 * u) + w - Math.sin(j.a) * u * L * 0.4,
            j.Y - j.r * 0.1 - u * L * (1 + 0.1 * j.p),
            6,
          ];
        },
        (n, u) => {
          const j = this.j[(n / 9) | 0];
          return n % 9 < 3
            ? j.r * 0.085 * (1 - 0.8 * u) * (1.3 + 0.5 * Math.sin(u * 40)) + 0.4
            : (1.7 - 1.1 * u) * k + 0.35;
        },
      ),
    );
    const goal =
      hand.x != null && Math.abs(hand.x - c[0]) < span[0] * 1.3 && Math.abs(hand.y - c[1]) < span[1] * 1.35
        ? [hand.x, hand.y]
        : [c[0] + Math.cos(t * 0.33) * span[0] * 0.75, c[1] + Math.sin(t * 0.47) * span[1] * 0.7];
    for (const f of this.f) {
      let ax = (goal[0] - f.x) * 0.9,
        ay = (goal[1] - f.y) * 0.9;
      for (const g of this.f)
        if (g !== f) {
          const dx = f.x - g.x,
            dy = f.y - g.y,
            d = Math.hypot(dx, dy) || 1;
          if (d < 44 * k) {
            ax += (dx / d) * 260;
            ay += (dy / d) * 260;
          }
        }
      ax += Math.sin(t * 0.9 + f.p) * 120;
      ay += Math.cos(t * 1.1 + f.p * 2) * 120;
      f.vx += ax * dt;
      f.vy += ay * dt;
      const v = Math.hypot(f.vx, f.vy) || 1,
        mx = (150 + 480 * this.panic) * k,
        mn = 46 * k,
        s = v > mx ? mx / v : v < mn ? mn / v : 1;
      f.vx *= s;
      f.vy *= s;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const left = f.vx < 0 ? -1 : 1,
        a = Math.atan2(f.vy, Math.abs(f.vx) + 1e-3);
      f.f.m = M4.all(
        M4.move(f.x, f.y, 34),
        M4.rz(a * left),
        M4.ry((left < 0 ? Math.PI : 0) + 0.42 * Math.sin(t * 11 + f.p)),
        M4.size(f.s),
      );
    }
  }
}
export class Tiny extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    this.W = W;
    this.H = H;
    const k = (this.k = small ? 0.5 : (H / 760) * 0.92);
    this.live = new F.Snail(k);
    this.live.crawl(0);
    this.put({ mesh: this.mesh(this.live, true), halo: 3 });
    this.body = this.forms.at(-1);
    this.house = this.put({ mesh: this.mesh(F.shell(92 * k)), halo: 3 });
    this.x = -W * 0.4;
  }
  tap(x, y) {
    if (Math.abs(x - this.x) > 150 * this.k || y > -this.H / 2 + 230 * this.k) return false;
    this.hide = 3.4;
    return true;
  }
  step(t, dt) {
    this.hide = Math.max(0, (this.hide || 0) - dt);
    const h = (this.in = mix(
      this.in || 0,
      this.hide > 0 ? 1 : 0,
      1 - Math.exp(-dt * (this.hide > 0 ? 9 : 1.6)),
    ));
    this.x += dt * 5.5 * (1 + 0.6 * Math.sin(t * 3)) * (1 - h);
    if (this.x > this.W * 0.62) this.x = -this.W * 0.62;
    const y = -this.H / 2 + (this.k > 0.6 ? 58 : 38);
    this.body.mesh.put(this.live.crawl(t));
    this.body.m = M4.all(
      M4.move(this.x, y + 12 * this.k, 0),
      M4.size(1 - 0.72 * h, 1 - 0.55 * h, 1 - 0.3 * h),
    );
    this.house.m = M4.all(
      M4.move(this.x - 6 * this.k, y + (76 - 12 * h) * this.k, 14),
      M4.rz(0.03 * Math.sin(t * 3)),
    );
  }
}
export class Last extends Side {
  constructor(cx, plan, hear) {
    super(cx);
    this.plan = plan;
    this.hear = hear;
    const m = (p, o) => this.put({ mesh: this.mesh(p), halo: 2.6, ...o });
    this.parts = [
      [m(F.press()), 0, 0],
      [m(F.roller(46)), 58, -1],
      [m(F.roller(62)), -62, 1],
      [m(F.bed()), 8, 0],
      [m(F.sheetOut()), 16, 0],
    ];
    this.wheel = m(F.wheel());
    this.a = 0;
    this.v = 0;
    this.x = 0;
  }
  tap(x, y) {
    const [a, b, k] = this.plan.press;
    if (Math.hypot(x - a, y - b) > 230 * k) return false;
    this.run = 1.8;
    this.hear?.press();
    return true;
  }
  step(t, dt) {
    const [x, y, k] = this.plan.press;
    this.v += ((this.run > 0 ? 3.4 : 0.16) - this.v) * (1 - Math.exp(-dt * 3));
    this.run = Math.max(0, (this.run || 0) - dt);
    this.a += this.v * dt;
    const B = M4.all(M4.move(x, y, 0), M4.ry(-0.52 + 0.03 * Math.sin(t * 0.3)), M4.rx(0.0), M4.size(k)),
      tip = M4.rx(0.2),
      base = M4.all(M4.move(x, y, 0), tip, M4.ry(-0.52 + 0.02 * Math.sin(t * 0.3)), M4.size(k));
    for (const [f, h, s] of this.parts)
      f.m = s
        ? M4.all(base, M4.move(0, h, 0), M4.rz(this.a * s))
        : M4.all(base, M4.move(h && h !== 16 ? Math.sin(this.a * 0.5) * 46 : 0, h, 0));
    this.wheel.m = M4.all(base, M4.move(0, 58, 104), M4.rz(-this.a));
  }
}
