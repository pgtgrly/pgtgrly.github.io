/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first sheet. The robot has just inked the name, and brings his roller along to see how it came out. The dog came too.
import { blink, clamp, jump, land, mix } from './ease.js';
import { botch, fetch } from './cast.js';
import { INKS, PAINT } from './colours.js';

export function first({ s }) {
  let life = 0,
    knock = { at: -9, x: 0, y: 0 };
  return {
    begin: (t) => (life = t),
    tick: (dt) => (life += dt),
    tap(x, y) {
      knock = { at: s.time, x, y };
    },
    put(b, down, { forme }) {
      const { play } = forme,
        { e, W, time } = s,
        size = clamp(play.h * 0.8, 78 * e, 150 * e),
        floor = play.y + play.h - 22 * e + down;
      const hit = time - knock.at,
        looks = hit < 2.6 && hit >= 0;
      // the one comes from the right and the other from the left
      const at = (t, from, to, wait, long) => {
        const q = clamp((t - wait) / long);
        return [
          mix(from, to, land(q)),
          q < 1 && q > 0 ? (land(q) * Math.abs(to - from)) / (size * 0.62) : null,
        ];
      };
      const home = [play.x + play.w * 0.74, play.x + play.w * 0.36];
      const [bx, bs] = at(life, W + size, home[0], 0.75, 1.5),
        [fx, fs] = at(life, -size, home[1], 1.0, 1.35);
      const up = [jump(hit - 0.05, size * 0.3), jump(hit - 0.1, size * 0.36)];
      const towards = (x) => clamp((knock.x - x) / (W * 0.4), -1, 1) * 0.8;
      const high = Math.sin(time * 0.9) > -0.3;
      if (life > 0.75)
        botch(b, {
          x: bx,
          y: floor - up[0],
          size,
          step: bs,
          face: bs !== null ? -1.1 : -0.42 + 0.05 * Math.sin(time),
          look: looks ? [towards(bx) + 0.3, 0.3] : [high ? -0.2 : 0.35, high ? 0.34 : 0.02],
          blink: blink(time),
          squash: hit > 0 && hit < 0.05 ? 1 : 0,
          arms:
            up[0] > 2
              ? [
                  [-22, -24, -8],
                  [15, 6, -17],
                ]
              : [
                  [-10, 24 + Math.sin(time * 1.6), -8],
                  [15, 7, -17],
                ],
          hold: brayer,
        });
      if (life > 1)
        fetch(b, {
          x: fx,
          y: floor,
          up: up[1],
          size: size * 0.84,
          step: fs && fs * 1.4,
          face: fs !== null ? 1.1 : 0.62,
          sit: clamp((life - 2.6) * 3) * (up[1] > 1 ? 0 : 1),
          wag: Math.sin(time * (looks ? 17 : 8)) * (looks ? 0.8 : 0.45),
          look: looks ? [towards(fx) - 0.4, 0.28] : [Math.sin(time * 0.6) * 0.3 - 0.35, 0.18],
          blink: blink(time, 1),
        });
    },
  };
}
// the ink roller, on his shoulder
function brayer(b) {
  const brass = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0 },
    red = { tint: INKS[0][0], gloss: 1, wear: 0, butt: true };
  b.rod(39, -46, -17, 45, -78, 2, 3.6, { tint: [0.36, 0.17, 0.08], gloss: 0.6, wear: 0 });
  b.rod(45, -78, 2, 47, -90, 8, 2, brass);
  b.rod(28, -90, 8, 67, -90, 8, 1.8, brass);
  for (const x of [28, 67]) b.rod(x, -90, 8, x + 1, -103, 14, 1.8, brass);
  b.rod(30, -103, 14, 66, -103, 14, 9.5, red);
}
