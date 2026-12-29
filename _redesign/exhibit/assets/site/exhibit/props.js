/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What they carry, and what is painted on things: the guide's stick and sign, the ceiling.
import { gl, paperLimit } from './gl.js';
import { Mason, M } from './mason.js';
import { rng, noise } from './clay.js';
import { font, loaded } from '../faces.js';
await loaded;
const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2));
export const PAPER = 13;
export const stick = () => {
  const b = new Mason();
  b.as(M.wood, lin('#6b3f22'), 0.6).tube(
    [
      [0, -0.32, 0, 0.011],
      [0, 0.2, 0, 0.0095],
      [0, 0.62, 0, 0.007],
    ],
    { seg: 10 },
  );
  b.as(M.bone, lin('#efe2c4'), 0.6).tube(
    [
      [0, 0.615, 0, 0.0072],
      [0, 0.655, 0, 0.0066],
      [0, 0.668, 0, 0.001],
    ],
    { seg: 10 },
  );
  return b.done();
};
export const sign = () => {
  const b = new Mason();
  b.as(M.wood, lin('#4d2f1b'), 0.5).tube(
    [
      [0, -1.3, 0, 0.013],
      [0, 0.02, 0, 0.012],
    ],
    { seg: 10 },
  );
  const w = 0.27,
    h = 0.2;
  b.box(-w - 0.02, 0, -0.012, w + 0.02, 0.022, 0.012)
    .box(-w - 0.02, 2 * h, -0.012, w + 0.02, 2 * h + 0.022, 0.012)
    .box(-w - 0.02, 0, -0.012, -w, 2 * h, 0.012)
    .box(w, 0, -0.012, w + 0.02, 2 * h, 0.012);
  b.as(PAPER, [1, 1, 1], 0.1).face(
    [
      [-w, 0.02, 0],
      [w, 0.02, 0],
      [w, 2 * h, 0],
      [-w, 2 * h, 0],
    ],
    { n: [0, 0, 1] },
  );
  return b.done();
};
export const book = () => {
  const b = new Mason();
  b.as(M.wood, lin('#5a1d1a'), 0.4).box(-0.075, -0.1, -0.012, 0.075, 0.1, 0.0);
  b.as(M.plain, lin('#eadcb8'), 0.1).box(-0.068, -0.092, 0, 0.068, 0.092, 0.01);
  b.as(M.wood, lin('#4a3422'), 0.1);
  for (let i = 0; i < 7; i++)
    b.box(-0.052, 0.065 - i * 0.021, 0.0101, 0.02 + ((i * 37) % 30) / 1000, 0.068 - i * 0.021, 0.0106);
  return b.done();
};
export const pencil = () => {
  const b = new Mason();
  b.as(M.wood, lin('#c9862c'), 0.5).tube(
    [
      [0, 0.12, 0, 0.0055],
      [0, -0.05, 0, 0.0055],
    ],
    { seg: 6 },
  );
  b.as(M.plain, lin('#e4c896'), 0.1).tube(
    [
      [0, -0.05, 0, 0.0055],
      [0, -0.068, 0, 0.0008],
    ],
    { seg: 6 },
  );
  return b.done();
};
export function picture(w, h, draw) {
  const c = document.createElement('canvas');
  const scale = Math.min(1, paperLimit / Math.max(w, h));
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const brush = c.getContext('2d');
  brush.scale(c.width / w, c.height / h);
  draw(brush, w, h);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  c.width = c.height = 1;
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return t;
}
// the guide's sign, seen from behind: the paper lets the ink through, the wrong way round
export const signPaint = (name) =>
  picture(512, 384, (c, w, h) => {
    const r = rng(4);
    c.translate(w, 0);
    c.scale(-1, 1);
    c.fillStyle = '#d9c092';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? '120,80,40' : '250,235,200'},${0.05 * r()})`;
      const s = 4 + r() * 50;
      c.beginPath();
      c.ellipse(r() * w, r() * h, s, s * 0.4, r() * 3, 0, 7);
      c.fill();
    }
    c.fillStyle = c.strokeStyle = 'rgba(70,32,18,.78)';
    c.textAlign = 'center';
    let s = 62;
    do {
      c.font = font(s, 700);
      s -= 3;
    } while (c.measureText(name).width > w * 0.86);
    c.fillText(name, w / 2, 74);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(60, 98);
    c.lineTo(w - 60, 98);
    c.stroke();
    // their drawing of what is in the case: right in every part, and upside down
    c.save();
    c.translate(w / 2, 236);
    c.rotate(Math.PI);
    c.lineWidth = 9;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.arc(0, -72, 27, 0, 7);
    c.moveTo(0, -44);
    c.lineTo(0, 28);
    c.moveTo(0, 28);
    c.lineTo(-26, 96);
    c.lineTo(-44, 98);
    c.moveTo(0, 28);
    c.lineTo(28, 96);
    c.lineTo(46, 98);
    c.moveTo(-54, 6);
    c.lineTo(-30, -24);
    c.lineTo(0, -34);
    c.lineTo(32, -26);
    c.lineTo(58, 4);
    c.stroke();
    c.beginPath();
    c.arc(-9, -76, 3.4, 0, 7);
    c.arc(10, -76, 3.4, 0, 7);
    c.fill();
    c.lineWidth = 5;
    c.beginPath();
    c.arc(0, -68, 12, 0.3, 2.8);
    c.stroke();
    c.restore();
    c.lineWidth = 4;
    for (const [x, y, X, Y] of [
      [96, 160, 196, 186],
      [100, 262, 206, 236],
      [416, 176, 322, 210],
      [414, 300, 306, 300],
    ]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      const a = Math.atan2(Y - y, X - x);
      c.moveTo(X, Y);
      c.lineTo(X - 15 * Math.cos(a - 0.5), Y - 15 * Math.sin(a - 0.5));
      c.moveTo(X, Y);
      c.lineTo(X - 15 * Math.cos(a + 0.5), Y - 15 * Math.sin(a + 0.5));
      c.stroke();
      c.lineWidth = 3;
      const s = x < 250 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x + s * 8, y - 12 + k * 12);
        for (let j = 1; j < 8; j++) c.lineTo(x + s * (8 + j * (7 - k)), y - 12 + k * 12 + (r() - 0.5) * 7);
        c.stroke();
      }
      c.lineWidth = 4;
    }
  });
// two bays of painted vault: evening clouds, and a few large soft persons at home among them
export const vaultPaint = () =>
  picture(1024, 1024, (c, w, h) => {
    const r = rng(19),
      g = c.createLinearGradient(0, 0, w, 0);
    for (const [k, v] of [
      [0, '#c79a6b'],
      [0.14, '#8f8f86'],
      [0.32, '#31586a'],
      [0.5, '#1c3d55'],
      [0.68, '#31586a'],
      [0.86, '#8f8f86'],
      [1, '#c79a6b'],
    ])
      g.addColorStop(k, v);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const dab = (x, y, a, b, t, col) => {
      c.fillStyle = col;
      for (const dy of [-h, 0, h]) {
        c.beginPath();
        c.ellipse(x, y + dy, a, b, t, 0, 7);
        c.fill();
      }
    };
    for (let i = 0; i < 1700; i++) {
      const x = r() * w,
        y = r() * h,
        e = Math.abs(x / w - 0.5) * 2,
        n = noise(x / 150, y / 150, 3);
      if (n < 0.56 - e * 0.12) continue;
      const k = (n - 0.5) * 3,
        s = 14 + r() * 46,
        lit = r();
      dab(
        x,
        y,
        s,
        s * 0.45,
        r() * 0.8 - 0.4,
        `rgba(${lit < 0.5 ? '236,201,150' : lit < 0.8 ? '205,140,110' : '120,112,130'},${0.1 + 0.16 * k})`,
      );
    }
    for (let i = 0; i < 90; i++) {
      const x = w * (0.22 + 0.56 * r()),
        y = r() * h;
      dab(x, y, 2.4, 2.4, 0, '#e8c472');
    }
    const figure = (x, y, s, f, robe, skin) => {
      c.save();
      c.translate(x, y);
      c.scale(s * f, s);
      c.rotate(Math.PI / 2);
      for (let i = 0; i < 46; i++) {
        const t = i / 46;
        c.fillStyle = `rgba(${robe.map((v) => Math.round(v * (0.7 + 0.5 * r()))).join()},.5)`;
        c.beginPath();
        c.ellipse(
          -20 + t * 130 + r() * 14,
          20 + Math.sin(t * 3) * 34 + r() * 20,
          40 - t * 20,
          13 + r() * 10,
          0.5 + r() * 0.7,
          0,
          7,
        );
        c.fill();
      }
      c.fillStyle = `rgb(${skin})`;
      c.beginPath();
      c.ellipse(-44, -8, 30, 38, -0.3, 0, 7);
      c.fill();
      c.lineWidth = 15;
      c.lineCap = 'round';
      c.strokeStyle = `rgb(${skin})`;
      c.beginPath();
      c.moveTo(-20, 12);
      c.quadraticCurveTo(-30, -60, -8, -112);
      c.stroke();
      c.lineWidth = 7;
      for (const a of [-0.4, 0, 0.4]) {
        c.beginPath();
        c.moveTo(-8, -112);
        c.lineTo(-8 + Math.sin(a) * 22 + 3, -112 - Math.cos(a) * 24);
        c.stroke();
      }
      c.fillStyle = 'rgba(40,25,20,.8)';
      c.beginPath();
      c.arc(-52, -14, 4, 0, 7);
      c.arc(-34, -20, 4, 0, 7);
      c.fill();
      c.restore();
    };
    figure(w * 0.355, h * 0.26, 1.25, -1, [150, 50, 40], '214,176,140');
    figure(w * 0.645, h * 0.26, 1.25, 1, [44, 92, 96], '168,176,170');
    figure(w * 0.4, h * 0.76, 1.1, 1, [176, 130, 50], '190,150,170');
    figure(w * 0.66, h * 0.74, 1.15, -1, [96, 56, 86], '224,190,140');
  });
