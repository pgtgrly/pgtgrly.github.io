/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted right across the yellow things, from the place where you will stand: the letters of the game, or the picture that stands for another app. From anywhere else it falls to bits.
import { TILES } from './picture.js';
import { fly, sign, AFTER, ITEMS, N, OTHER, STUDIO, homes, pose, seen } from './places.js';
import { tiles } from './speller.js';
import { draw as drawMark } from './marks.js';
import { turned } from './turns.js';

const YELLOW = 4,
  BLACK = '#101218',
  IVORY = '#f7f3e9';
const FINE = { wide: 1.5, tall: 3 }; // pixels of paint for one unit of the picture

export class Boards {
  constructor(w) {
    this.w = w;
    this.hall = w.hall;
    this.place = new Uint8Array(N).fill(STUDIO); // which of the studio's pictures each thing belongs to
    this.sheet = 0; // which of two sheets has the picture of the app that is shown now
    this.app = null;
    this.canvas = document.createElement('canvas');
    this.coat = document.createElement('canvas');
    this.coat.width = 384;
    this.coat.height = 768;
  }
  /* everything again: the window has another shape, or the letters have only now arrived */
  paint() {
    const { layout } = this.w,
      [a, b, c] = TILES[layout],
      k = FINE[layout],
      cv = this.canvas,
      x = (this.ink = cv.getContext('2d'));
    this.eye = pose(layout, STUDIO, STUDIO, 0);
    this.x0 = a[0];
    this.wide = a[2];
    this.face = getComputedStyle(document.querySelector('h2')).fontFamily;
    const wide = Math.max(a[2], b[2]),
      high = a[3] + b[3] + 2 * c[3];
    cv.width = Math.round(wide * k);
    cv.height = Math.round(high * k);
    x.scale(cv.width / wide, cv.height / high);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    if (tiles.length) {
      this.letters(
        tiles.filter((q) => !q.late),
        a,
        0,
      );
      this.letters(tiles, b, a[3]);
    }
    this.rig = fly(layout, this.w.other ? this.app : null);
    this.picture();
    this.hall.board(cv, this.eye, [a, b, c, c], wide, high);
    this.dab();
  }
  /* another app: its picture goes on the sheet that is not in use, and thing by thing they turn over to it */
  show(app) {
    this.app = app;
    this.rig = fly(this.w.layout, this.w.other ? app : null);
    if (!this.w.other && tiles.length) return;
    this.sheet ^= 1;
    this.picture();
    this.hall.repainted();
  }

  /* ---------- the brush ---------- */
  ground([, , w, h], y) {
    this.ink.clearRect(0, y, 4000, h);
    this.ink.fillStyle = BLACK;
    this.ink.fillRect(0, y, w, h);
  }
  // a tile is where the black is left out, so that the yellow of the things shows
  tile(x, y, w, h, ivory) {
    const { ink } = this,
      g = Math.min(w, h) * 0.055,
      box = () => {
        ink.beginPath();
        ink.roundRect(x + g / 2, y + g / 2, w - g, h - g, Math.min(w, h) * 0.17);
        ink.fill();
      };
    ink.globalCompositeOperation = 'destination-out';
    box();
    ink.globalCompositeOperation = 'source-over';
    if (!ivory) return;
    ink.fillStyle = IVORY;
    box();
  }
  // as big as it goes in w by h
  word(text, x, y, w, h) {
    const { ink } = this,
      font = (px) => (ink.font = `900 ${px}px ${this.face}`);
    font(h * 0.98);
    const px = h * 0.98 * Math.min(1, w / ink.measureText(text).width);
    font(px);
    const m = ink.measureText(text),
      at = y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ink.lineWidth = px * 0.035;
    ink.fillStyle = ink.strokeStyle = BLACK;
    ink.fillText(text, x, at);
    ink.strokeText(text, x, at);
  }
  letters(list, rect, y) {
    const [, , w, h] = rect,
      c = w / list.length;
    this.ground(rect, y);
    list.forEach((q, i) => {
      this.tile(i * c, y, c, h, q.late);
      this.word(q.letter, (i + 0.5) * c, y + h / 2, c * 0.74, h);
    });
  }
  // Paint the broken picture on the hanging objects. Each keeps its own
  // depth, light and occlusion. Roll the old side away on alternate sheets.
  enamel() {
    const ink = this.coat.getContext('2d'),
      n = this.coat.width,
      y = this.sheet * n,
      invert = this.w.reverse;
    const accent = { attract: '#ee5541', orbit: '#f5a927', pour: '#13acbc' }[this.app.motion] || '#004990';
    ink.fillStyle = invert ? BLACK : IVORY;
    ink.fillRect(0, y, n, n);
    ink.fillStyle = accent;
    drawMark(ink, this.app, n * 0.519, y + n * 0.527, n);
    ink.fillStyle = invert ? IVORY : BLACK;
    drawMark(ink, this.app, n * 0.5, y + n * 0.5, n);
    this.hall.enamel(this.coat, sign(this.w.layout));
  }
  picture() {
    if (!this.app || !this.w.other) return;
    this.enamel();
    const [a, b, c] = TILES[this.w.layout],
      [, , w, h] = c,
      y = a[3] + b[3] + this.sheet * h,
      side = Math.min(w, h);
    this.ground(c, y);
    this.tile(0, y, side, h, this.w.reverse);
    this.ink.fillStyle = BLACK;
    drawMark(this.ink, this.app, side / 2, y + h / 2, side * 0.84);
    if (w < h * 1.6) return;
    this.tile(side, y, w - side, h);
    this.word(this.app.name, side + (w - side) / 2, y + h / 2, (w - side) * 0.84, h * 0.62);
  }

  /* ---------- which thing has which paint ---------- */
  has(i) {
    return this.hall.T[i * 8 + 3] > 0;
  }
  /* one thing, or all of them: from now on it shows the board of the place it belongs to */
  dab(i) {
    this.fresh = true;
    if (i == null) {
      for (let k = 0; k < N; k++) this.dab(k);
      return;
    }
    const { hall } = this;
    hall.T.fill(0, i * 8, i * 8 + 8);
    const place = this.place[i];
    if (!hall.K[i] || (place === OTHER ? !this.app : !tiles.length)) return;
    const { P, Q } = homes[this.w.layout][place],
      p = P.subarray(i * 3, i * 3 + 3),
      q = Q.subarray(i * 4, i * 4 + 4),
      e = this.eye,
      n = turned(q, [0, 0, 1]),
      front = n[0] * (p[0] - e.x) + n[1] * (p[1] - e.y) + n[2] * (p[2] - e.z) < 0;
    if (place === OTHER && this.rig[i]) {
      hall.T.set([...p, 5 + this.sheet, ...q], i * 8);
      return;
    }
    if (ITEMS[i].fam[front ? 0 : 1] !== YELLOW) return;
    const slot = place === OTHER ? 2 + this.sheet : place === AFTER ? 1 : 0,
      [x, y, w, h] = TILES[this.w.layout][Math.min(slot, 2)],
      [X, Y] = seen(e, ...p);
    if (X < x || Y < y || X > x + w || Y > y + h) return;
    hall.T.set([...p, slot + 1, ...q], i * 8);
  }
  hand() {
    if (this.fresh) this.hall.marked();
    this.fresh = false;
  }
}
