/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as a jeweller would make them: gold wire, enamel poured between, and joints that swing. Each has a handful of loose
// parts, drawn on the bench like everything else in the cap; crew.js hangs them together.
import { M } from '../cap/bench.js';
import { all, disc, GOLD, INK, IVORY, ORANGE, oval, round, slab, wire } from '../cap/shapes.js';

const TEAL = [0.02, 0.5, 0.5],
  RED = [0.95, 0.04, 0.06],
  EYE = [1, 0.98, 0.9];

const gold = (draw, thick = 0.07, up = 0) => ({
  draw,
  h: round(thick),
  mat: M.metal,
  col: GOLD,
  up,
  soft: 1,
});
// enamel is poured inside the wire, and stands up a little in the middle
const enamel = (draw, col, { inset = 0.075, up = 0.02, mat = M.gloss } = {}) => ({
  draw,
  inset,
  h: (d) => 0.04 + Math.sqrt(Math.min(d, 0.3) / 0.3) * 0.16,
  mat,
  col,
  up,
});
const filled = (draw, col, how) => [gold(draw), enamel(draw, col, how)];
const inside = (cut, draw) => (x) => {
  x.save();
  draw(x);
  x.globalCompositeOperation = 'destination-in';
  cut(x);
  x.restore();
};

const belly = slab(-0.7, -0.86, 1.4, 1.72, 0.44),
  shell = slab(-0.8, -0.44, 1.6, 1.3, 0.46),
  pane = slab(-0.58, -0.2, 1.16, 0.82, 0.28);
const BOTCH = {
  'b-body': [
    ...filled(belly, ORANGE),
    gold(inside(belly, slab(-0.8, 0.46, 1.6, 0.08, 0.02)), 0.04, 0.12),
    gold(disc(0.47, 0, -0.14), 0.09, 0.1),
    { draw: disc(0.36, 0, -0.14), h: () => 0.05, mat: M.gloss, col: INK, up: 0.05 },
  ],
  'b-head': [
    gold(wire(0.08, [-0.3, -0.4], [-0.32, -0.6], [-0.42, -0.78]), 0.04),
    ...filled(slab(-0.58, -0.99, 0.3, 0.28, 0.08), ORANGE, { inset: 0.05 }),
    gold(all(disc(0.2, -0.79, 0.24), disc(0.2, 0.79, 0.24)), 0.1),
    ...filled(shell, ORANGE),
    gold(pane, 0.05, 0.1),
    enamel(pane, INK, { inset: 0.05, up: 0.08 }),
  ],
  'b-limb': [gold(wire(0.24, [0, -0.86], [0, 0.86]), 0.12), ...filled(disc(0.36), ORANGE, { up: 0.1 })],
  'b-hand': [
    gold(wire(0.24, [0, -0.86], [0, 0.1]), 0.12),
    gold(slab(-0.3, -0.06, 0.6, 0.22, 0.09), 0.09, 0.08),
    gold((x) => {
      x.lineWidth = 0.24;
      x.lineCap = 'round';
      x.beginPath();
      x.arc(0, 0.5, 0.28, 2.2, 0.94);
      x.stroke();
    }, 0.12),
  ],
  'b-foot': [
    gold(wire(0.24, [0, -0.86], [0, 0.1]), 0.12),
    ...filled(slab(-0.42, 0.06, 1, 0.56, 0.26), [0.5, 0.05, 0.02]),
  ],
};

const trunk = slab(-0.94, -0.46, 1.88, 0.92, 0.45),
  skull = all(disc(0.56, -0.2, 0.06), slab(-0.1, 0.02, 1, 0.5, 0.24)),
  mask = slab(-0.44, -0.3, 0.86, 0.46, 0.2);
const FETCH = {
  'f-body': [
    ...filled(trunk, IVORY),
    enamel(inside(trunk, slab(-0.34, -0.6, 0.6, 1.2, 0.02)), TEAL, { inset: 0.02, up: 0.06 }),
    gold(
      inside(trunk, all(slab(-0.38, -0.6, 0.07, 1.2, 0.02), slab(0.22, -0.6, 0.07, 1.2, 0.02))),
      0.035,
      0.12,
    ),
  ],
  'f-head': [
    gold(wire(0.07, [-0.1, -0.4], [-0.08, -0.6], [0, -0.78]), 0.035),
    ...filled(disc(0.14, 0.02, -0.84), RED, { inset: 0.04 }),
    ...filled(skull, IVORY),
    gold(mask, 0.05, 0.1),
    enamel(mask, INK, { inset: 0.05, up: 0.08 }),
    { draw: oval(0.88, 0.12, 0.1, 0.09), h: round(0.09), mat: M.gloss, col: INK, up: 0.15 },
  ],
  'f-collar': filled(slab(-0.3, -0.7, 0.6, 1.4, 0.26), RED, { inset: 0.1 }),
  'f-ear': filled(oval(0, 0, 0.44, 0.9), TEAL, { inset: 0.11 }),
  'f-leg': [
    gold(wire(0.26, [0, -0.84], [0, 0.3]), 0.13),
    ...filled(oval(0.12, 0.52, 0.5, 0.34), TEAL, { inset: 0.1 }),
  ],
  'f-tail': [
    gold((x) => {
      x.lineWidth = 0.12;
      x.lineCap = 'round';
      x.beginPath();
      for (let i = 0; i <= 150; i++) {
        const t = i / 150,
          a = t * Math.PI * 10;
        x.lineTo(0.8 - t * 1.4 + Math.sin(a) * 0.1, 0.7 - t * 1.3 + Math.cos(a) * 0.17);
      }
      x.stroke();
    }, 0.06),
    ...filled(disc(0.2, -0.66, -0.66), TEAL, { inset: 0.06 }),
  ],
};
const bar = (draw) => [{ draw, h: round(0.08), mat: M.enamel, col: EYE, up: 0.2 }];
const EYES = {
  'e-open': bar(all(slab(-0.74, -0.7, 0.42, 1.4, 0.2), slab(0.32, -0.7, 0.42, 1.4, 0.2))),
  'e-happy': bar(
    all(
      wire(0.3, [-0.88, 0.32], [-0.52, -0.36], [-0.16, 0.32]),
      wire(0.3, [0.16, 0.32], [0.52, -0.36], [0.88, 0.32]),
    ),
  ),
  'e-shut': bar(all(slab(-0.88, -0.14, 0.7, 0.28, 0.13), slab(0.18, -0.14, 0.7, 0.28, 0.13))),
};
export const CHARMS = Object.entries({ ...BOTCH, ...FETCH, ...EYES }).map(([name, parts]) => [
  name,
  (b) => b.make(name, parts),
]);
