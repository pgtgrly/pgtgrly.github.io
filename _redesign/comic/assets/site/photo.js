/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For pictures of the page: go to one stop, let it run for a while, hold still. ?u=2 on the address does it (?u=1.5 is half way).
import { clamp } from './kit/shape.js';

export function photo(book, story) {
  const go = async (u, warm = 26) => {
    await document.fonts.ready;
    const stops = [...document.querySelectorAll('[data-stop]')];
    const top = (el) =>
      el.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - el.offsetHeight) / 2);
    const n = Math.floor(clamp(u, 0, stops.length - 1));
    const [a, b] = [top(stops[n]), top(stops[Math.min(stops.length - 1, n + 1)])];
    scrollTo({ top: a + (b - a) * (u % 1), behavior: 'instant' });
    book.layout();
    book.follow(true);
    story.woke ||= u > 0;
    await Promise.all(book.views.filter((v) => book.near(v)).map((v) => book.prepare(v)));
    for (const v of book.views) if (book.near(v)) book.settle(v, clamp(warm, 8, 60), true);
    return book.shoot();
  };
  window.photograph = go;
  window.world = {
    run(n) {
      for (const v of book.views)
        if (v.scene && book.near(v))
          for (let i = 0; i < Math.ceil(n * 0.6); i++) {
            v.age = 3;
            book.step(v);
          }
      return book.shoot();
    },
    book,
    story,
  };
  return go;
}
