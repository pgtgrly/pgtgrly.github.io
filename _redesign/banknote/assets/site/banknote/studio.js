/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's side: its bomb as a badge, a numbering machine, and the two who work here. The robot is in botch.js, the dog in
// dog.js, the wheels in machine.js and the other apps' medals in coin.js. Here is the bomb, and who is told what.
import { M4, TAU, clamp, gl, mix, smooth } from './gl.js';
import { after, game, guest } from '../speller.js';
import { apps } from '../apps.js';
import * as B from './bomb.js';
import { Botch } from './botch.js';
import { Coin } from './coin.js';
import { Dog } from './dog.js';
import { Guest } from './guest.js';
import { Machine } from './machine.js';
import { Side } from './side.js';
import { any } from './note.js';
import { say } from './sound.js';

const FUSE = 2.1;
const GONE = 5.2; // seconds until there is another bomb
const PUFFS = 15;
// Without an app, the mint still has a die and a working press.
// The little rosette echoes the lace on the note.
const rosette = {
  motion: 'orbit',
  mark:
    'M50 2L60 20 80 14 78 34 98 40 84 54 93 73 73 72 68 92 50 81 32 92 27 72 7 73 16 54 2 40 22 34 20 14 40 20Z' +
    'M50 21L58 32 72 30 69 44 78 54 65 60 62 74 50 67 38 74 35 60 22 54 31 44 28 30 42 32Z' +
    'M50 34L62 48 50 61 38 48Z',
};

export class Studio extends Side {
  constructor(cx, plan) {
    super(cx);
    this.plan = plan;
    this.set = 0;
    this.shock = null;
    this.flash = 0;
    this.slip = [0, 0]; // how far the colours are off their lines
    this.badge();
    this.machine = new Machine(this, plan);
    this.dog = new Dog(this, plan.dog, this.machine);
    this.botch = new Botch(this, plan.botch, plan.mark);
    this.coin = new Coin(this, plan, this.machine);
    this.coin.landed = () => this.dog.look();
    if (guest === 'fizz') this.guest = new Guest(this, this.machine, plan.wheels[2] * 0.78);
    this.show(apps.app, true);
    this.step(0, 0, {});
  }
  badge() {
    const [mx, my, R] = this.plan.mark;
    const r = R * 0.524;
    const end = [R * 0.665, R * 0.755, 6];
    const at = [mx - R * 0.11, my - R * 0.127];
    this.b = {
      x: at[0],
      y: at[1],
      r,
      end: [mx + R * 0.555, my + R * 0.628],
      t: -1,
      gone: 0,
      n: 0,
      drop: 0,
      v: 0,
      spin: 0,
    };
    this.bombs = [
      this.put({ mesh: this.mesh(B.bomb(r)) }),
      this.put({ mesh: this.mesh(B.bombTop(r, end)), halo: 2.4 }),
      this.put({ mesh: this.mesh(B.crack(r)), halo: 0, line: 1.3 }),
    ];
    this.star = this.put({ mesh: this.mesh(B.star(R * 0.18)), halo: 0, line: 4.4 });
    const puff = this.mesh(B.puff());
    this.puffs = Array.from({ length: PUFFS }, () => ({
      t: 9,
      form: this.put({ mesh: puff, halo: 3, line: 1, off: true }),
    }));
  }

  // the word game has the wheels to itself. Any other one, or one with nothing to spell, is a medal
  show(app, now) {
    const own = app === game;
    const spells = own && !!after;
    this.spells = spells;
    this.star.off = !spells;
    for (const form of this.bombs) form.off = !spells;
    if (!spells) {
      Object.assign(this.b, { t: -1, gone: 0, drop: 0, v: 0, spin: 0 });
      this.flash = 0;
      for (const p of this.puffs) {
        p.form.off = true;
        p.t = 9;
      }
    }
    this.machine.leave(!spells, now);
    this.coin.show(spells ? null : (app ?? rosette), now);
    this.guest?.show(own, now || !own);
    const advice = document.querySelector('[data-die]');
    if (advice) {
      this.dieNote ??= advice.textContent;
      advice.textContent = spells
        ? this.dieNote
        : 'Strike the medal and the fine lines around it weave a new pattern.';
    }
    const button = document.querySelector('[data-do="bomb"]');
    if (button) {
      button.textContent = spells ? 'Light the fuse' : 'Strike the medal';
    }
  }
  // the lace finds another shape, from here outwards
  recut([x, y]) {
    if (this.shock) return;
    this.shock = { x, y, r: 10, next: (this.set + 1) % this.plan.sets.length, amp: 30, v: 420 };
  }

