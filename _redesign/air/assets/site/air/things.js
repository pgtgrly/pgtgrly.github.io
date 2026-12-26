/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things nobody can see. Each is a picture of warmth only: red for how warm it is, green for how cold. No outline, no colour, no light of their own.
import { write } from '../kit/strokes.js';
import { draw } from '../kit/mascot-flat.js';
import { picture } from './gl.js';
const sheet = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = Math.max(4, Math.round(w));
  c.height = Math.max(4, Math.round(h));
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  x.lineCap = x.lineJoin = 'round';
  f(x, c.width, c.height);
  return c;
};
const hot = (v) => `rgb(${Math.round(v * 255)},0,0)`,
  cold = (v) => `rgb(0,${Math.round(v * 255)},0)`,
  NONE = '#000';
// a warm wire bent into words
export function wires(
  x,
  lines,
  box,
  { fat = 0.1, tone = hot(1), lead = 1.42, gap = 0.3, stretch = 1.25 } = {},
) {
  const t = write(lines, { height: 1, gap, lead }),
    W = t.box.w + fat,
    H = 1 + (lines.length - 1) * lead + fat,
    sx = Math.min(box[2] / W, (box[3] / H) * stretch),
    sy = Math.min(box[3] / H, sx * stretch),
    cx = box[0] + box[2] / 2,
    cy = box[1] + box[3] / 2;
  x.strokeStyle = tone;
  x.lineWidth = fat * Math.min(sx, sy);
  for (const s of t.strokes) {
    x.beginPath();
    s.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](cx + u * sx, cy - v * sy));
    x.stroke();
  }
}
export const name =
  (lines, fat, stretch = 1.25) =>
  (w, h) =>
    sheet(w, h, (x) => wires(x, lines, [w * 0.01, h * 0.03, w * 0.98, h * 0.94], { fat, stretch, gap: 0.4 }));

const BOMB = [
  'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
  'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
];
const FUSE =
    'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
  CRACK = 'M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z',
  SPARK =
    'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z';
export const bomb = (w, h) =>
  sheet(w, h, (x) => {
    const s = Math.min(w / 48, h / 50);
    x.translate((w - 48 * s) / 2, h - 50 * s);
    x.scale(s, s);
    x.translate(-9, -5);
    x.fillStyle = hot(0.78);
    for (const p of BOMB) x.fill(new Path2D(p));
    x.fill(new Path2D(FUSE));
    x.fillStyle = NONE;
    x.fill(new Path2D(CRACK));
    x.strokeStyle = NONE;
    x.lineWidth = 0.9;
    x.stroke(new Path2D(CRACK));
    x.beginPath();
    x.lineWidth = 1.5;
    x.arc(28.5, 36, 12.3, Math.PI * 1.02, Math.PI * 1.36);
    x.stroke();
    x.fillStyle = hot(1);
    x.fill(new Path2D(SPARK));
  });
export const letter = (c, warm) => (w, h) =>
  sheet(w, h, (x) => {
    x.fillStyle = (warm ? hot : cold)(0.95);
    x.beginPath();
    x.roundRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92, w * 0.17);
    x.fill();
    wires(x, [c], [w * 0.25, h * 0.22, w * 0.5, h * 0.56], { fat: 0.2, tone: NONE, stretch: 1.4 });
  });
// Botch runs warm. Fetch keeps cool, all but his nose and his tail.
const all = (tone, of) => Object.fromEntries(Object.entries(of).map(([k, v]) => [k, tone(v)])),
  BOTCH = {
    ...all(hot, {
      shell: 0.6,
      dark: 0.25,
      light: 0.85,
      belly: 0.95,
      glow: 1,
      lamp: 1,
      steel: 0.4,
      sole: 0.8,
    }),
    screen: NONE,
  },
  FETCH = {
    ...all(cold, { shell: 0.6, light: 0.9, body: 0.75, ear: 0.4, joint: 0.3, collar: 0.1, paw: 0.9 }),
    ...all(hot, { glow: 1, nose: 1, tail: 0.7, tip: 1 }),
    screen: NONE,
  };
export const crew = (time, glad) => (w, h) =>
  sheet(w, h, (x) => {
    draw(x, 'robot', {
      x: w * 0.27,
      y: h * 0.97,
      height: h * 0.94,
      pose: glad ? 'cheer' : 'wave',
      time,
      skin: BOTCH,
    });
    draw(x, 'fetch', {
      x: w * 0.74,
      y: h * 0.97,
      height: h * 0.66,
      pose: glad ? 'stand' : 'sit',
      time,
      skin: FETCH,
    });
  });
