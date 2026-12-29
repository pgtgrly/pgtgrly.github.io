/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the missing page: a small telly beside the title, on which the rally goes on. Every few hits an older or a newer machine takes over,
// and which one begins depends on the title. No graphics card is asked for.
import { whileVisible } from './visible.js';
import { AGES } from './ages.js';
import { clamp, fit } from './place.js';
import { Plain } from './plain.js';
import { Rally } from './rally.js';
import { Show } from './show.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const mast = document.querySelector('.mast');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const old = AGES.flatMap((age, i) => (age.card ? [] : [i])); // those that paint by themselves
const title = document.querySelector('h1')?.textContent ?? '';
const first = [...title].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 9973, 7) % old.length;

const canvas = Object.assign(document.createElement('canvas'), { className: 'telly' });
canvas.setAttribute('aria-hidden', 'true');
mast.append(canvas);

const lift = AGES.map(() => 0);
let [W, H] = [canvas.clientWidth, canvas.clientHeight];
const stage = new Plain(canvas);
const scale = lowPower ? 1.15 : 1.6; // it is painted larger than it is shown, so that its dots stay small
const measure = () => {
  stage.size(W * scale, H * scale, Math.min(devicePixelRatio || 1, lowPower ? 1 : 2) / scale);
  return fit(W * scale, H * scale);
};
const view = measure();
const rally = new Rally(view, 11);
const show = new Show(stage, rally, view);
let at = first;
let hits = 0;
rally.on((what) => {
  if (what !== 'hit' || ++hits % 5) return;
  at = (at + 1) % old.length;
  show.ask(old[at]);
});
let last = 0;
function frame(now) {
  if (now - last < 30) return;
  const dt = clamp((now - last) / 1000, 0, 0.06);
  last = now;
  rally.step(dt);
  show.step(dt);
  show.draw({ view, rally, t: rally.t }, lift);
}
async function begin() {
  await show.prepare(0);
  await show.prepare(old[at]);
  show.ask(old[at], true);
  for (let t = 0; t < 3.2; t += 0.03) rally.step(0.03);
  hits = 0;
  show.draw({ view, rally, t: rally.t }, lift);
  canvas.classList.add('there');
  if (!calm)
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
      target: canvas,
    });
}
addEventListener('resize', () => {
  if (canvas.clientWidth === W || !canvas.clientWidth) return;
  [W, H] = [canvas.clientWidth, canvas.clientHeight];
  const v = measure();
  rally.resize(v);
  show.resize(v);
  Object.assign(view, v);
  if (calm) show.draw({ view, rally, t: rally.t }, lift);
});
begin();
