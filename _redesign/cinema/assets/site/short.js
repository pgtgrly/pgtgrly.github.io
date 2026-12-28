/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand-tinted chase across a moving strip of film. The characters
// stay on the perforations and their painted city scrolls behind them.
import { TAU, sin, cos, random, place, wash, bloom, oval, brush, line } from './paintbox.js';
import { ivory, gleam, brass, star, rod, shine, bulb, cut, stamp, dust, panel } from './prop.js';
import { stunt, lead, closeup } from './stunt.js';
import { usher, walk } from './usher.js';
import { puppy, roll, guest } from './sidekick.js';

const black = '#190d25';

function skyline(c, n) {
  const r = random(n + 3);
  const night = n % 2 ? '#3c1a48' : '#19143c';
  for (let j = 0; j < 20; j++) {
    const x = 64 * j;
    const h = 128 + r() * 181;
    const start = 342 - h;
    c.fillStyle = night;
    c.fillRect(x, start, 64, h + 28);
    if (j % 3) {
      c.fillRect(x + 6, start - 11, 53, 15);
      c.fillRect(x + 18, start - 19, 29, 15);
      c.fillRect(x + 29, start - 67 * r(), 3, 62);
    } else {
      c.fillRect(x + 5, start - 12, 40, 15);
      c.fillRect(x + 44, start - 21, 17, 24);
    }
    c.fillStyle = n % 2 ? '#d74a2c' : '#f9a32d';
    for (let i = 0; i < 6; i++)
      for (let row = 0; row < h / 16; row++) {
        if (r() > 0.57) c.fillRect(x + 5 + i * 10, start + 6 + row * 16, 6, 11);
      }
    c.fillStyle = '#d25e5926';
    c.fillRect(x, start, 3, h + 28);
    if (j % 4 === 0) bulb(c, x + 31, start - 63, 2.8);
  }
}

function sky(c) {
  c.fillStyle = wash(c, 0, -331, 0, 245, '#131734', '#4a2889', '#d35068', '#ffc372', '#e88333');
  c.fillRect(-506, -353, 1012, 704);
  const r = random(37);
  for (let i = 0; i < 68; i++) {
    const x = -498 + r() * 996,
      y = -333 + r() * 480;
    if (i % 5) oval(c, x, y, 1 + r() * 2, 1 + r() * 2, ivory);
    else shine(c, x, y, 10 + r() * 8);
  }
  oval(c, 0, -72, 436, 439, bloom(c, 0, -72, 436, '#fff9a075', '#ffe48745', '#862f3800'));
  dust(c, 342, -511, -334, 1024, 607, 2423);
}

function parade(c) {
  // A travelling advertising sun on a jig, large enough to hold a
  // new prop even if it has no obvious top or bottom.
  for (let j = 0; j < 24; j++) {
    c.save();
    c.rotate((j * TAU) / 24);
    brush(c, 'M-33 -150L0 -247L29 -150Z', j % 2 ? '#ffc745' : '#ffd983', black, 6);
    line(c, 'M0 -228L0 -192', gleam, 5);
    c.restore();
  }
  oval(c, 0, 0, 196, 196, '#d52a34', 0, black, 9);
  oval(c, 0, 0, 173, 173, bloom(c, -23, -76, 225, '#fff4bf', '#ffda69', '#f68739'), 0, black, 5);
  for (let i = 0; i < 30; i++) {
    const a = (i * TAU) / 30;
    bulb(c, 184 * cos(a), 184 * sin(a), 5.7);
  }
}
function run(c, t) {
  const travel = (t * 134) % 69;
  c.fillStyle = '#100f21';
  c.fillRect(-503, 207, 1006, 144);
  panel(c, -535, 205, 1090, 21, 4, '#a72c54', black, 6);
  rod(c, -507, 211, 509, 211, brass, 4);
  rod(c, -505, 299, 504, 299, '#6a435b', 4);
  for (let i = 0; i < 17; i++) {
    const x = -546 + 69 * i + travel;
    panel(c, x, 241, 43, 31, 4, '#f48828');
    panel(c, x + 1, 248, 41, 24, 4, '#ffde66');
    star(c, x + 21, 323, 12, 5, brass, black, 2.1);
  }
}
export function cartoon(rate) {
  return {
    sky: cut(-507, -350, 1014, 700, rate, sky),
    city: [0, 1].map((i) => cut(0, -100, 1280, 456, Math.min(rate, 0.65), (c) => skyline(c, i))),
    sun: cut(-258, -258, 516, 516, rate, parade),
    crew: usher(rate),
    dog: puppy(rate),
    lead: stunt(rate),
  };
}
export function chase(c, b, t, d, app, still) {
  stamp(c, b.sky);
  for (let i = 0; i < 2; i++) {
    const x = -502 - (((i ? 17 : 30) * t) % 1280);
    const y = i ? -62 : -12;
    stamp(c, b.city[i], x, y);
    stamp(c, b.city[i], x + 1280, y);
  }
  run(c, t);
  for (const side of [-1, 1]) {
    rod(c, side * 61, 46, side * 138, 211, black, 32);
    rod(c, side * 61, 46, side * 138, 211, '#a32334', 20);
  }
  stamp(c, b.sun, 0, -76, 0.065 * t + d.flash * d.dir * 0.86);
  lead(c, b.lead, t, d, app);
  // Cel timing is deliberately on twos, the usual twelve poses a second.
  const time = still ? t : Math.floor(t * 12) / 12;
  const stride = sin(time * 3.3);
  place(c, -299 + 9 * stride, 43, 0.03 * stride, 0.773, () => {
    walk(c, b.crew, time, d.bot, 0.35 + 0.3 * stride + 0.3 * d.bot, still);
  });
  place(c, 300 + 12 * stride, 69, -0.015 * stride, 0.837, () => roll(c, b.dog, time, d.dog, still));
  if (app?.guest === 'fizz') {
    place(c, 96, 77 - d.flash * 92, 0.086 * sin(t * 3.2), 0.79, () => guest(c, t, d.flash));
  }
  closeup(c, b.lead, t, d);
}
