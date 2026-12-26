/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The faces in the curtains: one for each talk, and one that only listens.
import { state } from './state.js';
import { clamp, smooth } from './kit/shape.js';
import { HW } from './light.js';
import { U } from './skin.js';
import { cam } from './stage.js';
import { hot, eye } from './gaze.js';

/* the faces in the curtains: one for each talk, and one that only listens */
const talks = [...document.querySelectorAll('.talks li')],
  SPOT = [
    [-2.01, 1.52, 0.34],
    [-0.6, 1.7, 0.4],
    [-0.42, 0.84, 0.34],
    [-2.02, 0.66, 0.27],
  ];
const LISTENER = SPOT.length - 1; // the last one never speaks
let sayT = 0;
talks.forEach((l, i) => {
  const who = i % LISTENER, // more talks than faces: they take turns
    on = () => {
      state.says = who;
      sayT = 0;
    },
    off = () => {
      if (state.says === who) state.says = -1;
    };
  l.addEventListener('pointerenter', on);
  l.addEventListener('pointerleave', off);
  l.addEventListener('focusin', on);
  l.addEventListener('focusout', off);
});
const amt = [0, 0, 0, 0],
  turn = [
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
  ];
export function curtains(dt) {
  sayT += dt;
  const base = smooth(0.9, 1.8, state.u) * (1 - smooth(3.9, 4.7, state.u)) * (1 - state.calmK);
  SPOT.forEach(([z, y, s], i) => {
    let h = 0;
    for (const v of hot) h += v.w * Math.exp(-((v.x + HW) ** 2 + (v.y - y) ** 2 + (v.z - z) ** 2) * 2.2);
    const to = clamp(
      base * (0.8 + 0.12 * Math.sin(state.time * 0.37 + i * 1.9)) + h * 0.75 + (state.says === i ? 0.3 : 0),
      0,
      1.1,
    );
    amt[i] = state.live ? amt[i] + (to - amt[i]) * (1 - Math.exp(-dt * 1.6)) : to;
    U.uFace.value[i].set(z, y + 0.02 * Math.sin(state.time * 0.5 + i), s, amt[i]);
    const look = eye.on ? eye.p : cam.position,
      dx = clamp((z - look.z) * -0.55 + (state.says === i ? 0.4 : 0), -0.8, 0.8),
      dy = clamp((look.y - y) * 0.4, -0.5, 0.5),
      k = 1 - Math.exp(-dt * 2.2);
    turn[i][0] += (dx - turn[i][0]) * k;
    turn[i][1] += (dy - turn[i][1]) * k;
    const say =
        state.says === i
          ? 0.35 + 0.5 * Math.abs(Math.sin(sayT * 5.1) * Math.sin(sayT * 2.3 + 1))
          : i === LISTENER
            ? 0
            : 0.1 + 0.16 * Math.max(0, Math.sin(state.time * 0.8 + i * 2.1)),
      blink = Math.pow(Math.max(0, Math.sin(state.time * 0.53 + i * 1.7)), 60);
    U.uTurn.value[i].set(turn[i][0], turn[i][1], say, blink);
  });
}
