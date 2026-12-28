/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clip each app’s silhouette into the hedge, then watch blossoms turn to fruit along the potting bench.

import { TAU, min, max, cos, sin, place, wash, line, oval, random, paper } from './paintbox.js';
import { draw, dots } from './marks.js';
import { garland } from './garland.js';
import { spelling } from './words.js';
import { cream, pine, ink, bark, shade, dash, spot, print, pool, shoot, drop } from './palette.js';

const seeds = {
  attract: ['#9c1024', '#d6282f', '#ff7465', '#fff0a9'],
  orbit: ['#422257', '#7438a9', '#e774e8', '#ffe696'],
  pour: ['#06475a', '#077968', '#4fdbbc', '#e8ffa5'],
  pop: ['#8f4007', '#e76303', '#ffb532', '#ffefa7'],
};
// Read the same silhouette twice, once as a shadow on the leaves behind
// and once as a clipping mask for a close mosaic of little waxy leaves.
function carpet(plant) {
  const r = random(1616);
  return paper(428, 428, (c) => {
    c.fillStyle = wash(c, 380, 411, 44, 12, '#0d351e', '#21712b', '#72a32f');
    c.fillRect(0, 0, 428, 428);
    for (let j = 0; j < 990; j++) {
      const x = r() * 460 - 16,
        y = r() * 452 - 13;
      const a = r() * TAU;
      plant.leaf(c, x, y, a, 19 + r() * 32, j % 6, 0.81 + 0.31 * r());
    }
  });
}
function trim(c, app, field, plant) {
  let seed = 0;
  for (const ch of app.slug ?? '') seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const [dark, mid, pale, bright] =
    seeds[app.motion] ??
    [
      ['#174d26', '#3c7c39', '#b5cc53', '#ffe3a5'],
      ['#672244', '#bd284e', '#d56f96', '#ffdd9b'],
      ['#261647', '#433795', '#8377de', '#faf4ff'],
      ['#1d2428', '#224939', '#bb8839', '#ffd885'],
    ][seed % 4];
  c.fillStyle = '#145627';
  draw(c, app, 0, 0, 420);
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.drawImage(field, -214, -214);
  c.fillStyle = wash(c, -114, -167, 33, 217, pale + '48', mid + '80', dark + 'ce');
  c.fillRect(-220, -220, 440, 440);
  c.restore();
  if (app.mark) {
    c.save();
    c.translate(-210, -210);
    c.scale(4.2, 4.2);
    const outline = new Path2D(app.mark);
    line(c, outline, pine, 2.89);
    line(c, outline, bright, 1.45);
    line(c, outline, pale, 0.57);
    c.restore();
  }
  for (const [j, [u, v]] of dots(app, 102).entries()) {
    const x = 420 * u,
      y = -420 * v;
    if ((j + seed) % 7 === 0) plant.flower(c, x, y, 10 + (j % 6), j * 0.46, seed % 3);
    else if (j % 9 === 0) drop(c, x, y, 7.1);
    else {
      const d = 1.4 + 0.87 * (j % 5);
      spot(c, x, y, d, bright, dark, 0.8);
      spot(c, x - d * 0.4, y - d * 0.5, d * 0.41, cream);
    }
  }
}
function casting(plant) {
  // Four pot-sized prints live under the bench. Replant the oldest
  // when the gardener has more plants than pots.
  const rack = new Map();
  let current, field;
  return (c, app) => {
    let sow = false;
    if (current?.owner !== app) {
      let slot = rack.get(app);
      if (slot) rack.delete(app);
      else if (rack.size >= 4) {
        slot = rack.values().next().value;
        rack.delete(slot.owner);
        slot.owner = app;
        sow = true;
      } else {
        field ??= carpet(plant);
        slot = { owner: app };
        slot.draw = print(468, 468, (p) => trim(p, slot.owner, field, plant), 1.18);
      }
      current = slot;
      rack.set(app, slot);
    }
    c.fillStyle = shade;
    draw(c, app, 11, 21, 420);
    c.fillStyle = pine;
    draw(c, app, 6, 14, 420);
    c.fillStyle = '#629128';
    draw(c, app, 3, 9, 420);
    current.draw(c, 0, 0, 0, sow);
  };
}
function nursery(c, plant) {
  pool(c, 0, 326, 498, '#120f0c99', 0.094);
  // The central clay tub is braced by two wood stays.
  shoot(c, [8, 141, -42, 52, -8, -77], 59);
  shoot(c, [-4, 86, 62, 74, 84, -63], 24);
  shoot(c, [-7, 97, -84, 76, -123, 18], 31);
  for (const d of [-1, 1]) {
    shoot(c, [d * 37, 137, d * 119, 85, d * 122, -22], 14, true);
    plant.leaf(c, d * 42, 96, d < 0 ? 3.42 : -0.19, 103, d < 0 ? 3 : 1, 0.83);
    plant.leaf(c, d * 47, 96, d < 0 ? 3.78 : -0.62, 118, d < 0 ? 2 : 4, 0.87);
    plant.leaf(c, d * 49, 89, d < 0 ? 2.89 : 0.28, 104, 0, 0.76);
    plant.flower(c, d * 101, 86, 26, 1.3 * d);
    plant.flower(c, d * 124, 71, 19, 2.31 * d);
  }
}
function letter(c, ch, plant) {
  plant.fruit(c, 0, 0, 53, 0, -0.31, true);
  oval(c, 0, 1, 40, 37, wash(c, -16, -27, 18, 27, cream, '#fffbe3', '#f9c868'), 0, '#8c300f', 2.46);
  c.font = '820 63px "Source Sans 3",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = ink;
  c.fillText(ch, 0, 21, 70);
  plant.leaf(c, 0, -47, 3.1, 38, 0);
  plant.leaf(c, 0, -47, -0.67, 43, 1);
}
function fruitRow(plant) {
  const active = garland(plant);
  let current,
    strip,
    before = '',
    after = '',
    written = '';
  return (c, app, t, open, rise) => {
    let changed = false;
    if (app !== current) {
      ({ before, after } = spelling(app));
      if (after && after !== written) {
        written = after;
        if (!strip)
          strip = print(
            120,
            174,
            (p, i) => {
              if (written[i]) letter(p, written[i], plant);
            },
            1.29,
            8,
          );
        else changed = true;
      }
      current = app;
    }
    if (!after && active(c, app?.motion, t, open, rise)) return;
    const count = after.length || 5;
    const gap = min(125, 849 / count);
    for (let i = 0; i < count; i++) {
      const x = (i - 0.5 * (count - 1)) * gap;
      const y = 286 + 9 * cos(i * 0.84 + t * 0.81);
      const f = i >= before.length ? max(0, min(1, open * 1.38 - (i * 0.34) / count)) : 1;
      const angle = 0.056 * sin(t * 2.13 + i * 0.61);
      place(c, x, 185, angle, min(1.11, gap / 114), () => {
        const h = y - 185;
        dash(c, 0, 0, 0, h, bark, 6.8);
        dash(c, -0.6, 0, -0.6, h, '#a29531', 3.67);
        plant.leaf(c, 0, 27, 2.71, 36, 3);
        if (after && f > 0.02) place(c, 0, h - 0.6, 0, f, () => strip(c, 0, 0, i, changed && i === 0));
        if (after && f < 0.94) {
          plant.flower(c, 0, h, 38 * (1 - f), t * 0.17 + i, 1);
        }
        if (!after) {
          const h1 = 67 + 18 * cos(t * 1.52 + i);
          if (i % 2) plant.flower(c, 0, h1, 38 + 6 * sin(t + i), t * 0.04, i % 3);
          else {
            plant.fruit(c, 0, h1, 46, i, -0.29);
            plant.leaf(c, -9, h1 - 32, 2.69, 53, 2);
          }
        }
      });
    }
  };
}
export function topiary(plant, bee) {
  const figure = casting(plant),
    turn = fruitRow(plant);
  const bed = print(
    1020,
    494,
    (c) => {
      c.translate(0, -144);
      nursery(c, plant);
    },
    0.75,
  );
  const roots = (c) => bed(c, 0, 144);
  let crown;
  const makeCrown = () =>
    print(446, 435, (c) => {
      spot(c, 0, 0, 171, pine);
      for (let i = 0; i < 48; i++) {
        const a = (i * TAU) / 48,
          b = 0.41 * i;
        plant.leaf(c, 87 * cos(a), 87 * sin(a), a + 0.36, 91 + 27 * cos(b), i % 6);
        if (i % 3 === 0) plant.flower(c, 73 * cos(a), 73 * sin(a), 39, 1.29 * b);
      }
      plant.fruit(c, -17, 0, 65);
    });
  return {
    roots,
    hedge(c, app, t, change, bounce) {
      const m = app?.motion;
      const a = 0.041 * sin(0.97 * t) + change * 0.15;
      const x = m === 'orbit' ? 14 * cos(t * 1.1) : m === 'attract' ? 9 * sin(t * 2.1) : 0;
      const y = -139 + 6 * sin(t * 2.11) - bounce * 8;
      place(c, x, y, a, 1 - 0.14 * Math.abs(change) + bounce * 0.056, () => {
        if (app) figure(c, app);
        else (crown ??= makeCrown())(c);
        for (let j = 0; j < 4; j++) {
          const q = t * 1.44 + j * 1.76;
          const r = m === 'attract' ? 171 + 27 * cos(q * 3.1) : 209;
          if (m === 'pour') drop(c, -130 + j * 91, -42 + 276 * ((t * 0.72 + j * 0.237) % 1), 9);
          else if (m === 'orbit' || j === 2) {
            const a = q * (m === 'orbit' ? 1 : 0.39);
            bee(
              c,
              r * cos(a),
              0.77 * r * sin(a),
              0.32 * cos(a),
              j % 2 ? 53 : 43,
              t + j,
              cos(a + 1) > 0 ? 1 : -1,
            );
          } else if (m === 'attract') {
            plant.flower(c, r * cos(q), r * sin(q), 13 + 0.053 * (r - 145), q);
          }
        }
      });
    },
    row: turn,
  };
}
