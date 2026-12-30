/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leaves that grow at every stop. Painted once, then turned, bent and tinted wherever they are needed.
import { blade, heart, fern, sprig, bamboo, grass, palm, inks } from './paint/leaves.js';
import { trunk } from './paint/wood.js';
import { wash } from './paintbox.js';
import { slope, dyke, WATER } from './paint/hill.js';

// a tuft without a cut foot: down there it sinks into the dark
function tuft(c, i) {
  grass(c, 160, { ink: inks([2, 0, 3][i]), seed: 5 + i * 3, many: 13, spread: 0.52, ears: i === 1 ? 6 : 0 });
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = wash(c, 0, -34, 0, 2, 'rgba(0,0,0,0)', '#000');
  c.fillRect(-96, -34, 192, 40);
  c.globalCompositeOperation = 'source-over';
}

export function flora(S) {
  const q = {},
    leaf = (c) => heart(c, 150, { seed: 3, dew: 11 }),
    long = (c) => blade(c, 320, 84, { ink: inks(0), seed: 2, bow: 0.05 });
  return {
    q,
    *first() {
      for (let i = 0; i < 3; i++) {
        q['grass' + i] = S.paint(190, 170, (c) => tuft(c, i), { ax: 0.5, ay: 0.98 });
        yield;
      }
      q.heart = S.paint(330, 260, leaf, { ax: 0.36, ay: 0.5 });
      // the same ones so close to the eye that they are not sharp
      q.softheart = S.paint(330, 260, leaf, { ax: 0.36, ay: 0.5, fine: 0.13 });
      yield;
      q.softblade = S.paint(330, 96, long, { ax: 0.01, ay: 0.4, fine: 0.15 });
      yield;
      q.fern = S.paint(330, 250, (c) => fern(c, 310, { ink: inks(3) }), { ax: 0.02, ay: 0.42 });
      yield;
      q.palm = S.paint(150, 170, (c) => palm(c, 160, { seed: 5 }), { ax: 0.5, ay: 0.98 });
    },
    *others() {
      q.slope = S.paint(600, 240, (c) => slope(c, 600, 240, 7), { corner: true, ax: 0.5, ay: 0.2 });
      yield;
      q.sheet = S.paint(24, 24, (c) => { c.fillStyle = WATER; c.fillRect(0, 0, 24, 24); }, { corner: true, ax: 0.5, ay: 0, fine: 1 }); // prettier-ignore
      yield;
      q.dyke = S.paint(520, 74, (c) => dyke(c, 520, 74, 4), { corner: true, ax: 0.5, ay: 0.55 });
      yield;
      q.plum = S.paint(
        250,
        200,
        (c) => heart(c, 114, { ink: inks('plum'), vein: '#ffb0c0', seed: 21, dew: 8 }),
        { ax: 0.36, ay: 0.5 },
      );
      yield;
      q.banana = S.paint(
        420,
        130,
        (c) => blade(c, 410, 118, { ink: inks(2), seed: 12, bow: 0.05, torn: 13, veins: 24, point: 1.1 }),
        { ax: 0.01, ay: 0.4 },
      );
      yield;
      q.blade = S.paint(300, 90, (c) => blade(c, 290, 74, { ink: inks(4), seed: 6, bow: 0.06 }), {
        ax: 0.01,
        ay: 0.36,
      });
      yield;
      q.sprig = S.paint(290, 210, (c) => sprig(c, 270, { ink: inks(0), berries: 9 }), { ax: 0.02, ay: 0.56 });
      yield;
      q.bamboo = S.paint(230, 200, (c) => bamboo(c, 230, {}), { ax: 0.02, ay: 0.3 });
      yield;
      q.trunk = S.paint(120, 480, (c) => trunk(c, 120, 480, 4), { corner: true, ax: 0.5, ay: 0.5 });
    },
  };
}
