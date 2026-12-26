/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot. He stands on the numbering machine and engraves the rim of the badge, looks up when somebody comes, drinks his
// coffee, and hides when the fuse burns. After a bang the colours are off their lines, and he is the one who pushes them back.
import { M4, TAU, clamp, mix, smooth } from './gl.js';
import { robot as R } from './bodies.js';
import { Ease, Limbs, Rig, along, arc, elbow } from './rig.js';
import { any } from './note.js';
import { say } from './sound.js';

const PALM = 0.64; // from the point of the tool to the hand that holds it
const LONG = {
  work: 11,
  coffee: 5.2,
  wave: 2.6,
  flourish: 1.5,
  blast: 1.25,
  puzzled: 1.9,
  shove: 2.1,
  cheer: 1.7,
};

export class Botch {
  constructor(side, [x, y, s], mark) {
    Object.assign(this, {
      side,
      x,
      y,
      s,
      mark,
      mode: 'work',
      T: 0,
      taps: 0,
      greeted: false,
      wink: 3,
      stroke: 0,
      off: 0,
    });
    const rig = (this.rig = new Rig(side));
    const at = (...p) => p.map((v) => v * s);
    const limb = (r) => ({ kind: 1, tone: 0.95, r: () => r * s });
    this.limbs = new Limbs(side, [limb(0.062), limb(0.062), limb(0.085), limb(0.085)]);
    this.feet = [-1, 1].map((q) => ({ q, form: side.put({ mesh: side.mesh(R.foot(s)), halo: 2.2 }) }));
    rig.add('body', null, at(0, 0.24, 0), R.body(s), { halo: 2.8 });
    rig.add('head', 'body', at(0, 0.72, 0.02), R.head(s), { halo: 2.8 });
    for (const how of ['open', 'happy', 'shut'])
      rig.add(how, 'head', at(0, 0.46, 0.485), R.eyes(s, how), { halo: 0, line: 0 });
    rig.add('antenna', 'head', at(-0.22, 0.92, -0.05), R.antenna(s), { loose: 150 });
    rig.add('glass', 'head', at(0.17, 0.78, 0.46), R.glass(s));
    this.mug = side.put({ mesh: side.mesh(R.mug(s)), halo: 2 });
    this.tool = side.put({ mesh: side.mesh(R.burin(s)), halo: 1.6, line: 1 });
    this.hands = [-1, 1].map((q) => ({ q, form: side.put({ mesh: side.mesh(R.hand(s, q)), halo: 1.8 }) }));
    const curl = side.mesh(R.curl(s));
    this.curls = Array.from({ length: 6 }, () => ({
      t: 9,
      form: side.put({ mesh: curl, halo: 1.4, line: 0.8, off: true }),
    }));
    this.cup = [x - 0.8 * s, y, 0.3 * s];
    this.aim = Math.atan2(y + 0.95 * s - mark[1], x - 0.1 * s - mark[0]); // where on the rim he can reach
    this.now = new Ease(this.work(0));
    this.go('work');
  }
  go(mode) {
    this.mode = mode;
    this.T = 0;
  }
  // a place on the rim
  rim(a, r = 0.955) {
    return [
      this.mark[0] + Math.cos(a) * this.mark[2] * r,
      this.mark[1] + Math.sin(a) * this.mark[2] * r,
      0.32 * this.s,
    ];
  }
  from(x, y, z = 0.3) {
    const { s } = this;
    return [this.x + x * s, this.y + y * s, z * s];
  }

