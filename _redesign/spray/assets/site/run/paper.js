/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keep a patch of wall beside the poster on a short screen, above it on
// a narrow one. The words move with the paper, the work on the wall stays.
import { signs, stacked } from './room.js';
import { PLACES } from './posters.js';

export function paper(B, W, H) {
  const labels = signs[1].querySelector('.copy').getBoundingClientRect(),
    edge = stacked ? 0 : labels.left,
    h = stacked ? Math.max(126, Math.min(306, H * 0.41)) : B.ground,
    w = edge || W,
    middle = 0.492 * w,
    title = Math.max(60, h - 87),
    lines = signs[4].querySelectorAll('li, .go').length + 1,
    stripe = (h - 24) / lines,
    left = edge + 8,
    top = stacked ? h : 12,
    patch = [left, top, W - 12, B.ground - 7];
  B.margin = edge;
  B.nav = [0, 0, W, 48];
  B.words = [
    [patch],
    [patch],
    [patch],
    [patch],
    Array.from({ length: lines }, (_, i) => [left, top + i * stripe, W - 12, top + (i + 0.82) * stripe]),
    [patch],
  ];
  B.name = [
    [w * 0.073, 72, w * 0.837, title * 0.434],
    [w * 0.105, 72 + title * 0.51, w * 0.76, title * 0.4],
  ];
  B.name.block = [-11 * B.scale, 13 * B.scale];
  B.name.tilt = -0.016;
  const r = Math.min(w * 0.252, h * (stacked ? 0.26 : 0.21)),
    y = h * (stacked ? 0.34 : 0.277),
    size = Math.min(h * (stacked ? 0.144 : 0.12), (w * 0.78) / (PLACES * 1.02));
  B.disc = [middle, y, r];
  B.paper = Array.from({ length: PLACES }, (_, i) => [
    middle + (i - (PLACES - 1) * 0.5) * size * 1.02,
    y + r + size * 0.846 + (i % 2 ? -1 : 1) * size * 0.045,
    size,
    i % 2 ? 0.058 : -0.063,
  ]);
  B.word = [w * 0.05, h * 0.185, w * 0.88, h * 0.42];
  B.talk = [w * 0.05, h * 0.23, w * 0.86, h * 0.4];
  B.brolly = [middle, h * 0.39, Math.min(w * 0.34, h * 0.32)];
  B.you = [w * 0.08, h * 0.23, w * 0.8, h * 0.37];
  B.slaps = [];
}
