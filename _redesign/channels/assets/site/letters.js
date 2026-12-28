/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything with letters on it that goes on the air: the station's name, the wooden blocks, the caption cards, the map.
import { write, distance } from './kit/strokes.js';
import { draw as mark } from './marks.js';
import words, { tiles } from './speller.js';

const INK = '#0d1524',
  IVORY = '#f0e3c4',
  ORANGE = '#ee4b0f',
  AMBER = '#f7a133',
  TEAL = '#0d4a48',
  HEAD = '"Unica One", "Trebuchet MS", sans-serif',
  BODY = 'Barlow, "Trebuchet MS", sans-serif';

const sheet = (w, h) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d')];
};
// the biggest size, up to `most`, at which it fits
const fits = (x, text, wide, most, font) => {
  x.font = `${most}px ${font}`;
  return Math.min(most, (most * wide) / Math.max(1, x.measureText(text).width));
};

/* how far every spot of the picture is from the nearest letter: the name, and the titles of the two pages of text */
export function signs(card, { word, titles }) {
  const { gl } = card,
    w = 384,
    h = 288,
    a = new Float32Array(w * h * 4).fill(9);
  const put = (c, text, cx, cy, wide, high, gap = 0.42) => {
    const t = write([text], { gap }),
      s = wide / t.box.w,
      d = distance(t.strokes.map((k) => k.map(([x, y]) => [cx + x * s, cy + y * high])));
    for (let j = 0; j < h; j++) {
      const y = ((j + 0.5) / h - 0.5) * 2;
      if (Math.abs(y - cy) > high / 2 + 0.4) continue;
      for (let i = 0; i < w; i++) {
        const x = ((i + 0.5) / w - 0.5) * 2.6667;
        if (Math.abs(x - cx) > wide / 2 + 0.5) continue;
        const o = (j * w + i) * 4 + c;
        a[o] = Math.min(a[o], d(x, y));
      }
    }
  };
  if (word) put(0, word, 0, 0, 1.9, 1, 0.3);
  else {
    const [first, ...rest] = (words.name ?? '').toUpperCase().split(' '),
      wide = (s) => Math.min(2.24, s.length * 0.415);
    if (first) put(0, first, 0, 0.5, wide(first), 0.62);
    if (rest.length) put(0, rest.join(' '), 0, -0.24, wide(rest.join(' ')), 0.62);
  }
  titles.forEach((title, i) => {
    const wide = Math.min(2.1, 0.3 + title.length * 0.163);
    if (title) put(2 + i, title.toUpperCase(), wide / 2 - 1.06, 0.632, wide, 0.2, 0.34);
  });
  const t = card.texture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, a);
  return t;
}

/* one letter for each block, eight in a row */
export function blocks() {
  const s = 128,
    [c, x] = sheet(s * 8, s);
  x.fillRect(0, 0, c.width, s);
  Object.assign(x, { fillStyle: '#fff', strokeStyle: '#fff', textAlign: 'center', lineJoin: 'round' });
  tiles.slice(0, 8).forEach(({ letter }, i) => {
    const size = fits(x, letter, s * 0.6, s * 0.84, BODY);
    x.font = `700 ${size}px ${BODY}`;
    x.lineWidth = s * 0.05;
    x.fillText(letter, s * (i + 0.5), s * 0.5 + size * 0.35);
    x.strokeText(letter, s * (i + 0.5), s * 0.5 + size * 0.35);
  });
  return c;
}

/* One sheet of poster paint. The round sign on the wall takes the square at
   the top. The name along the bottom goes on the puppet desk. */
