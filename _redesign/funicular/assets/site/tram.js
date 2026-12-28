/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A four-wheel truck grips the upper cable. The yoke pivots independently of the cabin.
import own from './words.js';
import { paper, place, line, brush, wash, sin, min, max, ease, oval, random, atan2 } from './paintbox.js';
import {
  fine,
  box,
  pen,
  polygon,
  badge,
  wheel,
  bolt,
  circle,
  red,
  ivory,
  navy,
  black,
  gold,
} from './press.js';

const BEAM = '#173c50',
  MAROON = '#862529',
  HONEY = '#f78a39';
function roof(c) {
  polygon(c, black, [-162, 131, -36, 90, 116, 92, 174, 117, 188, 126, 190, 136, 89, 165, -185, 155]);
  polygon(c, '#dcc19a', [-186, 130, -99, 108, 67, 96, 158, 109, 186, 120, 80, 151]);
  polygon(c, ivory, [-177, 124, -108, 104, -87, 100, 67, 96, 159, 108, 180, 118, 96, 135]);
  polygon(c, '#96a395', [-147, 123, -83, 105, 70, 102, 146, 110, 189, 124, 95, 140]);
  for (let i = 0; i < 9; i++) {
    const x = -67 + 17 * i;
    pen(c, '#5f7974', 1.8, x, 104 + i * 0.2, x - 48, 125 + i * 1.4);
    pen(c, ivory, 1, x + 3, 103 + i * 0.14, x - 42, 125 + i * 1.4);
  }
  pen(c, navy, 3, -165, 128, -81, 100, 70, 96, 163, 109, 187, 120);
  box(c, -128, 107, 87, 8, BEAM, 2);
  box(c, -120, 99, 70, 10, '#d1bb84', 3);
  box(c, -116, 104, 61, 2, black);
  box(c, 45, 101, 66, 8, BEAM, 2);
  box(c, 52, 94, 50, 9, ivory, 3);
  box(c, 56, 97, 39, 2, BEAM);
  for (let i = 0; i < 4; i++) pen(c, '#ba9a6b', 2, 59 + i * 10, 97, 63 + i * 10, 100);
}
function inside(c, x, y, w, h, seed) {
  const r = random(seed);
  const opening = new Path2D();
  opening.roundRect(x, y, w, h, [6, 7, 4, 3]);
  brush(c, opening, wash(c, x, y, x, y + h, '#0b263e', '#1c525c', '#598983'), ivory, 2);
  c.save();
  c.clip(opening);
  pen(c, '#84a5a1', 3, x - 10, y + h * 0.66, x + w + 10, y + h * 0.4);
  pen(c, '#132e43', 2, x + 6, y, x + 10, y + h);
  const count = seed % 3 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const xx = x + w * (0.26 + 0.44 * i + r() * 0.09),
      yy = y + h * (0.5 + r() * 0.11),
      coat = i === 0 ? navy : '#192d38';
    oval(c, xx + 1, yy + 24, 14, 16, coat);
    oval(c, xx, yy, 7, 10, coat);
    if (r() < 0.48) {
      pen(c, coat, 3, xx - 11, yy - 3, xx + 7, yy - 5);
      box(c, xx - 8, yy - 9, 15, 7, coat, 2);
    }
    if (seed === 47 && !i) {
      pen(c, coat, 5, xx - 4, yy + 15, xx - 12, yy + 7, xx - 14, yy - 6);
      circle(c, xx - 14, yy - 7, 3, coat);
    }
  }
  polygon(c, '#f7ffda26', [x + 7, y - 4, x + 25, y - 3, x + 2, y + h + 5, x - 12, y + h]);
  polygon(c, '#fffbd523', [x + 30, y - 6, x + 34, y - 4, x + 12, y + h, x + 8, y + h]);
  box(c, x, y, w, 5, '#021a31aa');
  c.restore();
  pen(c, navy, 1.6, x + 2, y + h + 2, x + w - 3, y + h + 2);
}
function hull(c) {
  // The sunny side has five glazed bays. The far end turns into shadow.
  polygon(c, black, [-179, 205, -120, 243, 93, 280, 161, 280, 180, 258, 188, 201, 150, 192]);
  polygon(c, navy, [-149, 231, 63, 254, 128, 280, 39, 278, -86, 262, -131, 249]);
  for (let i = 0; i < 4; i++) pen(c, '#456975', 2, -108 + i * 49, 255 + i * 4, -46 + i * 49, 252 + i * 4);
  brush(c, 'M-181 132L92 145L112 184L90 270L-151 246Q-174 245 -176 223Z', red, black, 3);
  brush(c, 'M85 147L185 128L182 231Q180 250 168 253L90 270Z', MAROON, black, 3);
  brush(c, 'M-181 132L92 143L89 213L-178 198Z', ivory);
  polygon(c, '#d6ae7b', [89, 144, 185, 127, 183, 193, 89, 213]);
  c.save();
  c.transform(1, 0.058, 0.046, 1, -177, 136);
  for (let i = 0; i < 5; i++) inside(c, 6 + i * 52, 2, 44, 55, 46 + i);
  c.restore();
  c.save();
  c.transform(0.866, -0.158, -0.021, 0.944, 92, 153);
  inside(c, 4, 0, 49, 54, 52);
  inside(c, 60, 0, 42, 54, 54);
  c.restore();
  pen(c, '#ecaf57', 4.4, -175, 205, 89, 221, 179, 202);
  pen(c, '#ffeec6', 1.1, -171, 208, 90, 224, 177, 205);
  pen(c, '#962924', 3.7, -166, 236, 89, 262, 174, 244);
  pen(c, HONEY, 1.6, -166, 232, 88, 257);
  pen(c, '#501c25', 4, 87, 152, 88, 267);
  // Centre door with two grab irons, and riveted red enamel.
  for (const i of [2, 3]) {
    const x = -174 + i * 52,
      y = 137 + i * 3.5;
    pen(c, MAROON, 1.8, x, y, x + 4, y + 110);
    pen(c, '#ffb85e', 1.25, x + 1.6, y, x + 5, y + 108);
    bolt(c, x + 3, y + 76);
  }
  for (let i = 0; i < 3; i++) {
    const x = -54 + i * 12;
    pen(c, MAROON, 2, x, 223, x + 1, 245);
  }
  for (let i = 0; i < 20; i++) bolt(c, -149 + i * 12, 241 + i * 1.18, 1.35);
  for (let i = 0; i < 4; i++) pen(c, '#631819', 1.85, 105, 240 + i * 3, 165, 227 + i * 3);
  const p = own.name
    .trim()
    .split(/\s+/)
    .map((x) => x[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
  c.save();
  c.transform(1, 0.087, 0, 1, -115, 224);
  c.font = '900 25px "Big Shoulders"';
  c.fillStyle = ivory;
  c.textAlign = 'center';
  c.fillText(p, 0, 9, 40);
  pen(c, ivory, 1.1, -38, -1, -20, -1);
  pen(c, ivory, 1.1, 19, -1, 37, -1);
  c.restore();
  badge(c, 30, 238, 16, ivory, '#bd331d');
  oval(c, 134, 219, 11.7, 10.1, black, -0.06, '#edb365', 2);
  oval(c, 134, 218, 7.5, 6.6, gold, -0.08, ivory, 1.4);
  circle(c, 132, 215, 3.9, ivory);
  brush(
    c,
    'M-190 125Q-192 121 -178 120L87 134Q92 136 100 134L184 116Q193 116 192 126L189 134L93 152Q88 153 75 151L-188 137Z',
    BEAM,
    black,
    2,
  );
  pen(c, '#ffb450', 4, -186, 127, 87, 141, 189, 121);
  pen(c, ivory, 1.8, -181, 124, 86, 137, 189, 119);
}
function suspension(c) {
  const zinc = '#426474';
  pen(c, black, 12, -90, 103, -46, 84, 23, 87, 95, 109);
  pen(c, '#53707c', 4, -90, 100, -46, 81, 23, 84, 95, 106);
  pen(c, black, 12, -41, 98, -63, 61, -2, 15, 46, 54, 64, 102);
  pen(c, black, 9, -63, 61, -29, 111, -16, 118);
  pen(c, zinc, 3.5, -40, 98, -60, 62, -2, 13, 47, 54, 65, 101);
  pen(c, navy, 5, -65, 60, 46, 54, -43, 86, 1, 14);
  pen(c, '#93a29a', 1.8, -65, 60, 46, 54, -43, 86, 1, 14);
  box(c, -20, 74, 25, 27, navy, 2);
  for (let i = 0; i < 4; i++) pen(c, ivory, 1.8, -14, 79 + 4 * i, 0, 79 + 4 * i);
  for (const [x, y] of [
    [-61, 60],
    [-31, 107],
    [62, 100],
    [45, 55],
    [-41, 84],
  ])
    bolt(c, x, y, 4);
  line(c, 'M-48 0C-82 62 -112 85 -46 105', navy, 3);
  line(c, 'M32 9Q78 68 12 98', black, 2);
}
function cabin() {
  return paper(
    408,
    314,
    (c) => {
      c.translate(204, 9);
      roof(c);
      hull(c);
      suspension(c);
    },
    1.65 * fine,
  );
}
function truck(c, a, t) {
  place(c, 0, 0, a, 1, () => {
    pen(c, black, 11, -73, -2, -56, 11, -22, 10, 0, 18, 23, 10, 55, 11, 73, -2);
    pen(c, '#426475', 4, -73, -2, -56, 10, -22, 9, 0, 16, 23, 9, 55, 10, 73, -2);
    for (const x of [-68, -36, 36, 68]) {
      wheel(c, x, -10, 10, t * 3 + x, 6);
      pen(c, navy, 4, x, -9, x + 1, 8);
      bolt(c, x, -9, 2.2);
    }
    pen(c, navy, 4, -76, -14, -27, -14);
    pen(c, navy, 4, 27, -14, 76, -14);
    circle(c, 0, 12, 15, navy);
    bolt(c, 0, 12, 8);
  });
}

function cable(c, W, y, slope, dip, k) {
  const at = (x) => y + (x - W * 0.5) * slope + dip * (1 - ((x - W * 0.5) / (W * 0.5)) ** 2);
  for (const [d, ink, q] of [
    [-23, '#193e50', 1.8],
    [0, black, 5.6],
    [-1.3, '#577275', 1.1],
    [13, black, 1.9],
  ]) {
    const p = new Path2D();
    p.moveTo(0, at(0) + d * k);
    p.quadraticCurveTo(W / 2, y + dip * 2 + d * k, W, at(W) + d * k);
    line(c, p, ink, max(q * k, 0.87));
  }
  return at;
}
export function tram() {
  const body = cabin();
  let sent = -10;
  const ring = (s) => {
    sent = s.t;
  };
  function draw(s) {
    if (s.u >= 1) return;
    const { W, H, t, narrow, c } = s,
      f = s.frame(0);
    const h = f.h,
      top = f.y - f.h / 2;
    const heave = ease(s.u);
    const elapsed = max(0, t - sent);
    const react = s.calm ? 0 : sin(elapsed * 6) * Math.exp(-elapsed * 1.65);
    const time = t * 0.147;
    const k = min((W * 0.59) / 380, (h * 0.48) / 284);
    const floor = top + (narrow ? 0.58 : 0.515) * h;
    const y = floor - h * 0.09 - H * 0.87 * heave;
    if (y < -H * 0.62) return;
    const slope = -min((h * 0.335) / W, 0.45),
      dip = min(W * 0.017, h * 0.031);
    const rail = cable(c, W, y, slope, dip, k);
    const pos = (narrow ? 0.366 : 0.282) + sin(time) * (narrow ? 0.041 : 0.068) + heave * 0.45;
    const x = W * pos;
    const angle = atan2(rail(x + 1) - rail(x), 1);
    const sway = sin(t * 1.53) * 0.014 + react * 0.12 + sin(time * 0.5) * 0.008;
    place(c, x, rail(x), 0, k, () => {
      place(c, 0, 11, sway, 1, () => c.drawImage(body, -204, -20, 408, 314));
      truck(c, angle, time * 15);
    });
  }
  return { ring, draw };
}
