/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rain, lightning, lamps, the lantern, the ladders and the door that is a bookcase.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { DOOR } from './hall.js';
import { U, BAY } from './light.js';
import { sound } from './noises.js';
import { still, V } from './main.js';
import { cam, narrow, hall, ans } from './room.js';
import { ptr } from './pointing.js';

/* ---------- weather, lamps, the lantern, the ladders, the door ---------- */
export let storm = 7,
  ladTo = narrow ? 5.75 : 7.72,
  ladV = 0,
  lad2 = null;
state.lad = ladTo;
export const lan = V(5.5, 7.75, 1.05),
  lanTo = V();

export function weather(dt) {
  U.uT.value = state.time;
  storm -= dt;
  if (storm < 0 && !still) {
    storm = 14 + Math.random() * 22;
    U.uFlash.value = 1;
    sound.play('thunder', { wait: 0.9 + Math.random() * 1.5 });
  }
  const f = U.uFlash;
  f.value *= Math.exp(-dt * (storm % 0.3 > 0.2 ? 1 : 7));
  if (state.bangAt < 0) U.uDim.value = 1;
  lanTo.set(
    Math.min(8.6, cam.position.x + 3.2 + Math.sin(state.time * 0.11) * 5),
    7.72 + Math.sin(state.time * 0.7) * 0.05,
    0.98,
  );
  lan.lerp(lanTo, still ? 1 : 1 - Math.exp(-dt * 0.7));
  U.uLan.value.set(
    lan.x,
    lan.y,
    lan.z,
    1 + Math.sin(state.time * 9) * 0.04 + Math.sin(state.time * 23) * 0.03,
  );
  hall.lantern.position.copy(lan);
  hall.lantern.rotation.z = Math.sin(state.time * 1.6) * 0.1;
  const d = ladTo - state.lad;
  ladV += (d * 5 - ladV * 3.2) * dt;
  ladV = clamp(ladV, -4, 4);
  state.lad = still ? ladTo : state.lad + ladV * dt;
  hall.ladder.position.x = state.lad;
  if (hall.ladS) {
    const a = state.tall
      ? -10.6
      : ans.k > 0.4
        ? -15.2
        : mix(11.7, 8.2, smooth(1.2, 1.85, state.u)) + Math.sin(state.time * 0.16) * 0.4 + ptr.sx * -0.8;
    lad2 = lad2 ?? a;
    lad2 += (a - lad2) * (still ? 1 : 1 - Math.exp(-dt * 0.8));
    hall.ladS.position.x = lad2;
    hall.ladN.position.x =
      mix(state.tall ? 17 : 22.95, state.tall ? 20.9 : 21.0, smooth(4.12, 4.6, state.u)) +
      Math.sin(state.time * 0.2) * 0.12;
  }
  const want = state.u > 4.55 && ans.k < 0.5 ? 1 : 0;
  state.door = still ? want : state.door + (want - state.door) * (1 - Math.exp(-dt * 2.1));
  if (state.doorBay) {
    const a = state.door * 1.46;
    hall.doorG.rotation.y = a;
    const g = state.doorBay.group;
    g.matrix
      .makeRotationY(a)
      .setPosition(DOOR * BAY + 0.02 - 0.02 * Math.cos(a), 0, 0.06 + 0.02 * Math.sin(a));
    g.matrixWorldNeedsUpdate = true;
    state.room.visible = state.door > 0.002;
  }
}
