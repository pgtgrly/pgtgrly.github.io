/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pages of the blog: a painted strip of sky at the top, and beside the text one small cloud that makes up its mind while somebody reads.
import { paint, buds, HOURS } from './paint.js';
import { Easel, rgb } from './easel.js';
import { NUMBERS } from './vapour.js';
import { LIKENESSES, heap } from './shapes.js';

const STOPS = ['name', 'job', 'talks', 'writing', 'studio', 'apps', 'end'];
const SIZE = [220, 170]; // pixels: the small cloud
const ONE = 82; // pixels to one of its units
const ROOM = 250; // pixels beside the text that it needs

const mast = document.querySelector('.mast');
const sheet = document.querySelector('.sheet');
const lost = document.body.classList.contains('lost');
const hour = lost ? 'end' : 'writing';
const SHARP = 1.6; // pixels painted for one of the small cloud's

const sky = Object.assign(document.createElement('canvas'), { className: 'strip', ariaHidden: 'true' });
mast?.prepend(sky);
const strip = () => mast && paint(sky, STOPS, hour, { place: 'writing' });

/* ---- the small cloud ---- */

const title = document.querySelector('h1')?.textContent ?? '';
const which = [...title].reduce((n, c) => n + c.charCodeAt(0), 0) % LIKENESSES.length;
const small = Object.assign(document.createElement('canvas'), { className: 'mind', ariaHidden: 'true' });
const [bright, body, dark] = HOURS[hour].cloud.map(rgb);
const byLeft = (a, b) => a[0] - b[0];
const to = [...LIKENESSES[which]].sort(byLeft);
const from = heap(to.length, 4).sort(byLeft);

/** k: how far it is with its thoughts, 0 to 1. */
function think(k) {
  const s = k * k * (3 - 2 * k);
  const list = new Float32Array(to.length * NUMBERS);
  from.forEach((a, i) => {
    const away = 0.64 * s * (1 - s); // on the way everything drifts a little
    const [x, y, r] = a.map(
      (v, j) => v + (to[i][j] - v) * s + (j < 2 ? away * Math.sin(i * 2.4 + j * 2 + k * 5) : 0),
    );
    list.set([x, y, r, 0, 1, 0, 0, 1], i * NUMBERS);
  });
  const [w, h] = SIZE.map((v) => Math.round(v * SHARP));
  const easel = new Easel(w, h);
  easel.fill(() => body, 0);
  const one = ONE * SHARP;
  buds({ list, count: to.length }, (x, y, z, r) =>
    easel.puff(w / 2 + x * one, h / 2 - y * one, r * one, z * one * 0.5),
  );
  easel.shade({ bright, body, dark, mist: body }, { size: one * 0.2 });
  [small.width, small.height] = [w, h];
  small.getContext('2d').putImageData(easel.image, 0, 0);
}
function read() {
  const b = sheet.getBoundingClientRect();
  think(Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))));
}
function beside() {
  strip();
  const text = sheet?.querySelector('.prose');
  const free = text ? innerWidth - text.getBoundingClientRect().right : 0;
  if (free < ROOM) return small.remove();
  sheet.append(small);
  read();
}

let asked = false;
addEventListener(
  'scroll',
  () => {
    if (asked || !small.isConnected) return;
    asked = true;
    requestAnimationFrame(() => {
      asked = false;
      read();
    });
  },
  { passive: true },
);
addEventListener('resize', beside);
beside();
