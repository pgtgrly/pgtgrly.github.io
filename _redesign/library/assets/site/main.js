/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A night in the library. The shelves are my blog, word by word, and the books rearrange themselves into every picture. You can ask them for a word too.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { surface } from './surface.js';

import './words.js';
import './hall.js';
import './furniture.js';
import './pics.js';
import './stack.js';
import './flock.js';
import './light.js';
import './life.js';
import './search.js';
export { $, $$, root, cv, qs, pin, still, held, V, rad, look };

const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  cv = $('.hall'),
  qs = new URLSearchParams(location.search),
  pin = qs.has('u') ? +qs.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = qs.has('still') || calm,
  held = still || pin != null,
  V = (x, y, z) => new T.Vector3(x, y, z),
  rad = Math.PI / 180;
let look = null;
try {
  if (!(await surface(cv, { depth: true, colour: 'half' }))) throw 0;
  look = new Look(cv, { still });
  const gl = look.r.getContext(),
    detail = gl.getExtension('WEBGL_debug_renderer_info'),
    cpu = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(detail ? detail.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const software = cpu && !qs.has('still') && !qs.has('fine');
  look.samples = software ? 0 : look.compact ? 2 : 4;
  if (software && pin === null) look.pixels = 560000;
  else if (look.compact) look.pixels = 1550000;
} catch (e) {
  root.classList.remove('js');
  console.info('No WebGL here, so the shelves stay flat.');
}

const begin = () => import('./scene.js');

if (look) begin();
