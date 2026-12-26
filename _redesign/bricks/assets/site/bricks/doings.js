/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes on in the builds from one moment to the next: the countdown, the things that hop and settle.
import { smooth } from '../kit/shape.js';
import { ROCKET, now, state } from './now.js';
import { typeOn } from './typing.js';

const SAYS = [
  [0.9, '3'],
  [1.8, '2'],
  [2.7, '1'],
  [4.4, 'GO'],
  [7.4, 'BYE'],
  [10.6, 'HELLO'],
];
export const landNow = () => {
  now.launch = null;
  state.rise = state.shake = 0;
};
function launching(dt) {
  const t = (now.launch += dt);
  state.board = SAYS.find(([end]) => t < end)?.[1] ?? 'READY';
  state.shake = t > 1.8 && t < 5 ? smooth(1.8, 3, t) : t > 8 && t < 10.4 ? 0.5 : 0;
  state.rise =
    t < 2.7
      ? 0
      : t < 7.2
        ? 5.2 * (t - 2.7) ** 2.1
        : t < 10.6
          ? 78 * (1 - smooth(7.2, 10.6, t)) ** 1.6
          : 0.8 * Math.abs(Math.sin((t - 10.6) * 6)) * Math.exp(-(t - 10.6) * 4);
  if (t > 12) landNow();
}
export function act(dt) {
  state.jump = Math.max(0, state.jump - dt * 1.6);
  state.shock = Math.max(0, state.shock - dt * 0.5);
  for (let i = 0; i < 28; i++) state.key[i] = Math.max(0, state.key[i] - dt * 7);
  if (now.launch != null) launching(dt);
  else if (Math.round(now.u) !== ROCKET) state.board = 'READY';
  typeOn(dt);
}
