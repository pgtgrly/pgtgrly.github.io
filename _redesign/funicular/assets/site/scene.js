/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A window in a climbing railway car. Each new station can be printed when it comes into view.
import { coach } from './coach.js';
import { journey } from './journey.js';
import { platform } from './platform.js';
import { place, min } from './paintbox.js';
import { mail } from './mail.js';
import { summit } from './summit.js';
import { sky } from './sky.js';
import { tram } from './tram.js';
import { letters } from './letters.js';

await document.fonts.load('900 196px "Big Shoulders"').catch(() => {});
const words = letters(),
  train = tram();
await new Promise(requestAnimationFrame);
const land = await sky(),
  crew = coach();
let next, mailbag, dome;
// Horizontal space belongs to the print on a desktop. On a phone the
// illustrations travel with their tickets, including the long lists.
function plate(s, i, make) {
  const f = s.frame(i);
  const k = min(f.w / 808, f.h / 666);
  const y = s.narrow ? f.top + f.y - s.scroll : s.H * (0.5 + (i - s.u) * 0.93);
  if (s.narrow ? y + 450 * k < 0 || y - 388 * k > s.H : !s.at(i)) return;
  s.c.save();
  if (!s.narrow) s.c.globalAlpha = s.at(i);
  place(s.c, f.x, y, 0, k, () => make().draw(s));
  s.c.restore();
}
const route = journey({
  topInset: 56,
  change: crew.change,
  pixels: 2580000,
  draw(s) {
    land.print(s);
    train.draw(s);
    words.draw(s);
    plate(s, 1, () => (next ??= platform()));
    plate(s, 2, () => crew);
    plate(s, 3, () => (mailbag ??= mail()));
    plate(s, 4, () => (dome ??= summit()));
  },
  tap(s, x, y, at) {
    if (at === 4) return (dome ??= summit()).call(s);
    if (at === 3) return (mailbag ??= mail()).launch(s);
    if (at === 2) return crew.blow(s);
    if (at === 1) return (next ??= platform()).ring(s);
    document.dispatchEvent(new CustomEvent('noise', { detail: 'birds' }));
    train.ring(s);
    words.swing(s);
    land.rise(s);
  },
});
document.querySelector('[data-whistle]')?.addEventListener('click', () => route?.act(crew.blow));
