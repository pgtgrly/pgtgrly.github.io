/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The press while it is open: the shaft, and the wall of type at its end that comes nearer until it falls. It fills the piece of the
// window that no paper covers.
//
//   const open = opened({ … });
//   open(n, { look, from, to, hit, opening, rolled, drawn, k, knock })       page n is what hangs there. `k` is how far the way to it has been gone
import { mix, smooth } from './ease.js';
import { roller, shaft } from './iron.js';
import { INKS, LAMP } from './colours.js';
import { hanging, sparks, ways } from './ways.js';
import { float, mist, works } from './works.js';
import { level } from '../stage/levels.js';

export const FALL = 0.2, // seconds that it falls
  NEAR = 300, // px away: where it stops and waits
  FIRST = 215, // where it hangs when the page is opened
  INKED = 0.62, // seconds until the name has ink on it
  DRAWN = 75; // px that it is drawn back before it falls. Any more, and the first line would stand on the pillars
const FAR = 1750,
  CHASE = 46, // px of the iron frame round the type
  FLAT = [0, 0, 0, 0];

// where the next page hangs
export const hangs = (k) => mix(FAR, NEAR, smooth(k * 1.15) ** 0.7);

export function opened({ gl, canvas, R, B, back, glow, s, pages, blank }) {
  const things = float(back);
  // the first line can be read all the while, so it is kept dark behind it
  const calm = () => {
    const [x, y, to, foot] = pages[0].forme?.text ?? FLAT;
    return [x, y - s.y, to, foot - s.y];
  };
  return (n, { look, from, to, hit, opening, rolled, drawn, k, knock }) => {
    const coming = pages[n],
      { W, H, e, time } = s,
      first = n === 0,
      rich = level.now === 'full',
      high = coming.stop.high;
    let z = first ? FIRST + DRAWN * smooth(drawn / 0.25) : hangs(k);
    if (hit) z = hit.from * (1 - (hit.t / FALL) ** 2.2);
    const near = (900 + z) / 900,
      top = coming.stop.from - s.y,
      went = s.y / H;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      0,
      Math.round((1 - to / H) * canvas.height),
      canvas.width,
      Math.round(((to - from) / H) * canvas.height),
    );
    gl.clearColor(...LAMP.haze.map((q) => q * mix(0.95, 0.4, look.night) * smooth(z / 500)), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // while it hangs far away the whole page is seen, and it comes to lie where the page is
    const dy = first ? 0 : (H / 2 - (top + Math.min(high, H * 1.1) / 2)) * smooth(z / 900),
      y = top + dy,
      // on the first page a roller goes over the name, from one side to the other, and nowhere near the words
      run = first && !hit ? rolled : 1,
      inked = mix(-60, W + 90, run),
      shakes = 9 * e * Math.exp(-5 * (time - knock.at)) * Math.sin((time - knock.at) * 60);
    const lamp = [...look.lamp];
    lamp[3] *= mix(0.05, 1, smooth(z / 260)) * (first && !hit ? mix(0.6, 1, smooth(opening / 0.3)) : 1);
    const about = { W, H, e, time, k, z, knock, rich, went, ink: INKS[n][0] };
    if (n) ways[n - 1](B, about);
    sparks(B, knock, time - knock.at, W, H, e);
    const bulbs = near > 1.12 ? shaft(B, { ...about, hall: look.second[3] }) : [];
    if (!first) works(B, about);
    if (first && run < 1 && coming.forme) name(B, coming.forme, inked, y, z);
    B.draw({ ...look, lamp });
    // the wall comes last, for most of it is behind something
    const plate = coming.ready ? coming.relief : { ...blank, wide: W, high };
    R.metal(
      plate,
      [-CHASE, y - CHASE + shakes, W + CHASE * 2, high + CHASE * 2],
      [-CHASE, -CHASE, W + CHASE * 2, high + CHASE * 2],
      {
        ...look,
        lamp,
        z,
        solid: true,
        inked: [-1e4, first ? inked : 1e6, 1, 1],
        inks: INKS[n].flat(),
        fog: 1 - Math.exp(-z / 4200),
        dark: mix(1, 0.5, look.night),
        sweep: Math.sin(time * 0.8) * 0.3 - 0.1 + (hit ? hit.t * 2 : 0),
        chase: CHASE,
        calm: first ? calm() : FLAT,
      },
    );
    if (look.night > 0.02 && n === 3) {
      const l = hanging({ W, H, time, k });
      bulbs.push([l.x, l.y + 14 * e, l.z, look.night * 1.5, 3.4]);
    }
    for (const [x, y, away, bright, size = 1.5] of bulbs) {
      const g = (900 + away) / 900;
      if (away < z && bright > 0.05)
        back.put(glow, W / 2 + (x - W / 2) / g, H / 2 + (y - H / 2) / g, {
          size: (size * e) / g,
          add: 1,
          lit: 0,
          alpha: 0.5 * bright,
        });
    }
    if (!first)
      mist(back, things, glow, { ...about, lit: mix(1, 0.45, look.night) * mix(0.3, 1, smooth(z / 300)) });
    back.draw(W, H);
    gl.disable(gl.SCISSOR_TEST);
  };
  function name(b, { name: box }, at, y, z) {
    const { e } = s;
    b.save();
    b.move(at, y + box.y + box.h / 2, z - 44 * e);
    b.turn('z', Math.PI / 2);
    roller(b, 0, 0, 0, box.h + 26 * e, 42 * e, at / (42 * e), INKS[0][0], 1);
    b.restore();
  }
}
