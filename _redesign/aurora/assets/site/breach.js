/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A humpback rolls onto its side. The flippers pivot at the shoulder.
// The folds in its throat continue back to the hinge of the jaw.
import { paper, oval, brush, line, bloom, wash, sin, random } from './paintbox.js';

const deep = '#031431',
  rim = '#77aac7';
const box = (w, h, x, y, k, fn) =>
  paper(
    w,
    h,
    (c) => {
      c.translate(x, y);
      fn(c);
    },
    k,
  );
const outline = new Path2D(
  'M-295 255C-277 168 -252 29 -236 -33L-254 -91Q-235 -94 -209 -77C-147 -173 2 -290 143 -287Q257 -284 299 -244Q314 -231 311 -214Q308 -179 266 -133C209 -67 156 -42 88 -11C19 19 -30 38 -77 91L-190 242L-277 318Z',
);

function skin(c) {
  const r = random(112);
  c.save();
  c.clip(outline);
  brush(
    c,
    'M-246 -24Q-81 -176 116 -255C194 -272 244 -266 253 -255C107 -244 78 -180 5 -140C-78 -91 -199 -12 -258 66Z',
    wash(c, -211, 48, -118, -112, '#5c829608', '#6b97af22', '#90aac322'),
  );
  for (let i = 0; i < 2140; i++) {
    const x = -312 + 633 * r(),
      y = -287 + 562 * r();
    const size = r() ** 4 * 4 + 0.3;
    oval(c, x, y, size * 1.43, size, r() > 0.5 ? '#76d8f416' : '#06183d48', -0.71);
  }
  c.restore();
}
function throat(c) {
  const mouth = 'M-35 -40C3 -91 31 -120 104 -137Q212 -160 310 -232C319 -183 274 -106 123 -28Q36 15 -60 81Z';
  brush(
    c,
    mouth,
    wash(c, 26, -117, 97, -17, '#8cb8c3', '#4f869e', '#244b65', '#5993ab', '#a7dce0'),
    deep,
    1.55,
  );
  c.save();
  c.clip(new Path2D(mouth));
  for (let i = 0; i < 22; i++) {
    const x = -52 + i * 14;
    c.beginPath();
    c.moveTo(x, 80);
    c.bezierCurveTo(38 + i * 12, -124 + i * 7, 229 + i * 7, -96 + i * 6, 339 + i, -249 + i * 2);
    c.strokeStyle = '#0f3752e1';
    c.lineWidth = 4.3;
    c.stroke();
    c.save();
    c.translate(0, 1.1);
    c.strokeStyle = '#b8e3ed99';
    c.lineWidth = 1.61;
    c.stroke();
    c.restore();
  }
  c.restore();
  line(c, 'M-9 -75Q34 -123 110 -141Q223 -165 309 -233', deep, 10);
  line(c, 'M-22 -61Q28 -116 111 -138Q224 -162 310 -231', '#769eb7', 2.8);
}
function tubercles(c) {
  const r = random(108);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 10; i++) {
      const x = 79 + i * 21.5 + r() * 4 - 24 * j;
      const y = -285 + 0.00171 * (x - 136) ** 2 + 21 * j + r() * 4;
      const w = 3 + r() * 4;
      oval(
        c,
        x,
        y,
        w * 1.12,
        w,
        bloom(c, x - w * 0.3, y - w * 0.66, w * 1.56, '#d1eeea', '#498199', '#061936'),
        0.28,
      );
      oval(c, x + 3, y - 2, w * 0.6, w * 0.15, '#c4dfed', 0.19);
    }
  }
}
function eye(c, x, y, k = 1) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.rotate(-0.39);
  oval(c, 0, -1, 30, 14, bloom(c, 2, -3, 24, '#466879', '#061831'));
  oval(c, 0, -1, 15, 13, '#90c5cf');
  oval(c, 0, 0, 13, 12, deep);
  oval(c, 4, -5, 4.6, 3.27, '#ecffff');
  line(c, 'M-21 9 Q-2 22 22 8', '#52778e', 3);
  line(c, 'M-18 -11 Q-2 -21 25 -9', '#92c8d8', 3);
  c.restore();
}
function fin(c) {
  const edge =
    'M-19 30 Q-33 -4 -2 -21Q42 -42 92 4C114 61 187 117 254 139Q268 145 252 158C173 199 102 154 58 108Q50 107 43 99L31 77L23 72L11 51Z';
  brush(c, edge, wash(c, 115, 32, 54, 122, '#1a3b57', '#092038', '#4c7994', '#bbd5d9', '#dcf5f8'), deep, 2.4);
  line(c, 'M-6 12Q85 69 142 120Q203 159 254 150', '#89c4cb', 2);
  for (let i = 0; i < 8; i++) {
    const q = i * 15,
      x = 69 + q,
      y = 111 + q * 0.96 - q * q * 0.0044;
    oval(c, x, y, 10, 5.1, i % 2 ? '#d5f4ed' : '#c3e2e5', 1.1 - 0.011 * q);
  }
}
function whale(c) {
  brush(
    c,
    outline,
    wash(c, -197, -170, -4, 57, '#97c2d5', '#2d5f80', '#0d3153', '#06203a', '#051329', '#173952', '#447497'),
    deep,
    2.3,
  );
  skin(c);
  line(c, 'M-207 -77Q-128 -194 -9 -244Q102 -304 220 -277', rim, 4);
  throat(c);
  tubercles(c);
  eye(c, 29, -141);
  line(c, 'M-134 -66Q-88 -104 -44 -119', '#5d869d', 2.8);
  for (let j = 0; j < 7; j++) {
    const x = -81 - 18 * j;
    line(c, 'M' + x + ' -17q17 -8 20 -18', '#94b9d185', 2);
  }
  oval(c, -63, -208, 24, 6, deep, -0.45, rim, 1.3);
}
export function humpback(d) {
  return {
    whale: box(663, 653, 316, 313, d, whale),
    wing: box(311, 239, 39, 47, d, fin),
  };
}
export function breach(c, b, t, pulse) {
  const a = -0.013 - 0.06 * sin(0.87 * t) - 0.31 * pulse;
  c.save();
  c.translate(-58, 25 - 17 * sin(t * 0.87) - 68 * pulse);
  c.rotate(a);
  c.save();
  c.translate(65, -27);
  c.scale(0.81, -0.63);
  c.rotate(0.17 * sin(2.8 * t) + 0.28 * pulse);
  c.drawImage(b.wing, -39, -47, 311, 239);
  c.restore();
  c.drawImage(b.whale, -316, -313, 663, 653);
  c.save();
  c.translate(-101, -28);
  c.rotate(-0.41 + 0.22 * sin(t * 1.73) - 0.18 * pulse);
  c.drawImage(b.wing, -39, -47, 311, 239);
  c.restore();
  c.restore();
}
