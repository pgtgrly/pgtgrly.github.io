/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scene supplies effects and along.js follows the same sound button
// for the score. Delay making the effects until the last tap still wants them.
import { whenVisible } from '../visible.js';
import { output, pauseOutput } from './page.js';

export function effectsButton(button, load, make, label = false) {
  if (!button) return;
  button.hidden = !(window.AudioContext || window.webkitAudioContext);
  if (button.hidden) return;
  let set,
    request = 0;
  const say = (on) => {
    button.setAttribute('aria-pressed', on);
    if (label) button.textContent = on ? 'Sound off' : 'Sound on';
  };
  button.addEventListener('click', async () => {
    const id = ++request;
    const on = button.getAttribute('aria-pressed') !== 'true';
    say(on);
    try {
      if (!on) {
        set?.(false);
        return;
      }
      if (!document.hidden) output().resume();
      if (!set) {
        const module = await load();
        if (id !== request) return;
        if (document.hidden) await whenVisible();
        if (id !== request) return;
        if (!button.isConnected || button.hidden || button.disabled) {
          say(false);
          pauseOutput();
          return;
        }
        set = make(module);
      }
      set(true);
    } catch {
      if (id !== request) return;
      say(false);
      pauseOutput();
    }
  });
}
