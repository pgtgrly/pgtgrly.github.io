/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four enamelled horses under a valance of lamps in the reading tent.
import { whileVisible } from './visible.js';
import { paper, brush, line, wash, bloom, oval, sin, cos, random, TAU } from './paintbox.js';
import { bar, stake, brass, gold, bulb, jewel, plume, flare } from './gilt.js';
import { horse, HORSE } from './horse.js';

const banner = document.querySelector('.gallop');
const c = banner?.getContext('2d', { alpha: false });
if (c) programme(c);

function backdrop(c, w, h) {
  c.fillStyle = wash(c, 0, 0, 0, h, '#160e3b', '#48235e', '#bc405e', '#ffb556', '#4a1c48');
  c.fillRect(0, 0, w, h);
  const r = random(25);
  for (let i = 0; i < 380; i++) {
    const x = w * r(),
      y = h * r() * 0.71;
    if (i % 14) oval(c, x, y, r() + 0.6, 1, '#ffe6ac88');
    else flare(c, x, y, r() * 5 + 4);
  }
  const ink = '#29123d';
  for (let i = 0; i < 24; i++) {
    const x = i * 71;
    const k = 0.37 + r() * 0.8;
    c.save();
    c.translate(x, 222);
    c.scale(k, k);
    brush(c, 'M-67 0V-39L-74 -48Q-13 -59 0 -104Q15 -54 74 -48L64 -39V0Z', ink);
    brush(
      c,
      'M0 -104Q-9 -62 -42 -45L-20 -43Q-8 -72 0 -104M0 -104Q5 -71 21 -43L42 -45Q12 -65 0 -104',
      '#92324d',
    );
    line(c, 'M0 -104V-126', ink, 2);
    brush(c, 'M0 -126Q13 -136 32 -122Q18 -127 0 -114Z', ink);
    for (let j = -6; j <= 6; j++) bulb(c, j * 10, -36 - j * j * 0.17, 1.42, 0.87);
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    const x = ((i + 0.5) * w) / 4;
    c.save();
    c.translate(x, 0);
    line(c, 'M-210 0Q-125 97 0 24Q125 97 210 0', ink, 3);
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16,
        k = 1 - t;
      const a = 210 * k * k + 250 * t * k,
        y = 194 * k * t + 24 * t * t;
      bulb(c, a, y + 5, 3.2);
      bulb(c, -a, y + 5, 3.2);
    }
    stake(c, 0, -11, 11, h + 21);
    c.restore();
  }
  for (const y of [-9, h - 18]) bar(c, 0, y, w, 26, gold(c, y, 26), '#5b213c', 3, 0);
  for (let x = 0; x <= w; x += 27) bulb(c, x, h - 10, 3.1);
}

function badge(c) {
  oval(c, 0, 0, 49, 49, bloom(c, 0, 0, 49, '#fff2cb', '#ffcb46', '#e83b40'), 0, '#261238', 5);
  oval(c, 0, 0, 39, 39, '#342451', 0, brass, 3);
  for (let i = 0; i < 12; i++) {
    c.rotate(TAU / 12);
    brush(c, 'M-4 -15L0 -36L4 -15Z', brass, '#701c35', 1.2);
  }
  jewel(c, 0, 0, 19, '#f63749');
}
function trim(c) {
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(i * 420, 117);
    for (let j = 0; j < 4; j++) {
      c.rotate(TAU / 4);
      plume(c, 16, -19, 0.87, 0.26);
    }
    badge(c);
    c.restore();
  }
}

function programme(c) {
  const { width: w, height: h } = banner;
  const sky = paper(w, h, (q) => {
    backdrop(q, w, h);
    trim(q);
  });
  const team = [1, 0, 2, 3].map((i) => horse(i, 0.73));
  function pose(t) {
    c.drawImage(sky, 0, 0);
    for (let i = 0; i < team.length; i++) {
      const a = i * 2.5 + t * 2.28,
        x = ((i + 0.5) * w) / 4;
      c.save();
      c.translate(x, 121 + sin(a) * 13);
      c.rotate(0.05 * cos(a));
      c.scale(0.66, 0.66);
      c.drawImage(team[i], -HORSE.cx, -HORSE.cy, HORSE.w, HORSE.h);
      jewel(c, 0, 0, 7.2, '#6ef8d8');
      c.restore();
      flare(c, i * 420 + 24, 91, 6 + 5 * sin(a));
    }
  }
  pose(0);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let stop,
    then,
    time = 0;
  function play() {
    stop?.();
    if (calm.matches) {
      pose(0);
      return;
    }
    stop = whileVisible(
      (now) => {
        time += Math.min(0.09, (now - then) * 0.001);
        then = now;
        pose(time);
      },
      {
        target: banner,
        interval: 46,
        resume(now) {
          then = now;
        },
      },
    );
  }
  calm.addEventListener('change', play);
  play();
}
