/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water lily that opens at night, the pads around it, and the moon moth that comes for it
import { random, sin, cos, PI, TAU, mix, wash, oval } from '../paintbox.js';

// a petal lies along x from its foot. `i` says which ring: the outer ones are green outside and pink at the tip
export function petal(c, long, wide, i = 0) {
  const inks = [['#e9f3cf', '#ffe3ea', '#e58bb0'], ['#fffbe6', '#ffeef0', '#f4a9c4'], ['#fff6c8', '#fffdf2', '#ffd3dc']][i], // prettier-ignore
    side = (s) => [long * 0.22, s * wide * 0.62, long * 0.68, s * wide * 0.66, long, s * 1.5];
  const shape = () => {
    c.beginPath();
    c.moveTo(0, -wide * 0.1);
    c.bezierCurveTo(...side(-1));
    const [a, b, d, e] = side(1);
    c.bezierCurveTo(d, e, a, b, 0, wide * 0.1);
    c.closePath();
  };
  shape();
  c.fillStyle = wash(c, 0, 0, long, 0, inks[0], inks[1], inks[1], inks[2]);
  c.fill();
  c.save();
  shape();
  c.clip();
  const r = random(7 + i);
  for (let k = -5; k <= 5; k++) {
    c.strokeStyle = k % 2 ? '#d98bb0' : '#ffffff';
    c.globalAlpha = k % 2 ? 0.34 : 0.6;
    c.lineWidth = 0.9 + r() * 0.8;
    c.beginPath();
    c.moveTo(4, k * wide * 0.016);
    c.quadraticCurveTo(long * 0.55, k * wide * 0.1, long * mix(0.8, 0.97, r()), k * wide * 0.02);
    c.stroke();
  }
  c.globalAlpha = 0.5;
  c.fillStyle = wash(c, 0, -wide * 0.4, 0, wide * 0.5, '#ffffff', '#ffffff00', '#c9709d');
  c.fillRect(0, -wide, long, wide * 2);
  c.restore();
  c.globalAlpha = 1;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 1.2;
  shape();
  c.stroke();
}
// a crown of golden threads round the seeds
export function heartOf(c) {
  const r = random(3);
  for (let ring = 0; ring < 3; ring++)
    for (let i = 0; i < 26; i++) {
      const a = mix(-PI * 0.96, -PI * 0.04, (i + r() * 0.7) / 26),
        k = mix(34, 50, r()) * (1 - ring * 0.2),
        x = cos(a) * k * 0.95,
        y = sin(a) * k + ring * 5;
      c.strokeStyle = ['#e8892a', '#ffb52e', '#ffd95a'][ring];
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(x * 0.22, 4 + ring * 3);
      c.quadraticCurveTo(x * 0.6, y * 0.5, x, y);
      c.stroke();
      oval(c, x, y, 3, 2.1, ['#ffcf4a', '#ffe27a', '#fff3b0'][ring], a);
    }
  oval(c, 0, 5, 17, 9, '#e8a33a');
  oval(c, 0, 3, 15, 7, '#ffdc6a');
}
export function pad(c, R, seed, ink = ['#1f6a4e', '#3f9a5c', '#b9e07a']) {
  const r = random(seed),
    cut = 0.22,
    from = r() * TAU,
    edge = () => {
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 0; i <= 60; i++) {
        const a = from + cut + (i / 60) * (TAU - 2 * cut),
          q = R * (0.97 + 0.018 * sin(a * 9 + seed));
        c.lineTo(cos(a) * q, sin(a) * q);
      }
      c.closePath();
    };
  edge();
  c.fillStyle = wash(c, -R, -R, R, R, ink[1], ink[0]);
  c.fill();
  c.save();
  edge();
  c.clip();
  c.strokeStyle = ink[2];
  for (let i = 0; i < 17; i++) {
    const a = from + cut + ((i + 0.5) / 17) * (TAU - 2 * cut);
    c.globalAlpha = 0.6;
    c.lineWidth = R * 0.016;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(cos(a) * R * 0.66, sin(a) * R * 0.66);
    c.moveTo(cos(a) * R * 0.66, sin(a) * R * 0.66);
    c.lineTo(cos(a + 0.09) * R, sin(a + 0.09) * R);
    c.moveTo(cos(a) * R * 0.66, sin(a) * R * 0.66);
    c.lineTo(cos(a - 0.09) * R, sin(a - 0.09) * R);
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  c.strokeStyle = '#d2688f';
  c.lineWidth = R * 0.03;
  edge();
  c.stroke();
  c.strokeStyle = ink[2];
  c.lineWidth = R * 0.012;
  c.stroke();
}
// cat's-tails and rushes at the side
export function rushes(c, h, seed) {
  const r = random(seed);
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * h * 0.035 + (r() - 0.5) * 9,
      top = -h * mix(0.55, 1, r()),
      lean = (r() - 0.5) * h * 0.2 + x * 0.5;
    c.strokeStyle = wash(c, 0, 0, 0, top, '#2f6a4a', '#69a850', '#c9e07a');
    c.lineWidth = mix(2.4, 5, r());
    c.beginPath();
    c.moveTo(x, 0);
    c.quadraticCurveTo(x, top * 0.6, x + lean, top);
    c.stroke();
    if (i % 4 === 1) {
      c.strokeStyle = '#7a4a34';
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(x + lean * 0.72, top * 0.86);
      c.lineTo(x + lean * 0.95, top * 0.98);
      c.stroke();
      c.strokeStyle = '#c98a5a';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(x + lean * 0.72 - 2, top * 0.86);
      c.lineTo(x + lean * 0.95 - 2, top * 0.98);
      c.stroke();
    }
  }
}

