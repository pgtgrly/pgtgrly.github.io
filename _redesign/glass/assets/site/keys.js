/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Native controls for the things in the picture, reached with Tab.
import { w } from './world.js';
import { $, known, say } from './page.js';
import { use } from './hands.js';

export function keys() {
  const row = document.createElement('div');
  row.className = 'detail';
  let i = 0;
  const add = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.type = 'button';
    b.onclick = fn;
    row.append(b);
  };
  const panes = w.car.panes.filter(
    (p) => p && !p.gone && !['edge', 'slab', 'studio'].includes(p.g) && p.area > 0.005,
  );
  if (panes.length) {
    const call = () => {
      const p = panes[i];
      w.glassy.uHot.value = p.id;
      say(
        p.g === 'orb'
          ? p.x < 0
            ? 'Sun'
            : 'Moon'
          : p.c + ' glass' + (w.loose.isOut(p) ? ', lifted out' : ''),
      );
      if (w.still) w.draw();
    };
    for (const [label, step] of [
      ['Previous piece', -1],
      ['Next piece', 1],
    ])
      add(label, () => {
        i = (i + step + panes.length) % panes.length;
        call();
      });
    add('Use this piece', () => {
      use(panes[i]);
      call();
    });
    row.addEventListener('focusin', call);
    row.addEventListener('focusout', () => {
      w.glassy.uHot.value = -1;
      if (w.still) w.draw();
    });
  }
  w.hall.flames.forEach((_, n) =>
    add('Candle ' + (n + 1), () => {
      w.hall.own[n] = w.hall.lit[n] < 0.5;
      w.sound.play('wick');
      w.settle();
      known();
    }),
  );
  $('.bench').append(row);
}
