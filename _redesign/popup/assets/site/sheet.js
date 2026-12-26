/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet in the typewriter: what has been typed, and the carriage that moves with it.
import { drawn } from './kit/geo.js';
import { ink, write } from './kit/strokes.js';
import { put, sp, spring } from './pop.js';
import { both, rect } from './paper.js';

const WIDE = 900,
  HIGH = 760,
  LONG = 15; // letters to a line

export function sheet(p) {
  const lines = [''],
    carriage = sp(),
    rise = sp(1),
    blank = (x) => {
      x.fillStyle = '#fffdf4';
      x.fillRect(0, 0, WIDE, HIGH);
    },
    face = drawn(WIDE, HIGH, blank);
  const paint = () =>
    face.repaint((x) => {
      blank(x);
      x.strokeStyle = '#b9d7ea';
      x.lineWidth = 2;
      for (let y = 116; y < HIGH; y += 92) {
        x.beginPath();
        x.moveTo(30, y);
        x.lineTo(WIDE - 30, y);
        x.stroke();
      }
      x.strokeStyle = '#20222b';
      const last = lines.slice(-6);
      last.forEach((l, i) => {
        if (!l.trim()) return;
        const h = 56;
        let X = 46;
        for (const c of l) {
          if (c !== ' ') {
            const g = write(c, { height: 1 });
            g.box.w = Math.max(g.box.w, 0.7);
            const j = (((X * 7 + i * 13) % 5) - 2) * 0.8;
            ink(x, g, X + 27, 78 + i * 92 + j, 46, h, 8.5);
          }
          X += 54;
        }
      });
    });
  const paper = p.w.printed(face),
    sg = both([[rect(-3.4, 0, 6.8, 5.75), '#ffffff', { t: 0.03 }]]);
  sg.forEach((g) => {
    const P = g.attributes.position,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 6.8 + 0.5, P.getY(i) / 5.75);
  });
  const S = p.v(-4.75, 80, [[rect(-5.6, 0, 11.2, 3.6), '#2d7f73']]);
  sg.forEach((g, i) =>
    p.on(
      S,
      g,
      i ? 1 : -1,
      (dt) => {
        if (i) {
          spring(rise, 1, dt, 60, 9);
          spring(carriage, -(lines.at(-1).length - 7) * 0.09, dt, 220, 18);
        }
        return put(0, 2.35 + Math.min(1.5, lines.length * 0.28) - 0, 0.14);
      },
      paper,
    ),
  );
  paint();
  // one more letter; a word that no longer fits goes on to the next line
  const type = (ch) => {
    if (ch === 'BACKSPACE') lines[lines.length - 1] = lines.at(-1).slice(0, -1);
    else if (ch === 'ENTER') lines.push('');
    else {
      const l = lines.at(-1),
        c = l.lastIndexOf(' ');
      if (l.length >= LONG) {
        if (c > 5 && ch !== ' ') {
          lines[lines.length - 1] = l.slice(0, c);
          lines.push(l.slice(c + 1));
        } else lines.push('');
      }
      if (ch === ' ' && !lines.at(-1)) return;
      lines[lines.length - 1] += ch;
      if (lines.length > 40) lines.shift();
    }
    paint();
  };
  return { type };
}
