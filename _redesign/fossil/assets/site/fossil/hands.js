/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap clears a circle in the sand. Fetch and the beetle notice where it landed.
import { say } from './sound.js';
import { any, dust, grain } from './stage.js';
import { layerAt } from './plan.js';
import { TAU } from '../kit/shape.js';
import { dig } from './state.js';
import { setOff } from './studio.js';
import { tapLetter } from './letters.js';
import { hop } from './moves.js';

export const hand = { x: 0, y: 0, on: false, idle: 9 };
export const puff = (x, py, n, sp, k = layerAt(py), size = 14, z = 6) => {
  for (let i = 0; i < n; i++) {
    const a = any() * TAU,
      s = sp * (0.3 + any());
    dust.add(
      x + Math.cos(a) * 6,
      -py + Math.sin(a) * 6,
      z,
      Math.cos(a) * s,
      Math.sin(a) * s,
      10 + any() * 26,
      size * (0.6 + any()),
      0.8 + any() * 1.1,
      grain[k],
      1,
    );
  }
};
export const spray = (x, py, dx, dyy, n, sp, k = layerAt(py), big = 1) => {
  for (let i = 0; i < n; i++) {
    const a = Math.atan2(dyy, dx) + (any() - 0.5) * 1.5,
      s = sp * (0.25 + any() * 0.9),
      g = grain[k],
      b = 0.7 + any() * 0.5;
    dust.add(
      x + (any() - 0.5) * 26,
      -py + (any() - 0.5) * 26,
      3 + any() * 8,
      Math.cos(a) * s,
      -Math.sin(a) * s,
      60 + any() * 170,
      (0.55 + any() * any() * 1.7) * big,
      0.5 + any() * 0.7,
      [g[0] * b, g[1] * b, g[2] * b],
    );
  }
};
export const inTag = (x, py) =>
  dig.tagged.some((a) => {
    const d = [x - a.x, py - a.y];
    return Math.abs(d[0]) < a.w / 2 && Math.abs(d[1]) < a.h / 2;
  });
export function strike(mode, x, py, dx, dyy, R, f, deep) {
  dig.G.seed = Math.floor(any() * 90);
  dig.G.touch(mode, x, py, dx, dyy, R, f, deep);
  if (dig.big?.state === 'lying') {
    for (const m of dig.big.marks) if (!m.on && Math.hypot(m.x - x, m.y - py) < R * 0.95) m.on = 1;
  }
}
export const freed = () =>
  dig.big.marks.length ? dig.big.marks.reduce((s, m) => s + m.on, 0) / dig.big.marks.length : 0;
export function work(dt) {
  hand.idle += dt;
  if (hand.idle > 1.1) hand.on = false;
}
addEventListener('click', (e) => {
  if (!dig.ready || e.button || e.target.closest('a, button, .tag, .desk, .top')) return;
  tap(e.clientX, e.clientY + scrollY);
  dig.wake();
});
export function tap(x, py) {
  Object.assign(hand, { x, y: py, on: true, idle: 0 });
  if (dig.crew?.poke(x, py) || tapLetter(x, py)) return;
  if (!dig.bom.gone && Math.hypot(x - dig.bom.x, py - dig.bom.y) < dig.bom.R * 1.2) return setOff();
  for (const s of dig.shells) if (Math.hypot(s.position.x - x, s.position.y + py) < s.R) return hop(s);
  if (dig.big.state === 'lying' && dig.big.pts.some((p) => Math.hypot(p.x - x, p.y + py) < 26)) {
    dig.big.twitch = 0.5;
    for (const m of dig.big.marks) if (Math.hypot(m.x - x, m.y - py) < 60) m.on = 1;
    say.rattle();
  }
  strike(6, x, py, 0, 1, dig.small ? 44 : 58, 0.96);
  say.tap(0.45);
  puff(x, py, 4, 60);
  spray(x, py, 0, -1, 14, 200);
}
