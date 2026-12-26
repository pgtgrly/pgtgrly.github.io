/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the town asks to be heard. The tune and the noises themselves are in tune.js, and nothing sounds until somebody asks for it.
import { clamp } from './make.js';
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';

export function hear(town) {
  const sound = (town.sound = new Sound(plan));
  const any = Math.random;
  let stop = -1;
  let rain = -1;
  let near = -1;
  town.heard = (name, o = {}) => sound.play(name, { gap: 0.05, ...o });
  // the traffic honks when it feels like it
  town.honk = () => {
    if (any() < 0.4) town.heard('honk', { gain: 0.35, pan: any() * 1.6 - 0.8, gap: 0.6 });
  };
  town.every((dt) => {
    if (!sound.on || town.still) return;
    if (stop !== Math.round(town.u)) sound.mood((stop = Math.round(town.u)));
    // rain, and the hum of the streets: louder the closer you are
    const { steady } = sound;
    if (steady?.rain) {
      const [r, n] = [Math.round((town.fall || 0) * 20) / 20, Math.round(clamp((town.S - 8) / 20) * 10) / 10];
      if (r !== rain) steady.rain.level((rain = r));
      if (n !== near) steady.street.level(0.35 + 0.65 * (near = n));
    }
    if (any() < dt * 0.3) town.heard('honk', { gain: 0.16 + 0.2 * near, pan: any() * 1.6 - 0.8, gap: 1 });
    if (any() < dt * 0.09 && !town.raining && town.night < 0.5)
      town.heard('crow', { gain: 0.5, pan: any() * 1.8 - 0.9, gap: 3 });
  });
}
