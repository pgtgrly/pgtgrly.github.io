/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page itself, and what kind of visit this is.
export const root = document.documentElement;
export const canvas = document.querySelector('.page');
export const acts = [...document.querySelectorAll('.act')];
export const $ = (s) => document.querySelector(s);

const asked = new URLSearchParams(location.search);
export const PIN = asked.has('u'); // a photograph of one moment: ?u=<stop>
export const START = +(asked.get('u') || 0);
export const WARM = +(asked.get('warm') || 10);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || asked.has('still');

// The words the place is typed with. They came through HTML, so &amp; and its friends are turned back.
const box = document.createElement('textarea');
const plain = (v) =>
  typeof v === 'string' ? ((box.innerHTML = v), box.value) : Array.isArray(v) ? v.map(plain) : v;
export const words = () =>
  Object.fromEntries(
    Object.entries(JSON.parse($('#typed').textContent)).map(([key, value]) => [key, plain(value)]),
  );
