/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: letters of deep red earth, whole, with one clear edge. In each of them somebody held a hand in the way. A horse runs
// beside it.
import { Sheet, curve, rng } from '../hand/sheet.js';
import { row } from '../hand/letters.js';
import { bare, someHand } from '../people/hands.js';
import { pack, picture } from '../stone/paint.js';
import { beast } from '../beasts/herd.js';
import site from '../words.js';

const THICK = 0.225; // how thick a line is, for letters one high
// where the middle of each line of a letter runs, on the wall
const lines = (l, x, y, tall) =>
  l.s.map((pts) =>
    curve(
      pts.map(([a, b]) => [x + (l.x + a) * tall, y + (THICK / 2 + b * (1 - THICK)) * tall]),
      pts.length > 2 ? 10 : 24,
    ),
  );
function letter(red, l, x, y, tall, r) {
  const { x: c, k } = red;
  const all = lines(l, x, y, tall).map((pts) =>
    pts.map(([a, b]) => [
      a + Math.sin(b * 11 + x * 7) * 0.011 * tall,
      b + Math.sin(a * 9 + 1) * 0.012 * tall,
    ]),
  );
  // rubbed in with the whole hand, three times over, never quite in the same place
  c.save();
  c.strokeStyle = c.fillStyle = '#fff';
  for (const [much, wide, soft] of [
    [0.5, 1.05, 0.02],
    [0.8, 0.98, 0.009],
    [0.9, 0.94, 0.006],
  ]) {
    if ('filter' in c) c.filter = `blur(${(soft * tall * k).toFixed(2)}px)`;
    else {
      c.shadowColor = '#fff';
      c.shadowBlur = soft * tall * k;
    }
    c.globalAlpha = much;
    c.beginPath();
    for (const pts of all) {
      const [dx, dy] = [(r() - 0.5) * 0.012 * tall, (r() - 0.5) * 0.012 * tall];
      pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](...red.px(a + dx, b + dy)));
    }
    c.lineWidth = THICK * wide * tall * k;
    c.stroke();
    // pressed harder at the start of a line than at its end
    for (const pts of all) red.dot(pts[0][0], pts[0][1], THICK * tall * 0.535 * wide, much);
    c.globalAlpha = 1;
  }
  c.restore();
  c.fillStyle = '#fff';
  for (const pts of all)
    for (let i = 0; i < 70; i++) {
      const [p, a] = [pts[Math.floor(r() * pts.length)], r() * 6.28];
      const d = THICK * tall * (0.47 + r() * r() * 0.32);
      red.dot(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, 0.0008 + r() * 0.0012, 0.25 + r() * 0.45);
    }
  c.globalAlpha = 1;
  return all;
}
export function name({ u, at, tall, fine }) {
  const { pic } = at;
  const words = site.name.split(/\s+/).map((w) => row(w, 0.33));
  // a line is as thick as it is on both sides of its middle, so a word is wider than its letters by one line
  const wide = (w) => w.w + THICK;
  const widest = Math.max(...words.map(wide));
  // as large as the longest word allows
  const high = Math.min(pic.w / widest, (pic.h * (tall ? 0.42 : 0.9)) / words.length);
  const line = high * 1.12;
  const left = pic.x - (widest * high) / 2;
  const top = pic.y + pic.h;
  const edge = tall ? 0.12 : 0.2;
  const box = [
    left - edge,
    top - line * words.length - edge * 0.6,
    widest * high + edge * 2,
    line * words.length + edge * 1.3,
  ];
  const mesh = picture(u, null, box, 0);
  mesh.visible = false;
  mesh.own.from.value.set(left, top, 9);
  mesh.own.much.value = 1.25;
  const last = wide(words.at(-1)) * high;
  const rest = widest * high - last;
  const under = top - line * words.length;
  const horse = beast(u, 'horse', {
    ...(tall
      ? { at: [pic.x, pic.y + 0.02], size: Math.min(0.62, (under - pic.y) / 1.36) }
      : { at: [left + last + rest * 0.5 + 0.03, pic.y - 0.09], size: Math.min(0.62, rest / 1.86) }),
    order: 2,
    fine,
  });
  const beasts = [horse];
  // on a phone there is wall left under the words, and somebody painted there too
  if (tall && at.words.y - at.words.h > at.y - at.view[1] / 2 + 0.75) {
    const y = at.y - at.view[1] / 2 + 0.1;
    beasts.push(
      beast(u, 'ibex', { at: [pic.x + 0.3, y + 0.05], size: 0.36, order: 3, fine, earth: 0.5, late: 0.4 }),
      beast(u, 'cat', { at: [pic.x - 0.33, y], size: 0.4, order: 3, fine, late: 0.1 }),
    );
  }
  return {
    meshes: [mesh, ...beasts],
    beasts,
    bulges: beasts.flatMap((b) => b.bulges),
    paint: [
      () => {
        const r = rng(1997);
        const W = Math.round(Math.min(2048, (box[2] / (tall ? 0.0012 : 0.0016)) * fine));
        const red = new Sheet(W, box, 70);
        const done = words.flatMap((w, i) =>
          w.all.map((l) => ({ l, y: top - line * (i + 1) + (line - high) * 0.6 })),
        );
        for (const { l, y } of done) {
          const x = left + (THICK / 2) * high;
          const [first] = letter(red, l, x, y, high, r);
          // one hand was held in the way while the letter was made
          const p = first[Math.floor(first.length * (0.3 + r() * 0.4))];
          bare(
            red,
            someHand(r, { x: p[0], y: p[1], size: THICK * high * 0.6, turn: (r() - 0.5) * 0.6, arm: 0 }),
          );
        }
        red.wear(10, high * 0.3, tall ? 0.08 : 0.14);
        mesh.own.map.value = pack([red]);
        mesh.visible = true;
      },
      ...beasts.map((b) => () => b.paint()),
    ],
  };
}
