/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// /apps/: each app has a window in which a small model of it runs. Only the one nearest to the middle of the screen moves,
// the others stand as they were. A tap goes into the window it lands on.
import { clock, on, power, scroll, scrolled, shaped, surface } from './stage.js';
import { crowdWindow, ringWindow, sandWindow, wordWindow } from './windows.js';

// The second one holds only the letters of its three words: 214 KB for one small window would be too much.
const FACES = {
  magnetmob: ['Alfa Slab One', '/magnetmob/fonts/alfa-slab-one-latin.woff2', '400'],
  lexora: ['Lexora Fraunces', '/lexora/fonts/fraunces-words.woff2', '100 900'],
};
const makers = { magnetmob: crowdWindow, drizzl: sandWindow, afterarc: ringWindow, lexora: wordWindow };
const all = [];
for (const [name, make] of Object.entries(makers)) {
  const canvas = document.querySelector(`.app.${name} canvas`);
  all.push({ name, make, canvas, model: null, at: 0 });
  canvas.addEventListener('click', (e) => {
    const one = all.find((o) => o.canvas === canvas);
    const r = canvas.getBoundingClientRect();
    if (!one.model || power.level === 'still') return;
    one.model.tap(e.clientX - r.left, e.clientY - r.top);
    chosen = one;
  });
}
let chosen = null; // the one that was tapped keeps moving until the page is scrolled

function open(one) {
  const { width, height } = one.canvas.getBoundingClientRect();
  if (!width) return;
  one.model ??= one.make(power.level);
  one.model.fit(surface(one.canvas, width, height, 1.4e6).c, width, height);
  const face = FACES[one.name];
  if (!face || one.asked || !window.FontFace) return;
  one.asked = true;
  new FontFace(face[0], `url(${face[1]})`, { weight: face[2] }).load().then(
    (ready) => {
      document.fonts.add(ready);
      one.model.draw(0);
    },
    () => {},
  );
}

let near = null;
function step(dt) {
  scrolled(dt);
  if (Math.abs(scroll.speed) > 0.1) chosen = null;
  let best = null;
  let least = 1e9;
  for (const one of all) {
    const r = one.canvas.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    if (!one.model) open(one); // the next one is made ready just before it is seen
    const off = Math.abs(r.top + r.height / 2 - innerHeight / 2);
    if (off < least && r.bottom > 0 && r.top < innerHeight) [best, least] = [one, off];
  }
  near = chosen ?? best;
  if (!near?.model) return true;
  near.at += Math.abs(scroll.speed) * dt * 0.4;
  near.model.go(near.at % 1, scroll.speed);
  near.model.play(dt);
  return true;
}

function measure() {
  for (const one of all) if (one.model || power.level === 'still') open(one);
}
shaped(measure);
on(() => {
  for (const one of all) one.model = null;
  measure();
});
clock(step, document.querySelector('.grid'));
