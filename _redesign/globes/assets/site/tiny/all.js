/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every world's miniature, by the world's name. A world without one here gets a plain winter of its own, so a new world needs nothing.
import { workbench } from './workbench.js';
import { nursery } from './nursery.js';
import { voyages } from './voyages.js';
import { nature } from './nature.js';
import { paper } from './paper.js';
import { things } from './things.js';
import { places } from './places.js';
import { stuff } from './stuff.js';
import { games } from './games.js';
import { rng } from '../kit/shape.js';

export const all = {
  ...nature,
  ...paper,
  ...things,
  ...places,
  ...stuff,
  ...games,
  ...voyages,
  ...nursery,
  ...workbench,
};

const number = (text) => [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const INK = ['#c7452f', '#d99a2b', '#3f7f6d', '#3d6c9e', '#8b5a9b', '#b65b7a'];

// a house in snow with trees around it, different for every name
const winter = (name) => {
  const roll = rng(number(name));
  const ink = INK[Math.floor(roll() * INK.length)];
  return {
    back: ['#23405c', 0.35],
    draw(m) {
      m.land('#eef3f7', (x, z) => 0.05 * Math.sin(x * 4 + 1) * Math.cos(z * 3), { r: 0.86 });
      m.house(0.05, -0.05, 0.34, 0.26, ink, '#5a3b32', { ry: 0.4 });
      m.many(4 + Math.floor(roll() * 4), () => {
        const [a, r] = [roll() * 6.28, 0.45 + roll() * 0.25];
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        m.pine(x, z, 0.25 + roll() * 0.2);
      });
    },
    weather: { kind: 'snow', n: 200, cover: 0.6 },
  };
};
export const recipe = (name) => all[name] ?? winter(name);
export const seed = number;
