/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet of signs in four inks: every ink is one string for each row, drawn over the others.
import { noise } from './chance.js';

export const INKS = ['#3b0d3f', '#1d3fd1', '#d92b14', '#a85a00', '#a34000', '#0b6e66'];
export const [MAIN, SEA, RED, GOLD, SHELL, TEAL] = INKS.keys();
export const TOP = 48; // px that belong to the links at the top
const LEADING = 1.12;

export class Sheet {
  constructor(box) {
    this.box = box;
    this.canvas = box.querySelector('canvas');
    this.c = this.canvas.getContext('2d');
  }
  // false: there is no room
  size() {
    const { box, canvas, c } = this;
    const [w, h] = [box.clientWidth, box.clientHeight];
    if (!w || !h) return false;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const face = getComputedStyle(document.body).fontFamily;
    c.font = `100px ${face}`;
    const wide = c.measureText('M').width / 100;
    const cw = w < 700 ? 5.6 : 7.2;
    const ch = Math.round((cw / wide) * LEADING);
    c.font = `600 ${cw / wide}px ${face}`;
    c.textBaseline = 'top';
    const [cols, rows] = [Math.ceil(w / cw), Math.floor(h / ch)];
    Object.assign(this, { w, h, cw, ch, cols, rows, top: Math.ceil(TOP / ch) });
    return true;
  }
  clear() {
    this.inks = INKS.map(() => Array.from({ length: this.rows }, () => new Array(this.cols).fill(' ')));
  }
  put(x, y, sign, ink) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
    for (const page of this.inks) page[y][x] = ' ';
    this.inks[ink][y][x] = sign;
  }
  // a drawing of a few lines. Spaces before and after a line are not part of it, the ones inside are
  stamp(x, y, lines, ink) {
    lines.forEach((line, j) => {
      const end = line.trimEnd().length;
      for (let i = line.search(/\S/); i >= 0 && i < end; i++) {
        const sign = line[i];
        this.put(x + i, y + j, sign, typeof ink === 'function' ? ink(sign, i, j) : ink);
      }
    });
  }
  // nothing written here
  wipe(x, y, wide, high) {
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) this.put(x + i, y + j, ' ', MAIN);
  }
  print() {
    const { c } = this;
    c.clearRect(0, 0, this.w, this.h);
    this.inks.forEach((page, ink) => {
      c.fillStyle = INKS[ink];
      c.globalAlpha = ink === SEA ? 0.8 : 1;
      page.forEach((row, y) => {
        const line = row.join('');
        if (line.trim()) c.fillText(line, 0, y * this.ch);
      });
    });
    c.globalAlpha = 1;
  }
  // how high the ground is, near (0) and far (1)
  hill(x, far) {
    const { rows } = this;
    return (
      rows * (far ? 0.6 : 0.74) -
      Math.sin(x * (far ? 0.021 : 0.034) + far * 4) * rows * (far ? 0.14 : 0.08) -
      noise(x * 0.09, far * 9) * rows * 0.07
    );
  }
  ground(x) {
    return Math.round(this.hill(x, 0));
  }
}
