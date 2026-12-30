/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /studio/: what hangs on the wall is not a picture any more. Each pack holds loose things that belong to its game: figures,
// coins and a magnet, sand, crystals and a ball, letters. They fall in when a pack is first seen, slide when it swings, and
// are thrown about when it is turned over. Nothing is drawn while nothing moves.
import { clamp, dice } from '../_base/assets/site/toys/play.js';
import { STAND, CHEER, coin, magnet, troop } from './army.js';
import { crystal } from './gem.js';
import { SandWindow } from './sand.js';
import { clock, on, power, scroll, scrolled, shaped, surface } from './stage.js';

const GRAVITY = 2300; // points a second, each second
const SWAY = 3.2; // how much more than in the world a swing throws them
const BOUNCE = 0.28;
const roll = dice(17);

// Round things in a box that hangs askew. `r` is in widths of the box.
class Loose {
  constructor(things) {
    this.all = things;
    this.still = 0;
  }
  fit(c, w, h) {
    const k = this.w ? w / this.w : 0;
    Object.assign(this, { c, w, h });
    for (const [i, b] of this.all.entries()) {
      b.s = b.r * w;
      if (k) [b.x, b.y] = [b.x * k, b.y * k];
      else
        Object.assign(b, {
          x: roll.between(b.s, w - b.s),
          y: -roll.between(0, h * 1.3) - i * 3,
          vx: roll.between(-60, 60),
          vy: 0,
          a: b.up ? 0 : roll() * 6,
          spin: 0,
        });
    }
    this.still = 0;
  }
  toss(power = 1) {
    for (const b of this.all) {
      b.vx += roll.between(-620, 620) * power;
      b.vy -= roll.between(250, 1150) * power;
    }
    this.still = 0;
  }
  // `angle` is how far the pack hangs over, `push` how quickly its swing changes
  play(dt, angle, push) {
    const { all, w, h } = this;
    const [gx, gy] = [Math.sin(-angle * SWAY) * GRAVITY - push, Math.cos(angle) * GRAVITY];
    if (Math.abs(push) > 160) this.still = 0;
    let fast = 0;
    const steps = 3;
    const d = Math.min(dt, 1 / 30) / steps;
    for (let k = 0; k < steps; k++) {
      for (const b of all) {
        b.vx = (b.vx + gx * d) * 0.998;
        b.vy = (b.vy + gy * d) * 0.998;
        b.x += b.vx * d;
        b.y += b.vy * d;
      }
      for (let i = 0; i < all.length; i++) {
        const b = all[i];
        for (let j = i + 1; j < all.length; j++) {
          const o = all[j];
          const [dx, dy] = [o.x - b.x, o.y - b.y];
          const gap = b.s + o.s;
          const far = dx * dx + dy * dy;
          if (far >= gap * gap) continue;
          const l = Math.sqrt(far) || 0.01;
          const [nx, ny] = [dx / l, dy / l];
          const [mb, mo] = [1 / (b.s * b.s), 1 / (o.s * o.s)];
          const over = ((gap - l) * 0.85) / (mb + mo);
          b.x -= nx * over * mb;
          b.y -= ny * over * mb;
          o.x += nx * over * mo;
          o.y += ny * over * mo;
          const into = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
          if (into >= 0) continue;
          const hit = (-into * (1 + (into < -120 ? BOUNCE : 0))) / (mb + mo);
          b.vx -= nx * hit * mb;
          b.vy -= ny * hit * mb;
          o.vx += nx * hit * mo;
          o.vy += ny * hit * mo;
        }
        // the sides and the floor, and nothing above: a pack is filled from the top
        if (b.x < b.s) [b.x, b.vx] = [b.s, Math.abs(b.vx) * BOUNCE];
        if (b.x > w - b.s) [b.x, b.vx] = [w - b.s, -Math.abs(b.vx) * BOUNCE];
        if (b.y > h - b.s) {
          b.y = h - b.s;
          b.vy = b.vy > 90 ? -b.vy * BOUNCE : 0;
          b.vx *= 1 - 5 * d;
        }
        if (b.y < b.s && b.vy < 0 && b.y > -h * 0.2) b.vy *= -BOUNCE;
      }
    }
    for (const b of all) {
      const v = Math.hypot(b.vx, b.vy);
      fast = Math.max(fast, v);
      // Figures keep their heads up, more or less. The rest rolls.
      b.spin = b.up ? (clamp(b.vx / 500, -0.7, 0.7) + b.lie - b.a) * 9 : b.vx / b.s;
      b.a += b.spin * dt * (v > 14 || b.up ? 1 : 0);
    }
    this.still = fast < 26 ? this.still + dt : 0;
    return this.still < 0.35;
  }
  draw() {
    const { c, w, h, all } = this;
    c.clearRect(0, 0, w, h);
    for (const b of all) {
      c.save();
      c.translate(b.x, b.y);
      b.draw(c, b);
      c.restore();
    }
  }
}