  /* ---- the bomb ---- */
  light(still) {
    if (!this.spells) {
      if (!this.coin.want) return false;
      this.coin.flip(still);
      if (still) this.set = (this.set + 1) % this.plan.sets.length;
      else this.recut(this.plan.mark);
      return true;
    }
    const { b } = this;
    if (still) {
      const over = this.slip[0];
      this.set = (this.set + 1) % this.plan.sets.length;
      this.slip = over ? [0, 0] : this.jumped(1);
      if (over) this.machine.whole(true);
      else this.machine.scatter(b, true);
      return true;
    }
    if (b.t >= 0 || b.gone > 0) return false;
    b.t = 0;
    say.fuse();
    return true;
  }
  jumped(k) {
    const { s } = this.botch;
    return [k * s * 0.13, k * s * -0.075];
  }
  bang() {
    const { b } = this;
    b.n++;
    b.t = -1;
    b.gone = GONE;
    this.flash = 1;
    say.boom();
    this.shock = { x: b.x, y: b.y, r: 10, next: (this.set + 1) % this.plan.sets.length, amp: 46, v: 620 };
    this.puffs.forEach((p, i) => {
      const a = (i / PUFFS) * TAU + any() * 0.5;
      const s = 90 + any() * 260;
      const r = b.r * (0.32 + any() * 0.42);
      Object.assign(p, {
        t: -0.02 * i,
        x: b.x,
        y: b.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s + 40,
        r,
        spin: any() * 3 - 1.5,
      });
    });
    this.machine.scatter(b);
    this.botch.bang();
    this.guest?.bang();
    if (this.coin.want) this.coin.flip();
    if (b.n % 3 === 2) this.wave = 1; // the whole lace swims
    this.swap = b.n % 3 === 0 ? (this.swap || 0) + 1 : 0; // and its inks change places
  }
  burn(t, dt, hand) {
    const { b } = this;
    const R = this.plan.mark[2];
    if (b.t >= 0) {
      b.t += dt;
      b.spin += dt * (2 + b.t * 9);
      if (b.t > FUSE) this.bang();
    }
    if (b.gone > 0) {
      b.gone = Math.max(0, b.gone - dt);
      if (!b.gone) Object.assign(b, { drop: 1, v: 0 });
    }
    if (b.drop > 0) {
      b.v -= dt * 9;
      b.drop += b.v * dt;
      if (b.drop < 0) {
        b.drop = b.v < -1.2 ? 0.001 : 0;
        b.v = -b.v * 0.34;
        say.tick(0.3);
      }
    }
    const off = b.gone > 0 ? 9999 : b.drop * R * 5;
    const shake = b.t > 0 ? Math.sin(t * 70) * b.t * 0.9 : 0;
    const look = [
      clamp((hand.x ?? b.x) - b.x, -400, 400) / 2600,
      -clamp((hand.y ?? b.y) - b.y, -300, 300) / 2400,
    ];
    const m = M4.all(
      M4.move(b.x + shake, b.y + off, 20),
      M4.ry(look[0]),
      M4.rx(look[1]),
      M4.rz(shake * 0.01),
    );
    for (const f of this.bombs) f.m = m;
    const f = b.t > 0 ? 1 - b.t / FUSE : 1;
    b.spark = [mix(b.x + b.r * 0.62, b.end[0], f) + shake, mix(b.y + b.r * 1.28, b.end[1], f) + off];
    const beat = b.t >= 0 ? 0.16 * Math.sin(t * 40) : 0.03 * Math.sin(t * 2);
    this.star.m = M4.all(M4.move(...b.spark, 60), M4.rz(-t * 0.4 - b.spin), M4.size(1 + beat));
    for (const p of this.puffs) {
      p.t += dt;
      const k = p.t / 2.4;
      p.form.off = k < 0 || k >= 1;
      if (p.form.off) continue;
      const e = (1 - Math.exp(-p.t * 2.6)) * 0.75;
      const size = p.r * (0.3 + 1.1 * Math.sqrt(k)) * (1 - smooth(0.55, 1, k));
      p.form.m = M4.all(
        M4.move(p.x + p.vx * e, p.y + p.vy * e + 20 * p.t * p.t, 140),
        M4.rz(p.spin * p.t),
        M4.size(Math.max(0.01, size)),
      );
    }
    this.flash = Math.max(0, this.flash - dt * 1.5);
  }

  tap(x, y, still) {
    const { b, plan, botch, dog, coin, machine } = this;
    if (!still && botch.near(x, y)) return (botch.tap(), true);
    if (Math.hypot(x - b.x, y - b.y) < plan.mark[2] * 1.05) return this.light(still);
    if (still) return false;
    if (this.guest?.near(x, y)) return (this.guest.tap(), true);
    if (coin.near(x, y)) return (coin.flip(), true);
    if (dog.near(x, y)) return (dog.tap(), true);
    return machine.near(x, y) && dog.jump();
  }
  step(t, dt, hand) {
    if (this.spells) this.burn(t, dt, hand);
    this.machine.step(dt, hand.here);
    this.dog.step(t, dt, hand);
    this.botch.step(t, dt, hand);
    this.coin.step(t, dt, hand);
    this.guest?.step(t, dt, hand, this.b.t >= 0);
    // the colours follow the robot's pushes, not at once
    const goal = this.jumped(this.botch.off);
    const k = this.botch.off === 1 ? 1 : 1 - Math.exp(-dt * 26);
    if (dt)
      this.slip = this.slip.map((v, i) => (Math.abs(v - goal[i]) < 0.05 ? goal[i] : mix(v, goal[i], k)));
    if (this.wave) {
      this.wave = this.wave < 0.01 ? 0 : this.wave - dt / 7;
      this.fresh = true;
    }
  }
  draw(R, common) {
    const { disc, burst } = this.cx.cut;
    const { b } = this;
    const [mx, my, r] = this.plan.mark;
    gl.disable(gl.DEPTH_TEST);
    disc.use(common, { uR: R, uBox: [mx, my, r + 2, r + 2], uRad: r });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const fire = (at, s, inner, seed) => {
      burst.use(common, { uR: R, uBox: [...at, s, s], uRad: s, uIn: inner, uAmt: 1, uSeed: seed });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    if (b.t >= 0) fire(b.spark, r * (0.55 + 0.2 * Math.sin(b.t * 50)), r * 0.16, Math.floor(b.t * 22));
    if (this.flash > 0) {
      const k = 1 - this.flash;
      const s = r * (1.2 + k * 5.4);
      fire([b.x, b.y], s, s * (0.02 + k * 0.78), b.n);
    }
    super.draw(R, common);
    gl.disable(gl.DEPTH_TEST);
    this.coin.draw(R, common);
  }
}
