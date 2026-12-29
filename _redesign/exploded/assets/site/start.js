/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing shows local time while the movement is on the bench.
import { surface } from './surface.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const root = document.documentElement;
const canvas = document.querySelector('.watch');
const proof = document.querySelector('.proof');
const sound = new Sound(plan);
const pinned = new URLSearchParams(location.search).has('u');
let timer;
function setTime() {
  clearTimeout(timer);
  if (!proof || document.hidden || root.classList.contains('lit')) return;
  const now = new Date();
  const m = now.getMinutes();
  proof.querySelector('.hour').setAttribute('transform', `rotate(${now.getHours() * 30 + m / 2})`);
  proof.querySelector('.minute').setAttribute('transform', `rotate(${m * 6})`);
  timer = setTimeout(setTime, 60030 - (Date.now() % 60000));
}
document.addEventListener('visibilitychange', setTime);
canvas.addEventListener('webglcontextlost', () => queueMicrotask(setTime));
setTime();

async function go() {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  if (await surface(canvas, { depth: true, colour: 'half' })) {
    try {
      root.classList.add('developing');
      const { begin } = await import('./watch.js');
      await begin(sound);
      clearTimeout(timer);
      return;
    } catch (e) {
      console.info(
        'The movement could not start. Keeping the dial on the sheet.',
        String(e?.stack || e).slice(0, 1500),
      );
    }
  }
  if (pinned) document.title += ' ready';
  root.classList.remove('js', 'lit', 'developing');
  root.classList.add('flat');
  for (const hold of document.querySelectorAll('.hold')) hold.replaceWith(...hold.childNodes);
  setTime();
}
go();
