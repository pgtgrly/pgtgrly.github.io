/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signs themselves, drawn afresh at the exact size of a cell, so they are always sharp.
const LIKE = {
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '…': '.',
  é: 'e',
  '\u00a0': ' ',
  '→': '>',
};
// a sign's place in the fount: the ones a very old typewriter has, from the space on
export const code = (c) => {
  const n = (LIKE[c] ?? c).charCodeAt(0) - 32;
  return n < 0 || n > 94 ? 0 : n;
};
// our own | / \ _ - that reach the edges of the cell and join up: where each goes from and to
const JOINS = [
  [96, [0.5, 0, 0.5, 1]],
  [97, [0, 1, 1, 0]],
  [98, [0, 0, 1, 1]],
  [99, [0, 0.94, 1, 0.94]],
  [100, [0, 0.5, 1, 0.5]],
  [101, [0, 0.06, 1, 0.06]],
];
const WEIGHTS = [400, 500, 700, 700];
const THICK = [0.11, 0.145, 0.19, 0.24];
const STAR = 10;

// 16 across and 8 down for each of the four weights
export function fount(canvas, wide, high, face) {
  const c = canvas.getContext('2d');
  canvas.width = wide * 16;
  canvas.height = high * 32;
  c.fillStyle = '#000';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = c.strokeStyle = '#fff';
  c.textBaseline = 'alphabetic';
  c.lineJoin = 'round';
  c.font = `100px ${face}`;
  const size = (wide / (c.measureText('M').width / 100)) * 1.02;
  const inCell = (g, k, draw) => {
    const x = (g % 16) * wide;
    const y = (k * 8 + (g >> 4)) * high;
    c.save();
    c.beginPath();
    c.rect(x, y, wide, high);
    c.clip();
    draw(x, y);
    c.restore();
  };
  WEIGHTS.forEach((weight, k) => {
    c.font = `${weight} ${size}px ${face}`;
    for (let g = 1; g < 95; g++)
      inCell(g, k, (x, y) => {
        const base = y + high * 0.74 + (g === STAR ? size * 0.17 : 0);
        const sign = String.fromCharCode(g + 32);
        c.fillText(sign, x, base);
        if (k < 3) return;
        c.lineWidth = size * 0.055;
        c.strokeText(sign, x, base);
      });
    for (const [g, [x0, y0, x1, y1]] of JOINS)
      inCell(g, k, (x, y) => {
        c.lineWidth = Math.max(1, wide * THICK[k]);
        c.beginPath();
        c.moveTo(x + x0 * wide, y + y0 * high);
        c.lineTo(x + x1 * wide, y + y1 * high);
        c.stroke();
      });
  });
}