// a hand held up, palm out: the pointer is the tip of its first finger
export const TIP = [0.392, 0.035];
export const hand = (w, h) =>
  sheet(w, h, (x, W, H) => {
    x.scale(W / 100, H / 170);
    x.strokeStyle = x.fillStyle = hot(0.8);
    const f = (a, b, c, d, e, g, l) => {
      x.lineWidth = l;
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(c, d, e, g);
      x.stroke();
    };
    f(39, 12, 39, 34, 42, 66, 11.5);
    f(55, 8, 54.5, 32, 54, 66, 12);
    f(70, 15, 68, 38, 65, 68, 11.5);
    f(84, 31, 80, 48, 75, 74, 10);
    f(14, 60, 22, 76, 38, 98, 13);
    x.beginPath();
    x.moveTo(36, 60);
    x.bezierCurveTo(46, 55, 70, 55, 79, 70);
    x.bezierCurveTo(84, 86, 78, 104, 72, 116);
    x.bezierCurveTo(70, 134, 73, 150, 76, 172);
    x.lineTo(36, 172);
    x.bezierCurveTo(39, 150, 40, 134, 38, 118);
    x.bezierCurveTo(28, 104, 26, 92, 30, 84);
    x.bezierCurveTo(33, 78, 35, 68, 36, 60);
    x.fill();
    fade(x, 100, 170, 128);
  });
// somebody talking, side on. The mouth is at MOUTH.
const fade = (x, w, h, a) => {
  const g = x.createLinearGradient(0, a, 0, h);
  g.addColorStop(0, '#0000');
  g.addColorStop(1, '#000');
  x.fillStyle = g;
  x.fillRect(-w, a, w * 3, h - a + 2);
};
export const MOUTH = [0.905, 0.555];
export const head = (w, h) =>
  sheet(w, h, (x, W, H) => {
    x.scale(W / 100, H / 140);
    x.fillStyle = hot(0.56);
    x.beginPath();
    x.moveTo(-4, 142);
    x.bezierCurveTo(-2, 124, 10, 114, 21, 106);
    x.bezierCurveTo(26, 98, 25, 90, 20, 82);
    x.bezierCurveTo(8, 72, 3, 54, 8, 36);
    x.bezierCurveTo(13, 14, 34, 1, 55, 3);
    x.bezierCurveTo(73, 5, 84, 16, 86, 31);
    x.bezierCurveTo(87, 37, 84.6, 41, 85.6, 45);
    x.bezierCurveTo(88, 51, 94, 57, 97, 62);
    x.bezierCurveTo(98.4, 65, 95, 67.4, 90, 68);
    x.bezierCurveTo(89, 70, 90, 71.4, 91.6, 73);
    x.bezierCurveTo(92.4, 75, 90, 76.4, 85, 77);
    x.lineTo(83, 78.6);
    x.bezierCurveTo(87, 80, 91, 81, 90.4, 83.4);
    x.bezierCurveTo(88, 85.6, 88.4, 88, 89.6, 91);
    x.bezierCurveTo(90, 98, 83, 101.6, 75, 100.6);
    x.bezierCurveTo(67, 99.6, 60, 100, 56, 104);
    x.bezierCurveTo(54, 112, 60, 120, 74, 125);
    x.bezierCurveTo(86, 129, 95, 134, 97, 142);
    x.closePath();
    x.fill();
    x.strokeStyle = NONE;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(43, 50);
    x.bezierCurveTo(38, 44, 31, 48, 33, 56);
    x.bezierCurveTo(34, 62, 40, 65, 41, 68);
    x.moveTo(74, 47);
    x.quadraticCurveTo(78, 45, 82, 47.4);
    x.stroke();
    fade(x, 100, 140, 104);
  });
