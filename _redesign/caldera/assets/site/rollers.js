/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sunrise from a beach of cooling basalt. A long swell passes through the
// gap in the columns and breaks against the last ledge.
import { paper, brush, line, place, oval, wash, bloom, random, sin, PI, clip } from './paintbox.js';

const black = '#140d17';
const iris = new Path2D(
  'M-335 153Q-372 -100 -219 -203L-172 -226Q-32 -302 128 -255L201 -217Q371 -95 336 140L248 219Q47 310 -193 245Z',
);
function sky(c) {
  const r = random(2301);
  c.fillStyle = wash(c, 0, -279, 0, -43, '#7c3e55', '#e65b42', '#ffac5e', '#ffdf8d');
  c.fillRect(-400, -310, 800, 293);
  oval(c, 69, -135, 230, 230, bloom(c, 69, -135, 230, '#ffef9d', '#ffde7666', '#ffb64900'));
  oval(c, 69, -130, 87, 87, '#fff3bc');
  for (let i = 0; i < 89; i++) {
    const h = 1.3 + r() * 4.2;
    oval(c, -380 + r() * 731, -248 + r() * 173, 8 + r() * 96, h, i % 3 ? '#ffcc6faf' : '#f2754aad');
  }
  // The island seen once the fire has died down.
  for (let i = 0; i < 5; i++) {
    oval(c, -159 - 12 * i, -117 - i * 13, 29 + 7 * i, 8 + 3 * i, '#bb4c4266', 0.17);
  }
  brush(
    c,
    'M-387 -63L-324 -98L-219 -88L-166 -117L-148 -117L-124 -99L-35 -56L11 -57L87 -81L123 -78L191 -114L214 -95L290 -118L349 -144V-11H-371Z',
    '#c45949',
  );
  brush(
    c,
    'M-279 -72L-203 -66L-152 -85L-99 -64L-59 -59L-8 -68L52 -51L207 -65L269 -109L334 -73L360 -59V-20H-317Z',
    '#953b3d',
  );
  brush(
    c,
    'M-339 -108L-190 -55L-185 -71L-168 -62L-152 -66L-96 -38L-48 -33L78 -40L160 -55L190 -78L221 -73L274 -109L343 -99V-23H-339Z',
    '#542638',
  );
  c.fillStyle = wash(c, 0, -38, 0, 283, '#ee8864', '#717170', '#246469', '#213648', '#0d101a');
  c.fillRect(-370, -38, 740, 340);
  for (let i = 0; i < 427; i++) {
    const y = r(),
      x = (r() - 0.5) * 731;
    oval(c, x, 190 * y - 35, 1.6 + r() * 24, 0.44 + r() * (1.1 + y * 0.7), i % 2 ? '#230f2868' : '#ffb26755');
  }
  for (let i = 0; i < 100; i++) {
    const t = r() ** 2;
    const x = 69 + (r() - 0.5) * (121 + 60 * t);
    oval(
      c,
      x,
      -36 + 186 * t,
      (9 + r() * 21) * (1.3 - t * 0.6),
      1 + 0.3 * r(),
      i % 2 ? '#ffc878bc' : '#ffef95ba',
    );
  }
}
function basalt(c, r, x, y, w, h) {
  place(c, x, y, 0, 1, () => {
    const d = w * 0.5;
    const edge = 8 + r() * 0.24 * w;
    // Hundreds of unequal faces. Make the outlines here so they never
    // compete in the shared cache with the paths used on every frame.
    const right = new Path2D();
    right.moveTo(0, 0);
    right.lineTo(-2, h);
    right.lineTo(w * 0.95, h);
    right.lineTo(w, 0);
    right.closePath();
    brush(c, right, wash(c, 0, 0, w, 4, '#4c2131', '#371a27', '#1e1320', black), black, 1.5);
    const left = new Path2D();
    left.moveTo(0, 0);
    left.lineTo(d, edge);
    left.lineTo(d, h);
    left.lineTo(-2, h);
    left.closePath();
    brush(c, left, wash(c, 0, 0, 0, h, '#9e3732', '#4c1824', '#1a0f19'));
    const top = new Path2D();
    top.moveTo(0, 0);
    top.lineTo(d * 0.76, -edge * 0.52);
    top.lineTo(w, 0);
    top.lineTo(d, edge);
    top.closePath();
    brush(c, top, wash(c, 0, -edge, 18, edge, '#ffb855', '#ed6131', '#782532'), black, 1.5);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(d, edge);
    c.lineTo(w, 0);
    c.strokeStyle = '#ffa836';
    c.lineWidth = 1.5;
    c.stroke();
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j % 2 ? '#240d1b45' : '#ffc7653d';
      c.fillRect(1 + r() * (d - 3), edge + 2, 1.6, r() * h * 0.78);
    }
  });
}
function ridge(c) {
  const r = random(4802);
  for (const sign of [1, -1]) {
    c.save();
    c.scale(sign, 1);
    for (let i = 0; i < 11; i++) {
      const x = 206 + i * 11;
      const y = -76 - 102 * r() - i * 7;
      basalt(c, r, x, y, 39 + 7 * r(), 214 - y);
    }
    brush(c, 'M60 269L148 79L239 51L304 -11L378 -67V281H60Z', '#150d17');
    for (let i = 0; i < 12; i++) {
      const x = 141 + i * 16;
      const y = 91 - r() * 54 - i * 11;
      basalt(c, r, x, y, 48 + 18 * r(), 228 - y);
    }
    for (let i = 0; i < 12; i++) {
      const x = 106 + i * 18;
      const y = 162 - r() * 29 - i * 9;
      basalt(c, r, x, y, 40 + 18 * r(), 253 - y);
    }
    for (let i = 0; i < 19; i++) {
      const x = -9 + i * 23;
      const y = 207 - 66 * (i / 19) - 47 * r();
      basalt(c, r, x, y, 38 + 18 * r(), 294 - y);
    }
    c.restore();
  }
  c.fillStyle = wash(c, 0, 153, 0, 291, '#150d1800', '#110b14c9', black);
  c.fillRect(-402, 152, 804, 155);
}
function background(c) {
  c.translate(400, 310);
  c.save();
  c.clip(iris);
  sky(c);
  c.restore();
}
function cave(c) {
  c.translate(400, 310);
  c.save();
  c.clip(iris);
  ridge(c);
  c.restore();
}
function wave(c, level, h, x, t) {
  const foam = new Path2D();
  const sea = new Path2D();
  for (let i = 0; i < 27; i++) {
    const a = i / 26,
      U = (a - 0.5) * 490;
    const crest = h * (sin(3.8 * a + t) * 0.82 + 0.2 * sin(17 * a + t * 3));
    const q = level + crest * Math.sin(PI * a);
    sea.lineTo(U, q);
    foam.lineTo(U, q);
  }
  sea.lineTo(246, 298);
  sea.lineTo(-246, 298);
  sea.closePath();
  brush(c, sea, wash(c, 0, level - h, 0, level + 112, '#bccb9c', '#409196', '#226574', '#17263a'));
  line(c, foam, '#fffacc', 4.3);
  c.save();
  c.translate(x, level - h * 0.42);
  brush(
    c,
    'M-78 4Q-26 -11 -19 -25Q-7 -44 21 -30L31 -24Q17 -26 14 -19Q36 -18 46 -7Q55 -7 65 0L-41 10Z',
    '#297985',
  );
  brush(
    c,
    'M-79 5Q-29 -7 -21 -28Q-16 -48 15 -37Q35 -33 32 -17Q21 -31 9 -19Q55 -18 63 1Q25 -15 -8 -1Q-31 7 -79 5Z',
    '#d7e8cd',
  );
  line(c, 'M-50 9Q-20 10 -4 6Q23 -3 51 8', '#88cbbd', 3);
  line(c, 'M-29 17Q-14 15 -5 16Q13 20 31 15', '#86c6b6', 2.2);
  c.restore();
}
function gull(c, a, b, w, phase) {
  place(c, a, b, -0.056, 1, () => {
    const d = w * 0.6 * phase;
    const p = new Path2D();
    p.moveTo(-w, -d * 0.79);
    p.quadraticCurveTo(-w * 0.52, -d, 0, 1);
    p.quadraticCurveTo(w * 0.36, -d, w, -d * 0.52);
    p.quadraticCurveTo(w * 0.44, -d * 0.5, 1, 6);
    p.quadraticCurveTo(-w * 0.41, -d * 0.56, -w, -d * 0.79);
    brush(c, p, '#44152a');
  });
}
let dawn,
  rocks,
  last = -80,
  turn = 0;
