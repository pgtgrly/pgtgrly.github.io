/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The row of letters of the app that is first: each one written on a square of powder, on icy blue, with its penguin at the end.
import { guest } from '../words.js';
import { $$, POWDER } from '../page.js';
import { TAU } from '../line/knot.js';
import { stencil, shake } from '../line/pour.js';
import { sound } from '../voice.js';
import { takeUp } from './clean.js';

const letters = (p) => $$('.tiles i', p.el);
const square = (x, cx, cz, r) => {
  x.beginPath();
  x.roundRect(cx - r, cz - r, r * 2, r * 2, r * 0.48);
  x.fill();
};
function tile(p, el, i, wait, heard) {
  const b = p.box(el),
    r = b.w * 0.5,
    ch = el.textContent,
    cs = getComputedStyle(el);
  const draw = (x) => {
    x.fillStyle = i === 1 || i === 4 ? '#ffbe1a' : '#ffffff';
    square(x, b.x, b.z, r);
    // powder is coarse: a letter has to be large and heavy to be read in it
    x.font = `800 100px ${cs.fontFamily}`;
    x.textAlign = 'center';
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = x.measureText(ch),
      k = (r * 1.16) / x.measureText('H').actualBoundingBoxAscent;
    x.fillStyle = x.strokeStyle = '#1b3fb5';
    x.lineJoin = 'round';
    x.lineWidth = 6;
    x.translate(b.x, b.z);
    x.scale(k, k);
    x.strokeText(ch, 0, (up - down) / 2);
    x.fillText(ch, 0, (up - down) / 2);
  };
  p.start(
    shake(stencil({ x: b.x, z: b.z, w: r * 2.3, h: r * 2.3 }, draw, 1), {
      kind: 'board',
      wait,
      time: 0.9,
      loose: 0.12,
      much: 9,
      seed: i + 2,
      end: () => heard && sound.play('letter', { pitch: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12) }),
    }),
  );
}
// the penguin only comes with a game that has one
function penguin(p, x, z, r, wait) {
  const parts = [
    ['#ff9d1c', -0.2, 0.76, 0.2, 0.1],
    ['#ff9d1c', 0.2, 0.76, 0.2, 0.1],
    ['#1d5fd8', -0.56, 0.06, 0.15, 0.4, 0.5 + Math.PI * 0.72],
    ['#1d5fd8', 0.56, 0.16, 0.15, 0.4, -0.5],
    ['#2f86f2', 0, 0.02, 0.56, 0.76],
    ['#ffffff', 0, 0.22, 0.4, 0.5],
    ['#ffffff', -0.19, -0.28, 0.22, 0.25],
    ['#ffffff', 0.19, -0.28, 0.22, 0.25],
    ['#101a3c', -0.15, -0.26, 0.09, 0.12],
    ['#101a3c', 0.15, -0.26, 0.09, 0.12],
    ['#ff9d1c', 0, -0.09, 0.15, 0.09],
  ];
  const draw = (c) => {
    for (const [colour, a, b, w, h, turn = 0] of parts) {
      c.fillStyle = colour;
      c.beginPath();
      c.ellipse(x + a * r, z + b * r, w * r, h * r, turn, 0, TAU);
      c.fill();
    }
  };
  p.start(
    shake(stencil({ x, z, w: r * 1.9, h: r * 2.1 }, draw, 1), {
      kind: 'board',
      wait,
      time: 0.9,
      loose: 0.25,
      seed: 13,
    }),
  );
}
// longer: the letters that turn up after the bang are there too. slow: how many seconds the whole row takes
export function board(p, longer, { wait = 0, slow = 1.4 } = {}) {
  const el = letters(p);
  if (!el.length || !el[0].offsetParent) return;
  const show = longer ? el : el.filter((e) => !e.classList.contains('late')),
    row = p.box('.tiles'),
    r = p.box(el[0]).w * 0.5,
    a = p.box(el[0]).x - r * 1.35,
    b = p.box(el.at(-1)).x + r * 1.35;
  const ice = (x) => {
    x.fillStyle = POWDER.sky;
    x.beginPath();
    x.roundRect(a, row.z - r * 1.35, b - a, r * 2.7, r * 0.7);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    for (const q of el) square(x, p.box(q).x, row.z, r * 1.04);
  };
  p.start(
    shake(stencil({ x: (a + b) / 2, z: row.z, w: b - a + r, h: r * 3.6 }, ice, 0.8), {
      kind: 'board',
      wait,
      time: 0.9,
      seed: 4,
    }),
  );
  show.forEach((e, i) => tile(p, e, i, wait + 0.3 + (i * slow) / show.length, longer));
  if (guest === 'fizz') {
    const f = p.box('.tiles b');
    penguin(p, f.x, f.z - r * 0.1, r * 1.45, wait + 0.4);
  }
}
// where the row lies. Ask while the page still shows it
export function boardBox(p) {
  const el = letters(p);
  if (!el.length || !el[0].offsetParent) return null;
  const row = p.box('.tiles'),
    r = p.box(el[0]).w * 0.5,
    end = p.box('.tiles b').x + r * 1.6;
  return [p.box(el[0]).x - r * 1.5, row.z - r * 1.7, end, row.z + r * 1.7];
}
// take the whole row up again, and pour no more of it
export function clearBoard(p, box) {
  p.drop('board');
  if (box) takeUp(box);
}
