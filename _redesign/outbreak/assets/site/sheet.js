/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small pictures made of dots, all on one canvas, so that the screen can put many of them down in one go.
export class Sheet {
  constructor(screen, side = 1024) {
    this.screen = screen;
    this.side = side;
    this.canvas = Object.assign(document.createElement('canvas'), { width: side, height: side });
    this.x = this.canvas.getContext('2d', { willReadFrequently: true });
    this.picture = screen.asPicture(this.canvas);
    this.places = new Map();
    this.left = 0;
    this.top = 0;
    this.row = 0;
  }
  // finds room for a picture of w by h and lets `draw` fill it. Drawing the same name again replaces it
  add(name, w, h, draw) {
    let p = this.places.get(name);
    if (!p) {
      if (this.left + w > this.side) {
        this.left = 0;
        this.top += this.row + 1;
        this.row = 0;
      }
      p = [this.left, this.top, this.left + w, this.top + h];
      this.places.set(name, p);
      this.left += w + 1;
      this.row = Math.max(this.row, h);
    }
    const { x } = this;
    x.save();
    x.beginPath();
    x.rect(p[0], p[1], w, h);
    x.clip();
    x.clearRect(p[0], p[1], w, h);
    x.translate(p[0], p[1]);
    draw(x, w, h);
    x.restore();
    this.picture.needsUpdate = true;
    return p;
  }
  // a letter of the page's typeface, as big as its box
  letter(char, size, colour, edge) {
    const name = `letter ${char} ${size} ${colour}`;
    if (!this.places.has(name))
      this.add(name, size, size, (x) => {
        x.font = `700 ${size}px Sickbay`;
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
        for (const [dx, dy, c] of [
          [1, 1, edge],
          [0, 0, colour],
        ]) {
          x.fillStyle = c;
          x.fillText(char, size / 2 + dx, size * 0.82 + dy);
        }
      });
    return name;
  }
  put(name, x, y, more) {
    this.screen.sprite(this.picture, this.places.get(name), x, y, more);
  }
}

/* ---- how this machine draws solid things: a light edge on the top and the left, a dark one on the bottom and the right ---- */
const shadeOf = (c, k) => {
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return `rgb(${v.map((n) => Math.round(k > 1 ? n + (255 - n) * (k - 1) : n * k)).join(',')})`;
};
export function block(x, left, top, w, h, colour, { round = 0, edge = 1, line = null } = {}) {
  const plate = (l, t, a, b, r, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.roundRect(l, t, a, b, Math.max(0, r));
    x.fill();
  };
  if (line) plate(left - 1, top - 1, w + 2, h + 2, round + 1, line);
  plate(left, top, w, h, round, shadeOf(colour, 0.55));
  plate(left, top, w - edge, h - edge, round, shadeOf(colour, 1.6));
  plate(left + edge, top + edge, w - edge * 2, h - edge * 2, round - edge, colour);
}

/* ---- the icons on this machine's desktop ---- */
const LINE = '#1d1430';
export const ICONS = {
  folder(x) {
    block(x, 2, 4, 9, 5, '#d99a2b', { round: 1, line: LINE });
    block(x, 2, 7, 20, 13, '#f0b63c', { round: 1, line: LINE });
  },
  disk(x) {
    block(x, 3, 3, 18, 18, '#3f63c9', { round: 1, line: LINE });
    block(x, 7, 3, 9, 6, '#cfd2dc');
    x.fillStyle = '#3f63c9';
    x.fillRect(12, 4, 2, 4);
    block(x, 6, 12, 12, 9, '#f2ead8');
  },
  note(x) {
    block(x, 4, 2, 15, 20, '#f4edda', { line: LINE });
    x.fillStyle = '#7e6f95';
    for (let i = 0; i < 5; i++) x.fillRect(7, 6 + i * 3, i % 2 ? 7 : 9, 1);
  },
  bin(x) {
    block(x, 5, 7, 14, 15, '#7fa08d', { round: 1, line: LINE });
    block(x, 3, 4, 18, 3, '#9dbcaa', { round: 1, line: LINE });
    block(x, 9, 2, 6, 2, '#9dbcaa');
    x.fillStyle = '#476153';
    for (const i of [8, 11, 14]) x.fillRect(i, 10, 1, 9);
  },
  paint(x) {
    block(x, 3, 4, 18, 16, '#e7dcc6', { round: 6, line: LINE });
    ['#e8443c', '#f0b63c', '#2f8f5b', '#3f63c9'].forEach((c, i) => {
      x.fillStyle = c;
      x.fillRect(6 + (i % 2) * 7, 7 + (i >> 1) * 6, 4, 4);
    });
  },
  glass(x) {
    block(x, 4, 2, 16, 3, '#b9763a', { line: LINE });
    block(x, 4, 19, 16, 3, '#b9763a', { line: LINE });
    x.fillStyle = LINE;
    x.beginPath();
    x.moveTo(5, 5);
    x.lineTo(19, 5);
    x.lineTo(13, 12);
    x.lineTo(19, 19);
    x.lineTo(5, 19);
    x.lineTo(11, 12);
    x.fill();
    x.fillStyle = '#ffd98a';
    x.beginPath();
    x.moveTo(8, 8);
    x.lineTo(16, 8);
    x.lineTo(12, 12);
    x.moveTo(12, 13);
    x.lineTo(17, 18);
    x.lineTo(7, 18);
    x.fill();
  },
};
export function icons(sheet) {
  for (const [name, draw] of Object.entries(ICONS)) sheet.add(name, 24, 24, draw);
  // two round eyes, for whatever has come alive
  sheet.add('eyes', 26, 14, (x) => {
    for (const s of [0, 1])
      for (const [r, dx, c] of [
        [6.5, 0, LINE],
        [5.5, 0, '#fffaf0'],
        [2.6, 1.6, '#17102a'],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.arc(7 + s * 12 + dx, 7, r, 0, 7);
        x.fill();
      }
  });
  sheet.add('close', 13, 13, (x) => {
    block(x, 0, 0, 13, 13, '#ded6c4', { edge: 1 });
    x.strokeStyle = '#2b2138';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(4, 4);
    x.lineTo(9, 9);
    x.moveTo(9, 4);
    x.lineTo(4, 9);
    x.stroke();
  });
}
