/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dial in the corner: which kind of pattern grows on the animals in front of you, and a button that washes them.
import { clamp } from './kit/shape.js';
import { dial as numbers, called } from './dial.js';
import { $, S, still, held } from './set.js';
import { near, regrow, wash } from './cast.js';
import { sound } from './noises.js';

export const KINDS = [0.12, 0.5, 0.92]; // spots, stripes, a maze
const TURN = 135, // degrees from the middle to either end
  FACE = 150; // points across the picture on the dial
const range = $('#dial'),
  knob = $('.knob'),
  word = $('.dial output');

export function turnTo(v) {
  range.value = Math.round(v * 100);
  knob.style.setProperty('--a', TURN * (2 * v - 1) + 'deg');
  word.textContent = called(v);
  range.setAttribute('aria-valuetext', called(v));
}
let wait = 0;
range.addEventListener('input', () => {
  const v = range.value / 100;
  if (called(v) !== word.textContent) sound.play('dab');
  turnTo(v);
  clearTimeout(wait);
  wait = setTimeout(
    () => {
      for (const c of near(S.now)) regrow(c, v);
    },
    still ? 0 : 140,
  );
});
$('.wash').addEventListener('click', () => {
  sound.play('water');
  for (const c of near(S.now)) wash(c);
});

/* turning it by hand */
const angle = (e) => {
  const b = knob.getBoundingClientRect();
  return (Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180) / Math.PI;
};
const set = (e) => {
  range.value = clamp((angle(e) + TURN) / (2 * TURN)) * 100;
  range.dispatchEvent(new Event('input'));
};
let turning = false;
knob.addEventListener('pointerdown', (e) => {
  knob.setPointerCapture(e.pointerId);
  turning = true;
  e.preventDefault();
  set(e);
});
knob.addEventListener('pointermove', (e) => {
  if (turning && Math.abs(angle(e)) < 150) set(e); // the gap at the bottom is no place to jump across
});
for (const done of ['pointerup', 'pointercancel']) knob.addEventListener(done, () => (turning = false));

/* its face is grown too: spots on one side, a maze on the other */
const grower = new Worker('/assets/site/grow.js', { type: 'module' });
grower.onmessage = ({ data }) => {
  const x = $('canvas', knob).getContext('2d'),
    im = x.createImageData(FACE, FACE);
  for (let i = 0; i < FACE * FACE; i++) {
    const k = clamp((data.a[i] / 255 - 0.46) * 9);
    im.data.fill(255 * (1 - k * 0.93), i * 4, i * 4 + 3);
    im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  if (held) grower.terminate();
};
grower.postMessage({
  t: 'flat',
  id: 'wheel',
  w: FACE,
  h: FACE,
  wave: 10,
  C: numbers(0.83),
  steps: 900,
  still: held,
});
