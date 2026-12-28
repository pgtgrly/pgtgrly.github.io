/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper things: posters for the studio's apps, the card the bomb is cut out of, blank stickers for the links.
import { TAU, mix } from './gl.js';
import { MARK } from './mark.js';
import { GLYPH } from '../kit/strokes.js';
import { game, list, tiles } from '../speller.js';
import { draw } from '../marks.js';
import { x, o, cell, grad, path } from './press.js';

const paper = (w, h, c, e = 5) => {
  const p = [];
  const side = (x0, y0, x1, y1) => {
    for (let i = 0; i < 12; i++)
      p.push([mix(x0, x1, i / 12) + (o() - 0.5) * e, mix(y0, y1, i / 12) + (o() - 0.5) * e]);
  };
  side(8, 8, w - 8, 8);
  side(w - 8, 8, w - 8, h - 8);
  side(w - 8, h - 8, 8, h - 8);
  side(8, h - 8, 8, 8);
  path(p);
  x.fillStyle = c;
  x.fill();
  x.save();
  path(p);
  x.clip();
  return () => {
    x.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const u = o() * w,
        v = o() * w - w / 2;
      x.strokeStyle = `rgba(60,50,40,${0.1 + o() * 0.12})`;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(u, 0);
      x.quadraticCurveTo(u + v * 0.3, h / 2, u + v, h);
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.30)';
      x.beginPath();
      x.moveTo(u + 2.4, 0);
      x.quadraticCurveTo(u + v * 0.3 + 2.4, h / 2, u + v + 2.4, h);
      x.stroke();
    }
    x.restore();
  };
};
const glyph = (c, cx, cy, s, lw, col) => {
  const g = GLYPH[c];
  x.strokeStyle = col;
  x.lineWidth = lw;
  x.lineCap = x.lineJoin = 'round';
  for (const l of g[1]) {
    x.beginPath();
    l.forEach((p, i) => {
      const X = cx + (p[0] - g[0] / 2) * s,
        Y = cy + (0.5 - p[1]) * s;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    });
    x.stroke();
  }
};
// a letter
const tile = (c, gold) => (w, h) => {
  const end = paper(w, h, '#f3ead4');
  x.fillStyle = '#fbf4e2';
  x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(36,130,190,.38)';
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 24; j++) {
      x.beginPath();
      x.arc(i * 11 + (j % 2) * 5.5, j * 9.5, 1 + 2.6 * (j / 24), 0, TAU);
      x.fill();
    }
  const e = 26;
  x.fillStyle = gold ? '#b97806' : '#9fb4c6';
  x.beginPath();
  x.roundRect(e, e + 8, w - e * 2, h - e * 2, 34);
  x.fill();
  x.fillStyle = gold
    ? grad(0, e, 0, h - e, [
        [0, '#ffd95a'],
        [1, '#f5ab12'],
      ])
    : grad(0, e, 0, h - e, [
        [0, '#ffffff'],
        [1, '#e6eef4'],
      ]);
  x.beginPath();
  x.roundRect(e, e, w - e * 2, h - e * 2 - 4, 34);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.beginPath();
  x.roundRect(e + 16, e + 10, w - e * 2 - 50, 10, 5);
  x.fill();
  glyph(c, w / 2, h / 2 + 2, h * 0.4, h * 0.125, '#132a5e');
  end();
};
// an app's own mark, printed off its register in two colours: the same poster in as many colours as there are of it
const RUNS = [
  ['#ffd21f', '#e62a1c', '#17161c'],
  ['#16b8b0', '#fff3d8', '#132a5e'],
  ['#ff2f86', '#ffd21f', '#17161c'],
  ['#1a49c8', '#ff7a1e', '#fff3d8'],
];
const poster =
  (app, [ground, under, ink]) =>
  (w, h) => {
    const end = paper(w, h, ground);
    x.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 26; j++) {
        x.beginPath();
        x.arc(i * 10 + (j % 2) * 5, j * 9, 0.6 + 2.8 * (1 - j / 26), 0, TAU);
        x.fill();
      }
    x.fillStyle = under;
    draw(x, app, w / 2 + 9, h / 2 + 8, w * 0.78);
    x.fillStyle = ink;
    draw(x, app, w / 2, h / 2, w * 0.78);
    end();
  };