export function caption(app) {
  const [c, x] = sheet(448, 560);
  const [paint, gold, ink] = {
    attract: ['#902618', '#ffca42', '#4a1123'],
    orbit: ['#302573', '#efaaee', '#1c1145'],
    pour: ['#154d72', '#7de4dc', '#102849'],
  }[app?.motion] ?? [TEAL, AMBER, INK];
  x.fillStyle = gold;
  x.fillRect(0, 0, 448, 560);
  const disk = (r, tint) => {
    x.fillStyle = tint;
    x.beginPath();
    x.arc(224, 224, r, 0, 7);
    x.fill();
  };
  disk(218, ink);
  disk(209, IVORY);
  disk(200, paint);
  x.strokeStyle = gold;
  x.lineWidth = 7;
  x.setLineDash([7, 12]);
  x.beginPath();
  x.arc(224, 224, 187, 0, 7);
  x.stroke();
  x.setLineDash([]);
  for (const [dy, col] of [
    [9, ink],
    [3, gold],
    [-3, '#fff5cf'],
  ]) {
    x.fillStyle = col;
    mark(x, app, 224, 224 + dy, 330);
  }
  x.fillStyle = ink;
  x.fillRect(0, 448, 448, 112);
  x.fillStyle = IVORY;
  x.fillRect(7, 455, 434, 98);
  x.fillStyle = paint;
  x.fillRect(12, 460, 424, 88);
  const text = app?.name ?? '',
    size = fits(x, text, 378, 74, HEAD);
  x.font = size + 'px ' + HEAD;
  x.fillStyle = '#fff5cf';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 224, 506);
  return c;
}

/* names on the weather map, each under its little picture */
export function map(places) {
  const [c, x] = sheet(1024, 768);
  Object.assign(x, { textAlign: 'center', lineJoin: 'round', strokeStyle: '#04101f', fillStyle: '#fff' });
  for (const { name, x: px, y: py } of places) {
    const at = [(px / 2.6667 + 0.5) * 1024, (0.5 - py / 2) * 768 + 106];
    x.font = `700 46px ${BODY}`;
    x.lineWidth = 13;
    x.strokeText(name, ...at);
    x.fillText(name, ...at);
  }
  return c;
}

/* what comes round when the picture slips: the two of them, off duty, and three words */
export function standby() {
  const [c, x] = sheet(768, 576);
  const round = (a, b, w, h, r, fill) => {
    x.fillStyle = fill;
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    x.fill();
  };
  x.fillStyle = TEAL;
  x.fillRect(0, 0, 768, 576);
  // stripes that run up to a tired sun
  for (let i = 0; i < 24; i += 2) {
    x.fillStyle = i % 4 ? '#0f5653' : '#125f5a';
    x.beginPath();
    x.moveTo(384, 258);
    x.arc(384, 258, 640, (i / 24) * Math.PI * 2, ((i + 1) / 24) * Math.PI * 2);
    x.fill();
  }
  x.fillStyle = AMBER;
  x.beginPath();
  x.arc(384, 258, 148, 0, 7);
  x.fill();
  // Botch, sideways, with his eyes shut
  x.save();
  x.translate(300, 320);
  x.rotate(-0.42);
  round(-14, -108, 7, 40, 3, INK);
  round(-24, -128, 26, 26, 6, AMBER);
  round(-92, -72, 184, 146, 44, ORANGE);
  round(-66, -46, 132, 88, 30, INK);
  round(-42, -4, 30, 8, 4, IVORY);
  round(12, -4, 30, 8, 4, IVORY);
  x.restore();
  // Fetch, a sock with nobody in it
  x.save();
  x.translate(494, 332);
  x.rotate(0.5);
  round(-50, -10, 82, 150, 30, IVORY);
  for (const y of [70, 102]) round(-50, y, 82, 16, 0, '#1c7a73');
  round(-58, 18, 98, 20, 10, ORANGE);
  round(-64, -74, 116, 92, 42, IVORY);
  round(-98, -36, 92, 48, 24, IVORY);
  round(-112, -34, 28, 24, 12, INK);
  round(-54, -58, 78, 36, 17, INK);
  round(-42, -43, 20, 6, 3, IVORY);
  round(-10, -43, 20, 6, 3, IVORY);
  round(26, -66, 34, 92, 17, '#1c7a73');
  x.restore();
  round(0, 398, 768, 178, 0, ORANGE);
  round(0, 398, 768, 10, 0, IVORY);
  x.fillStyle = IVORY;
  x.textAlign = 'center';
  x.font = `118px ${HEAD}`;
  x.fillText('Please stand by', 384, 516);
  return c;
}
