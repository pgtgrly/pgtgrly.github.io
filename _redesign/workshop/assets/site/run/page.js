/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page, and what kind of visit this is.
export const root = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const canvas = $('.night');
export const stops = [...document.querySelectorAll('.stop')];

const asked = new URLSearchParams(location.search);
export const PIN = asked.has('u'); // a photograph of one moment: ?u=<stop>
export const START = +(asked.get('u') || 0);
export const WARM = +(asked.get('warm') || 10);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || asked.has('still');
if (asked.has('bare')) root.classList.add('bare');

export const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
