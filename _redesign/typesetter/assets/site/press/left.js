/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third sheet. Whatever letters were not needed for it lie at its foot. The dog looks for one in there, and the robot has given up.
import { blink, clamp, jump, smooth } from './ease.js';
import { botch, fetch } from './cast.js';
import { heap } from './loose.js';
import { sign } from './solids.js';
import { level } from '../stage/levels.js';
import { PAINT } from './colours.js';

export function left({ s, noise, wave }) {
  let knock = { at: -9, x: 0, y: 0 },
    letters = null,
    fitted = null,
    page = null,
    speaks = 1.2; // seconds until the microphone is heard again
  return {
    begin(t, its) {
      page = its;
    },
    tick(dt) {
      letters?.tick(dt);
      if (s.still || (speaks -= dt) > 0 || !page.ready) return;
      // the paper trembles in rings round it
      speaks = 2.6;
      const { x, y } = page.forme.source;
      wave(page, x, y, 0.5);
    },
    tap(x, y) {
      knock = { at: s.time, x, y };
      const { play } = fitted ?? {};
      // a knock on the paper gets to the heap wherever it was
      if (play) letters.knock(x, Math.max(y, play.y + play.h * 0.4), 1);
      noise('sort');
    },
    put(b, down, { forme }) {
      const { play } = forme,
        { e, time } = s,
        floor = play.y + play.h - 16 * e;
      letters ??= heap(level.now === 'full' ? 150 : 74, 31);
      if (fitted !== forme) {
        fitted = forme;
        letters.fit(play.x, floor, play.w, Math.min(play.h * 0.34, 160 * e), e);
      }
      const size = clamp(play.h * 0.34, 84 * e, 140 * e),
        hit = time - knock.at,
        looks = hit > 0 && hit < 2.4,
        up = jump(hit - 0.08, size * 0.3);
      // he is in it up to his neck and only looks out when something bangs
      const dig = looks ? smooth(hit * 5) * (1 - smooth((hit - 1.9) * 3)) : 0;
      const fx = play.x + play.w * 0.36,
        mound = floor - Math.min(play.h * 0.24, 110 * e);
      b.save();
      b.move(fx, mound + down + (1 - dig) * size * 0.1, -14 * e);
      b.turn('z', (1 - dig) * 0.5 + 0.03 * Math.sin(time * 9) * (1 - dig));
      fetch(b, {
        x: 0,
        y: 0,
        z: 0,
        size: size * 0.9,
        face: 2.3 - dig * 1.6,
        look: [0, 0.1],
        blink: blink(time, 2),
        wag: Math.sin(time * 14) * 0.9,
        hold:
          dig > 0.2
            ? (d) =>
                d.block(0, 6, -28, 16, 19, 14, {
                  tint: PAINT.lead,
                  metal: 0.7,
                  gloss: 0.5,
                  wear: 0,
                  r: 2,
                  simple: true,
                  letter: sign('R'),
                })
            : undefined,
      });
      b.restore();
      botch(b, {
        x: play.x + play.w * 0.83,
        y: floor + down - up,
        z: -58 * e,
        size,
        face: -0.55,
        look: looks ? [-0.4, -0.1] : [Math.sin(time * 0.5) * 0.3 - 0.2, -0.16],
        blink: blink(time, 1),
        arms:
          up > 2
            ? [
                [-24, -22, -6],
                [24, -24, -6],
              ]
            : [
                [-3, 22, -15],
                [12, 13, -17],
              ],
      });
      letters.put(b, down);
    },
  };
}
