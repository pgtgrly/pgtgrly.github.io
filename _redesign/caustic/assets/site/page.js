/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What kind of visit this is, and the pieces of the page that everything else asks for.
export const root = document.documentElement,
  canvas = document.querySelector('.light'),
  // an inner page has only a band of the table across its top
  band = canvas.dataset.light === 'band',
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];

const query = new URLSearchParams(location.search);
export const pinned = query.has('u'), // a picture is being taken of one place
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still'),
  calm = pinned || still, // nothing has to be waited for
  ask = (name, otherwise) => +(query.get(name) || otherwise);