  /* ---- what he is doing: where his body, his head and his two hands should be. l is the hand on the left of the picture ---- */
  work(t, hand = {}) {
    const p = (this.T * 0.5) % 1;
    const n = Math.floor(this.T * 0.5);
    if (n !== this.stroke) {
      this.stroke = n;
      this.at = clamp((this.at ?? 0) + (any() - 0.5) * 0.24, -0.2, 0.2);
    }
    const cut = p < 0.68 ? smooth(0, 0.68, p) : 1 - smooth(0.68, 1, p);
    return this.cutting(this.aim + (this.at ?? 0) - cut * 0.15, p < 0.68, t, hand);
  }
  cutting(a, down) {
    const { s } = this;
    const point = this.rim(a);
    const chest = this.from(0.1, 1.05, 0.9);
    const d = chest.map((v, i) => v - point[i]);
    const l = Math.hypot(...d);
    const u = d.map((v) => v / l);
    if (!down) point[2] += 0.05 * s;
    const palm = point.map((v, i) => v + u[i] * PALM * s);
    const rest = point.map((v, i) => v + u[i] * 0.2 * s);
    return {
      turn: -0.62,
      lean: 0.1,
      up: -0.03,
      lift: 0,
      nod: 0.12,
      side: -0.3,
      tip: 0.06,
      glass: 0,
      tool: u,
      r: palm,
      l: [rest[0], rest[1] - 0.1 * s, rest[2]],
    };
  }
  coffee(t, hand) {
    const { T, s } = this;
    const sip = smooth(1.3, 1.8, T) * (1 - smooth(3.0, 3.5, T));
    const has = T > 0.55 && T < 4.4;
    const reach = [this.cup[0] + 0.1 * s, this.cup[1] + 0.18 * s, this.cup[2] + 0.12 * s];
    const l = !has ? reach : this.from(mix(-0.5, -0.16, sip), mix(0.72, 1.06, sip), mix(0.42, 0.68, sip));
    this.held = has;
    const g = this.gaze(hand);
    return {
      turn: -0.16,
      lean: T < 0.7 ? 0.16 : 0,
      up: T < 0.7 ? -0.08 : 0,
      lift: 0,
      nod: g[1] - sip * 0.16,
      side: g[0],
      tip: 0.05 * Math.sin(t),
      glass: 1,
      tool: [0.12, 1, -0.2],
      r: this.from(0.56, 0.62),
      l,
    };
  }
  wave(t, hand) {
    const g = this.gaze(hand);
    const w = Math.sin(t * 8.5);
    return {
      turn: 0.02,
      lean: -0.05,
      up: Math.abs(Math.sin(t * 5)) * 0.03,
      lift: 0,
      nod: g[1],
      side: g[0],
      tip: -0.12,
      glass: 1,
      tool: [0.25 + w * 0.5, 1, 0],
      r: this.from(1.02 + w * 0.12, 1.42 + 0.06 * Math.abs(w)),
      l: this.from(-0.52, 0.55),
    };
  }
  // one long cut, and the lace has to find another shape
  flourish() {
    const k = smooth(0.1, 0.8, this.T / LONG.flourish);
    if (k > 0.96 && !this.done) {
      this.done = true;
      this.side.recut(this.rim(this.aim - 0.5));
    }
    return { ...this.cutting(mix(this.aim + 0.4, this.aim - 0.5, k), true), lean: mix(0, 0.2, k) };
  }
  fear(t) {
    const near = this.side.b.t / 2.1;
    const q = Math.sin(t * 46) * 0.018 * near;
    return {
      turn: 0.1,
      lean: -0.1 + q,
      up: -0.13 - 0.05 * near,
      lift: 0,
      nod: 0.16,
      side: -0.5 * (1 - near),
      tip: 0.1 + q,
      glass: 1,
      tool: [0.4, 1, 0.2],
      r: this.from(0.44, 1.78 - near * 0.12, 0.62),
      l: this.from(-0.44, 1.78 - near * 0.12, 0.62),
    };
  }
  blast(t) {
    const k = clamp(this.T / LONG.blast);
    return {
      turn: 0,
      lean: 0,
      up: 0,
      lift: arc(k) * 0.75,
      nod: -0.2,
      side: 0,
      tip: 0,
      glass: 1,
      tool: [1, 0.4, 0],
      r: this.body(0.95, 0.75 + 0.1 * Math.sin(t * 30)),
      l: this.body(-0.95, 0.75 - 0.1 * Math.sin(t * 30)),
    };
  }
  // his orange is somewhere else than he is
  puzzled(t) {
    const w = Math.sin(this.T * 3.4);
    return {
      turn: 0.12 * w,
      lean: 0,
      up: 0,
      lift: 0,
      nod: 0.3,
      side: 0.55 * w,
      tip: 0.12 * w,
      glass: 1,
      tool: [0.5, 0.9, 0.4],
      r: this.from(0.42, 0.72, 0.55),
      l: this.from(-0.42, 0.72 + 0.05 * Math.sin(t * 9), 0.55),
    };
  }
  shove() {
    const k = (this.T / LONG.shove) * 2;
    const n = Math.floor(k);
    const push = smooth(0.35, 0.6, k % 1) * (1 - smooth(0.8, 1, k % 1));
    if (k % 1 > 0.55 && this.heaved !== n && n < 2) {
      this.heaved = n;
      this.off = n ? 0 : 0.45;
      say.clunk();
    }
    const a = this.rim(this.aim + 0.2, 1.03);
    const b = this.rim(this.aim - 0.16, 1.03);
    return {
      turn: -0.75,
      lean: mix(-0.02, 0.27, push),
      up: -0.06,
      lift: 0,
      nod: 0.25,
      side: -0.1,
      tip: 0,
      glass: 1,
      tool: [0.6, 1, 0.3],
      r: [b[0], b[1], b[2] + 0.2 * this.s],
      l: a,
    };
  }
  cheer(t) {
    const j = Math.abs(Math.sin(t * 7));
    return {
      turn: 0,
      lean: 0,
      up: 0,
      lift: j * 0.1,
      nod: -0.12,
      side: 0,
      tip: 0.08 * Math.sin(t * 7),
      glass: 1,
      tool: [0.3, 1, 0],
      r: this.from(0.98, 1.4 + j * 0.16),
      l: this.from(-0.98, 1.4 + j * 0.16),
    };
  }

