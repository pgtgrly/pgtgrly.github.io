/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The typewriter: it writes the titles of the posts by itself, until the visitor starts to type.
import { $$, WRITER, now, state } from './now.js';
import { sound } from './sounds.js';

const ROW = 'QWERTYUIOPASDFGHJKLZXCVBNM.',
  WIDE = 6; // as many letters as the paper takes
export let typed = [];
let auto = 1,
  at = 0,
  letter = 0,
  mine = false,
  timer = 0;
// the titles, cut into lines the paper can take
const story = $$('.leaf .posts a').flatMap((a) =>
  a.textContent
    .toUpperCase()
    .replace(/[^A-Z0-9 .!?:&'-]/g, '')
    .split(/\s+/)
    .reduce((L, w) => {
      const s = L.at(-1);
      if (s != null && (s + ' ' + w).length <= WIDE) L[L.length - 1] = s + ' ' + w;
      else L.push(...(w.match(/.{1,6}/g) || []));
      return L;
    }, []),
);
export const paper = (lines) => (typed = lines);
export const theirs = (rest = 6000) => {
  mine = true;
  clearTimeout(timer);
  timer = setTimeout(() => (mine = false), rest);
};
// a clean sheet, when they start
export const begin = () => {
  if (!mine) typed = [''];
};
export const isTheirs = () => mine;
export const press = (c) => {
  const n = ROW.indexOf(c.toUpperCase());
  state.key[c === ' ' || n < 0 ? 27 : n] = 1;
  sound.key();
};
export const letterOf = (n) => (ROW.slice(0, 26) + '. ')[n];
export function typeKey(c) {
  if (!c) return;
  c = c.toUpperCase();
  if (!typed.length) typed.push('');
  if (typed.at(-1).length >= WIDE) typed.push('');
  const l = typed.length - 1;
  if (c === '\n') typed.push('');
  else if (c === '\b') typed[l] = typed[l].slice(0, -1);
  else typed[l] += c;
  if (typed.length > 6) typed = typed.slice(-3);
  press(c);
}
export function typeOn(dt) {
  if (Math.abs(now.u - WRITER) > 0.03 || now.alt || now.fall || mine || !story.length) return;
  auto -= dt;
  if (auto > 0) return;
  const s = story[at % story.length];
  typeKey(s[letter++]);
  auto = 0.2 + Math.random() * 0.16;
  if (letter < s.length) return;
  letter = 0;
  at++;
  auto = 1.5;
  typed.push('');
  sound.ding();
}