// --- what is in them
const mob = () => {
  let cast = null;
  const man = (kind) => (c, b) => {
    cast ??= troop(b.s * 2.5, Math.min(2, devicePixelRatio || 1));
    cast.put(c, kind, Math.hypot(b.vx, b.vy) > 260 ? CHEER : STAND, 0, b.s * 1.05, b.a);
  };
  const things = [{ r: 0.15, up: true, lie: 0.3, draw: (c, b) => (c.rotate(b.a), magnet(c, b.s * 2)) }];
  for (let i = 0; i < 8; i++) things.push({ r: 0.043, draw: (c, b) => (c.rotate(b.a), coin(c, b.s, 0)) });
  for (let i = 0; i < 26; i++)
    things.push({
      r: 0.056,
      up: true,
      lie: roll.between(-0.5, 0.5),
      draw: man(i % 7 === 3 ? 'red' : 'blue'),
    });
  return new Loose(things);
};
const gems = () => {
  const things = [
    {
      r: 0.062,
      draw: (c, b) => {
        const glow = c.createRadialGradient(0, 0, 0, 0, 0, b.s * 3);
        glow.addColorStop(0, 'rgba(255, 207, 137, .6)');
        glow.addColorStop(1, 'rgba(255, 207, 137, 0)');
        c.fillStyle = glow;
        c.fillRect(-b.s * 3, -b.s * 3, b.s * 6, b.s * 6);
        c.beginPath();
        c.arc(0, 0, b.s, 0, 7);
        c.fillStyle = '#ffcf89';
        c.fill();
      },
    },
  ];
  for (let i = 0; i < 22; i++)
    things.push({
      r: roll.between(0.05, 0.085),
      draw: (c, b) => (c.rotate(b.a), crystal(c, b.s * 1.12, i % 5 === 2)),
    });
  return new Loose(things);
};
const tiles = () =>
  new Loose(
    [...'LEXORASATWORDSMNEMONIC'].map((letter, i) => ({
      r: 0.072,
      up: true,
      lie: roll.between(-0.9, 0.9),
      draw: (c, b) => {
        const s = b.s * 0.92;
        c.rotate(b.a);
        c.fillStyle = 'rgba(30, 40, 20, .3)';
        c.beginPath();
        c.roundRect(-s + 1, -s + 2.5, s * 2, s * 2, s * 0.4);
        c.fill();
        c.fillStyle = i % 4 ? '#fffaf0' : '#315a4d';
        c.beginPath();
        c.roundRect(-s, -s, s * 2, s * 2, s * 0.4);
        c.fill();
        c.fillStyle = i % 4 ? '#203b35' : '#fffaf0';
        c.font = `700 ${s * 1.35}px "Atkinson Hyperlegible Next", "Lilita One", Georgia, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(letter, 0, s * 0.08);
      },
    })),
  );
class Bag extends SandWindow {
  made() {
    super.made();
    this.toy.closed = true;
  }
  toss() {
    for (const x of [0.2, 0.42, 0.6, 0.83]) this.toy.tap(x, 0.94);
    this.still = 0;
  }
  play(dt, angle, push) {
    this.toy.go(0, clamp(-angle * 22 - push / 700, -1.4, 1.4));
    this.toy.step(dt);
    this.still = this.toy.moving || this.toy.air.length ? 0 : (this.still ?? 0) + dt;
    return this.still < 0.4;
  }
  draw() {
    super.draw(0);
  }
}

const packs = [];
for (const [name, make] of [
  ['mm', mob],
  ['dz', () => new Bag(power.level)],
  ['aa', gems],
  ['lx', tiles],
]) {
  const pack = document.querySelector(`.pack--${name}`);
  const blister = pack.querySelector('.blister');
  const canvas = document.createElement('canvas');
  canvas.className = 'loose';
  canvas.setAttribute('aria-hidden', 'true');
  blister.append(canvas);
  packs.push({
    pack,
    blister,
    canvas,
    make,
    hanger: pack.querySelector('.hanger'),
    model: null,
    was: 0,
    speed: 0,
    side: 'front',
    busy: true,
  });
}

function fit(one) {
  const [w, h] = [one.blister.clientWidth, one.blister.clientHeight];
  if (!w) return;
  one.model ??= one.make();
  one.model.fit(surface(one.canvas, w, h, 7e5).c, w, h);
  one.busy = true;
  if (power.level !== 'still') return;
  for (let i = 0; i < 400; i++) one.model.play(1 / 60, 0, 0);
  one.model.draw();
}

function step(dt) {
  scrolled(dt);
  let busy = false;
  for (const one of packs) {
    const r = one.blister.getBoundingClientRect();
    if (r.bottom < -40 || r.top > innerHeight - 30) continue;
    if (!one.model) fit(one);
    if (!one.model) continue;
    // The pack hangs on a pendulum in studio.js, which writes its angle on the element.
    const angle = (parseFloat(one.hanger.style.getPropertyValue('--swing')) || 0) / 57.3;
    const speed = (angle - one.was) / Math.max(dt, 0.008);
    const push = clamp(((speed - one.speed) / Math.max(dt, 0.008)) * r.height * 1.4, -9000, 9000);
    [one.was, one.speed] = [angle, speed];
    const side = one.pack.getAttribute('data-side') ?? 'front';
    if (side !== one.side) {
      one.side = side;
      one.model.toss();
      one.busy = true;
    }
    if (angle || Math.abs(push) > 1) one.busy = true;
    if (!one.busy) continue;
    one.busy = one.model.play(dt, angle, push);
    one.model.draw();
    busy = true;
  }
  return busy || Math.abs(scroll.speed) > 0.01;
}

shaped(() => {
  for (const one of packs) if (one.model || power.level === 'still') fit(one);
});
on(() => {
  for (const one of packs) if (one.model) fit(one);
});
const time = clock(step);
for (const what of ['scroll', 'pointermove', 'click', 'keyup'])
  addEventListener(what, () => power.level !== 'still' && time.wake(), { passive: true });
