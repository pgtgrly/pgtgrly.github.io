/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same place on the other pages, seen from further off, and typed with the words of the page you are reading.
import { loaded } from './faces.js';
import { distance, write } from './kit/strokes.js';
import { Pair } from './strip/pair.js';
import { houses, land, rain } from './strip/land.js';
import { RED, Sheet, TOP } from './strip/sheet.js';

const PACE = 1 / 14; // it is typed again this often
const START = 3;
const CODE = '404';
const THICK = 0.088; // of its height
const lost = document.body.classList.contains('lost');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);

const text = `${
  (document.querySelector('main') || document.body).textContent
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7e]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || document.title
} `;
const word = (i) => text[((i % text.length) + text.length) % text.length];

// the number on the page that isn't there, as far as each sign is from its lines
function missing(sheet) {
  const { cols, rows, cw, ch } = sheet;
  const top = TOP / ch;
  const room = rows * 0.8 - top;
  const wide = (cols * cw) / ch;
  const high = Math.min(room * 0.82, (wide * 0.82) / write(CODE, { height: 1, gap: 0.26 }).box.w);
  const off = distance(write(CODE, { height: high, gap: 0.26 }).strokes);
  const middle = top + room / 2;
  return () => {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const d = off(((x - cols / 2) * cw) / ch, middle - y) - high * THICK;
        if (d < 0) sheet.put(x, y, word(y * cols + x), RED);
        else if (d < 1.7) sheet.put(x, y, ' ', RED);
      }
  };
}

function begin(box) {
  const sheet = new Sheet(box);
  const pair = new Pair();
  let number = null;
  let t = START;
  const draw = () => {
    if (!sheet.cols) return;
    sheet.clear();
    land(sheet, word, t, !lost);
    if (lost) {
      number();
      rain(sheet, t);
    } else houses(sheet, word, pair.yard(sheet));
    pair.draw(sheet, t);
    sheet.print();
  };
  const size = () => {
    if (!sheet.size()) return;
    if (lost) number = missing(sheet);
    draw();
  };
  size();
  addEventListener('resize', size);
  if (calm) return;

  let seen = true;
  let last = performance.now();
  let owed = 0;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(box);
  box.addEventListener('click', (e) => {
    if (!sheet.cols || e.target.closest?.('a,button')) return;
    pair.come((e.clientX - box.getBoundingClientRect().left) / sheet.cw, sheet.cols);
    pair.hop(t);
  });
  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    if (!seen || document.hidden) return;
    t += dt;
    pair.tick(dt);
    owed += dt;
    if (owed < PACE) return;
    owed = 0;
    draw();
  });
}

await loaded;
const box = document.querySelector('.strip');
if (box?.querySelector('canvas')) begin(box);