/* ---- the moth ---- */
// one side of it, from the body to the right: a fore wing, a hind wing with its long tail
export function wing(c) {
  const eye = (x, y, k) => {
    oval(c, x, y, 6 * k, 5 * k, '#e0607a');
    oval(c, x, y, 4.4 * k, 3.6 * k, '#ffe89a');
    oval(c, x, y + 0.4, 2.2 * k, 2 * k, '#4a2a5a');
  };
  c.beginPath();
  c.moveTo(1, 4);
  c.bezierCurveTo(20, 6, 40, 14, 44, 30);
  c.bezierCurveTo(47, 48, 38, 62, 47, 92);
  c.bezierCurveTo(50, 104, 38, 106, 35, 94);
  c.bezierCurveTo(26, 66, 14, 56, 1, 20);
  c.fillStyle = wash(c, 0, 0, 30, 96, '#dcffcf', '#a9ecb0', '#7fd3a8');
  c.fill();
  c.beginPath();
  c.moveTo(0, -4);
  c.bezierCurveTo(18, -30, 48, -46, 78, -44);
  c.bezierCurveTo(74, -20, 58, 6, 40, 16);
  c.bezierCurveTo(24, 20, 8, 14, 0, 8);
  c.fillStyle = wash(c, 0, -20, 70, 0, '#e9ffd8', '#bdf3b4', '#92dfae');
  c.fill();
  c.strokeStyle = '#d2688f';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -4);
  c.bezierCurveTo(18, -30, 48, -46, 78, -44);
  c.stroke();
  c.strokeStyle = '#f6ffe9';
  c.globalAlpha = 0.7;
  c.lineWidth = 1;
  c.beginPath();
  for (const [x, y] of [[70, -36], [62, -14], [46, 8]]) { c.moveTo(2, 0); c.quadraticCurveTo(28, -14, x, y); } // prettier-ignore
  for (const [x, y] of [[40, 34], [41, 74], [30, 62]]) { c.moveTo(2, 10); c.quadraticCurveTo(24, 24, x, y); } // prettier-ignore
  c.stroke();
  c.globalAlpha = 1;
  eye(42, -18, 1);
  eye(28, 26, 0.85);
}
export function moth(c) {
  oval(c, 0, 10, 6, 17, '#f4f0dc');
  oval(c, 0, -5, 8, 9, '#fffbea');
  for (let i = 0; i < 5; i++) oval(c, 0, 4 + i * 5, 5 - i * 0.5, 1.2, '#d8b8a0');
  oval(c, 0, -14, 5, 4.6, '#fff6dc');
  for (const s of [-1, 1]) {
    oval(c, s * 3.4, -14, 1.7, 2, '#3a2a4a');
    c.strokeStyle = '#e0a45a';
    c.lineWidth = 1.3;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const x = s * (3 + i * 2.2),
        y = -18 - i * 1.7 + i * i * 0.14;
      c.moveTo(x, y);
      c.lineTo(x + s * 1.4, y - 5);
      c.moveTo(x, y);
      c.lineTo(x + s * 3.6, y + 2.6);
    }
    c.moveTo(s * 2, -17);
    c.quadraticCurveTo(s * 10, -29, s * 20, -26);
    c.stroke();
  }
}
