/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the page asks for: the address, reduced motion, and the few elements that everybody needs.
export const root = document.documentElement,
  query = new URLSearchParams(location.search),
  spare = root.hasAttribute('data-low-power'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = query.has('still') || calm, // nothing moves by itself
  pin = query.has('u') ? +query.get('u') : null, // a place on the page to photograph, from 0 to the last stop
  canvas = document.querySelector('.stage'),
  phone = Math.min(innerWidth, innerHeight) < 560;
export const $ = (s) => document.querySelector(s);
