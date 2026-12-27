/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// When each sound in tune.js is heard.
import { STUDIO } from './page.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

// someone who presses a horn wants to hear a horn, unless they have turned the sound off before
const silenced = () => {
  try {
    return sessionStorage.getItem('sound') === 'off';
  } catch {
    return false;
  }
};

export function noise(w) {
  const sound = new Sound(plan);
  let horns = 0;
  let passing = false;
  return {
    at: (i) => sound.mood(i),
    horn() {
      const which = horns++;
      if (!sound.on && !silenced()) sound.set(true).then(() => sound.play('horn', { which }));
      else sound.play('horn', { which });
      sound.play('bark', { wait: 0.7, gain: 0.7, pan: -0.5 });
    },
    bang() {
      sound.play('boom', { wait: 0.35 });
      sound.play('letters', { wait: 2.0 });
    },
    // the tailgate comes down and the next one is behind it
    plank() {
      sound.play('latch');
      sound.play('drop', { wait: 0.7 });
      sound.play('letters', { wait: 0.5, gain: 0.6 });
    },
    met: (who) => sound.play(who === 'dog' ? 'bark' : 'hello'),
    tick() {
      const beside = Math.abs(w.lead - w.S) < 3 && w.x > 2.4;
      if (beside && !passing) sound.play('past', { pan: -0.4 });
      passing = beside;
      if (w.i === STUDIO && w.wheel > 1.2) sound.play('chain', { gain: 0.3, gap: 3 });
    },
  };
}
