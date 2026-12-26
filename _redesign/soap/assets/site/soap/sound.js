/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the scene asks to be heard. The tune and the noises themselves are in tune.js, and nothing sounds until somebody asks for it.
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';

export function sounds() {
  const sound = new Sound(plan);
  let breath = 0;
  return {
    sound,
    hush: () => clearInterval(breath),
    // breath through a ring, for as long as it lasts
    blow(on) {
      clearInterval(breath);
      if (!on) return;
      const puff = () => sound.play('breath');
      puff();
      breath = setInterval(puff, 150);
    },
    pop: (size = 0.5) => sound.play('pop', { size, gain: 0.5 + size * 0.5, gap: 0.03 }),
    free: (r) => sound.play('free', { size: r, gap: 0.05 }),
    join: () => sound.play('join', { gap: 0.09 }),
    note: (step) => sound.play('glass', { step, gap: 0.02 }),
    splash: (gain = 1) => sound.play('splash', { gain }),
    voice: (who) => sound.play(who, { gap: 0.3 }),
    fizz: () => sound.play('fuse'),
    boom: () => sound.play('bang'),
    win: () => sound.play('spelt'),
    turn: () => sound.play('shutters', { gap: 1 }),
  };
}
