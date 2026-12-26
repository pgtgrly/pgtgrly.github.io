/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What this page asks for, a little arithmetic, and the colours of the powder.

export const Q = new URLSearchParams(location.search);
export const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = Q.has('still') || reduced;
export const canvas = document.querySelector('.floor');
export const $ = (s, e = document) => e.querySelector(s);
export const $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const raw = (c) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
};
export const pin = Q.has('u') ? +Q.get('u') : null;
export const quiet = pin != null || still;
export const POWDER = {
  white: '#fffaf0',
  yellow: '#f9b800',
  orange: '#ff6a00',
  red: '#d4102f',
  pink: '#f0187a',
  violet: '#7a2bd0',
  blue: '#1746d6',
  green: '#1a9436',
  sky: '#c4e8ff',
  navy: '#1c2f7a',
  black: '#14120f',
};
export const WHITE = raw(POWDER.white);
export const pick = (list, random = Math.random) => list[Math.floor(random() * list.length)];
