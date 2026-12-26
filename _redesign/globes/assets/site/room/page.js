/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the scene needs from the page: his name, the other worlds, and how many posts and talks there are.
import words from '../words.js';

const read = (id) => {
  try {
    return JSON.parse(document.getElementById(id)?.textContent || 'null');
  } catch {
    return null;
  }
};
export const name = words.name;
// every other world of the site: { name, title, says }. On its own, without the rest of the site, this design doesn't know them.
export const worlds = (read('worlds') ?? []).filter((w) => w.name !== 'globes');
export const links = {
  posts: [...document.querySelectorAll('.s-writing [data-post]')],
  talks: [...document.querySelectorAll('.s-talks li a')],
};
export const posts = links.posts.map((a) => a.textContent.trim());
export const count = +(document.querySelector('.s-writing')?.dataset.posts ?? posts.length);
export const places = [...document.querySelectorAll('.s-talks li')].map((li) => li.dataset.place ?? '');
// which worlds somebody has been to, as the site itself remembers it
export const seen = () => {
  try {
    return new Set(JSON.parse(localStorage.looks ?? '{}').seen ?? []);
  } catch {
    return new Set();
  }
};
// asks tune.js for one of its noises; nothing is heard while the sound is off. nth: which note, where a noise has several
export const noise = (name, nth) =>
  document.dispatchEvent(new CustomEvent('noise', { detail: nth === undefined ? name : [[name, { nth }]] }));
