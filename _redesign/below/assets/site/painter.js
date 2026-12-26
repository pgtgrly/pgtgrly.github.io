/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paints one thing: the picture in its full size and smaller and smaller ones after it, for when it is far away or out of focus.
// It runs in a worker of its own (easel.js), or in the page where that can't be had.
import { Pen } from './pen.js';
import { make } from './things/all.js';

const PLAIN = { willReadFrequently: true }; // no graphics card for this: it is busy with the picture, and paths are painted as fast without it
export const worker = typeof document === 'undefined';
const canvas = (w, h) =>
  worker
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });

// a picture and those after it, each half as large as the last
const smaller = (first, levels) => {
  const all = [first];
  for (let i = 1; i < levels; i++) {
    const c = canvas(Math.max(1, first.width >> i), Math.max(1, first.height >> i));
    const x = c.getContext('2d', PLAIN);
    x.imageSmoothingQuality = 'high';
    x.drawImage(all.at(-1), 0, 0, c.width, c.height);
    all.push(c);
  }
  return all;
};
const away = (list) => (worker ? list.map((c) => c.transferToImageBitmap()) : list);

// `dots`: how many for one unit. `w, h` in dots, with `pad` empty ones round the thing. `levels`: how many pictures.
// `also`: the same again for another page where it is smaller; that is made from these
export const paintThing = ({ recipe, dots, pad, w, h, levels, also }) => {
  const thing = make(recipe);
  const c = canvas(w, h);
  const x = c.getContext('2d', PLAIN);
  const [bx, by] = thing.box;
  x.translate(pad - bx * dots, pad - by * dots);
  x.scale(dots, dots);
  thing.draw(new (thing.pen ?? Pen)(x, thing.seed ?? recipe[0].length * 7 + recipe[0].charCodeAt(0)));
  const all = smaller(c, levels);
  let small = null;
  if (also) {
    const s = canvas(also.w, also.h);
    const y = s.getContext('2d', PLAIN);
    const k = also.dots / dots;
    // from the smallest picture that still has more in it than is needed
    const from = all.findLast((one) => one.width >= w * k) ?? c;
    const [px, py] = [also.pad - pad * k, also.pad - pad * k];
    y.imageSmoothingQuality = 'high';
    y.drawImage(from, px, py, w * k, h * k);
    small = away(smaller(s, also.levels));
  }
  return { pictures: away(all), small };
};
