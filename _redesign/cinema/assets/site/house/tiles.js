/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is painted, once, before the doors open: plaster scrolls, damask, wood, linen, iron, faces, and the painted
// boards of the film. Each is one layer of a stack on the card, SIDE dots wide. In a relief the last number is how high it
// stands. In a painted board and a face it says where there is paint.
import { font } from '../faces.js';
import { nameRows } from '../words.js';
import { TAU, luck, mix } from './sums.js';
import { faces } from './faces16.js';
import { flats } from './flats.js';
import {
  ABC,
  LETTERS,
  CHEER,
  DAMASK,
  FACES,
  IRON,
  LAYERS,
  LINEN,
  PLAIN,
  RAYS,
  SCROLL,
  SIDE,
  SIGNS,
  WOOD,
} from './layers.js';

const grey = (v) => `rgb(${v * 255},${v * 255},${v * 255})`;
// a raised line with a round back, as if it was pressed out of a bag of plaster
export function cord(c, draw, wide, low = 0.42, high = 1) {
  c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 8; i++) {
    const k = i / 7;
    c.lineWidth = Math.max(0.6, wide * Math.sqrt(1 - k * k * 0.98));
    c.strokeStyle = grey(mix(low, high, Math.sin((k * Math.PI) / 2)));
    c.beginPath();
    draw(c);
    c.stroke();
  }
}
// a leaf that swells and ends in a point, with a vein
function leaf(c, x, y, a, l, w, low = 0.45, high = 0.95) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  for (let i = 0; i < 7; i++) {
    const k = i / 6,
      q = w * (1 - k * 0.9);
    c.fillStyle = grey(mix(low, high, Math.sqrt(k)));
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(l * 0.25, -q, l * 0.7, -q * 0.9, l * (1 - k * 0.12), 0);
    c.bezierCurveTo(l * 0.7, q * 0.9, l * 0.25, q, 0, 0);
    c.fill();
  }
  c.strokeStyle = grey(low);
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(2, 0);
  c.lineTo(l * 0.85, 0);
  c.stroke();
  c.restore();
}
const curl = (c, x, y, r, from, turns, dir) => {
  for (let i = 0; i <= 40; i++) {
    const k = i / 40,
      a = from + dir * k * turns * TAU,
      q = r * (1 - k * 0.86);
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
};

const S = SIDE;
const relief = {
  [PLAIN](c) {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, S, S);
  },
  // a frieze that runs on from left to right: a vine with leaves
  [SCROLL](c) {
    c.fillStyle = grey(0.3);
    c.fillRect(0, 0, S, S);
    for (const dx of [-S, 0, S]) {
      c.save();
      c.translate(dx, 0);
      for (const [i, up] of [
        [0, 1],
        [1, -1],
      ]) {
        const x = S * (0.25 + i * 0.5),
          y = S * 0.5 + up * S * 0.02;
        for (let k = 0; k < 7; k++) {
          const a = up * (-2.6 + k * 0.55);
          leaf(c, x + Math.cos(a) * 96, y + Math.sin(a) * 96, a + up * 0.55, 92 - k * 5, 25, 0.36, 0.8);
        }
        cord(c, (q) => curl(q, x, y, 118, up * Math.PI, 1.9, up), 30, 0.4, 1);
        for (let k = 0; k < 6; k++) leaf(c, x, y, k * (TAU / 6), 40, 12, 0.5, 1);
        cord(c, (q) => q.arc(x, y, 8, 0, 7), 14, 0.6, 1);
      }
      for (let k = 0; k < 3; k++) {
        leaf(c, S * 0.5, S * 0.5, -1.57 + (k - 1) * 0.5, 190, 26, 0.36, 0.86);
        leaf(c, 0, S * 0.5, 1.57 + (k - 1) * 0.5, 190, 26, 0.36, 0.86);
      }
      c.restore();
    }
    for (const y of [16, S - 16]) cord(c, (q) => (q.moveTo(-20, y), q.lineTo(S + 20, y)), 26, 0.4, 0.9);
  },
  // cloth on the walls, and woven into the curtain
  [DAMASK](c) {
    c.fillStyle = grey(0.42);
    c.fillRect(0, 0, S, S);
    const one = (x, y) => {
      c.save();
      c.translate(x, y);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        cord(c, (q) => (q.moveTo(0, -150), q.bezierCurveTo(90, -110, 118, -20, 92, 60), q.bezierCurveTo(76, 110, 30, 128, 0, 160)), 13, 0.45, 0.72); // prettier-ignore
        for (let k = 0; k < 6; k++)
          leaf(c, 6 + k * 5, 70 - k * 30, -0.95 + k * 0.12, 74 - k * 7, 15, 0.46, 0.74);
        leaf(c, 0, 110, 0.6, 70, 15, 0.46, 0.7);
        c.restore();
      }
      leaf(c, 0, 20, -1.57, 120, 22, 0.46, 0.8);
      c.restore();
    };
    for (const [x, y] of [[S / 4, S / 4], [S * 0.75, S * 0.75], [S / 4, S * 1.25], [S * 0.75, -S / 4]]) one(x, y); // prettier-ignore
  },
  [WOOD](c) {
    c.fillStyle = grey(0.6);
    c.fillRect(0, 0, S, S);
    for (let p = 0; p < 4; p++) {
      const y0 = (p * S) / 4;
      c.save();
      c.beginPath();
      c.rect(0, y0, S, S / 4);
      c.clip();
      c.fillStyle = grey(0.56 + 0.1 * luck(p));
      c.fillRect(0, y0, S, S / 4);
      const kx = S * luck(p + 9),
        ky = y0 + S * (0.06 + 0.13 * luck(p + 4));
      for (let i = 0; i < 26; i++) {
        c.strokeStyle = `rgba(20,12,6,${0.1 + 0.2 * luck(i + p * 31)})`;
        c.lineWidth = 0.8 + 1.8 * luck(i * 3 + p);
        c.beginPath();
        for (let x = 0; x <= S; x += 16) {
          const base = y0 + (i / 26) * (S / 4),
            d =
              Math.exp(-(((x - kx) / 60) ** 2)) *
              18 *
              Math.sign(base - ky || 1) *
              Math.exp(-Math.abs(base - ky) / 40);
          c.lineTo(x, base + d + Math.sin((x / S) * TAU * 2 + p) * 2.5);
        }
        c.stroke();
      }
      c.fillStyle = 'rgba(10,5,2,.45)';
      c.beginPath();
      c.ellipse(kx, ky, 8, 4.5, 0, 0, 7);
      c.fill();
      c.fillStyle = grey(0.12);
      c.fillRect(0, y0, S, 3.4);
      c.restore();
    }
  },
  [LINEN](c) {
    c.fillStyle = grey(0.86);
    c.fillRect(0, 0, S, S);
    for (let i = 0; i < 128; i++) {
      c.fillStyle = `rgba(60,40,20,${0.05 + 0.13 * luck(i)})`;
      c.fillRect(i * 4, 0, 1.4, S);
      c.fillStyle = `rgba(255,250,235,${0.08 + 0.16 * luck(i + 50)})`;
      c.fillRect(0, i * 4 + 2, S, 1.5);
    }
  },
  // boiler plate with its rivets
  [IRON](c) {
    c.fillStyle = grey(0.62);
    c.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${luck(i) > 0.5 ? '255,255,255' : '0,0,0'},${0.05 * luck(i + 7)})`;
      const r = 6 + 34 * luck(i + 3);
      c.beginPath();
      c.arc(S * luck(i + 1), S * luck(i + 2), r, 0, 7);
      c.fill();
    }
    c.fillStyle = grey(0.36);
    c.fillRect(0, 0, S, 5);
    c.fillRect(0, 0, 5, S);
    for (let i = 0; i < 16; i++)
      for (const [x, y] of [
        [i * 32 + 16, 22],
        [22, i * 32 + 16],
      ])
        // prettier-ignore
        for (let k = 0; k < 6; k++) {
          c.fillStyle = grey(mix(0.4, 1, Math.sqrt(k / 5)));
          c.beginPath();
          c.arc(x, y, 8.5 * (1 - k / 7), 0, 7);
          c.fill();
        }
  },
  // the ceiling, and the fan over the arch: ribs that come out of one point below the middle
  [RAYS](c) {
    c.fillStyle = grey(0.35);
    c.fillRect(0, 0, S, S);
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      cord(c, (q) => (q.moveTo(S / 2 + Math.cos(a) * 70, S + Math.sin(a) * 70), q.lineTo(S / 2 + Math.cos(a) * 800, S + Math.sin(a) * 800)), i % 2 ? 10 : 22, 0.4, 0.95); // prettier-ignore
    }
    for (const r of [70, 230, 246, 400, 410]) cord(c, (q) => q.arc(S / 2, S, r, Math.PI, TAU), 12, 0.45, 1);
    for (let i = 0; i < 24; i++) {
      const a = Math.PI + ((i + 0.5) / 24) * Math.PI;
      leaf(c, S / 2 + Math.cos(a) * 250, S + Math.sin(a) * 250, a, 130, 13, 0.42, 0.9);
    }
  },
};

// words and numbers on brass and boards
function signs(c) {
  const word = (text, x, y, size, fill, face = font(size)) => {
    c.font = face;
    c.fillStyle = fill;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y);
  };
  c.clearRect(0, 0, S, S);
  // for the front of the engine
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#ffe9a6');
  g.addColorStop(0.5, '#d99a3a');
  g.addColorStop(1, '#8a4d18');
  c.fillStyle = g;
  c.beginPath();
  c.arc(128, 128, 122, 0, 7);
  c.fill();
  c.fillStyle = '#5d0f14';
  c.beginPath();
  c.arc(128, 128, 104, 0, 7);
  c.fill();
  const letters = nameRows.map((r) => r[0] ?? '').join('');
  word(letters, 128, 136, 122, '#ffe2a0');
  // numbers for the seats
  c.fillStyle = '#e9b95c';
  c.beginPath();
  c.ellipse(384, 128, 118, 84, 0, 0, 7);
  c.fill();
  word('26', 384, 136, 112, '#3a1608');
  c.fillStyle = '#171318';
  c.fillRect(0, 256, 512, 256);
  for (let i = -2; i < 10; i++) {
    c.fillStyle = i % 2 ? '#efe6cf' : '#1b161b';
    c.beginPath();
    c.moveTo(i * 64, 256);
    c.lineTo(i * 64 + 64, 256);
    c.lineTo(i * 64 + 96, 326);
    c.lineTo(i * 64 + 32, 326);
    c.fill();
  }
}

// height and colour in one: what lies deep is darker
function raise(c, low = 0.55) {
  const img = c.getImageData(0, 0, S, S),
    d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const h = d[i],
      k = 255 * low + h * (1 - low);
    d[i + 3] = Math.max(1, h);
    d[i] = d[i + 1] = d[i + 2] = Math.min(255, k * 1.12);
  }
  return img;
}

// a sheet of capitals, white, for whatever has to spell something
function letters(c) {
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  [...ABC].forEach((q, i) => {
    const x = ((i % 6) + 0.5) * (S / 6),
      y = (Math.floor(i / 6) + 0.5) * (S / 7);
    let size = 74;
    c.font = font(size);
    const m = c.measureText(q);
    size *= Math.min(1, 62 / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft));
    c.font = font(size);
    const n = c.measureText(q);
    c.fillText(q, x, y + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2);
  });
}
export function* tiles(kit) {
  const { gl } = kit,
    t = kit.texture(true, gl.LINEAR, gl.TEXTURE_2D_ARRAY),
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, S, S, LAYERS);
  const send = (i, from) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, from);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  };
  for (const [i, paint] of Object.entries(relief)) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    paint(c);
    yield;
    send(+i, +i === PLAIN ? c.getImageData(0, 0, S, S) : raise(c, +i === WOOD || +i === LINEN ? 0 : 0.5));
    yield;
  }
  for (const [i, paint] of [
    [FACES, (q) => faces(q, 0)],
    [CHEER, (q) => faces(q, 1)],
    [SIGNS, signs],
    [LETTERS, letters],
    ...flats,
  ]) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, S, S);
    const steps = paint(c);
    if (steps?.next) while (!steps.next().done) yield;
    yield;
    send(i, c.getImageData(0, 0, S, S));
    yield;
  }
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  canvas.width = canvas.height = 1;
  return t;
}