function prepare(s) {
  const d = s.low ? 0.7 : 1.23;
  dawn ??= paper(800, 620, background, d);
  rocks ??= paper(800, 620, cave, d);
}
function tap(s) {
  last = s.t;
  turn = 1 - turn;
}
function draw(s) {
  const { t, c } = s;
  prepare(s);
  const r = turn ? 1 : -1;
  const surge = clip(1 - (t - last) / 2.1);
  c.drawImage(dawn, -400, -310, 800, 620);
  for (let i = 0; i < 4; i++) {
    const a = sin(i * 2.6 + t * 0.39);
    gull(
      c,
      23 - 47 * i + 17 * a + 82 * r * surge,
      -128 + 27 * a - i * 9,
      21 - i * 1.63,
      0.63 * sin(t * 2 + i * 3) + 0.21,
    );
  }
  c.save();
  c.clip(iris);
  wave(c, 82 + 8 * sin(t), 23 + 14 * surge, r * (65 + 23 * sin(t * 0.49)), t * 0.58);
  wave(c, 132 + 19 * sin(t) - 54 * surge, 19 + 43 * surge, -78 * r + 34 * sin(t * 0.58), t * 0.85);
  for (let i = 0; i < 41; i++) {
    const q = (i * 0.372 + t * 0.63) % 1;
    const x = (i % 2 ? 1 : -1) * (174 + q * (43 + 34 * surge));
    const y = 117 - (33 + surge * 118) * 4 * q * (1 - q) * (0.72 + 0.35 * sin(i * 53));
    const z = (0.62 + sin(i * 5.73) * 0.17) * (1 + surge);
    oval(c, x, y, 2.66 * z, 4 * z, '#ffefb4', i * 2);
  }
  c.restore();
  c.drawImage(rocks, -400, -310, 800, 620);
}
export const rollers = { prepare, tap, draw };
