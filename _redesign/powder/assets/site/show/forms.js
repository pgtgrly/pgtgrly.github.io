/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// They turn into whatever is poured on them. A form says which grain takes the place of one of their own.
// The screen and the eyes stay as they are, so they are always somebody.
import { M } from '../look/stuff.js';

const KEEPS = new Set(['screen', 'glow', 'mug', 'coffee', 'eye', 'shine']);
const DARK = new Set(['dark', 'under', 'joint']);
const PALE = new Set(['belly', 'light', 'tip']);
const pick = (part, dark, plain, pale) => (DARK.has(part) ? dark : PALE.has(part) ? pale : plain);

// (part, how light 0..1, dice 0..1, colour) => [stuff, how light, what it carries]
const FORMS = {
  sand: (part, k, r, hue) => {
    if (part === 'collar') return null;
    return [M.sand, k, PALE.has(part) ? (hue + 210) % 256 : (hue + r * 9) % 256];
  },
  water: (part, k) => (part === 'collar' ? null : [M.water, k, 0]),
  oil: (part, k) => pick(part, [M.powder, k * 0.6, 0], [M.oil, k, 0], [M.oil, 0.6 + k * 0.4, 0]),
  lava: (part, k, r) =>
    pick(part, [M.rubble, k, 0], r < 0.12 ? [M.rubble, k, 0] : [M.lava, k, 0], [M.lava, 1, 0]),
  acid: (part, k) => (part === 'collar' ? null : [M.acid, DARK.has(part) ? k * 0.4 : k, 0]),
  seeds: (part, k, r) => {
    if (part === 'collar' || (PALE.has(part) && r > 0.3)) return [M.petal, r, 0];
    return [M.plant, DARK.has(part) ? k * 0.12 : (k * 0.8 + r * 0.3) % 1, 0];
  },
  powder: (part, k, r) =>
    pick(part, [M.scrap, k, 0], r > 0.94 ? [M.gold, k, 0] : [M.powder, k * 0.9, 0], [M.ash, k, 0]),
  fire: (part, k, r) =>
    pick(part, [M.ash, k * 0.5, 0], [M.rubble, r > 0.55 ? 0.7 + k * 0.3 : k * 0.4, 0], [M.lava, k, 0]),
  frost: (part, k) => pick(part, [M.ice, k * 0.3, 0], [M.ice, k, 0], [M.snow, k, 0]),
};
export const turn = (form, part, k, r, hue) =>
  KEEPS.has(part) ? null : (FORMS[form]?.(part, k, r, hue) ?? null);
export const canTurn = (tool) => tool in FORMS;

// what drips, blows or shines off somebody in this form: [stuff, how often in a second, from the top (0) or the feet (1)]
export const SHEDS = {
  water: [M.water, 7, 0.75],
  oil: [M.oil, 2.4, 0.8],
  acid: [M.steam, 1.6, 0.1],
  lava: [M.fire, 9, 0.15],
  seeds: [M.seed, 0.5, 0.4],
  fire: [M.fire, 26, 0.05],
  frost: [M.snow, 5, 0.6],
  powder: [M.powder, 5, 0.85],
  sand: [M.sand, 3, 0.85],
};
