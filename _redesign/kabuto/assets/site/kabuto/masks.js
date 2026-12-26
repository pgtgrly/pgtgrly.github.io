/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two stops with masks: one by itself, which changes its mind with the light, and one for each talk, which has something to say.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { hang } from './gallery.js';
import { Spring } from './spring.js';

const MOUTH = { fury: -98, laugh: -96, crow: -70, calm: -96 }; // where each one breathes
const SPEAKERS = ['laugh', 'crow', 'calm'];
const CORDS = ['#26395c', '#6d2130', '#8a4a1c'];
const WIDE = 300,
  NARROW = 192; // between two masks, for a wide window and for a phone

// a mask that hangs, turns a little, and can open its mouth
function alive(m, temper) {
  const jaw = new Spring({ stiff: 90, loss: 13 }),
    turn = new Spring({ stiff: 26, loss: 3.4 }),
    nod = new Spring({ stiff: 34, loss: 3.8 }),
    mouth = V();
  let breath = Math.random() * 3;
  return {
    ...m,
    temper,
    jaw,
    turn,
    nod,
    radius: 105,
    // where it is, in the world
    where: () => m.group.localToWorld(mouth.set(0, -36, 0)).clone(),
    say(by) {
      jaw.to = by;
    },
    clack() {
      jaw.at = Math.max(jaw.at, 13);
      jaw.to = 0;
      jaw.v = -260;
      nod.kick(1.6);
    },
    tick(dt, t, air, cold = 1) {
      m.open(Math.max(0, jaw.tick(dt)));
      m.head.rotation.set(
        nod.tick(dt) + Math.sin(t * 0.5 + m.group.position.x) * 0.006,
        turn.tick(dt),
        Math.sin(t * 0.37 + m.group.position.x) * 0.008,
      );
      breath -= dt * (jaw.at > 3 ? 2.4 : 1);
      if (cold > 0 && breath < 0) {
        breath = 3.2 + Math.random() * 2.4;
        const p = m.group.localToWorld(V(0, MOUTH[temper], 34)),
          way = V(Math.sin(turn.at) * 60, -14, 88);
        for (let i = 0; i < 5; i++)
          air.puff(p, way.clone().multiplyScalar(0.6 + i * 0.2), { size: 44 + i * 11, much: 0.17 * cold });
      }
    },
  };
}

export async function alone(flame, x) {
  const group = new T.Group(),
    m = alive(await hang(flame, 'fury', { tone: '#3a4a2a', side: -1 }), 'fury');
  group.position.x = x;
  group.add(m.group);
  return { group, masks: [m] };
}

// one mask for each talk: with more talks than tempers they come round again
export async function speakers(flame, x, many, narrow) {
  const group = new T.Group(),
    masks = await Promise.all(
      Array.from({ length: many }, async (_, i) => {
        const temper = SPEAKERS[i % SPEAKERS.length];
        return alive(
          await hang(flame, temper, { tone: CORDS[i % CORDS.length], side: i % 2 ? -1 : 1 }),
          temper,
        );
      }),
    );
  group.position.x = x;
  group.add(...masks.map((m) => m.group));
  const place = (small) =>
    masks.forEach((m, i) => m.group.position.setX((i - (many - 1) / 2) * (small ? NARROW : WIDE)));
  place(narrow);
  return { group, masks, place, step: (small) => (small ? NARROW : WIDE) };
}
