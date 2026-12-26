/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sleeve with the writing on it: cardboard, made once by the graphics card and laid under the words as a picture of its own. So it goes with the words, however fast the page moves.
import { SLEEVE } from './look/sleeve.js';
import { LEVELS } from './sizes.js';

const { ceil, max, min, sqrt } = Math,
  MARGIN = 70, // room round it for its shadow
  MOST = 3.2e6; // dots
export class Sleeve {
  constructor(m) {
    this.m = m;
    this.box = document.querySelector('.sleeve');
    this.p = m.make(SLEEVE, undefined, 'sleeve');
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'card', ariaHidden: 'true' });
    this.at = '';
  }
  // rows: how many tracks there are in the picture of the walls
  lay(pictures, rows) {
    const { m, box, canvas } = this,
      { gl } = m,
      [w, h] = [box.offsetWidth, box.offsetHeight],
      [W, H] = [w + MARGIN * 2, h + MARGIN * 2],
      d = min(devicePixelRatio || 1, 2, sqrt(MOST / (W * H))),
      size = `${w} ${h} ${d}`;
    if (!w || !this.p.u || size === this.at) return;
    this.at = size;
    const [x, y] = [ceil(W * d), ceil(H * d)],
      into = m.target(m.tex(x, y, gl.RGBA8)),
      data = new ImageData(x, y),
      small = w < 700,
      mm = (small ? 1.9 : max(3, w / 380)) * d,
      edge = box.getBoundingClientRect(),
      word = box.querySelector('.words').getBoundingClientRect(),
      note = box.querySelector('.aside').getBoundingClientRect(),
      from = (v, a) => ((v - a) * d) / mm;
    m.use(this.p, into, {
      ...pictures,
      uBox: [MARGIN * d, MARGIN * d, w * d, h * d],
      uMM: mm,
      uClear: [
        from(word.left, edge.left),
        from(edge.bottom, note.bottom),
        from(word.right, edge.left),
        from(edge.bottom, word.top),
      ],
      uUp: small ? 1 : 0,
      uRows: rows * LEVELS,
      uMug: 1,
      uTurn: 0.4,
      uRush: 0,
      uDead: 58.6,
      uLamp: [-0.72, 0.5, 0.48],
      uCool: [0.8, 0.42, 0.43],
      uEye: [0, 0, 400],
      uWords: pictures.uWords,
    });
    m.tri();
    gl.readPixels(0, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, data.data);
    m.kill(into);
    // the graphics card counts its rows from below
    const row = x * 4,
      px = data.data,
      keep = new Uint8ClampedArray(row);
    for (let a = 0, b = y - 1; a < b; a++, b--) {
      keep.set(px.subarray(a * row, (a + 1) * row));
      px.copyWithin(a * row, b * row, (b + 1) * row);
      px.set(keep, b * row);
    }
    Object.assign(canvas, { width: x, height: y });
    canvas.getContext('2d').putImageData(data, 0, 0);
    if (!canvas.isConnected) box.prepend(canvas);
    box.classList.add('made');
  }
}
