/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every sign in the city, painted into one big picture. Plain words only: there are no real shops here.
import * as T from '../kit/three.min.js';
import { write, ink } from '../kit/strokes.js';
import { rng } from '../kit/shape.js';
import { drawMark } from '../kit/studio.js';
import { font, loaded } from '../faces.js';
await loaded;

const S = 2048,
  R = 48;
export class Signs {
  constructor() {
    const c = (this.c = document.createElement('canvas'));
    c.width = c.height = S;
    this.x = c.getContext('2d', { willReadFrequently: false });
    this.x.fillStyle = '#000';
    this.x.fillRect(0, 0, S, S);
    this.rects = Array.from({ length: R }, () => new T.Vector4(0, 0, 0.01, 0.01));
    this.id = {};
    this.at = [6, 6, 0];
    this.k = 0;
    this.texture = new T.CanvasTexture(c);
    this.texture.colorSpace = T.NoColorSpace;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = T.LinearMipmapLinearFilter;
    this.texture.anisotropy = 8;
    paintAll(this);
    this.texture.needsUpdate = true;
  }
  add(name, w, h, f) {
    const a = this.at;
    if (a[0] + w + 6 > S) {
      a[0] = 6;
      a[1] += a[2] + 10;
      a[2] = 0;
    }
    if (a[1] + h > S) return; // the sheet is full
    const x = this.x;
    x.save();
    x.beginPath();
    x.rect(a[0] - 3, a[1] - 3, w + 6, h + 6);
    x.clip();
    x.translate(a[0], a[1]);
    f(x, w, h);
    x.restore();
    this.rects[this.k].set(a[0] / S, 1 - (a[1] + h) / S, w / S, h / S);
    this.id[name] = this.k++;
    this.size ||= {};
    this.size[name] = [w, h, a[0], a[1]];
    a[0] += w + 10;
    a[2] = Math.max(a[2], h);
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
// words, fitted into a box. style: paint, or neon (a glowing tube)
export function word(x, s, cx, cy, w, h, c, { weight = 0.16, neon = false, gap = 0.26, tall = 0 } = {}) {
  const t = write(s, { height: 1, gap, lead: 1.5 });
  let k = Math.min(w / (t.box.w + weight), h / (t.box.h + weight)),
    ky = tall ? Math.min(h / (t.box.h + weight), k * tall) : k;
  if (!neon) {
    x.strokeStyle = c;
    return ink(x, t, cx, cy, k, ky, weight * k);
  }
  const line = (lw, col, blur = 0) => {
    x.lineWidth = lw;
    x.strokeStyle = col;
    x.lineCap = x.lineJoin = 'round';
    x.shadowColor = c;
    x.shadowBlur = blur;
    for (const st of t.strokes) {
      x.beginPath();
      st.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * k, cy - b * ky));
      x.stroke();
    }
    x.shadowBlur = 0;
  };
  x.globalAlpha = 0.5;
  line(weight * k * 1.7, c, 26);
  x.globalAlpha = 1;
  line(weight * k * 0.75, c, 12);
  line(weight * k * 0.3, '#fff', 0);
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
  s.add('cat', 250, 400, (x, w, h) => {
    bg(x, w, h, '#f4e6c8');
    x.fillStyle = '#d9402b';
    x.beginPath();
    x.arc(w / 2, 190, 104, 0, 7);
    x.fill();
    x.fillStyle = '#17151c';
    x.beginPath();
    x.moveTo(52, h + 6);
    x.bezierCurveTo(40, 260, 92, 236, 84, 180);
    x.lineTo(74, 96);
    x.lineTo(112, 126);
    x.lineTo(142, 126);
    x.lineTo(178, 94);
    x.lineTo(170, 182);
    x.bezierCurveTo(164, 236, 214, 262, 202, h + 6);
    x.fill();
    for (const k of [102, 150]) {
      x.fillStyle = '#f7d038';
      x.beginPath();
      x.ellipse(k, 166, 15, 17, 0, 0, 7);
      x.fill();
      x.fillStyle = '#17151c';
      x.beginPath();
      x.ellipse(k, 166, 4, 14, 0, 0, 7);
      x.fill();
    }
    x.strokeStyle = '#f4e6c8';
    x.lineWidth = 2.5;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        x.beginPath();
        x.moveTo(126 + s * 16, 196 + i * 5);
        x.lineTo(126 + s * 64, 186 + i * 13);
        x.stroke();
      }
    x.fillStyle = '#e88a8a';
    x.beginPath();
    x.moveTo(119, 188);
    x.lineTo(133, 188);
    x.lineTo(126, 197);
    x.fill();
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
