/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Through the editor's light box. Eight hand-painted exposures on a
// single length of negative, advancing one frame at a time.
import { whileVisible } from './visible.js';
import { paper, wash, brush } from './paintbox.js';
import { rod, brass, ivory, star } from './prop.js';
import { print } from './rushes.js';

const film = document.querySelector('.screening');
const c = film?.getContext('2d', { alpha: false });
if (c) pass(c);

function edge(c, w, h) {
  c.fillStyle = wash(c, 0, 0, w, 0, '#110710fa', '#17071985', '#24091310', '#17071985', '#110710fa');
  c.fillRect(0, 0, w, h);
  for (const q of [-1, 1]) {
    c.save();
    c.translate(w / 2, h / 2);
    c.scale(q, q);
    rod(c, 140, -88, 140, 88, '#391822', 16);
    rod(c, 140, -88, 140, 88, '#f8a333', 4);
    for (const x of [-1, 1]) {
      c.save();
      c.scale(x, 1);
      rod(c, 0, -91, 140, -91, ivory, 4);
      brush(c, 'M135 -90L174 -90L174 -65L146 -65Z', brass, '#2b1220', 3);
      star(c, 162, -77, 9, 5, '#6c1830', '#ffef9e', 1.2);
      c.restore();
    }
    c.restore();
  }
}
function pass(c) {
  const { width: w, height: h } = film;
  const ribbon = print(1);
  const box = paper(w, h, (q) => edge(q, w, h));
  const step = ribbon.width / 8;
  let frame = 0,
    stop;
  function expose() {
    const x = (w - step) / 2 - frame * step;
    c.drawImage(ribbon, x - ribbon.width, 0);
    c.drawImage(ribbon, x, 0);
    c.drawImage(ribbon, x + ribbon.width, 0);
    c.drawImage(box, 0, 0);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function motion() {
    stop?.();
    expose();
    if (reduced.matches) return;
    stop = whileVisible(
      () => {
        frame = (frame + 1) % 8;
        expose();
      },
      { target: film, interval: 172 },
    );
  }
  reduced.addEventListener('change', motion);
  motion();
}
