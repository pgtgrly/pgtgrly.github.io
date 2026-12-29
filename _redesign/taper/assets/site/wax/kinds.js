/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every kind of lump that the worker can make.
import { Candle } from './candle.js';
import { Figure } from './figure.js';
import { Fall, Lake } from './spill.js';

const KINDS = { candle: Candle, lake: Lake, fall: Fall, figure: Figure };

// Do the first pour only as its tier comes into view. The two animals
// move at the joints. Unlike a candle their insides never melt, so the
// worker can return the finished skin and let the solid go.
export function mould(spec) {
  let form;
  return {
    at(burnt) {
      form ??= new KINDS[spec.kind](spec);
      const cast = form.at(burnt);
      if (spec.kind === 'figure') form = null;
      return cast;
    },
  };
}
