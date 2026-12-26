/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What can be heard on the desk: nobody has to say so, it is looked up from what everybody is doing.
import { state } from './state.js';
import { hero, dog, Z, G } from './stage.js';
import { A } from './runner.js';
import { M } from './pencil.js';
import { E } from './eraser.js';
import { eye } from './view.js';
import { hear, ear, sound } from './noise.js';
import { who } from './tune.js';
const { abs } = Math;

const was = { air: false, way: 0, steps: 0, scratch: 0, rub: 0, poke: 0, stop: 0, pose: '', line: 0 };
const feet = (dt) => {
  const air = hero.pose === 'up' || hero.pose === 'down',
    mine = A.mode === 'play' ? 1 : 0.45; // when it plays itself, it does so quietly
  if (air && !was.air && hero.pose === 'up') hear('jump', hero.x, { gain: mine });
  if (!air && was.air && !A.gone) hear(sole(), hero.x, { gain: mine, pitch: 0.8 });
  was.air = air;
  if (air || A.gone || !(hero.pose === 'run' || hero.pose === 'climb')) return;
  was.way += abs(hero.v) * dt;
  if (was.way < (hero.pose === 'climb' ? 0.7 : 1.35)) return;
  was.way = 0;
  hear(hero.pose === 'climb' ? 'rung' : sole(), hero.x, { gain: 0.42 * mine, wild: 0.3 });
};
const sole = () => Z[A.i].sole?.(hero.y) ?? 'step';
const every = (what, secs, dt) => {
  was[what] -= dt;
  if (was[what] > 0) return false;
  was[what] = secs * (0.8 + Math.random() * 0.4);
  return true;
};

export const listen = (dt) => {
  ear.x = eye.x;
  ear.w = eye.w;
  const stop = Math.round(state.fc);
  if (stop !== was.stop) sound?.mood((was.stop = stop));
  // the tune is whistled by Botch. When he has been rubbed out, there is only the guitar
  who.whistles = !A.gone;
  if (!sound?.on) return;
  feet(dt);
  if (dog.pose !== was.pose) {
    if (dog.pose === 'proud') hear('bark', dog.x);
    if (dog.pose === 'leap') hear('jump', dog.x, { gain: 0.3, pitch: 1.6 });
    was.pose = dog.pose;
  }
  if ((dog.pose === 'draw' || dog.pose === 'reach') && every('scratch', 0.13, dt)) hear('pencil', dog.x);
  const l = M.down?.d;
  if (l && l.pts.length !== was.line && every('scratch', 0.1, dt)) {
    was.line = l.pts.length;
    hear('pencil', l.pts.at(-1)[0], { pitch: 0.9 });
  }
  if (E.state === 'rub' && every('rub', 0.36, dt)) hear('rub', E.x);
  if (G.poke && G.poke !== was.poke) {
    was.poke = G.poke;
    hear('hello', hero.x);
  }
};
