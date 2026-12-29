/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last vessel clears the mole. The keeper can swing the light
// away from the roadstead and train it on the narrow fairway.
import { paper, wash, bloom, sin, cos, clip, ease, random, brush, line, oval } from './paintbox.js';
import { block, bar, rect, face, ink, ice, paint } from './steel.js';
const deep = '#151b42',
  windowLight = '#ffd96b';
function city(c) {
  c.translate(472, 364);
  const r = random(1928);
  const sky = bloom(c, -77, -120, 301, '#dc7a65bc', '#80497d46', '#90477100');
  oval(c, -77, -120, 303, 223, sky);
  oval(c, -152, -139, 117, 117, bloom(c, -152, -139, 117, '#ffac66ac', '#ffc84e00'));
  oval(c, -152, -139, 62, 62, '#ffe8ad');
  for (let i = 0; i < 49; i++) {
    const x = -330 + r() * 591,
      y = -218 + r() * 108;
    oval(c, x, y, 9 + r() * 44, 2.4 + r() * 6.3, i % 2 ? '#a176ae28' : '#fdca802b');
  }
  for (let i = 0; i < 57; i++) {
    const x = -432 + r() * 690,
      y = -289 + r() * 183;
    const d = 0.4 + 1.9 * r();
    oval(c, x, y, d, d, ice);
    if (i % 8 === 1) {
      bar(c, x - 5, y, x + 5, y, 1, ice);
      bar(c, x, y - 5, x, y + 5, 1, ice);
    }
  }
  // Sunken silhouettes describe the far side of the inlet.
  const head =
    'M-465 -7L-409 -45L-350 -53L-331 -84L-217 -106L-186 -99L-172 -87L-157 -91L-124 -70L-32 -59L52 -90L113 -80L147 -88L294 -30L362 -4Z';
  brush(c, head, '#47325b');
  for (let i = 0; i < 42; i++) {
    const x = -422 + 17 * i;
    const w = 19 + r() * 17,
      h = 24 + r() * 39;
    rect(c, x, -h, w, h, deep);
    for (let j = 0; j < 4; j++) {
      rect(c, x + 6 + j * 3.7, -h + 8 + r() * 27, 1 + r() * 6, 3, r() > 0.4 ? windowLight : '#e87959');
    }
  }
  for (const [x, y] of [
    [-272, -161],
    [-92, -112],
    [61, -149],
  ]) {
    bar(c, x, -10, x, y + 20, 6, deep);
    bar(c, x + 21, -7, x, y + 20, 4, deep);
    bar(c, x - 74, y - 8, x + 36, y + 46, 8, deep);
    bar(c, x - 74, y - 8, x + 8, y - 12, 2, deep);
    bar(c, x + 8, y - 12, x + 36, y + 46, 2, deep);
    bar(c, x - 44, y + 9, x - 44, y + 69, 2, deep);
    block(c, x - 49, y + 77, 10, 12, 6, paint.dark, 1);
    rect(c, x - 12, y + 22, 28, 24, deep);
    rect(c, x - 7, y + 24, 11, 5, windowLight);
    oval(c, x + 8, y - 12, 3.2, 3.2, '#ff6751');
  }
  for (let i = 0; i < 280; i++) {
    const x = -355 + r() * 629,
      y = r() * 154;
    const a = 1 - y / 156;
    c.globalAlpha = 0.26 * a;
    c.fillStyle = x < -80 && x > -194 ? windowLight : i % 3 ? '#8daaff' : '#ff7c39';
    c.fillRect(x, y, 3 + r() * 33, 1.4 + r() * 2.8);
  }
  c.globalAlpha = 1;
}
function rocks(c, r) {
  for (let i = 0; i < 38; i++) {
    const x = -154 + 341 * r(),
      y = 127 + 93 * r();
    const w = 25 + 68 * r();
    face(
      c,
      [
        x - w * 0.44,
        y,
        x - w * 0.15,
        y - w * 0.31,
        x + w * 0.13,
        y - w * 0.38,
        x + w * 0.44,
        y - w * 0.13,
        x + w * 0.58,
        y + 17,
        x + w * 0.17,
        y + 24,
        x - w * 0.25,
        y + 14,
      ],
      i % 2 ? '#27375d' : '#263655',
      deep,
      4,
    );
    face(
      c,
      [
        x - w * 0.44,
        y,
        x - w * 0.15,
        y - w * 0.32,
        x + w * 0.13,
        y - w * 0.38,
        x + w * 0.24,
        y - w * 0.22,
        x - w * 0.26,
        y + 4,
      ],
      i % 2 ? '#615379' : '#75566e',
    );
  }
}
function round(c, x, w, y, h, col) {
  oval(c, x, y, w, h, col, 0, deep, 4);
}
function lantern(c) {
  c.translate(209, 309);
  const base = wash(c, -89, 28, 86, 28, '#fff4bf', '#ffba61', '#cc6965', '#604568');
  brush(c, 'M-84 109L-50 -114L49 -114L78 111Q7 145 -84 109Z', base, deep, 5);
  const red = wash(c, -61, -45, 58, -32, '#ff8244', '#ef3c23', '#8a233c', '#501b47');
  brush(c, 'M-54 -94Q0 -77 52 -93L62 -28Q0 -7 -62 -27Z', red, deep, 3);
  brush(c, 'M-72 28Q0 54 68 28L78 82Q-1 105 -78 81Z', red, deep, 3);
  for (let i = 0; i < 3; i++) {
    const x = -28 + i * 21,
      y = -74 + i * 62;
    rect(c, x, y, 14, 23, deep, deep, 4);
    rect(c, x + 2, y + 1, 8, 15, windowLight);
  }
  // Gallery, lantern room and copper cap.
  round(c, 0, 79, -107, 18, '#423451');
  round(c, 0, 77, -119, 15, '#785672');
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 18;
    bar(c, x, -112, x, -143, 3.4, deep);
  }
  line(c, 'M-73 -141Q-4 -120 73 -141', deep, 5.8);
  bar(c, -39, -196, -39, -116, 9, deep);
  bar(c, 40, -193, 40, -115, 9, deep);
  rect(c, -35, -195, 70, 74, '#ffd882', deep, 4);
  for (let i = -1; i <= 1; i++) bar(c, i * 20, -194, i * 21, -123, 3.5, '#b76446');
  brush(c, 'M-62 -197L-19 -233L10 -240L63 -197Q0 -181 -62 -197Z', red, deep, 5);
  line(c, 'M-34 -202L-2 -227L5 -229', '#ffb338', 6);
  bar(c, 0, -234, 0, -269, 4.5, deep);
  oval(c, 0, -269, 6, 6, windowLight, 0, deep, 2);
  block(c, -93, 153, 182, 55, 68, ['#c7473a', '#ff8b50', '#5b2d51', '#e87345'], 4);
  rect(c, -39, 97, 36, 59, deep);
  rect(c, -33, 102, 23, 38, windowLight);
  rocks(c, random(711));
}
function hull(c) {
  c.translate(227, 161);
  brush(c, 'M-182 -22H81L166 -62L183 -49Q170 40 85 47H-122Q-167 38 -182 -22Z', deep, ink, 4);
  line(c, 'M-163 11L-92 21H83Q126 18 177 -23', '#df4339', 15);
  line(c, 'M-168 -13L58 -13L166 -51', ice, 3);
  for (let j = 0; j < 6; j++) {
    block(c, -149 + j * 41, -25, 39, 32, 19, j % 3 === 0 ? paint.red : paint.blue);
    rect(c, -144 + j * 41, -56, 12, 5, windowLight);
  }
  block(c, -127, -59, 55, 43, 32, paint.dark);
  block(c, -135, -94, 74, 12, 19, paint.orange);
  rect(c, -121, -88, 36, 13, windowLight);
  bar(c, -104, -119, -104, -149, 5, deep);
  oval(c, -104, -147, 4, 5, ice);
  block(c, -66, -60, 19, 57, 17, paint.dark);
  rect(c, -66, -111, 19, 13, '#e73831');
  bar(c, 99, -39, 99, -96, 5, deep);
  bar(c, 99, -96, 62, -45, 3, deep);
  oval(c, 99, -96, 3.7, 3.7, '#32f2b8');
}
let town,
  tower,
  coaster,
  aim = 0,
  start = -21,
  at = 0;
