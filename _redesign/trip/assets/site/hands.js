// What a hand does here: point, touch, calm it all down, go to a section.
import { state } from './state.js';
import { HW, ZB } from './light.js';
import { U } from './skin.js';
import { canvas, $ } from './stage.js';
import { eye, RAY, seen } from './gaze.js';
import { bangB } from './bang.js';
import { sound, draw } from './scene.js';

/* hands */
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
  sound.touch(name);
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
  if (name === 'bomb') bangB.click();
  if (!state.live) draw();
}
export const calmB = $('[data-calm]'),
  calmed = () => {
    calmB.setAttribute('aria-pressed', state.calm);
    calmB.textContent = state.calm ? 'Let it go' : 'Calm it down';
  };
