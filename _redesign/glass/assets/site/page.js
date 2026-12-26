/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page itself: its parts, how it was opened, and what it says aloud.
const Q = new URLSearchParams(location.search);

export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const root = document.documentElement;
export const canvas = $('.light');
export const ask = (name) => Q.get(name);
export const posed = Q.has('u'); // a photographer is at work
export const still = Q.has('still') || (matchMedia('(prefers-reduced-motion: reduce)').matches && !posed);
export const say = (t) => {
  $('[data-say]').textContent = t;
};
// the visitor has found out what a tap does, so the hint can go
export const known = () => root.classList.add('knows');
