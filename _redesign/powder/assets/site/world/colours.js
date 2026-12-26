/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours of the chambers, and what the big letters are made of.
import { M } from '../look/stuff.js';

export const linear = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);

// pal: top, middle, bottom and specks of a chamber's back wall. air: the glow of its air and how thick it is. low: the least light it ever has
export const ROOMS = [
  {
    pal: ['#141a4a', '#5b2a78', '#d1552f', '#ffb25e'],
    air: [0.1, 0.07, 0.17, 0.0022],
    low: [0.075, 0.07, 0.115],
  },
  {
    pal: ['#0a2f6e', '#1f6fb8', '#8fd4f0', '#e8fbff'],
    air: [0.16, 0.34, 0.62, 0.0026],
    low: [0.1, 0.13, 0.17],
  },
  {
    pal: ['#0d3b4a', '#2c8a7a', '#f0b45c', '#fff2a0'],
    air: [0.2, 0.3, 0.24, 0.0024],
    low: [0.09, 0.11, 0.1],
  },
  {
    pal: ['#0b0f24', '#1c1f4c', '#43265e', '#8fb4ff'],
    air: [0.035, 0.035, 0.07, 0.0044],
    low: [0.05, 0.05, 0.08],
  },
  {
    pal: ['#3b1d5e', '#d6486b', '#ffb35a', '#fff0c0'],
    air: [0.42, 0.2, 0.16, 0.0028],
    low: [0.1, 0.075, 0.09],
  },
];

// one entry for each letter, going round: [what] or [glass, what is in it, its dye]
export const STUFF = {
  name1: [[M.wood], [M.ice], [M.wax], [M.stone], [M.plant], [M.glass, M.water, 0]],
  name2: [[M.ice], [M.charge], [M.stone], [M.glass, M.lava]],
  ice: [[M.ice]],
  wood: [[M.wood]],
  ink: [1, 3, 4, 2, 5, 6, 1].map((dye) => [M.glass, M.water, dye]),
};