function prepare(s) {
  const d = s.low ? 0.79 : 1.21;
  town ??= paper(956, 549, city, d);
  tower ??= paper(481, 606, lantern, d);
  coaster ??= paper(452, 235, hull, d);
}
function path(s) {
  const q = s.calm ? 1 : ease((s.t - start) * 0.84);
  return at + (aim - at) * q;
}
function tap(s) {
  at = path(s);
  aim = 1 - aim;
  start = s.t;
}
function draw(s) {
  prepare(s);
  const { c, t } = s,
    turn = path(s);
  const angle = (1 - turn) * 0.23 - turn * 0.46 + sin(t * 0.73) * 0.104;
  const lampX = 164,
    lampY = -164;
  const u = clip(1 - (t - start) / 2);
  c.drawImage(town, -472, -364, 956, 549);
  c.save();
  c.translate(-200 + turn * 68 + sin(t * 0.26) * 23, 106 + sin(t * 2.5) * 7);
  c.rotate(-0.092);
  c.drawImage(coaster, -227, -161, 452, 235);
  for (let i = 0; i < 12; i++) {
    const q = (t * 0.4 + i * 0.0833) % 1;
    rect(c, 35 - 275 * q, 52 + sin(i * 1.9) * 7, 27, 2.4, '#bcf4d5aa');
  }
  c.restore();
  oval(c, 187, 224, 198, 37, '#12193386');
  c.drawImage(tower, -45, -315, 481, 606);
  c.save();
  c.translate(lampX, lampY);
  c.rotate(angle);
  const light = wash(c, 0, 0, -627, 0, '#fff9bdde', '#fff1c962', '#ffeaea00');
  face(c, [4, -7, -632, -99, -654, 108, 4, 9], light);
  c.restore();
  const glow = bloom(c, lampX, lampY, 96, '#fffde5', '#fff78db0', '#ffe37400');
  oval(c, lampX, lampY, 96, 96, glow);
  oval(c, lampX, lampY, 17 + 17 * u, 18 + 8 * u, '#fffde5');
  for (let i = 0; i < 23; i++) {
    const x = -7 + i * 16;
    const y = 236 + 11 * cos(i * 0.41 + t);
    rect(c, x, y, 6 + 8 * sin(i + 0.08 * t), 2.4, i % 4 ? ice : '#80aed7');
  }
}
export const beacon = { prepare, tap, draw };
