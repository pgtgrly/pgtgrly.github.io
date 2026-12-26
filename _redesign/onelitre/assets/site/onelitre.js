/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long plaster wall and three litres of colour. This file looks after the camera, the light and the visitor;
// ledger.js looks after the colour, and places.js knows what stands where.

export { root, canvas, $, q, pin, still, inner, acts, world, sum };

const root = document.documentElement,
  canvas = document.querySelector('.wall'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u'),
  still = reduced || q.has('still'),
  inner = canvas.dataset.word !== undefined,
  acts = inner ? [canvas] : $('[data-place]'),
  world = (window.world = {});
const sum = (a) => a[0] + a[1] + a[2];

const begin = () => import('./scene.js');

const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  begin().catch((e) => {
    console.info(
      'The wall could not be built, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 2400),
    );
    root.classList.remove('js', 'lit');
  });
};
go();
