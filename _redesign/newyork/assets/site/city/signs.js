/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every sign in the city, painted into one big picture. Plain words only: there are no real shops here.
import * as T from '../kit/three.min.js';
import { word } from './word.js';
import { rng } from '../kit/shape.js';
import { drawMark } from '../kit/studio.js';
import { destSign } from './subway.js';
import { font, loaded } from '../faces.js';
await loaded;

const WIDTH = 1536,
  R = 48;
export class Signs {
  constructor() {
    // Pack the tall posters first, then fill the gaps with shorter signs.
    // Their original numbers matter to the shaders. Only the positions
    // on the sheet change, never the order, scale or lettering.
    const signs = [];
    paintAll({ add: (name, w, h, paint) => signs.push({ name, w, h, paint }) });
    const rows = [];
    let height = 6;
    for (const sign of signs.slice().sort((a, b) => b.h - a.h || b.w - a.w)) {
      let row = rows.find((r) => r.x + sign.w + 6 <= WIDTH);
      if (!row) {
        row = { x: 6, y: height };
        rows.push(row);
        height += sign.h + 10;
      }
      sign.x = row.x;
      sign.y = row.y;
      row.x += sign.w + 10;
    }
    const c = (this.c = document.createElement('canvas'));
    c.width = WIDTH;
    c.height = Math.ceil(height / 16) * 16;
    const ctx = (this.x = c.getContext('2d', { willReadFrequently: false }));
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    this.rects = Array.from({ length: R }, () => new T.Vector4(0, 0, 0.01, 0.01));
    this.id = {};
    this.size = {};
    signs.forEach(({ name, x, y, w, h, paint }, i) => {
      this.id[name] = i;
      this.size[name] = [w, h, x, y];
      this.rects[i].set(x / c.width, 1 - (y + h) / c.height, w / c.width, h / c.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 3, y - 3, w + 6, h + 6);
      ctx.clip();
      ctx.translate(x, y);
      paint(ctx, w, h);
      ctx.restore();
    });
    this.texture = new T.CanvasTexture(c);
    this.texture.colorSpace = T.NoColorSpace;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = T.LinearMipmapLinearFilter;
    this.texture.anisotropy = 8;
  }
  again(name, f) {
    const [w, h, X, Y] = this.size[name],
      x = this.x;
    x.save();
    x.beginPath();
    x.rect(X, Y, w, h);
    x.clip();
    x.translate(X, Y);
    f(x, w, h);
    x.restore();
    this.texture.needsUpdate = true;
  }
}
function paintAll(s) {
  const r = rng(5),
    bg = (x, w, h, c) => {
      x.fillStyle = c;
      x.fillRect(-3, -3, w + 6, h + 6);
    },
    board = (name, text, w, h, back, ink, o = {}) =>
      s.add(name, w, h, (x, W, H) => {
        bg(x, W, H, back);
        if (o.edge) {
          x.strokeStyle = o.edge;
          x.lineWidth = 6;
          x.strokeRect(9, 9, W - 18, H - 18);
        }
        word(x, text, W / 2, H / 2, W * 0.84, H * (o.fill || 0.56), ink, o);
      });
  board('deli', 'DELI', 420, 96, '#f3ead2', '#b3201c', { weight: 0.2, edge: '#b3201c' });
  board('pizza', 'PIZZA', 420, 96, '#b81f1a', '#fff3d6', { weight: 0.2 });
  board('coffee', 'COFFEE', 420, 96, '#2a1a12', '#f7dfae', { weight: 0.15 });
  board('books', 'BOOKS', 420, 96, '#123c33', '#f1e3bd', { weight: 0.15, edge: '#b9954c' });
  board('bagels', 'BAGELS', 420, 96, '#f6c033', '#5a1c10', { weight: 0.2 });
  board('laundry', 'LAUNDROMAT', 512, 96, '#e9f1f4', '#1656a8', { weight: 0.18 });
  board('flowers', 'FLOWERS', 420, 96, '#f7f2ea', '#1f7a43', { weight: 0.14 });
  board('diner', 'DINER', 420, 96, '#0c1018', '#ff4a35', { neon: true, weight: 0.13 });
  board('records', 'RECORDS', 420, 96, '#16110e', '#36d6ff', { neon: true, weight: 0.13 });
  board('hardware', 'HARDWARE', 512, 96, '#c9311f', '#ffe9b8', { weight: 0.19 });
  board('shoes', 'SHOE REPAIR', 512, 96, '#f0d9a2', '#20130c', { weight: 0.16 });
  board('fruit', 'FRUIT', 420, 96, '#1f7a43', '#fff2a8', { weight: 0.2 });
  board('tailor', 'TAILOR', 420, 96, '#1a1f33', '#e8c983', { weight: 0.12, edge: '#e8c983' });
  board('noodles', 'NOODLES', 420, 96, '#100a10', '#ff5fa8', { neon: true, weight: 0.13 });
  board('open', 'OPEN', 200, 96, '#0a0a0e', '#ff3b2f', { neon: true, weight: 0.14 });
  board('taxi', 'TAXI', 200, 96, '#fff4cf', '#161310', { weight: 0.2 });
  board('oneway', 'ONE WAY', 300, 96, '#0d0d0f', '#ffffff', { weight: 0.16 });
  board('news', 'NEWS', 420, 96, '#0f4a3a', '#f8ecc6', { weight: 0.2, edge: '#f8ecc6' });
  board('theatre', 'TONIGHT', 420, 72, '#c4201b', '#fff0cc', { weight: 0.16 });
  for (const [n, t, c] of [
    ['hotel', 'HOTEL', '#ff4b3a'],
    ['jazz', 'JAZZ', '#5fc4ff'],
    ['bar', 'BAR', '#ff6fb5'],
    ['eat', 'EAT', '#ffb52e'],
  ])
    s.add(n, 96, 420, (x, w, h) => {
      bg(x, w, h, '#0b0b11');
      x.strokeStyle = c;
      x.lineWidth = 5;
      x.strokeRect(8, 8, w - 16, h - 16);
      word(x, [...t], w / 2, h / 2, w * 0.56, h * 0.84, c, { neon: true, weight: 0.15 });
    });
  // big painted posters with no maker's name on them
  s.add('hotdog', 400, 250, (x, w, h) => {
    bg(x, w, h, '#f7b733');
    for (let i = 0; i < 24; i++) {
      x.fillStyle = i % 2 ? '#f9c95c' : '#f4a21e';
      x.beginPath();
      x.moveTo(w / 2, h / 2);
      x.arc(w / 2, h / 2, 400, (i / 24) * 6.283, ((i + 1) / 24) * 6.283);
      x.fill();
    }
    x.save();
    x.translate(w / 2, h / 2);
    x.rotate(-0.16);
    const pill = (y, W, H, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(-W / 2, y - H / 2, W, H, H / 2);
      x.fill();
    };
    pill(26, 290, 84, '#c9782c');
    pill(20, 284, 74, '#e8a856');
    pill(-2, 330, 58, '#a3301c');
    pill(-9, 318, 34, '#cf4a2a');
    pill(-30, 280, 30, '#f0bd74');
    x.strokeStyle = '#ffd92b';
    x.lineWidth = 13;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    for (let i = 0; i <= 60; i++) x.lineTo(-135 + i * 4.5, -4 + Math.sin(i * 0.72) * 15);
    x.stroke();
    x.restore();
  });
  s.add('pigeon', 250, 400, (x, w, h) => {
    bg(x, w, h, '#ef5b4c');
    x.fillStyle = '#f9a48f';
    x.beginPath();
    x.arc(w / 2, 170, 118, 0, 7);
    x.fill();
    x.fillStyle = '#54627c';
    x.beginPath();
    x.moveTo(30, h + 9);
    x.bezierCurveTo(20, 270, 70, 250, 84, 176);
    x.bezierCurveTo(78, 96, 168, 88, 172, 160);
    x.bezierCurveTo(178, 240, 236, 280, 232, h + 9);
    x.fill();
    x.fillStyle = '#2f9c7f';
    x.beginPath();
    x.moveTo(82, 190);
    x.quadraticCurveTo(128, 240, 176, 192);
    x.lineTo(190, 246);
    x.quadraticCurveTo(124, 300, 68, 240);
    x.fill();
    x.fillStyle = '#8d5fb0';
    x.beginPath();
    x.moveTo(72, 238);
    x.quadraticCurveTo(128, 292, 188, 244);
    x.lineTo(200, 270);
    x.quadraticCurveTo(126, 322, 58, 266);
    x.fill();
    x.fillStyle = '#ff9f1a';
    x.beginPath();
    x.arc(144, 152, 16, 0, 7);
    x.fill();
    x.fillStyle = '#111';
    x.beginPath();
    x.arc(146, 152, 8, 0, 7);
    x.fill();
    x.fillStyle = '#f3e3cd';
    x.beginPath();
    x.ellipse(176, 158, 14, 8, 0, 0, 7);
    x.fill();
    x.fillStyle = '#1d2230';
    x.beginPath();
    x.moveTo(170, 160);
    x.lineTo(222, 176);
    x.lineTo(172, 184);
    x.fill();
    x.fillStyle = '#ffd23f';
    for (let i = 0; i < 5; i++) {
      x.save();
      x.translate(128, 72);
      x.rotate((i - 2) * 0.32);
      x.beginPath();
      x.moveTo(-15, 0);
      x.lineTo(0, -46);
      x.lineTo(15, 0);
      x.fill();
      x.restore();
    }
    x.fillRect(82, 66, 92, 22);
  });
  s.add('cup', 250, 400, (x, w, h) => {
    bg(x, w, h, '#1f8a8f');
    x.fillStyle = '#35b0ab';
    x.beginPath();
    x.arc(w / 2, 250, 108, 0, 7);
    x.fill();
    x.fillStyle = '#1f4fa0';
    x.beginPath();
    x.moveTo(66, 170);
    x.lineTo(184, 170);
    x.lineTo(168, 360);
    x.lineTo(82, 360);
    x.fill();
    x.fillStyle = '#fff6e2';
    x.beginPath();
    x.roundRect(56, 146, 138, 28, 10);
    x.fill();
    for (let i = 0; i < 9; i++) {
      x.fillStyle = '#f4d35e';
      x.fillRect(78 + i * 11, 186, 6, 6);
      x.fillRect(84 + i * 9.4, 340, 5, 5);
    }
    x.strokeStyle = '#f4d35e';
    x.lineWidth = 7;
    x.beginPath();
    x.arc(125, 266, 34, 0, 7);
    x.stroke();
    word(x, '*', 125, 266, 10, 10, '#1f4fa0');
    x.save();
    x.translate(125, 266);
    for (let i = 0; i < 3; i++) {
      x.rotate(Math.PI / 3);
      x.beginPath();
      x.moveTo(-20, 0);
      x.lineTo(20, 0);
      x.stroke();
    }
    x.restore();
    x.strokeStyle = '#eafaf3';
    x.lineWidth = 10;
    x.lineCap = 'round';
    for (const k of [-34, 0, 34]) {
      x.beginPath();
      for (let i = 0; i <= 20; i++) x.lineTo(125 + k + Math.sin(i * 0.5 + k) * 10, 126 - i * 4.4);
      x.stroke();
    }
  });
  s.add('moon', 400, 250, (x, w, h) => {
    bg(x, w, h, '#2c1d57');
    for (let i = 0; i < 60; i++) {
      x.fillStyle = '#ffe9b0';
      x.beginPath();
      x.arc(r() * w, r() * h * 0.7, r() * 2 + 0.4, 0, 7);
      x.fill();
    }
    x.fillStyle = '#ffcf5c';
    x.beginPath();
    x.arc(286, 96, 62, 0, 7);
    x.fill();
    x.fillStyle = '#e9b03f';
    for (const [a, b, c] of [
      [268, 80, 12],
      [304, 112, 16],
      [296, 66, 7],
    ]) {
      x.beginPath();
      x.arc(a, b, c, 0, 7);
      x.fill();
    }
    let X = 0;
    while (X < w) {
      const W = 18 + r() * 34,
        H = 40 + r() * 110;
      x.fillStyle = '#e0457b';
      x.fillRect(X, h - H, W, H);
      x.fillStyle = '#ffd9a0';
      for (let j = h - H + 9; j < h; j += 13)
        for (let i = X + 5; i < X + W - 6; i += 10) if (r() < 0.55) x.fillRect(i, j, 5, 7);
      X += W + 2;
    }
  });
  // the studio's dog, back with the ball
  s.add('fetch', 250, 400, (x, w, h) => {
    const IVORY = '#f6ead0',
      SHADE = '#e2cfa8',
      TEAL = '#0f6d72',
      ORANGE = '#f2702a',
      blob = (c, path) => {
        x.fillStyle = c;
        x.beginPath();
        path();
        x.fill();
      },
      round = (c, X, Y, W, H, r) => blob(c, () => x.roundRect(X, Y, W, H, r)),
      dot = (c, X, Y, r) => blob(c, () => x.arc(X, Y, r, 0, 7));
    bg(x, w, h, '#23355c');
    dot('#f4b43a', w / 2, 178, 112);
    x.lineCap = 'round';
    // its tail is a bent wire
    x.strokeStyle = SHADE;
    x.lineWidth = 8;
    x.beginPath();
    x.moveTo(190, 372);
    x.quadraticCurveTo(236, 352, 214, 318);
    x.quadraticCurveTo(204, 300, 226, 286);
    x.stroke();
    dot(IVORY, 226, 284, 9);
    // sitting up, seen from the front
    blob(IVORY, () => {
      x.moveTo(40, h + 6);
      x.bezierCurveTo(40, 318, 84, 296, 88, 212);
      x.lineTo(162, 212);
      x.bezierCurveTo(166, 296, 210, 318, 210, h + 6);
    });
    round(SHADE, 121, 330, 8, 76, 4);
    round(TEAL, 176, 338, 9, 31, 2);
    round(TEAL, 165, 349, 31, 9, 2);
    round(ORANGE, 80, 240, 90, 19, 9);
    dot('#ffd45e', 125, 264, 11);
    // the bent aerial
    x.strokeStyle = SHADE;
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(125, 108);
    x.lineTo(125, 84);
    x.lineTo(143, 62);
    x.stroke();
    dot(ORANGE, 145, 58, 12);
    round(IVORY, 56, 98, 138, 126, 40);
    for (const s of [-1, 1])
      blob(TEAL, () => {
        x.moveTo(125 + s * 38, 97);
        x.bezierCurveTo(125 + s * 92, 84, 125 + s * 108, 134, 125 + s * 92, 190);
        x.bezierCurveTo(125 + s * 84, 210, 125 + s * 62, 200, 125 + s * 62, 172);
        x.bezierCurveTo(125 + s * 62, 140, 125 + s * 56, 116, 125 + s * 38, 97);
      });
    round('#14262e', 77, 116, 96, 58, 20);
    round('#eafff6', 97, 130, 13, 29, 6);
    round('#eafff6', 140, 130, 13, 29, 6);
    // the ball, held under the nose
    dot('#e4452c', 125, 212, 29);
    x.strokeStyle = '#ffe9c4';
    x.lineWidth = 5;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(125 + s * 34, 212, 23, s < 0 ? -0.9 : 2.24, s < 0 ? 0.9 : 4.04);
      x.stroke();
    }
    round(SHADE, 84, 176, 82, 25, 12);
    round('#14262e', 113, 173, 24, 14, 6);
  });
  s.add('mark', 256, 256, (x, w, h) => {
    bg(x, w, h, '#0c0d11');
    drawMark(x, w / 2, h / 2, w - 8);
  });
  s.add('studio', 900, 64, (x, w, h) => {
    bg(x, w, h, '#101114');
    const t = document.getElementById('h-studio')?.textContent || '';
    x.fillStyle = '#f4f0e6';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let z = 58;
    do x.font = font(z--, 700);
    while (x.measureText(t).width > w - 12 && z > 12);
    x.fillText(t, w / 2, h / 2 + 2);
  });
  destSign(s);
  s.add('talks', 700, 200, (x, w, h) => {
    const n = 7,
      cols = ['#7a1f2b', '#8f2a33', '#6a1824'],
      g = ['#e9dcbc', '#f4ead0', '#dccaa2'],
      b = ['#1f5a4c', '#2a6d5c', '#184a3f'],
      c2 = document.createElement('canvas');
    c2.width = w;
    c2.height = h;
    const y = c2.getContext('2d');
    word(y, 'TALKS', w / 2, h / 2, w * 0.72, h * 0.5, '#fff', { weight: 0.17 });
    const D = y.getImageData(0, 0, w, h).data;
    x.fillStyle = '#3a342b';
    x.fillRect(-3, -3, w + 6, h + 6);
    for (let j = 0; j < h; j += n)
      for (let i = 0; i < w; i += n) {
        const k = D[((j + 3) * w + i + 3) * 4 + 3] > 120,
          e = Math.min(i, j, w - i - n, h - j - n),
          q = e < n * 2 ? b : e < n * 3 ? g : k ? g : cols;
        x.fillStyle = q[Math.floor(r() * 3)];
        x.fillRect(i + 0.7, j + 0.7, n - 1.4, n - 1.4);
      }
  });
  s.add('wait', 96, 96, (x, w, h) => {
    bg(x, w, h, '#050505');
    x.fillStyle = '#ff7a1a';
    x.beginPath();
    x.roundRect(30, 44, 36, 36, 9);
    x.fill();
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.roundRect(30 + i * 9.4, 16 + (i === 0 || i === 3 ? 6 : 0), 7.4, 34, 3.6);
      x.fill();
    }
    x.save();
    x.translate(30, 60);
    x.rotate(-0.75);
    x.beginPath();
    x.roundRect(-16, -4, 24, 9, 4);
    x.fill();
    x.restore();
  });
  s.add('go', 96, 96, (x, w, h) => {
    bg(x, w, h, '#050505');
    x.strokeStyle = x.fillStyle = '#eef4ff';
    x.lineCap = 'round';
    x.lineWidth = 8;
    x.beginPath();
    x.arc(52, 20, 8, 0, 7);
    x.fill();
    const l = (...p) => {
      x.beginPath();
      p.forEach((q) => x.lineTo(...q));
      x.stroke();
    };
    l([49, 36], [46, 56]);
    l([46, 56], [58, 68], [60, 84]);
    l([46, 56], [40, 72], [28, 82]);
    x.lineWidth = 6;
    l([49, 38], [36, 46], [32, 58]);
    l([49, 38], [60, 50], [70, 50]);
  });
}
