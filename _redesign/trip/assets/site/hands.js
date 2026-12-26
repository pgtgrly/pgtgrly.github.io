/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand does here: point, touch, calm it all down, go to a section.
import { state } from './state.js';
import { HW, ZB } from './light.js';
import { U } from './skin.js';
import { canvas, $ } from './stage.js';
import { eye, RAY, seen } from './gaze.js';
import { bangB, swap } from './bang.js';
import { botch, fetch, hello } from './crew/company.js';
import { sound, draw } from './scene.js';

// what each thing sounds like when it is touched, against the plainest of them
const PITCH = {
  cup: 5,
  table: 0.9,
  chair: 0.45,
  tiles: 2.7,
  lamp: 3.6,
  radio: 1.8,
  pot: 1.35,
  plant: 2.4,
  picture: 1.6,
  curtain: 1.2,
  floor: 0.6,
  rug: 0.67,
};
export const point = (e, on) => {
  eye.x = e.clientX / state.W;
  eye.y = e.clientY / state.H;
  eye.on = on;
  eye.t = state.time;
  eye.name = seen(e.clientX, e.clientY);
  eye.p.copy(RAY);
};
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    point(e, !e.target.closest?.('.leaf.on, .top, .knobs'));
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  eye.on = false;
});
canvas.addEventListener('click', (e) => {
  point(e, eye.on);
  poke(eye.name);
});
export function poke(name) {
  const p = RAY;
  sound.play('touch', { pitch: PITCH[name] ?? 1 });
  const r = U.uRing.value,
    X =
      Math.abs(p.z - ZB) < 0.3
        ? [p.x, p.y]
        : p.x > HW - 0.3
          ? [HW + p.z - ZB, p.y]
          : p.x < -HW + 0.3
            ? [-HW - p.z + ZB, p.y]
            : null;
  if (X && state.live) r[state.ring++ % 6].set(X[0], X[1], state.time, state.ring % 6);
  ({ bomb: () => bangB.click(), tiles: swap, botch: () => hello(botch), fetch: () => hello(fetch) })[
    name
  ]?.();
  if (!state.live) draw();
}
export const calmB = $('[data-calm]'),
  calmed = () => {
    calmB.setAttribute('aria-pressed', state.calm);
    calmB.textContent = state.calm ? 'Let it go' : 'Calm it down';
  };
