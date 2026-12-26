/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog. He stands on the machine's plate, and the wheels turn when he jumps. He hides behind the machine while a fuse burns,
// with his eyes over the edge of the roof, and he barks at a medal.
import { M4, clamp, mix, smooth } from './gl.js';
import { dog as D } from './bodies.js';
import { Ease, Limbs, Rig, arc, elbow } from './rig.js';
import { any } from './note.js';
import { say } from './sound.js';

const LAND = 0.62; // when his feet come down, in a jump of one second
const LONG = { jump: 1.05, bark: 0.8, away: 0.75, back: 0.8, look: 2.2 };
const calm = {
  lift: 0,
  low: 0,
  pitch: 0,
  turn: -0.46,
  nod: 0,
  side: 0.3,
  tip: 0,
  ears: 0,
  tuck: 0,
  wag: 0.5,
};

export class Dog {
  constructor(side, s, machine) {
    Object.assign(this, { side, s, machine, mode: 'wait', T: 0, wink: 2, wagging: 0, spot: [0, 0, 0] });
    const at = (...p) => p.map((v) => v * s);
    const leg = { kind: 0, tone: 1.15, r: (u) => (0.082 - 0.022 * u) * s };
    const tail = { kind: 0, tone: 0.7, r: () => 0.028 * s };
    this.limbs = new Limbs(side, [leg, leg, leg, leg, tail]);
    const rig = (this.rig = new Rig(side));
    rig.add('body', null, [0, 0, 0], D.body(s), { halo: 2.6 });
    rig.add('head', 'body', at(0, 0.34, 0.6), D.head(s), { halo: 2.6 });
    for (const how of ['open', 'happy', 'shut'])
      rig.add(how, 'head', at(0, 0.3, 0.305), D.eyes(s, how), { halo: 0, line: 0 });
    for (const q of [-1, 1])
      rig.add(q < 0 ? 'earL' : 'earR', 'head', at(q * 0.27, 0.42, 0), D.ear(s, q), { loose: 120 });
    rig.add('antenna', 'head', at(0.08, 0.49, -0.04), D.antenna(s), { loose: 170 });
    this.paws = [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ].map(([q, z]) => ({ q, z, form: side.put({ mesh: side.mesh(D.paw(s)), halo: 1.8 }) }));
    this.tip = side.put({ mesh: side.mesh(D.tip(s)), halo: 1.6 });
    this.now = new Ease(calm);
    this.spot = this.home();
  }
  go(mode) {
    this.mode = mode;
    this.T = 0;
  }
  home() {
    const [x, y] = this.machine.plateAt;
    return [x + this.machine.a * 0.1, y - this.machine.down * this.machine.a * 0.2, this.machine.a * 0.1];
  }
  // behind the machine, with only his eyes above the roof
  hole() {
    const { machine: m, s } = this;
    const near = clamp(this.side.b.t / 2.1);
    const down = this.side.b.t < 0 ? 0.62 : 0.12 + near * 0.16;
    return [m.ends - m.a * 0.15, m.roof - (0.92 + down) * s, -m.a * 1.9];
  }

  /* ---- what the visitor can do ---- */
  near(x, y) {
    const [X, Y] = this.spot;
    return Math.abs(x - X) < 0.75 * this.s && y > Y - 0.3 * this.s && y < Y + 1.7 * this.s;
  }
  jump() {
    if (this.mode !== 'wait' && this.mode !== 'look') return false;
    this.landed = false;
    this.go('jump');
    return true;
  }
  tap() {
    if (this.mode === 'hidden') return;
    say.bark();
    this.rig.shake('antenna', [7, 0, 5]);
    if (!this.jump()) this.wagging = 1.5;
  }
  // a medal has come out
  look() {
    if (this.mode !== 'wait') return;
    this.go('look');
    say.bark();
  }

