/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Above the dispatch log a line runs out across the city. One
// pressure dial serves both the outgoing and the incoming tracks.
import { whileVisible } from './visible.js';
import { paper, wash, bloom, random, sin, cos, TAU } from './paintbox.js';
import { Duct } from './duct.js';
import { carriers, slide, tube, shine } from './glass.js';
import { rail, reed, gauge, needle, bolt, lamp } from './metal.js';

const face = 92;
const ticket = document.querySelector('.transfer');
const c = ticket?.getContext('2d', { alpha: false });
if (c) dispatch(c);

function skyline(c, w, h) {
  const r = random(472);
  c.fillStyle = wash(c, 0, 0, 0, h, '#347b84', '#acd4b0', '#ffdc86', '#ef924c');
  c.fillRect(0, 0, w, h);
  c.fillStyle = bloom(c, w * 0.5, h, 490, '#fff5ca', '#fff59a92', '#ffcd9300');
  c.fillRect(0, 0, w, h);
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < w;) {
      const wide = 24 + r() * 47,
        y = 78 + r() * 96 + row * 18;
      c.fillStyle = row ? '#273b4b' : '#5a4652ac';
      c.fillRect(x, y, wide, h - y);
      c.fillRect(x + wide * 0.17, y - 13, wide * 0.68, 14);
      c.fillRect(x + wide * 0.35, y - 26, wide * 0.31, 14);
      if (r() > 0.64) c.fillRect(x + wide * 0.44, y - 71, 3, 47);
      c.fillStyle = '#fce38a9e';
      for (let j = y + 8; j < h; j += 11)
        for (let q = 6; q < wide - 4; q += 9) if (r() < 0.46) c.fillRect(x + q, j, 3.6, 5.3);
      x += wide + 1;
    }
  }
}
function dials(c, w, h) {
  for (let i = 0; i < 10; i++) {
    const x = (w * (i + 0.5)) / 10;
    reed(c, x - 3, -5, 6, h + 10);
  }
  rail(c, 0, 0, w, 12, true);
  rail(c, 0, h - 15, w, 15, true);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(w / 2, 0);
    c.scale(side, 1);
    for (let i = 0; i < 5; i++) {
      const x = 124 - 11 * i;
      reed(c, x, -8, 12, h + 16);
      bolt(c, x + 6, 19, 2.5);
      bolt(c, x + 6, h - 25, 2.5);
    }
    rail(c, 31, 32, 58, 17);
    rail(c, 37, h - 51, 63, 18);
    lamp(c, 106, h / 2, 10, false);
    c.restore();
  }
  gauge(c, w / 2, h / 2, face);
}

function dispatch(c) {
  const { width: w, height: h } = ticket;
  const pipe = new Duct(
    [
      [-63, h * 0.5],
      [w + 63, h * 0.5],
    ],
    109,
  );
  const city = paper(w, h, (q) => {
    skyline(q, w, h);
    tube(q, pipe);
  });
  const glass = paper(w, h, (q) => {
    shine(q, pipe, [0.08, 0.234, 0.366, 0.634, 0.766, 0.92]);
    dials(q, w, h);
  });
  const cargo = carriers(1);
  const count = 4,
    pitch = (w + 230) / count;
  function deliver(t) {
    const speed = pitch * t;
    c.drawImage(city, 0, 0);
    for (let i = 0; i < count; i++) {
      const distance = ((speed + pitch * (i + 0.8)) % (pitch * count)) - 52;
      slide(c, pipe, distance, cargo[i % 2], false, true);
    }
    c.drawImage(glass, 0, 0);
    const a = (t + 0.8) * TAU;
    needle(c, w / 2, h / 2, face, 0.65 * sin(a) + 0.18 * cos(2 * a));
    if (sin(a) > 0) lamp(c, w / 2 + 106, h * 0.5, 10, true);
    else lamp(c, w / 2 - 106, h * 0.5, 10, true);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stop,
    then,
    t = 0;
  function weather() {
    stop?.();
    deliver(0);
    if (reduced.matches) return;
    stop = whileVisible(
      (now) => {
        t = (t + Math.min(112, now - then) / 1910) % count;
        then = now;
        deliver(t);
      },
      {
        interval: 44,
        target: ticket,
        resume(now) {
          then = now;
        },
      },
    );
  }
  reduced.addEventListener('change', weather);
  weather();
}
