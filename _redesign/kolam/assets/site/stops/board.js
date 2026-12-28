/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The row of letters of the app that is first: each one written on a square of powder, on icy blue, with its penguin at the end.
import { guest } from '../speller.js';
import { $$, POWDER } from '../page.js';
import { TAU } from '../line/knot.js';
import { stencil, shake, release } from '../line/pour.js';
import { sound } from '../voice.js';
import { takeUp } from './clean.js';

// Measure before the camera moves. Keep the same handful of small stencils
// when the word comes back, and release all of them on the next layout.
const cards = new Map();
let tray;
export function layBoard(p) {
  for (const card of cards.values()) {
    card.keep = false;
    release(card);
  }
  cards.clear();
  tray?.wipe?.dispose();
  tray = null;
  const el = $$('.tiles i', p.el);
  if (!el.length || !el[0].offsetParent) return;
  const boxes = el.map((e) => p.box(e)),
    row = p.box('.tiles'),
    f = p.box('.tiles b'),
    r = boxes[0].w * 0.5;
  tray = {
    el,
    boxes,
    row,
    f,
    r,
    box: [boxes[0].x - r * 1.5, row.z - r * 1.7, f.x + r * 1.6, row.z + r * 1.7],
  };
}
function stamp(key, rect, draw, k) {
  let card = cards.get(key);
  if (!card) {
    card = stencil(rect, draw, k);
    card.keep = true;
    cards.set(key, card);
  }
  return card;
}
const square = (x, cx, cz, r) => {
  x.beginPath();
  x.roundRect(cx - r, cz - r, r * 2, r * 2, r * 0.48);
  x.fill();
};
function tile(p, el, i, wait, heard) {
  const b = tray.boxes[i],
    r = tray.r,
    ch = el.textContent;
  const draw = (x) => {
    x.fillStyle = i === 1 || i === 4 ? '#ffbe1a' : '#ffffff';
    square(x, b.x, b.z, r);
    // powder is coarse: a letter has to be large and heavy to be read in it
    x.font = `800 100px ${getComputedStyle(el).fontFamily}`;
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
    shake(stamp(el, { x: b.x, z: b.z, w: r * 2.3, h: r * 2.3 }, draw, 1), {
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
    shake(stamp('guest', { x, z, w: r * 1.9, h: r * 2.1 }, draw, 1), {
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
  if (!tray) return;
  const { el, boxes, row, f, r } = tray,
    show = longer ? el : el.filter((e) => !e.classList.contains('late')),
    a = boxes[0].x - r * 1.35,
    b = boxes.at(-1).x + r * 1.35;
  const ice = (x) => {
    x.fillStyle = POWDER.sky;
    x.beginPath();
    x.roundRect(a, row.z - r * 1.35, b - a, r * 2.7, r * 0.7);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    for (const q of boxes) square(x, q.x, row.z, r * 1.04);
  };
  p.start(
    shake(stamp('ice', { x: (a + b) / 2, z: row.z, w: b - a + r, h: r * 3.6 }, ice, 0.8), {
      kind: 'board',
      wait,
      time: 0.9,
      seed: 4,
    }),
  );
  show.forEach((e, i) => tile(p, e, i, wait + 0.3 + (i * slow) / show.length, longer));
  if (guest === 'fizz') {
    penguin(p, f.x, f.z - r * 0.1, r * 1.45, wait + 0.4);
  }
}
export const boardBox = () => tray?.box ?? null;
// take the whole row up again, and pour no more of it
export function clearBoard(p, box) {
  p.drop('board');
  if (box && tray) tray.wipe = takeUp(box, tray.wipe);
}
