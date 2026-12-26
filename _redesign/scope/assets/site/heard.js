/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture and the sound are one signal. This hands the tune what is on the glass at this moment, and hands the beam
// what is sounding, so that the letter you hear is the letter that swells.
import { state } from './state.js';
import { S, w } from './box.js';
import { band } from './page.js';
import { stale } from './writing.js';
import { clamp } from './kit/shape.js';
import { picture } from './tune.js';
import { sound } from './noise.js';

const PLAY = 4,
  PITCH = [1, 1.5, 0.75, 2, 1.68];
picture.live = !band;
picture.now = (_, count, who) => S[state.current]?.heard?.(count, who) ?? null;
w.noise = (name, o) => sound.play(name, o);
w.blip = (i, lines) => {
  sound.play('blip', { pitch: PITCH[i % PITCH.length], lines });
  state.buzz = Math.max(state.buzz, 0.5);
};

w.lit = {};
w.hums = [];
w.level = 0;
let on = false;
export function listen() {
  if (on !== sound.on) {
    on = sound.on;
    sound.play('click');
    stale(PLAY); // the word on its button is another one
  }
  w.lit = {};
  w.hums = [];
  w.level = 0;
  if (!on) return;
  const now = sound.desk.ctx.currentTime;
  for (const n of picture.struck) {
    const age = now - n.when;
    if (age < 0 || age > n.len + 0.8) continue;
    const e = n.loud * (1 - Math.exp(-age * 50)) * Math.exp(-Math.max(0, age - n.len * 0.35) * 5);
    if (n.hum) {
      w.hums.push([n.hum, e]);
      continue;
    }
    w.level = Math.max(w.level, clamp(e));
    if (n.what != null) w.lit[n.what] = Math.max(w.lit[n.what] ?? 0, e);
    if (n.notes && !(w.t - S[PLAY].mine < 6)) {
      w.notes = n.notes;
      w.div = 1;
    }
  }
}
