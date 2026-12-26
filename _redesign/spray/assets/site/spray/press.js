/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One big sheet on which every loose thing is drawn once, each in a place of its own. No picture files.
import { rng } from './gl.js';

const SIZE = 2048;
export const CELLS = {}; // where each thing is on the sheet
export let x, o; // the pen, and a dice that always falls the same way
export function blank() {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  x = c.getContext('2d');
  o = rng(91);
  return c;
}
export const cell = (n, X, Y, w, h, f) => {
  CELLS[n] = [X / SIZE, Y / SIZE, w / SIZE, h / SIZE, w / h];
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  x.translate(X, Y);
  f(w, h);
  x.restore();
};
export const grad = (a, b, c, d, l) => {
  const g = x.createLinearGradient(a, b, c, d);
  l.forEach(([t, k]) => g.addColorStop(t, k));
  return g;
};
export const path = (p) => {
  x.beginPath();
  p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
  x.closePath();
};
// light and shade on something round
export const tube = (a, b, l = 1) =>
  grad(a, 0, b, 0, [
    [0, `rgba(0,0,0,${0.62 * l})`],
    [0.1, `rgba(0,0,0,${0.34 * l})`],
    [0.24, `rgba(255,255,255,${0.12 * l})`],
    [0.32, `rgba(255,255,255,${0.62 * l})`],
    [0.38, `rgba(255,255,255,${0.16 * l})`],
    [0.58, 'rgba(0,0,0,0)'],
    [0.86, `rgba(0,0,0,${0.42 * l})`],
    [0.95, `rgba(0,0,0,${0.6 * l})`],
    [1, `rgba(0,0,0,${0.44 * l})`],
  ]);
