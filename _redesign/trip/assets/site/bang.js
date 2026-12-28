/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb: a fuse, then the room goes round through itself and comes back spelled differently.
import { state } from './state.js';
import { smooth } from './kit/shape.js';
import { U } from './skin.js';
import { tall } from './stage.js';
import { show, setWord } from './things.js';
import { sound, draw, tune } from './scene.js';

/* the bomb: a fuse, then the room goes round through itself and comes back spelled differently */
export let bang = null;
export const bangB = document.querySelector('[data-bang]');
if (bangB && state.toy) bangB.textContent = 'Tune it in';
export function resetTune() {
  bang = null;
  state.word = state.wk = 0;
  U.uOut.value = 0;
  setWord();
  if (bangB) bangB.textContent = state.toy ? 'Tune it in' : 'Light the bomb';
}
bangB?.addEventListener('click', () => {
  if (state.toy) return tune();
  if (bang) return;
  bang = { t: 0 };
  sound.play('fuse');
  if (!state.live) {
    bang = { t: 9 };
    swap();
    bang = null;
    draw();
  }
});
export const swap = () => {
  if (state.toy) return tune();
  state.word = state.word ? 0 : 1;
  if (!state.live) state.wk = state.word;
  setWord();
  bangB.textContent = state.word ? 'Light it again' : 'Light the bomb';
};
export function boom(dt) {
  if (!bang) {
    U.uOut.value = 0;
    return;
  }
  const w = bang.t;
  bang.t += dt;
  const t = bang.t;

  if (w < 1.1 && t >= 1.1) {
    sound.play('whoomp');
    show('bomb', false);
    show('star', false);
    state.dirty = true;
  }
  if (w < 3.3 && t >= 3.3) swap();
  if (w < 6.7 && t >= 6.7) {
    bang = null;
    setWord();
    U.uOut.value = 0;
    return;
  }
  const a = smooth(1.1, 3.0, t),
    b = smooth(4.3, 6.2, t),
    full = state.calmK > 0.5 ? 0.22 : 1;
  U.uOut.value = full < 1 ? Math.PI * full * Math.sin(Math.PI * smooth(1.1, 5.2, t)) : Math.PI * (a + b);
  U.uHub.value.set(tall ? 0.1 : 0.28, 1.42, -0.85, 1.36);
}
