/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A battered copper radio telescope on the rim. Charge in the ash column
// discharges along branches up from the mast. A short tap turns the dish.
import { arc } from './island.js';
import { paper, random, place, brush, line, oval, bloom, wash, sin, cos, PI, clip } from './paintbox.js';
const ground = '#160f19';
function cloud(c, r, x, y, w, h, light) {
  const n = 23;
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * PI * 2;
    const q = 0.25 + 0.37 * r(),
      x = cos(t) * 0.76,
      y = sin(t) * 0.64;
    const g = c.createRadialGradient(x, y - 0.2 * q, 0, x, y, q);
    g.addColorStop(0, '#160e20');
    g.addColorStop(0.62, '#26142b');
    g.addColorStop(0.82, light ? '#5a2742' : '#3e1e31');
    g.addColorStop(0.975, light ? '#9b414e' : '#70283c');
    g.addColorStop(1, '#5320351a');
    oval(c, x, y, q, q, g);
  }
  oval(c, 0, 0, 0.89, 0.81, bloom(c, 0.02, -0.19, 1.02, '#160f1c', '#1f1021', '#19102300'));
  c.restore();
}
function terrace(c, r) {
  for (let i = 0; i < 35; i++) {
    const x = -102 + i * 13,
      q = r();
    const y = 141 + 10 * sin(x / 27) + 0.00128 * (x - 62) ** 2,
      height = 85 + 78 * r();
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(x + 16, y - 9 - 22 * q);
    p.lineTo(x + 44, y + 7);
    p.lineTo(x + 17, y + height);
    p.lineTo(x - 10, y + height * 0.94);
    p.closePath();
    brush(c, p, wash(c, x, y - 20, x + 26, y + 13, '#c14522', '#84211d', '#411622', '#23111d'));
    c.save();
    c.translate(x, y);
    brush(c, 'M0 0l14 11 3 74 -26 2Z', q > 0.5 ? '#16111b' : '#211626');
    c.restore();
  }
  brush(
    c,
    'M-132 246L-27 187L17 182L53 163L130 190L152 163L185 182L260 178L302 207L348 188L410 220V308H-182Z',
    ground,
  );
}
function mast(c) {
  const copper = wash(c, 45, 0, 177, 0, '#88321e', '#ffc466', '#ea6324', '#e99042', '#5c2624');
  brush(c, 'M40 146L98 -3H130L189 143H139L112 50L87 146Z', copper, '#2c1316', 5);
  line(c, 'M47 146L99 -4M139 143L112 46L84 140M38 143H192', '#ffb450', 3);
  line(c, 'M96 24H132M85 61L155 98H65L135 60Z', '#a53a21', 8);
  line(c, 'M96 24H132M85 61L155 98H65L135 60Z', '#f9772f', 3);
  brush(c, 'M18 134H210V148H18Z', '#5c251e', '#281420', 4);
  brush(c, 'M19 134H207V140H19Z', '#f2a542');
  for (let i = 0; i < 10; i++) {
    c.fillStyle = '#331817';
    c.fillRect(29 + 18 * i, 140, 7, 5);
  }
  line(c, 'M94 -7C27 15 90 196 -78 167', '#170d1a', 8);
  line(c, 'M94 -7C27 15 90 196 -78 167', '#e45c28', 1.4);
  oval(c, 112, 1, 28, 28, copper, 0, '#4b2219', 6);
}
function ash(low) {
  return paper(
    960,
    760,
    (c) => {
      c.translate(480, 380);
      const r = random(22);
      oval(c, 0, -35, 460, 349, bloom(c, -10, 30, 425, '#a7404a', '#70223c', '#3a132455', '#130f1500'));
      for (let i = 0; i < 300; i++) {
        const a = r() * 2 * PI,
          R = 150 + 245 * r();
        c.fillStyle = i % 4 ? '#b76658' : '#fbb37a';
        const s = 1.3 + 0.81 * r();
        c.fillRect(cos(a) * R, sin(a) * R * 0.83, s, s);
      }
      cloud(c, r, 56, -165, 194, 101, false);
      cloud(c, r, -180, -217, 146, 74, true);
      cloud(c, r, 195, -117, 133, 64, true);
      cloud(c, r, -267, -99, 99, 52, true);
      // Falling rain of glowing scoria on the far face.
      for (let i = 0; i < 70; i++) {
        const x = r() * 590 - 335,
          y = r() * 230 - 98;
        const u = 2 + r() * 5;
        c.fillStyle = i % 5 ? '#fd755599' : '#ffd582';
        c.fillRect(x, y, u * 0.31, u);
      }
      brush(
        c,
        'M-359 194L-236 149L-176 69L-112 66L-39 126L49 174L112 258L-282 271Z',
        wash(c, 0, 60, 0, 218, '#ba371e', '#681a25', '#271320'),
      );
      line(
        c,
        'M-162 68L-178 102L-214 119L-224 139L-297 176M-123 68L-132 99L-97 139L-103 149L-88 165L-105 211M-145 72L-157 85L-154 105L-177 145L-171 151L-208 201',
        '#ff9228',
        3.1,
      );
      oval(c, -145, 66, 147, 147, bloom(c, -145, 66, 147, '#ffec68', '#ff360453', '#ff590600'));
      oval(c, -144, 68, 33, 6, '#ffffbe');
      terrace(c, r);
      mast(c);
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = wash(c, 0, 170, 0, 290, '#fff', '#fff9', '#fff0');
      c.fillRect(-480, -380, 960, 760);
    },
    low ? 0.79 : 1.32,
  );
}
function dish(low) {
  return paper(
    436,
    314,
    (c) => {
      c.translate(218, 262);
      const edge = '#371b23';
      const shell = wash(
        c,
        -179,
        0,
        179,
        0,
        '#7c2524',
        '#e86927',
        '#ffbf50',
        '#ff9742',
        '#af402b',
        '#642124',
      );
      brush(c, 'M-178 -116Q-11 98 178 -116Q75 -175 -178 -116Z', shell, edge, 5);
      for (let i = 1; i < 12; i++) {
        const t = i / 12,
          x = -175 + t * 350;
        const p = new Path2D();
        p.moveTo(0, -9);
        p.quadraticCurveTo(x * 0.74, -41, x, -106);
        line(c, p, '#9f3320', 5);
        line(c, p, '#faa750', 1.5);
      }
      oval(
        c,
        0,
        -115,
        179,
        44,
        wash(c, 0, -160, 0, -67, '#361825', '#a23a28', '#f5923c', '#ffed8a'),
        0,
        edge,
        5,
      );
      oval(c, 0, -114, 176, 42, null, 0, '#ffd26e', 5);
      for (let i = 0; i < 7; i++) {
        oval(c, 0, -114 - i * 3, 157 - i * 17, 35 - i * 4, null, 0, '#ffb66594', 1.44);
      }
      line(c, 'M-153 -93L0 -215L152 -93M0 -80V-216', '#311323', 9);
      line(c, 'M-153 -95L0 -218L152 -95M-2 -80V-216', '#ffa745', 3);
      brush(c, 'M-15 -212L-21 -237L18 -238L13 -213Z', shell, edge, 4);
      oval(c, -1, -235, 16, 6, '#ffe3a2');
      oval(c, 0, -1, 18, 18, '#f89438', 0, edge, 5);
      oval(c, 0, -1, 11, 11, '#482123');
      oval(c, -3, -4, 4, 4, '#ffc05a');
    },
    low ? 0.87 : 1.64,
  );
}
function branch(i) {
  const r = random(5283 + i * 491),
    start = -128 + i * 121;
  const k = arc(r, -145, 61, start, -204, 140);
  const fork = arc(r, start, -204, start - 218, -61, 104);
  const side = arc(r, start, -204, 172, -98, 119);
  return { k, fork, side };
}
let angle = 0,
  hit = -100,
  cover,
  receiver,
  web;
