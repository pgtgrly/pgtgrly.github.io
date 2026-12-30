/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third sheet: a talk. The robot stands at the microphone that is printed there, and everything he says comes out as lead letters
// and lands in a heap. The dog listens to every single one.
import { blink, clamp, jump, land, mix, smooth } from './ease.js';
import { botch, fetch } from './cast.js';
import { heap } from './loose.js';
import { spoken } from './spoken.js';
import { level } from '../stage/levels.js';

const EVERY = 0.3, // seconds from one letter to the next
  FLIES = 1.05; // and how long one is in the air

export function talk({ s, noise, wave }) {
  let knock = { at: -9, x: 0, y: 0 },
    letters = null,
    fitted = null,
    page = null,
    life = 0,
    said = 0, // how long he has been talking
    rings = 0.8; // seconds until the paper trembles again
  const words = spoken({ s, noise });
  const which = (n) => {
    const { all } = letters,
      half = Math.floor(all.length * 0.35);
    return half + ((n * 17) % (all.length - half));
  };
  return {
    begin(t, its) {
      page = its;
      said = t;
      life = t;
      words.begin(page, t > 2);
    },
    leave: words.clear,
    front: () => words.front,
    tick(dt) {
      words.tick(dt);
      letters?.tick(dt);
      if (!page?.ready) return;
      life += dt;
      const was = Math.floor((said - FLIES) / EVERY);
      said += dt;
      const now = Math.floor((said - FLIES) / EVERY);
      // the one that has just come down gives its place a little push
      if (now !== was && now >= 0 && letters) letters.nudge(which(now));
      if (s.still || (rings -= dt) > 0) return;
      rings = 1.5;
      const { x, y } = page.forme.source;
      wave(page, x, y, 0.42);
    },
    tap(x, y) {
      knock = { at: s.time, x, y };
      // a knock on the paper gets to the heap wherever it was
      if (fitted) letters.knock(x, Math.max(y, fitted.play.y + fitted.play.h * 0.6), 1);
      noise('sort');
    },
    put(b, down, { forme }) {
      const { play, source } = forme,
        { e, time } = s,
        floor = play.y + play.h - 16 * e;
      letters ??= heap(level.now === 'full' ? 150 : 72, 31);
      if (fitted !== forme) {
        fitted = forme;
        letters.fit(play.x - play.w * 0.03, floor, play.w * 0.8, Math.min(play.h * 0.3, 190 * e), e);
      }
      const size = clamp(play.h * 0.5, 84 * e, 215 * e),
        hit = time - knock.at,
        looks = hit > 0 && hit < 2.4,
        up = jump(hit - 0.08, size * 0.3),
        // he takes a breath now and then
        talks = words.front ? 1 : looks ? 0 : smooth(Math.sin(time * 0.9) * 2 + 1.5),
        beat = Math.sin(time * 5.2);
      letters.put(b, down, life - 0.15);
      // the two of them come in from the sides
      const comes = (wait) => 1 - land((life - wait) / 0.6),
        runs = (wait) => (comes(wait) > 0.02 ? comes(wait) * 2.2 : null);
      for (let i = 0; i <= FLIES / EVERY; i++) {
        const n = Math.floor(said / EVERY) - i,
          t = (said - n * EVERY) / FLIES;
        if (n >= 0 && t < 1)
          letters.fly(b, which(n), t, [source.x, source.y, -20 * e], source.r / (46 * e), down);
      }
      words.put(b, down);
      const bx = Math.min(play.x + play.w * 0.83, s.W - size * 0.34);
      botch(b, {
        x: bx + comes(0.45) * size * 1.6,
        step: runs(0.45),
        y: floor + down - up,
        z: -70 * e,
        size,
        face: -0.62,
        lean: -0.05 - 0.05 * talks * beat,
        look: looks
          ? [-0.3, -0.2]
          : [-0.25 + 0.12 * Math.sin(time * 1.7), 0.06 + 0.1 * talks * Math.sin(time * 14)],
        blink: blink(time, 1),
        arms:
          up > 2
            ? [
                [-24, -22, -6],
                [24, -24, -6],
              ]
            : [
                [mix(-9, -18, talks), mix(20, -14 + beat * 7, talks), -17],
                [mix(10, 20, talks), mix(20, 2 - beat * 8, talks), -14],
              ],
      });
      // his head goes after the letters
      const t = ((said % EVERY) + EVERY) / FLIES;
      fetch(b, {
        x: Math.max(play.x + play.w * 0.09, size * 0.34) - comes(0.6) * size * 1.7,
        step: runs(0.6),
        y: floor + down,
        z: -88 * e,
        up: jump(hit - 0.16, size * 0.34),
        size: size * 0.78,
        face: 0.72,
        sit: looks || life < 1.3 ? 0 : 1,
        look: [0.12 + 0.3 * Math.sin(time * 1.3), 0.42 - 0.2 * t],
        wag: Math.sin(time * 13) * 0.8,
        blink: blink(time, 2),
      });
    },
  };
}
