/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Raised faces on metal sorts. A single tray holds every character needed by the case and composing stick.
import words, { list, spelling } from './words.js';
import { draw as mark } from './marks.js';
import { paper, wash, place, shadow, oval, brush, TAU } from './paintbox.js';
import { low, screw, block, scratch, rod, nickel, black, NIGHT } from './iron.js';
import { setType, sun } from './poster.js';

function sort(c, ch) {
  c.save();
  block(c, 2, 11, 68, 97, 3, '#100d0a');
  block(c, 2, 2, 68, 95, 4, wash(c, 1, 0, 52, 99, ...nickel), NIGHT, 2.8);
  rod(c, 5, 82, 62, 19, black, true);
  block(
    c,
    4,
    3,
    64,
    84,
    4,
    wash(c, 8, 5, 66, 79, '#0f1e1c', '#4e584f', '#454940', '#142021'),
    '#b8a583',
    1.54,
  );
  const w = 'I1'.includes(ch) ? 29 : 'WMA'.includes(ch) ? 54 : 46;
  setType(c, ch, 38, 48, w, 57, '#111413', '#171e14', 13);
  setType(c, ch, 37, 46, w, 57, '#77634b', '#958365', 9);
  setType(
    c,
    ch,
    36,
    43,
    w,
    57,
    wash(c, 15, 10, 33, 72, '#9d9a85', '#fef8d8', '#c8bf9e', '#fdf3cc'),
    '#e9d9a8',
    2.7,
  );
  scratch(c, 7, 8, 56, 70, 32, ch.codePointAt(0));
  c.restore();
}
export function cases() {
  const source =
    words.name.toUpperCase() +
    list.map((a) => spelling(a).after).join('') +
    document.querySelector('.ledger').textContent.toUpperCase();
  const type = [...new Set([...source].filter((ch) => /[A-Z0-9]/.test(ch)))];
  if (!type.length) type.push('•');
  const columns = Math.min(type.length, 8);
  const atlas = paper(columns * 72, Math.ceil(type.length / columns) * 109, (c) => {
    for (const [i, ch] of type.entries())
      place(c, (i % columns) * 72, Math.floor(i / columns) * 109, 0, 1, () => sort(c, ch));
  });
  const piece = (c, ch, x, y, w, h, back = false) => {
    const index = typeof ch === 'number' ? ch % type.length : type.indexOf(ch);
    if (index < 0) return;
    const u = (index % columns) * 72,
      v = Math.floor(index / columns) * 109;
    c.save();
    c.translate(x, y);
    if (back) c.scale(-1, 1);
    c.drawImage(atlas, u, v, 72, 109, -w * 0.5, -h * 0.5, w, h);
    c.restore();
  };
  return { type, piece };
}
const proofing = {
  pop: ['#fd4d26', '#a0220c'],
  attract: ['#0cace5', '#134d88'],
  orbit: ['#c775fa', '#703187'],
  pour: ['#11d5bc', '#036d5e'],
};
// The plate stays in the chase. Only the raised brass and ink change.
function base(c) {
  block(
    c,
    5,
    15,
    326,
    315,
    19,
    wash(c, 2, 3, 258, 200, '#544130', '#221813', '#7c5133', '#352312'),
    NIGHT,
    5,
  );
  block(
    c,
    5,
    4,
    326,
    312,
    17,
    wash(c, 5, 8, 202, 335, '#e5d8af', '#556056', '#99907a', '#444a42', '#f1d9aa'),
    '#281d11',
    3,
  );
  block(
    c,
    16,
    13,
    304,
    293,
    12,
    wash(c, 41, 2, 218, 313, '#695137', '#473526', '#73492e', '#432b1b', '#745535'),
    '#120d0b',
    1.8,
  );
  c.save();
  c.beginPath();
  c.roundRect(17, 14, 302, 291, 12);
  c.clip();
  for (let i = -300; i < 366; i += 4.6) {
    c.beginPath();
    c.moveTo(i, 310);
    c.lineTo(i + 300, 8);
    c.strokeStyle = '#e9b4752d';
    c.lineWidth = 1.33;
    c.stroke();
  }
  c.restore();
  scratch(c, 9, 13, 310, 297, 1518, 65);
  for (const x of [29, 307]) for (const y of [27, 290]) screw(c, x, y, 8.73, (x + y) * 0.27, nickel);
}
const unsigned = list.filter((entry) => !entry.mark);
// A rosette fills the blank plate if a printer has yet to cut a mark.
function rosette(c, colour, app) {
  for (const r of [92, 97, 107]) oval(c, 168, 153, r, r, null, 0, colour, r === 97 ? 1.8 : 4.1);
  const leaves = [0, 4, 7, 11][Math.max(0, unsigned.indexOf(app)) % 4];
  if (!leaves) return sun(c, 168, 153, 81, colour);
  for (let k = 0; k < leaves; k++) {
    place(c, 168, 153, (k * TAU) / leaves, 1, () => {
      brush(c, 'M0 -12C-9 -35 -30 -44 0 -83C30 -44 9 -35 0 -12Z', colour);
      oval(c, 0, -54, 3.9, 13, '#f8dc9c');
    });
  }
  oval(c, 168, 153, 13, 13, colour);
  oval(c, 168, 153, 7, 7, '#f8dc9c');
}
const EDGE = 336,
  SHARP = low ? 1 : 1.25;
