/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What kind of page this is: which clock (tall for a phone, a band on the blog), how much may move, and which stop is asked for.
import { rng } from '../kit/shape.js';
import { it } from './it.js';

export const root = document.documentElement;
export const canvas = document.querySelector('.clock');
export const band = canvas.dataset.clock === 'band';
export const q = new URLSearchParams(location.search);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = reduced || q.has('still');
export const pinned = q.has('u');
export const $ = (s, e = document) => e.querySelector(s);
export const $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const HOUR = 36e5;
export const r = rng(11);
it.pin = pinned ? +q.get('u') : null;
it.W = 0;
it.H = 0;
export const tall = !band && innerWidth < innerHeight * 0.95;
export const phone = Math.min(innerWidth, innerHeight) < 560;
export const w = { t: 0, time: { value: 0 } };
if (tall) root.classList.add('tall');
