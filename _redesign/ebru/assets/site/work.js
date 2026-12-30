/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two on the beam do while the page goes by. He turns the crank as fast as the beam rolls. The dog dips his tail
// and shakes it, and wherever a drop lands the ink opens.
import { sin, clip, ease, mix, atan2, hypot } from './paintbox.js';
import { carriage } from './crew.js';
import { EDGE } from './ink.js';

const POTS = [0xe0301f, 0x2a57c4, 0xffb12e, 0x17b3ae];
const NUMBER = [0, 1, 3, 2]; // which ink of the tray that is

export function crew(d) {
  let hello = 0,
    seen = null, // where the last drop of a finger fell
    look = 0,
    shake = 0,
    wait = 1.4,
    pot = 0,
    tip = [0, 0, 0];
  const at = { botch: [-0.2, 0], fetch: [0.26, 0] };
  return {
    settle() {
      shake = 0;
    },
    hello() {
      hello = 1.8;
    },
    see(x, z) {
      seen = [x, z, 1.8];
      hello = Math.max(hello, 0.9);
    },
    step(dt, s, drop) {
      hello = Math.max(0, hello - dt);
      if (seen && (seen[2] -= dt) < 0) seen = null;
      look += ((seen ? 1 : 0) - look) * Math.min(1, dt * 7);
      wait -= dt;
      const before = shake;
      shake = Math.max(0, shake - dt * 1.6);
      if (wait < 0) {
        wait = 2.6 + 1.7 * sin(s.t * 3.1) ** 2;
        shake = 1;
      }
      // in the middle of a shake the drops come off
      if (before > 0.55 && shake <= 0.55 && s.u < 3.5) {
        for (let i = 0; i < 2; i++)
          drop(
            tip[0] - 0.12 * i + 0.1 * sin(s.t * 7 + i),
            tip[2] - 0.16 - 0.17 * i,
            0.055 + 0.025 * sin(s.t * 5 + i * 2),
            NUMBER[pot],
          );
        pot = (pot + 1) % POTS.length;
      }
    },
    draw(b, { u, t, lamp, eye, wide }) {
      const end = ease((u - 3.58) / 0.06),
        spread = wide ? 1.35 : 1;
      at.botch[0] = -0.165 * spread;
      at.fetch[0] = 0.205 * spread;
      // they look at whoever looks at them, or at the drop
      const to = (x, high) => {
        // a glance: they never turn their backs on whoever is looking
        const part = 0.45 * look,
          goal = seen
            ? [
                mix(eye[0], seen[0], part),
                mix(eye[1], 0, part),
                Math.max(b.z + 0.25, mix(eye[2], seen[1], part)),
              ]
            : eye;
        const a = goal[0] - x,
          c = goal[2] - b.z,
          e = goal[1] - (b.high + high);
        return [atan2(a, Math.max(0.05, c)), atan2(e, Math.max(0.12, hypot(a, c)))];
      };
      const [turnB, upB] = to(at.botch[0], 0.4),
        [turnF, upF] = to(at.fetch[0], 0.32),
        // now and then to each other
        aside = u > 0.1 && u < 3.5 ? ease((sin(t * 0.55) - 0.55) / 0.2) : 0;
      const glad = clip(hello),
        wave = Math.max(
          ease(hello),
          u < 0.1 ? ease((sin(t * 0.8 + 1.2) - 0.3) / 0.3) : 0,
          ease((u - 3.97) / 0.02),
        );
      const car = carriage(
        d,
        {
          ...b,
          pots: 0,
          lamp,
          botch: {
            x: at.botch[0],
            turn: -b.z * 9,
            wave,
            look: clip(0.5 + (turnB * 0.8 + 0.8 * aside) / 2.4) * 2.4 - 1.2,
            nod: -clip(0.5 + (upB * 0.75) / 2) * 2 + 1,
            hold: end * (1 - ease((u - 3.96) / 0.03)),
            glad,
          },
          fetch: {
            x: at.fetch[0],
            yaw: 0.55,
            look: clip(0.5 + (turnF * 0.8 - 0.8 * aside - 0.55) / 3) * 3 - 1.5,
            high: clip(0.5 + (upF * 0.75) / 2) * 2 - 1,
            joy: Math.max(glad, ease((u - 3.9) / 0.06)),
            dip: 0.5 - 0.25 * end + 0.2 * shake,
            shake: shake > 0.3 ? 1 : 0,
            ink: POTS[pot],
          },
        },
        t,
        EDGE,
      );
      tip = car.tip;
      return { lamp: car.lamp, riders: [at.botch[0], b.z, 0.12, at.fetch[0], b.z, 0.11] };
    },
  };
}
