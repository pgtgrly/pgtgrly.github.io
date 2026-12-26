/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// This design's own typeface, for anything a scene letters itself (signs, tiles, labels on a canvas).
//
//   import { font, loaded } from './faces.js';
//   await loaded;                      at the top of a module that draws letters: a canvas doesn't wait for a font by itself
//   ctx.font = font(84, 700);          the face of the headings; font(84, 700, body) for the face of the text
const named = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace(/\s+/g, ' ');

export const body = named('--body') || 'sans-serif';
export const head = named('--head') || body;
export const font = (size, weight = 400, family = head) => `${weight} ${size}px ${family}`;

// the files are small and asked for early, so this is short. If they never come, the scene goes on without them
const files = [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => f.load().catch(() => {}));
export const loaded = Promise.race([Promise.all(files), new Promise((done) => setTimeout(done, 1800))]);