// a cup of something and an open laptop, warm where they are warm
export const desk = (w, h) =>
  sheet(w, h, (x, W, H) => {
    x.scale(W / 200, H / 120);
    x.fillStyle = hot(0.34);
    x.beginPath();
    x.roundRect(10, 12, 116, 78, 6);
    x.fill();
    x.fillStyle = NONE;
    x.beginPath();
    x.roundRect(15, 17, 106, 67, 2.5);
    x.fill();
    x.fillStyle = hot(0.86);
    x.beginPath();
    x.moveTo(4, 93);
    x.lineTo(132, 93);
    x.lineTo(138, 104);
    x.quadraticCurveTo(137, 108, 132, 108);
    x.lineTo(4, 108);
    x.quadraticCurveTo(-1, 108, -2, 104);
    x.closePath();
    x.fill();
    x.strokeStyle = NONE;
    x.lineWidth = 1;
    for (const y of [96.6, 100, 103.6]) {
      x.beginPath();
      x.setLineDash([5.2, 1.9]);
      x.moveTo(12, y);
      x.lineTo(124, y);
      x.stroke();
    }
    x.setLineDash([]);
    x.strokeStyle = hot(0.7);
    x.lineWidth = 5.4;
    x.beginPath();
    x.moveTo(181, 72);
    x.bezierCurveTo(198, 68, 199, 95, 180, 94);
    x.stroke();
    const g = x.createLinearGradient(0, 60, 0, 108);
    g.addColorStop(0, hot(1));
    g.addColorStop(1, hot(0.62));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(147, 60);
    x.lineTo(183, 60);
    x.lineTo(181, 101);
    x.quadraticCurveTo(180, 108, 173, 108);
    x.lineTo(157, 108);
    x.quadraticCurveTo(150, 108, 149, 101);
    x.closePath();
    x.fill();
  });
export const ice = (w, h) =>
  sheet(w, h, (x, W, H) => {
    const k = Math.min(W, H * 1.2) / 120;
    x.scale(k, k);
    const cube = (a, b, s, t) => {
      x.save();
      x.translate(a, b);
      x.rotate(t);
      x.fillStyle = cold(1);
      x.beginPath();
      x.roundRect(-s / 2, -s / 2, s, s, 6);
      x.fill();
      x.strokeStyle = NONE;
      x.lineWidth = 1.1;
      x.beginPath();
      x.roundRect(-s / 2 + 5, -s / 2 + 5, s - 10, s - 10, 8);
      x.stroke();
      x.beginPath();
      x.moveTo(-s * 0.2, -s * 0.1);
      x.lineTo(s * 0.02, s * 0.12);
      x.lineTo(-s * 0.06, s * 0.26);
      x.stroke();
      x.restore();
    };
    cube(36, 72, 44, -0.1);
    cube(86, 71, 42, 0.16);
    cube(60, 27, 40, 0.34);
  });
export const WICK = [0.5, 0.235];
export const candle = (w, h) =>
  sheet(w, h, (x, W, H) => {
    x.scale(W / 60, H / 200);
    const g = x.createLinearGradient(0, 62, 0, 200);
    g.addColorStop(0, hot(0.8));
    g.addColorStop(0.3, hot(0.42));
    g.addColorStop(1, hot(0.24));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(17, 66);
    x.quadraticCurveTo(30, 72, 43, 64);
    x.lineTo(43, 200);
    x.lineTo(17, 200);
    x.closePath();
    x.fill();
    x.fillStyle = hot(0.8);
    x.beginPath();
    x.moveTo(43, 66);
    x.quadraticCurveTo(48, 74, 46.4, 92);
    x.quadraticCurveTo(44.4, 97, 42.6, 92);
    x.closePath();
    x.fill();
    x.strokeStyle = hot(0.9);
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(30, 68);
    x.quadraticCurveTo(31, 60, 30, 55);
    x.stroke();
    fade(x, 60, 200, 128);
  });
export const flame = (w, h) =>
  sheet(w, h, (x, W, H) => {
    x.scale(W / 20, H / 44);
    x.fillStyle = hot(1);
    x.beginPath();
    x.moveTo(10, 1);
    x.bezierCurveTo(13, 12, 18.6, 21, 18.4, 31);
    x.bezierCurveTo(18, 39, 14, 43, 10, 43);
    x.bezierCurveTo(6, 43, 2, 39, 1.6, 31);
    x.bezierCurveTo(1.4, 21, 7, 12, 10, 1);
    x.fill();
  });
export const load = (c) => picture(c, { flat: true });
export function grain() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d'),
    d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 127 + (Math.random() + Math.random() + Math.random() - 1.5) * 105;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return picture(c, { wrap: 'REPEAT', mip: false, flat: true });
}