  body(x, y, z = 0.2) {
    return this.rig.spot('body', x * this.s, y * this.s, z * this.s);
  }
  gaze(hand) {
    if (hand.x == null) return [0.2, 0];
    const dx = hand.x - this.x;
    const dy = hand.y - this.y - 1.4 * this.s;
    return [clamp(dx / 420, -0.8, 0.8), clamp(-dy / 700, -0.35, 0.35)];
  }

  /* ---- what happens to him ---- */
  near(x, y) {
    const { s } = this;
    return Math.abs(x - this.x) < 0.72 * s && y > this.y - 0.1 * s && y < this.y + 2.3 * s;
  }
  tap() {
    if (!['work', 'coffee', 'wave'].includes(this.mode)) return;
    this.done = false;
    this.go(this.taps++ % 2 ? 'flourish' : 'wave');
    if (this.mode === 'wave') say.hello();
    this.rig.shake('antenna', [0, 0, 9]);
  }
  bang() {
    this.go('blast');
    this.off = 1; // how far the colours are out
    this.heaved = -1;
    this.spin = any() < 0.5 ? -1 : 1;
  }
  chips(p) {
    const c = this.curls.find((q) => q.t > 1.3);
    if (!c) return;
    Object.assign(c, {
      t: 0,
      p: [...p],
      v: [90 + any() * 90, 150 + any() * 110, 60],
      w: any() * TAU,
      o: 5 + any() * 6,
    });
    c.form.off = false;
  }
  then() {
    const { mode, T, side } = this;
    if (side.b.t >= 0) return mode === 'fear' ? null : 'fear';
    if (mode === 'fear') return 'work';
    if (T < LONG[mode]) return null;
    if (mode === 'blast') {
      this.rig.shake('antenna', [6, 0, 14]);
      return 'puzzled';
    }
    return { work: 'coffee', puzzled: 'shove', shove: 'cheer' }[mode] ?? 'work';
  }
  step(t, dt, hand) {
    this.T += dt;
    if (hand.here && !this.greeted) {
      this.greeted = true;
      this.go('wave');
      say.hello();
    }
    const next = this.then();
    if (next) this.go(next);
    if (this.mode !== 'coffee') this.held = false;
    const { s, rig, now } = this;
    const goal = this[this.mode](t, hand);
    const quick = { blast: 16, fear: 14, shove: 12, flourish: 14 }[this.mode] ?? 8;
    now.to(goal, 1 - Math.exp(-dt * quick));
    if (this.mode === 'work' && hand.here) {
      const p = (this.T * 0.5) % 1;
      if (p > 0.6 && this.chipped !== this.stroke && this.T > 1) {
        this.chipped = this.stroke;
        this.chips(this.point());
        say.cut();
      }
    }
    // the body, turning over in the air when he has to
    const mid = 0.9 * s;
    const spin = this.mode === 'blast' ? this.spin * TAU * smooth(0, 1, this.T / LONG.blast) : 0;
    const root = M4.all(
      M4.move(this.x, this.y + (now.up + now.lift) * s + mid, 0.35 * s),
      M4.rz(spin + now.lean),
      M4.move(0, -mid),
      M4.ry(now.turn),
    );
    rig.want({
      head: [now.nod, now.side, now.tip],
      antenna: [0, 0, -now.lean + Math.sin(t * 1.7) * 0.05],
      glass: [now.glass * -2.1, 0, 0],
    });
    rig.step(dt, root, 12);
    this.wink -= dt;
    if (this.wink < -0.13) this.wink = 2.4 + any() * 3;
    const happy = ['wave', 'cheer'].includes(this.mode);
    const shut = this.wink < 0 || (this.mode === 'fear' && this.side.b.t > 1.5);
    rig.show(['open', 'happy', 'shut'], happy ? 'happy' : shut ? 'shut' : 'open');
    // feet stay where they are until he leaves the ground
    const flying = now.lift > 0.02;
    for (const f of this.feet) {
      f.form.m = flying
        ? M4.all(rig.parts.body.m, M4.move(f.q * 0.2 * s, -0.24 * s))
        : M4.all(
            M4.move(
              this.x + f.q * 0.2 * s * Math.cos(now.turn),
              this.y,
              0.35 * s - f.q * 0.2 * s * Math.sin(now.turn),
            ),
            M4.ry(now.turn * 0.8),
          );
      f.top = M4.at(f.form.m, 0, 0.18 * s, 0).slice(0, 3);
    }
    const hands = [now.l, now.r];
    this.hands.forEach((h, i) => {
      const from = this.body(h.q * 0.36, 0.44, 0);
      const joint = elbow(from, hands[i], 0.36 * s, [h.q * 0.8, -1, 0.35]);
      this.limbs.ways[i] = [from, joint, hands[i]];
      h.form.m = M4.move(...hands[i]);
    });
    this.feet.forEach((f, i) => {
      const hip = this.body(f.q * 0.17, 0.05, 0);
      this.limbs.ways[2 + i] = [hip, hip.map((v, j) => mix(v, f.top[j], 0.5)), f.top];
    });
    this.limbs.step();
    this.tool.m = along(this.point(), now.tool);
    const [cx, cy, cz] = this.held ? now.l : this.cup;
    this.mug.m = this.held
      ? M4.all(M4.move(cx, cy - 0.16 * s, cz + 0.12 * s), M4.ry(2.6), M4.rx(-Math.max(0, -now.nod) * 1.4))
      : M4.all(M4.move(cx, cy, cz), M4.ry(2.6));
    for (const c of this.curls) {
      if (c.form.off) continue;
      c.t += dt;
      c.v[1] -= 520 * dt;
      c.p = c.p.map((v, i) => v + c.v[i] * dt);
      c.form.off = c.t > 1.3;
      c.form.m = M4.all(
        M4.move(...c.p),
        M4.rz(c.w + c.t * c.o),
        M4.rx(c.t * c.o * 0.7),
        M4.size(1 - smooth(0.9, 1.3, c.t) * 0.95),
      );
    }
  }
  // where the point of his tool is
  point() {
    const { r, tool } = this.now;
    const l = Math.hypot(...tool) || 1;
    return r.map((v, i) => v - (tool[i] / l) * PALM * this.s);
  }
}
