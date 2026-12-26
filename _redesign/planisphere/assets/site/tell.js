/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the bar under the picture says: the place, the clock there, and what is up. Everything in it is worked out from the sky that is shown.
import { rad, mod, NAMES } from './sky.js';
import { turned, dot } from './turns.js';
import { $, band } from './stage.js';
import { U3 } from './stars.js';
import { live } from './moment.js';

const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
  MONTHS = 'January February March April May June July August September October November December'.split(' '),
  HOUR = 15.041, // degrees the sky turns in an hour
  SEEN = 1.6; // planets fainter than this are not worth a word

const say = $('[data-say]'),
  yearly = $('[data-year]'),
  head = yearly?.textContent;
export const dial = $('[data-hour]');
export const clockOf = (s) => new Date(s.ms + s.zone * 6e4);
export const minutesOf = (z) => z.getUTCHours() * 60 + z.getUTCMinutes();
export const turnFor = (minutes) => (minutes / 60) * HOUR;

const two = (n) => String(n).padStart(2, '0');
const where = (v) => WAYS[Math.round(mod(Math.atan2(v[0], v[1]) / rad, 360) / 45) % 8];
const both = (list) =>
  list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;

// far from today the sky itself has changed, and only the pole is worth telling
const yearOf = (m) => 2000 + Math.round(m.year / 50) * 50;
function pole(m) {
  const P = [6, 7, 8].map((j) => m.P[j]),
    best = Object.keys(NAMES).reduce((a, b) => (dot(U3[b], P) > dot(U3[a], P) ? b : a)),
    far = Math.round(Math.acos(dot(U3[best], P)) / rad);
  return `The year ${yearOf(m).toLocaleString('en')}. ${NAMES[best]} is the bright star nearest the pole, ${far}° from it`;
}
function tonight(m, z) {
  const s = m.src,
    when = `${s.place}, ${z.getUTCDate()} ${MONTHS[z.getUTCMonth()]} ${z.getUTCFullYear()}, ${two(z.getUTCHours())}:${two(Math.floor(z.getUTCMinutes() / 5) * 5)}. `;
  if (m.sun[2] > -0.05) return when + 'The Sun is up';
  const moon = turned(m.hand, s.moon.v),
    up = s.all
      .slice(2)
      .filter((b) => b.m < SEEN)
      .map((b) => [b.n, turned(m.hand, b.v)])
      .filter(([, v]) => v[2] > 0.07),
    names = both(up.map(([n]) => n));
  return (
    when +
    (moon[2] > 0
      ? `The Moon is ${Math.round(s.moon.lit * 100)}% lit, in the ${where(moon)}`
      : 'The Moon is down') +
    (up.length === 1
      ? `, and ${names} is in the ${where(up[0][1])}`
      : up.length
        ? `, and ${names} are up`
        : '')
  );
}
let said = '';
export function tell() {
  const m = live.last;
  if (!m.src || band) return;
  const z = new Date(clockOf(m.src).getTime() + (live.hand / HOUR) * 36e5),
    old = m.year > 60,
    line = old ? pole(m) : tonight(m, z);
  if (line === said) return;
  said = line;
  say.textContent = line + '.';
  if (yearly) yearly.textContent = old ? 'The year ' + yearOf(m).toLocaleString('en') : head;
  if (dial && document.activeElement !== dial) dial.value = mod(minutesOf(z) - 720, 1440);
}
