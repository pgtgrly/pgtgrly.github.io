/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's games the way games were sold: a cartridge or a disc for each, one with its face to you and the rest with their blank backs. A small picture of
// square dots, painted again only when another one is taken out.
import { apps } from './apps.js';
import { draw as mark } from './marks.js';
import { clamp } from './place.js';

const [FACE, BACK, HIGH] = [38, 6, 46]; // dots
const INKS = ['#f08a2c', '#2fa58c', '#d8486c', '#4f7be0', '#e6b93a', '#8f5fd0'];
const DARK = '#1c1028';

export class Shelf {
  constructor(canvas) {
    Object.assign(this, { canvas, pen: canvas.getContext('2d') });
    this.open = apps.list.map((_, i) => +(i === apps.at));
    this.faces = apps.list.map((app, i) => this.face(app, i));
    this.want = apps.at;
    canvas.width = FACE + 3 + Math.max(0, apps.list.length - 1) * (BACK + 1) + 5;
    canvas.height = HIGH + 5;
    canvas.parentElement.style.setProperty('--dots', canvas.width);
    this.paint();
  }
  show(i, still) {
    if (still) {
      this.late = undefined;
      this.want = i;
      this.open.fill(0);
      this.open[i] = 1;
      this.paint();
      return;
    }
    this.want = i;
    this.late = 1 / 14;
  }
  step(dt) {
    if (this.late === undefined) return;
    this.late += dt;
    if (this.late < 1 / 14) return; // it moves in steps, like everything then
    this.late = 0;
    let still = true;
    for (let i = 0; i < this.open.length; i++) {
      const v = this.open[i];
      const to = +(i === this.want);
      if (v !== to) still = false;
      this.open[i] = clamp(v + Math.sign(to - v) * 0.25);
    }
    this.paint();
    if (still) this.late = undefined;
  }

  // the front of one: odd ones are discs
  face(app, i) {
    const c = Object.assign(document.createElement('canvas'), { width: FACE, height: HIGH });
    const x = c.getContext('2d');
    const box = (colour, ...at) => {
      x.fillStyle = colour;
      x.fillRect(...at);
    };
    const ink = INKS[i % INKS.length];
    if (i % 2) {
      box(DARK, 0, 4, FACE, FACE + 2);
      box('#3a3c5c', 1, 5, FACE - 2, FACE);
      box('#686c98', 1, 5, 3, FACE);
      box(ink, 6, 7, FACE - 8, FACE - 4);
      x.fillStyle = '#e8ecff';
      x.beginPath();
      x.arc(22, 24, 13.5, 0, 7);
      x.fill();
      x.fillStyle = DARK;
      mark(x, app, 22, 24, 22);
      box('#ffffff', 8, 8, 7, 1);
      box('#ffffff', 8, 9, 1, 5);
    } else {
      box(DARK, 0, 2, FACE, HIGH - 2);
      box('#a9a6bf', 1, 3, FACE - 2, HIGH - 4);
      box('#dcdaea', 1, 3, FACE - 2, 1);
      box('#dcdaea', 1, 3, 1, HIGH - 4);
      box('#6f6c8c', FACE - 2, 3, 1, HIGH - 4);
      for (let k = 0; k < 4; k++) for (const s of [3, FACE - 8]) box('#6f6c8c', s, 6 + k * 2, 5, 1);
      box(DARK, 5, 15, FACE - 10, 26);
      box(ink, 6, 16, FACE - 12, 24);
      box('#fff6dc', 6, 19, FACE - 12, 18);
      x.fillStyle = DARK;
      mark(x, app, FACE / 2, 28, 20);
      box('#6f6c8c', 9, HIGH - 3, FACE - 18, 1);
    }
    return c;
  }
  back(x0, i) {
    const { pen: x } = this;
    const top = i % 2 ? 4 : 2;
    const high = i % 2 ? FACE + 2 : HIGH - 2;
    const at = (HIGH - high) * (i % 2 ? 1 : 0.5) + (i % 2 ? 0 : 1);
    x.fillStyle = DARK;
    x.fillRect(x0, at, BACK, high);
    x.fillStyle = i % 2 ? '#3a3c5c' : '#a9a6bf';
    x.fillRect(x0 + 1, at + 1, BACK - 2, high - 2);
    x.fillStyle = INKS[i % INKS.length];
    x.fillRect(x0 + 1, at + top + 6, BACK - 2, high - 20);
    x.fillStyle = 'rgb(255 255 255 / 0.4)';
    x.fillRect(x0 + 1, at + 1, 1, high - 2);
  }
  paint() {
    const { pen: x, canvas, open, faces } = this;
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    let at = 2;
    open.forEach((k, i) => {
      if (k < 0.3) {
        this.back(at, i);
        at += BACK + 1;
        return;
      }
      const wide = Math.round(FACE * k);
      const drop = i % 2 ? HIGH - FACE - 6 : 0;
      x.drawImage(faces[i], at, drop, wide, HIGH);
      if (k < 1) {
        x.fillStyle = `rgb(28 16 40 / ${0.55 * (1 - k)})`;
        x.fillRect(at, drop, wide, HIGH - drop);
      }
      at += wide + 1;
    });
    // the board they stand on
    x.fillStyle = '#d08040';
    x.fillRect(0, HIGH, canvas.width, 2);
    x.fillStyle = '#6c3028';
    x.fillRect(0, HIGH + 2, canvas.width, 3);
  }
}
