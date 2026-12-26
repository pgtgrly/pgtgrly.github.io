/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: the title again, in discs with bites out of them. A post shows its year.
import { name } from './unseen/name.js';
import { plates, wake } from './unseen/bench.js';
const body = document.body,
  root = document.documentElement,
  strip = document.querySelector('.strip');
const word = body.classList.contains('lost')
  ? document.querySelector('[data-title]').textContent.trim()
  : body.classList.contains('index')
    ? document.querySelector('.nav a[href="/blog/"]').textContent.trim().toUpperCase()
    : document.querySelector('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0] || '';
if (word) {
  root.classList.add('wired');
  name(strip, { lines: [word], spot: '.spot' });
  const lay = () => plates.forEach((p) => p.fit());
  lay();
  let timer,
    w = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(lay, 120);
  });
  wake();
}
