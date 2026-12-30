/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sixteen faces, once as they watch and once as they cheer. Only what lies on the skin is painted: eyes, brows, mouths,
// beards, glasses and rouge. The nose and the ears are solid.
import { SIDE } from './layers.js';

const INK = '#24140f';
const WHO = [
  { brow: 5, tash: 'handle' }, { lips: '#a8262c', lash: 1 }, { beard: '#2a1a14', brow: 6 }, { glasses: 1 },
  { lips: '#8e2436', lash: 1, dot: '#b3202a' }, { tash: 'broom', brow: 6 }, { child: 1 }, { beard: '#d9d2c4', tash: 'full', brow: 5, old: 1 },
  { lips: '#b43a34', lash: 1, spot: 1 }, { tash: 'thin', brow: 4 }, { brow: 7 }, { glasses: 1, tash: 'walrus', old: 1 },
  { child: 1, freckles: 1 }, { lips: '#93323a', lash: 1, dot: '#8c1f3d', old: 1 }, { monocle: 1, tash: 'handle' }, { lips: '#a02c2c', lash: 1, brow: 4 },
]; // prettier-ignore

export function* faces(c, joy) {
  const Q = SIDE / 4;
  for (let i = 0; i < 16; i++) {
    c.save();
    // the picture is turned over on its way to the card: row 0 lies at the bottom
    c.translate((i % 4) * Q, (3 - Math.floor(i / 4)) * Q);
    c.beginPath();
    c.rect(1, 1, Q - 2, Q - 2);
    c.clip();
    c.scale(Q / 128, Q / 128);
    one(c, WHO[i], joy, i);
    c.restore();
    if (i % 4 === 3) yield;
  }
}
function one(c, w, joy, i) {
  const line = (wide, colour, draw) => {
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = wide;
    c.strokeStyle = colour;
    c.beginPath();
    draw();
    c.stroke();
  };
  const blob = (x, y, r, q, colour, a = 0) => {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(x, y, r, q, a, 0, 7);
    c.fill();
  };
  const cheek = (x) => {
    const g = c.createRadialGradient(x, 76, 0, x, 76, 17);
    g.addColorStop(0, w.lips || w.child ? 'rgba(214,70,60,.5)' : 'rgba(190,70,50,.3)');
    g.addColorStop(1, 'rgba(200,70,50,0)');
    c.fillStyle = g;
    c.fillRect(x - 18, 56, 36, 40);
  };
  cheek(32);
  cheek(96);
  const eye = w.child ? 1.16 : 1;
  if (w.beard) {
    c.fillStyle = w.beard;
    c.beginPath();
    c.moveTo(12, 66);
    c.quadraticCurveTo(24, 84, 44, 84);
    c.quadraticCurveTo(64, 78, 84, 84);
    c.quadraticCurveTo(104, 84, 116, 66);
    c.lineTo(118, 128);
    c.lineTo(10, 128);
    c.fill();
    line(1.4, 'rgba(255,255,255,.18)', () => {
      for (let k = 0; k < 9; k++) (c.moveTo(24 + k * 10, 96 + (k % 2) * 6), c.lineTo(26 + k * 9.4, 122));
    });
  }
  // eyes: wide open before the train, nearly shut from laughing
  for (const s of [-1, 1]) {
    const x = 64 + s * 24,
      y = 52;
    blob(x, y + 1, 14.5 * eye, joy ? 13 : 13.5 * eye, 'rgba(60,20,10,.28)');
    if (joy && i % 3 === 0) line(5.4, INK, () => c.arc(x, y + 7, 11, Math.PI * 1.12, Math.PI * 1.88));
    else {
      blob(x, y, 12.4 * eye, 13 * eye, '#fff9ec');
      blob(x - s * 1.5, y - (joy ? 1.5 : 2.5), 7 * eye, 7.6 * eye, '#1c1210');
      blob(x - s * 1.5 - 2.6, y - 5.4, 2.6, 2.8, '#ffffff');
      if (w.old) line(4, 'rgba(80,40,30,.5)', () => c.arc(x, y + 1, 14, 0.5, 2.6));
      if (w.lash) {
        line(3.6, INK, () => c.arc(x, y, 13.4, Math.PI * 1.05, Math.PI * 1.95));
        line(2.6, INK, () => (c.moveTo(x + s * 11, y - 7), c.lineTo(x + s * 18, y - 13)));
      }
    }
    const high = joy ? 25 : 27,
      hair = w.old ? '#c9c0b4' : INK;
    line(w.lips || w.child ? 3 : (w.brow ?? 5), hair, () => {
      c.moveTo(x - 13, high + (s < 0 ? 4 : 2) + 2);
      c.quadraticCurveTo(x, high - 7, x + 13, high + (s < 0 ? 2 : 4) + 2);
    });
  }
  // the mouth
  const my = 95,
    lip = w.lips ?? '#8a3a30';
  if (joy) {
    c.fillStyle = '#4a1014';
    c.beginPath();
    c.moveTo(42, my - 6);
    c.quadraticCurveTo(64, my - 1, 86, my - 6);
    c.quadraticCurveTo(82, my + 21, 64, my + 21);
    c.quadraticCurveTo(46, my + 21, 42, my - 6);
    c.fill();
    c.fillStyle = '#fff4e2';
    c.beginPath();
    c.moveTo(45, my - 5);
    c.quadraticCurveTo(64, my, 83, my - 5);
    c.quadraticCurveTo(82, my + 3, 64, my + 4);
    c.quadraticCurveTo(46, my + 3, 45, my - 5);
    c.fill();
    blob(64, my + 15, 10, 5, '#d1545a');
    line(w.lips ? 4 : 2.6, lip, () => {
      c.moveTo(42, my - 6);
      c.quadraticCurveTo(64, my - 1, 86, my - 6);
      c.quadraticCurveTo(82, my + 21, 64, my + 21);
      c.quadraticCurveTo(46, my + 21, 42, my - 6);
    });
  } else if (i % 5 === 2 || i % 5 === 4 || w.child) {
    blob(64, my + 2, 8, 9.5, '#4a1014');
    line(w.lips ? 4.4 : 2.8, lip, () => c.ellipse(64, my + 2, 8, 9.5, 0, 0, 7));
  } else
    line(w.lips ? 5.5 : 3.8, lip, () => {
      c.moveTo(50, my);
      c.quadraticCurveTo(64, my + 8, 78, my);
    });
  const hair = w.old ? '#ded6c8' : '#2a1812';
  if (w.tash === 'handle')
    line(6.5, hair, () => {
      c.moveTo(64, 82);
      c.quadraticCurveTo(46, 82, 36, 90);
      c.quadraticCurveTo(27, 92, 27, 82);
      c.moveTo(64, 82);
      c.quadraticCurveTo(82, 82, 92, 90);
      c.quadraticCurveTo(101, 92, 101, 82);
    });
  if (w.tash === 'broom') line(12, hair, () => (c.moveTo(52, 82), c.lineTo(76, 82)));
  if (w.tash === 'thin')
    line(
      3.6,
      hair,
      () => (c.moveTo(44, 87), c.quadraticCurveTo(56, 80, 64, 83), c.quadraticCurveTo(72, 80, 84, 87)),
    );
  if (w.tash === 'walrus' || w.tash === 'full')
    line(
      13,
      hair,
      () => (c.moveTo(42, 90), c.quadraticCurveTo(52, 81, 64, 82), c.quadraticCurveTo(76, 81, 86, 90)),
    );
  if (w.glasses || w.monocle)
    for (const s of w.monocle ? [1] : [-1, 1]) {
      line(4, w.monocle ? '#d8a64a' : '#3a2016', () => c.arc(64 + s * 24, 52, 18, 0, 7));
      line(3, 'rgba(255,255,255,.6)', () => c.arc(64 + s * 24, 52, 14, Math.PI * 1.1, Math.PI * 1.4));
    }
  if (w.glasses) line(3.4, '#3a2016', () => (c.moveTo(46, 50), c.quadraticCurveTo(64, 44, 82, 50)));
  if (w.dot) blob(64, 22, 4.2, 4.2, w.dot);
  if (w.spot) blob(88, 84, 2, 2, INK);
  if (w.freckles)
    for (let k = 0; k < 8; k++)
      blob(28 + (k % 4) * 6 + (k > 3 ? 54 : 0), 72 + ((k * 7) % 9), 1.6, 1.6, '#a35a34');
}
