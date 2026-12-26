/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The board at work: you travel along its main line, and everything you do to it has consequences further down.
import * as T from './kit/three.min.js';

export {
  D,
  $,
  $$,
  root,
  Qy,
  pin,
  calm,
  held,
  stops,
  LAST,
  blocks,
  title,
  said,
  mend,
  tidy,
  plug,
  dots,
  K,
  C,
  flat,
};

const D = document,
  $ = (s, e = D) => e.querySelector(s),
  $$ = (s, e = D) => [...e.querySelectorAll(s)],
  root = D.documentElement;
const Qy = new URLSearchParams(location.search),
  pin = Qy.has('u') ? +Qy.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  held = pin != null && Qy.has('still');
const stops = $$('.stop'),
  LAST = stops.length - 1,
  blocks = $$('[data-at],[data-port]'),
  title = D.title,
  said = $('.after'),
  mend = $('.mend'),
  tidy = $('.tidy'),
  plug = $('.plug'),
  dots = $$('.line a'),
  K = 10,
  C = new T.Color();
const able = () => {
  try {
    const g = D.createElement('canvas').getContext('webgl2');
    return (
      !!g && !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))
    );
  } catch {
    return false;
  }
};
const flat = () => {
  root.classList.remove('js');
  root.classList.add('flat');
  D.title = title + ' ready';
};

const start = () => import('./scene.js');

if (!able()) flat();
else
  start().catch((e) => {
    flat();
    throw e;
  });
