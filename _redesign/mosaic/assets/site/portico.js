/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A border in white marble. Four dolphins leap toward the bronze sun.
import { whileVisible } from './visible.js';
import { sin, cos, TAU, paper, oval, brush } from './paintbox.js';
import { stones, shell, pale, madder, deep, night, sand, gold, grout } from './stones.js';
import { pavement } from './borders.js';
import { dolphin, leap } from './dolphins.js';
import { breakers } from './frieze.js';
import { gemstone, lay } from './artisan.js';

const sea = document.querySelector('.coast');
const c = sea?.getContext('2d', { alpha: false });
if (c) colonnade(c);

function sun(c, x, y) {
  c.save();
  c.translate(x, y);
  for (let j = 0; j < 20; j++) {
    c.rotate(TAU / 20);
    brush(c, 'M-8 -31L0 -72L9 -31Z', j % 2 ? gold : pale, madder, 1.8);
  }
  oval(c, 0, 0, 47, 47, gold, 0, night, 4);
  oval(c, 0, 0, 37, 37, madder, 0, shell, 2);
  gemstone(c, 0, 0, 25, gold, madder);
  for (let i = 0; i < 12; i++) gemstone(c, 32 * cos((TAU * i) / 12), 32 * sin((TAU * i) / 12), 3.7, pale);
  c.restore();
}
function base(c, w, h) {
  const p = stones(c, 269);
  c.fillStyle = grout;
  c.fillRect(0, 0, w, h);
  const row = (i) => (u) => [u * w, i * 12 + 4 * sin(u * 9 + i * 0.3)];
  for (let i = 1; i < 16; i++) p.run(row(i), row(i + 1), 19 + (i % 2), i % 5 === 3 ? sand : shell, 0.42);
  c.save();
  c.translate(w, 0);
  c.rotate(TAU / 4);
  pavement(p, w, 24, 6);
  c.translate(h - 24, 0);
  pavement(p, w, 24, 6);
  c.restore();
  c.fillStyle = deep;
  c.fillRect(0, h - 34, w, 10);
  c.fillStyle = madder;
  c.fillRect(0, 24, w, 3);
  c.fillRect(0, h - 25, w, 2);
}
function colonnade(c) {
  const { width: w, height: h } = sea;
  const swimmers = dolphin(0.58),
    crest = breakers(0.41);
  const strip = paper(w / 8, h, (q) => base(q, w / 8, h));
  const marble = paper(w, h, (q) => {
    for (let i = 0; i < 8; i++) q.drawImage(strip, (i * w) / 8, 0);
    for (let j = 0; j < 3; j++) sun(q, w / 2 + ((j - 1) * w) / 4, h / 2 - 7);
  });
  function morning(t) {
    c.drawImage(marble, 0, 0);
    for (let i = 0; i < 4; i++) {
      const facing = i < 2 ? 1 : -1;
      c.save();
      c.translate(((i + 0.5) * w) / 4, h * 0.48 + sin(2 * t + i * 3) * 7);
      c.scale(facing * 0.414, 0.414);
      c.rotate(-0.1 + 0.06 * cos(2 * t + i * 3));
      leap(c, swimmers, t + i * 1.8);
      c.restore();
    }
    for (let j = 0; j < 25; j++) {
      const x = (j * w) / 24;
      lay(c, crest, x + 3 * sin(t + j), h - 55 + 3 * cos(t * 2 + j), 0.029 * sin(j + 2 * t), 0.39);
    }
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0,
    then,
    stop;
  function wake() {
    stop?.();
    morning(t);
    if (reduced.matches) return;
    stop = whileVisible(
      (now) => {
        t += Math.min(99, now - then) * 0.001;
        then = now;
        morning(t);
      },
      {
        target: sea,
        interval: 47,
        resume(now) {
          then = now;
        },
      },
    );
  }
  reduced.addEventListener('change', wake);
  wake();
}
