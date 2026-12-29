/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What kind of page this is, and how big. Everybody asks here, so nothing imports in a circle.
export const asked = new URLSearchParams(location.search);
export const root = document.documentElement;
export const lowPower = root.hasAttribute('data-low-power');
export const options = {
  antialias: !lowPower,
  alpha: false,
  depth: true,
  powerPreference: lowPower ? 'low-power' : 'high-performance',
};
export const canvas = document.querySelector('canvas.dish');
export const band = canvas.dataset.dish === 'band'; // the strip over a blog page
export const pinned = asked.has('u'); // a picture is being taken
export const still = asked.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const calm = pinned || still; // nothing happens by itself
// Leave this much ground below the selector for the two tools.
export const TOOL_SPACE = 84;
export const small = Math.min(innerWidth, innerHeight) < 500;
export const scroll = () => (band ? 0 : scrollY);
export const $ = (css, el = document) => el.querySelector(css);
export const $$ = (css, el = document) => [...el.querySelectorAll(css)];
export const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name })); // sound/along.js listens
// The studio is sticky. Freeze the plate by exactly the distance
// that its words have stood still, then resume on the way to Talks.
const studio = $('.studio'),
  pause = $('.pause');
export const above = () =>
  studio && pause
    ? scrollY + pause.getBoundingClientRect().top - studio.getBoundingClientRect().top
    : scroll();