// Cast the selected app itself, including any holes. An inking pass changes just the high face.
export function blockFace() {
  const plate = paper(EDGE, EDGE, base, SHARP),
    scratches = paper(EDGE, EDGE, (c) => scratch(c, 21, 23, 289, 278, 2110, 612)),
    slug = paper(EDGE, EDGE, () => {}, SHARP),
    proof = paper(EDGE, EDGE, () => {}, SHARP);
  const c = slug.getContext('2d'),
    ink = proof.getContext('2d');
  let shown;
  function cast(app) {
    if (shown === app) return;
    shown = app;
    // A fresh round slug takes the cabinet's own rosette.
    const shape = app?.mark ? app : null;
    c.clearRect(0, 0, 336, 336);
    c.drawImage(plate, 0, 0, 336, 336);
    c.save();
    shadow(c, 11, 6, 13, '#120f09d9');
    c.fillStyle = '#090d0b';
    mark(c, shape, 168, 163, 287);
    c.restore();
    const bevel = [
      '#0e1110',
      '#263128',
      '#424a3c',
      '#817961',
      '#514935',
      '#b69561',
      '#3b352d',
      '#917a52',
      '#a99573',
      '#f2d79a',
    ];
    for (let j = 0; j < bevel.length; j++) {
      c.fillStyle = bevel[j];
      mark(c, shape, 168, 166 - j * 1.3, 287);
    }
    c.fillStyle = wash(
      c,
      124,
      37,
      191,
      270,
      '#b8aa85',
      '#fcf0c4',
      '#dad2ba',
      '#fff8d8',
      '#f8e4ae',
      '#d4c39d',
    );
    mark(c, shape, 168, 153, 287);
    if (!app?.mark) rosette(c, '#864726', app);
    const [bright, deep] = proofing[app?.motion] ?? ['#c94716', '#773211'];
    ink.clearRect(0, 0, 336, 336);
    ink.fillStyle = wash(ink, 74, 32, 198, 284, bright, deep, bright, deep);
    mark(ink, shape, 168, 153, 287);
    if (app?.mark) {
      // A narrow chamfer of bare metal survives around each raised edge.
      ink.save();
      ink.translate(24.5, 9.5);
      ink.scale(2.87, 2.87);
      ink.globalCompositeOperation = 'destination-out';
      ink.strokeStyle = NIGHT;
      ink.lineWidth = 2.5;
      ink.stroke(new Path2D(app.mark));
      ink.restore();
    } else rosette(ink, '#ffe9af', app);
    ink.save();
    ink.globalCompositeOperation = 'source-atop';
    ink.drawImage(scratches, 0, 0, EDGE, EDGE);
    ink.restore();
  }
  return (c, app, wet) => {
    cast(app);
    c.drawImage(slug, -168, -168, 336, 336);
    if (wet > 0) {
      c.save();
      c.beginPath();
      c.rect(-168, -168, 336, 336 * wet);
      c.clip();
      c.drawImage(proof, -168, -168, 336, 336);
      c.restore();
    }
  };
}