  then() {
    const { mode, T, side, machine } = this;
    const danger = side.b.t >= 0;
    if (danger && ['wait', 'look', 'bark'].includes(mode)) return 'away';
    if (mode === 'away' && T > LONG.away) return 'hidden';
    if (mode === 'hidden') return !danger && side.b.gone < 3.4 ? 'back' : null;
    if (mode === 'back' && T > LONG.back) {
      this.wagging = 1.5;
      return 'bark';
    }
    if (mode === 'wait' && machine.job && !danger) return 'jump';
    return T > (LONG[mode] ?? 1e9) ? 'wait' : null;
  }
  goal(t, hand) {
    const { mode, T, s } = this;
    const g = { ...calm };
    const [X, Y] = this.spot;
    if (hand.x != null) {
      g.side = clamp((hand.x - X) / 380, -0.7, 0.9) - g.turn * 0.6;
      g.nod = clamp(-(hand.y - Y - s) / 600, -0.4, 0.3);
    } else g.side = 0.5 + 0.25 * Math.sin(t * 0.6);
    if (mode === 'wait' && T > 6 && !this.machine.job) {
      // nothing to do: he sits
      g.pitch = -0.5;
      g.low = 0.05;
      g.nod += 0.42;
      g.wag = 0.25;
    }
    if (mode === 'jump') {
      const k = T;
      g.low = k < 0.24 ? 0.17 : k > LAND && k < LAND + 0.2 ? 0.2 : 0;
      g.pitch = k < 0.24 ? 0.14 : k < 0.45 ? -0.36 : k < LAND ? 0.22 : 0;
      g.tuck = k > 0.26 && k < LAND - 0.03 ? 1 : 0;
      g.wag = 1;
    }
    if (mode === 'away' || mode === 'back') {
      g.tuck = 1;
      g.pitch = T < 0.35 ? -0.4 : 0.25;
      g.turn = mode === 'away' ? -1.2 : 0.9;
    }
    if (mode === 'hidden') Object.assign(g, { turn: -0.15, side: -0.35, nod: 0.05, ears: 1, wag: 0 });
    if (mode === 'bark') Object.assign(g, { nod: -0.35 * Math.abs(Math.sin(T * 11)), wag: 1.4 });
    if (mode === 'look')
      Object.assign(g, {
        side: -0.9 - g.turn * 0.4,
        nod: 0.1,
        tip: 0.34 * Math.sin(Math.min(T, 1.6) * 4),
        wag: 1.3,
      });
    if (this.wagging > 0) g.wag = Math.max(g.wag, 1.3);
    return g;
  }
  height() {
    if (this.mode !== 'jump') return this.mode === 'bark' ? arc((this.T * 2.6) % 1) * 0.1 : 0;
    const k = (this.T - 0.24) / (LAND - 0.24);
    return arc(k) * 0.85;
  }
  step(t, dt, hand) {
    this.T += dt;
    this.wagging = Math.max(0, this.wagging - dt);
    const next = this.then();
    if (next) {
      if (next === 'jump') this.jump();
      else this.go(next);
      if (next === 'bark') say.bark();
    }
    const { s, rig, now, mode, T, machine } = this;
    if (mode === 'jump' && T > LAND && !this.landed) {
      this.landed = true;
      machine.press();
      for (const e of ['earL', 'earR']) rig.shake(e, [5, 0, 0]);
    }
    // where he is: on the plate, behind the machine, or in the air between them
    const [home, hole] = [this.home(), this.hole()];
    if (mode === 'away' || mode === 'back') {
      const k = smooth(0, 1, T / LONG[mode]);
      const e = mode === 'away' ? k : 1 - k;
      const over = Math.max(0, machine.roof + 0.25 * s - Math.max(home[1], hole[1]));
      this.spot = home.map((v, i) => mix(v, hole[i], e) + (i === 1 ? arc(k) * over * 1.15 : 0));
    } else if (mode === 'hidden') this.spot = this.spot.map((v, i) => mix(v, hole[i], 1 - Math.exp(-dt * 9)));
    else this.spot = home;
    now.to(this.goal(t, hand), 1 - Math.exp(-dt * (mode === 'wait' ? 7 : 16)));
    now.lift = this.height();
    const [x, y, z] = this.spot;
    const shiver = mode === 'hidden' && this.side.b.t >= 0 ? Math.sin(t * 50) * 0.8 : 0;
    const root = M4.all(
      M4.move(x + shiver, y + (0.53 + now.lift - now.low) * s, z),
      M4.ry(now.turn),
      M4.rx(now.pitch),
    );
    const flop = now.lift * 1.4 + now.tuck * 0.5;
    rig.want({
      head: [now.nod - now.pitch * 0.4, now.side * 0.7, now.tip],
      earL: [now.ears * -0.4, 0, -flop - now.ears * 0.9],
      earR: [now.ears * -0.4, 0, flop + now.ears * 0.9],
      antenna: [0, 0, Math.sin(t * 2.2) * 0.07],
    });
    rig.step(dt, root, 13);
    this.wink -= dt;
    if (this.wink < -0.12) this.wink = 1.8 + any() * 3.4;
    const glad = mode === 'bark' || this.wagging > 0 || (mode === 'jump' && T > 0.3);
    rig.show(['open', 'happy', 'shut'], glad ? 'happy' : this.wink < 0 ? 'shut' : 'open');
    this.legs(x, y, z);
    // a tail of bent wire
    const w = Math.sin(t * 13) * 0.24 * now.wag;
    const end = this.at(w, 0.52, -0.62);
    this.limbs.ways[4] = [
      this.at(0, 0.1, -0.48),
      this.at(w * 0.25, 0.22, -0.66),
      this.at(w * 0.7, 0.36, -0.54),
      end,
    ];
    this.limbs.step();
    this.tip.m = M4.move(...end);
  }
  at(x, y, z) {
    return this.rig.spot('body', x * this.s, y * this.s, z * this.s);
  }
  legs(x, y, z) {
    const { s, now } = this;
    const air = now.lift > 0.03 || now.tuck > 0.5;
    const [c, n] = [Math.cos(now.turn), Math.sin(now.turn)];
    this.paws.forEach((p, i) => {
      const hip = this.at(p.q * 0.16, -0.1, p.z * 0.33);
      const X = p.q * 0.17 * s;
      const Z = p.z * 0.33 * s;
      const ground = [x + X * c + Z * n, y, z - X * n + Z * c];
      const tucked = this.at(p.q * 0.17, -0.42, p.z * 0.33 + (p.z > 0 ? 0.14 : -0.16));
      const foot = air ? tucked : ground;
      p.form.m = air
        ? M4.all(M4.move(...foot), M4.ry(now.turn), M4.rx(now.pitch + (p.z > 0 ? -0.3 : 0.7)))
        : M4.all(M4.move(...foot), M4.ry(now.turn));
      const top = [foot[0], foot[1] + 0.08 * s, foot[2]];
      const back = [-n * (p.z > 0 ? 1 : 1), 0, -c];
      this.limbs.ways[i] = [hip, elbow(hip, top, 0.2 * s, back), top];
    });
  }
}
