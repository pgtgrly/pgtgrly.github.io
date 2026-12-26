/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the page asks for, and what it calls things.
import words from './words.js';

const ask = new URLSearchParams(location.search);
export const PIN = ask.has('u'); // a picture of one place, for the tests
export const AT = Number(ask.get('u') ?? 0);
export const WARM = Number(ask.get('warm') ?? 10);
export const ASKED_STILL = ask.has('still');
export const still = ASKED_STILL || matchMedia('(prefers-reduced-motion: reduce)').matches;

export const root = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const canvas = $('.road');

// the trucks, in the order you meet them, and where on the road each one waits: a stretch of it is one hour of the day
export const KINDS = ['name', 'work', 'posts', 'studio', 'links'];
export const HOME = [0.42, 1.45, 2.5, 4.5, 5.5];
export const STUDIO = KINDS.indexOf('studio');
export const POSTS = KINDS.indexOf('posts');
export const CALL = {
  name: words.name,
  work: 'The day job',
  posts: 'Writing',
  studio: words.studio.name,
  links: 'Elsewhere',
};

// said to whoever has the page read aloud
export const say = (text) => ($('[data-say]').textContent = text);
