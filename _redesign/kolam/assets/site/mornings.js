/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How many mornings this browser has seen here. A new day counts, and so does washing the floor.

// how many mornings this browser has seen here: a new day counts, and so does washing the floor
import { live } from './live.js';
import { quiet } from './page.js';
const day = new Date().toDateString();
live.mornings = 1;
export const keep = () => {
  try {
    localStorage.setItem('kolam', JSON.stringify([live.mornings, day]));
  } catch {}
};
try {
  const [n, d] = JSON.parse(localStorage.getItem('kolam')) || [0, ''];
  live.mornings = Math.max(1, (n | 0) + (d === day ? 0 : 1));
} catch {}
if (!quiet) keep();
