/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big skeleton that gets up, and the small ones that hatch.
import { dig } from './state.js';
import { quiet, awake } from './plan.js';
import { say } from './sound.js';
import { any } from './stage.js';
import { strike, puff, inTag, freed, spray } from './hands.js';
import { TAU, smooth } from '../kit/shape.js';
import { Walker } from './walker.js';
import { later } from './moves.js';
import { still0 } from './finds.js';

function route(k) {
  const L = dig.big.L,
    x = dig.big.x,
    Y = dig.big.y,
    R = dig.W + L * 0.75;
  if (dig.small)
    return [
      [x, Y],
      [x + L * 0.18, Y - L * 0.02],
      [x + L * 0.36, Y - L * 0.24],
      [x + L * 0.2, Y - L * 0.56],
      [x - L * 0.1, Y - L * 0.72],
      [-L * 0.3, Y - L * 0.78],
      [-L * 0.95, Y - L * 0.8],
    ];
  return [
    [x, Y],
    [x + L * 0.2, Y + L * 0.01],
    [x + L * 0.42, Y - L * 0.14],
    [x + L * 0.34, Y - L * 0.46],
    [x + L * 0.02, Y - L * 0.5],
    [x - L * 0.12, Y - L * 0.26],
    [x + L * 0.1, Y + L * 0.02],
    [x + L * 0.5, Y + L * 0.1],
    [R, Y + L * 0.06],
    [R + L * 0.4, Y + L * 0.06],
  ];
}
export function rise() {
  if (dig.big.state !== 'lying') return;
  dig.big.state = 'rising';
  dig.big.t = 0;
  dig.big.route(route());
  quiet.clear();
  quiet.done();
  dig.lost = true;
  say.rattle();
  dig.big.onStep = (p, a, j) => {
    const R = dig.big.L * 0.058;
    if (p.x < -40 || p.x > dig.W + 40) return;
    strike(3, p.x, -p.y, Math.cos(a), -Math.sin(a), R, 0.95);
    puff(p.x, -p.y, 3, 60, undefined, 11);
    say.step(1);
  };
}
const kids = [];
export function hatch(x, py) {
  const n = dig.small ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.3,
      L = (dig.small ? 130 : 186) * (0.85 + any() * 0.3),
      k = new Walker(L, x, -py, a),
      c = Math.cos(a),
      s = Math.sin(a),
      wig = (any() - 0.5) * 300;
    k.route([
      [x - c * 6, -py - s * 6],
      [x + c * 130, -py + s * 130],
      [x + c * 380 - s * wig, -py + s * 380 + c * wig],
      [x + c * 760, -py + s * 760],
      [x + c * (dig.W + 500), -py + s * (dig.W + 500)],
    ]);
    k.lie = 0;
    k.fat = 2;
    k.t = -i * 0.12;
    k.speed = 210 + any() * 90;
    k.onStep = (p, a2) => {
      if (Math.abs(-p.y - dig.y - dig.H / 2) < dig.H * 0.7 && !inTag(p.x, -p.y))
        dig.G.touch(3, p.x, -p.y, Math.cos(a2), -Math.sin(a2), L * 0.08, 0.8);
    };
    kids.push(k);
  }
}
export function animals(dt) {
  awake.clear();
  const b = dig.big;
  b.twitch = Math.max(0, (b.twitch || 0) - dt);
  if (b.state === 'lying') {
    if (freed() > 0.5) {
      later(0.3, rise);
      b.marks = [];
    }
  } else {
    b.t += dt;
    if (b.state === 'rising') {
      b.lie = smooth(1.5, 0.15, b.t * 0.72);
      b.shake = smooth(1.75, 2.0, b.t) * smooth(3.3, 2.9, b.t);
      b.jaw = smooth(2.6, 3, b.t) * smooth(4.1, 3.7, b.t);
      if (b.shake > 0.2 && any() < dt * 46) {
        const p = b.pts[Math.floor(any() * 19)];
        spray(p.x, -p.y, any() - 0.5, any() - 0.5, 10, 420, undefined, 1.5);
        puff(p.x, -p.y, 2, 130);
      }
      if (b.shake > 0.3 && !b.rat) {
        b.rat = 1;
        say.rattle();
      }
      if (b.t > 3.5) {
        b.state = 'walking';
        b.rat = 0;
      }
    } else if (b.state === 'walking') {
      b.lie = 0;
      b.shake = 0;
      b.jaw = Math.max(0, Math.sin(dig.t * 0.9) - 0.8) * 3 * smooth(3, 5, b.t);
      const v = b.L * 0.19 * smooth(3.5, 4.5, b.t);
      b.d += v * dt;
      b.turn = Math.sin(dig.t * 0.5) * 0.35;
      if (b.d > b.len - b.L * 0.2) {
        b.state = 'gone';
        b.t = 0;
      }
    } else if (b.state === 'gone' && b.t > 26 && Math.abs(b.s.y - dig.y - dig.H / 2) > dig.H) {
      dig.big.state = 'lying';
      dig.big.path = null;
      still0();
      dig.lost = true;
      dig.opens[3] = -1e4;
      dig.G.touch(5, b.s.x, b.s.y, 0, 1, b.L * 0.5, 1, 14);
    }
    if (b.state === 'rising' || b.state === 'walking') b.draw(awake, dig.t, dig.t);
  }
  for (let i = kids.length - 1; i >= 0; i--) {
    const k = kids[i];
    k.t += dt;
    if (k.t < 0) continue;
    k.d += k.speed * dt * smooth(0, 0.4, k.t);
    k.jaw = 0.4 + 0.4 * Math.sin(dig.t * 7 + i);
    k.turn = Math.sin(dig.t * 3 + i) * 0.3;
    if (k.d > k.len - 40) {
      kids.splice(i, 1);
      continue;
    }
    k.draw(awake, dig.t, dig.t * 2 + i);
  }
  awake.done();
}
