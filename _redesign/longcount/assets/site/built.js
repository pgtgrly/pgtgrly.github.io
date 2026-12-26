/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is built in the court: the machine, the pool, the birds, the things in the air.
import { state } from './state.js';
import { court } from './court.js';
import { shaft, dust, pool, sky, rain, flies } from './air.js';
import { beasts } from './beasts.js';
import { r, scene, soft, phone } from './stage.js';
import { lay } from './acts.js';

export let C = null,
  A = null,
  tall = null;
export const beam = shaft(soft ? 14 : 26),
  motes = dust(phone ? 260 : 620),
  water = pool(),
  dome = sky(),
  wetair = rain(phone ? 500 : 1100),
  fly = flies(phone ? 46 : 90),
  airy = [beam, motes, wetair, fly];
scene.add(dome, water, ...airy);
export function build() {
  tall = innerWidth / innerHeight < 0.9;
  if (C) {
    scene.remove(C.scene);
    for (const f of A.airy) scene.remove(f);
    for (const m of C.all) {
      m.geometry.dispose();
      m.lit.dispose();
      m.lit.dark.dispose();
    }
  }
  C = court(r, { tall, fine: phone ? 0.72 : 1, soft });
  A = beasts(C, { tall, soft });
  scene.add(C.scene, ...A.airy);
  state.dirty = true;
  lay();
  state.shownDay = null;
}