const posters = list.filter((app) => app !== game);
export const HOW_MANY = Math.min(4, Math.floor(16 / Math.max(1, posters.length))); // of each poster
export function papers() {
  tiles.forEach(({ letter, i, late }) => cell('t' + i, i * 256, 410, 252, 252, tile(letter, !late)));
  posters.slice(0, 16).forEach((app, i) => {
    for (let j = 0; j < HOW_MANY; j++) {
      const k = i * HOW_MANY + j;
      cell(
        `${app.slug} ${j}`,
        (k % 8) * 240,
        1572 + Math.floor(k / 8) * 238,
        234,
        234,
        poster(app, RUNS[(j + i) % 4]),
      );
    }
  });
  // the card with the bomb cut out of it: what you see through the hole is the wall
  cell('card', 0, 710, 640, 640, (w, h) => {
    const s = 9.2,
      p = (k) => new Path2D(MARK[k][1]);
    const end = paper(w, h, '#b98f5e', 8);
    x.fillStyle = 'rgba(80,48,20,.12)';
    for (let i = 0; i < 80; i++) x.fillRect(0, i * 8 + o() * 3, w, 1.6);
    for (let i = 0; i < 240; i++) {
      x.fillStyle = `rgba(16,16,20,${0.1 + o() * 0.5})`;
      const a = o() * TAU,
        r = 120 + o() * 190;
      x.beginPath();
      x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, o() * o() * 9 + 1, 0, TAU);
      x.fill();
    }
    const g = x.createRadialGradient(w / 2, h / 2, 90, w / 2, h / 2, 300);
    g.addColorStop(0, 'rgba(14,14,18,.92)');
    g.addColorStop(0.6, 'rgba(14,14,18,.6)');
    g.addColorStop(1, 'rgba(14,14,18,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    end();
    x.save();
    x.translate(w / 2 - 32 * s, h / 2 - 32 * s);
    x.scale(s, s);
    x.globalCompositeOperation = 'destination-out';
    for (const k of [2, 3, 4, 5, 8]) x.fill(p(k));
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#8c6a40';
    for (const k of [6, 7, 9]) x.fill(p(k));
    x.restore();
    x.fillStyle = 'rgba(225,215,180,.86)';
    for (const [a, b, t] of [
      [60, 30, -0.7],
      [580, 34, 0.7],
      [60, 606, 0.7],
      [580, 600, -0.7],
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate(t);
      x.fillRect(-52, -16, 104, 32);
      x.restore();
    }
  });
  // slaps: blank stickers for the links
  [
    ['#f6f1e4', '#d8281c'],
    ['#f6f1e4', '#1b56c4'],
    ['#ffd21f', '#17161c'],
    ['#f6f1e4', '#17161c'],
    ['#f6f1e4', '#0f8f86'],
  ].forEach(([a, b], i) =>
    cell('slap' + i, i * 330, 1360, 320, 200, (w, h) => {
      x.save();
      x.fillStyle = '#fffdf6';
      x.beginPath();
      x.roundRect(6, 6, w - 12, h - 12, 26);
      x.fill();
      x.clip();
      x.fillStyle = b;
      x.fillRect(12, 12, w - 24, h - 24);
      x.fillStyle = a;
      x.beginPath();
      x.roundRect(18, 52, w - 36, h - 84, 10);
      x.fill();
      for (let j = 0; j < 4; j++) {
        x.fillStyle = 'rgba(255,255,255,.9)';
        x.beginPath();
        x.roundRect(110 + j * 28, 26, 16 - j * 2, 10, 5);
        x.fill();
      }
      x.strokeStyle = 'rgba(0,0,0,.10)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(o() * w, 0);
      x.lineTo(o() * w, h);
      x.stroke();
      x.restore();
    }),
  );
}
