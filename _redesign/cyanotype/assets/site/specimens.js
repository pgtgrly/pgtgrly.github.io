/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dahlia opens tier by tier. A passing gust lifts the last dandelion clock.
import {
  random,
  paper,
  sin,
  cos,
  ease,
  mix,
  min,
  PI,
  TAU,
  place,
  line,
  oval,
  brush,
  wash,
} from './paintbox.js';
import { PAPER, VEIN } from './herbarium.js';
import { clocks } from './clocks.js';
import { lunaria } from './lunaria.js';

function petal(r, type) {
  return paper(136, 340, (c) => {
    c.translate(68, 326);
    const path = 'M0 0C-34 -72 -80 -208 -55 -273Q-51 -305 0 -319Q39 -311 56 -278C76 -202 30 -68 0 0Z';
    const col = [
      ['#00285a', '#0a68a1', '#7bc2df'],
      ['#0d4775', '#59a7bb', '#daeee3'],
      ['#135779', '#b1e7df', '#fffbe1'],
    ][type];
    brush(c, path, wash(c, 0, 0, -24, -320, ...col), PAPER, 1.73);
    c.save();
    c.clip(new Path2D(path));
    for (let i = 0; i < 55; i++) {
      const x = (r() - 0.5) * 103;
      c.beginPath();
      c.moveTo(0, -4);
      c.bezierCurveTo(x * 0.71, -165, x * 1.84, -213, x * 0.47, -311);
      c.lineWidth = 0.43 + r();
      c.strokeStyle = i % 3 ? '#f4fff257' : '#09497c73';
      c.stroke();
    }
    for (let j = 0; j < 1040; j++)
      oval(c, -52 + 105 * r(), -r() * 330, r() * 1.3, r() * 2.6, r() > 0.35 ? '#0b457638' : '#fffad643', 0.2);
    c.restore();
    line(c, 'M-2 -22Q3 -136 -1 -288', '#ffeec258', 1.35);
  });
}
function dahlia(herbs) {
  const r = random(62);
  const petals = [0, 1, 2].map((i) => petal(r, i));
  const tiers = Array.from({ length: 6 }, (_, j) => {
    const n = 16 - j;
    return Array.from({ length: n }, (_, k) => {
      const a = (k * TAU) / n + j * 2.17 + r() * 0.12;
      const radius = (1 - j * 0.128) * (0.97 + r() * 0.07);
      return { image: petals[min(2, (j + 1) >> 1)], a, radius };
    });
  });
  const pollen = paper(
    148,
    148,
    (c) => {
      c.translate(74, 74);
      oval(c, 0, 0, 61, 61, '#185477');
      for (let i = 276; i >= 0; i--) {
        const a = i * 2.39996,
          d = 3.75 * Math.sqrt(i);
        const x = cos(a) * d,
          y = sin(a) * d;
        oval(c, x, y, 3.2, 6.7, r() > 0.37 ? '#ffd483' : '#ffefa1', a + PI * 0.5, VEIN, 1.2);
        oval(c, x, y - 1.8, 1.7, 2.9, r() > 0.7 ? PAPER : '#8b683c', a + 0.5);
      }
    },
    1.46,
  );
  let at = -10,
    big = false;
  const last = new Float32Array(tiers.length);
  const spread = (s, i) => (s.calm ? +big : mix(last[i], +big, ease((s.t - at - i * 0.059) / 0.863)));
  return {
    tap(s) {
      for (let i = 0; i < tiers.length; i++) last[i] = spread(s, i);
      at = s.t;
      big = !big;
    },
    draw(s) {
      const { c } = s,
        time = s.calm ? 0 : s.t;
      herbs.stamp(c, 'fern', -86, 357, 667, -0.47, 0.64);
      herbs.stamp(c, 'silver', 104, 379, 700, 0.44, 0.79);
      line(c, 'M74 410Q-25 284 0 4', '#d7eddf', 9);
      for (let i = 0; i < tiers.length; i++) {
        const open = spread(s, i);
        c.save();
        c.rotate(time * 0.028 + open * 0.2);
        for (const p of tiers[i]) {
          const breath = 0.023 * sin(time * 0.9 + p.a * 2.1 + i * 0.44);
          const d = p.radius * (0.786 + 0.27 * open + breath);
          place(c, 0, 0, p.a - (1 - open) * 0.31, d, () => {
            c.scale(0.78 + open * 0.2, 1);
            c.drawImage(p.image, -73, -327, 146, 340);
          });
        }
        c.restore();
      }
      place(c, 0, 0, time * 0.045, 1, () => c.drawImage(pollen, -74, -74, 148, 148));
    },
  };
}
export function studies(herbs) {
  const make = [lunaria, dahlia, clocks];
  const pinned = [];
  return (i) => (pinned[i] ??= make[i - 2](herbs));
}