function kindle(s) {
  angle = (angle + 1) % 3;
  hit = s.t;
}
function charge(c, path, size) {
  line(c, path, '#c245db26', size * 8);
  line(c, path, '#fff0ff56', size * 2.8);
  line(c, path, '#fff5e1', size);
}
function prepare(s) {
  cover ??= ash(s.low);
  receiver ??= dish(s.low);
  web ??= [0, 1, 2].map(branch);
}
function draw(s) {
  prepare(s);
  const { c } = s;
  const lift = clip(1 - (s.t - hit) * 0.78);
  const phase = s.calm ? 0 : sin(s.t * 1.46);
  c.drawImage(cover, -480, -380, 960, 760);
  const branch = web[angle];
  c.save();
  c.globalAlpha = clip(0.82 + 0.054 * phase + lift);
  charge(c, branch.k, 3.7 + 2 * lift);
  charge(c, branch.fork, 2.1 + lift);
  charge(c, branch.side, 1.72);
  c.restore();
  const a = [-0.59, -0.21, 0.27][angle] + 0.12 * phase + 0.19 * lift * sin(lift * 9);
  place(c, 112, 3, a, 1, () => {
    c.drawImage(receiver, -218, -262, 436, 314);
    const r = 30 + 45 * lift + 7 * phase;
    oval(c, 0, -237, r, r, bloom(c, 0, -237, r, '#fffed6', '#ff6e3585', '#fa410000'));
  });
}
export const storm = { prepare, draw, tap: kindle };
