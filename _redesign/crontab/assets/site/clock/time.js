/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whose time it is: the visitor’s own clock, turned on by as much as they have turned it, and when each job is due.
import { it } from './it.js';
import { q, pinned, still, w, $$, HOUR, r } from './page.js';

// where the visitor is (u: 0 is the whole clock, 1 to 5 the jobs), and what is going on
it.u = 0;
it.seen = -9;
it.mx = it.my = it.sx = it.sy = 0; // the pointer, and what leans after it
it.vu = 0;
it.offset = 0;
it.flash = 0;
it.shake = 0;
it.struck = 0;
it.cue = -1;
it.cueT = 0;
it.parade = 0;
it.power = 0.55; // how far the spring is wound
it.keyTo = 0;
it.drag = null;
it.lastMin = -1;
it.extra = 0;
if (q.has('t')) {
  const [h, m] = q.get('t').split(':').map(Number),
    d = new Date();
  d.setHours(h, m || 0, 20, 0);
  it.offset = d - Date.now();
}
const now0 = Date.now();
// turned on by whole seconds only, so that the red hand stays in step with the music
export const clock = () =>
  (pinned || still ? now0 + w.t * 1000 : Date.now()) + Math.round(it.offset / 1000) * 1000;
export const local = (ms) => ms - new Date(ms).getTimezoneOffset() * 6e4;
export const jobs = $$('.job');
export const first = () => Math.ceil((clock() + 6e4) / HOUR) * HOUR;
const two = (n) => String(n).padStart(2, '0');
export const hm = (ms) => {
  const d = new Date(ms);
  return two(d.getHours()) + ':' + two(d.getMinutes());
};
export const jobAt = (k) => first() + (k - 1) * HOUR;
export const cron = (ms) => {
  const d = new Date(ms);
  return `${d.getMinutes()} ${d.getHours()} * * *`;
};

/* the lines that tell the time: they are the clock's, not his */
const dues = $$('[data-due]');
const SAY = {
  runs: (k) =>
    `<code>${cron(jobAt(k))}</code> runs at ${hm(jobAt(k))} your time, and whenever you open this door.`,
  late: (k) => `Due at ${hm(jobAt(k))}. It has never once been on time.`,
};
export const tell = () => {
  for (const e of dues) e.innerHTML = SAY[e.dataset.due](+e.closest('.job').dataset.job);
};
// after the bang it knows when that was
export const tellLate = () => {
  for (const e of dues)
    if (e.dataset.due === 'late') {
      const at = jobAt(+e.closest('.job').dataset.job);
      e.textContent = `Due at ${hm(at)}. It went off at ${hm(at - Math.floor(3 + r() * 40) * 6e4)}.`;
    }
};
