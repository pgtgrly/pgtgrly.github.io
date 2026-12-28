/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What kind of visit this is, and the pieces of the page that everything else asks for.
export const root = document.documentElement,
  spare = root.hasAttribute('data-low-power'),
  canvas = document.querySelector('.piano'),
  // an inner page has only a band of the piano across its top
  band = canvas.dataset.piano === 'band',
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  roll = $('.roll'),
  paper = $('.paper');

const query = new URLSearchParams(location.search);
export const pinned = query.has('u'), // a picture is being taken of one place
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still'),
  ask = (name, otherwise) => +(query.get(name) || otherwise);
